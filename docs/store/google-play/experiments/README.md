# Store listing experiments

Variants for Google Play store listing experiments (A/B tests). The Play
Developer API has no endpoint for experiments (checked against its published
discovery document on 2026-12-16; only `edits.listings` exists), so each
experiment is set up by hand in Play Console › Grow users › Store listing
experiments. The images here are ready to upload.

**Rules for a clean result**

- Test **one thing per experiment** (screenshots, or the short description,
  or the feature graphic), so the winner says what made the difference.
- The control is the current listing (`../screenshots/`,
  `../graphics/feature-graphic-1024x500.png`, `../listing.json`).
- Run one experiment at a time on the default listing (English, `en-US`).
- Let it run until Play reports a result, and use the audience split Play
  suggests.
- Target metric: retained first-time installers.
- When a variant wins, copy its files into `../screenshots/` or `../graphics/`
  (or its text into `../listing.json`) and merge; the Play store listing
  workflow then publishes it. Applying the winner in Play Console instead
  would be overwritten by the next publish.

## Experiment 1: screenshots

Same 8 app screens. Control: layout A, current order and captions.

| Variant                            | What changes                                                                                                      |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `screenshots-v1-tarot-first/`      | Order only: Tarot first (the most visual screen), then Today, Horoscope, Chart, Report, Numbers, Badges, Journal. |
| `screenshots-v2-large-phone/`      | Layout only: a larger phone that runs off the bottom edge, so the app is easier to read.                          |
| `screenshots-v3-benefit-captions/` | Captions only: shorter captions that lead with what you do or get (below).                                        |

Captions in `v3` (in order): Start each day with a moment of reflection · Your
sign, every day and every week · Your birth chart, to the degree · The numbers
in your name and birth date · Ask a question. Draw the cards. · Your whole
atlas in one reading · Keep what speaks to you · Small marks of time with the
sky.

## Experiment 2: short description (en-US)

Up to 80 characters. Control is first.

| Variant         | Text                                                                          | Length |
| --------------- | ----------------------------------------------------------------------------- | ------ |
| Control         | Astrology, numerology and tarot for daily reflection, from your birth chart.  | 76     |
| B: plain list   | Your birth chart, daily horoscope, numerology and tarot in one calm app.      | 72     |
| C: free card    | Daily horoscope, a free tarot card and numerology, all from your birth chart. | 77     |
| D: daily ritual | Reflect each day with your birth chart, your numbers and a card of the day.   | 75     |

All four keep to `AGENTS.md`: no predictions, health claims or promised
outcomes.

## Experiment 3: feature graphic

| Variant                              | What changes                                                                  |
| ------------------------------------ | ----------------------------------------------------------------------------- |
| `feature-graphic-v1-background-art/` | The owner's background art in place of the chart wheel; same text and layout. |

## Setting up an experiment in Play Console

1. Grow users › Store listing experiments › Create experiment.
2. Store listing: Main store listing. Experiment type: Default graphics (for
   screenshots or the feature graphic) or Localized (for the short
   description, language English).
3. Target metric: Retained first-time installers. Variants: add each variant
   from the table, uploading its files or pasting its text. Audience: the
   split Play suggests.
4. Start the experiment, and tell Claude the experiment name so the result
   can be recorded in this file.

## Regenerating

```bash
cd celestial-atlas
npm run build && npx vite preview --port 4173 &
node ../docs/store/google-play/tools/capture.mjs /tmp/store-raw
node ../docs/store/google-play/tools/experiments.mjs /tmp/store-raw ../docs/store/google-play/experiments
```

Variants, captions and order are defined in `VARIANTS` in
`tools/experiments.mjs`.
