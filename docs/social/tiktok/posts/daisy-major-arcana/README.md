# TikTok video: The Major Arcana, Explained by Daisy

`video.mp4`: 63 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. An evergreen
explainer: what the 22 cards are, the three acts they fall into, and one plain meaning
for each. `cover.png` is the cover image. Daisy is in her color look.

| Part  | Cards    | Daisy says                                                                                          |
| ----- | -------- | --------------------------------------------------------------------------------------------------- |
| Hook  |          | 78 cards in a tarot deck. 22 of them run the place.                                                 |
| What  | 56 + 22  | The other cards are everyday life. These are the big chapters.                                      |
| Zero  | 0        | The Fool. That's you. Leap.                                                                         |
| Act 1 | 1 to 7   | You meet the world. Start, listen, grow, build, learn, choose, go.                                  |
| Act 2 | 8 to 14  | You meet yourself. Gently; alone, on purpose; it turns; own it; hang on; plot twist; breathe.       |
| Act 3 | 15 to 21 | You meet the truth. That chain is loose; it had to go; hope; look again; yes; wake up; you made it. |
| Loop  |          | And then, back to zero.                                                                             |
| Use   |          | One of these in your reading? Listen. Three? Sit down.                                              |

The meanings are short forms of the app's own upright meanings (`tarotData.ts`). Card 13
stays face down and is called "Thirteen", and card 12 is called "Twelve": both names could
get a TikTok post held back. Card 12 turns over on "Hang on", so the figure stands upright.

## Caption

```text
78 cards in a tarot deck. 22 of them run the place. 🃏

This is the Major Arcana, according to Daisy.

The other 56 cards are everyday life. These are the big chapters, and they tell one story in three acts:

🌍 Act One: you meet the world
Magician, start. High Priestess, listen. Empress, grow. Emperor, build. Hierophant, learn. Lovers, choose. Chariot, go.

🪞 Act Two: you meet yourself
Strength, gently. Hermit, alone, on purpose. The Wheel turns. Justice, own it. Twelve, hang on. Thirteen, plot twist. Temperance, breathe.

⚡ Act Three: you meet the truth
Devil, that chain is loose. Tower, it had to go. Star, hope. Moon, look again. Sun, yes. Judgement, wake up. World, you made it.

And then, back to zero. 🎒

One of these in your reading? Listen. Three? Sit down.

Save this for your next reading 📌 and tell me: which card keeps finding you? 👇

Draw yours ✨ celestialatlas.app

#tarot #majorarcana #learntarot #tarotreading #celestialatlas
```

## Sources

- Cards: the app's free Traditional deck (`cards/`; `minor.webp` is one sheet of the 56
  Minor cards).
- Daisy: `../../daisy-studies/03-ponytail-pearls-color.jpg`. `daisy.mp4` is that picture
  speaking the voiceover (HeyGen Avatar 6, through ElevenLabs).
- Voice: ElevenLabs, Eleven v4, voice "Fiona" (`RXtWW6etvimS8QJ5nhVk`), sped up 8% with
  pitch kept, its longest pauses shortened and 1.8 seconds of silence added at the end.
- Music: the Daisy series theme, with five bars repeated on the beat to reach 63 seconds.
  The sound effects are made in code.

## Rebuild

From the repository root, after `npm ci` in `celestial-atlas`:

```bash
node docs/social/tiktok/tools/video-daisy-major-arcana.mjs
```

The render is about 46 MB. The published `video.mp4` is that render compressed to 28 MB with a
two-pass encode (H.264, 3,400 kbit/s, audio copied), to stay under 30 MB.
