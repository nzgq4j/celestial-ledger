-- Celestial Atlas: special-event codes that only Atlas+ members can redeem
-- (additive only).
--
--   * public.atlas_badge_codes.requires_plus: when true, only a member whose
--     plan is Atlas+ (public.atlas_membership() plan 'premium': paying, trial,
--     grace period, complimentary or administrator) can redeem the code. Others
--     get the new status "plus_required"; the try is not counted as a failure
--     and the code's use count does not change.
--   * public.redeem_badge_code: same as before, plus that check. It runs after
--     the window and use-limit checks, so a used-up code still says used_up.
--   * private.atlas_add_badge_code: a six-argument form that sets requires_plus.
--     The five-argument form is unchanged.
--   * public.atlas_badge_events: the "Launch Supporter" event badge for the
--     Product Hunt launch (December 2026). Its code is added by the owner with
--     private.atlas_add_badge_code and is not in this file.
--
-- Forward recovery: set requires_plus = false on the affected codes, or
-- delete the event row (its codes and awards cascade).

alter table public.atlas_badge_codes
  add column requires_plus boolean not null default false;

comment on column public.atlas_badge_codes.requires_plus is
  'When true, only Atlas+ members (atlas_membership plan premium) can redeem this code.';

/**
 * Redeem a special-event code for the signed-in member.
 * Returns {"status": s} and, for "earned" and "already", {"event": {...}}.
 * s is one of: earned, already, invalid, expired, used_up, plus_required, too_many.
 * Ten failed tries in an hour block further tries until the hour passes.
 */
create or replace function public.redeem_badge_code(p_code text)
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
  if code_row.requires_plus
     and coalesce(public.atlas_membership() ->> 'plan', 'free') <> 'premium' then
    return jsonb_build_object('status', 'plus_required');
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
 * Owner tool (service role / SQL editor): add a code for an event, choosing
 * whether only Atlas+ members can redeem it. The plain code is never stored.
 * Example:
 *   select private.atlas_add_badge_code('launch_supporter_2026', '<code>', null, null, 50, true);
 */
create function private.atlas_add_badge_code(
  p_event text, p_code text, p_starts timestamptz, p_ends timestamptz, p_max_uses integer, p_requires_plus boolean)
returns text language plpgsql security definer set search_path = '' as $$
declare
  normalized text := private.atlas_badge_code_normalize(p_code);
begin
  if length(normalized) not between 4 and 32 then
    raise exception 'A code needs 4 to 32 letters or digits.';
  end if;
  insert into public.atlas_badge_codes (code_hash, event_id, starts_at, ends_at, max_uses, requires_plus)
  values (private.atlas_badge_code_hash(normalized), p_event, p_starts, p_ends, p_max_uses, coalesce(p_requires_plus, false));
  return normalized;
end;
$$;

revoke all on function private.atlas_add_badge_code(text, text, timestamptz, timestamptz, integer, boolean) from public, anon, authenticated;
grant execute on function private.atlas_add_badge_code(text, text, timestamptz, timestamptz, integer, boolean) to service_role;

-- The Product Hunt launch badge. Members see it only once they have earned it.
insert into public.atlas_badge_events (id, names, blurbs, icon, color) values (
  'launch_supporter_2026',
  jsonb_build_object(
    'en', 'Launch Supporter',
    'es', 'Apoyo al lanzamiento',
    'fr', 'Soutien du lancement',
    'de', 'Launch-Unterstützung'),
  jsonb_build_object(
    'en', 'One of the first 50 Atlas+ members to support the Celestial Atlas launch on Product Hunt.',
    'es', 'Entre los primeros 50 miembros de Atlas+ que apoyaron el lanzamiento de Celestial Atlas en Product Hunt.',
    'fr', 'Parmi les 50 premiers membres Atlas+ à soutenir le lancement de Celestial Atlas sur Product Hunt.',
    'de', 'Unter den ersten 50 Atlas+-Mitgliedern, die den Start von Celestial Atlas auf Product Hunt unterstützt haben.'),
  'sparkles', 'violet');
