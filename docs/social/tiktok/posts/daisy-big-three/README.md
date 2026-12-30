# TikTok video: Your Big Three, Explained by Daisy

`video.mp4`: 40 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. The first of
Daisy's evergreen videos: nothing in it is tied to a date, so it can be pinned and
reposted. `cover.png` is the cover image.

| Part   | Daisy says                                                                        | On screen                                   |
| ------ | --------------------------------------------------------------------------------- | ------------------------------------------- |
| Hook   | You're not one sign. You're at least three.                                       | Daisy; the three symbols appear             |
| Sun    | Who you are. It's the one on the mug.                                             | The Sun rises behind a mug                  |
| Moon   | What you need. That's you, at two in the morning.                                 | The Moon over Daisy, 2:00 AM                |
| Rising | What people meet first. The sign coming up in the east, the minute you were born. | The zodiac turning past the eastern horizon |
|        | It changes about every two hours. So yes. Call your mother.                       | Noon to midnight, Aries to Libra Rising     |
| Mix    | Capricorn Sun, Sagittarius Moon, Aries Rising.                                    | All three lit on one chart                  |
| Close  | You've only been reading a third of it. Find all three.                           | Two of the three dim; the chart and address |

The chart is a real one from the app's engine (`sky.json`): New York, noon, January
4, 2027. The turning sky uses the engine's Ascendant for every ten minutes of that
day (`ascByTen`).

## Caption

```text
You're not one sign. You're at least three. 🖤

☀️ Your Sun is who you are. (It's the one on the mug.)
🌙 Your Moon is what you need. (That's you, at 2 AM.)
🌅 Your Rising is what people meet first.

Your Rising is the sign coming up in the east the minute you were born, and it changes about every two hours. So yes. Call your mother. 📞

If your horoscope never sounds like you, you've only been reading a third of it.

Drop your Big Three in the comments: ☀️ 🌙 🌅 Daisy will be reading them 👀

Save this for the friend who says "I'm nothing like my sign" 📌

Find all three ✨ celestialatlas.app

#bigthree #astrology #moonsign #risingsign #celestialatlas
```

## Sources

- Daisy: `../daisy-jan-3/art/daisy.jpg`. `daisy.mp4` is that picture speaking the
  voiceover (HeyGen Avatar 6, through ElevenLabs).
- Voice: ElevenLabs, Eleven v4, voice "Fiona" (`RXtWW6etvimS8QJ5nhVk`), with 1.8
  seconds of silence added at the end so that her footage covers the ending.
- Music: the Daisy series theme. Sound effects are made in code.

## Rebuild

From the repository root, after `npm ci` in `celestial-atlas`:

```bash
npx -y tsx docs/social/tiktok/tools/sky-daily-brief.ts 2027-01-04 > docs/social/tiktok/posts/daisy-big-three/sky.json
```

```bash
node docs/social/tiktok/tools/video-daisy-big-three.mjs
```
