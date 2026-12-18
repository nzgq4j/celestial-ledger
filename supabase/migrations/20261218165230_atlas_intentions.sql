-- Celestial Atlas personal intentions (additive, plus one widened check).
--
-- An intention is a short statement a member sets for a period: a lunar
-- cycle, until the next Full or New Moon, the current Personal Month or Year,
-- a custom range, or open-ended. Periods are worked out on the device with the
-- app's existing ephemeris and numerology code and stored as local dates.
--
-- Stored per member, owner-only, deleted with the account:
--   * public.atlas_intentions: the statement, optional description, themes,
--     the reading it came from (a small reference, never the reading's text),
--     the period, the review date, the status and the reminder choice;
--   * public.atlas_intention_history: lifecycle changes, written only by the
--     trigger below, so the history cannot be edited from the app;
--   * public.atlas_intention_links: readings, journal entries and sky events
--     the member connected to an intention, or dismissed as a suggestion.
--     Links hold references (sign, period and date; card ids; a journal
--     entry id), not copies of the readings.
-- Reflections are journal entries: the journal's entry types gain
-- 'reflection'. No birth data is stored in these tables.

-- ---------------------------------------------------------------------------
-- Journal: reflections
-- ---------------------------------------------------------------------------

alter table public.atlas_journal_entries
  drop constraint atlas_journal_entries_entry_type_check;
alter table public.atlas_journal_entries
  add constraint atlas_journal_entries_entry_type_check
  check (entry_type in ('card_of_day', 'horoscope', 'numerology', 'compatibility', 'tarot', 'atlas_report', 'reflection'));

-- ---------------------------------------------------------------------------
-- Intentions
-- ---------------------------------------------------------------------------

create table public.atlas_intentions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  statement text not null check (char_length(btrim(statement)) between 1 and 200),
  description text check (description is null or char_length(description) <= 2000),
  themes text[] not null default '{}'
    check (cardinality(themes) <= 5 and themes <@ '{identity,creativity,relationships,communication,transformation,reflection,stability,renewal,independence,purpose,balance,boundaries,growth,confidence,release}'::text[]),
  -- The reading or sky event the intention was set from, as a reference.
  origin jsonb check (origin is null or (jsonb_typeof(origin) = 'object' and pg_column_size(origin) <= 2048)),
  duration text not null
    check (duration in ('lunar_cycle', 'full_moon', 'new_moon', 'personal_month', 'personal_year', 'custom', 'open')),
  starts_on date not null,
  ends_on date check (ends_on is null or ends_on >= starts_on),
  review_on date check (review_on is null or review_on >= starts_on),
  status text not null default 'active' check (status in ('active', 'paused', 'completed', 'released')),
  notify boolean not null default true,
  -- What the latest change was, as the member chose it; recorded in the history.
  last_action text not null default 'created'
    check (last_action in ('created', 'edited', 'paused', 'resumed', 'continued', 'revised', 'reviewed', 'completed', 'released')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  closed_at timestamptz,
  unique (id, user_id)
);

create index atlas_intentions_user_status_idx on public.atlas_intentions(user_id, status, created_at desc);

comment on table public.atlas_intentions is
  'Personal intentions a member set in the Celestial Atlas app. Owner-only; deleted by the owner or with the account.';

alter table public.atlas_intentions enable row level security;
revoke all on public.atlas_intentions from public, anon, authenticated;
grant select, insert, delete on public.atlas_intentions to authenticated;
grant update (statement, description, themes, ends_on, review_on, status, notify, last_action) on public.atlas_intentions to authenticated;
grant all on public.atlas_intentions to service_role;

create policy atlas_intentions_select_own on public.atlas_intentions
for select to authenticated using ((select auth.uid()) = user_id);
create policy atlas_intentions_insert_own on public.atlas_intentions
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy atlas_intentions_update_own on public.atlas_intentions
for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy atlas_intentions_delete_own on public.atlas_intentions
for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Lifecycle history (written by the trigger only)
-- ---------------------------------------------------------------------------

create table public.atlas_intention_history (
  id bigint generated always as identity primary key,
  intention_id uuid not null,
  user_id uuid not null,
  action text not null
    check (action in ('created', 'edited', 'paused', 'resumed', 'continued', 'revised', 'reviewed', 'completed', 'released')),
  -- Earlier values of what changed (statement, period end, review date, status).
  detail jsonb not null default '{}'::jsonb check (jsonb_typeof(detail) = 'object' and pg_column_size(detail) <= 4096),
  at timestamptz not null default now(),
  foreign key (intention_id, user_id) references public.atlas_intentions(id, user_id) on delete cascade
);

create index atlas_intention_history_intention_idx on public.atlas_intention_history(intention_id, at);

comment on table public.atlas_intention_history is
  'Lifecycle of each personal intention. Owner-only and read-only for members; written by a trigger.';

alter table public.atlas_intention_history enable row level security;
revoke all on public.atlas_intention_history from public, anon, authenticated;
grant select on public.atlas_intention_history to authenticated;
grant all on public.atlas_intention_history to service_role;

create policy atlas_intention_history_select_own on public.atlas_intention_history
for select to authenticated using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Links to readings, journal entries and sky events
-- ---------------------------------------------------------------------------

create table public.atlas_intention_links (
  id uuid primary key default gen_random_uuid(),
  intention_id uuid not null,
  user_id uuid not null,
  kind text not null
    check (kind in ('horoscope', 'chart', 'transit', 'lunation', 'numerology', 'tarot', 'card_of_day', 'journal')),
  -- Identifies the referenced item, so it is linked or dismissed once.
  ref_key text not null check (ref_key ~ '^[a-z0-9_:.-]{1,120}$'),
  ref jsonb not null default '{}'::jsonb check (jsonb_typeof(ref) = 'object' and pg_column_size(ref) <= 2048),
  journal_entry_id uuid references public.atlas_journal_entries(id) on delete set null,
  themes text[] not null default '{}'
    check (cardinality(themes) <= 5 and themes <@ '{identity,creativity,relationships,communication,transformation,reflection,stability,renewal,independence,purpose,balance,boundaries,growth,confidence,release}'::text[]),
  -- saved: the member connected it; dismissed: a suggestion the member turned down.
  state text not null default 'saved' check (state in ('saved', 'dismissed')),
  created_at timestamptz not null default now(),
  unique (intention_id, ref_key),
  foreign key (intention_id, user_id) references public.atlas_intentions(id, user_id) on delete cascade
);

create index atlas_intention_links_user_idx on public.atlas_intention_links(user_id, created_at desc);
create index atlas_intention_links_journal_idx on public.atlas_intention_links(journal_entry_id) where journal_entry_id is not null;

comment on table public.atlas_intention_links is
  'Readings, journal entries and sky events a member connected to an intention (or dismissed). References only. Owner-only.';

alter table public.atlas_intention_links enable row level security;
revoke all on public.atlas_intention_links from public, anon, authenticated;
grant select, insert, delete on public.atlas_intention_links to authenticated;
grant update (state) on public.atlas_intention_links to authenticated;
grant all on public.atlas_intention_links to service_role;

create policy atlas_intention_links_select_own on public.atlas_intention_links
for select to authenticated using ((select auth.uid()) = user_id);
-- A journal entry may be linked only by its owner.
create policy atlas_intention_links_insert_own on public.atlas_intention_links
for insert to authenticated with check (
  (select auth.uid()) = user_id
  and (journal_entry_id is null or exists (
    select 1 from public.atlas_journal_entries j where j.id = journal_entry_id and j.user_id = (select auth.uid())))
);
create policy atlas_intention_links_update_own on public.atlas_intention_links
for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy atlas_intention_links_delete_own on public.atlas_intention_links
for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Server-set times, limits, lifecycle rules and history
-- ---------------------------------------------------------------------------

create function private.atlas_intention_before()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_count integer;
begin
  if tg_op = 'INSERT' then
    perform pg_advisory_xact_lock(hashtextextended('atlas-intentions:' || new.user_id::text, 0));
    select count(*) into v_count from public.atlas_intentions where user_id = new.user_id;
    if v_count >= 200 then
      raise exception using errcode = 'P0001', message = 'INTENTION_LIMIT_REACHED';
    end if;
    new.created_at := now();
    new.updated_at := now();
    new.last_action := 'created';
    new.closed_at := case when new.status in ('completed', 'released') then now() end;
    if new.status <> 'active' then
      raise exception using errcode = 'P0001', message = 'INTENTION_STARTS_ACTIVE';
    end if;
    return new;
  end if;
  -- Completed and released intentions are kept as they are.
  if old.status in ('completed', 'released') then
    raise exception using errcode = 'P0001', message = 'INTENTION_CLOSED';
  end if;
  if new.status <> old.status and not (
       (old.status = 'active' and new.status = 'paused' and new.last_action = 'paused')
    or (old.status = 'paused' and new.status = 'active' and new.last_action = 'resumed')
    or (new.status = 'completed' and new.last_action = 'completed')
    or (new.status = 'released' and new.last_action = 'released')) then
    raise exception using errcode = 'P0001', message = 'INTENTION_BAD_TRANSITION';
  end if;
  if new.status = old.status and new.last_action in ('paused', 'resumed', 'completed', 'released') then
    raise exception using errcode = 'P0001', message = 'INTENTION_BAD_TRANSITION';
  end if;
  if new.last_action = 'created' then
    raise exception using errcode = 'P0001', message = 'INTENTION_BAD_TRANSITION';
  end if;
  new.updated_at := now();
  new.closed_at := case when new.status in ('completed', 'released') then now() end;
  return new;
end;
$$;
revoke all on function private.atlas_intention_before() from public, anon, authenticated;

create trigger atlas_intention_before
before insert or update on public.atlas_intentions
for each row execute function private.atlas_intention_before();

create function private.atlas_intention_after()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_detail jsonb := '{}'::jsonb;
begin
  if tg_op = 'INSERT' then
    insert into public.atlas_intention_history(intention_id, user_id, action, detail)
    values (new.id, new.user_id, 'created', jsonb_build_object('duration', new.duration, 'ends_on', new.ends_on));
    return null;
  end if;
  if new.statement is distinct from old.statement then v_detail := v_detail || jsonb_build_object('statement', old.statement); end if;
  if new.description is distinct from old.description then v_detail := v_detail || jsonb_build_object('description_changed', true); end if;
  if new.themes is distinct from old.themes then v_detail := v_detail || jsonb_build_object('themes', to_jsonb(old.themes)); end if;
  if new.ends_on is distinct from old.ends_on then v_detail := v_detail || jsonb_build_object('ends_on', old.ends_on, 'new_ends_on', new.ends_on); end if;
  if new.review_on is distinct from old.review_on then v_detail := v_detail || jsonb_build_object('review_on', old.review_on, 'new_review_on', new.review_on); end if;
  if new.status is distinct from old.status then v_detail := v_detail || jsonb_build_object('status', old.status); end if;
  if new.notify is distinct from old.notify then v_detail := v_detail || jsonb_build_object('notify', new.notify); end if;
  -- A reminder switch alone is a setting, not a lifecycle step.
  if v_detail = '{}'::jsonb and new.last_action <> 'reviewed' then return null; end if;
  if v_detail ?& array['notify'] and (v_detail - 'notify') = '{}'::jsonb and new.last_action = 'edited' then return null; end if;
  insert into public.atlas_intention_history(intention_id, user_id, action, detail)
  values (new.id, new.user_id, new.last_action, v_detail);
  return null;
end;
$$;
revoke all on function private.atlas_intention_after() from public, anon, authenticated;

create trigger atlas_intention_after
after insert or update on public.atlas_intentions
for each row execute function private.atlas_intention_after();

create function private.atlas_intention_link_defaults()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_count integer;
begin
  perform pg_advisory_xact_lock(hashtextextended('atlas-intention-links:' || new.intention_id::text, 0));
  select count(*) into v_count from public.atlas_intention_links where intention_id = new.intention_id;
  if v_count >= 500 then
    raise exception using errcode = 'P0001', message = 'INTENTION_LINK_LIMIT_REACHED';
  end if;
  new.created_at := now();
  return new;
end;
$$;
revoke all on function private.atlas_intention_link_defaults() from public, anon, authenticated;

create trigger atlas_intention_link_defaults
before insert on public.atlas_intention_links
for each row execute function private.atlas_intention_link_defaults();
