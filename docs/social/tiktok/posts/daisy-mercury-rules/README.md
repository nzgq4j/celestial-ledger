# TikTok video: Mercury Retrograde, The Rules According to Daisy

`video.mp4`: 48 seconds, 1080 × 1920, 30 fps, H.264 with AAC audio. The fourth of
Daisy's evergreen videos: no date is shown or spoken. `cover.png` is the cover image.
Six rules on six gold-framed cards, with a rewind on every cut.

| Rule  | Daisy says                                                    | On the card                             |
| ----- | ------------------------------------------------------------- | --------------------------------------- |
| One   | Back up your phone. Now. I'll wait.                           | 1%, 2%, 3%, 6 hours left                |
| Two   | Reread the text. Then check who it's going to.                | "my boss is a NIGHTMARE", to: Boss      |
| Three | Leave early. The train already knows.                         | Departures: DELAYED, CANCELED, LOST, NO |
| Four  | Read the contract. Especially the tiny part.                  | Also, we get the couch.                 |
| Five  | Your ex will text. That's not fate. That's Tuesday.           | "hey stranger", 1:47                    |
| Six   | You can't blame Mercury for everything. Some of that was you. | A lineup: Mercury, and you              |

## Facts and graphics

All from the app's engine (`mercury.json`, made by `sky-mercury.ts`):

- "About three times a year": 3 or 4 in every year from 2017 to 2036.
- "About three weeks": the shortest of those lasts 19.8 days and the longest 24.2.
- The year ring lights the three retrogrades of 2027: February 9 to March 3, June 10 to
  July 4, and October 7 to 28.
- The loop is Mercury's path against the zodiac around the first of them, east on the
  left as seen from the Northern Hemisphere, with its height stretched to fit. The rose
  part is the retrograde.
- The closing wheel is the example chart from "Your Big Three" (`sky.json`), with its
  Mercury lit.

## Caption

```text
Mercury retrograde happens about three times a year. You act surprised every time. 🖤☿️

These are the rules:

1️⃣ Back up your phone. Now. I'll wait.
2️⃣ Reread the text. Then check who it's going to.
3️⃣ Leave early. The train already knows.
4️⃣ Read the contract. Especially the tiny part.
5️⃣ Your ex will text. That's not fate. That's Tuesday.
6️⃣ You can't blame Mercury for everything. Some of that was you.

It lasts about three weeks. You'll live. 💅

Which rule did you break last time? Tell Daisy 👇

Save this for the next one 📌 and send it to the friend who blames Mercury for everything.

See where Mercury is ✨ celestialatlas.app

#mercuryretrograde #astrology #zodiacsigns #astrologyhumor #celestialatlas
```

## Sources

- Daisy: `../daisy-jan-3/art/daisy.jpg`. `daisy.mp4` is that picture speaking the
  voiceover (HeyGen Avatar 6, through ElevenLabs).
- Voice: ElevenLabs, Eleven v4, voice "Fiona" (`RXtWW6etvimS8QJ5nhVk`), with its longest
  pauses shortened and 1.8 seconds of silence added at the end so that her footage
  covers the ending.
- Music: the Daisy series theme. The cards and sound effects are made in code.

## Rebuild

From the repository root, after `npm ci` in `celestial-atlas`:

```bash
npx -y tsx docs/social/tiktok/tools/sky-mercury.ts 2027 > docs/social/tiktok/posts/daisy-mercury-rules/mercury.json
node docs/social/tiktok/tools/video-daisy-mercury-rules.mjs
```
