-- Personal Year campaign measurement (decision 1A in docs/campaigns/personal-year/plan.md).
-- One row per UTC day, campaign tag and event name, holding a count. Nothing else is stored:
-- no IP address, cookie, account, birth date or Personal Year number. Written only by the
-- server route app/api/campaign/count through the service role. Additive: one new table and
-- one new function; nothing existing changes.

create table public.campaign_event_counts (
  day date not null,
  campaign text not null check (campaign ~ '^personal_year_[0-9]{4}$'),
  event text not null check (event in (
    'calculator_result', 'share_click', 'download_click', 'copy_click', 'play_click', 'webapp_click',
    'app_card_view', 'app_calendar_click', 'app_reflection_saved'
  )),
  count bigint not null default 0 check (count >= 0),
  primary key (day, campaign, event)
);

comment on table public.campaign_event_counts is
  'Aggregate campaign event counts per UTC day. No personal data. Written by the service role only.';

alter table public.campaign_event_counts enable row level security;
revoke all on public.campaign_event_counts from public, anon, authenticated;
grant select, insert, update on public.campaign_event_counts to service_role;
-- Only the service role reaches the table; the policy says so explicitly rather than relying on
-- the role's ability to bypass row-level security.
create policy campaign_event_counts_service on public.campaign_event_counts
  for all to service_role using (true) with check (true);

create function public.count_campaign_event(p_campaign text, p_event text)
returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.campaign_event_counts as c (day, campaign, event, count)
  values ((now() at time zone 'utc')::date, p_campaign, p_event, 1)
  on conflict (day, campaign, event) do update set count = c.count + 1;
$$;

revoke all on function public.count_campaign_event(text, text) from public, anon, authenticated;
grant execute on function public.count_campaign_event(text, text) to service_role;
