# TikTok video: Red Flag, Green Flag, Venus Signs According to Daisy

`video.mp4`: 50 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. The fifth of
Daisy's evergreen videos: no date is shown or spoken. `cover.png` is the cover image.
Each sign's story is told on a waving flag that turns from green to red on the punchline.

| Venus sign  | Green flag            | Red flag                    |
| ----------- | --------------------- | --------------------------- |
| Aries       | Makes the first move. | And the second. And yours.  |
| Taurus      | Cooks for you.        | Never shares the fries.     |
| Gemini      | Always texts back.    | Everyone.                   |
| Cancer      | Remembers everything. | Everything.                 |
| Leo         | Posts you.            | Crops you.                  |
| Virgo       | Fixes your shelf.     | Then, you.                  |
| Libra       | Looks amazing.        | Ninety minutes late.        |
| Scorpio     | Fiercely loyal.       | Liked your photo from 2014. |
| Sagittarius | Loves adventure.      | Bought one ticket.          |
| Capricorn   | Plans ahead.          | Sent a calendar invite.     |
| Aquarius    | Gives you space.      | So much space.              |
| Pisces      | Wrote you a poem.     | You've met once.            |

The closing wheel is the example chart from "Your Big Three" (`sky.json`, from the
app's engine), with its Venus lit.

## Caption

```text
Your Venus sign is your type. Let's discuss. 🖤

💚 The green flag. 🚩 The red flag. All 12 signs, according to Daisy.

♈ Makes the first move. And the second. And yours.
♉ Cooks for you. Never shares the fries.
♊ Always texts back. Everyone.
♋ Remembers everything. Everything.
♌ Posts you. Crops you.
♍ Fixes your shelf. Then, you.
♎ Looks amazing. Ninety minutes late.
♏ Fiercely loyal. Liked your photo from 2014.
♐ Loves adventure. Bought one ticket.
♑ Plans ahead. Sent a calendar invite.
♒ Gives you space. So much space.
♓ Wrote you a poem. You've met once.

Your Venus sign may not be your Sun sign. Which flag is yours? 👇

Tag your favorite red flag. 🚩

Find your Venus ✨ celestialatlas.app

#venussign #redflag #astrology #zodiacsigns #celestialatlas
```

## Sources

- Daisy: `../daisy-jan-3/art/daisy.jpg`. `daisy.mp4` is that picture speaking the
  voiceover (HeyGen Avatar 6, through ElevenLabs).
- Voice: ElevenLabs, Eleven v4, voice "Fiona" (`RXtWW6etvimS8QJ5nhVk`), with its longest
  pauses shortened and 1.8 seconds of silence added at the end so that her footage
  covers the ending.
- Music: the Daisy series theme. The flags and sound effects are made in code.

## Rebuild

From the repository root, after `npm ci` in `celestial-atlas`:

```bash
node docs/social/tiktok/tools/video-daisy-venus-flags.mjs
```
