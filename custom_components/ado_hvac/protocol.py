"""HK indoor-unit frames, independent of Home Assistant."""
from functools import reduce
from operator import xor

POWER = {False: 0xCC, True: 0x33}
MODE = {"cool": 1, "fan_only": 2}
FAN = {"low": 1, "medium": 2, "high": 4, "auto": 8}
TEMP = {n: 80 + 2*n for n in range(16, 31)}
FIELDS = {"power": POWER, "mode": MODE, "temperature": TEMP, "fan": FAN}


def command(field, value):
    if field not in FIELDS or value not in FIELDS[field]:
        raise ValueError("Unsupported HVAC setting")
    data = bytearray.fromhex("55 01 FE 00 00 00 00 00 00 00 00")
    data[3 + list(FIELDS).index(field)] = FIELDS[field][value]
    data.append(reduce(xor, data))
    return bytes(data)


class Decoder:
    def __init__(self):
        self.buffer = bytearray()
        self.invalid = 0

    def feed(self, data):
        self.buffer.extend(data)
        while len(self.buffer) >= 12:
            f = self.buffer[:12]
            if f[0] != 0x55 or f[1] ^ f[2] != 255 or reduce(xor, f):
                self.invalid += 1
                del self.buffer[0]
                continue
            del self.buffer[:12]
            if f[:4] != b"\x55\xfd\x02\x34":
                continue
            state = {}
            for i, (name, codes) in enumerate(FIELDS.items(), 4):
                code = f[i] & 15 if name == "fan" else f[i]
                state[name] = next((k for k, v in codes.items() if code == v), None)
            if state["power"] is not None and state["mode"] is not None:
                yield state
