# TikTok video: fast-paced horoscopes

`video.mp4`: 33.9 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. A hook,
one slide per sign (Aries to Pisces) and a closing slide, each switching as
its sign is spoken, with zooms and slide transitions.

## Caption

```text
What's your sign? ✨ All 12 zodiac signs in 30 seconds, from bold Aries to dreamy Pisces! ♈♉♊♋♌♍♎♏♐♑♒♓

Watch for your sign and tell us in the comments: did we nail your vibe? 👀

🔥 Fire signs: Aries, Leo, Sagittarius
🌿 Earth signs: Taurus, Virgo, Capricorn
💨 Air signs: Gemini, Libra, Aquarius
🌊 Water signs: Cancer, Scorpio, Pisces

Tag your bestie, your crush and that one friend who blames everything on Mercury retrograde 😂

Your daily horoscope is FREE every day at celestialatlas.app, with real planet positions behind every reading. Follow for a deep dive on your sign's 2027!

#horoscope #zodiac #astrology #zodiacsigns #dailyhoroscope #astrologytiktok #zodiactiktok #whatsyoursign #starsigns #aries #taurus #gemini #cancer #leo #virgo #libra #scorpio #sagittarius #capricorn #aquarius #pisces #astrologymemes #fyp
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
