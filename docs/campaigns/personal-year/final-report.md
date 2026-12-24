# 2027 Personal Year campaign: final report

Stages 0 to 5, built 2026-12-23 and 2026-12-24. The detailed record of each
stage is in `plan.md` (sections 6 to 10) and in the session record.

## Where things stand

- **Live, working:**
  - the calculator, the share cards, the app card with its reflection and
    Energy Calendar link (December 26 to March 31);
  - the aggregate counter.
- **Built, waiting for approval:** every campaign web page is a draft, built
  with `noindex`, a draft notice, no sitemap entry and no links from other
  pages. Each page is published by setting its date in the configuration
  (`celestial-atlas/src/campaigns/personalYear.ts`).
- **Drafts only:** the marketing package (store listing, social, video,
  email, Reading Room article). Nothing has been posted, sent or bought.

## What was built, and what it reuses

| Part                 | Built                                                                                               | Reuses                                                                                                    |
| -------------------- | --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Calculation          | One module for reduction and the Personal Year, Month and Day (`src/engine/cycles.ts`)              | The app's existing formula, now shared by Numbers, Today, the Energy Calendar, the report and the website |
| Personal Year text   | Rewritten line per number in four languages                                                         | The app's existing text slots (Today, Numbers, Energy Calendar, report, numbers cards)                    |
| Configuration        | `src/campaigns/personalYear.ts`: year, tag, publication dates, promotion dates                      | Read by the static pages, the share cards and the app                                                     |
| Share cards          | `/api/og/personal-year`: nine motifs, five sizes                                                    | The site's server-rendered card system (`next/og`, `lib/og-card.ts` cache settings)                       |
| Calculator           | `/personal-year-calculator` and the landing page's calculator; month and day only, kept in the page | Web Share API, then the Android app's existing ShareCard plugin, then text                                |
| Web pages            | Hub, landing, nine number pages, monthly guide, reflection worksheet                                | The static page builder (`prerender.ts`), the sitemap, the site's security headers and page template      |
| App card             | Personal Year card on Today and Numbers › Cycles                                                    | The existing journal (`Reflection` entries) and intention reflection link; no database change             |
| Energy Calendar link | The card's link and `/m/today?energy=YYYY-MM`                                                       | The existing calendar and its Atlas+ rules (month view for Atlas+, day view otherwise)                    |
| Measurement          | `POST /api/campaign/count` and the `campaign_event_counts` table (applied 2026-12-24)               | No analytics SDK, pixel or tracker; no personal data                                                      |
| Marketing package    | `2027/`: listing, social, video, email, article, measurement guide, tools                           | The store screenshot frame and fonts, the Reading Room package format                                     |

No entitlement, price, product or plan was changed.

## Files

**Code and configuration**

- Calculation: `celestial-atlas/src/engine/cycles.ts`, `cycleText.ts`, and
  edits to `atlas.ts`, `energy.ts`, `easternText.ts`.
- Campaign modules (`celestial-atlas/src/campaigns/`): `personalYear.ts`,
  `personalYearContent.ts`, `calculator.ts`, `measure.ts`, `promotion.ts`,
  `reflection.ts`, each with its tests.
- App screens and card:
  - `src/ui/PersonalYearCard.tsx` and `.module.css`;
  - `src/screens/` `Today.tsx`, `DesktopToday.tsx`, `Numbers.tsx` and
    `Energy.tsx`;
  - `src/state/store.tsx` and `src/platform/storage.ts`.
- Strings: `src/i18n/strings*.ts` and `src/i18n/content/{es,fr,de}.ts`.
- Pages: `celestial-atlas/personal-year-pages.ts`, `prerender.ts`,
  `vite.config.ts`.
- Server:
  - `app/api/og/personal-year/route.tsx` and `lib/personal-year-card.ts`;
  - `app/api/campaign/count/route.ts`;
  - `app/sitemap.ts`, `next.config.ts`, `scripts/copy-app.mjs`,
    `lib/supabase/database.types.ts`.
- Database: `supabase/migrations/20261224035210_campaign_event_counts.sql`.
- Tests:
  - `__tests__/personal-year-card.test.ts` and
    `__tests__/campaign-event-counts.test.ts`;
  - `celestial-atlas/tests/personalYearPages.test.ts` and `parity.test.ts`;
  - `src/engine/cycles.test.ts` and the campaign module tests.

**Content:** `editorial/campaigns/personal-year-2027/` (fourteen page texts,
the writing brief, the review record).

**Documentation:** `docs/campaigns/personal-year/plan.md`, `rollover.md`,
this report, the `2027/` marketing package, and the session record.

## Addresses and their search purpose

All are built today as drafts (`noindex`, not in the sitemap).

| Address                                    | Search purpose                                                                      |
| ------------------------------------------ | ----------------------------------------------------------------------------------- |
| `/numerology`                              | Hub for numerology on the site; gives the breadcrumb Home › Numerology a real page  |
| `/numerology/2027`                         | "2027 personal year", "numerology 2027", "what is my personal year in 2027"         |
| `/numerology/2027/personal-year-1` to `-9` | "personal year 7 2027", "personal year 7 meaning", one page per number              |
| `/numerology/2027/monthly-guide`           | Personal Months in 2027: what they are, how to calculate one, all twelve per number |
| `/numerology/2027/reflection`              | Annual reflection prompts and a printable worksheet                                 |
| `/personal-year-calculator`                | "personal year calculator": the tool first, with the year before and after          |
| `/numerology/personal-year`                | Planned redirect to Reading Room CA-024 once that article exists (not built)        |

The app address `/m/today?energy=2027-01` opens the Energy Calendar at January
2027; it is not a search page.

## Check results (2026-12-24)

**Check suite** (on this branch; the only code change is the stylesheet fix
below):

- Root:
  - format: pass;
  - typecheck: pass;
  - lint: pass, 0 warnings;
  - tests: 30 files, 266 tests pass;
  - build: pass;
  - licenses: pass;
  - `npm audit --omit=dev`: 0 vulnerabilities;
  - server ephemeris gate: pass.
- App:
  - typecheck: pass;
  - tests: 51 files, 426 tests pass;
  - lint: 34 warnings, the existing baseline, and no errors.
- Copy checker (`2027/tools/check-copy.mjs`): pass.
- Safety evaluations: the repository has no separate safety-evaluation suite
  and no tests of the recovery-language rules. The campaign touches no
  recovery theme. The language checks that do exist are part of the unit
  tests above:
  - the campaign card tests reject dashes, "you will", "destin" and
    "guarantee" in every number's card text;
  - the Personal Year text test rejects em and en dashes in all four
    languages;
  - the translation and Support tests reject banned words and dashes.

**Browser pass** (Chromium):

- Pages: home, hub, landing, Personal Year 7, monthly guide, reflection and
  calculator.
- Widths: 320, 360, 390, 412, 768, 1024, 1440 and 1920 pixels, on the live
  site. The counter request was blocked, so the pass added nothing to the
  counts.
- Result: every page returned 200, with no console errors and no axe
  violations (WCAG 2.1 A and AA) at any width.
- **Defect found and fixed:** at 320 pixels, after a result, the calculator
  and the landing page scrolled sideways by 7 pixels. Two causes:
  - the Google Play button's label could not wrap;
  - the long words in the nine-year cycle ("Responsibility" is 88 pixels)
    did not fit three columns.

  The fix is scoped to the campaign pages
  (`celestial-atlas/personal-year-pages.ts`):
  - buttons may wrap;
  - below 375 pixels the cycle stacks into rows;
  - from 375 to 429 pixels its titles are 11 pixels.

  The fix was verified on a local build:
  - widths 320, 360, 374, 375, 390, 412, 429, 430, 768, 1024, 1440 and 1920;
  - all nine Personal Years, on both pages: 216 cases;
  - result: no sideways scroll, no clipped card, no word split across
    lines.

**Lighthouse** (lab results, Lighthouse 12.8.2, run on the live site; there
is no field data):

| Page                               | Device  | Performance | Accessibility | Best practices | SEO | LCP   | CLS |
| ---------------------------------- | ------- | ----------: | ------------: | -------------: | --: | ----- | --- |
| `/numerology/2027`                 | Mobile  |         100 |           100 |            100 |  69 | 1.1 s | 0   |
| `/numerology/2027`                 | Desktop |         100 |           100 |            100 |  69 | 0.3 s | 0   |
| `/numerology/2027/personal-year-7` | Mobile  |         100 |           100 |            100 |  69 | 1.2 s | 0   |
| `/numerology/2027/personal-year-7` | Desktop |         100 |           100 |            100 |  69 | 0.3 s | 0   |

SEO is 69 because the pages are drafts with `noindex` (the "page is blocked
from indexing" audit). Every other SEO audit passes. Run it again after
publication.

## Where the assets are

| Asset                                  | Location                                                             |
| -------------------------------------- | -------------------------------------------------------------------- |
| Share cards (nine numbers, five sizes) | Generated on request: `/api/og/personal-year?year=2027&n=N&format=F` |
| General link preview                   | `/api/og/personal-year?year=2027&format=landscape`                   |
| Store screenshots and feature graphic  | `docs/campaigns/personal-year/2027/store-listing/`                   |
| Screenshot tools                       | `docs/campaigns/personal-year/2027/tools/`                           |
| Page texts                             | `editorial/campaigns/personal-year-2027/`                            |
| Marketing copy                         | `docs/campaigns/personal-year/2027/`                                 |

## What still needs the owner or an external account

1. **Publish the pages.** Approve each page and set its date in the
   configuration. Set `numberPages: true` when the nine number pages are
   published, so share links go to them. Publishing is a deploy.
2. **Search Console.** After publication, submit the sitemap and request
   indexing for the landing page. This needs the owner's Search Console
   account.
3. **Translations.** The Spanish, French and German store listing text needs
   native review. The campaign web pages exist in English only; translated
   pages are not built.
4. **Google Play custom store listing.** Create it in Play Console from
   `2027/store-listing.md` and set its dates. Confirm that the Play referrer
   (`utm_campaign=personal_year_2027`) appears in Play Console's reports.
5. **Android release.** None needed: the Android app loads the website
   (`capacitor.config.ts` points to `https://www.celestialatlas.app/m/today`),
   so a website deploy reaches it. Not verified on a device: the card and
   reflection inside the Android app, sharing through its ShareCard plugin,
   and the calculator's prefill there.
6. **Marketing.** Approve each post, script and email. Email needs a consented
   list, an unsubscribe link and a sender. Test the `?energy=` app link for a
   first-time visitor before using it.
7. **Reading Room article.** Approve the text, assign an id and move it to
   `editorial/articles/`.
8. **Build every year's pages.** Before 2028 is made the current campaign, the
   build must write the pages of every campaign, not only the current one
   (see `rollover.md`). This needs a small code change with the owner's
   approval.
9. **Test counts.** The 2026-12-24 counter rows hold two test requests (one
   `calculator_result`, one `play_click`). Removing them is a production data
   change and needs approval.
10. **Redirect.** `/numerology/personal-year` waits for Reading Room CA-024.
