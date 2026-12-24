# Personal Year campaign: rolling over to a new year

How to run the campaign for 2028 (or any later year) and keep the 2027 pages
online. Checked against the code on 2026-12-24. Where a step needs a code
change, this guide says so.

## What follows the year without any change

These read the year from the campaign configuration, so they need no edits:

- **Calculation.** Personal Year, Month and Day come from
  `celestial-atlas/src/engine/cycles.ts`. The Universal Year is calculated
  from the year (`universalYear`), never typed in: 2028 gives 2 + 0 + 2 + 8 =
  12 → 3, and 2029 gives 13 → 4.
- **Share cards.** `/api/og/personal-year?year=YYYY&n=N&format=F` draws any
  year listed in `CAMPAIGNS`. The images are generated on request, so there
  are no files to regenerate. Responses are cached for up to a day
  (`CARD_CACHE` in `lib/og-card.ts`).
- **Calculator.** The calculator page offers the current year with the year
  before and after it. The result's share panel offers cards for every year in
  `CAMPAIGNS`.
- **App card and reflection.** The card on Today and Numbers uses the current
  campaign and its promotion dates. Its calendar link opens January of the
  campaign year. The reflection questions take the year as a value (`{year}`)
  in all four languages, so their text needs no change.
- **Pages generated from the engine:** the twelve Personal Months on each
  number page, the month table on the monthly guide, and the nine-year
  navigation.
- **Measurement.** The counter accepts any tag of the form
  `personal_year_YYYY`, and the Play referrer uses the campaign's tag.

## How the build handles several years

The build writes the pages of **every** campaign in `CAMPAIGNS`
(`allPersonalYearPages` in `celestial-atlas/personal-year-pages.ts`, called
from `prerender.ts`):

- each year's landing page, nine number pages, monthly guide and reflection
  page;
- the hub (`/numerology`) and the calculator once, from the current campaign
  (the first in the list), with its text and published state.

Links are checked against the pages of all years, so a published 2027 page
links only to pages that are published. The build stops if two campaigns share
a year or two pages would be written to the same file. The sitemap list
(`campaign-pages.json`) holds the published pages of every year. Tests:
`celestial-atlas/tests/personalYearPages.test.ts`, "Every year's pages".

## Steps for a new year (2028 as the example)

### 1. Write the content (about three months ahead)

1. Create `editorial/campaigns/personal-year-2028/` with the same files as the
   2027 folder:
   - `numerology.md` (the hub) and `landing.md`;
   - `personal-year-1.md` to `personal-year-9.md`;
   - `monthly-guide.md` and `reflection.md`;
   - `WRITING-BRIEF.md` and `review.md`.

   The build reads the hub text from the **current** year's folder, so the
   2028 folder needs its own `numerology.md`.

2. Update the writing brief for 2028: the Universal Year (3), the per-number
   month data (generate it with `personalMonth` from `cycles.ts`; do not type
   it by hand), and any owner decisions made since 2027.
3. Write the pages to the brief and the methodology article writing guide.
   Keep the placeholders (`{{calculator}}`, `{{months}}`, `{{cycle}}`,
   `{{month-table}}`, `{{worksheet}}`, `{{years}}`): the build fills them in.
4. Record each page in `review.md`, and get the owner's approval of each one.

### 2. Add the campaign to the configuration

In `celestial-atlas/src/campaigns/personalYear.ts`, add a `CAMPAIGN_2028`:

```ts
export const CAMPAIGN_2028: PersonalYearCampaign = {
  year: 2028,
  universalYear: universalYear(2028),
  campaignTag: "personal_year_2028",
  published: {
    hub: CAMPAIGN_2027.published.hub, // carry over: see below
    calculator: CAMPAIGN_2027.published.calculator, // carry over: see below
    landing: false,
    numbers: { ...none },
    monthly: false,
    reflection: false,
  },
  promotion: { start: "2027-12-26", end: "2028-03-31", featured: true },
  previous: 2027,
  next: 2029,
  numberPages: false,
  playListing: null, // or a new Play custom listing, e.g. "personal-year-2028"
};
```

- **Hub and calculator flags.** The hub (`/numerology`) and the calculator
  (`/personal-year-calculator`) take their published state from the current
  campaign. Carry the 2027 dates over, or those pages turn back into drafts
  when 2028 becomes current.
- **`playListing`.** The Google Play custom store listing parameter. Campaign
  Play links add it during the promotion dates only. Leave it `null` unless a
  2028 custom listing has been created in Play Console.
- **`previous` and `next`** are recorded for reference; no code reads them
  today.
- Add a test for the new campaign, like the 2027 tests in
  `src/campaigns/personalYear.test.ts` (Universal Year, tag, card paths).

### 3. Switch the featured year

The current campaign is the **first** entry in `CAMPAIGNS`:

```ts
export const CAMPAIGNS = [CAMPAIGN_2028, CAMPAIGN_2027];
```

Making 2028 first switches all of these at once:

- the footer link;
- the home page block;
- the app card;
- the calculator's default year;
- the hub's text.

The 2027 pages are still built, at the same addresses (see above).

### 4. Keep the 2027 pages online

- Leave `CAMPAIGN_2027` in `CAMPAIGNS` and its `published` dates as they are.
  Its pages keep their addresses, canonical links and sitemap entries.
- Its promotion has already ended (March 31, 2027), so it no longer drives the
  home block or the app card.
- Do not delete `editorial/campaigns/personal-year-2027/`: the build reads the
  2027 pages from it.
- Optional, with owner approval: a short note on the 2027 pages pointing to 2028.

### 5. Publish, page by page

Set each page's publication date in `published` as the owner approves it.
Set `numberPages: true` once the nine number pages are published, so share
links go to them. A draft stays `noindex`, out of the sitemap and unlinked.

### 6. Update the promotion dates

`promotion.start` and `promotion.end` (inclusive, in the member's local time)
control:

- when the app shows the card;
- when the home page shows the block (as of the build date, so deploy on or
  after the start date).

Set `featured: false` to turn the promotion off without changing the dates.

### 7. Marketing package

- Copy `docs/campaigns/personal-year/2027/` to `.../2028/` and rewrite it.
- Update the capture script's fixed date and the sample profile's expected
  numbers (`tools/capture.mjs`), and the screenshot headlines
  (`tools/compose.mjs`).
- Update the year in the copy checker's tag check (`tools/check-copy.mjs`).
- In Play Console, update or replace the custom store listing and its dates.

### 8. Measurement

Read the new tag's counts with the queries in `2027/measurement.md`, using
`personal_year_2028`. The 2027 rows stay in the table, under their own tag.

### 9. Checks before deploying

- Run the full check suite (format, typecheck, lint, tests, build, licenses,
  audit, ephemeris gate).
- Run the copy checker and a browser pass of the new pages.
- Confirm that a 2027 page and a 2028 page both load after the build.
