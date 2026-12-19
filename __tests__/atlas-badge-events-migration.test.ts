import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Dry run of the special-event badges migration: every migration in order, in an in-process
// PostgreSQL with stand-ins for Supabase's auth and storage schemas. Row-level
// security is exercised as the `authenticated` role.

let db: PGlite;
const alice = "40000000-0000-4000-8000-000000000001";
const bob = "40000000-0000-4000-8000-000000000002";
const carol = "40000000-0000-4000-8000-000000000003";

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

const event = `insert into public.atlas_badge_events(id, names, blurbs, icon, color) values
  ('eclipse_2027',
   '{"en":"Eclipse Night","es":"Noche de eclipse","fr":"Nuit d\u2019\u00e9clipse","de":"Finsternisnacht"}',
   '{"en":"You were there.","es":"Estuviste all\u00ed.","fr":"Vous y \u00e9tiez.","de":"Du warst dabei."}',
   'eclipse', 'violet')`;

const redeem = (uid: string, code: string) =>
  as(uid, () =>
    db.query<{
      r: {
        status: string;
        event?: { id: string; names: Record<string, string> };
      };
    }>("select public.redeem_badge_code($1) as r", [code]),
  ).then((res) => res.rows[0].r);

describe("Celestial Atlas special-event badges migration", () => {
  it("adds hashed codes and never stores the plain code", async () => {
    await db.exec(event);
    const r = await db.query<{ code: string }>(
      "select private.atlas_add_badge_code('eclipse_2027', 'eclipse-27') as code",
    );
    expect(r.rows[0].code).toBe("ECLIPSE27");
    await db.query(
      "select private.atlas_add_badge_code('eclipse_2027', 'LATE-ONE', null, now() - interval '1 day')",
    );
    await db.query(
      "select private.atlas_add_badge_code('eclipse_2027', 'ONLY-ONE', null, null, 1)",
    );
    const stored = await db.query<{ code_hash: string }>(
      "select code_hash from public.atlas_badge_codes",
    );
    expect(stored.rows.every((s) => /^[0-9a-f]{64}$/.test(s.code_hash))).toBe(
      true,
    );
  });

  it("hides events and codes from members until they unlock one", async () => {
    const events = await as(alice, () =>
      db.query("select * from public.atlas_badge_events"),
    );
    expect(events.rows).toHaveLength(0);
    await expect(
      as(alice, () => db.query("select * from public.atlas_badge_codes")),
    ).rejects.toThrow();
    await expect(
      as(alice, () =>
        db.query(
          "insert into public.atlas_event_awards(user_id, event_id) values ($1, 'eclipse_2027')",
          [alice],
        ),
      ),
    ).rejects.toThrow();
  });

  it("awards the badge for a good code, in any spacing or case, once", async () => {
    const first = await redeem(alice, " Eclipse 27 ");
    expect(first.status).toBe("earned");
    expect(first.event?.names.en).toBe("Eclipse Night");
    expect((await redeem(alice, "ECLIPSE-27")).status).toBe("already");
    const events = await as(alice, () =>
      db.query<{ id: string }>("select id from public.atlas_badge_events"),
    );
    expect(events.rows.map((e) => e.id)).toEqual(["eclipse_2027"]);
    const bobSees = await as(bob, () =>
      db.query("select * from public.atlas_event_awards"),
    );
    expect(bobSees.rows).toHaveLength(0);
  });

  it("refuses expired, used-up and unknown codes", async () => {
    expect((await redeem(bob, "LATE-ONE")).status).toBe("expired");
    expect((await redeem(bob, "ONLY-ONE")).status).toBe("earned");
    await db.exec(`insert into auth.users(id) values ('${carol}')`);
    expect((await redeem(carol, "ONLY-ONE")).status).toBe("used_up");
    expect((await redeem(carol, "NOPE")).status).toBe("invalid");
    expect((await redeem(carol, "x")).status).toBe("invalid");
  });

  it("stops guessing after ten failed tries in an hour", async () => {
    for (let i = 0; i < 8; i++)
      expect((await redeem(carol, `WRONG${i}`)).status).toBe("invalid");
    expect((await redeem(carol, "ECLIPSE-27")).status).toBe("too_many");
  });

  it("refuses signed-out callers and deletes awards with the account", async () => {
    await db.exec("set role anon;");
    await expect(
      db.query("select public.redeem_badge_code('ECLIPSE27')"),
    ).rejects.toThrow();
    await db.exec("reset role;");
    await db.query("delete from auth.users where id = $1", [alice]);
    const left = await db.query<{ n: number }>(
      "select count(*) as n from public.atlas_event_awards where user_id = $1",
      [alice],
    );
    expect(Number(left.rows[0].n)).toBe(0);
  });

  it("adds the Launch Supporter badge and keeps Atlas+ codes for Atlas+ members", async () => {
    const dave = "40000000-0000-4000-8000-000000000004";
    const erin = "40000000-0000-4000-8000-000000000005";
    const frank = "40000000-0000-4000-8000-000000000006";
    await db.exec(
      `insert into auth.users(id) values ('${dave}'), ('${erin}'), ('${frank}');
       insert into public.billing_customers(id, user_id, stripe_customer_id)
         values ('${dave}', '${dave}', 'cus_dave'), ('${frank}', '${frank}', 'cus_frank');
       insert into public.account_subscriptions(user_id, billing_customer_id, plan_key, stripe_subscription_id, status, current_period_start, current_period_end)
         values ('${dave}', '${dave}', 'premium', 'sub_dave', 'active', now(), now() + interval '1 year'),
                ('${frank}', '${frank}', 'premium', 'sub_frank', 'trialing', now(), now() + interval '3 days');`,
    );
    const ev = await db.query<{
      names: Record<string, string>;
      icon: string;
      color: string;
    }>(
      "select names, icon, color from public.atlas_badge_events where id = 'launch_supporter_2026'",
    );
    expect(ev.rows[0]).toMatchObject({ icon: "sparkles", color: "violet" });
    expect(ev.rows[0].names.en).toBe("Launch Supporter");
    await db.query(
      "select private.atlas_add_badge_code('launch_supporter_2026', 'PLUS-ONLY', null, null, 2, true)",
    );
    // The five-argument form still adds a code anyone can redeem.
    await db.query(
      "select private.atlas_add_badge_code('launch_supporter_2026', 'OPEN-CODE', null, null, 5)",
    );
    const flags = await db.query<{ requires_plus: boolean }>(
      "select requires_plus from public.atlas_badge_codes where code_hash in (private.atlas_badge_code_hash('PLUSONLY'), private.atlas_badge_code_hash('OPENCODE')) order by requires_plus",
    );
    expect(flags.rows.map((r) => r.requires_plus)).toEqual([false, true]);

    // A free member is told the code is for Atlas+; the try is not a failure and uses nothing.
    for (let i = 0; i < 11; i++)
      expect((await redeem(erin, "plus-only")).status).toBe("plus_required");
    const uses = await db.query<{ uses: number }>(
      "select uses from public.atlas_badge_codes where code_hash = private.atlas_badge_code_hash('PLUSONLY')",
    );
    expect(uses.rows[0].uses).toBe(0);
    expect((await redeem(erin, "OPEN-CODE")).status).toBe("earned");

    // A paying Atlas+ member can redeem; the use limit still applies.
    const earned = await redeem(dave, "PLUS-ONLY");
    expect(earned.status).toBe("earned");
    expect(earned.event?.id).toBe("launch_supporter_2026");
    // A trial member waits until the trial ends and the payment goes through.
    expect((await redeem(frank, "PLUS-ONLY")).status).toBe("payment_pending");
    await db.query(
      "update public.account_subscriptions set status = 'past_due', grace_ends_at = now() + interval '2 days' where user_id = $1",
      [frank],
    );
    expect((await redeem(frank, "PLUS-ONLY")).status).toBe("payment_pending");
    const unused = await db.query<{ uses: number }>(
      "select uses from public.atlas_badge_codes where code_hash = private.atlas_badge_code_hash('PLUSONLY')",
    );
    expect(unused.rows[0].uses).toBe(1);
    await db.query(
      "update public.account_subscriptions set status = 'active', current_period_end = now() + interval '1 year' where user_id = $1",
      [frank],
    );
    expect((await redeem(frank, "PLUS-ONLY")).status).toBe("earned");
    expect((await redeem(dave, "PLUS-ONLY")).status).toBe("already");
    await db.exec(
      `insert into auth.users(id) values ('40000000-0000-4000-8000-000000000007');`,
    );
    expect(
      (await redeem("40000000-0000-4000-8000-000000000007", "PLUS-ONLY"))
        .status,
    ).toBe("used_up");
  });
});
