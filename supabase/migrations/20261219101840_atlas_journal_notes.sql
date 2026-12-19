-- Celestial Atlas: a member's own note on each journal entry (additive only).
--
-- A saved reading stays as it was saved. The member may add, change or remove one
-- private note beside it: authenticated members get UPDATE on the note column only,
-- and only on their own unexpired entries. Notes expire and are deleted with their
-- entry, as the entry's one-year limit already provides.

alter table public.atlas_journal_entries
  add column note text check (note is null or char_length(note) between 1 and 2000);

comment on column public.atlas_journal_entries.note is
  'The member''s own note on the entry, written in the app. Up to 2,000 characters; null when there is none.';
comment on table public.atlas_journal_entries is
  'Readings a member saved in the Celestial Atlas app. Owner-only. The reading itself is immutable; the owner may set a note. Deleted by the owner or after one year.';

grant update (note) on public.atlas_journal_entries to authenticated;

create policy atlas_journal_entries_update_note_own on public.atlas_journal_entries
for update to authenticated
using ((select auth.uid()) = user_id and expires_at > now())
with check ((select auth.uid()) = user_id);
