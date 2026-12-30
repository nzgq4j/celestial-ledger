# TikTok video: Your Rising Sign, According to Daisy

`video.mp4`: 48 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. The sixth of
Daisy's evergreen videos: no date is shown or spoken. `cover.png` is the cover image.
A pair of doors opens on the same party twelve times, once for each sign's way of
walking in. This is the first video with her color look (ponytail and pearl earrings).

| Rising sign | Walks in               | Punchline              |
| ----------- | ---------------------- | ---------------------- |
| Aries       | Didn't knock.          | Already inside.        |
| Taurus      | Arrives slowly.        | Takes the good chair.  |
| Gemini      | Says a quick hello.    | Forty minutes.         |
| Cancer      | Brings snacks.         | Adopts you.            |
| Leo         | Makes an entrance.     | Twice.                 |
| Virgo       | Compliments your home. | Straightens it.        |
| Libra       | Loves your outfit.     | Loves everyone's.      |
| Scorpio     | Says nothing.          | Knows everything.      |
| Sagittarius | Tells a story.         | Breaks a lamp.         |
| Capricorn   | Firm handshake.        | It's a birthday party. |
| Aquarius    | Talks to the cat.      | Only the cat.          |
| Pisces      | Wrong party.           | Stays anyway.          |

The closing wheel is the example chart from "Your Big Three" (`sky.json`, from the
app's engine), with its Rising sign lit on the eastern horizon.

## Caption

```text
Your Rising sign is how you walk into a room. I'm at the door. 🚪

All 12 entrances, according to Daisy.

♈ Didn't knock. Already inside.
♉ Arrives slowly. Takes the good chair.
♊ Says a quick hello. Forty minutes.
♋ Brings snacks. Adopts you.
♌ Makes an entrance. Twice.
♍ Compliments your home. Straightens it.
♎ Loves your outfit. Loves everyone's.
♏ Says nothing. Knows everything.
♐ Tells a story. Breaks a lamp.
♑ Firm handshake. It's a birthday party.
♒ Talks to the cat. Only the cat.
♓ Wrong party. Stays anyway.

Your Rising is the sign that was on the eastern horizon the moment you were born, so grab your birth time. ⏰

How do you walk in? Tell me your Rising 👇 and tag whoever broke the lamp.

Find your Rising ✨ celestialatlas.app

#risingsign #birthchart #astrology #zodiacsigns #celestialatlas
```

## Sources

- Daisy: `../../daisy-studies/03-ponytail-pearls-color.jpg`. `daisy.mp4` is that picture
  speaking the voiceover (HeyGen Avatar 6, through ElevenLabs), with her closing smile
  (46.6 to 47.4 seconds) slowed so that it holds to the end.
- Voice: ElevenLabs, Eleven v4, voice "Fiona" (`RXtWW6etvimS8QJ5nhVk`), with its longest
  pauses shortened and 1.8 seconds of silence added at the end so that her footage
  covers the ending.
- Music: the Daisy series theme. The doors, scenes and sound effects are made in code.

## Rebuild

From the repository root, after `npm ci` in `celestial-atlas`:

```bash
node docs/social/tiktok/tools/video-daisy-rising-signs.mjs
```
