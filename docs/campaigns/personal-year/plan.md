# Discover Your 2027 Personal Year: plan

Status: Stage 0 approved by the owner on 2026-12-23, with all six recommended
decisions (section 4). Stage 1 is live (section 6). Stage 2 is built as drafts (section 7). This plan confirms the
repository facts the staged brief relies on, the page addresses and the
decisions that govern the later stages.

## 1. Repository facts, confirmed

| Fact in the brief                                                                                               | Result                                                                                                                                                                              | Where                                                                              |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| App is Ionic/React/Vite under `/m`; public pages are static HTML from `prerender.ts` or Next routes             | Confirmed. Public pages load no app code; `next.config.ts` rewrites each address to its HTML file                                                                                   | `next.config.ts`, `celestial-atlas/prerender.ts`, `celestial-atlas/vite.config.ts` |
| Android is a Capacitor shell loading `https://www.celestialatlas.app/m/today`; package `com.celestialatlas.app` | Confirmed                                                                                                                                                                           | `celestial-atlas/capacitor.config.ts`                                              |
| Personal Year, Month and Day come from `cycles()` using `reduce(..., false)`                                    | Confirmed. Personal Year = `reduce(reduce(month) + reduce(day) + reduce(year))`, no master numbers, calendar-year cycle. `atlas.ts` computes the same values for the Numbers screen | `src/engine/energy.ts:20`, `src/engine/atlas.ts:491`, `:505`                       |
| 2027 Universal Year                                                                                             | 2 under this engine (2+0+2+7 = 11, reduced to 2)                                                                                                                                    | `reduce(2027, false)`                                                              |
| Master numbers                                                                                                  | Kept only for Life Path and name numbers                                                                                                                                            | `src/engine/atlas.ts:491-512`; `docs/editorial/methodology-facts.md`               |
| Entitlements                                                                                                    | As stated in the brief (19 December limits)                                                                                                                                         | session record, "Free and Atlas+ limits"                                           |
| No analytics                                                                                                    | Confirmed. The Google hosts in the security policy serve reCAPTCHA on the contact form only; no tracking script is loaded                                                           | `next.config.ts`, `lib/recaptcha.ts`, `docs/intentions/README.md`                  |
| Four app languages                                                                                              | Confirmed for the app. Public website pages are English only today                                                                                                                  | `src/i18n/`, `prerender.ts`                                                        |
| Share cards and share links exist                                                                               | Confirmed: `/api/og/{badge,horoscope,numbers,tarot}` render cards on the server; `/numbers` already shares a cycles card                                                            | `app/api/og/`, `app/numbers/route.ts`, `lib/numbers-card.ts`                       |

### Differences from the brief that affect the work

1. **Existing Personal Year text is one sentence per number.** `PERSONAL_YEAR` in
   `src/engine/atlas.ts:554` (and its Spanish, French and German versions) is
   the only Personal Year interpretation in the app. The campaign needs much
   more (themes, challenges, journal questions, intentions), so it needs a new
   content pack. Two of the existing English lines also conflict with the
   writing rules: the line for 1 contains an em dash and says what you start
   "sets the tone for the next nine years"; the line for 8 states "Career and
   money move." as a forecast. See decision 5.
2. **The Energy Calendar has no address.** It sits inside Today
   (`src/screens/Today.tsx:13`) with its Day, Week, Month and Year choice held
   in screen state (`src/screens/Energy.tsx:352`). Opening it "at March 2027"
   from a campaign link needs a small addition: reading a month and scope from
   the link. Planned for Stage 3.
3. **Android App Links cover only `/badge`, `/horoscope`, `/tarot` and
   `/numbers`** (`android/app/src/main/AndroidManifest.xml:38`). Campaign links
   would open in the browser on Android unless a new native release adds
   `/numerology`. Recommendation: no native release; the browser page is the
   intended landing for people without the app, and the Play card is shown
   there.
4. **Public pages carry no app code.** The calculator must work on static
   pages. To avoid a second calculation engine, Stage 1 moves the cycle
   arithmetic into one dependency-free module (`src/engine/cycles.ts`), which
   `energy.ts` and `atlas.ts` then import, and the Vite build compiles that same
   module into the small calculator script for the public pages. Tests assert
   identical results.
5. **The Reading Room already plans overlapping articles:** CA-024 "Personal
   Year and Personal Month Numbers", CA-019 "Master Numbers" and CA-021
   "Time, Cycles, and Change" (`editorial/roadmap.md`). A separate evergreen
   page at `/numerology/personal-year` would compete with CA-024 for the same
   searches. See decision 6.

## 2. Proposed addresses

All are static pages written by `prerender.ts`, served through rewrites in
`next.config.ts`, with no trailing slash, as the site does now.

| Address                                    | Purpose and search intent                                                                                                                    | Indexed            |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| `/numerology`                              | Small hub: the current campaign, the calculator, Reading Room numerology articles. Gives the breadcrumb Home › Numerology › 2027 a real page | Yes                |
| `/numerology/2027`                         | Campaign landing page: "2027 personal year", "numerology 2027", "what is my personal year in 2027". Calculator in the first screen           | When published     |
| `/numerology/2027/personal-year-1` to `-9` | One page per number: "personal year 7 2027", "personal year 7 meaning"                                                                       | Each when approved |
| `/numerology/2027/monthly-guide`           | Personal Months in 2027: what they are, how to calculate one, the twelve months for each Personal Year                                       | When published     |
| `/numerology/2027/reflection`              | The annual reflection prompts and the printable worksheet (no account). Saving happens in the app                                            | When published     |
| `/personal-year-calculator`                | Evergreen tool page: "personal year calculator". Tool first, short text, year choice of the current and next year                            | Yes                |
| `/numerology/personal-year`                | Redirect (308) to Reading Room CA-024 once it is published (decision 6)                                                                      | No (redirect)      |

The twelve educational topics are placed by intent, so no two pages compete:

| Topic                                                                               | Home                                                                                                              |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| What is a Personal Year; the nine-year cycle; Personal Year compared with Life Path | CA-024 (Reading Room), summarised on the landing page                                                             |
| How to calculate your Personal Year for 2027                                        | Landing page method section and the calculator page                                                               |
| The 2027 Universal Year                                                             | Landing page section                                                                                              |
| Personal Year compared with Personal Month; how to calculate a Personal Month       | Monthly guide                                                                                                     |
| When does a Personal Year begin                                                     | Landing page FAQ (Celestial Atlas uses the calendar year, 1 January)                                              |
| Master numbers in annual numerology                                                 | Landing page FAQ, stating that Celestial Atlas reduces annual numbers to 1 to 9; fuller treatment in CA-019 later |
| Using numerology for annual reflection                                              | Reflection page                                                                                                   |
| From 2026 to 2027; preparing for 2028                                               | "Moving from" and "Preparing for" sections on each Personal Year page                                             |

No Personal Year 11 or 22 pages: the engine never produces them.

## 3. Campaign configuration

One module, `src/campaigns/personalYear.ts`, shared by the prerender and the
app:

```ts
{
  year: 2027,
  universalYear: reduce(2027, false), // 2, never typed in
  campaignTag: 'personal_year_2027',
  published: { landing: false, numbers: { 1: false, /* ... */ 9: false }, monthly: false, reflection: false },
  publishedOn: null,          // set on approval
  promotion: { start: '2026-12-26', end: '2027-03-31', featured: true },
  previous: 2026, next: 2028,
  cardTheme: 'midnight-gold',
}
```

Unpublished pages are built with `noindex`, left out of the sitemap and
`robots`, and not linked from the site, so the owner can review them at their
address. Publishing a page is a one-line change to this file.

## 4. Decisions (approved 2026-12-23)

The owner approved the recommended option for each of the six decisions:
1A first-party aggregate counter (Stage 3, with a migration under the
production procedure); 2 app strings in four languages, public pages in English
first; 3 the free result as listed; 4 code-drawn linework cards; 5 rewrite the
Personal Year lines in Stage 1; 6 the evergreen explainer as Reading Room CA-024.

1. **Measurement.**
   - (A, recommended) A first-party aggregate counter: one small API route that
     adds 1 to a row keyed by event name, campaign tag and UTC day. It stores no
     IP address, cookie, account id, birth date or Personal Year number. Needs
     one additive migration, applied under the production procedure. Combined
     with the Google Play referrer (installs) and Stripe and Play reports
     (purchases).
   - (B) No counting: `utm_` tags plus Play and Stripe reports only. Vercel
     request logs have limited retention, which I would check before relying
     on them.
   - (C) Vercel Web Analytics, a hosted service, only with explicit approval.
2. **Languages.**
   - (Recommended) App interface strings for the campaign (Today and Numbers
     banners, buttons) in all four languages from Stage 3, as the translation
     test requires. Public campaign pages in English first, matching the
     Reading Room, where translated pages are not built yet. Translations
     follow as a later stage after the English text is approved.
   - (Alternative) All four languages for the public pages in Stage 2.
3. **Free result and Atlas+.**
   - (Recommended) Free on the campaign, with no account: the Personal Year
     with its full interpretation, the previous and next years, all twelve
     Personal Month numbers with their themes, the share cards and the
     worksheet. The Energy Calendar month and year views stay Atlas+, shown
     with the existing lock. Saving reflections needs a free account; linking
     a reflection to an intention follows the one-intention free limit.
4. **Share card art.**
   - (Recommended) Nine motifs drawn as fine linework in code (SVG inside the
     existing `next/og` renderer), in the current card style: midnight ground,
     gold linework, ivory type. No image files, no generated art, no third-party
     rendering.
5. **The existing nine Personal Year lines in the app.**
   - (Recommended) Rewrite them in Stage 1 in all four languages, in reflective
     language with no em dashes, so the app and the campaign say the same
     thing. They appear on Today, Numbers, the Energy Calendar and shared
     numbers cards.
   - (Alternative) Leave them, and use new text only on the campaign pages.
6. **The evergreen explainer.**
   - (Recommended) Write it as Reading Room article CA-024 under the
     methodology guide (sources, review, Medium), and redirect
     `/numerology/personal-year` to it.
   - (Alternative) A standalone campaign page at `/numerology/personal-year`.

## 5. Stage outline after approval

| Stage | Output                                                                                                                                                                               | Gate                                                      |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| 1     | `cycles.ts` shared module; campaign configuration; calculator; result panel; the rewritten Personal Year lines (if decision 5 is yes); five-size share cards with nine motifs; tests | PR, owner approval                                        |
| 2     | Landing, hub, calculator, monthly guide, reflection and nine Personal Year pages, as `drafted` and `noindex`; SEO, JSON-LD, sitemap rules; review files with `{Unverified}` marks    | PR, then editorial review per page                        |
| 3     | Today and Numbers banners; Energy Calendar month link; reflection saving through the journal; website Play card; measurement (decision 1); app strings in four languages             | PR, owner approval; migration approval if decision 1 is A |
| 4     | Marketing package in `docs/campaigns/personal-year/2027/`                                                                                                                            | PR, owner approval                                        |
| 5     | Full checks, Lighthouse lab run, rollover guide, final report                                                                                                                        | PR                                                        |

### Timing

The year-ahead window is late December and January. Stages 1 and 2 can be
built quickly. Indexing then waits on approval of the page text: each of the
nine pages is a separate piece of writing to review. The landing page and the
calculator page can be approved and published first, with the nine pages
following one by one.

## 6. Stage 1 (built 2026-12-23)

- **One calculation module.** `celestial-atlas/src/engine/cycles.ts` holds
  `reduce` and the Personal Year, Month and Day. `atlas.ts` (Numbers, Today,
  reports) and `energy.ts` (the Energy Calendar) now import it, and a test
  checks every day of 2027 against the earlier formula. The English cycle text
  moved to `src/engine/cycleText.ts` (no imports) so the static pages can use it.
- **Personal Year text rewritten** in English, Spanish, French and German
  (decision 5). It appears on Today, Numbers, the Energy Calendar, the report
  and shared numbers cards. The prototype parity test now allows only this
  sentence to differ.
- **Campaign configuration:** `src/campaigns/personalYear.ts`. Card text:
  `src/campaigns/personalYearContent.ts` (title, three themes and one line per
  number, share texts and image descriptions).
- **Share cards:** `/api/og/personal-year?year=2027&n=1..9&format=square|portrait|story|pinterest|landscape`,
  plus a general card without `n` for pages about no single number. Nine motifs
  drawn as SVG linework in `lib/personal-year-card.ts`. The request holds the
  year, number and format only.
- **Calculator page:** `/personal-year-calculator`, written by
  `celestial-atlas/personal-year-pages.ts`, with `noindex` and no links to it
  until `published.calculator` is set. The calculator script is the `pycalc`
  build entry (`src/campaigns/calculator.ts`), compiled from `cycles.ts`. It
  asks for birth month and day only, keeps them in the page, fills them from a
  birth date the web app saved on the same device (read only), and shows the
  result, the nine-year cycle, twelve Personal Months, the working and sharing
  (Web Share API, then the Android app's ShareCard plugin, then text; PNG
  download; copy link).
- **Share links** open the calculator until the nine Personal Year pages exist
  (`numberPages` in the configuration, set in Stage 2).
- **Not verified:** sharing through the Android app's plugin from this page (it
  needs a device), and prefill inside the Android app, where the profile is in
  Android storage rather than the browser's.

## 7. Stage 2 (built 2026-12-24, drafts)

- **Page texts** are Markdown files in `editorial/campaigns/personal-year-2027/`,
  one per page, written to `WRITING-BRIEF.md` there. `review.md` lists the
  pages, their `{Unverified}` marks and what would resolve each one.
- **Pages:** `/numerology` (hub), `/numerology/2027` (landing),
  `/numerology/2027/personal-year-1` to `-9`, `/numerology/2027/monthly-guide`,
  `/numerology/2027/reflection`, and the Stage 1 calculator, all written by
  `celestial-atlas/personal-year-pages.ts`. Placeholders in the texts become
  the calculator, the twelve months, the nine-year navigation, the month
  table and the print button.
- **Publishing** is per page: `published` in `src/campaigns/personalYear.ts`
  holds each page's publication date, or `false` for a draft. A draft has
  `noindex`, a draft notice and no sitemap entry, and published pages drop
  their links to it. The sitemap reads `public/campaign-pages.json`, which
  the build writes from the same flags. The footer links to the landing page
  once it is published. Set `numberPages: true` when the nine number pages
  are published, so share links point to them.
- **SEO:** unique titles and descriptions, an absolute canonical address
  without query parameters, Open Graph and Twitter tags with the page's
  share card, visible breadcrumbs, and JSON-LD (Organization, WebPage,
  BreadcrumbList, Article on content pages, WebApplication where the
  calculator is, FAQPage where questions are on the page). Dates appear only
  once a page is published.
- **Not in this stage:** the home page block, the app's Numbers and Today
  links and journal saving (Stage 3); the `/numerology/personal-year`
  redirect waits for Reading Room CA-024.

## 8. Stage 3 (built 2026-12-24)

- **Unverified sentences removed** (owner decision, 2026-12-24): every
  `{Unverified}` sentence on the fourteen pages, plus two unmarked sentences
  of the same kind (claims about other numerology conventions). The writing
  brief now asks for no such claims. `review.md` records what was removed.
- **App card** (`src/ui/PersonalYearCard.tsx`) on Today (phone and desktop)
  and on Numbers › Cycles. It shows during the promotion days
  (`promotion` in the configuration, inclusive, in the member's local time)
  for a member with a birth date, on their own chart only (not while viewing
  another saved chart). It gives the campaign year's Personal Year with the
  app's own text, and can be hidden; the hidden year is a device setting
  (`atlas_campaign_hidden`). The link to the number's website page appears
  only once that page is published. Strings in English, Spanish, French and
  German (`campaign` in the string files).
- **Energy Calendar month link:** the card's "Open 2027 in the Energy
  Calendar" and any `/m/today?energy=YYYY-MM` link open the calendar at that
  month: the month view for Atlas+, the day view on the 1st otherwise (week,
  month and year stay Atlas+). The query is removed from the address once
  read.
- **Reflection saving:** the card's "Write my 2027 reflection" opens a sheet
  with one question from each of the reflection page's eight areas and the two
  questions for the member's number (`src/campaigns/reflection.ts`). Answered
  questions are saved as one `Reflection` journal entry, the type the journal
  already accepts, so no database change was needed. A member can connect the
  entry to an active intention (it then uses the existing reflection link).
  Signed out, saving asks the person to sign in and keeps the answers in the
  sheet.
- **Website:** the calculator result now ends with an app panel (Google Play
  link with an install referrer naming the campaign, and a web app link that
  opens the Energy Calendar at January). It is not shown inside the Android
  app. The home page gains a campaign block once the landing page is
  published, during the promotion days as of the build date.
- **Measurement (decision 1A):** `src/campaigns/measure.ts` lists the events;
  `POST /api/campaign/count` accepts `{campaign, event}` only, from the same
  site, and adds 1 to that UTC day's row. Nothing about the person is sent or
  stored. Migration `supabase/migrations/20261224035210_campaign_event_counts.sql`
  (one new table and one function, service role only) was applied to
  production on 2026-12-24 with the owner's approval; counting started then.
  To read the counts: `select day, event, count from
public.campaign_event_counts where campaign = 'personal_year_2027' order by
day, event;` (service role or the SQL editor). A visitor whose birth date is saved
  on the device gets a result on load, which counts as a result shown. The
  counts can be inflated by anyone who scripts requests; they are a guide,
  not an audited figure.
- **Not verified:** the card and the sheet inside the Android app (they need
  a device), and the Play referrer arriving in Play Console reports.

## 9. Stage 4 (drafted 2026-12-24, files only)

The marketing package is in `docs/campaigns/personal-year/2027/` (index:
its `README.md`). Nothing was published, posted, sent, scheduled or bought,
and the main Google Play listing and Play Console settings are unchanged.

- **Google Play custom store listing** (`store-listing.md`): name, short and
  full description in English, Spanish, French and German, a facts table
  tracing each feature to code, six screenshots captured from the real app
  (`store-listing/`, made by `tools/capture.mjs` and `tools/compose.mjs`) and
  a feature graphic concept.
- **Social** (`social.md`): nine posts each for Bluesky, Threads and
  Instagram, nine Pinterest pins and five announcements, each with its tagged
  link, share card image and size, and alt text. **Video**
  (`videos.md`): three vertical scripts using real screens. **Email**
  (`emails.md`): three drafts; sending needs a consented list, an unsubscribe
  link and a sender, none of which exists.
- **Reading Room article** (`reading-room-article/`, status `drafted`): "How
  Celestial Atlas Calculates Your 2027 Personal Year", with its evidence
  register and review. It gets an id and moves to `editorial/articles/` on
  approval.
- **Measurement** (`measurement.md`): each counter event, what it can and
  cannot show, the read queries, Google Play and Stripe. The website records
  no `utm_` tags; only the Play referrer reaches a report.
- **Checker:** `tools/check-copy.mjs` checks platform limits, item counts,
  dashes, banned words and campaign tags; it passes.
- **Gates before use:** the campaign pages must be published first; each item
  needs approval; the translations need native review; app links for
  first-time visitors are untested.

## 10. Stage 5 (2026-12-24)

- **Final checks:** the full check suite, a browser pass at eight widths with
  axe, and a Lighthouse lab run on the landing page and Personal Year 7. The
  results are in `final-report.md`.
- **Fix:** at 320 pixels the result scrolled sideways (the Google Play button
  could not wrap, and long words in the nine-year cycle did not fit three
  columns). The campaign pages' stylesheet now lets buttons wrap, stacks the
  cycle below 375 pixels and uses 11-pixel titles from 375 to 429 pixels.
- **Rollover guide:** `rollover.md`. It found one gap: the build writes pages
  for the current campaign only, so a code change is needed before 2028
  becomes current, or the 2027 pages would stop being built.
- **Final report:** `final-report.md`, with the open items for the owner.

## 11. Every year's pages (2026-12-24, after Stage 5)

The gap found in Stage 5 is closed. `allPersonalYearPages` builds the year
pages of every campaign in `CAMPAIGNS`, and the hub and calculator once from
the current campaign, with its published state. Links are checked against
every year's pages. The build stops on a repeated year or a repeated output
file. With one campaign, the output is identical to before: the fourteen
pages and the sitemap list were compared byte for byte. Tests cover a
hypothetical 2028 campaign: 26 pages, the 2027 pages keep their dates and
canonical addresses, and the hub and calculator follow the current year.
