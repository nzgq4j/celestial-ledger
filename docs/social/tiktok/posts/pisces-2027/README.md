# TikTok video: Pisces 2027 deep dive

`video.mp4`: 1080 × 1920, 30 fps, H.264 with AAC audio. A hook, nine 2027
highlights for Pisces and a closing slide, each switching as its line is
spoken.

## Caption

```text
Pisces, 2027 is your DREAM year 🌊♓ Here's your full year decoded, date by date:

🔱 Neptune, your ruler, in Aries ALL YEAR, your money zone: dream big
✨ Jupiter in Leo lights up your wellness zone until Jul 26: glow from within
🎂 Pisces season Feb 18 – Mar 20: birthday season!
🌘 Lunar eclipse in Virgo Feb 20, your relationship zone: love reset
🌑 New Moon in Pisces Mar 8: your fresh start, so set that intention
💖 Venus in Pisces Mar 26 – Apr 19: pure magic
🍀 Jupiter moves into Virgo Jul 26, your relationship zone: love luck
💞 New Moon in Virgo Aug 31: new love energy
🌕 Full Moon in Pisces Sep 15: time to shine

Jupiter heading straight for your love life? 2027 is the year your dreams get real, Pisces 🔮 Drop a 🌊 if this is your year, tag a Pisces and save this for 2027!

Your daily Pisces horoscope is FREE at celestialatlas.app

#pisces #pisces2027 #piscesseason #piscestiktok #piscesgang #piscesbaby #horoscope #horoscope2027 #astrology #astrology2027 #zodiac #zodiacsigns #watersigns #neptune #jupiter #lunareclipse #newmoon #astrologytiktok #dailyhoroscope #fyp
```

## The 2027 sky in the video

Every date and placement on the slides is read from `../../data/sky-2027.json`,
made with the app's engine (`celestial-atlas/src/engine/ephemeris.ts`,
astronomy-engine 2.1.19, tropical zodiac, geocentric apparent ecliptic
longitudes of date). The slides show dates in US Eastern time.

| Slide                  | Engine result (UTC)                                                          | On the slide    |
| ---------------------- | ---------------------------------------------------------------------------- | --------------- |
| Neptune in Aries       | 1°43′ Aries on Jan 1, no sign change in 2027                                 | All year        |
| Jupiter in Leo         | 26°26′ Leo on Jan 1, into Virgo Jul 26 04:45                                 | Until Jul 26    |
| Pisces season          | Sun into Pisces Feb 18 21:33, into Aries Mar 20 20:24                        | Feb 18 – Mar 20 |
| Lunar eclipse in Virgo | Penumbral, Feb 20 23:12, Moon 1°58′ Virgo                                    | Feb 20          |
| New Moon in Pisces     | Mar 8 09:30, Moon 17°35′ Pisces                                              | Mar 8           |
| Venus in Pisces        | Into Pisces Mar 26 08:16, into Aries Apr 20 03:56 (Apr 19, 11:56 pm Eastern) | Mar 26 – Apr 19 |
| Jupiter into Virgo     | Jul 26 04:45, stays in Virgo for the rest of 2027                            | From Jul 26     |
| New Moon in Virgo      | Aug 31 17:41, Moon 8°06′ Virgo                                               | Aug 31          |
| Full Moon in Pisces    | Sep 15 23:04, Moon 22°53′ Pisces                                             | Sep 15          |

Neptune is Pisces's modern ruler.

## Voiceover

`voiceover.mp3` (51.8 s as generated), ElevenLabs voice "Libby", model
eleven_v4, sped up 10% in the video with pitch kept.

```text
Pisces, twenty twenty-seven is your dream year! Your ruler Neptune spends all year in Aries, your money zone. Dream big! Jupiter in Leo lights up your wellness zone until July twenty-sixth. Glow from within! Pisces season runs February eighteenth to March twentieth. Birthday season! On February twentieth, a lunar eclipse in Virgo hits your relationship zone. Love reset! The New Moon in Pisces on March eighth is your fresh start, so set that intention! Venus visits Pisces from March twenty-sixth to April nineteenth. Pure magic! On July twenty-sixth, Jupiter moves into Virgo, your relationship zone. Love luck! The New Moon in Virgo on August thirty-first brings new love energy! And the Full Moon in Pisces on September fifteenth? Time to shine! Get your daily Pisces horoscope free at celestialatlas dot app!
```

## Music

`music.mp3` (60 s), ElevenLabs Music (eleven_music_v2_5, instrumental),
dreamy melodic house at about 122 BPM, about 9 dB under the voice.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`).

```bash
npx -y tsx docs/social/tiktok/tools/sky-2027.ts > docs/social/tiktok/data/sky-2027.json
```

```bash
node docs/social/tiktok/tools/post-pisces-2027.mjs
```

```bash
node docs/social/tiktok/tools/video-voiced-slides.mjs pisces-2027
```
