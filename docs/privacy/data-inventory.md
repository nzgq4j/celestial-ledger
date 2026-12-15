# Data inventory and retention

Planned sensitive data includes account email, birth date/time, birthplace label and coordinates, timezone, chart evidence, selected recovery themes, order references, and generated reports.

Birth data and report content must not enter URLs, analytics, logs, tracing payloads, or public metadata. Completed reports and associated birth profiles expire one year after completion and may be deleted earlier. Payment records retain only fields required for reconciliation and legal obligations. Account deletion removes user-controlled content and records the minimum non-content audit outcome.

Badges: the app stores, per account, which badges were earned and when, the number of days the app was opened, the last such day, the Major Arcana cards drawn and the journal entry types used (`atlas_badges`, `atlas_badge_progress`), plus special-event badges unlocked with a code (`atlas_event_awards`) and failed code attempts for one hour's rate limiting (`private.atlas_badge_code_attempts`). No birth data or reading text is stored with badges; the birthday check for Solar Return runs on the device. All of it is deleted with the account.
