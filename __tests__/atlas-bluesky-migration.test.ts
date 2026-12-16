import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Dry run of the Bluesky posts migration: every migration in order, in an in-process PostgreSQL
// with stand-ins for Supabase's auth, storage and Vault schemas.

let db: PGlite;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth; create schema if not exists private; create schema storage; create schema vault;
    create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects(id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner uuid);
    create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb default '{}'::jsonb, created_at timestamptz default now());
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid', true), '')::uuid $$;
    create function auth.role() returns text language sql stable as $$ select 'authenticated' $$;
    create function auth.jwt() returns jsonb language sql stable as $$ select '{}'::jsonb $$;
    grant usage on schema auth to authenticated, anon;
    create table vault.secrets(id uuid primary key default gen_random_uuid(), name text unique, secret text, description text);
    create view vault.decrypted_secrets as select id, name, secret as decrypted_secret from vault.secrets;
    create function vault.create_secret(s text, n text, d text) returns uuid language sql as $$ insert into vault.secrets(name, secret, description) values (n, s, d) returning id $$;
    create function vault.update_secret(i uuid, s text) returns void language sql as $$ update vault.secrets set secret = s where id = i $$;`);
  for (const file of readdirSync("supabase/migrations").sort())
    await db.exec(readFileSync(`supabase/migrations/${file}`, "utf8"));
}, 120_000);

afterAll(async () => {
  await db?.close();
});

describe("Celestial Atlas Bluesky posts migration", () => {
  it("starts switched off with three posts a day", async () => {
    const r = await db.query<{ enabled: boolean; per_day: number }>(
      "select enabled, per_day from public.atlas_bluesky_settings",
    );
    expect(r.rows).toEqual([{ enabled: false, per_day: 3 }]);
  });

  it("allows one automatic post per sign per day, and manual posts besides", async () => {
    const ins = (manual: boolean) =>
      db.query(
        "insert into public.atlas_bluesky_posts(sign, day, slot_at, manual) values ('leo', '2026-12-16', now(), $1)",
        [manual],
      );
    await ins(false);
    await expect(ins(false)).rejects.toThrow();
    await ins(true);
    await ins(true);
    await expect(
      db.query(
        "insert into public.atlas_bluesky_posts(sign, day, slot_at) values ('ophiuchus', '2026-12-16', now())",
      ),
    ).rejects.toThrow();
  });

  it("stores, replaces and clears the session in Vault", async () => {
    await db.query("select public.atlas_bluesky_session_set($1::jsonb)", [
      JSON.stringify({ did: "did:plc:a", refreshJwt: "r1" }),
    ]);
    await db.query("select public.atlas_bluesky_session_set($1::jsonb)", [
      JSON.stringify({ did: "did:plc:a", refreshJwt: "r2" }),
    ]);
    const got = await db.query<{ s: { refreshJwt: string } }>(
      "select public.atlas_bluesky_session_get() as s",
    );
    expect(got.rows[0].s.refreshJwt).toBe("r2");
    await db.query("select public.atlas_bluesky_session_set(null)");
    const gone = await db.query<{ s: unknown }>(
      "select public.atlas_bluesky_session_get() as s",
    );
    expect(gone.rows[0].s).toBeNull();
  });

  it("gives the API roles no access", async () => {
    await db.exec("set role authenticated");
    try {
      await expect(
        db.query("select * from public.atlas_bluesky_posts"),
      ).rejects.toThrow(/permission denied/);
      await expect(
        db.query("select * from public.atlas_bluesky_settings"),
      ).rejects.toThrow(/permission denied/);
      await expect(
        db.query("select public.atlas_bluesky_session_get()"),
      ).rejects.toThrow(/permission denied/);
    } finally {
      await db.exec("reset role");
    }
  });
});
