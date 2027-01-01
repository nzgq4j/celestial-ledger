"""Bring a 24 fps lip-matched clip back to the 30 fps of the footage it was made from.

The lip-matching service keeps four of every five frames, which makes a camera move stutter. This puts
those frames back on their own slots, builds the missing fifth by following the motion between its two
neighbours, and eases out one-frame jumps in position and light (--seam, the 30 fps frame number before the jump).

Needs ffmpeg, numpy and opencv-python-headless.
python smooth-lip-match.py lip24.mp4 daisy.mp4 --seam 454 --seam 221
"""
import argparse
import subprocess

import cv2
import numpy as np

W, H, EASE = 1080, 1920, 16
p = argparse.ArgumentParser()
p.add_argument("source")
p.add_argument("target")
p.add_argument("--seam", type=int, action="append", default=[])
a = p.parse_args()

dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))


def flow(x, y):
    """Where each pixel of x is found in y."""
    s = [cv2.cvtColor(cv2.resize(i, (W // 2, H // 2), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY) for i in (x, y)]
    f = cv2.GaussianBlur(dis.calc(*s, None), (0, 0), 3)
    return cv2.resize(f, (W, H)) * 2


def move(img, f, k):
    return cv2.remap(img, gx + f[..., 0] * k, gy + f[..., 1] * k, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


def between(x, y):
    mid = lambda u, v: move(u, flow(u, v), -0.5)
    return cv2.addWeighted(mid(x, y), 0.5, mid(y, x), 0.5, 0)


src = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-i", a.source, "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE)
COLOR = ["-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709"]
dst = subprocess.Popen(
    ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "30", "-i", "-"]
    + ["-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p"]
    + COLOR + ["-movflags", "+faststart", a.target],
    stdin=subprocess.PIPE,
)
n, last, active = 0, None, []


def put(img):
    global n, last
    if n - 1 in a.seam:
        f = flow(last, img)
        gap = last.astype(np.float32) - move(img, f, 1)
        light = cv2.GaussianBlur(cv2.resize(gap, (W // 8, H // 8), interpolation=cv2.INTER_AREA), (0, 0), 9)
        active.append((n, f, cv2.resize(light, (W, H))))
    last = img
    for start, f, light in active:
        u = (n - start + 1) / (EASE + 1)
        if u < 1:
            k = 1 - u * u * (3 - 2 * u)
            img = np.clip(move(img, f, k) + light * k, 0, 255).astype(np.uint8)
    dst.stdin.write(img.tobytes())
    n += 1


prev, i = None, 0
while len(raw := src.stdout.read(W * H * 3)) == W * H * 3:
    img = np.frombuffer(raw, np.uint8).reshape(H, W, 3)
    if i % 4 == 3:  # the dropped frame comes before every fourth one kept
        put(between(prev, img))
    put(img)
    prev, i = img, i + 1
dst.stdin.close()
dst.wait()
print(i, "frames in,", n, "out")
