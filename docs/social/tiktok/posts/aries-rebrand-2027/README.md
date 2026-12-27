# TikTok video: Aries, The 2027 Rebrand

`video.mp4`: 65.7 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. The year
for Aries told as a brand launch in four phases. New Aries stays pixelated
until the Full Moon in Aries. First of a set of twelve, one for each sign.
`cover.png` is the cover image.

## Caption

```text
ARIES ♈ 2027 is your REBRAND year, and here is the full launch plan 🔥

❌ Old Aries: starts everything, finishes nothing
👀 New Aries: coming soon...

MEET YOUR TEAM
🪐 Saturn, in your sign ALL YEAR: strict, loves a deadline, wants you to build something that lasts
🌊 Neptune, in your sign ALL YEAR: the vision, the art director, the one whispering "what if you were someone completely new?"

THE LAUNCH PLAN
🤫 PHASE 1, GO QUIET: Mars retrograde, Jan 10 to Apr 1. Edit. Delete. Tell no one.
🚀 PHASE 2, LAUNCH DAY: Aries season starts Mar 20, and the New Moon in Aries lands Apr 6. Sign your name on it!
🎤 PHASE 3, GET LOUD: Jupiter in Leo until Jul 26. Be seen. Have fun. Take the stage.
🌑 PLOT TWIST: total solar eclipse in Leo, Aug 2. Brand new spotlight!
🔧 PHASE 4, QUALITY CONTROL: Saturn retrograde, Aug 9 to Dec 23. Fix the wobbly bits.
🌕 THE BIG REVEAL: Full Moon in Aries, Oct 15.

✅ New Aries: starts it. Finishes it. OWNS it. 👑

So what are you rebranding in 2027? Your career? Your style? Your habit of buying supplies for hobbies you try once? 😂 Tell me in the comments 👇 Save this so you have your dates all year, and send it to the Aries who has eleven unfinished projects and a twelfth idea.

Not an Aries? Comment your sign and I will know who to rebrand next 👀

Get your free daily horoscope at celestialatlas.app ✨

#aries #aries2027 #ariesseason #ariestiktok #arieswoman #ariesman #2027rebrand #rebrand #2027horoscope #horoscope2027 #astrology #astrologytok #astrology2027 #zodiac #zodiacsigns #saturninaries #neptuneinaries #marsretrograde #solareclipse #fullmooninaries #newmooninaries #firesigns #newyearnewme #celestialatlas #fyp
```

## The 2027 sky in the video

The dates on screen are read from `../../data/sky-2027.json` (the app's engine,
astronomy-engine 2.1.19, tropical zodiac) and shown in US Eastern time. The
script stops if a placement does not match.

| In the video        | Engine result (UTC)                            | On screen      |
| ------------------- | ---------------------------------------------- | -------------- |
| Saturn, Neptune     | Both in Aries on Jan 1, no sign change in 2027 | All year       |
| Mars retrograde     | Retrograde Jan 10 13:01, direct Apr 1 14:10    | Jan 10 – Apr 1 |
| Aries season        | Sun into Aries Mar 20 20:24                    | Mar 20         |
| New Moon in Aries   | Apr 6 23:51                                    | Apr 6          |
| Jupiter in Leo      | In Leo on Jan 1, into Virgo Jul 26 04:45       | Until Jul 26   |
| Total solar eclipse | Aug 2 10:06, Sun 9°55′ Leo                     | Aug 2          |
| Saturn retrograde   | Retrograde Aug 9 17:52, direct Dec 24 02:49    | Aug 9 – Dec 23 |
| Full Moon in Aries  | Oct 15 13:47                                   | Oct 15         |

## Art

`art/`: six scenes of the Aries character painted from the one in
`../zodiac-cast`, plus Saturn and Neptune, which the other signs can use too.
ElevenLabs Image.

## Voiceover

`voiceover.mp3`, ElevenLabs model eleven_v4, sped up 14% in the video with pitch
kept.

```text
Aries! Twenty twenty-seven is your rebrand! Old Aries? Starts everything! Finishes nothing! New Aries? Coming soon! Here's the launch plan! Meet your team! Saturn, in your sign all year! He's strict, and he loves a deadline! Build something that lasts! Neptune, in your sign all year! She's the vision! Dream up a whole new you! Phase one! Go quiet! Mars is retrograde, January tenth to April first! Edit! Delete! Tell no one! Phase two! Launch day! Aries season starts March twentieth! And April sixth, New Moon in Aries! Sign your name on it! Phase three! Get loud! Jupiter's in Leo until late July! Be seen! Have fun! Take the stage! Plot twist! August second, total solar eclipse in Leo! Brand new spotlight! Phase four! Quality control! Saturn goes retrograde August ninth! Fix the wobbly bits! And October fifteenth! Full Moon in Aries! The big reveal! New Aries! Starts it! Finishes it! Owns it! So what are you rebranding? Tell me in the comments! And get your free daily horoscope, at celestialatlas dot app!
```

## Music

`music.mp3`, ElevenLabs Music (eleven_music_v2_5, instrumental), runway house
with stadium brass, 128 BPM. The final hit follows the last word.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`).

```bash
node docs/social/tiktok/tools/video-aries-rebrand-2027.mjs
```
