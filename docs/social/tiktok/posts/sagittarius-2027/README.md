# TikTok video: Sagittarius 2027 deep dive

`video.mp4`: 1080 × 1920, 30 fps, H.264 with AAC audio. A hook, nine 2027
highlights for Sagittarius and a closing slide, each switching as its line is
spoken.

## Caption

```text
Sagittarius, 2027 is your ADVENTURE year 🏹♐ Here's your full year decoded, date by date:

🍀 Jupiter, your ruler, in fellow fire sign Leo until Jul 26, your adventure zone: pack your bags!
💖 Venus in Sagittarius Jan 7 – Feb 3: love to kick off the year
🌕 Full Moon in Sagittarius Jun 18: time to shine
💼 Jupiter moves into Virgo Jul 26, your career zone: career luck
🌘 Total solar eclipse in Leo Aug 2, your adventure zone: a bold new chapter
♂️ Mars charges through Sagittarius Oct 15 – Nov 25: unstoppable
🎂 Sagittarius season Nov 22 – Dec 21: birthday season!
🌑 New Moon in Sagittarius Nov 27: your fresh start, set that intention
🌕 Full Moon in Gemini Dec 13, your relationship zone: love in focus

Travel, luck, love AND career wins? 2027 is built for the explorer in you, Sagittarius 🌍 Drop a 🏹 if this is your year, tag a Sag and save this for 2027!

Your daily Sagittarius horoscope is FREE at celestialatlas.app

#sagittarius #sagittarius2027 #sagittariusseason #sagittariustiktok #saggang #sagittariusbaby #horoscope #horoscope2027 #astrology #astrology2027 #zodiac #zodiacsigns #firesigns #jupiter #solareclipse #newmoon #fullmoon #astrologytiktok #dailyhoroscope #fyp
```

## The 2027 sky in the video

Every date and placement on the slides is read from `../../data/sky-2027.json`,
made with the app's engine (`celestial-atlas/src/engine/ephemeris.ts`,
astronomy-engine 2.1.19, tropical zodiac, geocentric apparent ecliptic
longitudes of date). The slides show dates in US Eastern time.

| Slide                      | Engine result (UTC)                                                                   | On the slide    |
| -------------------------- | ------------------------------------------------------------------------------------- | --------------- |
| Jupiter in Leo             | 26°26′ Leo on Jan 1, into Virgo Jul 26 04:45                                          | Until Jul 26    |
| Venus in Sagittarius       | Into Sagittarius Jan 7 08:53, into Capricorn Feb 3 14:30                              | Jan 7 – Feb 3   |
| Full Moon in Sagittarius   | Jun 19 00:45 (Jun 18 20:45 Eastern), 27°33′ Sagittarius                               | Jun 18          |
| Jupiter into Virgo         | Jul 26 04:45                                                                          | From Jul 26     |
| Total solar eclipse in Leo | Aug 2 10:06, Sun 9°55′ Leo                                                            | Aug 2           |
| Mars in Sagittarius        | Into Sagittarius Oct 15 23:13, into Capricorn Nov 25 18:37                            | Oct 15 – Nov 25 |
| Sagittarius season         | Sun into Sagittarius Nov 22 13:16, into Capricorn Dec 22 02:42 (Dec 21 21:42 Eastern) | Nov 22 – Dec 21 |
| New Moon in Sagittarius    | Nov 28 03:24 (Nov 27 22:24 Eastern), 5°39′ Sagittarius                                | Nov 27          |
| Full Moon in Gemini        | Dec 13 16:09, 21°25′ Gemini                                                           | Dec 13          |

Venus also visits Sagittarius again from Nov 1 to Nov 25; the video shows the
January visit.

## Voiceover

`voiceover.mp3` (58.7 s as generated), ElevenLabs voice "Libby", model
eleven_v4, sped up 10% in the video with pitch kept.

```text
Sagittarius, twenty twenty-seven is your adventure year! Your ruler Jupiter is in fellow fire sign Leo until July twenty-sixth, lighting up your adventure zone. Pack your bags! Venus visits Sagittarius from January seventh to February third. Love to kick off the year! The Full Moon in Sagittarius on June eighteenth? Time to shine! On July twenty-sixth, Jupiter moves into Virgo, your career zone. Career luck! The total solar eclipse in Leo on August second lights up your adventure zone. A bold new chapter! Mars charges through Sagittarius from October fifteenth to November twenty-fifth. Unstoppable! Sagittarius season runs November twenty-second to December twenty-first. Birthday season! The New Moon in Sagittarius on November twenty-seventh is your fresh start, so set that intention! And the Full Moon in Gemini on December thirteenth? Love in focus! Get your daily Sagittarius horoscope free at celestialatlas dot app!
```

## Music

`music.mp3` (60 s), ElevenLabs Music (eleven_music_v2_5, instrumental), sunny
Afro house at about 122 BPM, about 9 dB under the voice.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`).

```bash
npx -y tsx docs/social/tiktok/tools/sky-2027.ts > docs/social/tiktok/data/sky-2027.json
```

```bash
node docs/social/tiktok/tools/post-sagittarius-2027.mjs
```

```bash
node docs/social/tiktok/tools/video-voiced-slides.mjs sagittarius-2027
```
