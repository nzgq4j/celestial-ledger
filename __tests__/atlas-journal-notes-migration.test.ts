import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Dry run of the journal notes migration: every migration in order, in an in-process
// PostgreSQL with stand-ins for Supabase's auth and storage schemas. Writes are made
// as the `authenticated` role, so the column grant and row-level security apply.

let db: PGlite;
const alice = "60000000-0000-4000-8000-000000000001";
const bob = "60000000-0000-4000-8000-000000000002";

async function as<T>(uid: string, run: () => Promise<T>): Promise<T> {
  await db.exec(`set app.uid = '${uid}'; set role authenticated;`);
  try {
    return await run();
  } finally {
    await db.exec("reset role; set app.uid = '';");
  }
}

const addEntry = (uid: string) =>
  as(uid, () =>
    db.query<{ id: string }>(
      "insert into public.atlas_journal_entries(user_id, entry_type, title, body) values ($1, 'horoscope', 'Leo · Today', 'A reading.') returning id",
      [uid],
    ),
  ).then((r) => r.rows[0].id);
const setNote = (uid: string, id: string, note: string | null) =>
  as(uid, () =>
    db.query(
      "update public.atlas_journal_entries set note = $2 where id = $1",
      [id, note],
    ),
  );
const row = (id: string) =>
  db
    .query<{
      note: string | null;
      title: string;
      body: string;
    }>(
      "select note, title, body from public.atlas_journal_entries where id = $1",
      [id],
    )
    .then((r) => r.rows[0]);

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

describe("Celestial Atlas journal notes migration", () => {
  it("lets the owner add, change and remove a note", async () => {
    const id = await addEntry(alice);
    expect((await row(id)).note).toBeNull();
    await setNote(alice, id, "This one stayed with me.");
    expect((await row(id)).note).toBe("This one stayed with me.");
    await setNote(alice, id, "Changed my mind.");
    expect((await row(id)).note).toBe("Changed my mind.");
    await setNote(alice, id, null);
    expect((await row(id)).note).toBeNull();
  });

  it("keeps the saved reading itself unchangeable", async () => {
    const id = await addEntry(alice);
    await expect(
      as(alice, () =>
        db.query(
          "update public.atlas_journal_entries set body = 'Rewritten.' where id = $1",
          [id],
        ),
      ),
    ).rejects.toThrow(/permission denied/);
    await expect(
      as(alice, () =>
        db.query(
          "update public.atlas_journal_entries set title = 'New', note = 'x' where id = $1",
          [id],
        ),
      ),
    ).rejects.toThrow(/permission denied/);
    expect(await row(id)).toMatchObject({
      title: "Leo · Today",
      body: "A reading.",
      note: null,
    });
  });

  it("does not let another member write a note", async () => {
    const id = await addEntry(alice);
    const r = await setNote(bob, id, "Not mine.");
    expect(r.affectedRows).toBe(0);
    expect((await row(id)).note).toBeNull();
  });

  it("rejects an empty or overlong note", async () => {
    const id = await addEntry(alice);
    await expect(setNote(alice, id, "")).rejects.toThrow(/check constraint/);
    await expect(setNote(alice, id, "x".repeat(2001))).rejects.toThrow(
      /check constraint/,
    );
    await setNote(alice, id, "x".repeat(2000));
    expect((await row(id)).note).toHaveLength(2000);
  });

  it("does not let a member move an entry to someone else", async () => {
    const id = await addEntry(alice);
    await expect(
      as(alice, () =>
        db.query(
          "update public.atlas_journal_entries set user_id = $2 where id = $1",
          [id, bob],
        ),
      ),
    ).rejects.toThrow(/permission denied/);
  });

  it("does not let a member note an expired entry", async () => {
    const id = await addEntry(alice);
    await db.exec(
      `update public.atlas_journal_entries set created_at = now() - interval '2 years', expires_at = now() - interval '1 year' where id = '${id}'`,
    );
    const r = await setNote(alice, id, "Too late.");
    expect(r.affectedRows).toBe(0);
  });
});
