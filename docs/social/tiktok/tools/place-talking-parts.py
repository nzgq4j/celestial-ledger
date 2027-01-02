"""Put a talking picture that was filmed in parts back at the times it belongs to in the full voiceover.

Filming only the parts where she is on screen costs less. Between parts the last frame is held; those
frames are never seen. Each part is given as its start in the voiceover, its end, and its start in the
filmed clip, in seconds.

Needs ffmpeg.
python place-talking-parts.py talk.mp4 daisy.mp4 <length> 0,6.78,0 9.88,16.9,6.98 ...
"""
import subprocess
import sys

FPS = 30
source, target, length = sys.argv[1], sys.argv[2], float(sys.argv[3])
parts = [tuple(map(float, p.split(","))) for p in sys.argv[4:]]
probe = ["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height,r_frame_rate", "-of", "csv=p=0"]
w, h, rate = subprocess.run([*probe, source], capture_output=True, text=True, check=True).stdout.strip().split(",")
W, H, RATE = int(w), int(h), int(rate.split("/")[0]) / int(rate.split("/")[1])

raw = ["-f", "rawvideo", "-pix_fmt", "yuv420p"]
src = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-i", source, *raw, "-"], stdout=subprocess.PIPE)
size = W * H * 3 // 2
frames = []
while len(b := src.stdout.read(size)) == size:
    frames.append(b)
dst = subprocess.Popen(
    ["ffmpeg", "-y", "-loglevel", "error", *raw, "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
    + ["-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p", "-movflags", "+faststart", target],
    stdin=subprocess.PIPE,
)
for n in range(round(length * FPS)):
    t = n / FPS
    start, end, at = [p for p in parts if p[0] <= t + 1e-6][-1]
    k = int((at + min(t, end - 1 / RATE) - start) * RATE + 1e-3)
    dst.stdin.write(frames[min(k, len(frames) - 1)])
dst.stdin.close()
sys.exit(dst.wait())
