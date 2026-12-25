# TikTok video: Libra 2027 deep dive

`video.mp4`: 1080 × 1920, 30 fps, H.264 with AAC audio. A hook, nine 2027
highlights for Libra and a closing slide, each switching as its line is spoken.

## Caption

```text
Libra, 2027 is your year to SHINE ⚖️♎ Here's your full year decoded, date by date:

🪐 Saturn in Aries builds your relationship zone ALL YEAR: commitment era
🌘 Solar eclipse in Aquarius Feb 6, your romance zone: butterflies incoming
🌕 Full Moon in Libra Mar 22: time to glow
🌑 New Moon in Aries Apr 6, your relationship zone: new love energy
♂️ Mars charges through Libra Jul 15 – Sep 1: bold moves only
💖 Venus, your ruler, comes home Sep 13 – Oct 7: irresistible
🎂 Libra season Sep 23 – Oct 23: birthday season!
🌑 New Moon in Libra Sep 29: your fresh start, set that intention
🌕 Full Moon in Aries Oct 15: love in the spotlight

Love, romance AND a stacked birthday season? 2027 is serving balance and beauty, Libra 💕 Drop a ⚖️ if this is your year, tag a Libra and save this for 2027!

Your daily Libra horoscope is FREE at celestialatlas.app

#libra #libra2027 #libraseason #libratiktok #libragang #librababy #horoscope #horoscope2027 #astrology #astrology2027 #zodiac #zodiacsigns #airsigns #venus #solareclipse #newmoon #fullmoon #astrologytiktok #dailyhoroscope #fyp
```

## The 2027 sky in the video

Every date and placement on the slides is read from `../../data/sky-2027.json`,
made with the app's engine (`celestial-atlas/src/engine/ephemeris.ts`,
astronomy-engine 2.1.19, tropical zodiac, geocentric apparent ecliptic
longitudes of date). The slides show dates in US Eastern time.

| Slide                     | Engine result (UTC)                                                                            | On the slide    |
| ------------------------- | ---------------------------------------------------------------------------------------------- | --------------- |
| Saturn in Aries           | 8°19′ Aries on Jan 1, no sign change in 2027                                                   | All year        |
| Solar eclipse in Aquarius | Annular, Feb 6 15:59, Sun 17°37′ Aquarius                                                      | Feb 6           |
| Full Moon in Libra        | Mar 22 10:44, 1°35′ Libra                                                                      | Mar 22          |
| New Moon in Aries         | Apr 6 23:51, 16°57′ Aries                                                                      | Apr 6           |
| Mars in Libra             | Into Libra Jul 15 05:40, into Scorpio Sep 2 01:51 (Sep 1 21:51 Eastern)                        | Jul 15 – Sep 1  |
| Venus in Libra            | Into Libra Sep 14 00:24 (Sep 13 20:24 Eastern), into Scorpio Oct 8 03:58 (Oct 7 23:58 Eastern) | Sep 13 – Oct 7  |
| Libra season              | Sun into Libra Sep 23 06:01, into Scorpio Oct 23 15:32                                         | Sep 23 – Oct 23 |
| New Moon in Libra         | Sep 30 02:36 (Sep 29 22:36 Eastern), 6°43′ Libra                                               | Sep 29          |
| Full Moon in Aries        | Oct 15 13:47, 21°59′ Aries                                                                     | Oct 15          |

## Voiceover

`voiceover.mp3` (52.2 s as generated), ElevenLabs voice "Libby", model
eleven_v4, sped up 10% in the video with pitch kept.

```text
Libra, twenty twenty-seven is your year to shine! Saturn spends all year in Aries, your relationship zone. Commitment era! On February sixth, a solar eclipse in Aquarius lights up your romance zone. Butterflies incoming! The Full Moon in Libra on March twenty-second? Time to glow! The New Moon in Aries on April sixth brings new love energy! Mars charges through Libra from July fifteenth to September first. Bold moves only! Your ruler Venus comes home from September thirteenth to October seventh. Irresistible! Libra season runs September twenty-third to October twenty-third. Birthday season! The New Moon in Libra on September twenty-ninth is your fresh start, so set that intention! And the Full Moon in Aries on October fifteenth? Love in the spotlight! Get your daily Libra horoscope free at celestialatlas dot app!
```

## Music

`music.mp3` (60 s), ElevenLabs Music (eleven_music_v2_5, instrumental), dreamy
nu-disco at about 118 BPM, about 9 dB under the voice.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`).

```bash
npx -y tsx docs/social/tiktok/tools/sky-2027.ts > docs/social/tiktok/data/sky-2027.json
```

```bash
node docs/social/tiktok/tools/post-libra-2027.mjs
```

```bash
node docs/social/tiktok/tools/video-voiced-slides.mjs libra-2027
```
