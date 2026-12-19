import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Dry run of the Moon Cycle migration: every migration in order, in an in-process
// PostgreSQL with stand-ins for Supabase's auth and storage schemas. Row-level
// security and the functions are exercised as the `authenticated` role. Past days
// are simulated by moving the stored dates back, as the server clock cannot be set.

let db: PGlite;
const alice = "50000000-0000-4000-8000-000000000001";
const bob = "50000000-0000-4000-8000-000000000002";

async function as<T>(uid: string, run: () => Promise<T>): Promise<T> {
  await db.exec(`set app.uid = '${uid}'; set role authenticated;`);
  try {
    return await run();
  } finally {
    await db.exec("reset role; set app.uid = '';");
  }
}

type Moon = {
  status?: string;
  nights: number;
  lastDay: string;
  fullUntil: string | null;
  signs: number[];
  rounds: number;
  stars: number[];
  taskWindow: string | null;
  tasksDone: string[];
  tasksOpen: boolean;
  lost: number;
  lit: number | null;
  wheel: boolean;
};

const checkIn = (uid: string, zone = "UTC") =>
  as(uid, () =>
    db.query<{ r: Moon }>("select public.atlas_moon_checkin($1) as r", [zone]),
  ).then((r) => r.rows[0].r);
const task = (uid: string, t: string, w: string, zone = "UTC") =>
  as(uid, () =>
    db.query<{ r: Moon }>("select public.atlas_moon_task($1, $2, $3) as r", [
      t,
      w,
      zone,
    ]),
  ).then((r) => r.rows[0].r);
/** Set a member's stored Moon as if their last night was `daysAgo` days ago. */
const setMoon = (uid: string, sql: string) =>
  db.exec(`update public.atlas_moon set ${sql} where user_id = '${uid}'`);
const today = async () =>
  (
    await db.query<{ d: string }>(
      "select to_char((now() at time zone 'UTC')::date, 'YYYY-MM-DD') as d",
    )
  ).rows[0].d;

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

describe("Celestial Atlas Moon Cycle migration", () => {
  it("credits the first night once a day, by the server's date", async () => {
    const a = await checkIn(alice);
    expect(a.nights).toBe(1);
    expect(a.lastDay).toBe(await today());
    expect((await checkIn(alice)).nights).toBe(1);
  });

  it("refuses an unknown time zone and a signed-out caller", async () => {
    expect((await checkIn(alice, "Not/AZone")).status).toBe("bad_zone");
    const r = await db.query<{ r: { status: string } }>(
      "select public.atlas_moon_checkin('UTC') as r",
    );
    expect(r.rows[0].r.status).toBe("signed_out");
  });

  it("loses one night per missed day", async () => {
    await setMoon(alice, "nights = 10, last_day = current_date - 4");
    const a = await checkIn(alice);
    expect(a.lost).toBe(3);
    expect(a.nights).toBe(8);
    expect(a.tasksOpen).toBe(false);
    await setMoon(alice, "nights = 2, last_day = current_date - 30");
    expect((await checkIn(alice)).nights).toBe(1);
  });

  it("opens Sky Tasks at First Quarter", async () => {
    await setMoon(alice, "nights = 8, last_day = current_date - 1");
    const a = await checkIn(alice);
    expect(a.nights).toBe(9);
    expect(a.tasksOpen).toBe(true);
  });

  it("is Full at 28, lights the Sun's sign, holds for 7 days, then begins again", async () => {
    await setMoon(alice, "nights = 27, last_day = current_date - 1");
    const sun = (
      await db.query<{ s: number }>(
        "select private.atlas_sun_sign((now() at time zone 'UTC')::date, 'UTC') as s",
      )
    ).rows[0].s;
    const a = await checkIn(alice);
    expect(a.nights).toBe(28);
    expect(a.lit).toBe(sun);
    expect(a.signs).toEqual([sun]);
    expect(a.fullUntil).not.toBeNull();
    // Inside the hold a missed week costs nothing.
    await setMoon(
      alice,
      "last_day = current_date - 6, full_until = current_date + 1",
    );
    expect((await checkIn(alice)).nights).toBe(28);
    // After the hold a new Moon begins.
    await setMoon(
      alice,
      "last_day = current_date - 9, full_until = current_date - 1",
    );
    const b = await checkIn(alice);
    expect(b.nights).toBe(1);
    expect(b.fullUntil).toBeNull();
    expect(b.signs).toEqual([sun]);
  });

  it("lights the next unlit sign and completes the Wheel with the Turning Wheel badge", async () => {
    const sun = (
      await db.query<{ s: number }>(
        "select private.atlas_sun_sign((now() at time zone 'UTC')::date, 'UTC') as s",
      )
    ).rows[0].s;
    const others = Array.from({ length: 12 }, (_, i) => i).filter(
      (s) => s !== (sun + 1) % 12,
    );
    await setMoon(
      alice,
      `nights = 27, last_day = current_date - 1, full_until = null, wheel_signs = '{${others.join(",")}}', sky_stars = '{1,1,1,1,1,1,1,1,1,1,1,1}'`,
    );
    const a = await checkIn(alice);
    expect(a.lit).toBe((sun + 1) % 12);
    expect(a.wheel).toBe(true);
    expect(a.rounds).toBe(1);
    expect(a.signs).toEqual([]);
    expect(a.stars.every((n) => n === 0)).toBe(true);
    const badge = await as(alice, () =>
      db.query(
        "select 1 from public.atlas_badges where badge_id = 'turning_wheel'",
      ),
    );
    expect(badge.rows.length).toBe(1);
  });

  it("lights one star per Sky Task window and checks the window", async () => {
    const d = await today();
    const sun = (
      await db.query<{ s: number }>(
        "select private.atlas_sun_sign((now() at time zone 'UTC')::date, 'UTC') as s",
      )
    ).rows[0].s;
    const a = await task(alice, "article", `${d}:1`);
    expect(a.stars[sun]).toBe(1);
    expect(a.tasksDone).toEqual(["article"]);
    expect((await task(alice, "cycles", `${d}:1`)).stars[sun]).toBe(1);
    expect((await task(alice, "nonsense", `${d}:2`)).status).toBe("invalid");
    expect((await task(alice, "cycles", "2001-01-01:2")).status).toBe(
      "invalid",
    );
    expect((await task(alice, "cycles", `${d}:9`)).status).toBe("invalid");
    await checkIn(bob);
    expect((await task(bob, "cycles", `${d}:2`)).status).toBe("closed");
  });

  it("lets members read only their own Moon and write it only through the functions", async () => {
    const rows = await as(bob, () =>
      db.query<{ user_id: string }>("select user_id from public.atlas_moon"),
    );
    expect(rows.rows.map((r) => r.user_id)).toEqual([bob]);
    await expect(
      as(bob, () => db.exec("update public.atlas_moon set nights = 28")),
    ).rejects.toThrow();
    await expect(
      as(bob, () =>
        db.exec(
          `insert into public.atlas_moon(user_id, nights) values ('${bob}', 28)`,
        ),
      ),
    ).rejects.toThrow();
    await expect(
      as(bob, () =>
        db.query("select private.atlas_sun_sign(current_date, 'UTC')"),
      ),
    ).rejects.toThrow();
  });

  it("agrees with the app's astronomy-engine on the Sun's sign", async () => {
    const { longitude } =
      await import("@/celestial-atlas/src/engine/ephemeris");
    let checked = 0;
    for (let i = 0; i < 3653; i += 1) {
      const day = new Date(Date.UTC(2020, 0, 1) + i * 86_400_000);
      const iso = day.toISOString().slice(0, 10);
      const noon = new Date(`${iso}T12:00:00Z`);
      const lon = longitude("sun", noon);
      // Within 0.05 degrees (about an hour) of a sign boundary the two may differ.
      const edge = Math.min(lon % 30, 30 - (lon % 30));
      if (edge < 0.05) continue;
      const r = await db.query<{ s: number }>(
        "select private.atlas_sun_sign($1::date, 'UTC') as s",
        [iso],
      );
      expect(r.rows[0].s, iso).toBe(Math.floor(lon / 30) % 12);
      checked++;
    }
    expect(checked).toBeGreaterThan(3600);
  }, 60_000);
});
