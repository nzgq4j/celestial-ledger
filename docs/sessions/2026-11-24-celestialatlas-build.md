# Session record: Celestial Atlas build (cloud session)

- **Session:** `session_01VVoEA5dBF4Ya9tyf8VtwJv` ("CelestialAtlas Build"),
  https://claude.ai/code/session_01VVoEA5dBF4Ya9tyf8VtwJv
- **Dates:** 2026-11-24 to 2026-12-07 (Google Play setup recorded 2026-12-07)
- **Branches:** `claude/fervent-pasteur-l9k3hc`, then one
  `claude/<topic>-<timestamp>` branch per pull request from `origin/main`.
  All were squash-merged to `main`; the latest is nzgq4j/celestial-ledger#40.
- **Purpose of this file:** to let another Claude session (for example Claude
  Code in Android Studio) continue the work without the original
  conversation. It records decisions, what is live, and what is still open.
  `AGENTS.md` remains the rulebook.

## Working agreements with the owner

- **"Deploy"** means: wait for CI (`verify`) to pass on the pull request,
  squash-merge it, wait for the Vercel production build, then check the live
  site (www.celestialatlas.app). Report what was checked.
- **Production changes** need the owner's explicit approval in the
  conversation. This covers Supabase data, schema and auth settings, Vercel
  settings and Stripe. Take a backup or record the "before" values first, and
  read the result back afterwards.
- **Secrets** never appear in chat, git, logs or the app bundle. Keys are
  entered by the owner in the Vercel, Supabase or Resend dashboards, or through
  the cloud environment's secure credential form.
- **No third-party plugins** when we can build the feature ourselves (owner,
  2026-12-07). Google Play Billing therefore uses our own Capacitor plugin,
  `android/app/src/main/java/com/celestialatlas/app/PlayBillingPlugin.java`,
  on Google's Play Billing Library, not `@capgo/native-purchases` (which
  Sisma uses) or RevenueCat.
- **Web first (owner, 2026-12-15):** the Android app loads the live site, so
  build every feature as a website update. Do not reach for native code or a
  Play release first. Propose an app build only when the web cannot do it,
  proven on the device (for example the badge share check, which logged
  `webShare:false` in build 5), and say so before writing native code.
- **Share window (owner, 2026-12-15):** the page shows only a Share button.
  The network buttons, Copy link and Share or Save image belong in the window
  that button opens (`src/ui/ShareSheet.tsx`), for badges, horoscopes and
  tarot alike. Never put the network row on the page itself.
- **Share controls (owner, 2026-12-16):** share is a round icon on the card
  (horoscope, tarot, numbers, badge window), and windows close with an X in the
  top-right corner instead of a Close button.
- **Link previews (owner, 2026-12-16):** previews show the full card content,
  rendered on the server with the app's own engine and text. Daily horoscope
  links carry `m` (the Moon's sign) because the overview depends on it. The
  network buttons fit one row.
- **Bluesky (2026-12-16):** a Bluesky composer showing an earlier post after a
  new share was a stale draft in Bluesky, not an app fault; the owner confirmed
  badge shares post the badge link and card.
- **App links (owner, 2026-12-16):** shared links open the installed app.
  Production change: Vercel `ANDROID_APP_SHA256_CERT_FINGERPRINTS` (before:
  not set, `assetlinks.json` returned `[]`) set to the Play App Signing
  SHA-256 `3A:18:5D:…:E0:D9` (public). The manifest's `autoVerify` filter for
  `/badge`, `/horoscope`, `/tarot`, `/numbers` needs the next app build; the
  routing (`src/platform/appLinks.ts`) ships with the website. See
  `docs/android/README.md` §5c.
- **Next app build (owner, 2026-12-16):** `versionCode 7`, `versionName 1.2`.
  It carries the App Links manifest filter and `ShareCardPlugin`.
- **Play recommendations on 5 (1.2), 2026-12-16:**
  - Deprecated `Window.setStatusBarColor`/`getStatusBarColor` came from
    `@capacitor/status-bar`, used only to set the glyph style. It is replaced
    by Capacitor 8's built-in `SystemBars.setStyle` and the plugin is removed;
    the warning clears from the first build made after that change (build 7
    still contains the plugin).
  - Edge-to-edge: the app targets SDK 37 and already draws edge to edge, with
    Capacitor `SystemBars` passing the bar insets to CSS (`insetsHandling:
'css'`). No change made; `EdgeToEdge.enable()` for Android 14 and older
    would need testing on such a device first.
  - R8 / Android Gradle plugin 9: deferred. Capacitor 8 builds with AGP 8.13;
    AGP 9 is a major upgrade to make when Capacitor supports it.
- **Writing style:** professional and plain. Do not use the word "paradox".
  Report failures honestly and do not change instructions unilaterally.

## What is live (as of 2026-12-07)

**Website and app.** www.celestialatlas.app has two parts; the apex domain
redirects to www.

- **Public pages** (static HTML from `celestial-atlas/prerender.ts`, no app
  code, styled after Sisma's landing page in Celestial Atlas colours and
  fonts): `/` home, `/support` (FAQ, billing, contact), `/privacy`, `/terms`.
  The home page's language pills link to `/m/today?lang=xx`; the app reads
  `?lang=` (`localeFromSearch` in `src/i18n/index.ts`), saves that language
  and removes the parameter from the address. Images live in
  `celestial-atlas/site/`; the plugin copies them and the
  fonts to `dist/site/`. The operator shown is Crucible Insight LLC and the
  contact address is admin@crucibleinsight.com.
- **The app** lives under `/m` (opens at `/m/today`); `next.config.ts`
  rewrites `/m/*` to `public/app.html`. The client router
  (`src/state/router.ts`, `APP_PREFIX`) writes `/m/...` addresses and still
  reads addresses without the prefix. Old app addresses (`/today`, `/stars`,
  `/profile` and the rest) redirect permanently to `/m/...`, keeping query
  strings. Unknown paths return 404. `/` always shows the home page, even
  to visitors who already have a chart (owner's decision, 2026-12-08); the
  installed home-screen app opens at `/m/today`.
- **Account required (owner's decision, 2026-12-08).** Wherever accounts
  are configured (the website and the Android app), nothing personal opens
  without a signed-in account:
  - Signed out, the app shows a full sign-in page (`SignInPage` in
    `src/screens/SignIn.tsx`) instead of Today. `/privacy` and `/terms` stay
    readable.
  - At start the app reads the session before any personal data. If no one
    is signed in, or the stored data belongs to no account or another
    account (`atlas_owner`), it deletes the profile, journal, charts,
    premium flag and owner key (`deviceDataAllowed` and `removePersonal` in
    `src/platform/storage.ts`). Guest data left in a browser is deleted on
    the next visit; Android users of release 1 without an account lose
    their device-only profile when they update.
  - A session that stays signed in opens straight to Today with that
    account's data. While the account's first load runs and no profile is
    on the device, the splash stays up so onboarding does not flash.
  - Sign out removes all personal data from the device and returns to the
    sign-in page.
  - Builds without Supabase (demos, previews) keep device-only guest mode.
- Sign-in, email, Stripe and push return addresses all use `/m/...`.
  Supabase already allows `https://www.celestialatlas.app/**`, so no
  dashboard change was needed. The Android app is unaffected.
- The "password changed" email template in the repository now links to
  `/m/profile`. The live Supabase template still links to `/profile`, which
  redirects there; re-running `scripts/configure-supabase-email-templates.mjs`
  (with owner approval) updates it.
- **Google OAuth brand verification:** approved by Google on 2026-12-08
  for project `com-celestialatlas-app` (number 767501491656). Any change to
  the consent screen (app name, logo, links, domains, publishing status) or
  any new scope needs a new verification request, so leave it as it is
  unless a change is planned. Keep the Cloud project's Owner and Editor
  accounts current so Google's emails arrive.

- **Hosting:** Vercel project `prj_oVt5tHMdCow7mz7NnSTXo0Fli0Jm`, team
  `crucible-insight`.
- **Previews:** Vercel previews build in demo mode, with no Supabase client.

**App structure** (`celestial-atlas/`, Vite + React + Ionic in Material
Design mode)

- **Tabs:** Today, Stars, Numbers, Tarot, Account. There is no header bar; a
  navy strip covers the status bar area, and sub-pages show a Back button.
- **Account sections:** Journal, Charts and Settings.
  - The top card shows the signed-in account's name: the Google full name, or
    else the part of the email before the @. When signed out it shows the
    chart's name.
  - Settings holds:
    - birth details;
    - account (sign out, delete);
    - Notifications (Daily insight with its time; News and announcements);
    - Language;
    - Appearance (Match device / Light / Dark; Dark is the default);
    - membership, privacy, terms and reset.
- **Stars › Horoscope:** one Sign selector, replacing 12 buttons.
- **Tarot decks with art:** Traditional, Provençal, Neon Circuit, Whimsical
  Cats and Silver Age, all 78 cards each. Every deck has a card back, shown
  on the deck picker. Today's card uses the Traditional art, which is also
  the free members' deck.
  - Deck picker backs all sit on the neutral card surface (cream in light
    mode, the card colour in dark mode), at the owner's request: no
    per-deck panel colour. A deck's `panel` colour is used there only when
    it has no back file. See `screen === 'deck'` in `src/screens/Tarot.tsx`.
  - All five decks are painted (below), each inside a frame drawn in-house
    by the scripts in `celestial-atlas/scripts/` (no third-party art or
    plugins); output is deterministic. Run each from `celestial-atlas/`:
    - `node scripts/traditional-deck/build.ts`: Traditional, repainted
      2026-12-26 at the owner's request in the same way as Provençal (the
      flat woodcut SVG version is in git history). 78 scenes and a back in
      the manner of early Italian Renaissance panels, egg tempera and gold
      leaf, with the classic tarot compositions; masters in
      `scripts/traditional-deck/paintings/`; the same outputs, in
      `src/assets/cards/traditional/`, `traditional-back.webp` and
      `share-art/traditional/` (about 6 MB for the app). Our frame is an
      enamelled border with gold fleurs-de-lis and a beaded moulding: wine
      red for the majors and the back, one colour per suit. Every pip card
      was counted by eye. The Eight of Wands master was corrected by hand
      (one wand added) and the back was recentred on its sun.
    - `node scripts/provencal-deck/build.ts`: Provençal, repainted
      2026-12-25 at the owner's request (the flat SVG version is in git
      history). 78 Post-Impressionist oil scenes and a back, painted with
      ElevenLabs image generation; the masters are in
      `scripts/provencal-deck/paintings/` (804 × 1332 WebP). The script lays
      our own SVG frame over them (`frame.ts`, `emblems.ts`): indienne
      border in one colour per suit, indigo for the majors; Roman numeral on
      majors and pips, suit emblem on courts; no words, since the app has
      four languages. Every pip card was counted by eye: recount after any
      repaint, because the generator miscounts.
      - Output: 600 × 960 WebP in `src/assets/cards/provencal/` and
        `provencal-back.webp` (about 9 MB in all, up from 1.3 MB), plus
        small JPEGs in `share-art/provencal/` for `/api/og/tarot`. next/og
        drops WebP images without an error, so do not point it at them.
      - The app finds a deck's art as `.svg` or `.webp` (`artAt` in
        `src/ui/components.tsx`).
      - `scripts/deck-kit/painted-frame.ts` and `painted-build.ts` hold what
        the painted decks share (window size, numerals, output files).
    - `node scripts/neon-deck/build.ts`: Neon Circuit (deck id `techno`),
      repainted 2026-12-26 at the owner's request in the same way as
      Provençal (the glowing line-art SVG version is in git history). 78
      cyberpunk scenes and a back, masters in `scripts/neon-deck/paintings/`;
      the same outputs, in `src/assets/cards/techno/`, `techno-back.webp` and
      `share-art/techno/`. Androids whose dark visors show one bar of light;
      suits are amber fibre-optic staffs, cyan chalices, magenta light-blades
      and green microchip coins. Our frame is a near-black circuit board with
      traces, pads and a chamfered readout that glow in one colour per suit:
      cyan for the majors, violet for the back. Every pip card was counted by
      eye; none needed a correction.
    - `node scripts/cat-deck/build.ts`: Whimsical Cats, repainted
      2026-12-26 at the owner's request in the same way as Provençal (the
      flat SVG version is in git history). 78 storybook gouache scenes and a
      back, masters in `scripts/cat-deck/paintings/`; the same outputs, in
      `src/assets/cards/cat/`, `cat-back.webp` and `share-art/cat/` (about
      7 MB for the app). Cats in every role; suits are feather-toy wands,
      teacups, swords with a ball-of-yarn pommel, and paw-print coins. Our
      frame has walking paw prints, a lace edge and a cat-eared plaque: rose
      for the majors, one colour per suit, midnight blue for the back. Some
      masters were corrected by hand after painting to fix a count (Nine of
      Wands, Nine of Swords, Nine of Pentacles, the Star) or to make the back
      match when turned.
    - `node scripts/comic-deck/build.ts`: Silver Age (deck id `comic`),
      repainted 2026-12-26 at the owner's request in the same way as
      Provençal (the flat SVG version is in git history). 78 scenes and a
      back in the manner of 1960s comic-book covers, masters in
      `scripts/comic-deck/paintings/`; the same outputs, in
      `src/assets/cards/comic/`, `comic-back.webp` and `share-art/comic/`.
      Every hero is original: cards whose costume came out close to a known
      character (blue and red suits with capes, for example) were painted
      again in other colours, so keep that rule for any new card. Suits are
      starburst-tipped power rods in a sunset desert, golden cups at a
      harbour, red-gripped swords over a stormy city, and red-starred gold
      medallions in daylight. Our frame is cream newsprint with halftone dots
      (red for the majors, one colour per suit, yellow paper for the back),
      heavy ink lines and a yellow caption box. Every pip card was counted by
      eye; wrong counts were painted again. WebP quality is 54, not 60,
      because the dots and grain make larger files.
    - The old SVG drawing core (`deck-kit/core.ts`) and the SVG card backs
      (`scripts/card-backs/`) had no users left and are in git history.
  - Tapping any card face in the app opens it large (`src/ui/CardZoom.tsx`,
    used by `CardFace`), the same way up as drawn. A double tap closes it, at
    the owner's request; the X, Escape and Back also close it.
  - Every back is a top half plus its 180° turn, so it looks the same either
    way up.
  - `deckArt(deckId, card)` and `deckBack(deckId)` in
    `src/ui/components.tsx` find art by file name: a new deck
    needs only its folder and back file. `src/ui/deckArt.test.ts` checks all
    78 faces, the share copies and the back of every deck.
- **Reading it together:** one holistic reading of the whole spread, from
  `synthesizeReading()` in `src/engine/tarotSynthesis.ts` (deterministic
  templates, no generated text). Paragraphs: the shape of the spread (Major
  Arcana share, leading or missing suits, court cards, repeated numbers),
  a story across the positions per spread, then elemental links between key
  positions (Major Arcana by their astrological attributions), the overall
  tone from the share of reversals, the card to follow first, and a closing
  line that it is a reflection, not a forecast. Wording lives in
  `EN_SYNTHESIS` and `src/i18n/synthesis/{es,fr,de}.ts`; the per-card
  meanings stay in "What it means". The saved journal entry uses the same
  text, with a heading on each paragraph (`synthesizeSections()`, headings
  in `heads` of each synthesis file).
- **Tarot access (owner's rule, 2026-12-15):** free members get the
  one-card Daily Draw with the Traditional deck only. Atlas+ gets every deck
  and spread. Locked decks and spreads show "Atlas+" with a lock and open the
  paywall; `FREE_DECK` and `FREE_SPREAD` in `src/screens/Tarot.tsx`. The
  check is in the client only, like the other Atlas+ screens. Card of the day
  on Today stays free. The Tarot page title is "Questions for the Cosmos".
- **Account page layout (owner's request, 2026-12-15, modelled on Sisma's
  Me page):** avatar, name and email at the top; a plan card (Current plan,
  Atlas+ or Free plan, Active, renew or end date, Manage or Upgrade); pill
  segments (`pill-segment`, iOS mode) for Journal, Charts and Settings.
  Settings is grouped lists under small labels: Account (email, Sign out or
  Sign in), Notifications, Preferences (Language; Appearance as System,
  Light, Dark), Profile (Birth details, expanding to the form), Legal, then a
  Danger zone with Delete account and Reset app.
- **Saved charts:** free accounts keep one chart (their own). The app sends
  Add chart to the paywall and disables View and Edit on extra charts; the
  database trigger `birth_profiles_enforce_allowance` rejects a second chart
  (allowance 1 for free, 8 for Atlas+). On 2026-12-15 two free accounts still
  held more than one active chart (4 and 2), from before; they cannot view
  or edit them, and no data was changed.
- **Journal headings:** entry bodies stay plain text, with `## ` section
  and `### ` sub-section heading lines (`src/state/journalFormat.ts`). Every
  Save to journal button writes them; the journal shows them as headings.
  Entries saved earlier get headings from their layout (Atlas Report section
  titles, "Label: text" lines).
- **Languages:** English, Spanish, French and German.

**Sign-in**

- **Web:** email and password, with Create account on its own screen and
  Forgot password?, plus **Continue with Google** on both screens.
  One-time-code sign-in was removed.
- **Android app:** the same email and password form as the web, plus
  Continue with Google. Until 2026-12-15 it was Google only; the owner asked
  for email and password back.
- **Google on Android (owner's decision, 2026-12-15):** the phone's own
  Google account picker, as Sisma does, with no browser. The app's own
  `GoogleSignInPlugin.java` (Credential Manager 1.6.0, `googleid` 1.1.1;
  1.2.x needs Kotlin 2.4) returns a Google ID token, and the web layer calls
  Supabase `signInWithIdToken` with a SHA-256 nonce. It needs an **Android**
  OAuth client in the same Google Cloud project (package
  `com.celestialatlas.app`, SHA-1 of the Play app signing key and of the
  upload key). The ID token's audience is the Web client ID in
  `GOOGLE_WEB_CLIENT_ID` (`src/platform/account.ts`), which must stay first
  in Supabase's Google Client IDs. Fallback to the Custom Tab
  (`com.celestialatlas.app://auth-callback`): app builds without the plugin
  (version code 4 and earlier) and phones with no Google account.
  Android OAuth client as of 2026-12-15: the existing client "App" in the
  Web client's project (`767501491656`), package corrected from
  `com-celestialatlas-app` to `com.celestialatlas.app`; the owner confirmed
  its SHA-1 matches Play Console. No client for the upload key yet, so on
  builds installed straight from Android Studio the picker is expected to
  fail with a sign-in error (only `NO_ACCOUNT` falls back to the Custom
  Tab). PRs #72 and #74 merged 2026-12-15; the native picker reaches users
  with the version code 5 upload.
- **Native Google sign-in fixed (2026-12-15):** Logcat from the Play build
  showed Play services rejecting the picker with
  `UNREGISTERED_ON_API_CONSOLE` (status 16, reported to the app as
  "cancelled"). `apksigner` on the APK Play installed shows a single signer,
  SHA-1 `8D:00:04:A6:41:B9:89:86:E9:6A:E6:53:2A:5C:B4:97:C5:70:7E:9D`; that is
  the fingerprint Play devices present. It was on the Android client
  "Old Client" in project `767501491656`, but with package
  `com.celestialatlas.com`. The owner corrected the package to
  `com.celestialatlas.app` and native sign-in then worked on the Play build
  with no app release. Keep "Old Client" (it is the one in use). To check a
  device's fingerprint again: `adb shell pm path com.celestialatlas.app`,
  `adb pull` the `base.apk`, then `apksigner verify --verbose --print-certs`.
  A client for the Android Studio debug key is still optional.
- **Version code 5 (release name "5 (1.2)")** was uploaded to production on
  2026-12-15, with release notes in four languages. Play warned that the
  bundle has native code without debug symbols. The only native code is
  `libdatastore_shared_counter.so` from AndroidX DataStore, brought in by
  Firebase Cloud Messaging (push notifications), and present since version
  code 4. Google ships it already stripped, so there are no symbols to
  upload; the owner decided to leave it.
- **Google sign-in outage (found 2026-12-15):** Supabase auth logs show
  every Google callback failing with
  `invalid_client: The provided client secret is invalid` (Google Cloud rejects the client secret saved in
  Supabase › Authentication › Providers › Google). This breaks Google
  sign-in on the web and in the app. The owner saved a new client secret at
  06:01 UTC; the logs then showed successful Google sign-ins through the
  app's Custom Tab at 06:03, 06:04 and 06:31 UTC, so the outage is fixed.
- **Existing address:** a sign-up for an address that already has an account
  returns no email and no error from Supabase. The app detects this and says
  "An account already exists".

**Charts**

- **Ownership:** the device records which account its chart and journal belong
  to, in the `atlas_owner` key. A chart synced to one account never moves to
  another. A new account adopts the device chart only if it was made while
  signed out.
- **Atlas+:** members keep their own chart plus up to 7 more (Account ›
  Charts: View, Edit, Delete).
  - Viewing a chart switches Today, Stars, Numbers and reports to it, with a
    "Back to my chart" bar.
  - Notifications and Settings stay on the member's own chart.

**Credits** (owner's request, 2026-12-15): one page at `/m/credits`, linked
as the last row of the Legal group in Account › Settings, readable without an
account. It replaced the one-line credits note on that screen.

- Lists the GeoNames attribution (CC BY 4.0), Astronomy Engine, the four
  fonts, every package in the production web bundle (found from Vite source
  maps with Supabase enabled), and every library in the Android release
  runtime classpath, grouped, with the licence from each POM.
- Full MIT, BSD 3-Clause, 0BSD, SIL OFL 1.1 and Apache 2.0 texts, a link to
  the Android SDK License, and the notices Google ships inside its Android
  libraries (`public/licenses/android-notices.json`, about 0.5 MB, fetched
  only when that section is opened). The page itself is a lazily loaded
  chunk.
- Regenerate with `node scripts/credits/build.mjs` (from `celestial-atlas/`)
  after any dependency change; for Android changes, refresh
  `scripts/credits/android-deps.txt` first (instructions in the script).
  `src/data/credits.test.ts` fails if versions or runtime dependencies drift.
- Tarot card art is generated by the repo's own deck scripts and is
  proprietary, so it has no third-party credit.

**Push notifications** (see `docs/operations/push-notifications.md`)

- **Delivery:** Web Push for the website and the iPhone home-screen app;
  Firebase Cloud Messaging for Android (always on; the Gradle build requires
  `google-services.json`).
- **Content:** the app composes 14 days of insights on the device. No birth
  data reaches the server.
- **Dispatch:** `/api/internal/push-dispatch` runs every 10 minutes.

**Supabase** (project `jyguyvpbstskpuwqwrok`)

- **Migrations applied, with approval:**
  - `atlas_app_backend` (2026-11-25);
  - `atlas_push` (2026-11-25);
  - `atlas_plus_saved_charts` (2026-11-26);
  - `atlas_plus_google_play` (2026-12-07): the $6.99 yearly price row is
    linked to Play `atlas` / `yearly` and is active;
  - `complimentary_atlas_plus` (2026-12-07): `account_subscriptions.provider`
    may be `complimentary`, an owner-granted Atlas+ with no billing
    identifiers. It does not block account deletion, and the portal answers
    `409 COMPLIMENTARY`. Grants are made with SQL only; no route creates them.
- **Saved-chart allowance** (`plan_capabilities`, `birth_profiles.saved`):
  free 1, legacy "personal" 2, premium (Atlas+) 8. A trigger enforces it on
  insert.
- **Auth:** email provider and Google provider enabled. The Google provider
  uses the **Web application** OAuth client
  `767501491656-3o0b5ad84nvmqsv083in2ig6opes6tu2.apps.googleusercontent.com`
  (Google Cloud project `com-celestialatlas-app`), with redirect URI
  `https://jyguyvpbstskpuwqwrok.supabase.co/auth/v1/callback`. An Android-type
  client fails with `redirect_uri_mismatch`. The consent screen's home,
  privacy and terms links point to www.celestialatlas.app.
  - Site URL `https://www.celestialatlas.app`.
  - Redirect URLs:
    - `https://www.celestialatlas.app/auth/confirm`
    - `https://www.celestialatlas.app/auth/callback`
    - `https://www.celestialatlas.app/**`
    - `com.celestialatlas.app://auth-callback`
  - OTP length 6.
- **Email:** Resend SMTP (`smtp.resend.com:465`) from
  `no-reply@celestialatlas.app` ("Celestial Atlas"), limited to 30 emails an
  hour. Branded templates come from
  `scripts/configure-supabase-email-templates.mjs`. They are link-only; only
  Reauthentication carries a code.
  - Applied with a Supabase personal access token stored on the cloud
    environment for `api.supabase.com`.
  - The Supabase MCP connector cannot change auth settings.
- **The $6.99/year Atlas+ price row** is active for Google Play. It still has
  no Stripe price ID, so web checkout stays unavailable (open item 1).
- **Play review account:** `play-review@crucibleinsight.com` (email
  confirmed) holds a complimentary Atlas+ membership: plan `premium`, status
  `active`, no period end. Its password is kept by the owner, not here.

**Vercel production variables set in this session** (names only):
`WEB_PUSH_VAPID_PUBLIC_KEY`, `WEB_PUSH_VAPID_PRIVATE_KEY`, `WEB_PUSH_SUBJECT`,
`NEXT_PUBLIC_WEB_PUSH_PUBLIC_KEY`, `PUSH_ADMIN_SECRET` and
`FIREBASE_SERVICE_ACCOUNT_JSON` (added by the owner),
`GOOGLE_PLAY_SERVICE_ACCOUNT_JSON`, `GOOGLE_PLAY_RTDN_AUDIENCE`,
`GOOGLE_PLAY_RTDN_SERVICE_ACCOUNT` and `PLAY_CATALOG_ADMIN_SECRET` (the last
is no longer used and should be deleted). The server's full list is in the
README's Environment section.

**Firebase:** project `com-celestialatlas-app` with Android app
`com.celestialatlas.app`.

- `google-services.json` stays only on the developer's machine, at
  `celestial-atlas/android/app/`, and is git-ignored in every folder.
- A copy was committed once at the repository root and removed in
  nzgq4j/celestial-ledger#17; it remains in git history. It is client configuration, not the service account
  key.

**Google Play** (`com.celestialatlas.app`)

- **Internal testing:** release 1 (1.0), version code 1, uploaded and
  available to internal testers since 2026-12-07. The next upload is
  release 2 (1.1), version code 2; see "Release builds" above.
- **Atlas+ subscription:** product `atlas`, base plan `yearly` (1 year,
  US$6.99) and offer `free-trial` (3 days, new customers) are active. They
  were created through the Play Developer API with a temporary owner-only
  route (nzgq4j/celestial-ledger#31 to #36, removed in #37).
  - AR, AZ, CI, CM, SN and UZ are priced in USD or EUR, as Play requires at
    regions version 2022/02.
  - BG, ET and MN were refused by the API and have no price; add them in
    Play Console if wanted.
- **Store listing:** published through a second temporary route
  (nzgq4j/celestial-ledger#38, removed in #39) from `docs/store/google-play/`:
  en-US (the app's default listing language), es-ES, fr-FR and de-DE text,
  icon, feature graphic and 8 phone screenshots.
  On 2026-12-08 the repository text was updated for required sign-in (full
  description in all four languages and the Data safety draft). The live
  Play listing and Data safety form still say sign-in is optional; update
  them when the release with the account gate (version code 3) ships.
- **Service account:** `play-verifier@com-celestialatlas-app.iam.gserviceaccount.com`
  calls the Play Developer API and also authenticates the RTDN Pub/Sub push
  (`GOOGLE_PLAY_RTDN_SERVICE_ACCOUNT` is set to it; no separate `rtdn-push`
  account). Play Console's test notification reached the server.
- **Temporary routes:** owner-only routes for one-off Play API work use a
  bearer secret of at least 32 characters (`PLAY_CATALOG_ADMIN_SECRET`,
  compared in constant time), a read mode, an apply mode that needs an exact
  confirmation string, and private response headers. Each is removed in a
  follow-up pull request.

## Android Studio (Windows and macOS)

The owner builds on both a Windows PC (PowerShell) and a Mac (zsh).

- **Two windows:**
  - Open the repository root (`celestial-ledger`) for Claude Code, so it reads
    `CLAUDE.md`.
  - Open `celestial-atlas/android` in a second window to build and run the
    Android app.
  - Use Gradle JDK 21 (Capacitor 8 with Gradle 8.14.3), and decline Gradle or
    AGP upgrade prompts.
- **Claude in Android Studio:** use the **Claude Code [Beta]** plugin. Open
  it with its Terminal tab, the toolbar icon or Cmd/Ctrl+Esc, signed in with
  the owner's claude.ai subscription.
  - `/status` should show the subscription, not "API Usage Billing". If it
    shows API billing, run `/login` and choose the subscription; an
    `ANTHROPIC_API_KEY` variable in the shell overrides it.
  - Android Studio's own **Agent** panel (Gemini or other models) is a
    different tool.
  - If `claude` is "not found" on the Mac, add `$HOME/.local/bin` to `PATH`
    in `~/.zshrc` and restart Android Studio.
- **After `git pull`:** run these from `celestial-atlas`, one at a time. They
  are the same on Windows and macOS.
  ```
  npm install
  npm run android:sync
  ```
  Then press Run in the `celestial-atlas/android` window.
  - Since release 1.2 the app loads the live site
    (`server.url` `https://www.celestialatlas.app/m/today`), as Sisma does.
    Web deploys reach the phone without a Play release; a release is needed
    only for native changes (`capacitor.config.ts`, plugins, icons, Gradle).
  - `celestial-atlas/www/` holds only the offline page (`server.errorPath`)
    and a redirect. `.env.android` and `build:android` were removed.
  - `android:sync` checks that `android/app/google-services.json` belongs to
    `com-celestialatlas-app` / `com.celestialatlas.app`, then runs
    `cap sync android`. The Gradle build fails if the file is missing.
- **If `git pull` refuses** because of `android/app/capacitor.build.gradle` or
  `android/capacitor.settings.gradle`: those files are regenerated by
  `cap sync`. Run
  `git restore android/app/capacitor.build.gradle android/capacitor.settings.gradle`,
  then pull again.
- **`google-services.json`:** needs a copy on each machine, at
  `celestial-atlas/android/app/`. It is never committed. The Windows PC has a
  second, unused clone under `development\celestial-ledger`; Android Studio
  builds from `StudioProjects\celestial-ledger`.
- **Release builds:**
  1. The version is set in `android/app/build.gradle` (`versionCode`,
     `versionName`) and is raised in a commit before each Play upload, so
     the owner never sets it by hand.
  2. Run `npm run android:sync`.
  3. Use Build › Generate Signed App Bundle with the existing upload keystore.
  - **Release 2 (prepared 2026-12-08):** `versionCode 2`, `versionName 1.1`,
    set in `build.gradle`.
    It carries the five full 78-card decks, the holistic "Reading it
    together" and the neutral deck backs; release 1 has none of these. A
    test build in a cloud session compiled, but it was unsigned and had no
    `google-services.json`, so it was not for upload. The signed bundle must
    be built on the Windows PC.
  - **Release 1.2 (prepared 2026-12-08):** `versionName 1.2`, now
    `versionCode 4`. On 2026-12-10 the owner reported that version code 3
    was already used in Play Console, so it was raised to 4; the next upload
    must use 5 or higher.
    It switches the app to load the live site (owner's decision) and so
    also brings the account requirement (nzgq4j/celestial-ledger#59). It
    replaces release 2 if release 2 was not uploaded. Release notes:
    `docs/store/google-play/release-notes-1.2.md`. A debug APK compiled in a
    cloud session with a placeholder Firebase file; it has not been run on a
    phone. When it ships, update the Play listing and Data safety form
    (nzgq4j/celestial-ledger#60).
  - **Release 1.2, version code 5 (prepared 2026-12-10):** Play Console
    flagged upload "4 (1.2)" with "DEX code optimization is below our
    threshold: Obfuscation (1%)", fix by February 2027. R8 is now on for
    release builds (`minifyEnabled true`, `shrinkResources true`,
    `proguard-android-optimize.txt`), and `versionCode` is 5. Capacitor's
    consumer rules keep every plugin class and `@PluginMethod`; a cloud
    release build (placeholder Firebase file, unsigned) passed R8, with
    2,158 of 2,345 classes renamed and the `PlayBilling` plugin and its
    methods kept. R8's `mapping.txt` is packaged inside the AAB. Not yet run
    on a phone: check sign-in, purchase and push on the R8 build.
- **Not yet verified on a real phone:**
  - Android push delivery;
  - Google sign-in through the Custom Tab;
  - email and password sign-in inside the app;
  - status-bar colours in the light theme.

## First run and splash (2026-12-17)

- **Order on first run:** onboarding (name, birth date and time, place)
  comes first. The welcome screen has "Already have an account? Sign in",
  which skips straight to sign-in. When accounts are on, sign-in follows
  onboarding; the new chart is uploaded on sign-in by the existing sync
  (`chooseProfile`: an account's saved chart still wins). Both paths end on
  `/m/stars/horoscope` (daily) for the person's own sun sign
  (`horoSign: null`).
- **Privacy unchanged:** a chart entered before sign-in is saved with no
  owner, so a reload while signed out deletes it, as before. A sign-in that
  reloads the page (web Google redirect, email confirmation link) therefore
  needs the details entered again; native Google sign-in and email and
  password sign-in keep them.
- **Guest mode ("Look around first"):** the welcome screen's third link opens
  the app with no chart and no account. The choice is saved as a setting
  (`atlas_guest`, not personal data) and cleared on sign-out and reset.
  - Today (`GuestToday`): greeting without a name, the tradition tiles and
    energy calendar (universal numbers), a Big Three card asking for birth
    details, the daily horoscope for a chosen sign (default: the sign the Sun
    is in today, `app.ownSign`) and a card of the day drawn from the date
    alone.
  - Stars: horoscope and compatibility work for any sign; birth chart and
    transits show `NeedsChart` (Build my atlas, or Sign in). Numbers shows
    `NeedsChart`. Tarot works. More shows the account page.
  - With accounts on, saving to the journal and starting or restoring Atlas+
    open sign-in instead, since both belong to an account.
  - `app.sky` is now always computed, chart or not.
- **Animated splash:** `screens/Splash.tsx` draws a decorative birth chart
  (not a calculated chart) that swirls and winds down into the logo mark,
  then the wordmark resolves (about 2.4 s; `SPLASH_MS` 2600). It is the web
  splash, so it reaches the Android app with a website deploy; the static
  native splash is unchanged. Splash keyframes are defined in
  `screens.module.css`: a CSS module renames global keyframes it refers to,
  so those animations never ran. Five other module rules still refer to
  global keyframes and do not animate.

## Colour theme and energy calendar (2026-12-17)

- **Theme:** deep indigo surfaces, amber-to-orange accent gradient
  (`--accent-grad`, text on it `--on-accent`), violet and teal accents, a
  violet glow at the top and an orange glow at the bottom of the page, larger
  radii (10 to 18 px), pill primary buttons. Tokens are in `ui/global.css`
  (dark and `:root.theme-light`); the light theme uses a darker text gradient
  (`--accent-text-grad`) so large gradient text stays legible on parchment.
- **Today:** three tradition tiles (Numerology, Eastern, Western) each open a
  bottom sheet (`ui/BottomSheet.tsx`, an Ionic sheet modal at 60 % that drags
  to full height). Below them the energy calendar has Day, Week, Month and
  Year views; tapping a day or "Open full reading" opens the day's reading in
  the sheet. The Moon and Numbers cards and the Big Three card were replaced
  by these; the Today section selector now offers All, Energy calendar,
  Horoscope and Card of the day (`TodaySection`).
- **Framing:** the calendar is labelled as symbolic themes for reflection,
  not predictions (AGENTS.md). Conventions and verification:
  `docs/energy/eastern-calendar.md`.
- Web only: no app build is needed.
- **All pages restyled to match (2026-12-18):** every `ion-card` has the
  calendar card's violet glow, border and shadow; selector bars are violet
  panels; big numbers and page kickers use the accent gradient; active
  pills, rating bars, meters and badge progress use the amber gradient; the
  journal list and badge groups are cards; hairline tokens (`--hairline*`)
  and Ionic borders are violet.
- **Website restyled to match (2026-12-18):** the static pages built by
  `celestial-atlas/prerender.ts` (home, support, privacy, terms, Reading Room
  index and articles) and the share landing page (`lib/share-page.ts`) use
  the same indigo, violet and amber palette, card glow and gradient buttons.
  The home page phone image (`celestial-atlas/site/phone-today.webp`) is a
  new capture of guest Today, and the Today feature text now describes the
  energy calendar. Browser `theme-color` is `#0f0b2a`. The server-rendered
  share card images (`app/api/og/*`) are unchanged.
- **Section headings (2026-12-18):** every section in the app uses the
  energy calendar's heading: a bright icon tile (amber, violet or teal) beside
  a bold Work Sans gradient title, with the section's content in a card below
  (`ui/SectionHead.tsx`: `SectionHead` and `Section`; shared card title, text
  and gradient button classes in `ui/sectionCss.ts`). Today's Your Day, Card
  of the Day and Atlas Report sections, Stars, Numbers, Tarot, the Atlas
  Report, Settings, Credits, Charts, Badges and Journal all use it; the
  former small amber card kickers are gone. Calls to action on Today are full
  width gradient buttons. English headings are in Title Case in the strings
  (for example "Energy Calendar", "Card of the Day"); Spanish, French and
  German keep their own capitalisation. Journal type keys such as
  `'Card of the day'` are data, not display text, and are unchanged.
- **Page titles and share cards (2026-12-18):** page titles use the
  section-heading style at page scale (`PageTitle` in `ui/SectionHead.tsx`:
  54px icon tile beside a 34px Work Sans 800 gradient h1; `center` stacks
  them for the Atlas Report). Applied to Today (sun before 18:00, moon
  after), Stars, Numbers, Tarot, Credits, Privacy and Terms, the Atlas Report
  and the Bluesky admin page. The More page shows the name in the gradient
  title style beside a gradient initial tile, and Settings has a section
  heading. Share cards follow the same style on the device (`ui/shareCard.ts`
  helpers: indigo backdrop with violet and orange glows, gradient brand,
  violet pill eyebrow, gradient titles, a summary panel sized to its text)
  and on the server (`lib/og-card.ts` background, `lib/og-blocks.tsx`
  `gradTitle`, `pill`, `PANEL`, `Frame`; all four `app/api/og` routes).
- **Badges, full set (2026-12-18):** 28 badges in nine groups
  (`state/badges.ts`). New: the Sky's Calendar (March and September
  equinoxes, June and December solstices, Wheel of the Year, Eclipse Witness,
  Mercury Station, Twelve Seasons), Eastern Tradition (Lunar New Year, The
  Twelve Animals), Tarot (Four Suits, The Whole Deck), Your Chart and Numbers
  (Chart Explorer, Core Numbers, Personal Cycles), Reading Room (First
  Article, Student of the Sky) and Reflection (Second Look, A Year in the
  Atlas). Owner decision: Chart Explorer means opening each Stars section
  (horoscope, birth chart, transits and Moon, compatibility), because
  personal planets beyond the Sun and Moon are Atlas+ and no badge may need
  Atlas+. Dates come from astronomy-engine (`seasonTimes`, `nextEclipses`,
  `mercuryStationsBetween` in `engine/ephemeris.ts`) and the Eastern engine
  (`lunarNewYear`, `dayPillar`), on the member's local date. Levels are Moon
  phases by groups with a badge (New Moon 0, Crescent 2, First Quarter 4,
  Gibbous 6, Full Moon all 9); they never go down and do not count visits.
  The Badges page shows the level, a constellation of all badges
  (`ui/BadgeLevel.tsx`) and, after A Year in the Atlas, a private recap.
  Progress columns are in migration
  `20261218043944_atlas_badge_collections.sql` (additive). Applied to
  production on 2026-12-18 with the owner's approval: before state recorded
  (4 progress rows, 6 columns, last migration `20261216143853`), a dry run in
  a rolled-back block, then applied and read back (12 columns, 9 check
  constraints, row-level security on, existing rows unchanged by checksum,
  new columns empty).

## Personal intentions (released 2026-12-18)

Members can set an intention from a reading or on its own, keep it for a
lunar cycle, until the next Full or New Moon, a Personal Month or Year, to a
date or open-ended, and connect readings and journal reflections to it. Today
shows active intentions and explained connections; More › Intentions holds the
list and timeline; the Energy calendar marks start, end and review days; the
daily insight adds one general line on review days; the year recap counts
them. Free for every member; account only. Decision record:
`docs/adr/0002-personal-intentions.md`; feature notes, verification and owner
decisions: `docs/intentions/README.md`.

Database: migration `20261218165230_atlas_intentions.sql` (three owner-only
tables, lifecycle and limits enforced by triggers, journal type
`reflection`). Applied to production on 2026-12-18 with the owner's
approval: before state recorded (last migration `20261218043944`, 20 journal
entries with a recorded checksum, no intention tables), a dry run in a
rolled-back transaction, then applied and read back (3 tables with row-level
security, 9 policies, 3 triggers, journal check includes `reflection`,
journal entries unchanged by checksum, no new security advisor findings). The
owner also approved the decisions in `docs/intentions/README.md`: keep
intentions until deleted, limits of 200 and 500, the lunar-cycle definition,
the privacy wording and the theme mapping.

Website (2026-12-19): `/intentions` explains what intentions are and how
they work, with five screenshots from the browser walkthrough
(`e2e/intentions.mjs`, run with `DPR=2`; images in `celestial-atlas/site/`).
It is linked from the header and footer and listed in the sitemap. At the
owner's request the footer no longer carries the operator and disclaimer
paragraph, and the home page no longer has the "About Celestial Atlas" block.
The operator is still named on the support, privacy and terms pages, and the
GeoNames CC BY 4.0 attribution remains in the app's Credits screen.

More page (2026-12-19): the five-item segment is now one Section selector;
Reading Room is second again, per the owner decision.

## Product Hunt launch (booked 2026-12-18)

- Launch "Celestial Atlas: Astrology and Tarot" (Product Hunt launch ID 1370676) is scheduled for Tuesday 22 December 2026 at 12:01 AM Pacific.
  It was prepared and booked through the Product Hunt MCP server, with the
  owner approving each saved edit and the booking.
- Saved on the launch: solo maker (the owner's account, which is also the
  hunter); topics Spirituality, Lifestyle and Android (Product Hunt has no
  Astrology topic); the Google Play listing as an extra link; pricing "Free
  options"; six gallery images; a first comment. No shoutouts and no
  program entries. No contest was open on that day.
- Gallery images: 1270x760 at 2x, built by
  `docs/store/product-hunt/gallery.mjs` from the raw Play Store captures
  (`docs/store/google-play/tools/capture.mjs`). Order: Today, Energy
  Calendar, Intentions, Birth chart, Tarot, The Atlas Report. Captions follow
  the Play listing wording; Atlas+ features are labelled as such.
- Website: the home page has a Product Hunt section (`#product-hunt` in
  `celestial-atlas/prerender.ts`) with the launch date, a link to Product Hunt and
  `celestial-atlas/site/product-hunt-today.webp`. The button uses the link from
  Product Hunt's embed code (the `/products/` address with its `utm_` tags)
  and opens in a new tab; the owner chose the site's own button over Product
  Hunt's badge image, so nothing on the site loads from Product Hunt. Its text is written for the
  days before launch: after 22 December, change it to past tense or remove it.

## Launch Supporter badge (Atlas+ code, 2026-12-19)

- Special-event codes can now be limited to Atlas+ members:
  `public.atlas_badge_codes.requires_plus` (migration
  `atlas_badge_codes_plus`). `redeem_badge_code` returns the new status
  `plus_required` to members whose `atlas_membership()` plan is not
  `premium` (any Atlas+ member counts: paying, trial, grace period,
  complimentary, administrator). That reply is not counted as a failed try and
  uses nothing. The app shows "That code is for Atlas+ members." in four
  languages.
- Owner decisions: the event `launch_supporter_2026` is named "Launch
  Supporter" (violet shield, sparkles icon) and its code is limited to 50 uses,
  Atlas+ only, with no end date. The code itself is added in production with
  `private.atlas_add_badge_code(event, code, null, null, 50, true)` and is
  not stored in this repository.
- Production (2026-12-19, with the owner's approval): before the change there
  was one event (`launch_night`, one code, two awards) and no
  `requires_plus` column. The migration was applied as version
  `20261219050000` (same as the repository file), then the code was added
  (50 uses, Atlas+ only, no window). Read-back: the event is violet with the
  sparkles icon, the code has `requires_plus` true, 50 maximum uses and 0 used,
  and `redeem_badge_code` includes the `plus_required` check. The app with the
  new message was deployed first (PR 152).
- Owner decision (2026-12-19, later): the code can be redeemed only after the
  3-day free trial, once Atlas+ is paid. Migration `atlas_badge_codes_paid`
  replaces `redeem_badge_code`: a member whose subscription is `trialing` or
  `past_due` gets `payment_pending` ("That code works once your Atlas+ free
  trial has ended and your payment has gone through.", four languages). Like
  `plus_required`, that reply is not a failed try and uses nothing.
  Applied in production on 2026-12-19 after the app (PR 155) was deployed;
  production recorded version `20261219073805`, and the repository file was
  renamed to match. Read-back: `redeem_badge_code` includes the
  `payment_pending` check; the code still has 50 maximum uses and 0 used.
- The owner's administrator account (the one `site_admin` in
  `public.admin_roles`) was given the Launch Supporter badge directly in
  `public.atlas_event_awards` on 2026-12-19, at the owner's request. It did
  not use one of the code's 50 uses.

## Your Moon and the Zodiac Wheel (live 2026-12-19)

Owner request: replace the badge-group level, and its note that the level
"never goes down", with a harder daily story in the manner of a growth
ritual. Design: `docs/adr/0003-moon-cycle-and-zodiac-wheel.md`, which also
answers the gamification concepts in the owner-supplied EDUCBA article.

- Owner choices: Moon then Zodiac Wheel; a missed day costs one night; keep
  all badges and replace only the level. Defaults for the open questions:
  passages written by Claude, nights lost from the first night, badge name
  "The Turning Wheel".
- Rules (`celestial-atlas/src/state/moon.ts`): +1 night per local day opened,
  -1 per whole day missed, Full at 28, Full lights the Sun's sign (or the
  next unlit sign) at once and holds 7 days, then a new Moon. Twelve signs
  complete a Wheel, award `turning_wheel`, and start a new ring. Sky Tasks
  open at night 9; one per quarter of the real Moon; each lights one star
  (four per sign) in the Sun's sign that day.
- Server (`supabase/migrations/20261219084426_atlas_moon_cycle.sql`):
  table `public.atlas_moon`, select-only for the owner;
  `public.atlas_moon_checkin(p_zone)` and `public.atlas_moon_task(...)`
  credit nights and stars by the server clock. Dry run:
  `__tests__/atlas-moon-migration.test.ts` (9 tests, including agreement
  with astronomy-engine on the Sun's sign for 2020 to 2029).
- App: Moon card on Badges (Moon in the Wheel, the 28 nights, phases with
  passages, Sky Task), Today strip with check-in notice and a passage sheet
  once per phase, the badge constellation moved under Badges, strings in
  four languages. All bottom sheets now close with an X (owner request).
- Deployed 2026-12-19 (owner: "Deploy and apply"). The web app went first:
  PR 157 merged as 3005f88, and the live bundle has the Moon RPCs and
  strings and none of the old level wording. Before state: no `atlas_moon`
  table, no Moon functions, last migration 20261219073805, 11 badge rows, 0
  `turning_wheel` awards. Dry run: the PGlite tests above. Applied as version
  20261219084426 (`atlas_moon_cycle`); the repository file was renamed to
  match. Read-back: RLS on; one policy (select, authenticated); table grant
  to authenticated is SELECT only; the five functions exist (the two public
  ones security definer); authenticated can execute both, anon neither; 0
  Moon rows; badges still 11; `private.atlas_sun_sign('2026-12-19','UTC')`
  returns 8 (Sagittarius). The security advisor lists the two new functions
  under "authenticated can execute SECURITY DEFINER", which is intended, as
  for `redeem_badge_code`.
- Not built: evening reminder, Moon share cards, first-view choice, Personal
  Day line in passages.
- Today layout (owner request, 2026-12-19): the Moon is its own section,
  headed "Your Moon", placed just above Your Intentions (after Card of the
  Day). Its card shows the phase as the level (for example "First Light")
  with "Night n of 28" beneath it.

## Saved to journal, journal notes, intention timeline cards (2026-12-19)

Owner request: "Change Save to Journal to a saved to journal button that
points to the saved journal entry. In journal entries add a note capability
for each. In the intention timeline view add a short summary of the addition
and a pop up card with the details of each component a user adds to their
intention".

- Saved to journal (`celestial-atlas/src/ui/SaveToJournalButton.tsx`): every
  Save to journal button (Today card of the day, Stars horoscope and
  compatibility, Numbers, Tarot, Atlas Report) becomes "Saved to journal"
  once the same reading (type, title and body) is in the journal for that
  local day (`findSaved` in `state/journal.ts`). It opens that entry in the
  Journal, which scrolls to it.
- Journal notes: each entry has an optional note (1 to 2,000 characters),
  added, edited or removed in place (`JournalNote` in `screens/Journal.tsx`).
  Signed in, the note is kept in the account through
  `supabase/migrations/20261219101840_atlas_journal_notes.sql`: an additive
  `note` column on `public.atlas_journal_entries`, a column-level UPDATE
  grant on `note` only, and an owner-only update policy for unexpired
  entries. Dry run: `__tests__/atlas-journal-notes-migration.test.ts`
  (6 tests). Order: the app selects `note`, so the migration must be
  applied before the web deploy.
- Intention timeline: each addition shows a one-line summary
  (`ui/intentionSummary.ts`) and a Details button that opens a card
  (`ui/intentionDetails.tsx`) with the full reading, rebuilt from the saved
  reference with the app's own content: horoscope sections, number meaning,
  card art and meaning, each tarot card by position, Moon phase guidance,
  placements, or the journal entry with its note. A daily horoscope is shown
  without the Moon sentence, because that depends on the Moon at viewing time
  (`horoscope(..., moonIdx: null)`).
- Checks: `e2e/intentions.mjs` now covers the timeline summary and cards,
  Saved to journal, and adding and removing a note (stubbed journal PATCH
  accepts only `note`).
- Deployed 2026-12-19 (owner: "Proceed"). The migration went first,
  because the app selects `note`. Before state: 25 journal entries, no
  `note` column, three policies (select, insert, delete), no UPDATE grant,
  last migration 20261219084426. Dry run: the PGlite tests above. Applied
  as version 20261219101840 (`atlas_journal_notes`); the repository file
  was renamed to match. Read-back: 25 entries, 0 with a note; `note` is
  nullable text; four policies (the new one for UPDATE); table grants to
  authenticated still DELETE, INSERT, SELECT, plus UPDATE on `note` only;
  anon has no UPDATE; RLS on. Then PR 162 was merged and deployed.

## Security audit of user-entered data (2026-12-19)

Owner request: audit user-entered data for escaping, code injection and
other weaknesses. Covered and found sound:

- Share pages (`/badge`, `/horoscope`, `/numbers`, `/tarot`): every query
  value is checked against fixed lists or patterns and every value in the
  HTML is escaped (`lib/share-page.ts`); redirects go to the site's own
  origin. Share links hold no birth data or member text.
- Sign-in callbacks accept only token-shaped values and always redirect to
  `/m/profile`. Contact form: strict schema, same-origin and reCAPTCHA,
  plain-text email with a fixed subject. Diagnostics: fixed values plus a
  scrubbed detail line.
- Private API routes authenticate the caller; admin routes also check the
  admin role; request bodies are size-limited and parsed with strict
  schemas. No raw SQL in server code; Supabase filters are never built
  from strings.
- Database: every member-writable text column has a length or value check;
  RLS is on for all tables; all SECURITY DEFINER functions pin
  `search_path` and use no dynamic SQL.
- App: member text (journal, notes, intentions, names) is rendered as
  React text only. The one raw-HTML path is the Reading Room, whose
  renderer escapes everything and allows only https, mailto and site
  links; its content comes from the repository. JSON-LD escapes `<`.
- Link previews in BlueDeck go through Bluesky's card service, and card
  images are fetched only from that host (no server-side request forgery).

Found and fixed (branch `claude/deck-link-safety`): a Bluesky link card's
address was shown in BlueDeck without a scheme check, so any Bluesky author
could publish a `javascript:` link card that the admin deck rendered as a
link (the app uses React 18, which does not block such links, and the
site's CSP allows inline script). The server now passes only http(s)
link-card addresses, and every outside link in a deck post goes through
`webHref` in `celestial-atlas/src/deck/logic.ts`. Tests cover both.

Not changed, for the owner to decide: the CSP keeps `'unsafe-inline'` in
`script-src`, which the website's inline scripts need. Moving to nonces or
hashes would remove that allowance. The `UPDATE/` folder holds design
reference files with `innerHTML` and `new Function`; they are not part of
the website or app build.

## Desktop dashboard (built 2026-12-19)

PR 163 (security fixes, squash 480e55e) and PR 161 (squash 99b832e) are
deployed.

Owner decisions: the dashboard uses the app's own look; it is for signed-in
members with a birth profile in a web browser at least 1200px wide
(`celestial-atlas/src/ui/useDesktop.ts`). The installed app, guests and
narrower windows keep the phone layout. Atlas+ panels show their usual
upgrade prompt to free members. Design canvas: Today (dark and light), Stars,
Journal and Energy boards; the owner chose "chart as centrepiece", more
desktop screens, a light version and filling the empty space.

Built: a left menu (`ui/DesktopNav.tsx`) in place of the tab bar, with the
five main screens, Energy, the Account sections, the Atlas Report and
Settings; and a three-column Today (`screens/DesktopToday.tsx`) with the
day's horoscope, card of the day, numbers, the natal chart wheel, the sky
positions, Your Moon, intentions, the recent journal and the report. Today
and the dashboard share `screens/todayModel.ts`; the Birth Chart tab and the
dashboard share `NatalWheel`. Browser test: `e2e/desktop.mjs`.

Not built from the design: a list of transits to the natal chart, and
transit marks on the wheel. The app has no transit-to-natal aspect
calculation, and adding one is a calculation change that needs
production-engine golden fixtures. Stars, Journal and Energy open in the
new shell at desktop width with their phone layouts; their desktop boards
are not built yet.

## Reading variety (2026-12-19)

Owner report: generic horoscopes (no account) repeated across signs, the full
horoscope was short, and compatibility readings repeated across pairs.
Measured before the change (English, one day): the 12 signs shared 5 love,
8 work and 6 wellbeing lines; 144 sign pairs shared 18 opening sentences;
144 Life Path pairs shared 4 main texts.

Changed (branch `claude/reading-variety`), text only, no calculation:

- Horoscope lines are taken from a pool turned once per period, with each
  sign in its own slot, so the 12 signs never share a love, work, wellbeing,
  focus or reflection line in the same period, and the three signs of an
  element get different openings. Pools hold at least 12 lines in every
  language (`readingVariety.test.ts`).
- The full horoscope adds a focus paragraph, a reflection question, and each
  sign's own love and work notes and an element wellbeing note. Today's card
  and the share card keep the short lines.
- Compatibility text names both signs or both numbers in its opening and
  adds a sentence for the pair's modalities. Scores and match names are
  unchanged.
- The prototype parity test now checks dates, best day, key dates, ratings,
  lucky numbers, scores and match names; the reading text deliberately
  differs from the prototype. Ratings and lucky numbers are unchanged.
- Intention details re-create a horoscope from its sign, period and date,
  so older intentions show the new wording. Journal entries keep the text
  that was saved.

Atlas+ on iPhone (web): checkout answers "Atlas+ is not available yet"
because the active $6.99 yearly price row has no Stripe price ID (open item
1). The Stripe connector reaches only the Polar Lights account, so the price
could not be created from the session.

## Reading pools ×20 (2026-12-19)

The owner asked for the reading pools to be multiplied by 20 in every
language, so that drawing the same or a similar line becomes very unlikely.

- Love, work and wellbeing lines: 12 → 240 per language (English, Spanish,
  French, German). The original 12 stay first; the 228 new lines were written
  in English and translated in the same order.
- Compatibility: every kind of sign pairing (mirror, opposite, same element,
  supporting, tense), every modality pairing and every Life Path kind now has
  20 texts instead of 1. A pairing keeps one text: `pairSlot` in
  `engine/atlas.ts` numbers the unordered pairs of each kind, so pairings of
  one kind read different texts (up to 20) and the text for a pairing never
  changes between visits. Scores and bands are unchanged.
- `BandText.body` and the modality sentences are now string arrays
  (`engine/content.ts`).
- Not multiplied (not in the request): openings, focus and reflect lines.
- Size: the chunk that holds the four language packs grew from 1.59 MB
  (388 kB gzipped) to 1.98 MB (512 kB gzipped).
- Tests: `engine/readingVariety.test.ts` checks 240 distinct lines per pool,
  20 distinct texts per compatibility kind, and that pairings of one kind use
  different texts.

## Support centre in the app (built 2026-12-19)

Owner request: a full, workflow-led support section with screenshots, process
walkthroughs, a series on building intentions, an FAQ and a searchable knowledge
base, linked from Settings as "Support". Owner instruction: do not caveat
capabilities anywhere in it (describe what the app does; no limitation disclaimers).

- Where: More › gear (Settings) › Help › Support, at `/m/support`; one guide or
  article at `/m/support/<slug>`. Readable without an account (it is in the
  `legal` set in `App.tsx`).
- Code: `celestial-atlas/src/screens/Support.tsx` (hub, article view),
  `src/support/` (types, search, topics in `content.ts`, guides and articles in
  `articles.ts`, questions in `faqs.ts`), router tab `support`.
- Content: English only, bundled with the app. 15 topics; guides with numbered
  steps and screenshots; knowledge-base articles; about 60 questions. Every label
  and behaviour was checked against the code and `src/i18n/strings.ts`. The
  hub's headings and chrome are translated in all four languages, with a note
  that the guides are in English.
- Search: client-side over titles, keywords, summaries, bodies and questions;
  every word must match (prefix match from three letters).
- Screenshots: `celestial-atlas/public/help/*.webp` (served at `/help/`), made by
  `celestial-atlas/scripts/support-shots.mjs` against the demo build
  (`npm run build`, then `npx vite preview --port 4173`) with the fictional
  sample profile used for the store screenshots. The script swaps the demo
  build's "Cancel trial" and "Demo only" wording for the production wording
  ("Manage", "Cancel anytime.") before each capture.
- Contact on the Support page: the same address as the website's support page.
- Tests: `src/support/support.test.ts` checks search, unique slugs and ids, that
  every link and related slug resolves, that every screenshot exists with alt
  text, and that the text has no dashes and no banned words.

## Free and Atlas+ limits (built 2026-12-19, live 2026-12-20)

Owner request: weekly horoscopes, the Energy Calendar's week, month and year
views, more than one intention and more tarot draws become Atlas+. Owner
decisions: a free account holds one intention in total (any status; delete it
to set another); members who already hold more keep them and cannot add new
ones; Atlas+ tarot is 10 draws in a rolling 24 hours; free tarot is one draw
in a rolling 12 hours; enforced on the server and in the app.

- Stars: Weekly and Monthly show the Atlas+ card for free members
  (`screens/Stars.tsx`).
- Energy Calendar: Week, Month and Year carry a lock and open Atlas+; free
  members see Day (`screens/Energy.tsx`).
- Intentions: `private.atlas_intention_before()` raises `INTENTION_FREE_LIMIT`
  when a non-Atlas+ account already holds one; the app checks first
  (`store.tsx` `overFreeLimit`) and opens Atlas+. The Sky Task to set an
  intention is not offered when it cannot be done (`state/moon.ts`).
- Tarot: `public.atlas_claim_tarot_draw()` records each draw in
  `public.atlas_tarot_draws` (owner-readable, rows older than 24 hours
  removed) and returns `{ok, plan, remaining, nextAt}`. Signed-out use counts
  on the device (`state/tarotLimit.ts`, key `atlas_tarot_draws`). If the
  function cannot be reached, the app falls back to the device count. The
  Card of the Day is not counted. When the limit is reached, Tarot shows the
  time of the next draw.
- Copy: paywall list (4 languages), Support guides and FAQs, website
  pricing, intentions page and support answers, Google Play listing
  (4 languages; within the 4,000-character limit), `docs/intentions/README.md`.
- Migration: `supabase/migrations/20261220100926_atlas_free_limits.sql`
  (renamed to the version production recorded), tests in
  `__tests__/atlas-free-limits-migration.test.ts`. Applied to production on
  2026-12-20 with the owner's approval:
  - Before: `private.atlas_intention_before()` md5
    `1e763fa151c2a4c1e6b255df85ce28c4` (the body in
    `20261218165230_atlas_intentions.sql`); no `atlas_tarot_draws` table and no
    `atlas_claim_tarot_draw()` function; 2 intentions, one member holding more
    than one (kept).
  - Dry run in a rolled-back transaction: table, function and trigger rule
    present; afterwards production was unchanged (same md5, no table).
  - Read-back after the apply: the trigger has `INTENTION_FREE_LIMIT`; RLS on
    `atlas_tarot_draws` with the select-own policy only; `authenticated` cannot
    insert; `anon` cannot select or execute; `authenticated` can execute the
    claim function; 2 intentions kept. The security advisor lists the claim
    function as callable by signed-in members, as intended (same as the Moon
    functions).
  - Forward recovery: in the migration's header comment.
- Paywall and member-facing copy say "multiple intentions" with no number
  (owner request, 2026-12-20); the database limit of 200 is unchanged.

## 2027 Personal Year campaign (Stage 0, 2026-12-23)

A staged brief for a "Discover Your 2027 Personal Year" campaign: Stage 0
(plan, no code), then calculator and share cards, public pages and SEO, app
integration and reflection, a marketing package, and verification. Each stage
is one PR and waits for the owner's approval. The plan is
`docs/campaigns/personal-year/plan.md`. Findings that shape the work: the
engine reduces Personal Year, Month and Day to 1 to 9 (2027 is a 2 Universal
Year, no master-number pages); the app has no analytics; the Energy Calendar
has no address of its own; App Links do not cover `/numerology`; the only
Personal Year text is one line per number. The owner approved all six
recommended decisions on 2026-12-23.

Stage 1 (built 2026-12-23, plan section 6): one shared cycles module
(`engine/cycles.ts`) used by the app and by the public calculator; Personal
Year text rewritten in reflective language in four languages (it shows on
Today, Numbers, the Energy Calendar, reports and numbers share cards); share
cards in five sizes with nine motifs at `/api/og/personal-year`; the calculator
page at `/personal-year-calculator`, unpublished (`noindex`, not linked).
Share links point to the calculator until Stage 2 builds the number pages.

Stage 2 (built 2026-12-24, plan section 7): fourteen campaign pages built from
Markdown in `editorial/campaigns/personal-year-2027/`, all drafts (`noindex`,
not in the sitemap, not linked). Each page is published by setting its date
in `published` in `src/campaigns/personalYear.ts` after the owner approves its
text and its `{Unverified}` marks are resolved (`review.md`).

Stage 3 (built 2026-12-24, plan section 8): the owner had every `{Unverified}`
sentence removed from the pages. The app shows a Personal Year card on Today
and Numbers during the promotion days, with a reflection sheet that saves to
the journal and a link that opens the Energy Calendar at January (also
`/m/today?energy=YYYY-MM`). The website calculator ends with a Google Play and
web app panel, and the home page gets a campaign block once the landing page
is published. The aggregate counter (`POST /api/campaign/count`) went live
with PR 176.

Production change, 2026-12-24 (owner approved): migration
`20261224035210_campaign_event_counts` (the repository file was renamed to
the version production recorded).

- Before: no `campaign_event_counts` table or `count_campaign_event`
  function; 56 public tables; latest migration `20261220100926`.
- Dry run: the full migration plus two counts inside one transaction, then
  rolled back. The count was 2; the browser roles had no access; nothing was
  left behind.
- Read-back:
  - columns `day, campaign, event, count`; row-level security on;
  - `anon` and `authenticated` cannot read the table or run the function, and
    the service role can run it;
  - 57 public tables.
- A live request to the route was then counted (one `calculator_result` row).
- The security advisor raised nothing about the new objects.

Stage 4 (drafted 2026-12-24, plan section 9): the marketing package is in
`docs/campaigns/personal-year/2027/` as files only: a Google Play custom store
listing in four languages with six real-screen screenshots, social posts,
video scripts, email drafts, a Reading Room article (status `drafted`) and a
measurement guide. Nothing was published, posted or sent. The two counts
already in `campaign_event_counts` for 2026-12-24 (one `calculator_result`,
one `play_click`) are test requests made while the counter was checked;
removing them needs the owner's approval.

Stage 5 (2026-12-24, plan section 10): final checks, `rollover.md` and
`final-report.md`. The browser pass found sideways scrolling at 320 pixels on
the calculator result, fixed in the campaign pages' stylesheet. Open item:
the build writes only the current campaign's pages, so before 2028 becomes
current it must write every campaign's pages (needs approval).

Then fixed (owner request "Fix the build"): the build now writes every
campaign's pages (`allPersonalYearPages`), the hub and calculator once from
the current campaign; plan section 11. Output for 2027 alone is unchanged.

Production data change, 2026-12-24 (owner approved, "Remove the two test
counts"): deleted the two test rows from `public.campaign_event_counts`.

- Before: two rows, both 2026-12-24 / `personal_year_2027`:
  `calculator_result` 1 and `play_click` 1, both test requests from the
  counter check; no other rows.
- Dry run: the delete inside a block that then raised an error to roll back.
  It reported 2 deleted and 0 remaining, and both rows were still present
  afterwards.
- Apply: the same delete, matching each row on day, campaign, event and a
  count of exactly 1, set to abort unless exactly 2 rows matched. 2 deleted.
- Read-back: 0 rows. The table, the `count_campaign_event` function and
  row-level security are unchanged.

Publication, 2026-12-24 (owner request "Publish the 2027 campaign pages"):
all fourteen pages (hub, calculator, landing page, nine number pages, monthly
guide, reflection page) dated 2026-12-24 in `CAMPAIGN_2027.published`; each
page text's `status` set to `published`; `numberPages: true`, so share links
open the number pages. The pages are now indexed, linked and in the sitemap.
The home page block follows its own dates: it appears in the first deploy on
or after 2026-12-26 (the build date decides) and the app card from
2026-12-26 in the member's local time. Tests that assumed drafts now build an
explicit draft copy; a new test checks the live configuration.

Play custom listing link, 2026-12-24 (owner request "Update the Play links"):
`CAMPAIGN_2027.playListing = 'personal-year-2027'`. The calculator's Google
Play button (calculator, landing and number pages) adds
`&listing=personal-year-2027` during the promotion dates only, keeping the
install referrer. The site's general Play links (home page, Support) still
open the main listing. Checked on 2026-12-24: Play serves the main listing for
that parameter until the owner's custom listing is approved. A one-time
scheduled task (2026-12-26 00:30 UTC) redeploys production so the home page
block appears.
Done 2026-12-26: the deployment of PR 185, built that day, already shows the
block with its link to `/numerology/2027`, so no extra redeploy was needed.

## Day Chart (built 2026-12-26)

- **Request:** the owner sent a published "current astrology chart" (New York,
  noon) and asked for a day chart on the Stars page.
- **Where:** Stars, section Day Chart (`/m/stars/day`, `screens/DayChart.tsx`).
  Free for everyone and usable without a birth chart. Shows the wheel, Sun and
  Moon signs, Ascendant, Midheaven, Moon phase, placements with houses,
  aspects (closest first) and the element and modality balance.
- **Calculation:** `dayChart(date, place)` in `engine/atlas.ts`: 12:00 local time
  in the city, equal houses, record kind `day-chart`. It shares `castChart` with
  the birth chart. `engine/dayChart.test.ts` checks it against the owner's
  reference chart (all bodies, Ascendant and Midheaven within 2 arcminutes).
  The reference uses Placidus houses, so its house numbers can differ. Chiron,
  the lunar node and Lilith are not calculated by the app.
- **City:** starts with the largest city in the device's time zone, else the
  birthplace. A chosen city is kept on the device only (`atlas_day_place`, a
  personal key, removed on sign-out).
- **Badges:** opening the Day Chart does not count towards Chart Explorer, whose
  four sections are fixed on the server too.
- **Smoke walkthrough repaired:** `e2e/smoke.mjs` still expected the free Week,
  Month and Year views (Atlas+ since PR 169) and the caveat removed in PR 166.

## Element and modality descriptions (modalities 2026-12-27, elements 2026-12-28)

- On Stars › Birth Chart and Stars › Day Chart, each element and each modality is
  a button. It opens a sheet (`ui/BalanceSheet.tsx`, from `ui/BalanceCards.tsx`):
  what it means, the chart's placements in it, its signs, strengths, challenge,
  love, work, and a lot or a little of it. Modalities add their place in the year;
  elements add an image from nature and how they mix with the other three.
- **Text:** `engine/elementText.ts` and `engine/modalityText.ts` (English), and
  `elementText` and `modalityText` in each `i18n/content/*.ts`. Sign lines are in zodiac order.
- The sheet lists the same placements the card counts, each with its evidence
  ID. A Moon whose sign is uncertain (no birth time) is in neither.

## Your Lucky Numbers (built 2026-12-27)

- **Request:** the owner asked for a daily set of general-purpose numbers.
- **Where:** a card on Today (phone and desktop) and the section Lucky numbers on
  Numbers (`/m/numbers/lucky`, `ui/LuckyNumbers.tsx`). Free, in four languages,
  with a share card and link (`/numbers?type=lucky&v=…&date=…`).
- **Rule:** `engine/lucky.ts`. Six different numbers from 1 to 49, made from the
  numerology numbers and the day of the month; the header states each one. Above
  49 counts on from 1, a repeat moves on by nine. Each number has evidence tied to
  the numerology record. `engine/lucky.test.ts` holds worked examples.
- **Wording (agreed with the owner):** call them lucky numbers or your numbers
  today. The app, captions and store text never mention lotteries, betting,
  winning, picks, draws or odds, and use no tickets or balls. Six equal numbers,
  no bonus number.
- **Star Number (2026-12-28):** the single number on each Stars horoscope was
  called a lucky number. The owner asked for a celestial name, so it does not
  conflict with these. It is Star Number, Número estelar, Nombre céleste and
  Sternenzahl; the value (1 to 9 by sign and period) did not change.
- **Idea not built:** the week ahead or saved sets in Atlas+.

## Open items

1. **Stripe:** create the USD 6.99/year Atlas+ price in the Celestial Atlas
   Stripe account, then set its ID on the inactive `commerce_plan_prices`
   row and activate it. The Stripe connector previously reached a different
   account (Polar Lights), so this was not done.
   - Then run `scripts/migrate-atlas-subscribers.mjs`: a dry run first, then
     `--apply` with approval. Steps: `docs/operations/atlas-app-launch.md`.
2. **Google Play Billing (live in internal testing, purchase not yet
   tested):**
   - App: `src/platform/playBilling.ts` with the native `PlayBilling` plugin
     (Play Billing Library 8.3.0, registered in `MainActivity.java`). It buys
     `atlas` / `yearly` (the `free-trial` offer when offered), tags the
     purchase with the hashed account id, and sends the token to
     `/api/google-play/verify`; only the server grants Atlas+. Restore,
     catch-up after sign-in and pending payments are handled.
   - Owner steps still open:
     - add a license tester and make a test purchase, then check the server
       logs (docs/android/README.md §6.6);
     - lower `play-verifier` in Play Console › Users and permissions from
       Admin to: view app information, view financial data, and manage
       orders and subscriptions;
     - delete the unused `PLAY_CATALOG_ADMIN_SECRET` in Vercel;
     - enter the review account under App content › App access;
     - optionally price BG, ET and MN.
3. **Before production on Play:** confirm that `support@celestialatlas.app`
   receives mail, and finish the store settings and questionnaires
   (`docs/store/google-play/README.md`).
4. **Reviews:** legal review of the privacy policy and terms, and
   native-speaker review of the Spanish, French and German text.
5. **Real-device tests:** the Android items listed above.
6. **Google OAuth verification:** done (approved 2026-12-08); see "What is
   live" above.
7. **Refund policy:** the support page sends website refund requests to
   the contact address without promising an outcome. The owner should
   decide a policy and add it to the support page and terms.
8. **Badges (branch `claude/badges`):** nine one-step starter badges drawn as
   shields in four groups (Practice, Journal, Tarot, Sky), plus secret
   special-event badges unlocked with a code. The owner chose one-step
   badges over Bronze/Silver/Gold tiers (2026-12-15) and asked for the
   Polar Lights shield style. Codes are checked by `redeem_badge_code` on
   the server, stored hashed, and rate-limited (ten failures an hour);
   creating events and codes is in `docs/operations/badge-event-codes.md`.
   Both migrations were applied to production on 2026-12-15 with the
   owner's approval: `atlas_badges` (recorded as 20261215145019) and
   `atlas_badge_events` (20261215145051). Before: no badge tables or
   functions existed (the change adds objects only). A dry run of both
   files in an aborted transaction on production created 6 tables and 6
   functions and left nothing behind. Afterwards: row-level security is on
   for all six tables; members can read only their own rows and earned
   events; codes and failed attempts have no member access. The security
   advisor flags `redeem_badge_code` as a signed-in SECURITY DEFINER
   function, which is intended (the same as `atlas_membership`). PR #81
   still needs "deploy" to put the app side live. Deployed later the same day
   with the shield window (#82), share cards (#83–#85) and the Launch Night
   event badge (code handed to the owner; only its hash is stored). Share
   order: Web Share API, then the `ShareCard` plugin, then the share page in
   Chrome, then download. Build 5's web view has no Web Share API, so in-app
   sharing waits for the owner's next Play upload, which includes the plugin.

9. **Store listing sync (branch `claude/support-and-listing`, 2026-12-16):**
   `docs/store/google-play/` is now the source of truth for the Play main
   store listing. `scripts/play-listing.mjs` checks the files, does a dry run
   (Play `edits:validate`, then discards the edit) or publishes only what
   differs (text per field, images by SHA-256). The workflow
   `.github/workflows/play-listing.yml` runs a dry run on pull requests and
   publishes on merge to `main`.
   - Merged as PR #97 (2026-12-16). The owner added the repository secret
     `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` (a `play-verifier` key). Dry run, then
     publish, both run by hand from Actions on 2026-12-16: full description in
     four languages, feature graphic and 8 screenshots were committed and sent
     for review. Titles, short descriptions and icon were unchanged. GitHub
     Actions cannot be started from a Claude session (the proxy blocks it),
     but job logs can be read with
     `gh api repos/nzgq4j/celestial-ledger/actions/jobs/<id>/logs`.
   - The old temporary route `/api/internal/play-listing` is gone; once the
     workflow has published once, `PLAY_CATALOG_ADMIN_SECRET` in Vercel has
     no use at all (delete only with approval).
   - Screenshots use layout A (framed phone, caption on top) on the owner's
     background art; screenshot 8 is now Badges instead of the light theme.
   - Support page rewritten for sign-in, the free plan, tarot limits,
     badges, event codes, sharing, app links, cancelling from the Current
     plan card, and a `#delete-account` section for Play's Data safety
     "Delete account URL".
   - Resolved 2026-12-17 at the owner's request: the website privacy policy
     and the in-app summary (en, es, fr, de) now say an account is needed
     (the Reading Room and legal pages stay open), describe the device copy
     that signing out removes, add badges to the data stored and deleted, and
     point deletion to More › Settings. Policy date 17 December 2026.
10. **Migration file versions (2026-12-16):** the "Supabase Preview" check
    failed on `main` with "Remote migration versions not found in local
    migrations directory": 32 files carried different version numbers from
    the ones production recorded (same names). They were renamed to the
    production versions; their contents did not change. Production was not
    changed. `recover_stale_report_jobs` had never been applied (production's
    `claim_report_job()` lacks it), so it moved to `supabase/unapplied/` to
    keep Supabase's GitHub integration from applying it automatically.
    Rule: when applying a migration through the Supabase tools, rename the
    file to the version production records.
11. **Store listing experiments (2026-12-16):** variants in
    `docs/store/google-play/experiments/` (3 screenshot sets, 3 short
    descriptions, 1 feature graphic) built by `tools/experiments.mjs`. The Play
    Developer API has no experiments endpoint, so the owner sets them up in
    Play Console; record each experiment and its result in that README. A
    winner goes live by copying it into the main listing files and merging.
    Listing update (branch `claude/play-listing-energy-badges`, 2026-12-18): the
    owner asked to publish updated screenshots and text for review, including the
    Energy Calendar and gamification. New set of 8 screenshots of the current
    design (Journal left out to make room for the Energy Calendar), a sample
    badge record on the badges screen, and new Energy Calendar and Badges and
    levels sections in all four descriptions. `tools/capture.mjs` now sets the
    sample profile, demo Atlas+ and badges in storage instead of going through
    onboarding. Merging publishes and sends the listing for review.
    Listing update (branch `claude/play-listing-intentions`, 2026-12-19): the
    owner asked to update the listing and screenshots. The owner chose to
    replace the Horoscopes screenshot with Intentions (Play allows 8). All
    eight screenshots and the feature graphic were recaptured from the current
    app; an Intentions section was added to all four descriptions (the French
    one was tightened to fit the 4,000-character limit).

12. **Bluesky posts (branch `claude/bluesky-posting`, 2026-12-16):** modelled on
    Sisma's posting, rebuilt as our own code (`docs/operations/bluesky.md`). The owner chose
    a few signs a day on a random rotation over posting all twelve daily. Daily horoscope
    posts with the portrait card; administrators (`admin_roles` `site_admin`, which is the
    owner's account only) manage it at Account › Settings › Administration › Bluesky.
    Migration `atlas_bluesky_posts` applied to production on 2026-12-16 with the owner's
    approval (recorded as 20261216083051). Before: no Bluesky tables, functions or Vault
    secret. A dry run in a rolled-back block created 2 tables and 2 functions and saved and
    read a Vault session, leaving nothing behind. Afterwards: RLS on both tables with no
    policies, no access for `anon` or `authenticated`, the service role can call the session
    functions, settings row off with 3 posts a day, no posts, no secret. The security advisor
    adds only the expected "RLS enabled, no policy" notices. Deployed as PR #101. The owner
    connected the account and made the first post by hand (Aries, 2026-12-16).
    Calendar (branch `claude/bluesky-calendar`): the screen shows a month of planned and
    posted posts; the scheduler now plans seven days ahead so the calendar shows the week.
    No database change. Deployed as PR #102; the owner then switched automatic posting on
    (4 horoscope posts a day).
    Tarot and numerology (branch `claude/bluesky-tarot-numbers`): the owner asked for a tarot
    and a numerology posting scheme and that nothing posts within 15 minutes of a previous
    post. Tarot: a card of the day (Daily Draw, upright, random deck) on a rotation of all 78
    cards. Numerology: one core number meaning on a rotation of all 59 (five types, no
    Birthday 33). Each kind has its own switch and posts a day (new kinds start off, one a
    day); the old switch stays the master switch. The 15-minute rule covers every kind and
    posts by hand, enforced in the database by `atlas_bluesky_claim` under an advisory lock,
    and planned times are kept 15 minutes apart. Migration `atlas_bluesky_kinds` applied to
    production on 2026-12-16 with the owner's approval (recorded as 20261216102338), before
    the code deploys because the new server code reads its columns. Before: settings enabled
    with 4 a day, 28 planned and 1 posted horoscope, no kind columns or claim function. A dry
    run in a rolled-back block added the 8 columns, kept all 29 rows as horoscopes and left
    nothing behind. Afterwards: tarot and numerology off at 1 a day, horoscopes on at 4, all 29
    rows `horoscope`, `sign` nullable, 6 indexes, `atlas_bluesky_claim` callable by the service
    role only (not `anon` or `authenticated`), RLS still on. The security advisor shows nothing
    new. Deployed as PR #103.
    Follow-up (branch `claude/tarot-single-card`): a one-card tarot reading (Daily Draw, in the
    app, journal and share card) no longer closes with "Taken together, the cards…", only the
    reflection line, in all four languages. Planned Bluesky posts get Post now beside Skip
    (action `publish`, same 15-minute rule; a post planned for a later day moves to today).
    No database change. The Bluesky job ran every 10 minutes (the 12:33 post on 2026-12-16 went out at 12:40), then every minute (PR #104); the owner then chose every 5 minutes, so a post goes out within 5 minutes of its time.

13. **BlueDeck (branch `claude/bluedeck`, 2026-12-16):** the owner supplied the BlueDeck PRD
    (a TweetDeck-style Bluesky deck) and asked for it on the website side, administrators only.
    The owner chose several accounts added by app password, and a first release that reads,
    posts and schedules (decks and columns, thread and profile panel, Show new, actions, a
    composer with images and alt text, scheduled posts with an Outbox reusing the 15-minute
    rule and the posting job). Served at `/deck` as a second page of the web app build, so it
    shares the app's sign-in; see `docs/operations/bluedeck.md`. Alerts (PRD M3) and
    drag-and-drop reordering are not in this release. Migration `atlas_bluedeck` adds four
    tables, the private `deck-media` bucket, per-account Vault session functions and
    `atlas_deck_claim`, and replaces `atlas_bluesky_claim` so the automatic posts and the
    deck's posts from the same account share the 15-minute rule. **Applied to production on
    2026-12-16 with the owner's approval, as version `20261216143853`** (file renamed to match).
    Before: no deck tables, bucket, functions or Vault secrets; `atlas_bluesky_claim` md5
    `7e421277…` without deck references; automatic posts planned:41, posted:2, none posting;
    last migration `20261216102338`. The dry run (the whole migration in a block that raised
    at the end) reported 4 tables, a private 1 MB bucket, the three functions, RLS on all four
    tables, no anon access, both switches off and the claim referencing the deck, and left
    nothing behind. After: the same values read back, with JPEG/PNG allowed in the bucket, no
    access for `authenticated` to the tables or session functions, and automatic posts
    unchanged (planned:41, posted:2). The security advisor shows only the expected
    "RLS enabled, no policy" notices for the four new server-only tables; no new warnings.
    Forward recovery, if ever needed: drop the four tables, the bucket and the three deck
    functions, and restore the previous `atlas_bluesky_claim` body from
    `20261216102338_atlas_bluesky_kinds.sql`.
    Deployed as PR 106. First use: a profile column was saved with a column name in its handle
    field, so Bluesky refused it ("Bluesky did not accept that."). Follow-up branch
    `claude/bluedeck-profile-column`: the Add column dialog has a separate Name field and checks the
    handle with Bluesky first; profile column settings can change the handle; an unknown handle
    now reads "No Bluesky account has that handle". The stored deck was left as it is; the owner
    fixes that column from its settings (or removes it) once the change is deployed.
    Deployed as PR 107 (the owner confirmed the original error was the handle field). PR 108,
    deployed: a post deleted from BlueDeck disappears from every column and the side panel at
    once and stays gone after a refresh ("This post was deleted." in the panel).

14. **Reading Room (branch `claude/reading-room`, 2026-12-16):** the owner supplied the
    methodology article writing guide (`docs/editorial/`, loaded from `CLAUDE.md`) and the
    editorial roadmap and publication standards (`editorial/roadmap.md`, 50 articles in 10
    pillars). Owner decisions: its own section high in the app's menu (second in More, after
    Journal), a category-based article page with search, tags and inline links between
    articles, every article on the website and also on Medium, all free. The owner will
    provide the list of articles to produce; **no article has been written yet**, so the
    Reading Room shows its empty state until the first package is published. Built: article
    packages in `editorial/articles/` (roadmap format, `metadata.yaml` read by our own strict
    YAML reader), our own Markdown renderer, static pages `/reading-room` and
    `/reading-room/<slug>` with canonical, Open Graph, social card and BlogPosting JSON-LD,
    sitemap entries, JSON for the app, and the app's Reading Room section and article screen
    (`/m/reading/<slug>`, readable without an account). The build refuses a published article
    that breaks the roadmap or writing-guide rules it can check (see `editorial/README.md`).
    Also on this branch, at the owner's request: the app's Account tab is labelled More (Más,
    Plus, Mehr), and admin pages are excluded from the sitemap by a fixed list
    (`lib/private-paths.ts`: `/deck`, `/m/bluesky`, `/api`, `/auth` and member pages) with a
    test; `/m/bluesky` is also disallowed in robots and sent with `X-Robots-Tag: noindex`.
    Before this change the sitemap already listed neither page. With five sections, the More
    menu wraps onto a second row on phones instead of scrolling (scrolling faded the last
    label below contrast minimums in the light theme). No database change.
    Deployed as PR 109. The live check found `/reading-room` serving the JSON list: Vercel
    serves a folder's `index.json` at the folder's address ahead of the rewrite. Follow-up
    branch `claude/reading-room-index`: the list is `/reading-room/articles.json`, the slugs
    `index` and `articles` are refused, a test checks that no index file is written, and the
    copy step clears the old Reading Room output before copying. Owner decisions after
    deploy (2026-12-16): keep the `/reading-room` address; keep the Reading Room link in the
    website header and footer; publish every article in English, Spanish, French and German
    (English is the source, approved first; each translation is reviewed before publication).
    The translated pages are not built yet; proposed addresses are `/es/reading-room/<slug>`
    (and `/fr/`, `/de/`) with `hreflang` links, English unprefixed. The website pages are
    English only; the app is translated. The Support, Privacy and operations docs now name
    the More menu and its Settings gear instead of "Account". Medium's canonical-link support must be checked
    against Medium's help pages when the first article is republished.
15. **More menu settings and Manage Atlas+ (branch `claude/more-settings-gear`, 2026-12-16):**
    at the owner's request, Settings moved out of the More menu's segment to a gear button at
    the top right of the More page (the segment now holds Journal, Reading Room, Charts and
    Badges on one row), and the account email in Settings sits under its "Email" label at full
    width instead of squeezed beside it. Manage Atlas+ did nothing for the site administrator:
    that account's Atlas+ comes from the `site_admin` role, with no subscription and no billing
    customer, so `/api/app/portal` answered 404 and the app dropped the error. The portal now
    answers 409 `ADMIN` ("Your Atlas+ comes with your administrator role. There is no billing
    to manage.") for a site administrator without a billing customer, and the app shows any
    Manage error as a toast. No database change.
16. **CA-001 draft (branch `claude/ca-001-methodology`, 2026-12-16):** the owner supplied the
    roadmap again and asked for the first article, to be approved before the next. Wrote the
    methodology research note (`docs/editorial/methodology-facts.md`) from the code and the CA-001
    package (`editorial/articles/ca-001-how-astrology-readings-work/`, status `drafted`, not
    published). Findings that shape the article: readings are calculated on the device from
    pre-written templates; no language model writes any reading (the model setting in
    `lib/admin/settings.ts` is unused); no weighting or reconciliation of placements; Sun-sign
    horoscopes are chosen per sign and date by a seeded generator, the same for everyone with
    that sign; `docs/daily-reading/`, `docs/weekly-reading/` and the system overview describe the
    earlier website, not the app. Sources were cited only when read (Carlson 1985 and Forer
    1949 could not be read and are not cited). The publish guard now also catches
    `{Unverified: note}` marks. Waiting on the owner: an AI-drafting note, the
    horoscope disclosure, the origin of the reading text, sources for the marked general
    claims, and the feature image (no image tool used). Translations follow approval.
    2026-12-17: the owner set the byline (name plus affiliation "Celestial Atlas"); article
    metadata gained an optional `author.affiliation`, shown after the name and given to search
    engines as the author's organisation.
    2026-12-17 (sources): every `{Unverified}` mark resolved. Sources read and cited: MacTutor
    (Ptolemy's observation years), Astronomy Engine's JavaScript documentation and the Swiss
    Ephemeris documentation (equinox, sidereal zodiac, house systems), Cafe Astrology
    (Mercury, Virgo, Neptune) and Numerology.com (Chaldean system). The claim about printed
    ephemerides was removed because no readable source was found. The owner confirmed that
    David Daniel, Lead Researcher, wrote the app's reading text. A trial build with the draft
    set to published reports no errors; the package stays `drafted` until the owner approves.
    The byline now carries the title: `author.title` ("Lead Researcher") is shown as
    "David Daniel - Lead Researcher at Celestial Atlas" and given to search engines as `jobTitle`.
    2026-12-17: published on the owner's instruction, with no AI-drafting note and the
    horoscope and engine wording as written. No feature image yet (the build allows it); the
    link to CA-006 shows as plain text until CA-006 is published. Medium and translations next.
    2026-12-17: feature image added, an original vector illustration drawn in code
    (`editorial/tools/ca-001-feature-image.mjs`, rendered with sharp; no outside image service).
    `images/` holds the served webp and social card; `media/` holds the master and other crops.
    2026-12-17: rewritten in plainer language (PR 120), then line-edited (PR 121). Later that
    day the owner withdrew CA-001 and replaced it with an article they supplied as a Word file,
    CA-051 "Beyond Your Sun Sign: Three Pillars of Your Birth Chart"
    (`editorial/articles/ca-051-sun-moon-rising-signs/`, `/reading-room/sun-moon-rising-signs`).
    CA-001 has `status: withdrawn` (not built) and its old address redirects permanently to the
    new one (`next.config.ts`). CA-051 is published as supplied; its citations came with the text
    and were not opened here (they include Carlson 1985 and Forer 1949, which could not be read
    earlier). It reuses the CA-001 feature image. CA-051 sits outside the CA-001 to CA-050 list.
    2026-12-17: cross links with popup cards. `[text](link:key)` in article.md, with the card's
    kind, meta, title, summary and url under `links:` in metadata.yaml (`reading-room.ts`
    validates them; an unknown key stops the build). Published-article links get cards
    automatically. Website: inline script and CSS in `prerender.ts` (hover/focus, tap then tap).
    App: `ReadingArticle.tsx` shows the card on tap; app addresses open that screen. CA-051 now
    links every citation and three app terms.
    Owner's correction the same day: the card shows on hover only; a click or tap always follows
    the link (website: new tab; app: that screen or the browser).

- **Screens open at the top (2026-12-29):** every screen shares the shell's one `IonContent`, which kept
  the last screen's scroll position, so a tab button could open a screen near its bottom. `store.tsx`
  (`scrollScreenToTop`) now returns it to the top on every route change, on Back, and when the open
  screen's own button is tapped. `smoke.mjs` and `desktop.mjs` check it.

- **Journal entries stay open (2026-12-30):** `Journal.tsx` gave the entry list a value only for an
  entry opened from elsewhere, so any update to the screen closed an entry the member had tapped open:
  earning Second Look, or saving a note. The screen now keeps track of the open entry itself.
  `e2e/journal.mjs` checks it.

- **Metal badges (January 1, 2027).** Badges are drawn as 3D metal medals with the app's own WebGL 2 code
  (no library): `src/ui/badgeRelief.ts` (shapes), `metalBadge.ts` (drawing, cached stills),
  `SpinningBadge.tsx` (the badge window). Flick, drag, tap, Enter or the arrow keys turn it; with reduced
  motion it turns over at once. Devices without WebGL 2 keep the flat shield. The back of an earned badge
  carries the member's first name and date, on the device only; share cards never carry the name. The card
  made on the device shows the medal; the link preview picture (`app/api/og/badge`) uses
  medals drawn ahead into `celestial-atlas/share-art/badges` by `scripts/badge-medals.mjs`; run that again when the
  medal's look, a badge icon or a colour changes.
  Fixed on the way: `tintIcon` wrote `stroke-width` twice for some icons, so the Personal Cycles share card
  could not be drawn.

- **Badge wording (owner, January 1, 2027).** Do not say that a badge stays once it is earned, or any
  equivalent ("nothing to lose", "no streaks to keep", "your level never goes down"). It is assumed.
  Removed from the Badges screen and store listing in all four languages, the badges help article, the
  "Can I lose a badge?" FAQ, the website FAQ and the screenshot captions. `smoke.mjs` fails if "once
  earned" returns to the Badges screen. The rule itself is unchanged: earned badges are kept.
  Still to recapture, because the old wording is in the picture: `phone-08-badges.png` (and its
  copies under `experiments/`) and the help image `scr-badges-groups.webp`.

## Tests and checks

- **Full check:** `npm run verify` at the root runs the server typecheck,
  lint and tests (including the PGlite migration dry run), the app tests and
  the build.
- **Browser walkthroughs** (build, then `npx vite preview --port 4173`):
  - `celestial-atlas/e2e/smoke.mjs`: every screen, dark and light, with axe
    checks.
  - `celestial-atlas/e2e/journal.mjs`: journal entries stay open when the app updates.
  - `celestial-atlas/e2e/signin.mjs`: build with
    `VITE_SUPABASE_URL=https://auth.test VITE_SUPABASE_PUBLISHABLE_KEY=test`;
    stubbed Supabase. Covers the account gate (stored guest data deleted,
    no tabs while signed out, legal pages readable).
  - `celestial-atlas/e2e/charts.mjs`: same stub build, with a signed-in
    Atlas+ member; ends with sign out (device data removed).
  - `celestial-atlas/e2e/bluesky.mjs`: same stub build; the Bluesky screen for an
    administrator and its absence for a member (`CARD_PNG` may point to a card image).
  - `celestial-atlas/e2e/intentions.mjs`: same stub build, with in-memory
    intention tables; sets, reflects, pauses, continues and releases an
    intention, with axe checks, and checks sign-out clears device data. It
    also opens the timeline detail cards, uses Saved to journal and adds and
    removes a journal note.
