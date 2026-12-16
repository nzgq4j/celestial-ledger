# Bluesky posts

The Celestial Atlas Bluesky account posts daily horoscopes with their cards, automatically on a
schedule and by hand from the app. Our own code, modelled on Sisma's posting: no third-party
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
- **Automatic posts:** off until switched on. Vercel Cron calls `/api/internal/bluesky` every 10
  minutes with `CRON_SECRET`. Each run keeps the next seven UTC days planned (1–6 posts a day,
  default 3) at random times, for signs drawn at random from those not yet posted in the current
  round of twelve, continuing the round from day to day. Switching on plans the week at once.
  Each run publishes at most one due post, never within 10 minutes of the last one; a planned
  post more than three hours late is marked missed. Switching off removes the posts still
  planned; changing posts a day re-plans the days after today.
- **Calendar:** the Bluesky screen shows a month of UTC days, each with its posts as sign glyphs
  (filled: posted, outlined: planned, red: failed, dashed: missed, struck: skipped). Tap a day
  for its posts, with Open, Skip or Retry.
- **Each post:** the sign's daily horoscope from the app's own engine (no language model):
  sign and date, as much of the overview as fits in 300 characters, "Full reading:
  celestialatlas.app" linking to the shared-link page, and hashtags. The image is the portrait
  card (1000 × 1500) drawn by `/api/og/horoscope`, with alt text holding the whole reading.
- **By hand:** choose a sign and daily or weekly, Preview, then Post now. Planned posts can be
  skipped; failed or missed posts can be retried.

## Code

- `lib/bluesky.ts`: AT Protocol client (sessions, image upload, post record, facets).
- `lib/bluesky-plan.ts`: rotation, planning, drafts, the scheduled run.
- `lib/bluesky-card.ts`: the card image.
- `app/api/admin/bluesky/route.ts`, `app/api/internal/bluesky/route.ts`.
- `celestial-atlas/src/screens/BlueskyAdmin.tsx`, `src/platform/bluesky.ts`.
- Migration `supabase/migrations/*_atlas_bluesky_posts.sql`: `atlas_bluesky_settings`,
  `atlas_bluesky_posts`, `atlas_bluesky_session_get/set`. Server-only (RLS on, no policies).
- Tests: `__tests__/bluesky.test.ts`, `__tests__/atlas-bluesky-migration.test.ts`; browser
  walkthrough `celestial-atlas/e2e/bluesky.mjs`.
