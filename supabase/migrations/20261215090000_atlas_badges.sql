-- Celestial Atlas badges (additive only).
--
-- Badges mark activity in the app: opening it on a New Moon, saving a first
-- journal entry, drawing every Major Arcana card over time. They never expire
-- and nothing is taken away.
--
-- Stored per member, owner-only, deleted with the account:
--   * public.atlas_badges: which badge and when it was earned;
--   * public.atlas_badge_progress: the counters some badges need (days the app
--     was opened, the last such day, Major Arcana numbers drawn, journal
--     sources used).
-- No birth data and nothing a reading said is stored here.

create table public.atlas_badges (
  user_id uuid not null references auth.users(id) on delete cascade,
  badge_id text not null check (badge_id ~ '^[a-z][a-z_]{1,39}$'),
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

comment on table public.atlas_badges is
  'Badges a member earned in the Celestial Atlas app. Owner-only; written once, never changed.';

alter table public.atlas_badges enable row level security;
revoke all on public.atlas_badges from public, anon, authenticated;
grant select, insert on public.atlas_badges to authenticated;
grant all on public.atlas_badges to service_role;

create policy atlas_badges_select_own on public.atlas_badges
for select to authenticated
using ((select auth.uid()) = user_id);

create policy atlas_badges_insert_own on public.atlas_badges
for insert to authenticated
with check ((select auth.uid()) = user_id);

create table public.atlas_badge_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  check_in_days integer not null default 0 check (check_in_days between 0 and 100000),
  -- The member's local date of the last day counted in check_in_days.
  last_check_in date,
  majors_drawn smallint[] not null default '{}'
    check (cardinality(majors_drawn) <= 22
      and majors_drawn <@ '{0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21}'::smallint[]),
  journal_kinds text[] not null default '{}'
    check (cardinality(journal_kinds) <= 6
      and journal_kinds <@ '{card_of_day,horoscope,numerology,compatibility,tarot,atlas_report}'::text[]),
  updated_at timestamptz not null default now()
);

comment on table public.atlas_badge_progress is
  'Counters behind Celestial Atlas badges. Owner-only; one row per member.';

alter table public.atlas_badge_progress enable row level security;
revoke all on public.atlas_badge_progress from public, anon, authenticated;
grant select, insert, update on public.atlas_badge_progress to authenticated;
grant all on public.atlas_badge_progress to service_role;

create policy atlas_badge_progress_select_own on public.atlas_badge_progress
for select to authenticated
using ((select auth.uid()) = user_id);

create policy atlas_badge_progress_insert_own on public.atlas_badge_progress
for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy atlas_badge_progress_update_own on public.atlas_badge_progress
for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- Times are server-set.
create function private.atlas_badges_defaults()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.earned_at := now();
  return new;
end;
$$;
revoke all on function private.atlas_badges_defaults() from public, anon, authenticated;

create trigger atlas_badges_defaults
before insert on public.atlas_badges
for each row execute function private.atlas_badges_defaults();

create function private.atlas_badge_progress_touch()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function private.atlas_badge_progress_touch() from public, anon, authenticated;

create trigger atlas_badge_progress_touch
before insert or update on public.atlas_badge_progress
for each row execute function private.atlas_badge_progress_touch();
