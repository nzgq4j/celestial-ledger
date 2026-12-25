# TikTok video: fast-paced horoscopes

`video.mp4`: 33.9 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. A hook,
one slide per sign (Aries to Pisces) and a closing slide, each switching as
its sign is spoken, with zooms and slide transitions.

## Caption

```text
What's your sign? ✨ Aries to Pisces in 30 seconds!

Your daily horoscope is free at celestialatlas.app

#horoscope #zodiac #astrology #zodiacsigns #dailyhoroscope #astrologytiktok
```

## Voiceover

`voiceover.mp3` (40.6 s as generated), ElevenLabs voice "Libby", model
eleven_v4. In the video the pauses between lines are shortened and the voice is
sped up 10% with pitch kept.

```text
Okay, what's your sign? Let's go! Aries, bold and unstoppable! Taurus, steady and loyal! Gemini, quick and curious! Cancer, big heart, total protector! Leo, warm and born to shine! Virgo, sharp and practical! Libra, fair and fabulous! Scorpio, intense and magnetic! Sagittarius, adventure, always! Capricorn, driven and built for the climb! Aquarius, inventive and one of a kind! Pisces, dreamy and imaginative! Get your daily horoscope free at celestialatlas dot app!
```

## Music

`music.mp3` (35 s), ElevenLabs Music (eleven_music_v2_5, instrumental), upbeat
electronic pop at about 124 BPM. It sits about 9 dB under the voice and fades
out over the last 1.2 seconds.

## Rebuild

Slide timing is in `timing.json` (one spoken line per slide).

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`).

```bash
node docs/social/tiktok/tools/post-horoscopes-hype.mjs
```

```bash
node docs/social/tiktok/tools/video-voiced-slides.mjs horoscopes-hype
```

Sign names, glyphs, dates, keywords and constellation figures come from the
app (`celestial-atlas/src/engine/atlas.ts` and `celestial-atlas/src/ui/signArt.ts`).
