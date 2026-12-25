# TikTok video: Taurus 2027 deep dive

`video.mp4`: 49.6 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. A hook,
nine 2027 highlights for Taurus and a closing slide, each switching as its line
is spoken.

## Caption

```text
Taurus, 2027 is the year you've been waiting for 🌿♉ Here's your full year decoded, date by date:

⚡ Uranus is out of your sign and in Gemini ALL YEAR: calm after the storm
💖 Venus, your ruler, has NO retrograde in 2027: love and money flow smoothly
🎂 Taurus season Apr 20 – May 21: birthday season!
🌑 New Moon in Taurus May 6: your fresh start, set that intention
✨ Venus comes home to Taurus May 14 – Jun 8: total glow-up
♂️ Mars in fellow earth sign Virgo May 14 – Jul 15: time to get it done
🍀 Jupiter moves into Virgo Jul 26: luck in your element
🌘 Total solar eclipse in Leo Aug 2: a fresh start at home
🌕 Full Moon in Taurus Nov 13: harvest every win

After years of surprises, this is your steady, gorgeous era. Which month are you most excited for? Comment below and save this for 2027!

Your daily Taurus horoscope is FREE at celestialatlas.app

#taurus #taurus2027 #taurusseason #taurustiktok #taurusgang #taurusbaby #horoscope #horoscope2027 #astrology #astrology2027 #zodiac #zodiacsigns #earthsigns #venus #newmoon #fullmoon #solareclipse #astrologytiktok #dailyhoroscope #fyp
```

## The 2027 sky in the video

Every date and placement on the slides is read from `../../data/sky-2027.json`,
made with the app's engine (`celestial-atlas/src/engine/ephemeris.ts`,
astronomy-engine 2.1.19, tropical zodiac, geocentric apparent ecliptic
longitudes of date). The slides show dates in US Eastern time.

| Slide                      | Engine result (UTC)                                                                                | On the slide    |
| -------------------------- | -------------------------------------------------------------------------------------------------- | --------------- |
| Uranus in Gemini           | In Taurus on July 1 of every year 2019 to 2025; 2°18′ Gemini on Jan 1 2027, no sign change in 2027 | All year        |
| Venus direct               | No Venus station in 2027                                                                           | All year        |
| Taurus season              | Sun into Taurus Apr 20 07:17, into Gemini May 21 06:18                                             | Apr 20 – May 21 |
| New Moon in Taurus         | May 6 10:59, 15°42′ Taurus                                                                         | May 6           |
| Venus in Taurus            | Into Taurus May 14 21:01, into Gemini Jun 8 12:31                                                  | May 14 – Jun 8  |
| Mars in Virgo              | Into Virgo May 14 14:47, into Libra Jul 15 05:40                                                   | May 14 – Jul 15 |
| Jupiter into Virgo         | Jul 26 04:45, stays in Virgo for the rest of 2027                                                  | From Jul 26     |
| Total solar eclipse in Leo | Aug 2 10:06, Sun 9°55′ Leo                                                                         | Aug 2           |
| Full Moon in Taurus        | Nov 14 03:26 (Nov 13 22:26 Eastern), 21°31′ Taurus                                                 | Nov 13          |

## Voiceover

`voiceover.mp3` (53.5 s as generated), ElevenLabs voice "Libby", model
eleven_v4, sped up 10% in the video with pitch kept.

```text
Taurus, twenty twenty-seven is the year you've been waiting for! Uranus finally left your sign, and it's in Gemini all year. Calm after the storm! And Venus, your ruler, stays direct all year long. No Venus retrograde, so love and money flow smoothly! Taurus season runs April twentieth to May twenty-first. Birthday season! The New Moon in Taurus on May sixth is your fresh start, so set that intention! Then Venus comes home to Taurus from May fourteenth to June eighth. Total glow-up! Mars in fellow earth sign Virgo from May fourteenth to July fifteenth? Time to get it done! On July twenty-sixth, Jupiter moves into Virgo. Luck in your element! August second brings a total solar eclipse in Leo, a fresh start at home! And the Full Moon in Taurus on November thirteenth? Harvest every win! Get your daily Taurus horoscope free at celestialatlas dot app!
```

## Music

`music.mp3` (60 s), ElevenLabs Music (eleven_music_v2_5, instrumental), upbeat
funky house at about 122 BPM, about 9 dB under the voice.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`).

```bash
npx -y tsx docs/social/tiktok/tools/sky-2027.ts > docs/social/tiktok/data/sky-2027.json
```

```bash
node docs/social/tiktok/tools/post-taurus-2027.mjs
```

```bash
node docs/social/tiktok/tools/video-voiced-slides.mjs taurus-2027
```
