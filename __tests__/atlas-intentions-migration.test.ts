import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Dry run of the personal intentions migration: every migration in order, in an
// in-process PostgreSQL with stand-ins for Supabase's auth and storage schemas.
// Row-level security is exercised as the `authenticated` role.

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

const insertIntention = (uid: string, statement = "Practise patience") =>
  as(uid, () =>
    db.query<{ id: string; status: string; last_action: string }>(
      `insert into public.atlas_intentions(user_id, statement, themes, origin, duration, starts_on, ends_on, review_on)
       values ($1, $2, '{reflection,growth}', '{"kind":"horoscope","sign":4,"period":"daily","date":"2026-12-18"}',
               'new_moon', '2026-12-18', '2027-01-18', '2027-01-18')
       returning id, status, last_action`,
      [uid, statement],
    ),
  );

const history = (uid: string, id: string) =>
  as(uid, () =>
    db.query<{ action: string; detail: Record<string, unknown> }>(
      "select action, detail from public.atlas_intention_history where intention_id = $1 order by id",
      [id],
    ),
  );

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
  // These tests cover Atlas+ (up to 200 intentions); free-plan limits are in atlas-free-limits-migration.test.ts.
  await db.exec(
    `insert into public.admin_roles(user_id, role) values ('${alice}', 'site_admin'), ('${bob}', 'site_admin');`,
  );
}, 120_000);

afterAll(async () => {
  await db?.close();
});

describe("Celestial Atlas personal intentions migration", () => {
  it("creates an intention for its owner only, records 'created', and hides it from others", async () => {
    const { rows } = await insertIntention(alice);
    expect(rows[0].status).toBe("active");
    expect(
      (await history(alice, rows[0].id)).rows.map((r) => r.action),
    ).toEqual(["created"]);
    const seen = await as(bob, () =>
      db.query("select id from public.atlas_intentions"),
    );
    expect(seen.rows).toEqual([]);
    await expect(
      as(bob, () =>
        db.query(
          `insert into public.atlas_intentions(user_id, statement, duration, starts_on) values ($1, 'x', 'open', '2026-12-18')`,
          [alice],
        ),
      ),
    ).rejects.toThrow();
  });

  it("rejects unknown themes, durations and an end before the start", async () => {
    for (const sql of [
      `insert into public.atlas_intentions(user_id, statement, themes, duration, starts_on) values ($1, 'x', '{luck}', 'open', '2026-12-18')`,
      `insert into public.atlas_intentions(user_id, statement, duration, starts_on) values ($1, 'x', 'forever', '2026-12-18')`,
      `insert into public.atlas_intentions(user_id, statement, duration, starts_on, ends_on) values ($1, 'x', 'custom', '2026-12-18', '2026-12-01')`,
      `insert into public.atlas_intentions(user_id, statement, duration, starts_on, status) values ($1, 'x', 'open', '2026-12-18', 'completed')`,
    ])
      await expect(as(alice, () => db.query(sql, [alice]))).rejects.toThrow();
  });

  it("records pause, resume, continue and revise in the history, and only valid transitions", async () => {
    const id = (await insertIntention(alice, "Speak up kindly")).rows[0].id;
    const upd = (set: string) =>
      as(alice, () =>
        db.query(`update public.atlas_intentions set ${set} where id = $1`, [
          id,
        ]),
      );
    await upd("status = 'paused', last_action = 'paused'");
    await upd("status = 'active', last_action = 'resumed'");
    await upd(
      "ends_on = '2027-02-17', review_on = '2027-02-17', last_action = 'continued'",
    );
    await upd(
      "statement = 'Speak up clearly and kindly', last_action = 'revised'",
    );
    await upd("notify = false, last_action = 'edited'");
    await expect(
      upd("status = 'paused', last_action = 'released'"),
    ).rejects.toThrow(/INTENTION_BAD_TRANSITION/);
    await expect(upd("last_action = 'paused'")).rejects.toThrow(
      /INTENTION_BAD_TRANSITION/,
    );
    const h = (await history(alice, id)).rows;
    expect(h.map((r) => r.action)).toEqual([
      "created",
      "paused",
      "resumed",
      "continued",
      "revised",
    ]);
    expect(h[3].detail).toMatchObject({
      ends_on: "2027-01-18",
      new_ends_on: "2027-02-17",
    });
    expect(h[4].detail).toMatchObject({ statement: "Speak up kindly" });
  });

  it("keeps completed and released intentions as they are, and members cannot write history", async () => {
    const id = (await insertIntention(alice, "Finish the draft")).rows[0].id;
    await as(alice, () =>
      db.query(
        "update public.atlas_intentions set status = 'completed', last_action = 'completed' where id = $1",
        [id],
      ),
    );
    const row = await as(alice, () =>
      db.query<{ closed_at: Date | null }>(
        "select closed_at from public.atlas_intentions where id = $1",
        [id],
      ),
    );
    expect(row.rows[0].closed_at).not.toBeNull();
    await expect(
      as(alice, () =>
        db.query(
          "update public.atlas_intentions set statement = 'x', last_action = 'revised' where id = $1",
          [id],
        ),
      ),
    ).rejects.toThrow(/INTENTION_CLOSED/);
    await expect(
      as(alice, () =>
        db.query(
          "insert into public.atlas_intention_history(intention_id, user_id, action) values ($1, $2, 'completed')",
          [id, alice],
        ),
      ),
    ).rejects.toThrow();
    await expect(
      as(alice, () =>
        db.query(
          "update public.atlas_intentions set user_id = $2 where id = $1",
          [id, bob],
        ),
      ),
    ).rejects.toThrow();
  });

  it("links readings and own journal entries once each; others' entries and intentions are refused", async () => {
    const id = (await insertIntention(alice, "Rest more")).rows[0].id;
    const entry = (
      await as(alice, () =>
        db.query<{ id: string }>(
          "insert into public.atlas_journal_entries(user_id, entry_type, title, body) values ($1, 'reflection', 'Reflection', 'A quiet week.') returning id",
          [alice],
        ),
      )
    ).rows[0].id;
    const bobEntry = (
      await as(bob, () =>
        db.query<{ id: string }>(
          "insert into public.atlas_journal_entries(user_id, entry_type, title, body) values ($1, 'horoscope', 'Leo', 'Text') returning id",
          [bob],
        ),
      )
    ).rows[0].id;
    const link = (
      key: string,
      journal: string | null,
      uid = alice,
      intention = id,
    ) =>
      as(uid, () =>
        db.query(
          `insert into public.atlas_intention_links(intention_id, user_id, kind, ref_key, ref, journal_entry_id, themes)
           values ($1, $2, $3, $4, '{}', $5, '{reflection}')`,
          [intention, uid, journal ? "journal" : "horoscope", key, journal],
        ),
      );
    await link("horoscope:4:daily:2026-12-18", null);
    await link(`journal:${entry}`, entry);
    await expect(link("horoscope:4:daily:2026-12-18", null)).rejects.toThrow();
    await expect(link(`journal:${bobEntry}`, bobEntry)).rejects.toThrow();
    await expect(
      link("horoscope:1:daily:2026-12-18", null, bob),
    ).rejects.toThrow();
    await as(alice, () =>
      db.query(
        "update public.atlas_intention_links set state = 'dismissed' where ref_key = 'horoscope:4:daily:2026-12-18'",
      ),
    );
    // Deleting the journal entry keeps the link, without the entry.
    await as(alice, () =>
      db.query("delete from public.atlas_journal_entries where id = $1", [
        entry,
      ]),
    );
    const links = await as(alice, () =>
      db.query<{
        ref_key: string;
        journal_entry_id: string | null;
        state: string;
      }>(
        "select ref_key, journal_entry_id, state from public.atlas_intention_links where intention_id = $1 order by ref_key",
        [id],
      ),
    );
    expect(links.rows).toEqual([
      {
        ref_key: "horoscope:4:daily:2026-12-18",
        journal_entry_id: null,
        state: "dismissed",
      },
      { ref_key: `journal:${entry}`, journal_entry_id: null, state: "saved" },
    ]);
    expect(
      (
        await as(bob, () =>
          db.query("select id from public.atlas_intention_links"),
        )
      ).rows,
    ).toEqual([]);
  });

  it("deletes an intention with its history and links, and everything with the account", async () => {
    const id = (await insertIntention(bob, "Call home weekly")).rows[0].id;
    await as(bob, () =>
      db.query("delete from public.atlas_intentions where id = $1", [id]),
    );
    expect(
      (
        await db.query(
          "select 1 from public.atlas_intention_history where intention_id = $1",
          [id],
        )
      ).rows,
    ).toEqual([]);
    await db.query(`delete from auth.users where id = $1`, [alice]);
    expect(
      (
        await db.query(
          "select 1 from public.atlas_intentions where user_id = $1",
          [alice],
        )
      ).rows,
    ).toEqual([]);
  });
});
