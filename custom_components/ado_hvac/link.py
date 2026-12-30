"""One TCP session per gateway. No automatic command replay."""
import asyncio
import time
from collections import deque
from contextlib import suppress
from .protocol import Decoder, command


class Link:
    def __init__(self, host, port, notify, writable=False, *, decoder_factory=Decoder, encode=command):
        self.host, self.port = host, port
        self.notify, self.writable = notify, writable
        self.state = None
        self.writer = None
        self.lock = asyncio.Lock()
        self.pending = None
        self.frames = self.discarded = 0
        self.last = 0
        self.decode, self.encode = decoder_factory, encode
        self.history = deque(maxlen=40)
        self.attempts = self.ok = self.disconnects = self.failures = 0
        self.latency = None
        self.testing = False
        self.updated = asyncio.Event()
        self.window = (250, 550)
        self.trend = deque(maxlen=32)
        self.last_result = "idle"
        self.blocked = 0
        self.timeouts = 0

    def record(self, direction, data):
        self.history.append([int(time.time()*1000), direction, data[:96].hex(" ").upper(), len(data)])

    def snapshot(self, monitor=False):
        age = round(asyncio.get_running_loop().time()-self.last, 1) if self.state else None
        return dict(online=self.writer is not None, age=age, control=self.writable,
                    frames=self.frames, errors=self.discarded, drops=self.disconnects,
                    attempts=self.attempts, ok=self.ok, latency=self.latency,
                    host=self.host, port=self.port, window=list(self.window),
                    blocked=self.blocked, timeouts=self.timeouts, result=self.last_result,
                    trend=list(self.trend), failed=self.failures, history=list(self.history) if monitor else [])

    async def probe(self):
        if self.testing:
            return "busy"
        self.testing = True
        try:
            if self.writer is None:
                try:
                    _, w = await asyncio.wait_for(asyncio.open_connection(self.host, self.port), 4)
                    w.close()
                    with suppress(OSError, TimeoutError):
                        await asyncio.wait_for(w.wait_closed(), 1)
                except OSError:
                    return "offline"
            count = self.frames
            for _ in range(50):
                await asyncio.sleep(.1)
                if self.frames > count and self.state:
                    return "ok"
            return "silent"
        finally:
            self.testing = False

    async def run(self):
        delay = 1
        loop = asyncio.get_running_loop()
        while True:
            decoder = self.decode()
            try:
                reader, self.writer = await asyncio.wait_for(
                    asyncio.open_connection(self.host, self.port), 6)
                self.last = loop.time()
                while True:
                    remaining = 30 - (loop.time() - self.last)
                    data = await asyncio.wait_for(reader.read(4096), remaining)
                    if not data:
                        break
                    self.record("RX", data)
                    before = decoder.invalid
                    states = list(decoder.feed(data))
                    self.discarded += decoder.invalid - before
                    for state in states:
                        self.last = loop.time()
                        delay = 1
                        self.state = state
                        self.frames += 1
                        self.updated.set()
                        self.notify()
                        if self.pending:
                            field, value, future = self.pending
                            if not future.done() and state[field] == value:
                                future.set_result(True)
            except OSError:
                pass
            finally:
                if self.writer:
                    self.disconnects += 1
                else:
                    self.failures += 1
                self.state = None
                self.updated.set()
                if self.pending and not self.pending[2].done():
                    self.pending[2].set_result(False)
                writer, self.writer = self.writer, None
                if writer:
                    writer.close()
                    with suppress(OSError, TimeoutError):
                        await asyncio.wait_for(writer.wait_closed(), 2)
                self.notify()
            await asyncio.sleep(delay)
            delay = min(30, delay * 2)

    async def wait_window(self, session):
        """GZ bench timing. Never write on timeout or across reconnects."""
        loop = asyncio.get_running_loop()
        end = loop.time() + 2.5
        start, stop = (n/1000 for n in self.window)
        while True:
            now = loop.time()
            if session is not self.writer or not self.state or now >= end:
                raise ConnectionError("No safe send window")
            age = now - self.last
            if start <= age <= stop:
                return
            self.updated.clear()
            delay = min(end-now, start-age if age < start else end-now)
            try:
                await asyncio.wait_for(self.updated.wait(), delay)
            except TimeoutError:
                pass

    async def apply(self, changes):
        packets = [(k, v, self.encode(k, v)) for k, v in changes]
        if not self.writable:
            raise ValueError("Read-only entry")
        session = self.writer
        queued = time.monotonic()
        async with self.lock:
            if time.monotonic() - queued > 2.5:
                self.blocked += 1
                raise ConnectionError("Command expired in queue")
            if session is not self.writer:
                raise ConnectionError("Session changed")
            loop = asyncio.get_running_loop()
            for field, value, packet in packets:
                if self.writer is not session or not self.writer or not self.state or loop.time() - self.last > 10:
                    raise ConnectionError("No recent indoor-unit status")
                if field == "temperature" and self.state["mode"] == "fan_only":
                    raise ValueError("Temperature unavailable in fan mode")
                if self.state[field] == value:
                    continue
                self.last_result = "waiting"
                try:
                    await self.wait_window(session)
                except ConnectionError:
                    self.blocked += 1
                    self.last_result = "blocked"
                    raise
                self.last_result = "idle"
                if not self.writable:
                    raise ValueError("Read-only entry")
                if field == "temperature" and self.state["mode"] == "fan_only":
                    raise ValueError("Temperature unavailable in fan mode")
                if self.state[field] == value:
                    continue
                future = loop.create_future()
                self.pending = (field, value, future)
                try:
                    start = loop.time()
                    self.last_result = "sent"
                    self.attempts += 1
                    self.record("TX", packet)
                    self.writer.write(packet)
                    await asyncio.wait_for(self.writer.drain(), 2)
                    if not await asyncio.wait_for(future, 5):
                        raise ConnectionError("Disconnected")
                    self.ok += 1
                    self.latency = round((loop.time()-start)*1000)
                    self.trend.append([int(time.time()*1000), self.latency])
                    self.last_result = "ok"
                except TimeoutError:
                    self.timeouts += 1
                    self.last_result = "timeout"
                    raise
                except OSError:
                    self.last_result = "lost"
                    raise
                finally:
                    self.pending = None
