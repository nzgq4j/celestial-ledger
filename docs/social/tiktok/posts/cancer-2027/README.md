# TikTok video: Cancer 2027 deep dive

`video.mp4`: 49.2 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. A hook,
nine 2027 highlights for Cancer and a closing slide, each switching as its line
is spoken.

## Caption

```text
Cancer, 2027 is your glow-up year 🌊♋ Here's your full year decoded, date by date:

🪐 Saturn in Aries builds your career zone ALL YEAR: time to level up
💰 Jupiter in Leo lights up your money zone until Jul 26: money glow-up
🎂 Cancer season Jun 21 – Jul 22: birthday season!
💖 Venus in Cancer Jul 2 – Jul 27: main character glow
🌑 New Moon in Cancer Jul 3: your fresh start, set that intention
🌕 Lunar eclipse in Capricorn Jul 18, your relationship zone: relationship reset
🍀 Jupiter moves into Virgo Jul 26, your communication zone: lucky connections
🌘 Total solar eclipse in Leo Aug 2, your money zone: know your worth
🌑 New Moon in Capricorn Dec 27: a fresh start in love

Your summer is STACKED, Cancer 🦀 Which date is going in your calendar first? Comment below and save this for 2027!

Your daily Cancer horoscope is FREE at celestialatlas.app

#cancer #cancer2027 #cancerseason #cancertiktok #cancergang #cancerbaby #horoscope #horoscope2027 #astrology #astrology2027 #zodiac #zodiacsigns #watersigns #moonchild #newmoon #lunareclipse #solareclipse #astrologytiktok #dailyhoroscope #fyp
```

## The 2027 sky in the video

Every date and placement on the slides is read from `../../data/sky-2027.json`,
made with the app's engine (`celestial-atlas/src/engine/ephemeris.ts`,
astronomy-engine 2.1.19, tropical zodiac, geocentric apparent ecliptic
longitudes of date). The slides show dates in US Eastern time. There is no Full
Moon in Cancer in 2027, so the last highlight is the December New Moon in
Capricorn.

| Slide                      | Engine result (UTC)                                                        | On the slide    |
| -------------------------- | -------------------------------------------------------------------------- | --------------- |
| Saturn in Aries            | 8°19′ Aries on Jan 1, no sign change in 2027                               | All year        |
| Jupiter in Leo             | In Leo on Jan 1, into Virgo Jul 26 04:45                                   | Until Jul 26    |
| Cancer season              | Sun into Cancer Jun 21 14:10, into Leo Jul 23 01:04 (Jul 22 21:04 Eastern) | Jun 21 – Jul 22 |
| Venus in Cancer            | Into Cancer Jul 3 02:00 (Jul 2 22:00 Eastern), into Leo Jul 27 12:29       | Jul 2 – Jul 27  |
| New Moon in Cancer         | Jul 4 03:02 (Jul 3 23:02 Eastern), 11°57′ Cancer                           | Jul 3           |
| Lunar eclipse in Capricorn | Penumbral, Jul 18 16:02, Moon 25°57′ Capricorn                             | Jul 18          |
| Jupiter into Virgo         | Jul 26 04:45, stays in Virgo for the rest of 2027                          | From Jul 26     |
| Total solar eclipse in Leo | Aug 2 10:06, Sun 9°55′ Leo                                                 | Aug 2           |
| New Moon in Capricorn      | Dec 27 20:12, 5°50′ Capricorn                                              | Dec 27          |

## Voiceover

`voiceover.mp3` (53.4 s as generated), ElevenLabs voice "Libby", model
eleven_v4, sped up 10% in the video with pitch kept.

```text
Cancer, twenty twenty-seven is your glow-up year! Saturn in Aries builds your career zone all year long. Time to level up! Jupiter in Leo lights up your money zone until late July. Money glow-up! Cancer season runs June twenty-first to July twenty-second. Birthday season! Venus visits Cancer from July second to July twenty-seventh. Main character glow! The New Moon in Cancer on July third is your fresh start, so set that intention! On July eighteenth, a lunar eclipse in Capricorn shakes up your relationship zone. Relationship reset! On July twenty-sixth, Jupiter moves into Virgo, your communication zone. Lucky connections! August second brings a total solar eclipse in Leo, your money zone. Know your worth! And the New Moon in Capricorn on December twenty-seventh? A fresh start in love! Get your daily Cancer horoscope free at celestialatlas dot app!
```

## Music

`music.mp3` (60 s), ElevenLabs Music (eleven_music_v2_5, instrumental),
uplifting tropical house at about 120 BPM, about 9 dB under the voice.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`).

```bash
npx -y tsx docs/social/tiktok/tools/sky-2027.ts > docs/social/tiktok/data/sky-2027.json
```

```bash
node docs/social/tiktok/tools/post-cancer-2027.mjs
```

```bash
node docs/social/tiktok/tools/video-voiced-slides.mjs cancer-2027
```
