# BlueDeck

BlueDeck is the administrators' Bluesky deck at `https://www.celestialatlas.app/deck`: several
Bluesky accounts read, answered and scheduled in columns, on the TweetDeck model in the BlueDeck
PRD. Our own code: the AT Protocol calls go through `lib/bluesky.ts`'s client; no third-party
Bluesky library.

## Who can use it

- Administrators only (`public.admin_roles`, role `site_admin`). The page signs in with the same
  account as the app (sign in at `/m/profile` first); every request to `/api/admin/deck` checks
  the role on the server. Members see "BlueDeck is for Celestial Atlas administrators only."
- `/deck` is not indexed (`noindex`, robots disallow) and is not linked from public pages. The
  app's Account › Settings › Administration › Bluesky screen links to it.

## Accounts

- Added in Manage accounts with a handle and an **app password**. The password is used for that
  one sign-in and never stored. Each account's session tokens (access and refresh, with its DID)
  are kept encrypted in Supabase Vault as `atlas_deck_session_<account id>` and renewed
  automatically. The account row is keyed by DID, so signing in again replaces its session.
- If renewal fails (for example the app password was deleted) the account shows "Needs signing
  in again" and its scheduled posts wait; sign in again from Manage accounts.
- Removing an account signs it out on Bluesky and deletes its drafts, scheduled posts and their
  images. Columns reading as it show as unavailable.
- BlueDeck's accounts are separate from the automatic posting account (Account › Settings ›
  Bluesky). To use the Celestial Atlas account in the deck, add it here too, with its own app
  password; it is marked "Automatic posts".

## Decks and columns

- A deck is a named row of up to 30 columns; each administrator has up to 20 decks, kept on the
  server so they follow the administrator across devices. Reading positions, "cleared" marks and
  unsent composer text stay on each device (browser storage).
- Column types: Following, Notifications (choose reasons), Mentions (mentions, replies, quotes),
  Search (saved query, latest first), Custom feed and List (pasted bsky.app address, checked and
  named when added), Profile, Likes (the account's own) and Outbox. Every column can be given
  its own name when added (Name) or later in its settings.
- Profile columns take a handle (`name.bsky.social`, `@name`, a DID or a bsky.app profile address)
  or nothing, which shows the reading account's own posts. The handle is checked with Bluesky
  before the column is added, and can be changed in the column's settings (Save handle) with the
  same check. A column name typed into the handle field is refused with that explanation.
- Each column reads as one account, shown in its header and beside every action.
- A post deleted from the deck leaves every column and the side panel at once, and stays hidden
  even while Bluesky briefly keeps returning it. A refresh also removes shown posts that Bluesky's
  fresh page no longer has (deleted elsewhere), within the time that page covers; custom feed
  columns are left alone, since a feed orders its own posts.
- Columns refresh every minute unless paused. While you are scrolled down or focused in a column,
  new posts wait behind "Show N new". When a refresh returns a full page with nothing already
  shown, a "There may be more posts here · Load more" marker fills the gap. A failed refresh keeps
  what is shown and says "Couldn't refresh · time".
- Column settings: rename, width, pause, duplicate, move left/right (keyboard alternative to
  dragging), clear (this device only), remove (with Undo), and filters on the loaded posts only:
  required and excluded phrases (exclusions win), author, hashtag, link domain, language, posted
  since, images or video only, hide replies, hide reposts, minimum likes. When every loaded post is
  filtered out, the column says so rather than showing it as empty.
- Moderation: Bluesky applies the viewing account's mutes and blocks; BlueDeck also drops posts
  from muted or blocked authors and posts labelled `!hide`, `!takedown`, `!suspend` or
  `dmca-violation`, and puts posts labelled `porn`, `sexual`, `nudity`, `graphic-media`, `gore`,
  `spam`, `impersonation` or `!warn` behind a warning.
- The side panel opens threads and profiles; Escape closes it and returns focus to the post.

## Actions and posting

- Reply, quote, repost and undo, like and undo, follow and unfollow, mute and unmute, block and
  unblock (asks first), report (to Bluesky moderation), delete own post (asks first). Undo and
  delete only ever remove the acting account's own records.
- Composer: the sending account (replies and quotes default to the column's account; switching is
  explicit and flagged), live 300-character count, @mention suggestions (resolved to mentions
  when sent), links and hashtags, language, up to four images (prepared in the browser to at most
  2000 px and 1 MB) with alt text (posting without alt text asks first), image order, and a link
  card from Bluesky's card service (`cardyb.bsky.app`) for the first link when there are no
  images or quote.
- Post now, Schedule or Save draft. Top-level posts keep the **15-minute rule** per account;
  replies do not count. The rule is shared with the automatic posts when the account is the
  automatic posting account (`atlas_deck_claim` and `atlas_bluesky_claim` take the same lock and
  look at both tables).
- **Scheduling:** a date, time and named time zone, stored in UTC with the zone. The posting job
  (`/api/internal/bluesky`, Vercel Cron every 5 minutes) sends due posts, at most three a run,
  each claimed once (`sending`); a post that must wait for the 15-minute rule stays scheduled for
  the next run. Results: **Published** (with its link) or **Needs attention** (with the reason).
- A send that has not finished after 10 minutes, or a scheduled post more than three hours late,
  is never sent again on its own: it moves to Needs attention. "Send again" asks you to check the
  account on Bluesky first.
- The Outbox column lists, per account or for all: Needs attention, Sending, Scheduled (editable
  until sent), Drafts and Published receipts.
- Images for drafts and scheduled posts are kept in the private `deck-media` bucket (JPEG or PNG,
  at most 1 MB) and removed once the post is published or deleted; uploads never saved to a post
  are removed after a day.

## Switches

Deck settings (all administrators): **Pause new posts and actions** stops every write to Bluesky,
including scheduled sending; **Pause scheduled sending only** stops the posting job's deck share.
Drafts and scheduling still work while paused.

## Privacy and security

- No member data. Post text and drafts are never logged; errors keep Bluesky's error names only.
- Tokens never reach the browser; all Bluesky calls are made by the server as the named account.
- `/deck` has its own content security policy: as the site's, plus images from `cdn.bsky.app`,
  `video.bsky.app`, `video.cdn.bsky.app` and `cardyb.bsky.app`. Its own calls go only to this site.
- Tables `atlas_deck_settings`, `atlas_deck_accounts`, `atlas_deck_decks`, `atlas_deck_posts`
  have row-level security on with no policies; only the service role reads or writes them.

## Not in this release

PRD items left for later: alerts (M3: desktop notifications, quiet hours), drag-and-drop column
reordering (move left/right is the keyboard alternative), moderation from subscribed labellers
beyond Bluesky's own, and video upload.

## Code

- `lib/bluedeck-views.ts`: column definitions and the compact post, notification, profile and
  thread shapes (pure; tested in `__tests__/bluedeck.test.ts`).
- `lib/bluedeck.ts`: sessions per account, reads, actions, posting, the scheduled run.
- `app/api/admin/deck/route.ts`; the posting job in `app/api/internal/bluesky/route.ts`.
- `supabase/migrations/*_atlas_bluedeck.sql` (tested in `__tests__/atlas-bluedeck-migration.test.ts`).
- The page: `celestial-atlas/deck.html` and `celestial-atlas/src/deck/` (a second page of the web
  app build, served at `/deck`); walkthrough `celestial-atlas/e2e/deck.mjs`.
