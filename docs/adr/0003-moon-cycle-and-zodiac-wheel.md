# ADR 0003: the Moon Cycle and the Zodiac Wheel

Status: accepted 2026-12-19; built on branch `claude/moon-cycle-design` (see "Build status")
Date: 2026-12-19

## Context

The Badges page shows a level that is a Moon phase (New Moon to Full Moon),
set by how many of the nine badge groups have at least one badge
(`levelOf` in `celestial-atlas/src/state/badges.ts`). It does not depend on
daily use and never goes down, so it gives no reason to come back on any
particular day.

The owner asked for a progression that:

- tells a story, in the manner of a growth ritual where each day adds a
  visible step (the reference was a tree that gains a ring per day of use,
  loses one ring per missed day, and holds its final state for 7 days);
- is harder to reach than the current badge structure;
- brings members back in a way that is beautiful and tangible.

Owner choices (2026-12-19):

1. Story: a daily Moon that waxes over 28 nights, and a Zodiac Wheel lit
   one constellation per Full Moon.
2. A missed day costs one night.
3. The 28 badges and every earned badge stay; only the level is replaced.
   The note "Your level grows as you explore... It never goes down." was
   removed on 2026-12-19.

The owner also asked that the design cover challenges, feedback loops,
personalization and related elements described in "Gamification" by Surendra
Kumar (EDUCBA, reviewed by Shamli Desai), which the owner supplied as text.
The article's core concepts are game mechanics, game dynamics, motivation,
feedback loops, progression, challenges and goals, narrative, social
interaction, personalization, and rewards. Its listed risks include
long-term engagement decay, diverse user preferences, the overjustification
effect (extrinsic rewards weakening intrinsic motivation), ethical concerns,
data privacy, gamification fatigue, and measuring effectiveness. Each section
below names the concept it answers.

Product rules that bound the design (`AGENTS.md`, session record):

- Astrology is symbolic reflection. Nothing in the story predicts events.
- No badge or progression step may require Atlas+.
- Minimize birth data; keep it out of logs, analytics and public metadata.
- Recovery language: no shame, blame or inevitability.
- Moon and sky facts come from the engine (astronomy-engine), never from text.

## Decision

### 1. Narrative: Your Moon (progression, narrative)

Each member has a Moon of their own. It begins dark, at Night 0.

- The first time the app is opened on a local calendar day, the Moon gains
  one night.
- For each whole local day with no visit, the Moon loses one night. It never
  falls below Night 0.
- At Night 28 the Moon is Full and lights its constellation on the Zodiac
  Wheel at once. It stays Full for 7 days whether or not the member visits.
- The first visit after the 7 days begins a new Moon at Night 1.

A cycle therefore takes at least 28 consecutive days of visits plus the
7-day hold, and twelve cycles take at least 420 days. Every step depends on
returning day after day, which no part of the current badge structure
requires.

The Moon passes through eight stages, one every four nights:

| Nights | Stage           |
| -----: | --------------- |
|      0 | New Moon        |
|    1-4 | First Light     |
|    5-8 | Waxing Crescent |
|   9-12 | First Quarter   |
|  13-16 | Waxing Gibbous  |
|  17-20 | Bright Gibbous  |
|  21-27 | Nearly Full     |
|     28 | Full Moon       |

Each stage has a short passage of our own writing, shown when the stage is
reached and kept on the stage list afterwards, as in the reference design.
The passages draw on traditional lunar symbolism (beginning, building,
decision, refinement, culmination). They state it as convention, not as a
claim about the member, and they quote no outside source. They are written
in all four app languages and reviewed with the badge texts.

The image is the existing `MoonPhase` drawing (`ui/BadgeLevel.tsx`), which
already draws any lit fraction. The lit part grows by 1/28 each night, so
every visit changes the picture.

Copy for a missed day states the fact plainly: "Your Moon waned 2 nights
while you were away. Night 7 of 28." It does not reassure, scold or guess why
the member was away.

### 2. The Zodiac Wheel (long-term progression, rewards)

A ring of the twelve zodiac constellations sits around the Moon on the
Badges page and starts dark.

- Each Full Moon lights one constellation: the sign the Sun
  occupies (tropical, from the engine) on the day the Moon became Full. If
  that sign is already lit, the next unlit sign in zodiac order is lit
  instead.
- The order of the Wheel is therefore the member's own calendar, and twelve
  Full Moons always complete it.
- Lighting a constellation opens its chapter: the sign's traditional themes
  from the app's existing sign content, framed as a reflection for that
  season of the member's year. This rewards with content and meaning, not
  points (answering the overjustification risk).
- A complete Wheel earns a new badge, "The Turning Wheel", and starts the
  Wheel again with a second ring drawn outside the first, so the picture
  keeps growing.

The Wheel uses only the Sun's sign on dates the member visited. It needs no
birth data.

### 3. Sky Tasks (challenges and goals, adaptive challenges)

The real Moon's four quarters (New, First Quarter, Full, Last Quarter, from
the engine) divide each lunar month into four windows of about seven days.
Each window offers one Sky Task, shown on Today and the Badges page.

- Tasks use features every member has: set or review an intention, draw a
  card and save a line to the journal, read a Reading Room article, open a
  part of Stars or Numbers, reopen an old journal entry.
- The task suits the window. New Moon windows lean on setting intentions,
  Full Moon windows on review, and Last Quarter windows on release and
  reflection.
- Tasks adapt. Among the tasks that suit the window, the app prefers one the
  member has not done, or one from a badge group they have not explored. A
  member with an active intention gets tasks connected to it.
- Each completed task lights one star in the constellation of the sign the
  Sun is in that day, at most one star per quarter window. A constellation
  lit by a Full Moon shows in gold outline; with all four of its stars it is
  complete and filled in gold. Stars are optional depth for the
  most engaged members. They never cost nights and never block a Full Moon.
- No task can be completed by opening the app alone, and none requires
  Atlas+.

### 4. Feedback loops

Immediate:

- On the day's first open, the Moon on Today gains its night with a short
  fill animation and the line "Night 9 of 28 · First Quarter". Reduced-motion
  settings show the final state without animation.
- A new stage shows its passage once, in a sheet over Today.
- A completed Sky Task lights its star with the same treatment.

Ongoing:

- The Badges page shows the Moon, the stage list with reached passages, the
  Wheel, and the current Sky Task.
- When the member returns after missed days, Today states the nights lost
  and the current night, once.

Reminder:

- One evening reminder, off by default, using the existing notification
  settings and their chosen time: "Your Moon is at Night 12. Open the Atlas
  to keep it waxing." It is sent only on days without a visit, never more
  than once a day, and not during a Full Moon hold.

### 5. Personalization

- The Wheel's order follows the member's own Full Moons through the year.
- Sky Tasks favor what the member has not yet explored and connect to their
  active intention.
- Stage passages can carry the member's Personal Day number (already
  calculated on the device by the numerology engine) as one line of
  context.
- The reminder uses the member's existing notification time.

Members can choose between the Moon and the badge collection as the first
view on the Badges page, to serve members with different motivations
(diverse user preferences).

### 6. Social interaction (opt-in sharing only)

- A Full Moon, a lit constellation and a complete Wheel each get a share
  card in the existing share card style and share flow.
- There are no leaderboards, public profiles, member counts or comparisons
  between members. Night counts reveal how often a person uses the app, and
  ranking them would conflict with the privacy and ethics rules.

### 7. Ethics and fatigue

- No points, currency, purchases or Atlas+ gate on any part of the story.
- One reminder at most, off by default.
- No copy implies obligation, failure or a consequence beyond the stated
  loss of a night.
- The crisis flow and recovery rules are unaffected; nothing in the story
  refers to recovery.
- Rollout is gradual (fatigue): Sky Tasks appear after the member reaches
  First Quarter for the first time, and the Wheel appears after the first
  Full Moon.

### 8. Data, integrity and sync

Night credit must be hard to fake, or it cannot be harder to earn than the
badges.

- Signed-in members: a server function `atlas_moon_checkin(p_zone text)`
  works out the local day from the server clock and the member's time zone.
  It applies lost nights, adds tonight, handles the Full Moon hold and the
  Wheel, and returns the new state. Changing the device clock has no effect.
- Signed-out members: the same rules run on the device (pure functions in
  `state/moon.ts`), stored locally. Device progress is never uploaded: once
  signed in, the account's Moon (credited only by the server) is the one
  shown, so a device copy cannot raise the server's record.
- Storage: a new table `public.atlas_moon` (migration
  `20261219084426_atlas_moon_cycle.sql`, additive only) with `nights`,
  `last_day`, `full_until`, `wheel_signs`, `wheel_rounds`, `sky_stars`,
  `task_window`, `tasks_done` and `tasks_open`. Members can select their own
  row and have no insert or update rights; only the two functions write it.
  The server's Sun sign comes from a low-precision solar formula, checked
  against astronomy-engine for every day from 2020 to 2029 in the migration
  tests. No birth data is stored.
- Existing members start at Night 0 when the feature is released. Past
  check-in days are not converted, so the starting point is the same for
  everyone.

### 9. Measuring effectiveness

The app code contains no product analytics, and this design adds none. Effectiveness
is measured from aggregate counts on `atlas_badge_progress`, read by the
owner without personal fields:

- share of active members at each stage;
- Full Moons completed per month;
- share of members with a visit on a given day who visited the previous day
  (before and after release);
- reminder opt-in rate (from notification settings, if synced) and Sky Task
  completion per window.

The thresholds (28 nights, one night lost per day, 7-day hold, tasks
unlocking at First Quarter) are constants in one module, so they can be
tuned after release without a schema change.

## Consequences

- The Moon becomes a daily practice: about a month of steady visits to
  reach Full, and a year or more to complete the Wheel.
- The badge collection is unchanged. The Moon-phase level by badge group is
  retired; its stage names move to the new story.
- New work: `state/moon.ts` with tests, the server function and migration
  (production apply needs owner approval, a recorded before state, a dry run
  and a read-back), Today and Badges UI, the passages and tasks in four
  languages, share cards, the optional reminder, and a session record entry.

## Open questions for the owner

1. Stage passages: about 8 passages × 4 languages, written by Claude for the
   owner's review, or supplied by the owner.
2. Whether a missed day during the first four nights should also cost a
   night (as specified), or whether the Moon starts losing nights only after
   First Light.
3. The new badge's name, "The Turning Wheel", and whether completing a
   constellation's stars should also earn a badge.

## Build status (2026-12-19)

Built and tested: the rules (`state/moon.ts`), the migration and server
functions with PGlite tests, the Badges page card (Moon in the Wheel, the
28 nights, the phases with passages, the Wheel and the Sky Task), the Today
strip with the check-in notice and the once-per-phase passage sheet, Sky
Tasks wired to intentions, the journal, the Reading Room, Stars and Numbers,
the Turning Wheel badge, and all text in English, Spanish, French and
German. Defaults taken for the open questions: Claude wrote the passages; a
missed day costs a night from the first night; the badge is "The Turning
Wheel".

Not built yet: the evening reminder, share cards for a Full Moon, a lit
constellation and a complete Wheel, the choice of first view on the Badges
page, and the Personal Day line in the passages.
