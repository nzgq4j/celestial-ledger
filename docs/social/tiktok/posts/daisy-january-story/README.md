# TikTok story: Daisy welcomes January 2027

`video.mp4`: 16 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. One moving shot: it opens on
Daisy in three-quarter view and the camera moves slowly round to her front, with her eyes on the
viewer. `cover.png` is the cover image. She wears look 6: white blouse, dark green jacket, granite wall.

| Time | On screen                                       | Daisy says                                                                                  |
| ---- | ----------------------------------------------- | ------------------------------------------------------------------------------------------- |
| 0:00 | January 2027. Hi, I'm Daisy                     | Hi, I'm Daisy! Welcome to January, and welcome to Celestial Atlas.                          |
| 0:05 | Your chart. Your numbers. Your daily card.      | Your birth chart, your numbers and a tarot card every day, all in one place.                |
| 0:09 | On the web: celestialatlas.app                  | Find us on the web at celestialatlas dot app,                                               |
| 0:11 | Get the app on Google Play                      | or get the app on the Google Play store.                                                    |
| 0:13 | celestialatlas.app, on the web and Google Play  | Come see what your stars are saying!                                                        |

## Caption

```text
Hi, I'm Daisy! 👋 Welcome to January, and welcome to Celestial Atlas ✨

Your birth chart, your numbers and a tarot card every day, all in one place.

🌐 On the web: celestialatlas.app
📱 On Android: search Celestial Atlas on Google Play

Come see what your stars are saying 💫

#31CardsWithDaisy #tarot #astrology #numerology #celestialatlas
```

Turn on TikTok's AI-generated content label and content disclosure.

## Sources

- Picture: `start-frame.jpg` (also `../../daisy-studies/06-ponytail-green-jacket.jpg`).
- Shot: Gemini Omni Flash 1.2 through ElevenLabs, 15 seconds from that picture. `footage.mp4` is the
  shot with its first six seconds slowed, so the camera turn takes longer.
- Lips: `lips.mp4`, `footage.mp4` matched to `voice.mp3` by Eleven Lipsync (24 fps). `daisy.mp4` is that
  clip brought back to 30 fps.
- Voice: ElevenLabs, Eleven v4, voice "Fiona" (`RXtWW6etvimS8QJ5nhVk`), pauses shortened, 5% faster.
- Music: the Daisy series theme.

## Rebuild

From the repository root, after `npm ci` in `celestial-atlas`:

```bash
python docs/social/tiktok/tools/smooth-lip-match.py docs/social/tiktok/posts/daisy-january-story/lips.mp4 docs/social/tiktok/posts/daisy-january-story/daisy.mp4 --seam 454 --seam 221
node docs/social/tiktok/tools/video-daisy-january-story.mjs
```
