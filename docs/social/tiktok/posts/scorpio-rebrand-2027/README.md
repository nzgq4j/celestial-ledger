# TikTok video: Scorpio, The 2027 Rebrand

`video.mp4`: 70.6 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. The year for Scorpio told as a brand launch in four phases. New Scorpio stays pixelated until the New Moon in Scorpio. Eighth of a set of twelve, one for each sign. `cover.png` is the cover image.

## Caption

```text
SCORPIO ♏ 2027 is your REBRAND year, and here is the full launch plan 🦂🔥

❌ Old Scorpio: "I'm fine!" while rereading texts from 2019
👀 New Scorpio: coming soon...

MEET YOUR TEAM
⚫ Pluto, your ruler, in your home house all year: deep cleaning. DEEP.
🔴 Mars, your other ruler: he comes home in September

THE LAUNCH PLAN
🧹 PHASE 1, LET IT GO: Full Moon in Scorpio, Apr 20. Old letters? Gone.
📦 PHASE 2, LET IT ALL GO: a SECOND Full Moon in Scorpio, May 20. Yes. That box too.
🌑 PLOT TWIST: total solar eclipse in Leo, Aug 2. Big career moment. Wear the good suit. 🏆
🏍️ PHASE 3, SHOW YOUR POWER: Mars in Scorpio, Sep 1 to Oct 15. Full throttle. Bring the cat 🐈‍⬛
🧲 PHASE 4, MAGNET MODE: Venus in Scorpio, Oct 7 to Nov 1. Don't chase. Attract.
🌑 THE BIG REVEAL: New Moon in Scorpio, Oct 29. Two days before Halloween. Of course it is 🎃

✅ New Scorpio: open book. Locked diary. Still mysterious. 👑

So what are you rebranding in 2027? Your career? Your closet? Your "I'm not mad, I'm just taking notes" face? 😂 Tell me in the comments 👇 Or don't, and just stare. I'll know. Save this so you have your dates all year, and send it to the Scorpio who will watch it, say nothing, and remember it forever 🖤

Not a Scorpio? Drop your sign below, the whole zodiac is getting a makeover 👀

Get your free daily horoscope at celestialatlas.app ✨

#scorpio #scorpio2027 #scorpioseason #scorpiotiktok #scorpiowoman #scorpioman #scorpiozodiac #2027rebrand #rebrand #2027horoscope #horoscope2027 #astrology #astrologytok #astrology2027 #zodiac #zodiacsigns #marsinscorpio #venusinscorpio #plutoinaquarius #solareclipse #fullmooninscorpio #newmooninscorpio #watersigns #lettinggo #glowup #celestialatlas #fyp
```

## The 2027 sky in the video

The dates on screen are read from `../../data/sky-2027.json` (the app's engine, astronomy-engine 2.1.19, tropical zodiac) and shown in US Eastern time. The script stops if a placement does not match or if a spoken date differs from the one on screen. Houses are whole sign houses counted from Scorpio.

| In the video                | Engine result (UTC)                                     | On screen      |
| --------------------------- | ------------------------------------------------------- | -------------- |
| Pluto in Aquarius           | In Aquarius on Jan 1, no sign change in 2027            | All year       |
| Full Moon in Scorpio        | Apr 20 22:27, Moon 0°37′ Scorpio                        | Apr 20         |
| Second Full Moon in Scorpio | May 20 10:59, Moon 29°13′ Scorpio                       | May 20         |
| Total solar eclipse         | Aug 2 10:06, Sun 9°55′ Leo                              | Aug 2          |
| Mars in Scorpio             | Into Scorpio Sep 2 01:51, into Sagittarius Oct 15 23:13 | Sep 1 – Oct 15 |
| Venus in Scorpio            | Into Scorpio Oct 8 03:58, into Sagittarius Nov 1 07:34  | Oct 7 – Nov 1  |
| New Moon in Scorpio         | Oct 29 13:37, Moon 5°54′ Scorpio                        | Oct 29         |

## Art

`art/`: seven scenes of the Scorpio character painted from the one in `../zodiac-cast`, plus Pluto, painted for this video, and Mars from `../pick-a-planet`. ElevenLabs Image. Phase scenes with little space above the head have extra plain background added at the top so the headline clears it.

## Voiceover

`voiceover.mp3`, ElevenLabs model eleven_v4, sped up 16% in the video with pitch kept.

```text
Scorpio! Twenty twenty-seven is your rebrand! Old Scorpio? Saying, I'm fine! Rereading texts from twenty nineteen! New Scorpio? Coming soon! Here's the launch plan! Meet your team! Pluto, your ruler, in your home house, all year! Deep cleaning! And Mars, your other ruler! He comes home in September! Phase one! Let it go! April twentieth, Full Moon in Scorpio! Old letters? Gone! Phase two! Let it all go! May twentieth, a second Full Moon in Scorpio! Yes! That box too! Plot twist! August second, total solar eclipse in Leo! Big career moment! Wear the good suit! Phase three! Show your power! Mars in Scorpio, September first to October fifteenth! Full throttle! Bring the cat! Phase four! Magnet mode! Venus in Scorpio, October seventh to November first! Don't chase! Attract! And October twenty-ninth! New Moon in Scorpio! The big reveal! New Scorpio! Open book! Locked diary! Still mysterious! So what are you rebranding? Tell me in the comments! And get your free daily horoscope, at celestialatlas dot app!
```

## Music

`music.mp3`, ElevenLabs Music (eleven_music_v2_5, instrumental), dark bass house with spy guitar, 126 BPM. The final hit follows the last word.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`). The scenes are drawn by `../../tools/lib/rebrand-video.mjs`; the script below holds only the text, dates and art positions.

```bash
node docs/social/tiktok/tools/video-scorpio-rebrand-2027.mjs
```
