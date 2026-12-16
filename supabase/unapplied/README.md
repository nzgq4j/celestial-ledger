# Unapplied migrations

Migrations kept out of `supabase/migrations/` because they have never been
applied to production. Supabase's GitHub integration applies pending files in
`supabase/migrations/` automatically, so a file here only goes live by an
explicit owner decision: back up, dry run, approve, then move it into
`supabase/migrations/` (or apply it and record its version there).

- `20260804204500_recover_stale_report_jobs.sql`: makes `claim_report_job()`
  requeue report jobs stuck in `generating` for more than six minutes.
  Checked 2026-12-16: production's `claim_report_job()` does not contain this
  change. It belongs to the legacy report pipeline.
