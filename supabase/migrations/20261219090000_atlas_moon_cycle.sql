-- Celestial Atlas: Your Moon and the Zodiac Wheel (additive only).
-- Design: docs/adr/0003-moon-cycle-and-zodiac-wheel.md. App rules: celestial-atlas/src/state/moon.ts.
--
-- Each local day the app is opened, the member's Moon gains a night; each whole
-- day without a visit costs a night. At 28 nights the Moon is Full: it lights a
-- constellation on the Zodiac Wheel and stays Full for 7 days, then a new Moon
-- begins. Sky Tasks light stars in the constellation of the Sun's current sign.
--
-- Members can read their own row but never write it: nights are credited only
-- by public.atlas_moon_checkin, which takes the date from the server clock, and
-- stars only by public.atlas_moon_task. No birth data is stored.

create table public.atlas_moon (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nights smallint not null default 0 check (nights between 0 and 28),
  -- The member's local date of the last night credited.
  last_day date,
  -- While Full: the last local date of the 7-day hold.
  full_until date,
  -- Signs lit on the current Wheel (0 Aries to 11 Pisces), in the order lit.
  wheel_signs smallint[] not null default '{}'
    check (cardinality(wheel_signs) <= 11
      and wheel_signs <@ '{0,1,2,3,4,5,6,7,8,9,10,11}'::smallint[]),
  wheel_rounds smallint not null default 0 check (wheel_rounds between 0 and 1000),
  -- Stars lit in each sign's constellation on the current Wheel, 0 to 4.
  sky_stars smallint[] not null default '{0,0,0,0,0,0,0,0,0,0,0,0}'
    check (cardinality(sky_stars) = 12 and 0 <= all(sky_stars) and 4 >= all(sky_stars)),
  -- The Sky Task window ("YYYY-MM-DD:q") whose task is done.
  task_window text check (task_window ~ '^\d{4}-\d{2}-\d{2}:[0-3]$'),
  tasks_done text[] not null default '{}'
    check (tasks_done <@ '{intention_set,intention_review,tarot_journal,article,transits,cycles,revisit}'::text[]),
  tasks_open boolean not null default false,
  updated_at timestamptz not null default now()
);

comment on table public.atlas_moon is
  'Your Moon and the Zodiac Wheel in the Celestial Atlas app. Owner-read only; written by atlas_moon_checkin and atlas_moon_task.';

alter table public.atlas_moon enable row level security;
revoke all on public.atlas_moon from public, anon, authenticated;
grant select on public.atlas_moon to authenticated;
grant all on public.atlas_moon to service_role;

create policy atlas_moon_select_own on public.atlas_moon
for select to authenticated
using ((select auth.uid()) = user_id);

-- The Sun's tropical sign (0 Aries to 11 Pisces) at local noon of p_day in p_zone.
-- Low-precision solar longitude (Astronomical Almanac, about 0.01 degrees); the
-- app's astronomy-engine values are compared with it in the migration tests.
create function private.atlas_sun_sign(p_day date, p_zone text)
returns smallint language sql stable set search_path = '' as $$
  with t as (
    select extract(epoch from ((p_day + time '12:00') at time zone p_zone)) / 86400.0 + 2440587.5 - 2451545.0 as n
  ), a as (
    select (280.460 + 0.9856474 * n)::double precision as l, radians((357.528 + 0.9856003 * n)::double precision) as g from t
  ), b as (
    select l + 1.915 * sin(g) + 0.020 * sin(2 * g) as lambda from a
  )
  select (floor((lambda - 360 * floor(lambda / 360)) / 30)::integer % 12)::smallint from b;
$$;
revoke all on function private.atlas_sun_sign(date, text) from public, anon, authenticated;

-- The member's local date now, or null for an unknown time zone.
create function private.atlas_local_day(p_zone text)
returns date language plpgsql stable set search_path = '' as $$
begin
  if p_zone is null or length(p_zone) > 64 then return null; end if;
  return (now() at time zone p_zone)::date;
exception when others then
  return null;
end;
$$;
revoke all on function private.atlas_local_day(text) from public, anon, authenticated;

create function private.atlas_moon_json(m public.atlas_moon, p_lost integer, p_lit smallint, p_wheel boolean)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'nights', m.nights, 'lastDay', m.last_day, 'fullUntil', m.full_until,
    'signs', to_jsonb(m.wheel_signs), 'rounds', m.wheel_rounds, 'stars', to_jsonb(m.sky_stars),
    'taskWindow', m.task_window, 'tasksDone', to_jsonb(m.tasks_done), 'tasksOpen', m.tasks_open,
    'lost', coalesce(p_lost, 0), 'lit', p_lit, 'wheel', coalesce(p_wheel, false));
$$;
revoke all on function private.atlas_moon_json(public.atlas_moon, integer, smallint, boolean) from public, anon, authenticated;

-- Credit tonight. Returns the Moon, the nights lost to missed days, the sign lit
-- by a Full Moon reached now, and whether a Wheel was completed now.
create function public.atlas_moon_checkin(p_zone text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  today date := private.atlas_local_day(p_zone);
  m public.atlas_moon;
  missed integer;
  lost integer := 0;
  lit smallint;
  sun smallint;
  k integer;
  completed boolean := false;
begin
  if uid is null then return jsonb_build_object('status', 'signed_out'); end if;
  if today is null then return jsonb_build_object('status', 'bad_zone'); end if;

  insert into public.atlas_moon(user_id) values (uid) on conflict (user_id) do nothing;
  select * into m from public.atlas_moon where user_id = uid for update;

  -- Once a day. A later date already credited (another time zone) is left as it is.
  if m.last_day is not null and today <= m.last_day then
    return private.atlas_moon_json(m, 0, null, false);
  end if;

  if m.full_until is not null then
    if today <= m.full_until then
      m.last_day := today;
    else
      m.nights := 1; m.last_day := today; m.full_until := null;
    end if;
  else
    missed := case when m.last_day is null then 0 else greatest(today - m.last_day - 1, 0) end;
    lost := least(missed, m.nights);
    m.nights := least(m.nights - lost + 1, 28);
    m.last_day := today;
    if m.nights >= 9 then m.tasks_open := true; end if;
    if m.nights = 28 then
      m.full_until := today + 7;
      sun := private.atlas_sun_sign(today, p_zone);
      for k in 0..11 loop
        if not (((sun + k) % 12)::smallint = any(m.wheel_signs)) then
          lit := ((sun + k) % 12)::smallint;
          exit;
        end if;
      end loop;
      if cardinality(m.wheel_signs) = 11 then
        completed := true;
        m.wheel_signs := '{}';
        m.wheel_rounds := m.wheel_rounds + 1;
        m.sky_stars := '{0,0,0,0,0,0,0,0,0,0,0,0}';
        insert into public.atlas_badges(user_id, badge_id) values (uid, 'turning_wheel')
          on conflict (user_id, badge_id) do nothing;
      else
        m.wheel_signs := m.wheel_signs || lit;
      end if;
    end if;
  end if;

  update public.atlas_moon set
    nights = m.nights, last_day = m.last_day, full_until = m.full_until, wheel_signs = m.wheel_signs,
    wheel_rounds = m.wheel_rounds, sky_stars = m.sky_stars, tasks_open = m.tasks_open, updated_at = now()
  where user_id = uid;
  return private.atlas_moon_json(m, lost, lit, completed);
end;
$$;
revoke all on function public.atlas_moon_checkin(text) from public, anon;
grant execute on function public.atlas_moon_checkin(text) to authenticated;

-- A Sky Task was done in window p_window ("YYYY-MM-DD:q", the local date its
-- quarter of the Moon began). One star per window, in the constellation of the
-- Sun's sign today. The window must have begun within the last 9 days.
create function public.atlas_moon_task(p_task text, p_window text, p_zone text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  today date := private.atlas_local_day(p_zone);
  m public.atlas_moon;
  began date;
  sun smallint;
begin
  if uid is null then return jsonb_build_object('status', 'signed_out'); end if;
  if today is null then return jsonb_build_object('status', 'bad_zone'); end if;
  if p_task is null or not (p_task = any('{intention_set,intention_review,tarot_journal,article,transits,cycles,revisit}'::text[]))
     or p_window is null or p_window !~ '^\d{4}-\d{2}-\d{2}:[0-3]$' then
    return jsonb_build_object('status', 'invalid');
  end if;
  begin
    began := left(p_window, 10)::date;
  exception when others then
    return jsonb_build_object('status', 'invalid');
  end;
  if began > today or began < today - 9 then return jsonb_build_object('status', 'invalid'); end if;

  select * into m from public.atlas_moon where user_id = uid for update;
  if not found or not m.tasks_open then return jsonb_build_object('status', 'closed'); end if;
  if m.task_window = p_window then return private.atlas_moon_json(m, 0, null, false); end if;

  sun := private.atlas_sun_sign(today, p_zone);
  m.sky_stars[sun + 1] := least(m.sky_stars[sun + 1] + 1, 4);
  m.task_window := p_window;
  if not (p_task = any(m.tasks_done)) then
    m.tasks_done := (select array_agg(t order by t) from unnest(m.tasks_done || p_task) as t);
  end if;
  update public.atlas_moon set sky_stars = m.sky_stars, task_window = m.task_window, tasks_done = m.tasks_done, updated_at = now()
  where user_id = uid;
  return private.atlas_moon_json(m, 0, null, false);
end;
$$;
revoke all on function public.atlas_moon_task(text, text, text) from public, anon;
grant execute on function public.atlas_moon_task(text, text, text) to authenticated;
