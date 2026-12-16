-- BlueDeck: the administrators' Bluesky reading and posting deck at /deck (lib/bluedeck*.ts,
-- app/api/admin/deck). Additive only, apart from atlas_bluesky_claim, which now also counts the
-- deck's posts from the Celestial Atlas account in its 15-minute rule.
--
-- Accounts are added with an app password, which is used for that one sign-in and never stored.
-- Each account's session tokens are kept encrypted in Supabase Vault under the name
-- 'atlas_deck_session_<account id>', bound to the account's DID. Decks (named column layouts) belong
-- to the administrator who made them and follow them across devices; reading positions stay on each
-- device. Posts made from the deck (drafts, scheduled posts, receipts and failures) are kept for the
-- Outbox. Only the server (service role) reads or writes these tables: row-level security is on with
-- no policies, and the API roles have no privileges. No member data is stored here.

create table public.atlas_deck_settings (
  id smallint primary key default 1 check (id = 1),
  -- Separate switches (PRD R3): stop every new post and action, or only scheduled sending.
  writes_paused boolean not null default false,
  dispatch_paused boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
insert into public.atlas_deck_settings (id) values (1);

create table public.atlas_deck_accounts (
  id uuid primary key default gen_random_uuid(),
  did text not null unique check (did ~ '^did:(plc|web):[a-zA-Z0-9._:%-]{1,200}$'),
  handle text not null check (char_length(handle) between 3 and 253),
  display_name text check (display_name is null or char_length(display_name) <= 640),
  avatar text check (avatar is null or char_length(avatar) <= 1000),
  service text not null check (service ~ '^https://[^/?#@]+$'),
  -- active; needs_sign_in when the session could not be renewed (scheduled posts wait).
  status text not null default 'active' check (status in ('active', 'needs_sign_in')),
  last_error text check (last_error is null or char_length(last_error) <= 300),
  added_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.atlas_deck_decks (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  position smallint not null default 0,
  -- The columns, in order (validated by the server: type, account, source, filters, width, paused).
  columns jsonb not null default '[]'::jsonb
    check (jsonb_typeof(columns) = 'array' and jsonb_array_length(columns) <= 30 and pg_column_size(columns) <= 65536),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index atlas_deck_decks_owner on public.atlas_deck_decks (owner, position);

-- Drafts, scheduled posts, receipts and failures (the Outbox). A scheduled post is stored in UTC with
-- the time zone it was chosen in; the posting job (every 5 minutes) claims it once ('sending'), then
-- it is 'published' with its post address, or 'needs_attention' with the error. A post whose sending
-- did not finish is never sent again on its own: it needs an administrator to look first.
create table public.atlas_deck_posts (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.atlas_deck_accounts(id) on delete cascade,
  status text not null default 'draft'
    check (status in ('draft', 'scheduled', 'sending', 'published', 'needs_attention', 'cancelled')),
  text text not null default '' check (char_length(text) <= 3000),
  langs text[] not null default '{}' check (cardinality(langs) <= 3),
  -- Images: up to four { path, alt, mime, width, height } in the private deck-media bucket.
  images jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array' and jsonb_array_length(images) <= 4),
  -- A reply ({ root, parent } strong refs) or quote ({ uri, cid }), and a link card ({ uri, title, description }).
  reply jsonb,
  quote jsonb,
  link_card jsonb,
  scheduled_at timestamptz,
  time_zone text check (time_zone is null or char_length(time_zone) <= 64),
  claimed_at timestamptz,
  post_uri text,
  post_url text,
  published_at timestamptz,
  error text check (error is null or char_length(error) <= 500),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint atlas_deck_posts_scheduled check (status <> 'scheduled' or scheduled_at is not null)
);
create index atlas_deck_posts_due on public.atlas_deck_posts (status, scheduled_at);
create index atlas_deck_posts_account on public.atlas_deck_posts (account_id, updated_at desc);
create index atlas_deck_posts_published on public.atlas_deck_posts (published_at) where published_at is not null;

alter table public.atlas_deck_settings enable row level security;
alter table public.atlas_deck_accounts enable row level security;
alter table public.atlas_deck_decks enable row level security;
alter table public.atlas_deck_posts enable row level security;
revoke all on public.atlas_deck_settings, public.atlas_deck_accounts, public.atlas_deck_decks, public.atlas_deck_posts
  from public, anon, authenticated;
grant all on public.atlas_deck_settings, public.atlas_deck_accounts, public.atlas_deck_decks, public.atlas_deck_posts
  to service_role;

-- Images for drafts and scheduled posts (JPEG or PNG, at most 1 MB as Bluesky allows). Private; only
-- the server reads them, and a published post's images are removed.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('deck-media', 'deck-media', false, 1000000, array['image/jpeg', 'image/png']::text[])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Each account's session (access and refresh tokens and its DID; never the password) in Vault.
create or replace function public.atlas_deck_session_get(p_account uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  return (select decrypted_secret::jsonb from vault.decrypted_secrets
          where name = 'atlas_deck_session_' || p_account::text limit 1);
end; $$;

create or replace function public.atlas_deck_session_set(p_account uuid, p_session jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  sid uuid;
  n text := 'atlas_deck_session_' || p_account::text;
begin
  select id into sid from vault.secrets where name = n limit 1;
  if p_session is null then
    if sid is not null then delete from vault.secrets where id = sid; end if;
  elsif sid is null then
    perform vault.create_secret(p_session::text, n, 'BlueDeck Bluesky session (tokens only, no password)');
  else
    perform vault.update_secret(sid, p_session::text);
  end if;
end; $$;

-- The 15-minute rule, for both the automatic posts and the deck: no top-level post from an account
-- within p_gap_seconds of another from the same account (replies do not count). The deck's posts
-- from the account the automatic posts use (atlas_bluesky_settings.account_did) count for both.
create or replace function public.atlas_deck_claim(p_id uuid, p_from text[], p_gap_seconds integer)
returns text language plpgsql security definer set search_path = '' as $$
declare
  since timestamptz := now() - make_interval(secs => greatest(p_gap_seconds, 0));
  acc uuid;
  acc_did text;
  is_reply boolean;
begin
  perform pg_advisory_xact_lock(hashtext('public.atlas_bluesky_claim'));
  select p.account_id, a.did, p.reply is not null into acc, acc_did, is_reply
    from public.atlas_deck_posts p join public.atlas_deck_accounts a on a.id = p.account_id
    where p.id = p_id;
  if acc is null then return 'taken'; end if;
  if not is_reply and (
    exists (
      select 1 from public.atlas_deck_posts
      where id <> p_id and account_id = acc and reply is null
        and (published_at > since or (status = 'sending' and claimed_at > since))
    )
    or (
      acc_did = (select account_did from public.atlas_bluesky_settings where id = 1)
      and exists (
        select 1 from public.atlas_bluesky_posts
        where posted_at > since or (status = 'posting' and claimed_at > since)
      )
    )
  ) then
    return 'gap';
  end if;
  update public.atlas_deck_posts
    set status = 'sending', error = null, claimed_at = now(), updated_at = now()
    where id = p_id and status = any (p_from);
  if not found then return 'taken'; end if;
  return 'claimed';
end; $$;

create or replace function public.atlas_bluesky_claim(p_id uuid, p_from text[], p_gap_seconds integer)
returns text language plpgsql security definer set search_path = '' as $$
declare since timestamptz := now() - make_interval(secs => greatest(p_gap_seconds, 0));
begin
  perform pg_advisory_xact_lock(hashtext('public.atlas_bluesky_claim'));
  if exists (
    select 1 from public.atlas_bluesky_posts
    where id <> p_id and (posted_at > since or (status = 'posting' and claimed_at > since))
  ) or exists (
    select 1 from public.atlas_deck_posts p join public.atlas_deck_accounts a on a.id = p.account_id
    where a.did = (select account_did from public.atlas_bluesky_settings where id = 1)
      and p.reply is null
      and (p.published_at > since or (p.status = 'sending' and p.claimed_at > since))
  ) then
    return 'gap';
  end if;
  update public.atlas_bluesky_posts
    set status = 'posting', error = null, claimed_at = now()
    where id = p_id and status = any (p_from);
  if not found then return 'taken'; end if;
  return 'claimed';
end; $$;

revoke execute on function public.atlas_deck_session_get(uuid) from public, anon, authenticated;
revoke execute on function public.atlas_deck_session_set(uuid, jsonb) from public, anon, authenticated;
revoke execute on function public.atlas_deck_claim(uuid, text[], integer) from public, anon, authenticated;
revoke execute on function public.atlas_bluesky_claim(uuid, text[], integer) from public, anon, authenticated;
grant execute on function public.atlas_deck_session_get(uuid) to service_role;
grant execute on function public.atlas_deck_session_set(uuid, jsonb) to service_role;
grant execute on function public.atlas_deck_claim(uuid, text[], integer) to service_role;
grant execute on function public.atlas_bluesky_claim(uuid, text[], integer) to service_role;

comment on table public.atlas_deck_settings is 'BlueDeck switches: pause new posts and actions, or only scheduled sending.';
comment on table public.atlas_deck_accounts is 'Bluesky accounts added to BlueDeck (no tokens; those are in Vault per account).';
comment on table public.atlas_deck_decks is 'BlueDeck decks: named column layouts of each administrator.';
comment on table public.atlas_deck_posts is 'BlueDeck drafts, scheduled posts, receipts and failures. Contains no member data.';
