# TikTok video: Pisces, The 2027 Rebrand

`video.mp4`: 67.8 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. The year for Pisces told as a brand launch in four phases. New Pisces stays pixelated until the Full Moon in Pisces. Twelfth of a set of twelve, one for each sign. `cover.png` is the cover image.

## Caption

```text
PISCES ♓ 2027 is your REBRAND year, and here is the full launch plan 🐟🌊

❌ Old Pisces: daydreaming in meetings, lost the keys again
👀 New Pisces: coming soon...

MEET YOUR TEAM
🔱 Neptune, your ruler, in your money house all year: dreams that pay the rent 💸
🪐 Jupiter, on his way to your love house. With flowers 💐

THE LAUNCH PLAN
⏰ PHASE 1, WAKE UP: Pisces season starts Feb 18. Good morning!
🌠 PHASE 2, MAKE THE WISH: New Moon in Pisces, Mar 8. Write it down. Not on your hand.
🌺 PHASE 3, BE IRRESISTIBLE: Venus in Pisces, her favorite sign, Mar 26 to Apr 19. No notes.
💘 PHASE 4, LET LOVE IN: Jupiter enters Virgo, your love house, Jul 26. Answer the door!
🌑 PLOT TWIST: total solar eclipse in Leo, Aug 2. You have a routine. And you LIKE it 😳
🌕 THE BIG REVEAL: Full Moon in Pisces, Sep 15.

✅ New Pisces: still dreaming. With a deadline. Found the keys! 🔑👑

So what are you rebranding in 2027? Your art? Your love life? Your relationship with the alarm clock? 😂 Tell me in the comments 👇 Save this so you have your dates all year, and send it to the Pisces who cried at a commercial this week and would like you to know it was a very good commercial 🥹

Not a Pisces? Drop your sign below, the whole zodiac is getting a makeover 👀

Get your free daily horoscope at celestialatlas.app ✨

#pisces #pisces2027 #piscesseason #piscestiktok #pisceswoman #piscesman #pisceszodiac #2027rebrand #rebrand #2027horoscope #horoscope2027 #astrology #astrologytok #astrology2027 #zodiac #zodiacsigns #neptuneinaries #venusinpisces #jupiterinvirgo #solareclipse #newmooninpisces #fullmooninpisces #watersigns #dreamer #glowup #celestialatlas #fyp
```

## The 2027 sky in the video

The dates on screen are read from `../../data/sky-2027.json` (the app's engine, astronomy-engine 2.1.19, tropical zodiac) and shown in US Eastern time. The script stops if a placement does not match or if a spoken date differs from the one on screen. Houses are whole sign houses counted from Pisces.

| In the video        | Engine result (UTC)                               | On screen       |
| ------------------- | ------------------------------------------------- | --------------- |
| Neptune in Aries    | In Aries on Jan 1, no sign change in 2027         | All year        |
| Pisces season       | Sun into Pisces Feb 18 21:33                      | Feb 18          |
| New Moon in Pisces  | Mar 8 09:30, Moon 17°35′ Pisces                   | Mar 8           |
| Venus in Pisces     | Into Pisces Mar 26 08:16, into Aries Apr 20 03:56 | Mar 26 – Apr 19 |
| Jupiter in Virgo    | Into Virgo Jul 26 04:45                           | Jul 26          |
| Total solar eclipse | Aug 2 10:06, Sun 9°55′ Leo                        | Aug 2           |
| Full Moon in Pisces | Sep 15 23:04, Moon 22°53′ Pisces                  | Sep 15          |

## Art

`art/`: seven scenes of the Pisces character painted from the one in `../zodiac-cast`, plus Neptune from `../aries-rebrand-2027` and Jupiter from `../pick-a-planet`. ElevenLabs Image. Phase scenes with little space above the head have extra plain background added at the top so the headline clears it.

## Voiceover

`voiceover.mp3`, ElevenLabs model eleven_v4, sped up 16% in the video with pitch kept.

```text
Pisces! Twenty twenty-seven is your rebrand! Old Pisces? Daydreaming in meetings! Lost the keys again! New Pisces? Coming soon! Here's the launch plan! Meet your team! Neptune, your ruler, in your money house, all year! Dreams that pay the rent! And Jupiter, on his way to your love house! With flowers! Phase one! Wake up! Pisces season starts February eighteenth! Good morning! Phase two! Make the wish! March eighth, New Moon in Pisces! Write it down! Not on your hand! Phase three! Be irresistible! Venus in Pisces, March twenty-sixth to April nineteenth! Her favorite sign! No notes! Phase four! Let love in! July twenty-sixth, Jupiter enters Virgo, your love house! Answer the door! Plot twist! August second, total solar eclipse in Leo! You have a routine! And you like it! And September fifteenth! Full Moon in Pisces! The big reveal! New Pisces! Still dreaming! With a deadline! Found the keys! So what are you rebranding? Tell me in the comments! And get your free daily horoscope, at celestialatlas dot app!
```

## Music

`music.mp3`, ElevenLabs Music (eleven_music_v2_5, instrumental), piano house, 124 BPM. The track is cut to end on a beat after the last word, with a hit made in code.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`). The scenes are drawn by `../../tools/lib/rebrand-video.mjs`; the script below holds only the text, dates and art positions.

```bash
node docs/social/tiktok/tools/video-pisces-rebrand-2027.mjs
```
