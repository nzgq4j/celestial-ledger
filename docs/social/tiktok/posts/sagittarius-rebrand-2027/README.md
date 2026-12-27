# TikTok video: Sagittarius, The 2027 Rebrand

`video.mp4`: 73.1 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. The year for Sagittarius told as a brand launch in four phases. New Sagittarius stays pixelated until the New Moon in Sagittarius. Ninth of a set of twelve, one for each sign. `cover.png` is the cover image.

## Caption

```text
SAGITTARIUS ♐ 2027 is your REBRAND year, and here is the full launch plan 🏹💜

❌ Old Sagittarius: "5 minutes away!" (still packing), 12 half-read books
👀 New Sagittarius: coming soon...

MEET YOUR TEAM
🪐 Jupiter, your ruler: everything he touches gets bigger. Including the luggage 🧳
💖 Venus, visiting your sign TWICE this year. She had fun the first time.

THE LAUNCH PLAN
🚪 PHASE 1, MAKE AN ENTRANCE: Venus in Sagittarius, Jan 7 to Feb 3. Kick the doors open!
✈️ PHASE 2, BOOK THE TRIP: Jupiter goes direct in your travel house Apr 12. One bag. Okay, three.
💼 PHASE 3, TAKE THE BIG JOB: Jupiter enters Virgo, your career house, Jul 26. Boots on the desk.
🌑 PLOT TWIST: total solar eclipse in Leo, Aug 2. New map. Bigger world 🗺️
🐎 PHASE 4, FULL GALLOP: Mars in Sagittarius, Oct 15 to Nov 25. Hold on to your hat!
🌑 THE BIG REVEAL: New Moon in Sagittarius, Nov 27.

✅ New Sagittarius: showed up. On time. With souvenirs. 👑

So what are you rebranding in 2027? Your job? Your passport photo? Your definition of "five minutes"? 😂 Tell me in the comments 👇 Save this so you have your dates all year, and send it to the Sagittarius who booked the flight first and asked questions at the gate 🐔✈️

Not a Sagittarius? Drop your sign below, the whole zodiac is getting a makeover 👀

Get your free daily horoscope at celestialatlas.app ✨

#sagittarius #sagittarius2027 #sagittariusseason #sagittariustiktok #sagittariuswoman #sagittariusman #sagittariuszodiac #2027rebrand #rebrand #2027horoscope #horoscope2027 #astrology #astrologytok #astrology2027 #zodiac #zodiacsigns #jupiterinleo #jupiterinvirgo #venusinsagittarius #marsinsagittarius #solareclipse #newmooninsagittarius #firesigns #traveltok #glowup #celestialatlas #fyp
```

## The 2027 sky in the video

The dates on screen are read from `../../data/sky-2027.json` (the app's engine, astronomy-engine 2.1.19, tropical zodiac) and shown in US Eastern time. The script stops if a placement does not match or if a spoken date differs from the one on screen. Houses are whole sign houses counted from Sagittarius.

| In the video                | Engine result (UTC)                                        | On screen       |
| --------------------------- | ---------------------------------------------------------- | --------------- |
| Venus in Sagittarius, twice | Into Sagittarius Jan 7 08:53 and Nov 1 07:34               | Visiting twice  |
| Venus in Sagittarius        | Into Sagittarius Jan 7 08:53, into Capricorn Feb 3 14:30   | Jan 7 – Feb 3   |
| Jupiter direct              | Station Apr 13 02:13, 16°59′ Leo                           | Apr 12          |
| Jupiter in Virgo            | Into Virgo Jul 26 04:45                                    | Jul 26          |
| Total solar eclipse         | Aug 2 10:06, Sun 9°55′ Leo                                 | Aug 2           |
| Mars in Sagittarius         | Into Sagittarius Oct 15 23:13, into Capricorn Nov 25 18:37 | Oct 15 – Nov 25 |
| New Moon in Sagittarius     | Nov 28 03:24, Moon 5°39′ Sagittarius                       | Nov 27          |

## Art

`art/`: seven scenes of the Sagittarius character painted from the one in `../zodiac-cast`, plus Jupiter and Venus from `../pick-a-planet`. ElevenLabs Image. Phase scenes with little space above the head have extra plain background added at the top so the headline clears it.

## Voiceover

`voiceover.mp3`, ElevenLabs model eleven_v4, sped up 16% in the video with pitch kept.

```text
Sagittarius! Twenty twenty-seven is your rebrand! Old Sagittarius? Five minutes away! Twelve half-read books! New Sagittarius? Coming soon! Here's the launch plan! Meet your team! Jupiter, your ruler! Everything he touches gets bigger! Including the luggage! And Venus, visiting your sign twice! She had fun the first time! Phase one! Make an entrance! Venus in Sagittarius, January seventh to February third! Kick the doors open! Phase two! Book the trip! April twelfth, Jupiter goes direct, in your travel house! One bag! Okay, three! Phase three! Take the big job! July twenty-sixth, Jupiter enters Virgo, your career house! Boots on the desk! Plot twist! August second, total solar eclipse in Leo! New map! Bigger world! Phase four! Full gallop! Mars in Sagittarius, October fifteenth to November twenty-fifth! Hold on to your hat! And November twenty-seventh! New Moon in Sagittarius! The big reveal! New Sagittarius! Showed up! On time! With souvenirs! So what are you rebranding? Tell me in the comments! And get your free daily horoscope, at celestialatlas dot app!
```

## Music

`music.mp3`, ElevenLabs Music (eleven_music_v2_5, instrumental), wild west house, 130 BPM. The final hit follows the last word.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`). The scenes are drawn by `../../tools/lib/rebrand-video.mjs`; the script below holds only the text, dates and art positions.

```bash
node docs/social/tiktok/tools/video-sagittarius-rebrand-2027.mjs
```
