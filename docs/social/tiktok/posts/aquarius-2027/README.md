# TikTok video: Aquarius 2027 deep dive

`video.mp4`: 1080 × 1920, 30 fps, H.264 with AAC audio. A hook, nine 2027
highlights for Aquarius and a closing slide, each switching as its line is
spoken.

## Caption

```text
Aquarius, 2027 is your BREAKTHROUGH year ⚡♒ Here's your full year decoded, date by date:

🌀 Pluto in Aquarius ALL YEAR: total transformation
⚡ Uranus, your ruler, in Gemini ALL YEAR, your romance zone: expect sparks
🎂 Aquarius season Jan 20 – Feb 18: birthday season!
🌘 Solar eclipse in Aquarius Feb 6: your fresh start
💖 Venus in Aquarius Mar 1 – Mar 26: glow-up season
🍀 Jupiter in Leo lights up your relationship zone until Jul 26: love luck
🌘 Total solar eclipse in Leo Aug 2, your relationship zone: a new chapter in love
🌕 Lunar eclipse in Aquarius Aug 17: out with the old
💞 Venus comes back to Aquarius Dec 19: love to close out the year

THREE eclipses lighting up your sign and your love life? 2027 is rewriting the rules, Aquarius 🔮 Drop a ⚡ if this is your year, tag an Aquarius and save this for 2027!

Your daily Aquarius horoscope is FREE at celestialatlas.app

#aquarius #aquarius2027 #aquariusseason #aquariustiktok #aquariusgang #aquariusbaby #horoscope #horoscope2027 #astrology #astrology2027 #zodiac #zodiacsigns #airsigns #pluto #uranus #solareclipse #lunareclipse #astrologytiktok #dailyhoroscope #fyp
```

## The 2027 sky in the video

Every date and placement on the slides is read from `../../data/sky-2027.json`,
made with the app's engine (`celestial-atlas/src/engine/ephemeris.ts`,
astronomy-engine 2.1.19, tropical zodiac, geocentric apparent ecliptic
longitudes of date). The slides show dates in US Eastern time.

| Slide                      | Engine result (UTC)                                      | On the slide    |
| -------------------------- | -------------------------------------------------------- | --------------- |
| Pluto in Aquarius          | 4°21′ Aquarius on Jan 1, no sign change in 2027          | All year        |
| Uranus in Gemini           | 2°18′ Gemini on Jan 1, no sign change in 2027            | All year        |
| Aquarius season            | Sun into Aquarius Jan 20 07:29, into Pisces Feb 18 21:33 | Jan 20 – Feb 18 |
| Solar eclipse in Aquarius  | Annular, Feb 6 15:59, Sun 17°37′ Aquarius                | Feb 6           |
| Venus in Aquarius          | Into Aquarius Mar 1 06:32, into Pisces Mar 26 08:16      | Mar 1 – Mar 26  |
| Jupiter in Leo             | 26°26′ Leo on Jan 1, into Virgo Jul 26 04:45             | Until Jul 26    |
| Total solar eclipse in Leo | Aug 2 10:06, Sun 9°55′ Leo                               | Aug 2           |
| Lunar eclipse in Aquarius  | Penumbral, Aug 17 07:13, Moon 24°04′ Aquarius            | Aug 17          |
| Venus back in Aquarius     | Into Aquarius Dec 19 18:39, stays for the rest of 2027   | From Dec 19     |

Uranus is Aquarius's modern ruler.

## Voiceover

`voiceover.mp3` (53.0 s as generated), ElevenLabs voice "Libby", model
eleven_v4, sped up 10% in the video with pitch kept.

```text
Aquarius, twenty twenty-seven is your breakthrough year! Pluto spends all year in Aquarius. Total transformation! Your ruler Uranus spends all year in Gemini, your romance zone. Expect sparks! Aquarius season runs January twentieth to February eighteenth. Birthday season! On February sixth, a solar eclipse in Aquarius. Your fresh start! Venus visits Aquarius from March first to March twenty-sixth. Glow-up season! Jupiter in Leo lights up your relationship zone until July twenty-sixth. Love luck! The total solar eclipse in Leo on August second hits your relationship zone. A new chapter in love! On August seventeenth, a lunar eclipse in Aquarius. Out with the old! And on December nineteenth, Venus comes back to Aquarius. Love to close out the year! Get your daily Aquarius horoscope free at celestialatlas dot app!
```

## Music

`music.mp3` (60 s), ElevenLabs Music (eleven_music_v2_5, instrumental),
futuristic electro house at about 126 BPM, about 9 dB under the voice.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`).

```bash
npx -y tsx docs/social/tiktok/tools/sky-2027.ts > docs/social/tiktok/data/sky-2027.json
```

```bash
node docs/social/tiktok/tools/post-aquarius-2027.mjs
```

```bash
node docs/social/tiktok/tools/video-voiced-slides.mjs aquarius-2027
```
