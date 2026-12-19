import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Dry run of the free and Atlas+ limits migration (20261219180000_atlas_free_limits):
// every migration in order, in an in-process PostgreSQL with stand-ins for Supabase's
// auth and storage schemas, exercised as the `authenticated` role.

let db: PGlite;
const free = "60000000-0000-4000-8000-000000000001";
const plus = "60000000-0000-4000-8000-000000000002";
const lapsed = "60000000-0000-4000-8000-000000000003";
const other = "60000000-0000-4000-8000-000000000004";

async function as<T>(uid: string, run: () => Promise<T>): Promise<T> {
  await db.exec(`set app.uid = '${uid}'; set role authenticated;`);
  try {
    return await run();
  } finally {
    await db.exec("reset role; set app.uid = '';");
  }
}

const insertIntention = (uid: string, statement = "Rest before I am tired") =>
  as(uid, () =>
    db.query<{ id: string }>(
      `insert into public.atlas_intentions(user_id, statement, duration, starts_on)
       values ($1, $2, 'open', '2026-12-19') returning id`,
      [uid, statement],
    ),
  );

type Claim = {
  ok: boolean;
  plan: string;
  remaining: number;
  nextAt: string | null;
};
const claim = async (uid: string): Promise<Claim> =>
  (
    await as(uid, () =>
      db.query<{ c: Claim }>("select public.atlas_claim_tarot_draw() as c"),
    )
  ).rows[0].c;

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
  await db.exec(
    `insert into auth.users(id) values ('${free}'), ('${plus}'), ('${lapsed}'), ('${other}');
     insert into public.billing_customers(id, user_id, stripe_customer_id) values ('${plus}', '${plus}', 'cus_plus'), ('${lapsed}', '${lapsed}', 'cus_lapsed');
     insert into public.account_subscriptions(user_id, billing_customer_id, plan_key, stripe_subscription_id, status, current_period_start, current_period_end)
       values ('${plus}', '${plus}', 'premium', 'sub_plus', 'trialing', now(), now() + interval '3 days'),
              ('${lapsed}', '${lapsed}', 'premium', 'sub_lapsed', 'canceled', now() - interval '1 year', now() - interval '1 day');`,
  );
}, 120_000);

afterAll(async () => {
  await db?.close();
});

describe("free and Atlas+ limits: intentions", () => {
  it("lets a free account keep one intention, of any status", async () => {
    const { rows } = await insertIntention(free);
    await expect(insertIntention(free, "A second one")).rejects.toThrow(
      "INTENTION_FREE_LIMIT",
    );
    // Closing the one it has does not free the place: deleting it does.
    await as(free, () =>
      db.query(
        "update public.atlas_intentions set status = 'released', last_action = 'released' where id = $1",
        [rows[0].id],
      ),
    );
    await expect(insertIntention(free, "A second one")).rejects.toThrow(
      "INTENTION_FREE_LIMIT",
    );
    await as(free, () =>
      db.query("delete from public.atlas_intentions where id = $1", [
        rows[0].id,
      ]),
    );
    await expect(insertIntention(free, "A fresh start")).resolves.toBeTruthy();
  });

  it("lets Atlas+ keep many", async () => {
    for (let i = 0; i < 5; i++) await insertIntention(plus, `Intention ${i}`);
    const { rows } = await as(plus, () =>
      db.query<{ n: number }>(
        "select count(*)::int as n from public.atlas_intentions",
      ),
    );
    expect(rows[0].n).toBe(5);
  });

  it("keeps the intentions of a member whose Atlas+ ended, and blocks new ones", async () => {
    // Recorded while the member had Atlas+ (as the service role, which skips the plan check timing).
    await db.exec(
      `update public.account_subscriptions set status = 'active', current_period_end = now() + interval '1 day' where user_id = '${lapsed}'`,
    );
    await insertIntention(lapsed, "One");
    await insertIntention(lapsed, "Two");
    await db.exec(
      `update public.account_subscriptions set status = 'canceled', current_period_end = now() - interval '1 day' where user_id = '${lapsed}'`,
    );
    const { rows } = await as(lapsed, () =>
      db.query<{ id: string }>(
        "select id from public.atlas_intentions order by created_at",
      ),
    );
    expect(rows).toHaveLength(2);
    // They can still be changed.
    await as(lapsed, () =>
      db.query(
        "update public.atlas_intentions set status = 'paused', last_action = 'paused' where id = $1",
        [rows[0].id],
      ),
    );
    await expect(insertIntention(lapsed, "Three")).rejects.toThrow(
      "INTENTION_FREE_LIMIT",
    );
  });
});

describe("free and Atlas+ limits: tarot draws", () => {
  it("gives a free account one draw in 12 hours", async () => {
    expect(await claim(free)).toMatchObject({
      ok: true,
      plan: "free",
      remaining: 0,
    });
    const blocked = await claim(free);
    expect(blocked.ok).toBe(false);
    const wait = new Date(blocked.nextAt!).getTime() - Date.now();
    expect(wait).toBeGreaterThan(11.9 * 3600_000);
    expect(wait).toBeLessThanOrEqual(12 * 3600_000);
    // Thirteen hours later, the next draw is open.
    await db.exec(
      `update public.atlas_tarot_draws set drawn_at = drawn_at - interval '13 hours' where user_id = '${free}'`,
    );
    expect((await claim(free)).ok).toBe(true);
  });

  it("gives Atlas+ ten draws in any 24 hours", async () => {
    for (let i = 0; i < 10; i++)
      expect(await claim(plus)).toMatchObject({ ok: true, remaining: 9 - i });
    const blocked = await claim(plus);
    expect(blocked).toMatchObject({ ok: false, plan: "premium", remaining: 0 });
    // The first draw ages out of the window first.
    await db.exec(
      `update public.atlas_tarot_draws set drawn_at = drawn_at - interval '25 hours'
       where id = (select min(id) from public.atlas_tarot_draws where user_id = '${plus}')`,
    );
    expect(await claim(plus)).toMatchObject({ ok: true, remaining: 0 });
  });

  it("keeps draws private, removes old ones, and refuses signed-out calls", async () => {
    const seen = await as(other, () =>
      db.query("select id from public.atlas_tarot_draws"),
    );
    expect(seen.rows).toEqual([]);
    await expect(
      as(other, () =>
        db.query("insert into public.atlas_tarot_draws(user_id) values ($1)", [
          other,
        ]),
      ),
    ).rejects.toThrow();
    const old = await db.query<{ n: number }>(
      "select count(*)::int as n from public.atlas_tarot_draws where drawn_at < now() - interval '24 hours'",
    );
    expect(old.rows[0].n).toBe(0);
    await expect(
      db.query(
        "set role authenticated; select public.atlas_claim_tarot_draw()",
      ),
    ).rejects.toThrow();
    await db.exec("reset role;");
  });
});
