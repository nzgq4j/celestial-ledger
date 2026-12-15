-- Celestial Atlas special-event badges, unlocked with a code (additive only).
--
-- An event badge (for example a launch party or an eclipse night) is defined by
-- the owner and handed out as a code. Members type the code in Account › Badges;
-- the server checks it and records the award. The app never sees the list of
-- codes or the events a member has not unlocked, so secret badges stay secret.
--
--   * public.atlas_badge_events: the event badges (names in four languages,
--     icon and colour). A member can read only the events they have earned.
--   * public.atlas_badge_codes: codes, stored as SHA-256 hashes, with an
--     optional window and use limit. No member access at all.
--   * public.atlas_event_awards: which member earned which event badge, when.
--     Owner-only reads; written only by public.redeem_badge_code.
--   * private.atlas_badge_code_attempts: failed tries, to stop guessing.
-- No birth data and nothing a reading said is stored here.

create table public.atlas_badge_events (
  id text primary key check (id ~ '^[a-z][a-z0-9_]{1,39}$'),
  -- {"en": "...", "es": "...", "fr": "...", "de": "..."}, each 1–40 characters.
  names jsonb not null check (
    jsonb_typeof(names) = 'object'
    and names ?& array['en', 'es', 'fr', 'de']
    and length(names ->> 'en') between 1 and 40 and length(names ->> 'es') between 1 and 40
    and length(names ->> 'fr') between 1 and 40 and length(names ->> 'de') between 1 and 40),
  -- One sentence per language, up to 160 characters.
  blurbs jsonb not null check (
    jsonb_typeof(blurbs) = 'object'
    and blurbs ?& array['en', 'es', 'fr', 'de']
    and length(blurbs ->> 'en') between 1 and 160 and length(blurbs ->> 'es') between 1 and 160
    and length(blurbs ->> 'fr') between 1 and 160 and length(blurbs ->> 'de') between 1 and 160),
  -- Keys the app knows how to draw; anything else is refused.
  icon text not null check (icon in ('star', 'moon', 'sun', 'eclipse', 'comet', 'planet', 'gift', 'heart', 'flag', 'sparkles')),
  color text not null check (color in ('gold', 'violet', 'teal', 'rose', 'blue', 'green')),
  created_at timestamptz not null default now()
);

comment on table public.atlas_badge_events is
  'Special-event badges unlocked with a code. Members see only the ones they earned.';

create table public.atlas_badge_codes (
  -- encode(sha256(convert_to(<normalized code>, 'UTF8')), 'hex'); see private.atlas_badge_code_hash.
  code_hash text primary key check (code_hash ~ '^[0-9a-f]{64}$'),
  event_id text not null references public.atlas_badge_events(id) on delete cascade,
  starts_at timestamptz,
  ends_at timestamptz,
  max_uses integer check (max_uses is null or max_uses > 0),
  uses integer not null default 0 check (uses >= 0),
  created_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

comment on table public.atlas_badge_codes is
  'Codes for special-event badges, hashed. Service role only.';

create table public.atlas_event_awards (
  user_id uuid not null references auth.users(id) on delete cascade,
  event_id text not null references public.atlas_badge_events(id) on delete cascade,
  earned_at timestamptz not null default now(),
  primary key (user_id, event_id)
);

comment on table public.atlas_event_awards is
  'Special-event badges a member unlocked. Owner-only reads; written by redeem_badge_code.';

create table private.atlas_badge_code_attempts (
  user_id uuid not null references auth.users(id) on delete cascade,
  tried_at timestamptz not null default now()
);
create index atlas_badge_code_attempts_user on private.atlas_badge_code_attempts (user_id, tried_at);

alter table public.atlas_badge_events enable row level security;
alter table public.atlas_badge_codes enable row level security;
alter table public.atlas_event_awards enable row level security;
alter table private.atlas_badge_code_attempts enable row level security;

revoke all on public.atlas_badge_events from public, anon, authenticated;
revoke all on public.atlas_badge_codes from public, anon, authenticated;
revoke all on public.atlas_event_awards from public, anon, authenticated;
revoke all on private.atlas_badge_code_attempts from public, anon, authenticated;
grant select on public.atlas_badge_events to authenticated;
grant select on public.atlas_event_awards to authenticated;
grant all on public.atlas_badge_events, public.atlas_badge_codes, public.atlas_event_awards to service_role;
grant all on private.atlas_badge_code_attempts to service_role;

create policy atlas_event_awards_select_own on public.atlas_event_awards
for select to authenticated
using ((select auth.uid()) = user_id);

-- An event's name and art are visible only to members who unlocked it.
create policy atlas_badge_events_select_earned on public.atlas_badge_events
for select to authenticated
using (exists (
  select 1 from public.atlas_event_awards a
  where a.event_id = atlas_badge_events.id and a.user_id = (select auth.uid())));

-- Codes are compared in one form: capitals and digits only, so "eclipse-27",
-- "ECLIPSE 27" and "Eclipse27" are the same code.
create function private.atlas_badge_code_normalize(p_code text)
returns text language sql immutable set search_path = '' as $$
  select upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'))
$$;

create function private.atlas_badge_code_hash(p_code text)
returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(private.atlas_badge_code_normalize(p_code), 'UTF8')), 'hex')
$$;

revoke all on function private.atlas_badge_code_normalize(text) from public, anon, authenticated;
revoke all on function private.atlas_badge_code_hash(text) from public, anon, authenticated;

/**
 * Redeem a special-event code for the signed-in member.
 * Returns {"status": s} and, for "earned" and "already", {"event": {...}}.
 * s is one of: earned, already, invalid, expired, used_up, too_many.
 * Ten failed tries in an hour block further tries until the hour passes.
 */
create function public.redeem_badge_code(p_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  normalized text := private.atlas_badge_code_normalize(p_code);
  code_row public.atlas_badge_codes%rowtype;
  ev public.atlas_badge_events%rowtype;
  failures integer;
  awarded_at timestamptz;
begin
  if uid is null then
    raise exception 'Sign in to use a code.' using errcode = '42501';
  end if;

  select count(*) into failures from private.atlas_badge_code_attempts
  where user_id = uid and tried_at > now() - interval '1 hour';
  if failures >= 10 then
    return jsonb_build_object('status', 'too_many');
  end if;

  if length(normalized) not between 4 and 32 then
    insert into private.atlas_badge_code_attempts (user_id) values (uid);
    return jsonb_build_object('status', 'invalid');
  end if;

  select * into code_row from public.atlas_badge_codes
  where code_hash = private.atlas_badge_code_hash(normalized)
  for update;
  if not found then
    insert into private.atlas_badge_code_attempts (user_id) values (uid);
    return jsonb_build_object('status', 'invalid');
  end if;

  select * into ev from public.atlas_badge_events where id = code_row.event_id;

  select earned_at into awarded_at from public.atlas_event_awards
  where user_id = uid and event_id = ev.id;
  if found then
    return jsonb_build_object('status', 'already', 'event', jsonb_build_object(
      'id', ev.id, 'names', ev.names, 'blurbs', ev.blurbs, 'icon', ev.icon, 'color', ev.color, 'earned_at', awarded_at));
  end if;

  if (code_row.starts_at is not null and now() < code_row.starts_at)
     or (code_row.ends_at is not null and now() >= code_row.ends_at) then
    return jsonb_build_object('status', 'expired');
  end if;
  if code_row.max_uses is not null and code_row.uses >= code_row.max_uses then
    return jsonb_build_object('status', 'used_up');
  end if;

  insert into public.atlas_event_awards (user_id, event_id) values (uid, ev.id)
  returning earned_at into awarded_at;
  update public.atlas_badge_codes set uses = uses + 1 where code_hash = code_row.code_hash;

  return jsonb_build_object('status', 'earned', 'event', jsonb_build_object(
    'id', ev.id, 'names', ev.names, 'blurbs', ev.blurbs, 'icon', ev.icon, 'color', ev.color, 'earned_at', awarded_at));
end;
$$;

revoke all on function public.redeem_badge_code(text) from public, anon, authenticated;
grant execute on function public.redeem_badge_code(text) to authenticated;

/**
 * Owner tool (service role / SQL editor): add a code for an event.
 * The plain code is never stored. Example:
 *   select private.atlas_add_badge_code('eclipse_2027', 'ECLIPSE-27', null, '2027-08-03', 500);
 */
create function private.atlas_add_badge_code(
  p_event text, p_code text, p_starts timestamptz default null, p_ends timestamptz default null, p_max_uses integer default null)
returns text language plpgsql security definer set search_path = '' as $$
declare
  normalized text := private.atlas_badge_code_normalize(p_code);
begin
  if length(normalized) not between 4 and 32 then
    raise exception 'A code needs 4 to 32 letters or digits.';
  end if;
  insert into public.atlas_badge_codes (code_hash, event_id, starts_at, ends_at, max_uses)
  values (private.atlas_badge_code_hash(normalized), p_event, p_starts, p_ends, p_max_uses);
  return normalized;
end;
$$;

revoke all on function private.atlas_add_badge_code(text, text, timestamptz, timestamptz, integer) from public, anon, authenticated;
grant execute on function private.atlas_add_badge_code(text, text, timestamptz, timestamptz, integer) to service_role;
