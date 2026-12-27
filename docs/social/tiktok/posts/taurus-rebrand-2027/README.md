# TikTok video: Taurus, The 2027 Rebrand

`video.mp4`: 73.6 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. The year
for Taurus told as a brand launch in four phases. New Taurus stays pixelated
until the Full Moon in Taurus. Second of a set of twelve, one for each sign.
`cover.png` is the cover image.

## Caption

```text
TAURUS ♉ 2027 is your REBRAND year, and here is the full launch plan 💚

❌ Old Taurus: never leaves the couch, never changes the plan
👀 New Taurus: coming soon...

FIRST, SOME STAFF CHANGES
⚡ Uranus, OUT of your sign: the planet of plot twists moved in back in 2018 and rearranged all your furniture. In 2027 there is not one day of it in Taurus. Contract ended. Bye! 👋
💖 Venus, your ruler, NO RETROGRADE all year: she's the glow, and she's staying

THE LAUNCH PLAN
🌱 PHASE 1, GRAND OPENING: Taurus season starts Apr 20, and the New Moon in Taurus lands May 6. Plant it. Water it. Watch it grow.
🛁 PHASE 2, GLOW UP: Venus comes home to Taurus, May 14 to Jun 8. Treat yourself. Twice.
🔨 PHASE 3, GET TO WORK: Mars in Virgo until Jul 15. Build it. Polish it. Then lunch.
💰 PHASE 4, CASH IN: Jupiter enters Virgo Jul 26. That is luck in YOUR element. Raise your prices!
🌑 PLOT TWIST: total solar eclipse in Leo, Aug 2. New chapter at home 🗝️
🌕 THE BIG REVEAL: Full Moon in Taurus, Nov 13.

✅ New Taurus: still cozy. Fully booked. Worth every penny. 👑

So what are you rebranding in 2027? Your home? Your bank account? Your very serious relationship with that one blanket? 😂 Tell me in the comments 👇 Save this so you have your dates all year, and send it to the Taurus who says "I'll think about it" and means no.

Not a Taurus? Comment your sign and I will know who to rebrand next 👀

Get your free daily horoscope at celestialatlas.app ✨

#taurus #taurus2027 #taurusseason #taurustiktok #tauruswoman #taurusman #2027rebrand #rebrand #2027horoscope #horoscope2027 #astrology #astrologytok #astrology2027 #zodiac #zodiacsigns #venusintaurus #uranusintaurus #jupiterinvirgo #solareclipse #fullmoonintaurus #newmoonintaurus #earthsigns #glowup #celestialatlas #fyp
```

## The 2027 sky in the video

The dates on screen are read from `../../data/sky-2027.json` (the app's engine,
astronomy-engine 2.1.19, tropical zodiac) and shown in US Eastern time. The
script stops if a placement does not match.

| In the video         | Engine result (UTC)                               | On screen      |
| -------------------- | ------------------------------------------------- | -------------- |
| Uranus out of Taurus | In Gemini on Jan 1, no sign change in 2027        | Out of sign    |
| Venus                | No station in 2027                                | All year       |
| Taurus season        | Sun into Taurus Apr 20 07:17                      | Apr 20         |
| New Moon in Taurus   | May 6 10:59                                       | May 6          |
| Venus in Taurus      | Into Taurus May 14 21:01, into Gemini Jun 8 12:31 | May 14 – Jun 8 |
| Mars in Virgo        | Into Virgo May 14 14:47, into Libra Jul 15 05:40  | Until Jul 15   |
| Jupiter in Virgo     | Into Virgo Jul 26 04:45                           | Jul 26         |
| Total solar eclipse  | Aug 2 10:06, Sun 9°55′ Leo                        | Aug 2          |
| Full Moon in Taurus  | Nov 14 03:26                                      | Nov 13         |

## Art

`art/`: seven scenes of the Taurus character painted from the one in
`../zodiac-cast`, plus Uranus, which the other signs can use too, and Venus from
`../pick-a-planet`. ElevenLabs Image. The four phase scenes have extra plain
background added at the top so the headline clears his horns.

## Voiceover

`voiceover.mp3`, ElevenLabs model eleven_v4, sped up 14% in the video with pitch
kept.

```text
Taurus! Twenty twenty-seven is your rebrand! Old Taurus? Never leaves the couch! Never changes the plan! New Taurus? Coming soon! Here's the launch plan! First, some staff changes! Uranus, out of your sign! Years of chaos, finally over! Bye! Venus, your ruler, no retrograde all year! She's the glow! And she's staying! Phase one! Grand opening! Taurus season starts April twentieth! And May sixth, New Moon in Taurus! Plant it! Water it! Watch it grow! Phase two! Glow up! Venus comes home to Taurus, May fourteenth to June eighth! Treat yourself! Twice! Phase three! Get to work! Mars in Virgo, until July fifteenth! Build it! Polish it! Then lunch! Phase four! Cash in! Jupiter enters Virgo, July twenty-sixth! Luck, in your element! Raise your prices! Plot twist! August second, total solar eclipse in Leo! New chapter at home! And November thirteenth! Full Moon in Taurus! The big reveal! New Taurus! Still cozy! Fully booked! Worth every penny! So what are you rebranding? Tell me in the comments! And get your free daily horoscope, at celestialatlas dot app!
```

## Music

`music.mp3`, ElevenLabs Music (eleven_music_v2_5, instrumental), funky disco
house, 124 BPM. The final hit follows the last word.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`). The
drawing helpers shared by the set are in `../../tools/lib/rebrand-kit.mjs`.

```bash
node docs/social/tiktok/tools/video-taurus-rebrand-2027.mjs
```
