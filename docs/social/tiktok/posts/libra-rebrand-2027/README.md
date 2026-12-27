# TikTok video: Libra, The 2027 Rebrand

`video.mp4`: 67.8 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. The year for Libra told as a brand launch in four phases. New Libra stays pixelated until the New Moon in Libra. Seventh of a set of twelve, one for each sign. `cover.png` is the cover image.

## Caption

```text
LIBRA ♎ 2027 is your REBRAND year, and here is the full launch plan ⚖️💗

❌ Old Libra: still picking a restaurant. "Whatever you want!"
👀 New Libra: coming soon...

MEET YOUR TEAM
💖 Venus, your ruler: the one with the taste
🪐 Saturn, in your love house all year: he has a clipboard, and he's checking references 📋

THE LAUNCH PLAN
🚪 PHASE 1, PICK ONE: Full Moon in Libra, Mar 22. Door one? Door two? Just press it!
🥊 PHASE 2, SAY NO: Mars in Libra, Jul 15 to Sep 1. "No!" is a full sentence.
🌑 PLOT TWIST: total solar eclipse in Leo, Aug 2. New friends. Better playlists. 🪩
🛍️ PHASE 3, TURN HEADS: Venus comes home to Libra, Sep 13 to Oct 7. Buy the jacket. Buy both.
👑 PHASE 4, TAKE THE THRONE: Libra season starts Sep 23. Cake for breakfast 🎂
🌑 THE BIG REVEAL: New Moon in Libra, Sep 29.

✅ New Libra: picked a restaurant. Has opinions. Still gorgeous. 💅

So what are you rebranding in 2027? Your wardrobe? Your standards? Your four hour journey from "I'm easy, you choose" to "not there"? 😂 Tell me in the comments 👇 One answer only. Okay, two. Save this so you have your dates all year, and send it to the Libra who is still deciding whether to watch it ⚖️

Not a Libra? Drop your sign below, the whole zodiac is getting a makeover 👀

Get your free daily horoscope at celestialatlas.app ✨

#libra #libra2027 #libraseason #libratiktok #librawoman #libraman #librazodiac #2027rebrand #rebrand #2027horoscope #horoscope2027 #astrology #astrologytok #astrology2027 #zodiac #zodiacsigns #venusinlibra #marsinlibra #saturninaries #solareclipse #fullmooninlibra #newmooninlibra #airsigns #boundaries #glowup #celestialatlas #fyp
```

## The 2027 sky in the video

The dates on screen are read from `../../data/sky-2027.json` (the app's engine, astronomy-engine 2.1.19, tropical zodiac) and shown in US Eastern time. The script stops if a placement does not match or if a spoken date differs from the one on screen. Houses are whole sign houses counted from Libra.

| In the video        | Engine result (UTC)                               | On screen      |
| ------------------- | ------------------------------------------------- | -------------- |
| Saturn in Aries     | In Aries on Jan 1, no sign change in 2027         | All year       |
| Full Moon in Libra  | Mar 22 10:44, Moon 1°35′ Libra                    | Mar 22         |
| Mars in Libra       | Into Libra Jul 15 05:40, into Scorpio Sep 2 01:51 | Jul 15 – Sep 1 |
| Total solar eclipse | Aug 2 10:06, Sun 9°55′ Leo                        | Aug 2          |
| Venus in Libra      | Into Libra Sep 14 00:24, into Scorpio Oct 8 03:58 | Sep 13 – Oct 7 |
| Libra season        | Sun into Libra Sep 23 06:01                       | Sep 23         |
| New Moon in Libra   | Sep 30 02:36, Moon 6°43′ Libra                    | Sep 29         |

## Art

`art/`: seven scenes of the Libra character painted from the one in `../zodiac-cast`, plus Venus from `../pick-a-planet` and Saturn from `../aries-rebrand-2027`. ElevenLabs Image. Phase scenes with little space above the head have extra plain background added at the top so the headline clears it.

## Voiceover

`voiceover.mp3`, ElevenLabs model eleven_v4, sped up 16% in the video with pitch kept.

```text
Libra! Twenty twenty-seven is your rebrand! Old Libra? Still picking a restaurant! Whatever you want! New Libra? Coming soon! Here's the launch plan! Meet your team! Venus, your ruler! The one with the taste! And Saturn, in your love house, all year! He's checking references! Phase one! Pick one! March twenty-second, Full Moon in Libra! Door one? Door two? Just press it! Phase two! Say no! Mars in Libra, July fifteenth to September first! No! Is a full sentence! Plot twist! August second, total solar eclipse in Leo! New friends! Better playlists! Phase three! Turn heads! Venus comes home to Libra, September thirteenth to October seventh! Buy the jacket! Buy both! Phase four! Take the throne! Libra season starts September twenty-third! Cake for breakfast! And September twenty-ninth! New Moon in Libra! The big reveal! New Libra! Picked a restaurant! Has opinions! Still gorgeous! So what are you rebranding? Tell me in the comments! And get your free daily horoscope, at celestialatlas dot app!
```

## Music

`music.mp3`, ElevenLabs Music (eleven_music_v2_5, instrumental), nu disco, 124 BPM. The final hit follows the last word.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`). The scenes are drawn by `../../tools/lib/rebrand-video.mjs`; the script below holds only the text, dates and art positions.

```bash
node docs/social/tiktok/tools/video-libra-rebrand-2027.mjs
```
