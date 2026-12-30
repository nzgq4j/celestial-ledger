# TikTok video: How Each Sign Texts, According to Daisy

`video.mp4`: 48 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. The second of
Daisy's evergreen videos: nothing in it is tied to a date. `cover.png` is the cover
image.

| Sign        | Daisy says                                     | The message thread                       |
| ----------- | ---------------------------------------------- | ---------------------------------------- |
| Aries       | Sent four before you read one.                 | hey / HEY / are you up / ok calling you  |
| Taurus      | "K." With love.                                | dinner friday? 7:30? / K.                |
| Gemini      | Three conversations. All with you.             | Three subjects at once                   |
| Cancer      | "Did you eat?"                                 | I got the promotion!! / did you eat?     |
| Leo         | Voice note. Six minutes.                       | A 6:00 voice note                        |
| Virgo       | Fixed a typo. Yours.                           | your the best / *you're                  |
| Libra       | "Whatever you want!" It's a test.              | pizza or sushi? / whatever you want!     |
| Scorpio     | Read it. At 2:14.                              | are we ok? / Read                        |
| Sagittarius | Replied. Two weeks later. From Peru.           | A mountain photograph / yes!!            |
| Capricorn   | "Noted." That was affection.                   | I love you so much!! / Noted.            |
| Aquarius    | A link. No context.                            | Octopuses have three hearts, 47 min read |
| Pisces      | A song. You're supposed to know what it means. | Rain on a Tuesday (an invented song)     |

Bubble colors follow the elements: fire red, earth green, air gold, water blue. The
closing wheel is the example chart from "Your Big Three" (`sky.json`, from the app's
engine).

## Caption

```text
I can tell your sign from your last text. 📱🖤

♈ Aries: sent four before you read one
♉ Taurus: "K." (with love)
♊ Gemini: three conversations, all with you
♋ Cancer: "did you eat?"
♌ Leo: voice note. Six minutes.
♍ Virgo: fixed a typo. Yours.
♎ Libra: "whatever you want!" (it's a test)
♏ Scorpio: read it. At 2:14.
♐ Sagittarius: replied two weeks later, from Peru
♑ Capricorn: "Noted." That was affection.
♒ Aquarius: a link. No context.
♓ Pisces: a song. You're supposed to know what it means.

So, which one are you? Tell Daisy 👇

Send this to the one who left you on read 👀

See your whole chart ✨ celestialatlas.app

#zodiacsigns #astrology #astrologyhumor #texting #celestialatlas
```

## Sources

- Daisy: `../daisy-jan-3/art/daisy.jpg`. `daisy.mp4` is that picture speaking the
  voiceover (HeyGen Avatar 6, through ElevenLabs).
- Voice: ElevenLabs, Eleven v4, voice "Fiona" (`RXtWW6etvimS8QJ5nhVk`), with 1.8
  seconds of silence added at the end so that her footage covers the ending.
- Music: the Daisy series theme. The threads and sound effects are made in code.

## Rebuild

From the repository root, after `npm ci` in `celestial-atlas`:

```bash
node docs/social/tiktok/tools/video-daisy-sign-texts.mjs
```
