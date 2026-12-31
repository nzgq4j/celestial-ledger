"""The loop for "Your Cat Explains Tarot": mystical music with a cat purring under it.
The music has three phrases 12 seconds apart. The loop is those 36 seconds; the swell before the first
phrase plays over the end, and the echoes after the last one play under the beginning.
Usage: python3 sound-cat-loop.py <post folder> [how far the purr sits under the music, dB]"""

import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48000
post = Path(sys.argv[1])
UNDER = float(sys.argv[2]) if len(sys.argv) > 2 else 11


def read(name):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(post / "sound" / name), "-f", "f32le", "-ar", str(SR), "-ac", "2", "-"],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(raw, "<f4").reshape(-1, 2).T.astype(float)


def shape(x, curve):
    """Changes the tone; the sound wraps round, so the loop stays whole."""
    f = np.fft.rfftfreq(x.shape[1], 1 / SR)
    return np.fft.irfft(np.fft.rfft(x) * curve(np.maximum(f, 1)), x.shape[1])


def level(x, secs):
    """How loud it is around each moment."""
    n = x.shape[1]
    k = np.exp(-0.5 * (np.minimum(np.arange(n), n - np.arange(n)) / SR / secs) ** 2)
    return np.sqrt(np.maximum(np.fft.irfft(np.fft.rfft((x**2).mean(0)) * np.fft.rfft(k / k.sum()), n), 1e-12))


rms = lambda x: np.sqrt((x**2).mean())
db = lambda r: 20 * np.log10(r)
phone = lambda f: 1 / np.sqrt(1 + (350 / f) ** 4)  # what a phone speaker keeps

# the music: find the exact distance between phrases, then fold it round
m = read("mystical.mp3")
mono = m.mean(0)
hop = 240
onset = np.maximum(np.diff(np.log(np.sqrt((mono[: len(mono) // hop * hop].reshape(-1, hop) ** 2).mean(1)) + 1e-4)), 0)
lags = np.arange(2300, 2500)
fit = [(onset[:-k] * onset[k:]).sum() for k in lags]
phrase = lags[int(np.argmax(fit))] * hop / SR
first = 400 + int(np.argmax(onset[400:660]))
START = first * hop / SR - 0.01
N = round(3 * phrase * SR)
music = np.zeros((2, N))
at = (np.arange(m.shape[1]) - round(START * SR)) % N
for c in (0, 1):
    np.add.at(music[c], at, m[c])
music *= (level(music, 0.6) / rms(music)) ** -0.3  # lifts the quiet echoes a little

# the purr: 36 seconds of the 20-second loop, joined where the breathing matches
p = read("purr.mp3")
p = np.concatenate([p, p, p], 1)
env = level(p, 0.12)
J = round(1.5 * SR)
score = [(np.corrcoef(env[s : s + J], env[s + N : s + N + J])[0, 1], s) for s in range(0, 20 * SR, SR // 20)]
match, s = max(score)
purr = p[:, s : s + N].copy()
fade = np.sin(np.linspace(0, np.pi / 2, J))
purr[:, :J] = purr[:, :J] * fade + p[:, s + N : s + N + J] * fade[::-1]
# less of the deep rumble, more of the warm middle that phones can play, nothing sharp on top
purr = shape(purr, lambda f: (1 / np.sqrt(1 + (130 / f) ** 4)) * (1 + 2.6 / (1 + (260 / f) ** 4)) / np.sqrt(1 + (f / 1500) ** 4))
purr *= (level(purr, 1.0) / rms(purr)) ** -0.6
purr *= rms(shape(music, phone)) / rms(shape(purr, phone)) * 10 ** (-UNDER / 20)

mix = music + purr
mix *= 0.14 / rms(mix)
over = np.abs(mix) > 0.6
mix = np.where(over, np.sign(mix) * (0.6 + 0.25 * np.tanh((np.abs(mix) - 0.6) / 0.25)), mix)
with wave.open(str(post / "purr-loop.wav"), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix.T * 32767).astype("<i2").tobytes())
subprocess.run(
    ["ffmpeg", "-v", "error", "-y", "-stream_loop", "1", "-i", str(post / "purr-loop.wav"), "-c:a", "libmp3lame", "-b:a", "256k", str(post / "purr-loop-2x.mp3")],
    check=True,
)
ph = shape(purr, phone), shape(music, phone)
quiet = np.sort(level(ph[1], 0.4))[: N // 4].mean()
print(f"phrases {phrase:.3f} s apart, first at {START:.2f}; loop {N / SR:.3f} s; purr breathing match at the join {match:.2f}")
print(f"purr against music, dB: full sound {db(rms(purr) / rms(music)):.1f}, phone {db(rms(ph[0]) / rms(ph[1])):.1f}, phone between notes {db(rms(ph[0]) / quiet):.1f}")
print(f"step at the repeat {np.abs(mix[:, 0] - mix[:, -1]).max():.4f}, usual step {np.abs(np.diff(mix)).mean():.4f}, largest {np.abs(np.diff(mix)).max():.4f}, softened peaks {100 * over.mean():.3f}%")
print("level each second", [int(round(db(rms(mix[:, i : i + SR])))) for i in range(0, N, SR)])
