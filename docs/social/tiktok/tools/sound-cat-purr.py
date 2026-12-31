"""The loop for "Your Cat Explains Tarot": a small music-box waltz with a cat purring under it.
All of it is made here, from sine waves and noise. Everything wraps round the end of the loop
(notes, echo and purr), so it repeats without a gap.
Usage: python3 sound-cat-purr.py <output.wav>"""

import sys
import wave

import numpy as np

SR = 48000
BEAT = 1.6 / 3  # 112.5 beats a minute, three to the bar
BARS = 16
N = round(BARS * 1.6 * SR)  # 25.6 seconds
rng = np.random.default_rng(9)
NAMES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def hz(n):
    semi = NAMES[n[0]] - (n[1] == "b") + 12 * (int(n[-1]) + 1)
    return 440 * 2 ** ((semi - 69) / 12)


def put(track, at, sound, level, pan):
    i = (round(at * SR) + np.arange(len(sound))) % N
    np.add.at(track[0], i, sound * level * np.cos((pan + 1) * np.pi / 4))
    np.add.at(track[1], i, sound * level * np.sin((pan + 1) * np.pi / 4))


def bell(f, dur=2.4):
    t = np.arange(round(dur * SR)) / SR
    parts = ((1, 1, 1.7), (2, 0.22, 3), (3.98, 0.16, 6), (6.9, 0.05, 14))
    s = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * d) for k, a, d in parts)
    return s * np.minimum(1, t / 0.004) * np.minimum(1, (dur - t) / 0.1)


def pluck(f, dur=0.7):
    t = np.arange(round(dur * SR)) / SR
    s = sum(np.sin(2 * np.pi * f * k * t) / k**1.6 * np.exp(-t * (5 + 3 * k)) for k in range(1, 7))
    return s * np.minimum(1, t / 0.005) * np.minimum(1, (dur - t) / 0.05)


# chord: bass, then the two notes on beats two and three. tune: (note, beat)
F, DM, BB, C, GM, AM = (
    ("F2", "A3", "C4"),
    ("D3", "A3", "F4"),
    ("Bb2", "F3", "D4"),
    ("C3", "G3", "E4"),
    ("G2", "Bb3", "D4"),
    ("A2", "C4", "E4"),
)
SONG = [
    (F, "A4 C5 F5"),
    (DM, "D5 - A4"),
    (BB, "Bb4 D5 F5"),
    (C, "E5 - -"),
    (F, "A4 C5 F5"),
    (DM, "A5 - F5"),
    (GM, "G5 F5 D5"),
    (C, "E5 - C5"),
    (BB, "D5 F5 Bb5"),
    (C, "G5 - E5"),
    (AM, "C5 E5 A5"),
    (DM, "F5 - D5"),
    (GM, "Bb4 D5 G5"),
    (C, "E5 D5 C5"),
    (F, "F5 - -"),
    (C, "C5 Bb4 G4"),
]
music = np.zeros((2, N))
for bar, (chord, tune) in enumerate(SONG):
    start = bar * 3 * BEAT
    put(music, start, pluck(hz(chord[0])), 0.42, 0)
    for beat in (1, 2):
        for k, n in enumerate(chord[1:]):
            put(music, start + beat * BEAT + rng.uniform(0, 0.012), pluck(hz(n)), 0.13, -0.35 + 0.7 * k)
    for beat, n in enumerate(tune.split()):
        if n != "-":
            put(music, start + beat * BEAT + rng.uniform(0, 0.01), bell(hz(n)), rng.uniform(0.2, 0.25), 0.12)

# a small warm room, applied round the loop
t = np.arange(round(1.3 * SR)) / SR
for c in (0, 1):
    room = np.zeros(N)
    room[: len(t)] = rng.standard_normal(len(t)) * np.exp(-t * 5.5)
    spec = np.fft.rfft(room) / np.sqrt((room**2).sum())
    f = np.fft.rfftfreq(N, 1 / SR)
    spec *= 1 / (1 + (f / 3200) ** 2) * (f > 150)
    music[c] += 0.16 * np.fft.irfft(np.fft.rfft(music[c]) * spec, N)

# The purr: about 25 soft thumps a second. Longer and lower breathing out, shorter and brighter in.
BREATH = 2.56  # ten breaths to the loop
purr = np.zeros((2, N))


def thump(low, bright):
    t = np.arange(round(0.05 * SR)) / SR
    s = np.sin(2 * np.pi * low * t + rng.uniform(0, 0.5)) * np.exp(-t * 70)
    s += 0.6 * np.sin(2 * np.pi * low * 2.3 * t) * np.exp(-t * 95)
    n = np.convolve(rng.standard_normal(len(t)), np.ones(14) / 14, "same") * np.exp(-t * 85)
    return (s + bright * n) * np.minimum(1, t / 0.003)


for b in range(10):
    for at, length, rate, low, bright, level in (
        (0.0, 1.42, 24, 120, 1.7, 1.0),
        (1.52, 0.92, 27, 150, 2.6, 0.62),
    ):
        x = 0.0
        while x < length:
            swell = np.sin(np.pi * x / length) ** 0.6
            put(purr, b * BREATH + at + x, thump(low * rng.uniform(0.94, 1.06), bright), level * swell * rng.uniform(0.8, 1.1), 0)
            x += rng.uniform(0.95, 1.05) / rate

rms = lambda a: np.sqrt((a**2).mean())
purr *= rms(music) / rms(purr) * 10 ** (-7 / 20)  # light: 7 dB under the music
mix = music + purr
mix *= 10 ** (-1.5 / 20) / np.abs(mix).max()
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix.T * 32767).astype("<i2").tobytes())
seam = np.abs(mix[:, 0] - mix[:, -1]).max()
print("seconds", N / SR, "seam step", round(seam, 4), "largest step inside", round(np.abs(np.diff(mix)).max(), 4))
for name, a in (("music", music), ("purr", purr)):
    s = np.abs(np.fft.rfft(a[0])) ** 2
    f = np.fft.rfftfreq(N, 1 / SR)
    print(name, {f"{lo}-{hi}": round(100 * s[(f >= lo) & (f < hi)].sum() / s.sum(), 1) for lo, hi in ((20, 100), (100, 300), (300, 1000), (1000, 4000), (4000, 12000))})
