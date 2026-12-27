# TikTok video: Leo, The 2027 Rebrand

`video.mp4`: 71.4 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. The year for Leo told as a brand launch in four phases. New Leo stays pixelated until the total solar eclipse in Leo. Fifth of a set of twelve, one for each sign. `cover.png` is the cover image.

## Caption

```text
LEO ♌ 2027 is your REBRAND year, and here is the full launch plan 🦁👑

❌ Old Leo: checking the likes, nine outfit changes before noon
👀 New Leo: coming soon...

MEET YOUR TEAM
☀️ The Sun, your ruler: literally the center of the solar system. Relatable.
🪐 Jupiter, planet of luck, in YOUR sign until July. Lucky you 🍀

THE LAUNCH PLAN
🍿 PHASE 1, PREVIEW NIGHT: Full Moon in Leo, Jan 22. One seat in the house, and it's yours.
💃 PHASE 2, REHEARSALS: Mars is back in Leo Feb 21. Practice the hair flip. Again. AGAIN!
🏎️ PHASE 3, HIT THE GAS: Jupiter goes direct in Leo Apr 12. Green light. Go, go, go!
🎂 PHASE 4, BIRTHDAY SEASON: Leo season starts Jul 22, and Venus arrives in Leo Jul 27. Bigger cake!
💰 PLOT TWIST: Jupiter enters Virgo, your money house, Jul 26. Applause, now in cash.
🌑 THE BIG REVEAL: a total solar eclipse, in LEO, Aug 2. The sky turned off the lights so you could make an entrance 🔥

✅ New Leo: still fabulous. Fully paid. Even more hair. 👑

So what are you rebranding in 2027? Your career? Your love life? Your group chat, which is now a fan club? 😂 Tell me in the comments 👇 Save this so you have your dates all year, and send it to the Leo who will watch it three times and say "that is SO me" 💛

Not a Leo? Drop your sign below, the whole zodiac is getting a makeover 👀

Get your free daily horoscope at celestialatlas.app ✨

#leo #leo2027 #leoseason #leotiktok #leowoman #leoman #leozodiac #2027rebrand #rebrand #2027horoscope #horoscope2027 #astrology #astrologytok #astrology2027 #zodiac #zodiacsigns #jupiterinleo #venusinleo #marsinleo #solareclipse #eclipseinleo #fullmooninleo #firesigns #maincharacter #glowup #celestialatlas #fyp
```

## The 2027 sky in the video

The dates on screen are read from `../../data/sky-2027.json` (the app's engine, astronomy-engine 2.1.19, tropical zodiac) and shown in US Eastern time. The script stops if a placement does not match or if a spoken date differs from the one on screen. Houses are whole sign houses counted from Leo.

| In the video        | Engine result (UTC)                      | On screen  |
| ------------------- | ---------------------------------------- | ---------- |
| Jupiter in Leo      | In Leo on Jan 1, into Virgo Jul 26 04:45 | Until July |
| Full Moon in Leo    | Jan 22 12:17, Moon 2°14′ Leo             | Jan 22     |
| Mars back in Leo    | Retrograde, into Leo Feb 21 14:15        | Feb 21     |
| Jupiter direct      | Station Apr 13 02:13, 16°59′ Leo         | Apr 12     |
| Leo season          | Sun into Leo Jul 23 01:04                | Jul 22     |
| Venus in Leo        | Into Leo Jul 27 12:29                    | Jul 27     |
| Jupiter in Virgo    | Into Virgo Jul 26 04:45                  | Jul 26     |
| Total solar eclipse | Aug 2 10:06, Sun 9°55′ Leo               | Aug 2      |

## Art

`art/`: seven scenes of the Leo character painted from the one in `../zodiac-cast`, plus the Sun, painted for this video, and Jupiter from `../pick-a-planet`. ElevenLabs Image. Phase scenes with little space above the head have extra plain background added at the top so the headline clears it.

## Voiceover

`voiceover.mp3`, ElevenLabs model eleven_v4, sped up 16% in the video with pitch kept.

```text
Leo! Twenty twenty-seven is your rebrand! Old Leo? Checking the likes! Nine outfit changes! New Leo? Coming soon! Here's the launch plan! Meet your team! The Sun, your ruler! Literally the center of the solar system! Relatable! And Jupiter, planet of luck, in your sign, until July! Lucky you! Phase one! Preview night! January twenty-second, Full Moon in Leo! One seat in the house! It's yours! Phase two! Rehearsals! February twenty-first, Mars is back in Leo! Practice the hair flip! Again! Phase three! Hit the gas! April twelfth, Jupiter goes direct in Leo! Green light! Go, go, go! Phase four! Birthday season! Leo season starts July twenty-second! And July twenty-seventh, Venus arrives in Leo! Bigger cake! Plot twist! July twenty-sixth, Jupiter enters Virgo, your money house! Applause, now in cash! And August second! Total solar eclipse, in Leo! The big reveal! New Leo! Still fabulous! Fully paid! Even more hair! So what are you rebranding? Tell me in the comments! And get your free daily horoscope, at celestialatlas dot app!
```

## Music

`music.mp3`, ElevenLabs Music (eleven_music_v2_5, instrumental), big band house, 128 BPM. The final hit follows the last word.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`). The scenes are drawn by `../../tools/lib/rebrand-video.mjs`; the script below holds only the text, dates and art positions.

```bash
node docs/social/tiktok/tools/video-leo-rebrand-2027.mjs
```
