# Google Play store listing

The main store listing for `com.celestialatlas.app`: English (`en-US`, sent
to the app's English default language) and translations `es-ES`, `fr-FR` and
`de-DE`, with the icon, feature graphic and 8 phone screenshots. First
published 2026-12-07; updated 2026-12-16 for sign-in, the free plan, badges
and sharing, with new screenshots on the owner's background art; updated
2026-12-18 for the Energy Calendar, badges and Moon-phase levels, with new
screenshots of the current design; updated 2026-12-19 for Intentions, with a
new Intentions screenshot in place of Horoscopes (owner's choice) and the
other seven screenshots recaptured.

**These files are the source of truth.** Edit them here and merge; the
[Play store listing workflow](#publishing-to-play) publishes what differs.
Changes made by hand in Play Console are overwritten by the next publish.

## Publishing to Play

`scripts/play-listing.mjs` (no dependencies) compares these files with Play
and changes only the text fields and image sets that differ.

| Command                                   | What it does                                                                                        |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `node scripts/play-listing.mjs --local`   | Checks the files only: Play's text limits, image sizes, 2 to 8 screenshots. No network.             |
| `node scripts/play-listing.mjs`           | Dry run: lists the differences, stages them in a Play edit, has Play validate it, then discards it. |
| `node scripts/play-listing.mjs --publish` | The same, then commits the edit. If Play asks for it, commits without sending for review.           |

It reads the service account key from `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` (the
JSON itself) or `GOOGLE_PLAY_SERVICE_ACCOUNT_FILE` (a path). The key is never
printed. The service account is `play-verifier@…`, which already has Play
Console access for this app.

`.github/workflows/play-listing.yml` runs it when the listing files or the
tool change:

- **Pull request:** the file check, then a dry run.
- **Merge to `main`:** publish.
- **Manual** (Actions › Play store listing › Run workflow): dry run or publish.

**One-time setup:** add the service account key JSON as the repository secret
`GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` (GitHub › Settings › Secrets and variables ›
Actions). Without it the workflow only checks the files and warns. The same
key is in Vercel as `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON`, but Vercel does not
show sensitive values, so it has to be added from the original key file.

## Before publishing to production

- **Google Play Billing** is connected and the Atlas+ product (`atlas` /
  `yearly`, 3-day `free-trial`) is active. Make one test purchase with a
  license tester before production (`docs/android/README.md` §6.6).
- **App access:** reviewers sign in with `play-review@crucibleinsight.com`,
  which has complimentary Atlas+. Enter its password in Play Console only.
- **Translations:** the Spanish, French and German text needs a native-speaker
  review, as the app's own translations do.
- **Legal:** the privacy policy and terms still need a legal review.
- **Screenshots** are English only.
  - Spanish, French and German listings can use them at first.
  - Localised screenshots can be made with the tools below after switching
    the app's language.

## Text

The source is [`listing.json`](./listing.json): title, short description and
full description for `en-US`, `es-ES`, `fr-FR` and `de-DE`.

| Field             | Play limit | en-US | es-ES | fr-FR | de-DE |
| ----------------- | ---------- | ----- | ----- | ----- | ----- |
| App name          | 30         | 26    | 27    | 28    | 27    |
| Short description | 80         | 76    | 80    | 79    | 79    |
| Full description  | 4000       | 3510  | 3943  | 4000  | 3956  |

**English (en-US)**

- App name: `Celestial Atlas: Astrology`. Plain `Celestial Atlas` also
  works if you prefer.
- Short description: Astrology, numerology and tarot for daily reflection,
  from your birth chart.
- Full description: see `listing.json`. It covers:
  - the areas: Today, the Energy Calendar (day, week, month and year from
    numerology and Western and Eastern tradition), Stars, Numbers, Tarot and
    Journal, then Badges and levels (28 badges in nine groups, five
    Moon-phase levels that never go down) and Share;
  - Intentions: set from any reading or on its own, for a lunar cycle, until
    the next New or Full Moon, a Personal Month or Year, a chosen date or
    open-ended; readings that share its themes; reflections and a timeline;
    pause, continue, complete or release; one intention with every account,
    up to 200 with Atlas+;
  - what is free (daily horoscopes, the Energy Calendar day view, the Daily
    Draw with the Traditional deck, one draw every 12 hours) and what Atlas+
    adds (weekly and monthly forecasts, the full chart, the Energy Calendar
    by week, month and year, the Atlas Report, every deck and spread with 10
    draws a day, up to 200 intentions, up to 7 more charts);
  - privacy (calculated on the device; sign-in with Google or email required;
    nothing personal left on the device after sign-out; account deletion in
    the app);
  - languages and themes;
  - the required statement: "for reflection and entertainment … a symbolic
    tradition, not scientific prediction".

The wording follows `AGENTS.md`: no predictions, health claims or promises
of outcomes.

Release notes for each upload are kept beside the listing:
[`release-notes-first-release.md`](./release-notes-first-release.md) for the
first production release, and `release-notes-<version>.md` for later ones.

## Images

| File                                                     | Play slot               | Size                                              |
| -------------------------------------------------------- | ----------------------- | ------------------------------------------------- |
| `graphics/app-icon-512.png`                              | App icon                | 512 × 512 PNG, the same mark as the launcher icon |
| `graphics/feature-graphic-1024x500.png`                  | Feature graphic         | 1024 × 500 PNG                                    |
| `screenshots/phone-01-today.png` … `phone-08-badges.png` | Phone screenshots (2–8) | 1080 × 1920 PNG, 9:16                             |

Screenshot order and captions:

1. Today: "Your day in three traditions"
2. Energy Calendar (month view): "Day, week, month and year at a glance"
3. Intentions: "Set an intention and see what connects" (a sample
   intention's detail view and timeline)
4. Birth chart: "Your chart, calculated precisely on your device"
5. Numerology: "Your core numbers from name and birth date"
6. Tarot: "Five decks. 78 cards. One question." (The Magician, The Star and
   The Sun, upright)
7. The Atlas Report: "Your chart, numbers and three cards in one reading"
8. Badges and levels: "Badges and levels that never go down"

The background is the owner's art,
[`graphics/source/screenshot-background.webp`](./graphics/source/screenshot-background.webp)
(1024 × 1024), scaled to the full height. Each screenshot shows a different
part of it, left to right, so the set reads as one panorama. A version at
least 1920 px tall would be sharper.

All screens use a **fictional sample profile** (Amelia Rose Laurent,
28 July 1991, 06:45, Avignon). No real person's data appears. Atlas+ screens
were captured with the demo trial. The badges screen shows a sample badge
record (8 badges in five groups, the First Quarter level). The Intentions
screen shows a sample intention ("Make time for the work I love", set from
the Leo horoscope) with connections whose themes follow the app's theme
mapping and a real Moon phase (First Quarter in Pisces, 17 Dec 2026), and one
sample reflection.

## Store settings (suggested)

- **Category:** Lifestyle. Tags: Astrology, Horoscope, Tarot.
- **Contact email:** `support@celestialatlas.app`. Confirm that this mailbox
  receives mail before publishing.
- **Website:** https://www.celestialatlas.app
- **Privacy policy:** https://www.celestialatlas.app/privacy
- **Target audience:** 18 and over. This keeps the app outside the Families
  policy and matches the account and subscription features.
- **Content rating:** complete the IARC questionnaire honestly. The app has no
  violence, sexual content, gambling, user-to-user communication or location
  sharing. The tarot card art includes classic figures (for example The Devil,
  The Lovers).
- **Ads:** the app contains no ads.

## Data safety (draft, for the owner to confirm)

Based on the code as of 2026-12-08 (sign-in required since nzgq4j/celestial-ledger#59). The app has no analytics, advertising or
crash-reporting SDKs. Calculation runs on the device.

| Play data type                                          | Collected                                                | Why                                   | Optional                 |
| ------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------- | ------------------------ |
| Personal info › Email address                           | Yes, at sign-in (Google)                                 | Account management                    | No (sign-in is required) |
| Personal info › Name                                    | Yes: Google account name; full birth name for numerology | Account management, app functionality | No                       |
| Personal info › Other info (birth date, time and place) | Yes: synced birth profile and other saved charts         | App functionality                     | No                       |
| App activity › Other user-generated content (journal)   | Yes, when the user saves an entry                        | App functionality                     | Yes                      |
| Financial info › Purchase history                       | Yes, for Atlas+ subscriptions                            | App functionality (entitlement)       | Yes                      |
| Device or other IDs (push token)                        | Yes, when notifications are on                           | Notifications                         | Yes                      |

- **Encryption in transit:** yes (HTTPS only).
- **Deletion:** members can delete their account in the app (Account ›
  Settings › Delete account). Delete account URL for the Data safety form:
  https://www.celestialatlas.app/support#delete-account. Signed-in charts and journal entries expire one
  year after they were last saved.
- **Sharing:** none. Supabase (database), Vercel (hosting), Google (Firebase
  messaging, sign-in, Play) and Resend (account email) process data as
  service providers. Play does not count service providers as sharing.

## Regenerating the images

```bash
cd celestial-atlas
npm run build && npx vite preview --port 4173 &
node ../docs/store/google-play/tools/capture.mjs /tmp/store-raw
node ../docs/store/google-play/tools/compose.mjs /tmp/store-raw /tmp/store-out
```

- `capture.mjs` sets the sample profile, demo Atlas+, a sample badge record
  and a sample intention with a reflection in the local build's storage (no account, no purchase), opens each
  screen, and also saves `wheel.png`, the chart wheel for the feature graphic.
- `compose.mjs` adds captions, the frame and the background, and builds the
  feature graphic. Its captions and order are defined in `SHOTS`.
- Copy `phone-*.png` into `screenshots/` and `feature-graphic.png` to
  `graphics/feature-graphic-1024x500.png`, then run
  `node scripts/play-listing.mjs --local`. If you rename a screenshot, update
  `SCREENSHOTS` in `scripts/play-listing.mjs`.
