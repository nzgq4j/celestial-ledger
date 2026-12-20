# Personal intentions

A member sets a short intention for a period, sees it on Today, connects
readings and reflections to it, and looks after it (pause, continue, revise,
complete, release). Decision record: `docs/adr/0002-personal-intentions.md`.

Readings are symbolic. Intentions are a space for reflection, and nothing in
the feature predicts, scores or judges whether an intention is fulfilled.

## Where things are

| Part                                                                                 | File                                                                                         |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Database (tables, row-level security, lifecycle trigger, limits)                     | `supabase/migrations/20261218165230_atlas_intentions.sql`                                    |
| Migration dry run (PGlite)                                                           | `__tests__/atlas-intentions-migration.test.ts`                                               |
| Domain rules: themes, references, periods, lifecycle, connections, timeline, summary | `celestial-atlas/src/state/intentions.ts` (tests: `intentions.test.ts`)                      |
| Account calls                                                                        | `celestial-atlas/src/platform/intentions.ts`                                                 |
| Store: state, sync on sign-in, device copy, actions                                  | `celestial-atlas/src/state/store.tsx`                                                        |
| Interface: sheet, Today section, reading buttons, More list                          | `celestial-atlas/src/ui/Intentions.tsx`, `ui/intentionLabels.ts`, `ui/Intentions.module.css` |
| Text in English, Spanish, French and German                                          | `celestial-atlas/src/i18n/strings*.ts` (`intentions`)                                        |
| Browser walkthrough                                                                  | `celestial-atlas/e2e/intentions.mjs`                                                         |

## Repository assessment (phase 1)

| Capability                                                               | Found | Used for                                      |
| ------------------------------------------------------------------------ | ----- | --------------------------------------------- |
| Account journal (`atlas_journal_entries`, owner-only, one-year expiry)   | yes   | reflections (new type `reflection`)           |
| Astronomy (`engine/ephemeris.ts`, astronomy-engine)                      | yes   | New Moon, Full Moon and lunar-cycle ends      |
| Personal cycles (`engine/energy.ts` `cycles`, calendar months and years) | yes   | Personal Month and Personal Year ends         |
| Horoscope, numerology, tarot engines (deterministic)                     | yes   | references only; no calculation changed       |
| Energy calendar (day, week, month, year; day sheet)                      | yes   | start, end and review marks; lunations        |
| Daily insight notification (push or on-device, 14 days ahead)            | yes   | review-day line                               |
| Year recap (`ui/BadgeLevel.tsx` `YearRecap`)                             | yes   | intention counts for the past year            |
| Entitlements (free, Atlas+)                                              | yes   | intentions are free                           |
| Theme taxonomy across disciplines                                        | no    | new: 15 themes, mapped from existing keywords |
| Analytics                                                                | no    | not added; aggregate SQL below                |
| Language model in app readings                                           | no    | not used                                      |

## Requirements: classification

| Requirement                                                                                        | Class        | Notes                                                                         |
| -------------------------------------------------------------------------------------------------- | ------------ | ----------------------------------------------------------------------------- |
| Set an intention from a reading or on its own                                                      | new          | sheet from Today, Stars, Numbers, Tarot, Moon phase, lunations, journal, More |
| Statement, notes, themes, origin, dates, review date, status, reminder                             | new          | `atlas_intentions`                                                            |
| First reflection on setting                                                                        | extension    | saved as a journal reflection and linked                                      |
| Durations: lunar cycle, next Full Moon, next New Moon, Personal Month, Personal Year, custom, open | extension    | existing engines only                                                         |
| Today: active intentions, connections, elapsed time, review dates, entry point                     | extension    | `IntentionsToday`                                                             |
| Theme taxonomy and explained connections (save, dismiss)                                           | new          | `state/intentions.ts`                                                         |
| Astrology, numerology and tarot integration without changing calculations                          | extension    | references; draws are stored as card ids                                      |
| Reflections through the existing journal                                                           | extension    | `reflection` entry type                                                       |
| Timeline inside More, no new primary navigation                                                    | extension    | More › Intentions segment                                                     |
| Lifecycle under the member's control                                                               | new          | enforced in the database and mirrored in the app                              |
| Calendar                                                                                           | extension    | Energy calendar month marks and day sheet                                     |
| Notifications without duplication or urgency                                                       | extension    | one general line inside the daily insight                                     |
| Retrospective summaries                                                                            | extension    | year recap                                                                    |
| Analytics without private content                                                                  | inapplicable | the app has no analytics; aggregate SQL below                                 |
| Entitlements, no new paywall                                                                       | existing     | free for every member                                                         |
| Data model with row-level security                                                                 | new          | three tables, owner-only                                                      |
| Existing visual design                                                                             | existing     | `Section`, `BottomSheet`, gradient buttons, chips                             |
| Four languages                                                                                     | extension    | English, Spanish, French, German                                              |

## Integration matrix

| Surface                                                   | Set an intention | Connect to an intention | Suggested on Today | Calendar                     | Reference stored                        |
| --------------------------------------------------------- | ---------------- | ----------------------- | ------------------ | ---------------------------- | --------------------------------------- |
| Today horoscope (daily, Sun sign)                         | yes              | yes                     | yes                | no                           | sign, period, date                      |
| Card of the day                                           | yes              | yes                     | yes                | no                           | card id, orientation, date              |
| Personal Day                                              | no               | no                      | yes                | no                           | number, value, date                     |
| Moon phase today (New, First Quarter, Full, Last Quarter) | Stars › Transits | yes                     | yes                | yes                          | phase, sign, date                       |
| Stars › Horoscope (daily, weekly, monthly)                | yes              | yes                     | no                 | no                           | sign, period, date                      |
| Stars › Transits Moon card                                | yes              | yes                     | no                 | no                           | Moon phase or Moon sign                 |
| Numbers › core numbers                                    | yes              | yes                     | no                 | no                           | number name and value                   |
| Numbers › Personal Year, Month, Day                       | yes              | yes                     | no                 | no                           | number name, value, date                |
| Tarot reading result                                      | yes              | yes                     | no                 | no                           | card ids, reversals, spread, deck, date |
| Energy calendar day sheet (lunation days)                 | yes              | yes                     | no                 | marks for start, end, review | phase, sign, date                       |
| Journal entry                                             | yes              | yes                     | no                 | no                           | journal entry id                        |
| Daily insight notification                                | no               | no                      | no                 | no                           | review dates only, on the device        |
| Badges › year recap                                       | no               | no                      | no                 | no                           | counts from history                     |

Nothing appears while viewing someone else's chart.

## Reused services

- Journal storage and its sign-in rule (`platform/account.ts`
  `addJournalEntry`, `store.tsx`).
- Ephemeris (`nextMoonPhase`, `moonElongation`) and personal cycles.
- `isoDate` and local-date handling from `engine/energy.ts`.
- Daily insight scheduling and push (`platform/notifications.ts`).
- Year recap (`ui/BadgeLevel.tsx`).
- Sheet, section heading, card and button styles (`ui/BottomSheet.tsx`,
  `ui/SectionHead.tsx`, `ui/sectionCss.ts`).
- Tarot and number names (`ui/tarotNames.ts`, content packs).
- Device storage and sign-out clearing (`platform/storage.ts`
  `PERSONAL_KEYS`).

## Defects found and fixed

1. **Sheet forms could not be completed.** The bottom sheet opens at 60 %
   height, where Ionic does not scroll its content, so the Save button was
   out of reach. Found by the walkthrough. `BottomSheet` gained `full`; the
   intention sheet opens at full height.
2. **Journal badge kinds would reject any new entry type.** `entryKind`
   returned every journal type, and badge progress accepts only six. A new
   type would have made badge saving fail. `entryKind` now returns only the
   six badge kinds.
3. **`ui.openEntry` was declared but never set or read.** The Journal now
   opens the entry it names, so "Open in journal" from a timeline lands on
   the reflection.

Found and fixed during this work before release: tarot Aces are index 0 (the
theme mapping first assumed 1); a New or Full Moon on the start day now ends
the period at the following one.

## Verification report

| Area                                                                                                                                                                                        | How it was checked                                                                                                                               | Result        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------- |
| Ownership and row-level security                                                                                                                                                            | PGlite dry run: another member cannot read, insert, link or use another member's journal entry                                                   | pass          |
| Field rules (themes, durations, dates, first status)                                                                                                                                        | PGlite dry run                                                                                                                                   | pass          |
| Lifecycle and history                                                                                                                                                                       | PGlite dry run: created, paused, resumed, continued, revised; bad transitions refused; closed intentions frozen; history not writable by members | pass          |
| Links (unique per reading, dismiss, journal entry deletion)                                                                                                                                 | PGlite dry run                                                                                                                                   | pass          |
| Deletion with the intention and with the account                                                                                                                                            | PGlite dry run                                                                                                                                   | pass          |
| Periods from the engines                                                                                                                                                                    | unit tests: Moon phase ends checked against elongation; lunar cycle 28 to 31 days; calendar month and year ends                                  | pass          |
| Themes, references, connections, timeline, summary, labels in four languages                                                                                                                | 22 unit tests                                                                                                                                    | pass          |
| Review line in the daily insight (general text, only on review days)                                                                                                                        | unit test                                                                                                                                        | pass          |
| Intentions removed from the device on sign-out                                                                                                                                              | unit test and walkthrough                                                                                                                        | pass          |
| Translations complete, placeholders kept                                                                                                                                                    | translation test                                                                                                                                 | pass          |
| End to end: set from a horoscope, validation, first reflection, Today with elapsed time, suggestion dismissed, pause, resume, reflect, continue, journal type, More list, release, sign out | `e2e/intentions.mjs` (30 checks)                                                                                                                 | pass          |
| Accessibility (WCAG 2.1 AA, axe) on Today, the sheet, the detail view and More                                                                                                              | walkthrough                                                                                                                                      | no violations |
| Privacy: statement never in a request address; origin holds a reference                                                                                                                     | walkthrough                                                                                                                                      | pass          |

Commands: `npx vitest run __tests__/atlas-intentions-migration.test.ts` at the
root; `npx vitest run` and `npx tsc -b` in `celestial-atlas`; the walkthrough
as described at the top of `e2e/intentions.mjs`.

## Aggregate measures (no private content)

The app has no analytics, and none was added. These read-only queries, run by
an administrator with the service role, count use without reading statements,
notes or reflections:

```sql
-- Members with at least one intention, and intentions by status.
select count(distinct user_id) as members, status, count(*) from public.atlas_intentions group by status;
-- Durations chosen.
select duration, count(*) from public.atlas_intentions group by duration order by 2 desc;
-- Lifecycle actions in the last 30 days.
select action, count(*) from public.atlas_intention_history where at > now() - interval '30 days' group by action;
-- Connections saved and dismissed, by kind.
select kind, state, count(*) from public.atlas_intention_links group by kind, state order by 1, 2;
```

## Owner decisions

Approved by the owner on 2026-12-18, all as listed below.

1. **Apply the migration to production.** Applied on 2026-12-18 (production
   version `20261218165230`): before state recorded, dry run in a
   rolled-back transaction, applied, read back.
2. **Retention:** intentions stay until deleted (reflections keep the
   journal's one-year expiry). Alternative: a one-year expiry like the
   journal.
3. **Limits:** 200 intentions per member and 500 connections per intention.
4. **Lunar cycle:** until the Moon returns to the phase it had on the start
   day (about 29.5 days).
5. **Privacy wording:** the privacy text in all four languages now lists
   intentions and their retention.
6. **Theme mapping:** the 15 themes and their mapping from numbers, signs,
   Moon phases, planets and tarot cards (`state/intentions.ts`) are an
   editorial choice.

## Free and Atlas+ limits (2026-12-19)

The owner changed the entitlement on 2026-12-19. This replaces "intentions
are free" and "no new paywall" in the tables above.

- A free account holds one intention in total, of any status. To set a new
  one, the member deletes the one they have. Releasing or completing an
  intention does not free the place.
- Atlas+ holds up to 200 intentions, as before.
- A member whose Atlas+ ends keeps every intention they have and cannot set
  a new one while they hold one or more.
- Enforced in the database by `private.atlas_intention_before()`
  (migration `20261220100926_atlas_free_limits.sql`, error
  `INTENTION_FREE_LIMIT`) and in the app (`store.tsx` `overFreeLimit`,
  which opens Atlas+). The Sky Task to set an intention is not offered to a
  free member who already holds one.
- The Energy Calendar's week, month and year views, where the intention
  marks appear in the month view, are part of Atlas+.

## Deviations from the request

- **No analytics events.** The app has none, and its privacy text says no
  birth data goes to analytics. Aggregate SQL is provided instead.
- **No separate intention notification or settings switch.** Reminders use
  the existing daily insight (one general line on review days). This avoids a
  second notification and needs no new permission. Each intention has its own
  reminder switch.
- **Birth chart placements are not a starting point yet.** Stars › Birth chart
  lists placements without per-row actions. The data model and labels support
  chart references (`kind: 'chart'`).
- **Personal Day appears only as a Today suggestion.** The Numbers cycle cards
  also let a member set or connect from the Personal Day.
- **A lunar cycle is measured from the start day's phase**, not from the
  previous New Moon, so it always lasts one full cycle from the day it is set.
