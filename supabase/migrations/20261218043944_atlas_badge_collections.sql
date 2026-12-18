-- Celestial Atlas badge collections (additive only).
--
-- Progress for the second set of badges, on the existing owner-only
-- atlas_badge_progress row. Every column defaults to an empty list, so existing
-- rows and older app versions keep working. Nothing here is personal: no birth
-- data and nothing a reading said.
--   * sun_seasons: sun-sign seasons (0 Aries to 11 Pisces) the app was opened in;
--   * day_animals: animals (0 Rat to 11 Pig) of the days the app was opened;
--   * cards_seen: tarot card ids drawn at least once ("major-0", "cups-3");
--   * stars_sections: Stars page sections opened;
--   * core_numbers: core numbers viewed on the Numbers page;
--   * pillars_read: Reading Room categories with an article read to the end.

alter table public.atlas_badge_progress
  add column sun_seasons smallint[] not null default '{}'
    check (cardinality(sun_seasons) <= 12
      and sun_seasons <@ '{0,1,2,3,4,5,6,7,8,9,10,11}'::smallint[]),
  add column day_animals smallint[] not null default '{}'
    check (cardinality(day_animals) <= 12
      and day_animals <@ '{0,1,2,3,4,5,6,7,8,9,10,11}'::smallint[]),
  add column cards_seen text[] not null default '{}'
    check (cardinality(cards_seen) <= 78
      and array_to_string(cards_seen, ',') ~ '^((major-([0-9]|1[0-9]|2[01])|(wands|cups|swords|pentacles)-([0-9]|1[0-3]))(,|$))*$'),
  add column stars_sections text[] not null default '{}'
    check (cardinality(stars_sections) <= 4
      and stars_sections <@ '{horoscope,chart,transits,compat}'::text[]),
  add column core_numbers text[] not null default '{}'
    check (cardinality(core_numbers) <= 5
      and core_numbers <@ '{lifePath,expression,soulUrge,personality,birthday}'::text[]),
  add column pillars_read smallint[] not null default '{}'
    check (cardinality(pillars_read) <= 10
      and pillars_read <@ '{1,2,3,4,5,6,7,8,9,10}'::smallint[]);

comment on column public.atlas_badge_progress.cards_seen is
  'Tarot card ids drawn at least once, for the Four Suits and Whole Deck badges.';
