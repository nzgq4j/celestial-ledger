# TikTok video: Scorpio 2027 deep dive

`video.mp4`: 1080 × 1920, 30 fps, H.264 with AAC audio. A hook, nine 2027
highlights for Scorpio and a closing slide, each switching as its line is
spoken.

## Caption

```text
Scorpio, 2027 is your POWER year 🦂♏ Here's your full year decoded, date by date:

🍀 Jupiter in Leo lights up your career zone until Jul 26: career glow-up
🌕 Full Moon in Scorpio Apr 20: time to shine
🌕 ANOTHER Full Moon in Scorpio May 20: double the magic
🌘 Total solar eclipse in Leo Aug 2, your career zone: big moves
♂️ Mars, your ruler, charges through Scorpio Sep 1 – Oct 15: unstoppable
💖 Venus in Scorpio Oct 7 – Nov 1: magnetic
🎂 Scorpio season Oct 23 – Nov 22: birthday season!
🌑 New Moon in Scorpio Oct 29: your fresh start, set that intention
🌕 Full Moon in Taurus Nov 13, your relationship zone: love in focus

Two Full Moons in your sign, a career eclipse AND Mars, Venus and the Sun all visiting this fall? The intensity is real, Scorpio 🖤 Drop a 🦂 if this is your year, tag a Scorpio and save this for 2027!

Your daily Scorpio horoscope is FREE at celestialatlas.app

#scorpio #scorpio2027 #scorpioseason #scorpiotiktok #scorpiogang #scorpiobaby #horoscope #horoscope2027 #astrology #astrology2027 #zodiac #zodiacsigns #watersigns #fullmoon #solareclipse #newmoon #jupiter #astrologytiktok #dailyhoroscope #fyp
```

## The 2027 sky in the video

Every date and placement on the slides is read from `../../data/sky-2027.json`,
made with the app's engine (`celestial-atlas/src/engine/ephemeris.ts`,
astronomy-engine 2.1.19, tropical zodiac, geocentric apparent ecliptic
longitudes of date). The slides show dates in US Eastern time.

| Slide                      | Engine result (UTC)                                                           | On the slide    |
| -------------------------- | ----------------------------------------------------------------------------- | --------------- |
| Jupiter in Leo             | 26°26′ Leo on Jan 1, into Virgo Jul 26 04:45                                  | Until Jul 26    |
| Full Moon in Scorpio       | Apr 20 22:27, 0°37′ Scorpio                                                   | Apr 20          |
| Full Moon in Scorpio       | May 20 10:59, 29°13′ Scorpio                                                  | May 20          |
| Total solar eclipse in Leo | Aug 2 10:06, Sun 9°55′ Leo                                                    | Aug 2           |
| Mars in Scorpio            | Into Scorpio Sep 2 01:51 (Sep 1 21:51 Eastern), into Sagittarius Oct 15 23:13 | Sep 1 – Oct 15  |
| Venus in Scorpio           | Into Scorpio Oct 8 03:58 (Oct 7 23:58 Eastern), into Sagittarius Nov 1 07:34  | Oct 7 – Nov 1   |
| Scorpio season             | Sun into Scorpio Oct 23 15:32, into Sagittarius Nov 22 13:16                  | Oct 23 – Nov 22 |
| New Moon in Scorpio        | Oct 29 13:37, 5°54′ Scorpio                                                   | Oct 29          |
| Full Moon in Taurus        | Nov 14 03:26 (Nov 13 22:26 Eastern), 21°31′ Taurus                            | Nov 13          |

Mars is Scorpio's traditional ruler.

## Voiceover

`voiceover.mp3` (52.8 s as generated), ElevenLabs voice "Libby", model
eleven_v4, sped up 10% in the video with pitch kept.

```text
Scorpio, twenty twenty-seven is your power year! Jupiter in Leo lights up your career zone until July twenty-sixth. Career glow-up! April twentieth brings a Full Moon in Scorpio. Time to shine! And on May twentieth? Another Full Moon in Scorpio! Double the magic! The total solar eclipse in Leo on August second hits your career zone. Big moves! Your ruler Mars charges through Scorpio from September first to October fifteenth. Unstoppable! Venus visits Scorpio from October seventh to November first. Magnetic! Scorpio season runs October twenty-third to November twenty-second. Birthday season! The New Moon in Scorpio on October twenty-ninth is your fresh start, so set that intention! And the Full Moon in Taurus on November thirteenth? Love in focus! Get your daily Scorpio horoscope free at celestialatlas dot app!
```

## Music

`music.mp3` (60 s), ElevenLabs Music (eleven_music_v2_5, instrumental), dark
electro-pop at about 124 BPM, about 9 dB under the voice.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`).

```bash
npx -y tsx docs/social/tiktok/tools/sky-2027.ts > docs/social/tiktok/data/sky-2027.json
```

```bash
node docs/social/tiktok/tools/post-scorpio-2027.mjs
```

```bash
node docs/social/tiktok/tools/video-voiced-slides.mjs scorpio-2027
```
