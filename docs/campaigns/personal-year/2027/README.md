# 2027 Personal Year: marketing package (Stage 4)

Drafts for the 2027 Personal Year campaign. **Nothing in this folder has been
published, posted, sent, scheduled or paid for**, and nothing in it changes the
main Google Play listing or any Play Console setting. Each item needs the
owner's approval before it is used.

The campaign plan is `docs/campaigns/personal-year/plan.md`. The page copy
(landing, calculator, number pages, monthly guide, worksheet) is in
`editorial/campaigns/personal-year-2027/`.

## Contents

| File                    | What it holds                                                                                                  |
| ----------------------- | -------------------------------------------------------------------------------------------------------------- |
| `store-listing.md`      | Google Play custom store listing in four languages, screenshot sequence and headlines, feature graphic concept |
| `store-listing/`        | Six 1080 × 1920 screenshots from real app screens, and the 1024 × 500 feature graphic concept                  |
| `social.md`             | Nine posts each for Bluesky, Threads and Instagram, nine Pinterest pins, five announcements, with alt text     |
| `videos.md`             | Three short vertical video scripts (1080 × 1920)                                                               |
| `emails.md`             | Three email drafts (launch, Personal Months, Energy Calendar) and what sending would require                   |
| `reading-room-article/` | Reading Room launch article package, status `drafted`: metadata, text, evidence register, review               |
| `measurement.md`        | The Stage 0 counter: each event, what it can and cannot show, the read queries, Play and Stripe                |
| `tools/`                | Screenshot capture and composition scripts, and the copy checker                                               |

## Before anything is used

1. **Publish the target pages.** Today every campaign page is a draft
   (`noindex`, draft notice): the landing page, the calculator, the nine
   number pages, the monthly guide and the worksheet. Social posts, emails and
   the article link to them, so each page must be approved and published
   first.
2. **Approve each item.** Listing text, posts, scripts, emails and the article
   each need approval. The Spanish, French and German store text needs a
   native speaker's review.
3. **Respect the dates.** The app's campaign card runs from December 26, 2026
   to March 31, 2027. Copy that mentions the card ("until March 31") should
   not be used after that date.
4. **Email needs a sender.** There is no marketing email sender, consented
   list or unsubscribe page; see `emails.md`.
5. **App links for new visitors.** Links to `/m/today?energy=2027-01` open
   the Energy Calendar at January 2027 for someone already set up in the app.
   For a first-time visitor, who goes through onboarding and sign-in first,
   this was not tested; test it before using those links in posts or email.
6. **Run the checker** after any edit:

   ```bash
   node docs/campaigns/personal-year/2027/tools/check-copy.mjs
   ```

   It checks Google Play's limits (30, 80 and 4,000 characters), Bluesky's
   300, Threads' 500, Instagram's 2,200 and Pinterest's 100 and 500, the
   number of items, en and em dashes, the writing brief's banned words, and
   that every tagged link carries `utm_campaign=personal_year_2027`.

## Regenerating the screenshots

The screenshots use a fictional sample profile (born July 28, Personal Year 1
in 2027) and a fixed date, January 5, 2027. The capture script blocks the
campaign counter, so it never adds to the production counts.

```bash
cd celestial-atlas && npm run build && npx vite preview --port 4173
```

In a second terminal, from the repository root:

```bash
node docs/campaigns/personal-year/2027/tools/capture.mjs /tmp/py-raw
```

```bash
node docs/campaigns/personal-year/2027/tools/compose.mjs /tmp/py-raw docs/campaigns/personal-year/2027/store-listing
```

The sixth screenshot is the live website calculator, so it needs the
calculator page to be deployed.

## Rules the copy follows

- Numerology and astrology are presented as symbolic traditions for
  reflection, never as prediction.
- Only features that exist today are named; each is traced to code in the
  facts table of `store-listing.md`.
- 2027 is a 2 Universal Year in Celestial Atlas (11 reduced to 2); there is no
  Personal Year 11 or 22.
- No claims about the history of numerology or about other traditions.
- No urgency, scarcity, countdowns, fear or testimonials.
- No en or em dashes, and none of the writing brief's banned words.
