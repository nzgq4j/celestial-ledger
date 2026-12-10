# Google Play store listing: starter set

Prepared 2026-12-07 for `com.celestialatlas.app`. **Published 2026-12-07**
through the Play Developer API: the main listing in English (`en-US`, the
default language) and translations `es-ES`, `fr-FR` and `de-DE`, with the
icon, feature graphic and 8 phone screenshots. To change it, edit the files
here and update Play Console (Grow users › Store presence › Main store
listing).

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
| Full description  | 4000       | 1805  | 1957  | 2142  | 2079  |

**English (en-US)**

- App name: `Celestial Atlas: Astrology`. Plain `Celestial Atlas` also
  works if you prefer.
- Short description: Astrology, numerology and tarot for daily reflection,
  from your birth chart.
- Full description: see `listing.json`. It covers:
  - the five areas: Today, Stars, Numbers, Tarot and Journal;
  - what Atlas+ adds;
  - privacy (calculated on the device; Google sign-in required; nothing
    personal left on the device after sign-out; account deletion in the app);
  - languages and themes;
  - the required statement: "for reflection and entertainment … a symbolic
    tradition, not scientific prediction".

The wording follows `AGENTS.md`: no predictions, health claims or promises
of outcomes.

Release notes for each upload are kept beside the listing:
[`release-notes-first-release.md`](./release-notes-first-release.md) for the
first production release, and `release-notes-<version>.md` for later ones.

## Images

| File                                                          | Play slot               | Size                                              |
| ------------------------------------------------------------- | ----------------------- | ------------------------------------------------- |
| `graphics/app-icon-512.png`                                   | App icon                | 512 × 512 PNG, the same mark as the launcher icon |
| `graphics/feature-graphic-1024x500.png`                       | Feature graphic         | 1024 × 500 PNG                                    |
| `screenshots/phone-01-today.png` … `phone-08-today-light.png` | Phone screenshots (2–8) | 1080 × 1920 PNG, 9:16                             |

Screenshot order and captions:

1. Today: "A daily reflection for your chart"
2. Horoscopes: "Daily, weekly and monthly readings"
3. Birth chart: "Your chart, calculated precisely on your device"
4. Numerology: "Your core numbers from name and birth date"
5. Tarot: "Five decks. 78 cards. One question." (The Magician, The Star and
   The Sun, upright)
6. The Atlas Report: "Your chart, numbers and three cards in one reading"
7. Journal: "Keep the readings that matter to you"
8. Your way: "Light or dark, in four languages" (light theme)

All screens use a **fictional sample profile** (Amelia Rose Laurent,
28 July 1991, 06:45, Avignon). No real person's data appears. Atlas+ screens
were captured with the demo trial.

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
  Settings › Delete account). Signed-in charts and journal entries expire one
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

- `capture.mjs` drives the demo build (no account, demo billing) through
  onboarding with the sample profile.
- `compose.mjs` adds captions, the frame and the background, and builds the
  feature graphic. Its captions and order are defined in `SHOTS`.
- Copy the results into `screenshots/` and `graphics/`.
- Before running `compose.mjs`, crop `wheel.png`, the chart wheel used by the
  feature graphic, from the birth-chart capture. Use the box
  `(74, 742, 1094, 1762)` on the 1170 × 2088 raw image.
