# TikTok video: Gemini 2027 deep dive

`video.mp4`: 50.6 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. A hook,
nine 2027 highlights for Gemini and a closing slide, each switching as its line
is spoken.

## Caption

```text
Gemini, 2027 is YOUR year to shine ✨♊ Here's your full year decoded, date by date:

⚡ Uranus in Gemini ALL YEAR: expect the unexpected and reinvent yourself
🪐 Saturn in Aries lights up your friendship zone ALL YEAR: build your dream team
☿ Mercury, your ruler, races through Gemini May 8 – May 28: big brain season!
🎂 Gemini season May 21 – Jun 21: birthday energy!
🌑 New Moon in Gemini Jun 4: your fresh start, set that intention
💖 Venus in Gemini Jun 8 – Jul 2: charm on max
🔁 Mercury retrograde Jun 10 – Jul 4: pause, rethink, reconnect
🌘 Total solar eclipse in Leo Aug 2, your communication zone: speak your truth
🌕 Full Moon in Gemini Dec 13: celebrate how far you've come

Both of your twins are going to love this year 👯 Tag the Gemini in your life and save this for 2027!

Your daily Gemini horoscope is FREE at celestialatlas.app

#gemini #gemini2027 #geminiseason #geminitiktok #geminigang #geminibaby #horoscope #horoscope2027 #astrology #astrology2027 #zodiac #zodiacsigns #airsigns #mercuryretrograde #uranus #newmoon #fullmoon #astrologytiktok #dailyhoroscope #fyp
```

## The 2027 sky in the video

Every date and placement on the slides is read from `../../data/sky-2027.json`,
made with the app's engine (`celestial-atlas/src/engine/ephemeris.ts`,
astronomy-engine 2.1.19, tropical zodiac, geocentric apparent ecliptic
longitudes of date). The slides show dates in US Eastern time.

| Slide                      | Engine result (UTC)                                                          | On the slide    |
| -------------------------- | ---------------------------------------------------------------------------- | --------------- |
| Uranus in Gemini           | 2°18′ Gemini on Jan 1, no sign change in 2027                                | All year        |
| Saturn in Aries            | 8°19′ Aries on Jan 1, no sign change in 2027                                 | All year        |
| Mercury in Gemini          | Into Gemini May 9 01:58 (May 8 21:58 Eastern), into Cancer May 28 17:07      | May 8 – May 28  |
| Gemini season              | Sun into Gemini May 21 06:18, into Cancer Jun 21 14:10                       | May 21 – Jun 21 |
| New Moon in Gemini         | Jun 4 19:40, 13°58′ Gemini                                                   | Jun 4           |
| Venus in Gemini            | Into Gemini Jun 8 12:31, into Cancer Jul 3 02:00 (Jul 2 22:00 Eastern)       | Jun 8 – Jul 2   |
| Mercury retrograde         | Retrograde Jun 10 18:18 at 6°21′ Cancer, direct Jul 4 19:40 at 27°28′ Gemini | Jun 10 – Jul 4  |
| Total solar eclipse in Leo | Aug 2 10:06, Sun 9°55′ Leo                                                   | Aug 2           |
| Full Moon in Gemini        | Dec 13 16:09, 21°25′ Gemini                                                  | Dec 13          |

## Voiceover

`voiceover.mp3` (54.6 s as generated), ElevenLabs voice "Libby", model
eleven_v4, sped up 10% in the video with pitch kept.

```text
Gemini, twenty twenty-seven is YOUR year to shine! Uranus is in Gemini all year long. Expect the unexpected and reinvent yourself! Saturn in Aries lights up your friendship zone all year. Build your dream team! Your ruler Mercury races through Gemini from May eighth to May twenty-eighth. Big brain season! Gemini season runs May twenty-first to June twenty-first. Birthday energy! The New Moon in Gemini on June fourth is your fresh start, so set that intention! Venus visits Gemini from June eighth to July second. Charm on max! Mercury turns retrograde from June tenth to July fourth. Pause, rethink, reconnect! August second brings a total solar eclipse in Leo, your communication zone. Speak your truth! And the Full Moon in Gemini on December thirteenth? Celebrate how far you've come! Get your daily Gemini horoscope free at celestialatlas dot app!
```

## Music

`music.mp3` (60 s), ElevenLabs Music (eleven_music_v2_5, instrumental), bright
synth-pop at about 126 BPM, about 9 dB under the voice.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`).

```bash
npx -y tsx docs/social/tiktok/tools/sky-2027.ts > docs/social/tiktok/data/sky-2027.json
```

```bash
node docs/social/tiktok/tools/post-gemini-2027.mjs
```

```bash
node docs/social/tiktok/tools/video-voiced-slides.mjs gemini-2027
```
