-- Complimentary Atlas+ memberships (for example, the Google Play review account).
--
-- Additive: widens two check constraints so a subscription row may use
-- provider 'complimentary' with no Stripe or Google Play identifiers.
-- Existing rows are unaffected. Grants are made by an owner with SQL; no
-- route creates complimentary rows.
--
-- Forward recovery: delete or cancel the complimentary rows, then re-add the
-- previous constraints:
--   check (provider in ('stripe','google_play'))
--   check ((provider = 'stripe' and billing_customer_id is not null and stripe_subscription_id is not null)
--          or (provider = 'google_play' and google_play_purchase_token is not null))

alter table public.account_subscriptions
  drop constraint account_subscriptions_provider_check,
  add constraint account_subscriptions_provider_check
    check (provider in ('stripe', 'google_play', 'complimentary'));

alter table public.account_subscriptions
  drop constraint account_subscriptions_provider_ids_check,
  add constraint account_subscriptions_provider_ids_check check (
    (provider = 'stripe' and billing_customer_id is not null and stripe_subscription_id is not null)
    or (provider = 'google_play' and google_play_purchase_token is not null)
    or (provider = 'complimentary'
        and billing_customer_id is null
        and stripe_subscription_id is null
        and google_play_purchase_token is null)
  );

comment on column public.account_subscriptions.provider is
  'Billing provider. stripe rows carry billing_customer_id and stripe_subscription_id; google_play rows carry google_play_purchase_token; complimentary rows are owner-granted and carry no billing identifiers.';
