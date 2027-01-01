"""Time a filmed shot to a shorter voice track, then let her settle.

The video model speaks more slowly than the recorded voice. Without this, her head keeps making its talking
movements after the words have ended, which reads as a bounce. Frames in between are built from optical flow.

python fit-closing-to-voice.py shot.mp4 out.mp4 <shot start s> <shot speech end s> <voice end s> <length s>
"""
import subprocess
import sys

import cv2
import numpy as np

src, dst = sys.argv[1:3]
start, spoke, voice, length = map(float, sys.argv[3:])
FPS = 24
c = cv2.VideoCapture(src)
F = []
while True:
    ok, f = c.read()
    if not ok:
        break
    F.append(f)
H, W = F[0].shape[:2]
rate = (spoke - start) / voice  # how much faster she has to speak
last = (len(F) - 1) / FPS
FLOOR = 0.12  # she keeps breathing slowly instead of freezing
tau = (last - spoke - FLOOR * (length - voice)) / (rate - FLOOR)
assert tau > 0.1, "not enough quiet footage after the last word"


def at(t):
    if t <= voice:
        return start + t * rate
    d = t - voice
    return spoke + FLOOR * d + (rate - FLOOR) * tau * (1 - np.exp(-d / tau))


dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))


def flow(x, y):
    s = [cv2.cvtColor(cv2.resize(i, (W // 2, H // 2), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY) for i in (x, y)]
    return cv2.resize(cv2.GaussianBlur(dis.calc(*s, None), (0, 0), 3), (W, H)) * 2


def move(img, f, k):
    return cv2.remap(img, gx - f[..., 0] * k, gy - f[..., 1] * k, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


out = subprocess.Popen(
    ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
    + ["-c:v", "libx264", "-crf", "13", "-pix_fmt", "yuv420p", dst],
    stdin=subprocess.PIPE,
)
for n in range(round(length * FPS)):
    t = float(min(at(n / FPS) * FPS, len(F) - 1))
    i = int(t)
    u = t - i
    r = F[i]
    if u >= 0.02 and i + 1 < len(F):
        a, b = F[i], F[i + 1]
        r = cv2.addWeighted(move(a, flow(a, b), u), 1 - u, move(b, flow(b, a), 1 - u), u, 0)
    out.stdin.write(r.tobytes())
out.stdin.close()
out.wait()
print(f"speech {rate:.2f} times as fast, settles over {tau:.2f} s")
