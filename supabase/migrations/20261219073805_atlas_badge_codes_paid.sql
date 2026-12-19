-- Celestial Atlas: Atlas+-only event codes wait for a paid subscription
-- (replaces one function; no table changes).
--
-- Owner decision (2026-12-19): a code with requires_plus can be redeemed only
-- once the member's Atlas+ is past the 3-day free trial and paid. A member whose
-- subscription is still 'trialing', or 'past_due' (a payment has not gone
-- through), gets the new status "payment_pending". As with "plus_required", the
-- try is not counted as a failure and the code's use count does not change, so
-- the member can redeem it once the payment goes through. Atlas+ members with an
-- active paid, complimentary or administrator plan can redeem it as before.
--
-- Forward recovery: re-apply public.redeem_badge_code from
-- 20261219050000_atlas_badge_codes_plus.sql.

comment on column public.atlas_badge_codes.requires_plus is
  'When true, only Atlas+ members past the free trial with no pending payment can redeem this code.';

/**
 * Redeem a special-event code for the signed-in member.
 * Returns {"status": s} and, for "earned" and "already", {"event": {...}}.
 * s is one of: earned, already, invalid, expired, used_up, plus_required,
 * payment_pending, too_many.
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
  membership jsonb;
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
  if code_row.requires_plus then
    membership := public.atlas_membership();
    if coalesce(membership ->> 'plan', 'free') <> 'premium' then
      return jsonb_build_object('status', 'plus_required');
    end if;
    -- Paid codes wait until the free trial has ended and a payment has gone through.
    if membership ->> 'status' in ('trialing', 'past_due') then
      return jsonb_build_object('status', 'payment_pending');
    end if;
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
