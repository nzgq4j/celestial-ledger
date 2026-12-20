-- Free and Atlas+ limits for intentions and tarot draws (owner decision, 2026-12-19).
--
--   * Intentions: a free account keeps one intention in total, of any status
--     (active, paused, completed or released). Atlas+ keeps up to 200, as before.
--     Only new intentions are checked, so intentions a free member already has are
--     kept; they cannot add another while they hold one or more. The plan is read
--     with private.membership_allowance (the same source as public.atlas_membership).
--   * Tarot draws: public.atlas_claim_tarot_draw() records a draw before the app
--     shows it. Free: one draw in any 12 hours. Atlas+: ten draws in any 24 hours.
--     Only the time of each draw is stored (no cards), and rows older than a day
--     are removed on the member's next claim. The card of the day is not a draw.
--
-- Forward recovery: to lift the intention rule, replace private.atlas_intention_before
-- with its body from 20261218165230_atlas_intentions.sql. To lift the tarot rule,
-- the app falls back to its own count if the function is missing, so the function
-- can be dropped (drop function public.atlas_claim_tarot_draw()); the table can stay.

create or replace function private.atlas_intention_before()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_count integer;
begin
  if tg_op = 'INSERT' then
    perform pg_advisory_xact_lock(hashtextextended('atlas-intentions:' || new.user_id::text, 0));
    select count(*) into v_count from public.atlas_intentions where user_id = new.user_id;
    if v_count >= 200 then
      raise exception using errcode = 'P0001', message = 'INTENTION_LIMIT_REACHED';
    end if;
    -- Free accounts keep one intention, of any status. Atlas+ keeps up to 200.
    if v_count >= 1
       and coalesce(private.membership_allowance(new.user_id, 'birth_profiles.saved') ->> 'plan', 'free') <> 'premium' then
      raise exception using errcode = 'P0001', message = 'INTENTION_FREE_LIMIT';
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

-- Tarot draws ---------------------------------------------------------------

create table public.atlas_tarot_draws (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  drawn_at timestamptz not null default now()
);
create index atlas_tarot_draws_user_time on public.atlas_tarot_draws (user_id, drawn_at desc);
alter table public.atlas_tarot_draws enable row level security;
revoke all on public.atlas_tarot_draws from anon, authenticated;
grant select on public.atlas_tarot_draws to authenticated;
grant all on public.atlas_tarot_draws to service_role;
create policy atlas_tarot_draws_select_own on public.atlas_tarot_draws
for select to authenticated using ((select auth.uid()) = user_id);
-- No insert, update or delete policies: draws are recorded only by the function below.

comment on table public.atlas_tarot_draws is
  'Times of the member''s recent tarot draws, for the free (1 per 12 hours) and Atlas+ (10 per 24 hours) limits. Kept for a day.';

/**
 * Claims one tarot draw for the signed-in member.
 * Returns { ok, plan, remaining, nextAt }: ok true records the draw; ok false means the
 * limit is reached and nextAt is when the next draw becomes available.
 */
create function public.atlas_claim_tarot_draw()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_plan text;
  v_max integer;
  v_window interval;
  v_count integer;
  v_next timestamptz;
begin
  if v_user is null then
    raise exception using errcode = '28000', message = 'NOT_SIGNED_IN';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('atlas-tarot:' || v_user::text, 0));
  v_plan := coalesce(private.membership_allowance(v_user, 'birth_profiles.saved') ->> 'plan', 'free');
  if v_plan = 'premium' then v_max := 10; v_window := interval '24 hours';
  else v_max := 1; v_window := interval '12 hours'; end if;
  delete from public.atlas_tarot_draws where user_id = v_user and drawn_at < now() - interval '24 hours';
  select count(*) into v_count
  from public.atlas_tarot_draws where user_id = v_user and drawn_at > now() - v_window;
  if v_count >= v_max then
    -- A draw frees up when enough of the draws in the window have aged out of it.
    select drawn_at + v_window into v_next
    from public.atlas_tarot_draws where user_id = v_user and drawn_at > now() - v_window
    order by drawn_at asc offset (v_count - v_max) limit 1;
    return jsonb_build_object('ok', false, 'plan', v_plan, 'remaining', 0, 'nextAt', v_next);
  end if;
  insert into public.atlas_tarot_draws (user_id) values (v_user);
  return jsonb_build_object('ok', true, 'plan', v_plan, 'remaining', v_max - v_count - 1, 'nextAt', null);
end;
$$;
revoke all on function public.atlas_claim_tarot_draw() from public, anon;
grant execute on function public.atlas_claim_tarot_draw() to authenticated;
