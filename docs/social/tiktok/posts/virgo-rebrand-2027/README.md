# TikTok video: Virgo, The 2027 Rebrand

`video.mp4`: 68.7 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. The year for Virgo told as a brand launch in four phases. New Virgo stays pixelated until the New Moon in Virgo. Sixth of a set of twelve, one for each sign. `cover.png` is the cover image.

## Caption

```text
VIRGO ♍ 2027 is your REBRAND year, and here is the full launch plan 📋💚

❌ Old Virgo: color-coded panic, fixing everybody else
👀 New Virgo: coming soon...

MEET YOUR TEAM
🪐 Jupiter, planet of luck, moving into YOUR sign. First visit in over ten years! 🍀
🔴 Mars, your contractor. He works fast.

THE LAUNCH PLAN
🔍 PHASE 1, THE AUDIT: Full Moon in Virgo, Feb 20. Keep the good. Shred the rest.
🔨 PHASE 2, BUILD IT: Mars in Virgo, May 14 to Jul 15. Finish it. Do NOT polish it.
🎁 PHASE 3, LUCK MOVES IN: Jupiter enters Virgo Jul 26. Say yes before you're ready.
🌑 PLOT TWIST: total solar eclipse in Leo, Aug 2. Your inner critic? Fired. 📦👋
🥒 PHASE 4, GLOW UP: Venus in Virgo, Aug 20 to Sep 13. Put down the list. Pick up the cucumber.
🌑 THE BIG REVEAL: New Moon in Virgo, Aug 31.

✅ New Virgo: shipped it. Didn't edit it. Okay, once. 👑

So what are you rebranding in 2027? Your calendar? Your side project? The spreadsheet that tracks your other spreadsheets? 😂 Tell me in the comments 👇 (Yes, you may edit your comment.) Save this so you have your dates all year, and send it to the Virgo who already added them to three calendars 🗓️

Not a Virgo? Drop your sign below, the whole zodiac is getting a makeover 👀

Get your free daily horoscope at celestialatlas.app ✨

#virgo #virgo2027 #virgoseason #virgotiktok #virgowoman #virgoman #virgozodiac #2027rebrand #rebrand #2027horoscope #horoscope2027 #astrology #astrologytok #astrology2027 #zodiac #zodiacsigns #jupiterinvirgo #venusinvirgo #marsinvirgo #solareclipse #fullmooninvirgo #newmooninvirgo #earthsigns #glowup #luckyyear #celestialatlas #fyp
```

## The 2027 sky in the video

The dates on screen are read from `../../data/sky-2027.json` (the app's engine, astronomy-engine 2.1.19, tropical zodiac) and shown in US Eastern time. The script stops if a placement does not match or if a spoken date differs from the one on screen. Houses are whole sign houses counted from Virgo.

| In the video        | Engine result (UTC)                              | On screen       |
| ------------------- | ------------------------------------------------ | --------------- |
| Full Moon in Virgo  | Feb 20 23:24, Moon 2°05′ Virgo                   | Feb 20          |
| Mars in Virgo       | Into Virgo May 14 14:47, into Libra Jul 15 05:40 | May 14 – Jul 15 |
| Jupiter in Virgo    | Into Virgo Jul 26 04:45                          | Jul 26          |
| Total solar eclipse | Aug 2 10:06, Sun 9°55′ Leo                       | Aug 2           |
| Venus in Virgo      | Into Virgo Aug 20 19:41, into Libra Sep 14 00:24 | Aug 20 – Sep 13 |
| New Moon in Virgo   | Aug 31 17:41, Moon 8°06′ Virgo                   | Aug 31          |

## Art

`art/`: seven scenes of the Virgo character painted from the one in `../zodiac-cast`, plus Jupiter and Mars from `../pick-a-planet`. ElevenLabs Image. Phase scenes with little space above the head have extra plain background added at the top so the headline clears it.

## Voiceover

`voiceover.mp3`, ElevenLabs model eleven_v4, sped up 16% in the video with pitch kept.

```text
Virgo! Twenty twenty-seven is your rebrand! Old Virgo? Color-coded panic! Fixing everybody else! New Virgo? Coming soon! Here's the launch plan! Meet your team! Jupiter, planet of luck, moving into your sign! First visit in over ten years! And Mars, your contractor! He works fast! Phase one! The audit! February twentieth, Full Moon in Virgo! Keep the good! Shred the rest! Phase two! Build it! Mars in Virgo, May fourteenth to July fifteenth! Finish it! Don't polish it! Phase three! Luck moves in! July twenty-sixth, Jupiter enters Virgo! Say yes! Before you're ready! Plot twist! August second, total solar eclipse in Leo! Your inner critic? Fired! Phase four! Glow up! Venus in Virgo, August twentieth to September thirteenth! Put down the list! Pick up the cucumber! And August thirty-first! New Moon in Virgo! The big reveal! New Virgo! Shipped it! Didn't edit it! Okay, once! So what are you rebranding? Tell me in the comments! And get your free daily horoscope, at celestialatlas dot app!
```

## Music

`music.mp3`, ElevenLabs Music (eleven_music_v2_5, instrumental), tech house with typewriter clicks, 126 BPM. The final hit follows the last word.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`). The scenes are drawn by `../../tools/lib/rebrand-video.mjs`; the script below holds only the text, dates and art positions.

```bash
node docs/social/tiktok/tools/video-virgo-rebrand-2027.mjs
```
