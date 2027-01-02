# María's opening and closing clips, in Spanish

The counterparts of Daisy's two reusable clips (`../../series/daily/`) for the January goal of 5,000 followers.

`opening.mp4` (2.9 seconds) and `closing.mp4` (8.5 seconds), 1080 × 1920, 30 fps, each with voice and music.
`daisy.mp4` is her talking footage without words (HeyGen Avatar 6, from `voiceover.mp3`).

- Opening: Soy María, y así viene tu día.
- Closing: Queremos llegar a cinco mil seguidores este mes, así que pícale a ese botón y vamos a
  ver a dónde nos llevan las estrellas juntos.

Voice: ElevenLabs "Adri Chilanga", Eleven v4 (`art/open.mp3`, `art/close.mp3`). Music as in `../maria-big-three`.
Her colors are in `tools/lib/maria.mjs`.

The tool makes both as one film, `video.mp4`; then cut it. The opening stops before she blinks.

```bash
node docs/social/tiktok/tools/video-maria-cta.mjs
cd docs/social/tiktok/posts/maria-cta
ffmpeg -i video.mp4 -frames:v 86 -t 2.8667 -af "afade=t=out:st=2.72:d=0.14" -c:v libx264 -crf 17 -c:a aac -b:a 192k opening.mp4
ffmpeg -ss 3.1 -i video.mp4 -af "afade=t=in:d=0.04" -c:v libx264 -crf 17 -c:a aac -b:a 192k closing.mp4
```
