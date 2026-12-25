# TikTok video: Virgo 2027 deep dive

`video.mp4`: 1080 × 1920, 30 fps, H.264 with AAC audio. A hook, nine 2027
highlights for Virgo and a closing slide, each switching as its line is spoken.

## Caption

```text
Virgo, 2027 is your BIG year 🌾♍ Here's your full year decoded, date by date:

🌕 Lunar eclipse in Virgo Feb 20: out with the old
🌑 New Moon in Pisces Mar 8, your relationship zone: new love energy
♂️ Mars charges through Virgo May 14 – Jul 15: power moves only
🍀 Jupiter moves into Virgo Jul 26 and stays all year: your lucky era begins
☿ Mercury, your ruler, comes home Aug 17 – Sep 3: genius mode
💖 Venus in Virgo Aug 20 – Sep 13: glow-up season
🎂 Virgo season Aug 23 – Sep 23: birthday season!
🌑 New Moon in Virgo Aug 31: your fresh start, set that intention
🌕 Full Moon in Pisces Sep 15: love in focus

Jupiter, Mercury, Venus AND the Sun all in your sign at once this August? Your late summer is unreal, Virgo ✨ Drop a 🌾 if this is your year, tag a Virgo and save this for 2027!

Your daily Virgo horoscope is FREE at celestialatlas.app

#virgo #virgo2027 #virgoseason #virgotiktok #virgogang #virgobaby #horoscope #horoscope2027 #astrology #astrology2027 #zodiac #zodiacsigns #earthsigns #jupiter #lunareclipse #newmoon #fullmoon #astrologytiktok #dailyhoroscope #fyp
```

## The 2027 sky in the video

Every date and placement on the slides is read from `../../data/sky-2027.json`,
made with the app's engine (`celestial-atlas/src/engine/ephemeris.ts`,
astronomy-engine 2.1.19, tropical zodiac, geocentric apparent ecliptic
longitudes of date). The slides show dates in US Eastern time.

| Slide                  | Engine result (UTC)                                                     | On the slide    |
| ---------------------- | ----------------------------------------------------------------------- | --------------- |
| Lunar eclipse in Virgo | Penumbral, Feb 20 23:12, Moon 1°58′ Virgo                               | Feb 20          |
| New Moon in Pisces     | Mar 8 09:30, 17°35′ Pisces                                              | Mar 8           |
| Mars in Virgo          | Into Virgo May 14 14:47, into Libra Jul 15 05:40                        | May 14 – Jul 15 |
| Jupiter into Virgo     | Jul 26 04:45, stays in Virgo for the rest of 2027                       | From Jul 26     |
| Mercury in Virgo       | Into Virgo Aug 17 04:43, into Libra Sep 3 11:36                         | Aug 17 – Sep 3  |
| Venus in Virgo         | Into Virgo Aug 20 19:41, into Libra Sep 14 00:24 (Sep 13 20:24 Eastern) | Aug 20 – Sep 13 |
| Virgo season           | Sun into Virgo Aug 23 08:13, into Libra Sep 23 06:01                    | Aug 23 – Sep 23 |
| New Moon in Virgo      | Aug 31 17:41, 8°06′ Virgo                                               | Aug 31          |
| Full Moon in Pisces    | Sep 15 23:04, 22°53′ Pisces                                             | Sep 15          |

## Voiceover

`voiceover.mp3` (53.8 s as generated), ElevenLabs voice "Libby", model
eleven_v4, sped up 10% in the video with pitch kept.

```text
Virgo, twenty twenty-seven is your BIG year! February twentieth brings a lunar eclipse in Virgo. Out with the old! The New Moon in Pisces on March eighth lights up your relationship zone. New love energy! Mars charges through Virgo from May fourteenth to July fifteenth. Power moves only! Then on July twenty-sixth, Jupiter moves into Virgo. Your lucky era begins! Your ruler Mercury comes home from August seventeenth to September third. Genius mode! Venus visits Virgo from August twentieth to September thirteenth. Glow-up season! Virgo season runs August twenty-third to September twenty-third. Birthday season! The New Moon in Virgo on August thirty-first is your fresh start, so set that intention! And the Full Moon in Pisces on September fifteenth? Love in focus! Get your daily Virgo horoscope free at celestialatlas dot app!
```

## Music

`music.mp3` (60 s), ElevenLabs Music (eleven_music_v2_5, instrumental), crisp
deep house at about 122 BPM, about 9 dB under the voice.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`).

```bash
npx -y tsx docs/social/tiktok/tools/sky-2027.ts > docs/social/tiktok/data/sky-2027.json
```

```bash
node docs/social/tiktok/tools/post-virgo-2027.mjs
```

```bash
node docs/social/tiktok/tools/video-voiced-slides.mjs virgo-2027
```
