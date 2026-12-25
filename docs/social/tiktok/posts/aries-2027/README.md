# TikTok video: Aries 2027 deep dive

`video.mp4`: 49.2 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. A hook,
nine 2027 highlights for Aries and a closing slide, each switching as its line
is spoken.

## Caption

```text
Aries, 2027 is YOUR year 🔥 Saturn and Neptune in your sign all year, Mars retrograde to start, a New Moon in Aries on April 6 and a Full Moon in Aries on October 15.

Your daily Aries horoscope is free at celestialatlas.app

#aries #aries2027 #horoscope #astrology #zodiac #ariesseason #astrologytiktok
```

## The 2027 sky in the video

Every date and placement on the slides is read from `sky-2027.json`, made with
the app's engine (`celestial-atlas/src/engine/ephemeris.ts`, astronomy-engine
2.1.19, tropical zodiac, geocentric apparent ecliptic longitudes of date). The
slides show dates in US Eastern time.

| Slide                      | Engine result (UTC)                                                         | On the slide    |
| -------------------------- | --------------------------------------------------------------------------- | --------------- |
| Saturn in Aries            | 8°19′ Aries on Jan 1, no sign change in 2027                                | All year        |
| Neptune in Aries           | 1°43′ Aries on Jan 1, no sign change in 2027                                | All year        |
| Mars retrograde            | Retrograde Jan 10 13:01 at 10°25′ Virgo, direct Apr 1 14:10 at 20°55′ Leo   | Jan 10 – Apr 1  |
| Aries season               | Sun into Aries Mar 20 20:24, into Taurus Apr 20 07:17                       | Mar 20 – Apr 20 |
| New Moon in Aries          | Apr 6 23:51, 16°57′ Aries                                                   | Apr 6           |
| Jupiter in Leo             | In Leo on Jan 1, into Virgo Jul 26 04:45                                    | Until Jul 26    |
| Total solar eclipse in Leo | Aug 2 10:06, Sun 9°55′ Leo                                                  | Aug 2           |
| Saturn retrograde          | Retrograde Aug 9 17:52 at 27°52′ Aries, direct Dec 24 02:49 at 21°01′ Aries | Aug 9 – Dec 23  |
| Full Moon in Aries         | Oct 15 13:47, 21°59′ Aries                                                  | Oct 15          |

## Voiceover

`voiceover.mp3` (53.3 s as generated), ElevenLabs voice "Libby", model
eleven_v4, sped up 10% in the video with pitch kept.

```text
Aries, twenty twenty-seven is YOUR year, and here's why! Saturn is in Aries all year long. This is your year to build something that lasts! Neptune is in Aries too, so dream big and reinvent yourself! Your ruler Mars is retrograde from January tenth to April first. Slow start, strong finish! Aries season runs March twentieth to April twentieth. Birthday energy! The New Moon in Aries on April sixth is your fresh start, so set that intention! Jupiter in fellow fire sign Leo until late July lights up fun, romance and creativity! August second brings a total solar eclipse in Leo, a big creative reset! Saturn turns retrograde on August ninth. Review, refine, level up! And the Full Moon in Aries on October fifteenth? Celebrate everything you built! Get your daily Aries horoscope free at celestialatlas dot app!
```

## Music

`music.mp3` (60 s), ElevenLabs Music (eleven_music_v2_5, instrumental),
energetic electronic at about 128 BPM, about 9 dB under the voice.

## Rebuild

Needs ffmpeg and the app's dependencies (`npm ci` in `celestial-atlas`).

```bash
npx -y tsx docs/social/tiktok/tools/sky-2027.ts > docs/social/tiktok/posts/aries-2027/sky-2027.json
```

```bash
node docs/social/tiktok/tools/post-aries-2027.mjs
```

```bash
node docs/social/tiktok/tools/video-voiced-slides.mjs aries-2027
```
