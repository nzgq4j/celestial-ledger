# Ask the Atlas

A globe beside Tarot (`/m/ask`). The person thinks of a question and taps the globe, or shakes the
phone; one of 20 answers rises through dark purple liquid. It is free, has no limit and opens without
an account.

## Rules for the answers

- Twenty in each language, in the same order, in `src/i18n/strings*.ts` under `ask.answers`. Shared
  links name an answer by its number, so keep the order; add no flat yes or no.
- No numbers on the globe and no wording or look taken from a toy.
- Nothing is typed, saved or sent. Shared cards and links hold only the answer and the language.

## Code (in `celestial-atlas/`)

- `src/screens/AskAtlas.tsx`: the screen. `src/ask/`: `globe.ts` and `shaders.ts` (live WebGL drawing),
  `motion.ts` (the die), `lettering.ts` (sets the words in the triangle), `bag.ts` (every answer once
  before any repeats), `sound.ts` (sounds made from tones and noise), `shake.ts`.
- The Android app shakes by the browser's motion readings. An iPhone asks first: **Turn on shake**.
- Without WebGL the words simply appear; with reduced motion the answer appears without the swirl.
- Sharing: `src/ui/askCard.ts` on the device; `/ask?a=<1 to 20>&lang=` and `/api/og/ask` on the server
  (`lib/ask-card.ts`). The blank globe in `share-art/ask/` is made by `scripts/ask-globe/build.mjs`.
- `/ask` links open in the Android app only after a store release that holds the new manifest line;
  until then they open the web page.
