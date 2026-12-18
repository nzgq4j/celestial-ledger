import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Dry run of the badges migration: every migration in order, in an in-process
// PostgreSQL with stand-ins for Supabase's auth and storage schemas. Row-level
// security is exercised as the `authenticated` role.

let db: PGlite;
const alice = "40000000-0000-4000-8000-000000000001";
const bob = "40000000-0000-4000-8000-000000000002";

async function as<T>(uid: string, run: () => Promise<T>): Promise<T> {
  await db.exec(`set app.uid = '${uid}'; set role authenticated;`);
  try {
    return await run();
  } finally {
    await db.exec("reset role; set app.uid = '';");
  }
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth; create schema if not exists private; create schema storage;
    create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects(id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner uuid);
    create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb default '{}'::jsonb, created_at timestamptz default now());
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid', true), '')::uuid $$;
    create function auth.role() returns text language sql stable as $$ select 'authenticated' $$;
    create function auth.jwt() returns jsonb language sql stable as $$ select '{}'::jsonb $$;
    grant usage on schema auth to authenticated, anon;`);
  for (const file of readdirSync("supabase/migrations").sort())
    await db.exec(readFileSync(`supabase/migrations/${file}`, "utf8"));
  await db.exec(`insert into auth.users(id) values ('${alice}'), ('${bob}');`);
}, 120_000);

afterAll(async () => {
  await db?.close();
});

describe("Celestial Atlas badges migration", () => {
  it("lets members earn and read only their own badges, once each, with a server time", async () => {
    await as(alice, () =>
      db.query(
        "insert into public.atlas_badges(user_id, badge_id, earned_at) values ($1, 'first_light', '2000-01-01')",
        [alice],
      ),
    );
    const mine = await as(alice, () =>
      db.query<{ badge_id: string; earned_at: Date }>(
        "select badge_id, earned_at from public.atlas_badges",
      ),
    );
    expect(mine.rows.map((r) => r.badge_id)).toEqual(["first_light"]);
    expect(new Date(mine.rows[0].earned_at).getFullYear()).toBeGreaterThan(
      2000,
    );

    await expect(
      as(alice, () =>
        db.query(
          "insert into public.atlas_badges(user_id, badge_id) values ($1, 'first_light')",
          [alice],
        ),
      ),
    ).rejects.toThrow();
    await expect(
      as(alice, () =>
        db.query(
          "insert into public.atlas_badges(user_id, badge_id) values ($1, 'new_moon')",
          [bob],
        ),
      ),
    ).rejects.toThrow();
    await expect(
      as(alice, () =>
        db.query(
          "insert into public.atlas_badges(user_id, badge_id) values ($1, 'Not A Badge!')",
          [alice],
        ),
      ),
    ).rejects.toThrow();
    const bobs = await as(bob, () =>
      db.query("select * from public.atlas_badges"),
    );
    expect(bobs.rows).toHaveLength(0);
    await expect(
      as(alice, () =>
        db.query("delete from public.atlas_badges where user_id = $1", [alice]),
      ),
    ).rejects.toThrow();
  });

  it("keeps badge progress owner-only and within its limits", async () => {
    await as(alice, () =>
      db.query(
        "insert into public.atlas_badge_progress(user_id, check_in_days, last_check_in, majors_drawn, journal_kinds) values ($1, 1, '2026-12-15', '{0,21}', '{tarot}')",
        [alice],
      ),
    );
    await as(alice, () =>
      db.query(
        "update public.atlas_badge_progress set check_in_days = 2, last_check_in = '2026-12-16' where user_id = $1",
        [alice],
      ),
    );
    const row = await as(alice, () =>
      db.query<{ check_in_days: number }>(
        "select check_in_days from public.atlas_badge_progress",
      ),
    );
    expect(row.rows[0].check_in_days).toBe(2);

    const bobSees = await as(bob, () =>
      db.query("select * from public.atlas_badge_progress"),
    );
    expect(bobSees.rows).toHaveLength(0);
    const bobUpdate = await as(bob, () =>
      db.query(
        "update public.atlas_badge_progress set check_in_days = 99 where user_id = $1",
        [alice],
      ),
    );
    expect(bobUpdate.affectedRows ?? 0).toBe(0);

    for (const bad of [
      "majors_drawn = '{22}'",
      "journal_kinds = '{diary}'",
      "check_in_days = -1",
    ])
      await expect(
        as(alice, () =>
          db.query(
            `update public.atlas_badge_progress set ${bad} where user_id = $1`,
            [alice],
          ),
        ),
      ).rejects.toThrow();
  });

  it("accepts the upserts the app sends", async () => {
    // saveBadges: insert badges, skipping ones already saved.
    await as(alice, () =>
      db.query(
        "insert into public.atlas_badges(user_id, badge_id) values ($1, 'first_light'), ($1, 'daily_draw') on conflict (user_id, badge_id) do nothing",
        [alice],
      ),
    );
    const badges = await as(alice, () =>
      db.query<{ badge_id: string }>(
        "select badge_id from public.atlas_badges order by badge_id",
      ),
    );
    expect(badges.rows.map((r) => r.badge_id)).toEqual([
      "daily_draw",
      "first_light",
    ]);
    // saveBadges: the progress row, created or replaced.
    await as(alice, () =>
      db.query(
        "insert into public.atlas_badge_progress(user_id, check_in_days, last_check_in, majors_drawn, journal_kinds) values ($1, 3, '2026-12-17', '{0,1,21}', '{tarot,horoscope}') on conflict (user_id) do update set check_in_days = excluded.check_in_days, last_check_in = excluded.last_check_in, majors_drawn = excluded.majors_drawn, journal_kinds = excluded.journal_kinds",
        [alice],
      ),
    );
    const row = await as(alice, () =>
      db.query<{ check_in_days: number; majors_drawn: number[] }>(
        "select check_in_days, majors_drawn from public.atlas_badge_progress",
      ),
    );
    expect(row.rows[0].check_in_days).toBe(3);
    expect(row.rows[0].majors_drawn).toEqual([0, 1, 21]);
    // Another member's upsert cannot touch Alice's row.
    await expect(
      as(bob, () =>
        db.query(
          "insert into public.atlas_badge_progress(user_id, check_in_days) values ($1, 50) on conflict (user_id) do update set check_in_days = excluded.check_in_days",
          [alice],
        ),
      ),
    ).rejects.toThrow();
  });

  it("stores the badge collections within their limits", async () => {
    await as(alice, () =>
      db.query(
        "update public.atlas_badge_progress set sun_seasons = '{0,11}', day_animals = '{3}', cards_seen = '{major-0,major-21,cups-13,wands-0}', stars_sections = '{chart,compat}', core_numbers = '{lifePath,soulUrge}', pillars_read = '{1,10}' where user_id = $1",
        [alice],
      ),
    );
    const row = await as(alice, () =>
      db.query<{ cards_seen: string[]; pillars_read: number[] }>(
        "select cards_seen, pillars_read from public.atlas_badge_progress",
      ),
    );
    expect(row.rows[0].cards_seen).toEqual([
      "major-0",
      "major-21",
      "cups-13",
      "wands-0",
    ]);
    expect(row.rows[0].pillars_read).toEqual([1, 10]);
    await as(alice, () =>
      db.query(
        "insert into public.atlas_badges(user_id, badge_id) values ($1, 'wheel_of_year'), ($1, 'student_of_sky') on conflict (user_id, badge_id) do nothing",
        [alice],
      ),
    );
    for (const bad of [
      "sun_seasons = '{12}'",
      "day_animals = '{-1}'",
      "cards_seen = '{major-22}'",
      "cards_seen = '{cups-14}'",
      "cards_seen = '{joker}'",
      "stars_sections = '{tarot}'",
      "core_numbers = '{luck}'",
      "pillars_read = '{0}'",
      "pillars_read = '{11}'",
    ])
      await expect(
        as(alice, () =>
          db.query(
            `update public.atlas_badge_progress set ${bad} where user_id = $1`,
            [alice],
          ),
        ),
      ).rejects.toThrow();
  });

  it("deletes badges and progress with the account", async () => {
    await db.query("delete from auth.users where id = $1", [alice]);
    const left = await db.query<{ n: number }>(
      "select (select count(*) from public.atlas_badges where user_id = $1) + (select count(*) from public.atlas_badge_progress where user_id = $1) as n",
      [alice],
    );
    expect(Number(left.rows[0].n)).toBe(0);
  });
});
