# ADR 0002: personal intentions built on the existing journal, engines and account model

Status: accepted (2026-12-18). The owner approved the decisions listed in
`docs/intentions/README.md`, and the database migration
`supabase/migrations/20261218165230_atlas_intentions.sql` was applied to
production on 2026-12-18.

## Context

Members asked for a way to set a personal intention, follow it over a period
and connect it to readings. The app already had an account-backed journal,
deterministic astrology, numerology and tarot engines, an energy calendar, a
daily insight notification, a year recap and owner-only row-level security for
every private table. It had no cross-discipline theme taxonomy, no analytics
and no language model in app readings.

## Decision

1. **Data in the member's account, owner-only.** Three new tables:
   `atlas_intentions`, `atlas_intention_history` (written only by a trigger)
   and `atlas_intention_links`. Row-level security limits every operation to
   the owner. Updates are granted only on the columns a member may change.
   The database enforces the statement length, the 15 themes, the durations,
   dates, the lifecycle transitions and per-member limits (200 intentions,
   500 links per intention).
2. **Reflections are journal entries.** The journal gains the `reflection`
   entry type. There is no second journal. Reflections expire with the
   journal's one-year rule; a link to a deleted entry stays and reads "deleted".
3. **Links hold references, never readings.** A link stores a sign, period
   and date; a number and its value; card ids, spread and deck; a Moon phase
   and sign; or a journal entry id. The reading's text is never copied.
4. **Periods come from the existing engines.** New and Full Moon dates use
   `nextMoonPhase` (astronomy-engine). A lunar cycle runs until the Moon
   returns to the phase it has on the start day. Personal Month and Personal
   Year end with the calendar month and year, as `engine/energy.ts` `cycles`
   defines them. No calculation was changed.
5. **Themes are a fixed taxonomy mapped from existing content.** Numbers and
   signs map from their keywords, Moon phases from their guidance, planets
   from what they govern, and tarot cards from their upright meanings
   (`state/intentions.ts`). Connections are suggested only when an active
   intention and a reading share a theme. The suggestion names the shared
   themes. The member saves or dismisses it; nothing is linked automatically.
6. **No scores, no prediction, no language model.** Progress is elapsed time
   in the period. Status changes are always the member's. The sheet and the
   More page say that readings are symbolic and do not predict whether an
   intention will be fulfilled.
7. **Reminders ride the daily insight.** On a review day of an active
   intention with reminders on, the daily insight carries one general line
   ("An intention is ready for review."). It never includes the intention's
   words. No second notification is sent.
8. **Free for every member.** Intentions add no paywall. Existing gates
   (Atlas+ decks, spreads, monthly horoscope) still apply to the readings
   themselves.
9. **Web delivery.** Everything ships in the web app at `/m`, so the Android
   app picks it up without an app build.

## Consequences

- Production needs the migration before the web deploy. Without it, saving
  an intention fails with a "could not be saved" message and the rest of the
  app is unaffected.
- The privacy text now lists intentions and their retention. The owner should
  approve that wording.
- Builds without accounts keep intentions on the device under the same rules,
  which the browser walkthrough uses.
