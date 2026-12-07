-- Atlas+ on Google Play: link the USD 6.99 yearly price (catalog version 2,
-- 3-day trial) to the Play subscription and make it the current price.
--
-- Play Console must have, for package com.celestialatlas.app:
--   subscription product  atlas
--   base plan             yearly      (auto-renewing, 1 year, USD 6.99)
--   offer                 free-trial  (3-day free trial, new customers)
--
-- An active price used to require a Stripe price id. It now needs a Stripe
-- price or a Google Play product, so Atlas+ can be sold on Google Play before
-- the Stripe price exists. The website is unaffected: Stripe Checkout still
-- requires a stripe_price_id (lib/stripe/catalog.ts), so web checkout stays
-- unavailable until the Stripe price is set on this same row. The legacy
-- catalog version 1 rows are already inactive.
--
-- Forward recovery: set active = false on this row (the app then shows the
-- purchase as unavailable); existing Play subscriptions keep mapping back
-- through findPlayPrice, which also reads inactive rows.
alter table public.commerce_plan_prices
  drop constraint if exists commerce_plan_prices_check;
alter table public.commerce_plan_prices
  add constraint commerce_plan_prices_active_has_store check (
    not active or stripe_price_id is not null or google_play_product_id is not null
  );

update public.commerce_plan_prices
set google_play_product_id = 'atlas',
    google_play_base_plan_id = 'yearly',
    active = true
where plan_key = 'premium'
  and billing_interval = 'year'
  and catalog_version = 2;
