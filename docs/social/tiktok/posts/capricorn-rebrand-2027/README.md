# TikTok video: Capricorn, The 2027 Rebrand

`video.mp4`: 69.7 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. The year for Capricorn told as a brand launch in four phases. New Capricorn stays pixelated until the second New Moon in Capricorn. Tenth of a set of twelve, one for each sign. `cover.png` is the cover image.

## Caption

```text
CAPRICORN ♑ 2027 is your REBRAND year, and here is the full launch plan 🐐🏔️

❌ Old Capricorn: emails at midnight. Vacation? What vacation?
👀 New Capricorn: coming soon...

MEET YOUR TEAM
🪐 Saturn, your ruler, in your home house all year: now HE works from home 🏠
💖 Venus, visiting your sign TWICE this year. She brought chocolate 🍫

THE LAUNCH PLAN
🖋️ PHASE 1, SIGN THE CONTRACT: New Moon in Capricorn, Jan 7. One goal. Fine, five.
☕ PHASE 2, GET SPOILED: Venus in Capricorn, Feb 3 to Mar 1. Just say thank you.
👏 PHASE 3, TAKE A BOW: Full Moon in Capricorn, Jul 18. That applause? For you.
🏖️ PHASE 4, USE YOUR VACATION DAYS: Jupiter enters Virgo, your travel house, Jul 26. Phone? What phone?
🌑 PLOT TWIST: total solar eclipse in Leo, Aug 2. The old you just retired. Full benefits.
🌑 THE BIG REVEAL: a SECOND New Moon in Capricorn, Dec 27. You open the year AND close it 🎆

✅ New Capricorn: still the boss. Logs off at 5. Actually laughs. 👑

So what are you rebranding in 2027? Your schedule? Your out of office message? Your belief that resting is just slow working? 😂 Tell me in the comments 👇 Keep it under one page. Save this so you have your dates all year, and send it to the Capricorn who will read it between two meetings 💼

Not a Capricorn? Drop your sign below, the whole zodiac is getting a makeover 👀

Get your free daily horoscope at celestialatlas.app ✨

#capricorn #capricorn2027 #capricornseason #capricorntiktok #capricornwoman #capricornman #capricornzodiac #2027rebrand #rebrand #2027horoscope #horoscope2027 #astrology #astrologytok #astrology2027 #zodiac #zodiacsigns #venusincapricorn #saturninaries #jupiterinvirgo #solareclipse #newmoonincapricorn #fullmoonincapricorn #earthsigns #worklifebalance #bossera #celestialatlas #fyp
```

## The 2027 sky in the video

The dates on screen are read from `../../data/sky-2027.json` (the app's engine, astronomy-engine 2.1.19, tropical zodiac) and shown in US Eastern time. The script stops if a placement does not match or if a spoken date differs from the one on screen. Houses are whole sign houses counted from Capricorn.

| In the video                 | Engine result (UTC)                                   | On screen      |
| ---------------------------- | ----------------------------------------------------- | -------------- |
| Saturn in Aries              | In Aries on Jan 1, no sign change in 2027             | All year       |
| Venus in Capricorn, twice    | Into Capricorn Feb 3 14:30 and Nov 25 11:59           | Visiting twice |
| New Moon in Capricorn        | Jan 7 20:25, Moon 17°18′ Capricorn                    | Jan 7          |
| Venus in Capricorn           | Into Capricorn Feb 3 14:30, into Aquarius Mar 1 06:32 | Feb 3 – Mar 1  |
| Full Moon in Capricorn       | Jul 18 15:45, Moon 25°49′ Capricorn                   | Jul 18         |
| Jupiter in Virgo             | Into Virgo Jul 26 04:45                               | Jul 26         |
| Total solar eclipse          | Aug 2 10:06, Sun 9°55′ Leo                            | Aug 2          |
| Second New Moon in Capricorn | Dec 27 20:12, Moon 5°50′ Capricorn                    | Dec 27         |

## Art

`art/`: seven scenes of the Capricorn character painted from the one in `../zodiac-cast`, plus Saturn from `../aries-rebrand-2027` and Venus from `../pick-a-planet`. ElevenLabs Image. Phase scenes with little space above the head have extra plain background added at the top so the headline clears it.

## Voiceover

`voiceover.mp3`, ElevenLabs model eleven_v4, sped up 16% in the video with pitch kept.

```text
Capricorn! Twenty twenty-seven is your rebrand! Old Capricorn? Emails at midnight! Vacation? What vacation? New Capricorn? Coming soon! Here's the launch plan! Meet your team! Saturn, your ruler, in your home house, all year! Now he works from home! And Venus, visiting your sign twice! She brought chocolate! Phase one! Sign the contract! January seventh, New Moon in Capricorn! One goal! Fine, five! Phase two! Get spoiled! Venus in Capricorn, February third to March first! Just say thank you! Phase three! Take a bow! July eighteenth, Full Moon in Capricorn! That applause? For you! Phase four! Use your vacation days! July twenty-sixth, Jupiter enters Virgo, your travel house! Phone? What phone? Plot twist! August second, total solar eclipse in Leo! The old you just retired! Full benefits! And December twenty-seventh! A second New Moon in Capricorn! The big reveal! New Capricorn! Still the boss! Logs off at five! Actually laughs! So what are you rebranding? Tell me in the comments! And get your free daily horoscope, at celestialatlas dot app!
```

## Music

`music.mp3`, ElevenLabs Music (eleven_music_v2_5, instrumental), boss anthem house, 124 BPM. The final hit follows the last word.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`). The scenes are drawn by `../../tools/lib/rebrand-video.mjs`; the script below holds only the text, dates and art positions.

```bash
node docs/social/tiktok/tools/video-capricorn-rebrand-2027.mjs
```
