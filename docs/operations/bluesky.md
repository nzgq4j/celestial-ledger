# Bluesky posts

The Celestial Atlas Bluesky account posts daily horoscopes, a tarot card of the day and
numerology number meanings, each with its card, automatically on a schedule and by hand from the
app. Our own code, modelled on Sisma's posting: no third-party
Bluesky library.

## How it works

- **Who can use it:** administrators only (`public.admin_roles`, role `site_admin`). They see
  Account › Settings › Administration › Bluesky (`/m/bluesky`). Every request to
  `/api/admin/bluesky` checks the role on the server.
- **Connecting the account:** sign in on that screen with the handle and an app password
  (Bluesky › Settings › Privacy and security › App passwords). The password is used for that
  one request and never stored. The session tokens are kept encrypted in Supabase Vault
  (`atlas_bluesky_session`) and renewed automatically. If renewal fails (for example the app
  password was deleted), the screen shows the error; connect again to fix it.
- **Automatic posts:** off until switched on. Vercel Cron calls `/api/internal/bluesky` every
  minute, so a post goes out within about a minute of its time, with `CRON_SECRET`. Three kinds, each with its own switch and posts a day (1–6):
  - **Horoscope** (on by default, 3 a day): a sign's daily horoscope, for signs drawn at random
    from those not yet posted in the current round of twelve.
  - **Tarot** (off by default, 1 a day): a card of the day, Daily Draw, upright, from a random
    deck, for cards not yet posted in the current round of all 78.
  - **Numerology** (off by default, 1 a day): one core number's meaning (Life Path, Expression,
    Soul Urge, Personality or Birthday), on a rotation of all 59.

  Each run keeps the next seven UTC days planned for every kind switched on, at random times,
  each at least 15 minutes from every other post on the calendar; rounds continue from day to
  day. Switching on plans the week at once. Each run publishes at most one due post.

- **15-minute rule:** nothing posts within 15 minutes of a previous post, of any kind, including
  posts by hand and retries. Every post is claimed through the database function
  `atlas_bluesky_claim`, which holds a lock while it checks the last post and any post still
  being sent; a due post that is too close waits for the next run. Post now and Retry answer
  with the time the next post may go. A planned post more than three hours late is marked
  missed. Switching posting or a kind off removes its posts still planned; changing a kind's
  posts a day re-plans it from tomorrow.
- **Calendar:** the Bluesky screen shows a month of UTC days, each with its posts as marks (a
  sign's glyph for a horoscope, a star for tarot, the number for numerology; filled: posted,
  outlined: planned, red: failed, dashed: missed, struck: skipped). Tap a day for its posts,
  with Open, Skip or Retry.
- **Each post** (from the app's own content, no language model), within 300 characters, with
  a link to the shared-link page, hashtags, and the portrait card (1000 × 1500) with alt text
  holding the whole reading:
  - horoscope: sign and date, as much of the overview as fits, card from `/api/og/horoscope`;
  - tarot: card name and date, the card's upright meaning, "Draw your own", card from
    `/api/og/tarot`;
  - numerology: type, number, title and keywords, the number's meaning, "Find your numbers",
    card from `/api/og/numbers`.
- **By hand:** choose Horoscope, Tarot or Numerology; a sign and period, a deck and card, or a
  type and number (or Random, which Preview fills in), then Post now. A planned post can be
  posted now (one planned for a later day moves to today, with today's reading) or skipped;
  failed or missed posts can be retried. Post now and Retry keep the 15-minute rule.

## Code

- `lib/bluesky.ts`: AT Protocol client (sessions, image upload, post record, facets).
- `lib/bluesky-plan.ts`: rotation, planning, drafts, the scheduled run.
- `lib/bluesky-card.ts`: the card image, drawn in-process by the card routes.
- `app/api/admin/bluesky/route.ts`, `app/api/internal/bluesky/route.ts`.
- `celestial-atlas/src/screens/BlueskyAdmin.tsx`, `src/platform/bluesky.ts`.
- Migrations `supabase/migrations/*_atlas_bluesky_posts.sql`: `atlas_bluesky_settings`,
  `atlas_bluesky_posts`, `atlas_bluesky_session_get/set`; `*_atlas_bluesky_kinds.sql`: post
  kinds and subjects, per-kind switches and posts a day, `atlas_bluesky_claim`. Server-only
  (RLS on, no policies).
- Tests: `__tests__/bluesky.test.ts`, `__tests__/atlas-bluesky-migration.test.ts`; browser
  walkthrough `celestial-atlas/e2e/bluesky.mjs`.
