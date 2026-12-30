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

    def record(self, direction, data):
        self.history.append([int(time.time()*1000), direction, data[:96].hex(" ").upper(), len(data)])

    def snapshot(self, monitor=False):
        age = round(asyncio.get_running_loop().time()-self.last, 1) if self.state else None
        return dict(online=self.writer is not None, age=age, control=self.writable,
                    frames=self.frames, errors=self.discarded, drops=self.disconnects,
                    attempts=self.attempts, ok=self.ok, latency=self.latency,
                    failed=self.failures, history=list(self.history) if monitor else [])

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

    async def apply(self, changes):
        packets = [(k, v, self.encode(k, v)) for k, v in changes]
        if not self.writable:
            raise ValueError("Read-only entry")
        session = self.writer
        async with self.lock:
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
                future = loop.create_future()
                self.pending = (field, value, future)
                try:
                    start = loop.time()
                    self.attempts += 1
                    self.record("TX", packet)
                    self.writer.write(packet)
                    await asyncio.wait_for(self.writer.drain(), 2)
                    if not await asyncio.wait_for(future, 5):
                        raise ConnectionError("Disconnected")
                    self.ok += 1
                    self.latency = round((loop.time()-start)*1000)
                finally:
                    self.pending = None
