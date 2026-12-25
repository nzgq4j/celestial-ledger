# TikTok video: Capricorn 2027 deep dive

`video.mp4`: 1080 × 1920, 30 fps, H.264 with AAC audio. A hook, nine 2027
highlights for Capricorn and a closing slide, each switching as its line is
spoken.

## Caption

```text
Capricorn, 2027 is your POWER year 🐐♑ Here's your full year decoded, date by date:

🪐 Saturn, your ruler, in Aries ALL YEAR, your home zone: build your foundation
🌑 New Moon in Capricorn Jan 7: strong start
💖 Venus in Capricorn Feb 3 – Mar 1: glow-up season
🌑 New Moon in Cancer Jul 3, your relationship zone: new love energy
🌕 Lunar eclipse in Capricorn Jul 18: out with the old
🍀 Jupiter moves into fellow earth sign Virgo Jul 26: luck in your element
♂️ Mars charges into Capricorn Nov 25: power moves only
🎂 Capricorn season from Dec 21: birthday season!
🌑 New Moon in Capricorn Dec 27: your fresh start for the year ahead

Two New Moons in your sign, an eclipse AND Mars arriving for your birthday season? You were built for this, Capricorn 🏔️ Drop a 🐐 if this is your year, tag a Cap and save this for 2027!

Your daily Capricorn horoscope is FREE at celestialatlas.app

#capricorn #capricorn2027 #capricornseason #capricorntiktok #capricorngang #capricornbaby #horoscope #horoscope2027 #astrology #astrology2027 #zodiac #zodiacsigns #earthsigns #saturn #lunareclipse #newmoon #jupiter #astrologytiktok #dailyhoroscope #fyp
```

## The 2027 sky in the video

Every date and placement on the slides is read from `../../data/sky-2027.json`,
made with the app's engine (`celestial-atlas/src/engine/ephemeris.ts`,
astronomy-engine 2.1.19, tropical zodiac, geocentric apparent ecliptic
longitudes of date). The slides show dates in US Eastern time.

| Slide                      | Engine result (UTC)                                     | On the slide  |
| -------------------------- | ------------------------------------------------------- | ------------- |
| Saturn in Aries            | 8°19′ Aries on Jan 1, no sign change in 2027            | All year      |
| New Moon in Capricorn      | Jan 7 20:25, 17°18′ Capricorn                           | Jan 7         |
| Venus in Capricorn         | Into Capricorn Feb 3 14:30, into Aquarius Mar 1 06:32   | Feb 3 – Mar 1 |
| New Moon in Cancer         | Jul 4 03:02 (Jul 3 23:02 Eastern), 11°57′ Cancer        | Jul 3         |
| Lunar eclipse in Capricorn | Penumbral, Jul 18 16:02, Moon 25°57′ Capricorn          | Jul 18        |
| Jupiter into Virgo         | Jul 26 04:45                                            | From Jul 26   |
| Mars in Capricorn          | Into Capricorn Nov 25 18:37, stays for the rest of 2027 | From Nov 25   |
| Capricorn season           | Sun into Capricorn Dec 22 02:42 (Dec 21 21:42 Eastern)  | From Dec 21   |
| New Moon in Capricorn      | Dec 27 20:12, 5°50′ Capricorn                           | Dec 27        |

Venus also visits Capricorn again from Nov 25 to Dec 19; the video shows the
February visit.

## Voiceover

`voiceover.mp3` (51.0 s as generated), ElevenLabs voice "Libby", model
eleven_v4, sped up 10% in the video with pitch kept.

```text
Capricorn, twenty twenty-seven is your power year! Your ruler Saturn spends all year in Aries, your home zone. Build your foundation! January seventh brings a New Moon in Capricorn. Strong start! Venus visits Capricorn from February third to March first. Glow-up season! The New Moon in Cancer on July third lights up your relationship zone. New love energy! On July eighteenth, a lunar eclipse in Capricorn. Out with the old! Then on July twenty-sixth, Jupiter moves into fellow earth sign Virgo. Luck in your element! Mars charges into Capricorn on November twenty-fifth. Power moves only! Capricorn season starts December twenty-first. Birthday season! And the New Moon in Capricorn on December twenty-seventh? Your fresh start for the year ahead! Get your daily Capricorn horoscope free at celestialatlas dot app!
```

## Music

`music.mp3` (60 s), ElevenLabs Music (eleven_music_v2_5, instrumental), sleek
tech house at about 125 BPM, about 9 dB under the voice.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`).

```bash
npx -y tsx docs/social/tiktok/tools/sky-2027.ts > docs/social/tiktok/data/sky-2027.json
```

```bash
node docs/social/tiktok/tools/post-capricorn-2027.mjs
```

```bash
node docs/social/tiktok/tools/video-voiced-slides.mjs capricorn-2027
```
