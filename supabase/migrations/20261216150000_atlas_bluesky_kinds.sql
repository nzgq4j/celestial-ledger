-- Tarot and numerology Bluesky posts beside the horoscopes (lib/bluesky-plan.ts). Additive only:
-- new columns with defaults, one relaxed NOT NULL, one new index and one new function; existing
-- rows and the existing horoscope posting keep working unchanged.
--
-- Each kind has its own switch and posts a day; the existing `enabled` stays the switch for all
-- automatic posts and `per_day` stays the horoscope posts a day. Tarot posts are a card of the day
-- (subject 'deck:card', e.g. 'traditional:major-0'); numerology posts are one core number's
-- meaning (subject 'type:number', e.g. 'lifePath:7'). Horoscope posts keep `sign`.
--
-- No post goes out within 15 minutes of the previous one, whatever its kind or whoever posted it:
-- every post is claimed through atlas_bluesky_claim, which holds a lock while it checks the last
-- post and any post still being sent.

alter table public.atlas_bluesky_settings
  add column horoscope_enabled boolean not null default true,
  add column tarot_enabled boolean not null default false,
  add column tarot_per_day smallint not null default 1 check (tarot_per_day between 1 and 6),
  add column numerology_enabled boolean not null default false,
  add column numerology_per_day smallint not null default 1 check (numerology_per_day between 1 and 6);

alter table public.atlas_bluesky_posts
  add column kind text not null default 'horoscope' check (kind in ('horoscope','tarot','numerology')),
  add column subject text check (subject is null or subject ~ '^[a-zA-Z]+:[a-z0-9-]{1,20}$'),
  add column claimed_at timestamptz,
  alter column sign drop not null,
  add constraint atlas_bluesky_posts_kind_subject check (
    (kind = 'horoscope' and sign is not null)
    or (kind <> 'horoscope' and sign is null and subject is not null)
  );
-- One automatic tarot or numerology post per subject per day (horoscopes keep (day, sign)).
create unique index atlas_bluesky_posts_auto_day_subject
  on public.atlas_bluesky_posts (day, kind, subject) where not manual and kind <> 'horoscope';
create index atlas_bluesky_posts_posted on public.atlas_bluesky_posts (posted_at desc) where posted_at is not null;

-- Claims a post for sending: 'claimed', 'gap' (a post went out, or is being sent, within the last
-- p_gap_seconds) or 'taken' (the post is no longer in one of p_from). A post being sent counts for
-- the gap only while its claim is recent, so a send that died does not block posting for good.
create or replace function public.atlas_bluesky_claim(p_id uuid, p_from text[], p_gap_seconds integer)
returns text language plpgsql security definer set search_path = '' as $$
declare since timestamptz := now() - make_interval(secs => greatest(p_gap_seconds, 0));
begin
  perform pg_advisory_xact_lock(hashtext('public.atlas_bluesky_claim'));
  if exists (
    select 1 from public.atlas_bluesky_posts
    where id <> p_id and (posted_at > since or (status = 'posting' and claimed_at > since))
  ) then
    return 'gap';
  end if;
  update public.atlas_bluesky_posts
    set status = 'posting', error = null, claimed_at = now()
    where id = p_id and status = any (p_from);
  if not found then return 'taken'; end if;
  return 'claimed';
end; $$;

revoke execute on function public.atlas_bluesky_claim(uuid, text[], integer) from public, anon, authenticated;
grant execute on function public.atlas_bluesky_claim(uuid, text[], integer) to service_role;

comment on column public.atlas_bluesky_posts.kind is 'horoscope (sign), tarot (subject deck:card) or numerology (subject type:number).';
