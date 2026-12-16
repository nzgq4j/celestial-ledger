-- Bluesky posts for the Celestial Atlas account (lib/bluesky.ts, lib/bluesky-plan.ts). Additive only.
--
-- Automatic posts: a few signs a day, chosen at random from the signs not yet posted in the current
-- round of twelve, each a daily horoscope with its card, at random times planned for that UTC day.
-- Administrators (public.admin_roles, role site_admin) switch posting on, choose how many posts a day,
-- connect the account, preview and post by hand from the app (Account > Settings > Bluesky).
-- Only the server (service role) reads or writes these tables: row-level security is on with no
-- policies, and the API roles have no privileges.

create table public.atlas_bluesky_settings (
  id smallint primary key default 1 check (id = 1),
  enabled boolean not null default false,
  per_day smallint not null default 3 check (per_day between 1 and 6),
  account_handle text,
  account_did text,
  connected_at timestamptz,
  last_error text check (last_error is null or char_length(last_error) <= 300),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
insert into public.atlas_bluesky_settings (id) values (1);

-- One row per post. Automatic posts are planned ahead (status 'planned', with their time), claimed
-- ('posting') so a post never goes out twice, then 'posted' or 'failed'; a planned post whose time
-- passed more than three hours ago becomes 'missed'. Manual posts start at 'posting'.
create table public.atlas_bluesky_posts (
  id uuid primary key default gen_random_uuid(),
  sign text not null check (sign in ('aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces')),
  period text not null default 'daily' check (period in ('daily','weekly')),
  day date not null,
  slot_at timestamptz not null,
  manual boolean not null default false,
  status text not null default 'planned' check (status in ('planned','posting','posted','failed','missed','skipped')),
  text text check (text is null or char_length(text) <= 3000),
  alt text check (alt is null or char_length(alt) <= 2000),
  error text check (error is null or char_length(error) <= 500),
  post_uri text,
  post_url text,
  posted_at timestamptz,
  posted_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
-- One automatic post per sign per day.
create unique index atlas_bluesky_posts_auto_day on public.atlas_bluesky_posts (day, sign) where not manual;
create index atlas_bluesky_posts_due on public.atlas_bluesky_posts (status, slot_at);
create index atlas_bluesky_posts_recent on public.atlas_bluesky_posts (slot_at desc);

alter table public.atlas_bluesky_settings enable row level security;
alter table public.atlas_bluesky_posts enable row level security;
revoke all on public.atlas_bluesky_settings, public.atlas_bluesky_posts from public, anon, authenticated;
grant all on public.atlas_bluesky_settings, public.atlas_bluesky_posts to service_role;

-- The Bluesky session (access and refresh tokens; never the password), kept encrypted in Supabase
-- Vault under the name 'atlas_bluesky_session'. Only the service role may call these.
create or replace function public.atlas_bluesky_session_get() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  return (select decrypted_secret::jsonb from vault.decrypted_secrets where name = 'atlas_bluesky_session' limit 1);
end; $$;

create or replace function public.atlas_bluesky_session_set(p_session jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare sid uuid;
begin
  select id into sid from vault.secrets where name = 'atlas_bluesky_session' limit 1;
  if p_session is null then
    if sid is not null then delete from vault.secrets where id = sid; end if;
  elsif sid is null then
    perform vault.create_secret(p_session::text, 'atlas_bluesky_session', 'Bluesky session for Celestial Atlas posts (tokens only, no password)');
  else
    perform vault.update_secret(sid, p_session::text);
  end if;
end; $$;

revoke execute on function public.atlas_bluesky_session_get() from public, anon, authenticated;
revoke execute on function public.atlas_bluesky_session_set(jsonb) from public, anon, authenticated;
grant execute on function public.atlas_bluesky_session_get() to service_role;
grant execute on function public.atlas_bluesky_session_set(jsonb) to service_role;

comment on table public.atlas_bluesky_settings is 'Bluesky posting switch, posts a day and the connected account (no tokens; those are in Vault).';
comment on table public.atlas_bluesky_posts is 'Planned and published Bluesky posts. Contains no member data.';
