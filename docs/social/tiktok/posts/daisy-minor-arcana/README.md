# TikTok video: The Minor Arcana, Explained by Daisy

`video.mp4`: 41 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. The evergreen sequel to
the Major Arcana video: how to read any of the other 56 cards from its suit and its number or
face, without memorizing them. `cover.png` is the cover image. The first video with Daisy's
bob and pearl earrings in color.

| Part    | Daisy says                                                                                                                      |
| ------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Hook    | Fifty-six tarot cards. You don't need to memorize one.                                                                          |
| Suits   | Cups: feelings. All of them. Wands: passion projects. Plural. Swords: thoughts. At three a.m. Pentacles: money. And the dishes. |
| Numbers | They say how far along. Ace: it begins. Five: it wobbles. Ten: it's complete.                                                   |
| Faces   | They say who. Page learns. Knight charges. Queen knows. King decides.                                                           |
| Combine | Knight of Cups? Charging into feelings. Duck. Queen of Swords? Knows what you're thinking.                                      |

The meanings are short forms of the app's own upright meanings (`tarotData.ts`): each suit's
subject, and what each number and face says about it.

## Caption

```text
56 tarot cards. You don't need to memorize one. 🃏

This is the Minor Arcana, according to Daisy. Learn the pieces, then put them together:

🏆 Cups: feelings. All of them.
🔥 Wands: passion projects. Plural.
⚔️ Swords: thoughts. At 3 a.m.
🪙 Pentacles: money. And the dishes.

🔢 The number says how far along
Ace, it begins. Five, it wobbles. Ten, it's complete.

👑 The face says who
Page learns. Knight charges. Queen knows. King decides.

Now combine them. Knight of Cups? Charging into feelings. Duck. 💘
Queen of Swords? Knows what you're thinking. 👀

Your turn: what would you call the King of Pentacles? 👇

Save this for your next reading 📌

Draw yours ✨ celestialatlas.app

#tarot #minorarcana #learntarot #tarotreading #celestialatlas
```

## Sources

- Cards: the app's free Traditional deck (`cards/`; `minor.webp` is one sheet of the 56
  Minor cards).
- Daisy: `../../daisy-studies/05-bob-pearls-color.jpg`. `daisy.mp4` is that picture speaking
  the voiceover (HeyGen Avatar 6, through ElevenLabs).
- Voice: ElevenLabs, Eleven v4, voice "Fiona" (`RXtWW6etvimS8QJ5nhVk`), sped up 6% with pitch
  kept, its longest pauses shortened and 1.8 seconds of silence added at the end.
- Music: the Daisy series theme. The sound effects are made in code.

## Rebuild

From the repository root, after `npm ci` in `celestial-atlas`:

```bash
node docs/social/tiktok/tools/video-daisy-minor-arcana.mjs
```
