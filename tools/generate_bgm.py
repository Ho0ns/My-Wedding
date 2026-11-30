# -*- coding: utf-8 -*-
"""Generate a gentle, original 32-second music-box loop as a BGM placeholder.

Run from the project root:
    python tools/generate_bgm.py

Replace assets/audio/bgm-placeholder.wav with your own licensed song and
update CONFIG.bgm.src in assets/js/config.js.
"""
from __future__ import annotations

import math
import wave
from pathlib import Path

SR = 22050
DURATION = 32.0
N = int(SR * DURATION)
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "audio" / "bgm-placeholder.wav"

# Equal-tempered note frequencies, A4 = 440.
def note(name: str) -> float:
    names = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5,
             "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}
    pitch, octave = name[:-1], int(name[-1])
    midi = 12 * (octave + 1) + names[pitch]
    return 440.0 * 2 ** ((midi - 69) / 12)


def add_tone(buf, start: float, freq: float, length: float, amp: float,
             attack: float = 0.006, decay: float = 2.4, harmonics=(1.0, 0.32, 0.12)) -> None:
    """Add a soft struck-string/music-box tone, wrapping around the loop."""
    begin = int(start * SR)
    count = int(length * SR)
    for i in range(count):
        t = i / SR
        env = min(1.0, t / attack) * math.exp(-decay * t)
        if t > length - 0.08:
            env *= max(0.0, (length - t) / 0.08)
        if env <= 0:
            continue
        phase = 2 * math.pi * freq * t
        value = sum(h * math.sin(phase * (k + 1)) for k, h in enumerate(harmonics))
        buf[(begin + i) % N] += amp * env * value


def add_pad(buf, start: float, freqs, length: float, amp: float) -> None:
    begin = int(start * SR)
    count = int(length * SR)
    for i in range(count):
        t = i / SR
        attack = min(1.0, t / 1.25)
        release = min(1.0, (length - t) / 1.4) if t > length - 1.4 else 1.0
        env = attack * max(0.0, release)
        if env <= 0:
            continue
        value = 0.0
        for f in freqs:
            value += math.sin(2 * math.pi * f * t + 0.35 * math.sin(2 * math.pi * 0.17 * t))
        buf[(begin + i) % N] += amp * env * value / len(freqs)


def main() -> None:
    buf = [0.0] * N

    # 8 bars of 4 seconds. The last chord resolves back to the first for looping.
    progression = [
        ("C3", ["C3", "G3", "D4", "E4"], ["C4", "E4", "G4", "B4", "D5"]),
        ("G2", ["G2", "D3", "B3", "D4"], ["B3", "D4", "G4", "B4", "D5"]),
        ("A2", ["A2", "E3", "C4", "E4"], ["A3", "C4", "E4", "G4", "C5"]),
        ("F2", ["F2", "C3", "G3", "A3"], ["F3", "A3", "C4", "E4", "G4"]),
    ]

    for bar in range(8):
        start = bar * 4.0
        root_name, pad_notes, arp_notes = progression[bar % 4]
        root = note(root_name)

        # Low, breathing pad.
        add_pad(buf, start, [note(n) for n in pad_notes], 4.2, 0.055)
        # Soft bass.
        add_tone(buf, start, root, 4.1, 0.075, attack=0.02, decay=0.9,
                 harmonics=(1.0, 0.18, 0.06))

        # Music-box arpeggio. A small humanised offset avoids a mechanical feel.
        pattern = [0, 2, 1, 3, 2, 4, 3, 1]
        for step, idx in enumerate(pattern):
            offset = [0, 0.012, -0.008, 0.02, 0.006, -0.014, 0.018, 0.004][step % 8]
            f = note(arp_notes[idx % len(arp_notes)])
            add_tone(buf, start + step * 0.5 + offset, f,
                     2.0, 0.044 if step % 2 == 0 else 0.032,
                     attack=0.004, decay=2.8,
                     harmonics=(1.0, 0.26, 0.08))

        # A sparse top-line every other bar, like a distant music box.
        if bar % 2 == 0:
            top = note(["E5", "D5", "C5", "A4", "G4", "A4", "B4", "C5"][bar])
            add_tone(buf, start + 0.14, top, 3.2, 0.065, attack=0.012,
                     decay=1.7, harmonics=(1.0, 0.2, 0.06))

        # One low bell at the turn of each phrase.
        if bar % 4 == 0:
            add_tone(buf, start + 0.02, note("C6"), 2.4, 0.022, attack=0.002,
                     decay=2.2, harmonics=(1.0, 0.1, 0.05))

    # Gentle multi-tap space. All taps wrap, keeping the loop seamless.
    wet = [0.0] * N
    taps = [(0.19, 0.30), (0.37, 0.18), (0.56, 0.10), (0.83, 0.055)]
    for delay, gain in taps:
        d = int(delay * SR)
        for i in range(N):
            wet[i] += buf[(i - d) % N] * gain
    for i in range(N):
        buf[i] = buf[i] * 0.86 + wet[i] * 0.34

    # Peak normalise, then trim the very edges to avoid clicks.
    peak = max(1e-9, max(abs(x) for x in buf))
    scale = 0.58 / peak
    fade = int(0.012 * SR)
    frames = bytearray()
    for i, x in enumerate(buf):
        x *= scale
        if i < fade:
            x *= i / fade
        if i > N - fade:
            x *= (N - i) / fade
        sample = max(-32768, min(32767, int(x * 32767)))
        frames += sample.to_bytes(2, "little", signed=True)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(OUT), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes(bytes(frames))
    print(f"Generated {OUT} ({OUT.stat().st_size / 1024 / 1024:.2f} MB)")


if __name__ == "__main__":
    main()
