# Session record: Celestial Atlas build (cloud session)

- **Session:** `session_01VVoEA5dBF4Ya9tyf8VtwJv` ("CelestialAtlas Build"),
  https://claude.ai/code/session_01VVoEA5dBF4Ya9tyf8VtwJv
- **Dates:** 2026-11-24 to 2026-12-04 (Android Studio notes updated 2026-12-04)
- **Branch:** `claude/fervent-pasteur-l9k3hc`. Its pull requests, the latest
  being nzgq4j/celestial-ledger#23, were squash-merged to `main`.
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
- **Writing style:** professional and plain. Do not use the word "paradox".
  Report failures honestly and do not change instructions unilaterally.

## What is live (as of 2026-12-04)

**Website and app.** www.celestialatlas.app serves the Celestial Atlas app;
the apex domain redirects to www.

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
- **Languages:** English, Spanish, French and German.

**Sign-in**

- **Web:** email and password, with Create account on its own screen and
  Forgot password?, plus **Continue with Google** on both screens.
  One-time-code sign-in was removed.
- **Android app:** Google only. It opens Google in a Custom Tab and returns
  through `com.celestialatlas.app://auth-callback`.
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

**Push notifications** (see `docs/operations/push-notifications.md`)

- **Delivery:** Web Push for the website and the iPhone home-screen app;
  Firebase Cloud Messaging for Android, built with `npm run build:android`.
- **Content:** the app composes 14 days of insights on the device. No birth
  data reaches the server.
- **Dispatch:** `/api/internal/push-dispatch` runs every 10 minutes.

**Supabase** (project `jyguyvpbstskpuwqwrok`)

- **Migrations applied, with approval:**
  - `atlas_app_backend` (2026-11-25);
  - `atlas_push` (2026-11-25);
  - `atlas_plus_saved_charts` (2026-11-26).
- **Saved-chart allowance** (`plan_capabilities`, `birth_profiles.saved`):
  free 1, legacy "personal" 2, premium (Atlas+) 8. A trigger enforces it on
  insert.
- **Auth:** email provider and Google provider enabled.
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
- **The $6.99/year Atlas+ price row** exists but is **inactive**, with no
  Stripe price ID yet. The Play migration (open item 2) activates it for
  Google Play once approved.

**Vercel production variables set in this session** (names only):
`WEB_PUSH_VAPID_PUBLIC_KEY`, `WEB_PUSH_VAPID_PRIVATE_KEY`, `WEB_PUSH_SUBJECT`,
`NEXT_PUBLIC_WEB_PUSH_PUBLIC_KEY`, `PUSH_ADMIN_SECRET` and
`FIREBASE_SERVICE_ACCOUNT_JSON` (added by the owner). The server's full list is
in the README's Environment section.

**Firebase:** project `com-celestialatlas-app` with Android app
`com.celestialatlas.app`.

- `google-services.json` stays only on the developer's machine, at
  `celestial-atlas/android/app/`, and is git-ignored in every folder.
- A copy was committed once at the repository root and removed in
  nzgq4j/celestial-ledger#17; it remains in git history. It is client configuration, not the service account
  key.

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
  npm run build:android
  npx cap sync android
  ```
  Then press Run in the `celestial-atlas/android` window.
  - `npm run build:android` reads `celestial-atlas/.env.android`, which is
    committed and holds only public values:
    - the Supabase URL and anon key, so sign-in and sync work;
    - the API base `https://www.celestialatlas.app`;
    - push turned on.
  - It first checks that `android/app/google-services.json` belongs to
    `com-celestialatlas-app` / `com.celestialatlas.app`, and stops with a
    message if it does not.
  - A plain `npm run build` makes a device-only app with no sign-in, as on
    2026-12-06 when the phone build was made without these settings.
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
  1. Put `versionCode=N` in `android/gradle.properties`, locally only, with N
     above the last Play upload.
  2. Use Build › Generate Signed App Bundle with the existing upload keystore.
- **Not yet verified on a real phone:**
  - Android push delivery;
  - Google sign-in through the Custom Tab;
  - the Google-only sign-in window;
  - status-bar colours in the light theme.

## Open items

- **Google Play listing (starter set, 2026-12-07):** `docs/store/google-play/`
  has 8 captioned phone screenshots, the feature graphic and app icon, the
  listing text in four languages (`listing.json`), suggested store settings
  and a draft data-safety summary. Use it for testing tracks until Play
  Billing is connected (item 2).

1. **Stripe:** create the USD 6.99/year Atlas+ price in the Celestial Atlas
   Stripe account, then set its ID on the inactive `commerce_plan_prices`
   row and activate it. The Stripe connector previously reached a different
   account (Polar Lights), so this was not done.
   - Then run `scripts/migrate-atlas-subscribers.mjs`: a dry run first, then
     `--apply` with approval. Steps: `docs/operations/atlas-app-launch.md`.
2. **Google Play Billing (code done 2026-12-07, not yet live):**
   - App: `src/platform/playBilling.ts` with the native `PlayBilling` plugin
     (Play Billing Library 8.3.0, registered in `MainActivity.java`). It buys
     `atlas` / `yearly` (the `free-trial` offer when offered), tags the
     purchase with the hashed account id, and sends the token to
     `/api/google-play/verify`; only the server grants Atlas+. Restore,
     catch-up after sign-in and pending payments are handled.
   - Database: migration `20261207090000_atlas_plus_google_play.sql` links the
     $6.99 yearly row to `atlas` / `yearly`, activates it, and lets an active
     price have a Play product instead of a Stripe price. Needs approval to
     apply.
   - Owner steps (docs/android/README.md §6.2, §6.4–6.6): set `atlas` /
     `yearly` to US$6.99 with a 3-day `free-trial` offer and deactivate
     `monthly`; Play Developer API service account and
     `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` in Vercel; RTDN Pub/Sub; license
     testers; upload an internal-testing build.
3. **Reviews:** legal review of the privacy policy and terms, and
   native-speaker review of the Spanish, French and German text.
4. **Real-device tests:** the Android items listed above.

## Tests and checks

- **Full check:** `npm run verify` at the root runs the server typecheck,
  lint and tests (including the PGlite migration dry run), the app tests and
  the build.
- **Browser walkthroughs** (build, then `npx vite preview --port 4173`):
  - `celestial-atlas/e2e/smoke.mjs`: every screen, dark and light, with axe
    checks.
  - `celestial-atlas/e2e/signin.mjs`: build with
    `VITE_SUPABASE_URL=https://auth.test VITE_SUPABASE_PUBLISHABLE_KEY=test`;
    stubbed Supabase.
  - `celestial-atlas/e2e/charts.mjs`: same stub build, with a signed-in
    Atlas+ member.

## TikTok photo posts and the January challenge (December 31, 2026)

- Photo posts (carousels) are made by `docs/social/tiktok/tools/lib/photo-post.mjs`. Words stay in the
  middle 780 pixels, because TikTok's buttons cover the right edge (from about x = 940).
- "31 Cards with Daisy": the goal is 5,000 followers by January 31, 2027. The launch post and the
  still cards for January 1 to 7 are made, and the daily videos below replace the rest. The
  Sunday follower counts are not made; January 31 closes the series with The World.
- The launch post promises: 1,000 followers, Daisy answers tarot questions in a video; 2,500, a vote
  on her next video; 5,000, a vote on the theme of the next deck.

### Daily chart, number and card video (January 2027)

The owner asked for one daily post that combines the chart, the number and the
tarot card, with Daisy's voice. She is on camera only in two reusable
clips (`series/daily/`): a three-second opening, and a seven-second closing in the
owner's words that asks for 5,000 follows this month. The owner wants no Daisy on screen in the body.
`posts/daily-jan-1/` is the sample, made with `tools/lib/daily.mjs`; the other days wait for the owner's
approval of it. It is meant to replace the single daily photos.

The owner heard "click button" in the first closing recording: "that" ran into
"click". The word checker still reported "that", so a transcript does not prove a
word is audible. A second recording with "THAT" stressed was rejected as far too
emphatic: the owner wants a seamless "click that button" in a natural cadence. Write
the line in plain lower case, with no pause or emphasis tag, and let the owner approve
the voice before paying for a camera clip. The owner chose the natural reading now in
`series/daily/close.*`.

January 1, 2 and 5 to 31 are finished (`posts/daily-jan-*`). January 3 and 4 have only
Daisy's chart briefs (`posts/daisy-jan-3` and `daisy-jan-4`). Captions
mention the 5,000 follower goal and use #5KChallenge, at the owner's request, in
place of #dailytarot so that each post stays at five hashtags. Cards used so far:
Ace of Wands, Six of Cups, The Hermit, Eight of Pentacles, Strength, Two of Swords,
The Sun, The High Priestess, Three of Pentacles, Temperance, The Fool, Six of Pentacles, The Star, Eight of Wands, Seven of Pentacles, Two of Cups, Ten of Cups, Ace of Swords, Two of Wands, Three of Cups, Nine of Cups, The Moon, Six of Wands, Ten of Wands, The Magician, Two of Pentacles, Justice, Nine of Pentacles, Six of Swords, Queen of Pentacles, The World. The same daily recording cost 220 to 260 ElevenLabs credits through January 21 and 430 to 500 from January 22 (recorded January 1).

### Daisy's January story (full motion)

`posts/daisy-january-story/`: the first Daisy video with a real camera move. The owner asked for
color Daisy with the ponytail, a white top and dark green jacket, a three-quarter start, a slow pan,
level eyebrows and a dark granite wall. Method, about 15,000 ElevenLabs credits for 16 seconds: a
portrait as the start frame, Gemini Omni Flash 1.2 for the shot (9,591 for 15 seconds at 1080p), then
Eleven Lipsync with the Fiona voice (4,840). Seedance 2.5 was priced at 60,490 (720p) and 142,840
(1080p) for 18 to 19 seconds. Eleven Lipsync returns 24 fps and drops every fifth frame of 30 fps
footage; `tools/smooth-lip-match.py` puts that right.
The generated shot also jumps at 7.4 and 15.2 seconds. Smoothing those jumps stretched the granite
wall, which the owner noticed; the owner chose to cover both places with chart, number and card pictures.
Check textured backgrounds at high contrast before sending a video.

**Decided January 1, 2027:** the owner is not making the January 3 and 4 number and card videos. Do not offer them again.

### Ask the Atlas (sample, January 1, 2027)

The owner wants a question-answering globe as a Celestial Atlas feature: the answer rises out of dark
purple liquid behind a fixed round window. Decisions: no Magic 8 Ball name, look or wording; no
definitive "no" (and no flat "yes", since the app cannot know the question); no prediction or reflection
wording on screen. Proposed and not yet confirmed: the name, the 20 answers, free for everyone, beside
Tarot. `docs/ask-the-atlas/src.html` is a stand-alone sample; `build.sh` adds the
typefaces and writes `sample.html`. It is one live WebGL drawing, so answers and translations are text, not
clips. Nothing is in the app yet. Before release: a trademark check of the name, and a test on real phones.
The owner called the look "Perfect". The sample now has the 20 answers and sounds made in code, with a
sound button. Every answer comes up once before any repeats.

**Live in the app since January 1, 2027** (nzgq4j/celestial-ledger#201, merge b29d16d). The owner kept the
name after seeing the note below. A follow-up is live too (nzgq4j/celestial-ledger#202, merge 2fd9e59):
it keeps the answer when a phone takes the drawing away. Read review comments before
merging; that one was only seen at the merge. Screen `/m/ask`, free, no account
needed, opened from a card on Tarot and from the desktop menu; four languages; shake, sounds, share card,
`/ask` link page and preview; notes in that branch's `docs/ask-the-atlas/README.md`. The name is not cleared:
a web search found no registered "Ask the Atlas", but the astrology app Sign Atlas has a feature called
"Ask Atlas". Official trademark registers were not searched. Not tested on a physical phone. Opening `/ask`
links in the Android app needs a new store release (manifest line added).

**Open: Vercel's firewall challenges some requests.** After the release, an automated browser got "403" on some
`/assets/` files, with the header `x-vercel-mitigated: challenge`. Whether real visitors get it is not known:
this session's Vercel connection cannot read the firewall settings or metrics. The owner can see it on the
project's Firewall page in Vercel.

### Daisy introduces Ask the Atlas (January 1, 2027)

`posts/daisy-ask-the-atlas/`: 34 seconds, finished. The owner chose the look (short bob, black sleeveless top,
modern suburban backyard by day), an opening where she is frustrated with a text on her phone, and a closing
where she stands square to the camera. Full motion worked best with the picture wired as `start_frame`, the
camera told to stay still and the spoken words in the prompt: no jumps and no background distortion. Cost:
about 640 credits a second for the shot and 300 a second for the lip match.
The owner sent back the first closing: her head bounced after the last word, and her arms hung at her sides. The
bounce came from the video model speaking more slowly than the recorded voice. For every lip-matched shot, compare
where speech ends in the shot and in the voice track; `tools/fit-closing-to-voice.py` lines them up. Prefer a
natural arm pose (here loosely folded) to arms at her sides.

## María, Daisy's Spanish-language counterpart (January 2, 2027)

- The owner asked for María: Spanish, friendly, Mexico City accent. First video: `posts/maria-big-three`,
  the counterpart of `daisy-big-three`. She is shown in color.
- Voice: ElevenLabs "Adri Chilanga" (`z1ngDYs2H24Xsd8ts3az`), Eleven v4, chosen by the owner as lower and
  calmer than "Pamela". Her videos are dark green and gold (`theme`), not purple.
- Scripts are written for Mexican Spanish, in the tú form, not translated word for word.
- `tools/lib/big-three.mjs` now holds the scenes for both languages; each video's tool holds its words.
- The owner confirmed that María is a generated persona, not a real person. First video finished January 2, 2027.
  The owner preferred the first, lighter of two dark greens; keep it.
- Talking footage costs 606 credits a second, so film only the seconds where she is on screen and put them
  back in place with `tools/place-talking-parts.py` (18,178 credits instead of about 26,700).
- In her on-screen times, set "a. m." and "p. m." with a hair space (`\u200a`), not a full space.
- To fix words on screen in a finished video, redraw only the scenes affected (`--still`) and join them in at the
  key frames with a stream copy; the sound and every other frame stay identical.
- Her opening and 5,000-follower closing are finished in `posts/maria-cta` (7,271 credits). The owner wants "las
  estrellas juntos" said as one thought, with no pause before "juntos", unlike Daisy's closing.
- Her photo post for the 5,000-follower challenge is `posts/maria-5000` (Spanish, green, same follower rewards as Daisy's launch post, at the owner's request). `photoPost` now takes a background color.
- Her dailies for January 1 to 14 are `posts/maria-jan-1` to `-14` (3 and 4 are in Spanish only). `lib/daily.mjs` now takes a host: pass `MARIA` from
  `lib/maria.mjs` for Spanish words, green, Mexico City time and her clips in `series/daily-es`. Daisy's days are
  unchanged. A new day needs only its recording (about 490 credits a take); no filming.
