# TikTok video: Leo 2027 deep dive

`video.mp4`: 50.4 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. A hook,
nine 2027 highlights for Leo and a closing slide, each switching as its line is
spoken.

## Caption

```text
Leo, 2027 is your LUCKY year 🦁♌ Here's your full year decoded, date by date:

🍀 Jupiter in Leo until Jul 26: your lucky era starts now
🌕 Full Moon in Leo Jan 22: shine from day one
♂️ Mars charges through Leo Feb 21 – May 14: unstoppable energy
🚀 Jupiter turns direct in your sign Apr 12: full speed ahead
🎂 Leo season Jul 22 – Aug 23: birthday season!
💖 Venus in Leo Jul 27 – Aug 20: irresistible
🌘 Total solar eclipse in Leo Aug 2: your biggest reset of the year
☿ Mercury in Leo Aug 2 – Aug 17: say it loud
🌕 Lunar eclipse in Aquarius Aug 17, your relationship zone: love in the spotlight

Lucky planet, eclipse in your sign AND a stacked birthday season? The spotlight is yours, Leo 👑 Drop a 🦁 if this is your year and save this for 2027!

Your daily Leo horoscope is FREE at celestialatlas.app

#leo #leo2027 #leoseason #leotiktok #leogang #leobaby #horoscope #horoscope2027 #astrology #astrology2027 #zodiac #zodiacsigns #firesigns #jupiter #solareclipse #lunareclipse #fullmoon #astrologytiktok #dailyhoroscope #fyp
```

## The 2027 sky in the video

Every date and placement on the slides is read from `../../data/sky-2027.json`,
made with the app's engine (`celestial-atlas/src/engine/ephemeris.ts`,
astronomy-engine 2.1.19, tropical zodiac, geocentric apparent ecliptic
longitudes of date). The slides show dates in US Eastern time.

| Slide                      | Engine result (UTC)                                                       | On the slide    |
| -------------------------- | ------------------------------------------------------------------------- | --------------- |
| Jupiter in Leo             | 26°26′ Leo on Jan 1, into Virgo Jul 26 04:45                              | Until Jul 26    |
| Full Moon in Leo           | Jan 22 12:17, 2°14′ Leo                                                   | Jan 22          |
| Mars in Leo                | Into Leo (retrograde) Feb 21 14:15, into Virgo May 14 14:47               | Feb 21 – May 14 |
| Jupiter direct             | Apr 13 02:13 (Apr 12 22:13 Eastern) at 16°59′ Leo                         | Apr 12          |
| Leo season                 | Sun into Leo Jul 23 01:04 (Jul 22 21:04 Eastern), into Virgo Aug 23 08:13 | Jul 22 – Aug 23 |
| Venus in Leo               | Into Leo Jul 27 12:29, into Virgo Aug 20 19:41                            | Jul 27 – Aug 20 |
| Total solar eclipse in Leo | Aug 2 10:06, Sun 9°55′ Leo                                                | Aug 2           |
| Mercury in Leo             | Into Leo Aug 2 10:52, into Virgo Aug 17 04:43                             | Aug 2 – Aug 17  |
| Lunar eclipse in Aquarius  | Penumbral, Aug 17 07:13, Moon 24°04′ Aquarius                             | Aug 17          |

## Voiceover

`voiceover.mp3` (54.6 s as generated), ElevenLabs voice "Libby", model
eleven_v4, sped up 10% in the video with pitch kept.

```text
Leo, twenty twenty-seven is your LUCKY year! Jupiter is in Leo until late July. Your lucky era starts now! The Full Moon in Leo on January twenty-second puts you in the spotlight. Shine from day one! Mars charges through Leo from February twenty-first to May fourteenth. Unstoppable energy! On April twelfth, Jupiter turns direct in your sign. Full speed ahead! Leo season runs July twenty-second to August twenty-third. Birthday season! Venus visits Leo from July twenty-seventh to August twentieth. Irresistible! August second brings a total solar eclipse in Leo. Your biggest reset of the year! Mercury moves through Leo from August second to August seventeenth. Say it loud! And the lunar eclipse in Aquarius on August seventeenth? Love in the spotlight! Get your daily Leo horoscope free at celestialatlas dot app!
```

## Music

`music.mp3` (60 s), ElevenLabs Music (eleven_music_v2_5, instrumental),
triumphant big-room pop house at about 126 BPM, about 9 dB under the voice.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`).

```bash
npx -y tsx docs/social/tiktok/tools/sky-2027.ts > docs/social/tiktok/data/sky-2027.json
```

```bash
node docs/social/tiktok/tools/post-leo-2027.mjs
```

```bash
node docs/social/tiktok/tools/video-voiced-slides.mjs leo-2027
```
