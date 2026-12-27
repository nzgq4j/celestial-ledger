# TikTok video: Aquarius, The 2027 Rebrand

`video.mp4`: 75.1 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. The year for Aquarius told as a brand launch in four phases. New Aquarius stays pixelated until the Full Moon in Aquarius. Eleventh of a set of twelve, one for each sign. `cover.png` is the cover image.

## Caption

```text
AQUARIUS ♒ 2027 is your REBRAND year, and here is the full launch plan 👽⚡

❌ Old Aquarius: left the group chat. "I don't do feelings!"
👀 New Aquarius: coming soon...

MEET YOUR TEAM
⚡ Uranus, your ruler, in your fun house all year: chaos, but make it a party 🎉
⚫ Pluto, in YOUR sign all year: total transformation

THE LAUNCH PLAN
🔌 PHASE 1, POWER UP: Aquarius season starts Jan 20. Plug in!
🔥 PHASE 2, FULL RESET: a ring of fire eclipse, in AQUARIUS, Feb 6. Turn it off. And on again.
💗 PHASE 3, INSTALL FEELINGS: Venus in Aquarius, Mar 1 to Mar 26. Download complete.
🥳 PHASE 4, LET THEM IN: Jupiter goes direct in your love house Apr 12. Party for two! Okay, twelve.
🎮 PLOT TWIST: total solar eclipse in Leo, your love house, Aug 2. Player two has entered the game.
🌕 THE BIG REVEAL: Full Moon in Aquarius, Aug 17.

✅ New Aquarius: has feelings. Answered a text. Still an alien. 👑

So what are you rebranding in 2027? Your social life? Your hair, again? Your average reply time of nine business days? 😂 Tell me in the comments 👇 Save this so you have your dates all year, and send it to the Aquarius who will see this in March and answer with one emoji 🛸

Not an Aquarius? Drop your sign below, the whole zodiac is getting a makeover 👀

Get your free daily horoscope at celestialatlas.app ✨

#aquarius #aquarius2027 #aquariusseason #aquariustiktok #aquariuswoman #aquariusman #aquariuszodiac #2027rebrand #rebrand #2027horoscope #horoscope2027 #astrology #astrologytok #astrology2027 #zodiac #zodiacsigns #plutoinaquarius #uranusingemini #venusinaquarius #solareclipse #ringoffire #fullmooninaquarius #airsigns #alien #glowup #celestialatlas #fyp
```

## The 2027 sky in the video

The dates on screen are read from `../../data/sky-2027.json` (the app's engine, astronomy-engine 2.1.19, tropical zodiac) and shown in US Eastern time. The script stops if a placement does not match or if a spoken date differs from the one on screen. Houses are whole sign houses counted from Aquarius.

| In the video          | Engine result (UTC)                                 | On screen      |
| --------------------- | --------------------------------------------------- | -------------- |
| Uranus in Gemini      | In Gemini on Jan 1, no sign change in 2027          | All year       |
| Pluto in Aquarius     | In Aquarius on Jan 1, no sign change in 2027        | All year       |
| Aquarius season       | Sun into Aquarius Jan 20 07:29                      | Jan 20         |
| Annular solar eclipse | Feb 6 15:59, Sun 17°37′ Aquarius                    | Feb 6          |
| Venus in Aquarius     | Into Aquarius Mar 1 06:32, into Pisces Mar 26 08:16 | Mar 1 – Mar 26 |
| Jupiter direct        | Station Apr 13 02:13, 16°59′ Leo                    | Apr 12         |
| Total solar eclipse   | Aug 2 10:06, Sun 9°55′ Leo                          | Aug 2          |
| Full Moon in Aquarius | Aug 17 07:29, Moon 24°12′ Aquarius                  | Aug 17         |

## Art

`art/`: seven scenes of the Aquarius character painted from the one in `../zodiac-cast`, plus Uranus from `../taurus-rebrand-2027` and Pluto from `../scorpio-rebrand-2027`. ElevenLabs Image. Phase scenes with little space above the head have extra plain background added at the top so the headline clears it.

## Voiceover

`voiceover.mp3`, ElevenLabs model eleven_v4, sped up 16% in the video with pitch kept.

```text
Aquarius! Twenty twenty-seven is your rebrand! Old Aquarius? Left the group chat! I don't do feelings! New Aquarius? Coming soon! Here's the launch plan! Meet your team! Uranus, your ruler, in your fun house, all year! Chaos, but make it a party! And Pluto, in your sign, all year! Total transformation! Phase one! Power up! Aquarius season starts January twentieth! Plug in! Phase two! Full reset! February sixth, ring of fire eclipse, in Aquarius! Turn it off! And on again! Phase three! Install feelings! Venus in Aquarius, March first to March twenty-sixth! Download complete! Phase four! Let them in! April twelfth, Jupiter goes direct, in your love house! Party for two! Okay, twelve! Plot twist! August second, total solar eclipse in Leo, your love house! Player two has entered the game! And August seventeenth! Full Moon in Aquarius! The big reveal! New Aquarius! Has feelings! Answered a text! Still an alien! So what are you rebranding? Tell me in the comments! And get your free daily horoscope, at celestialatlas dot app!
```

## Music

`music.mp3`, ElevenLabs Music (eleven_music_v2_5, instrumental), electro house, 128 BPM. The track is cut to end on a beat after the last word, with a hit made in code.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`). The scenes are drawn by `../../tools/lib/rebrand-video.mjs`; the script below holds only the text, dates and art positions.

```bash
node docs/social/tiktok/tools/video-aquarius-rebrand-2027.mjs
```
