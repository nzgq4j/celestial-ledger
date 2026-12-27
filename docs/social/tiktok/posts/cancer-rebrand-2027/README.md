# TikTok video: Cancer, The 2027 Rebrand

`video.mp4`: 72.5 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. The year for Cancer told as a brand launch in four phases. New Cancer stays pixelated until the Full Moon in Taurus, the sign the Moon is exalted in. Fourth of a set of twelve, one for each sign. `cover.png` is the cover image.

## Caption

```text
CANCER ♋ 2027 is your REBRAND year, and here is the full launch plan 🦀🌙

❌ Old Cancer: hiding in the shell, feeding everybody else
👀 New Cancer: coming soon...

MEET YOUR TEAM
🌙 The Moon, your ruler: a new sign every two or three days. That's not moody. That's RANGE.
🪐 Jupiter, in your money house until July: big, generous, and he tips well 💸

THE LAUNCH PLAN
🏷️ PHASE 1, RAISE YOUR RATES: Jupiter goes direct in Leo Apr 12. Love is free. Lasagna is not.
☀️ PHASE 2, COME OUT OF THE SHELL: Cancer season starts Jun 21. Hello, sunshine!
🕯️ PHASE 3, TURN DOWN THE LIGHTS: Venus in Cancer, Jul 2 to Jul 27, plus the New Moon in Cancer on Jul 3. Table for two 🌹
🎤 PHASE 4, SAY IT OUT LOUD: Jupiter enters Virgo, your voice house, Jul 26. Sing it. They're listening.
🌑 PLOT TWIST: total solar eclipse in Leo, Aug 2. New price tag. Everybody pays.
🌕 THE BIG REVEAL: Full Moon in Taurus, the Moon's favorite sign, Nov 13.

✅ New Cancer: soft heart. Firm prices. Still has snacks. 👑

So what are you rebranding in 2027? Your boundaries? Your bank account? Your habit of saying "no, really, it's fine" while holding a casserole? 😂 Tell me in the comments 👇 Save this so you have your dates all year, and send it to the Cancer who remembers everyone's birthday and hopes someone remembers theirs 💙

Not a Cancer? Drop your sign below, the whole zodiac is getting a makeover 👀

Get your free daily horoscope at celestialatlas.app ✨

#cancer #cancerzodiac #cancer2027 #cancerseason #cancertiktok #cancerwoman #cancerman #2027rebrand #rebrand #2027horoscope #horoscope2027 #astrology #astrologytok #astrology2027 #zodiac #zodiacsigns #venusincancer #jupiterinleo #solareclipse #newmoonincancer #watersigns #moonchild #glowup #celestialatlas #fyp
```

## The 2027 sky in the video

The dates on screen are read from `../../data/sky-2027.json` (the app's engine, astronomy-engine 2.1.19, tropical zodiac) and shown in US Eastern time. The script stops if a placement does not match or if a spoken date differs from the one on screen. Houses are whole sign houses counted from Cancer.

| In the video        | Engine result (UTC)                            | On screen      |
| ------------------- | ---------------------------------------------- | -------------- |
| Jupiter in Leo      | In Leo on Jan 1, into Virgo Jul 26 04:45       | Until July     |
| Jupiter direct      | Station Apr 13 02:13, 16°59′ Leo               | Apr 12         |
| Cancer season       | Sun into Cancer Jun 21 14:10                   | Jun 21         |
| Venus in Cancer     | Into Cancer Jul 3 02:00, into Leo Jul 27 12:29 | Jul 2 – Jul 27 |
| New Moon in Cancer  | Jul 4 03:02, Moon 11°57′ Cancer                | Jul 3          |
| Jupiter in Virgo    | Into Virgo Jul 26 04:45                        | Jul 26         |
| Total solar eclipse | Aug 2 10:06, Sun 9°55′ Leo                     | Aug 2          |
| Full Moon in Taurus | Nov 14 03:26, Moon 21°31′ Taurus               | Nov 13         |

## Art

`art/`: seven scenes of the Cancer character painted from the one in `../zodiac-cast`, plus the Moon and Jupiter from `../pick-a-planet`. ElevenLabs Image. Phase scenes with little space above the head have extra plain background added at the top so the headline clears it.

## Voiceover

`voiceover.mp3`, ElevenLabs model eleven_v4, sped up 16% in the video with pitch kept.

```text
Cancer! Twenty twenty-seven is your rebrand! Old Cancer? Hiding in the shell! Feeding everybody else! New Cancer? Coming soon! Here's the launch plan! Meet your team! The Moon, your ruler! A new sign every two or three days! That's not moody, that's range! And Jupiter, in your money house, until July! He tips well! Phase one! Raise your rates! April twelfth, Jupiter goes direct in Leo! Love is free! Lasagna is not! Phase two! Come out of the shell! Cancer season starts June twenty-first! Hello, sunshine! Phase three! Turn down the lights! Venus in Cancer, July second to July twenty-seventh! And July third, New Moon in Cancer! Table for two! Phase four! Say it out loud! July twenty-sixth, Jupiter enters Virgo, your voice house! Sing it! They're listening! Plot twist! August second, total solar eclipse in Leo! New price tag! Everybody pays! And November thirteenth! Full Moon in Taurus! The Moon's favorite sign! The big reveal! New Cancer! Soft heart! Firm prices! Still has snacks! So what are you rebranding? Tell me in the comments! And get your free daily horoscope, at celestialatlas dot app!
```

## Music

`music.mp3`, ElevenLabs Music (eleven_music_v2_5, instrumental), tropical house, 126 BPM. The track is cut to end on a beat after the last word, with a hit made in code.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`). The scenes are drawn by `../../tools/lib/rebrand-video.mjs`; the script below holds only the text, dates and art positions.

```bash
node docs/social/tiktok/tools/video-cancer-rebrand-2027.mjs
```
