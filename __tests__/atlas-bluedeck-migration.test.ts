import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Dry run of the BlueDeck migration: every migration in order, in an in-process PostgreSQL with
// stand-ins for Supabase's auth, storage and Vault schemas.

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

const account = async (did: string) =>
  (
    await db.query<{ id: string }>(
      "insert into public.atlas_deck_accounts(did, handle, service) values ($1, $2, 'https://bsky.social') returning id",
      [did, did.slice(8) + ".test"],
    )
  ).rows[0].id;

const claim = async (id: string, from = ["scheduled"]) =>
  (
    await db.query<{ r: string }>(
      "select public.atlas_deck_claim($1, $2, 900) as r",
      [id, from],
    )
  ).rows[0].r;

describe("BlueDeck migration", () => {
  it("starts with both switches on and a private image bucket", async () => {
    const s = await db.query(
      "select writes_paused, dispatch_paused from public.atlas_deck_settings",
    );
    expect(s.rows).toEqual([{ writes_paused: false, dispatch_paused: false }]);
    const b = await db.query(
      "select public, file_size_limit, allowed_mime_types from storage.buckets where id = 'deck-media'",
    );
    expect(b.rows).toEqual([
      {
        public: false,
        file_size_limit: 1000000,
        allowed_mime_types: ["image/jpeg", "image/png"],
      },
    ]);
  });

  it("keeps one row per DID and checks DIDs and servers", async () => {
    await account("did:plc:aaaa");
    await expect(account("did:plc:aaaa")).rejects.toThrow();
    await expect(account("not-a-did")).rejects.toThrow();
    await expect(
      db.query(
        "insert into public.atlas_deck_accounts(did, handle, service) values ('did:plc:bbbb', 'b.test', 'http://evil.test/x')",
      ),
    ).rejects.toThrow();
  });

  it("keeps each account's session in Vault, separately", async () => {
    const a = await account("did:plc:s1");
    const b = await account("did:plc:s2");
    const set = (id: string, s: unknown) =>
      db.query("select public.atlas_deck_session_set($1, $2::jsonb)", [
        id,
        s === null ? null : JSON.stringify(s),
      ]);
    const get = async (id: string) =>
      (
        await db.query<{ s: { refreshJwt: string } | null }>(
          "select public.atlas_deck_session_get($1) as s",
          [id],
        )
      ).rows[0].s;
    await set(a, { did: "did:plc:s1", refreshJwt: "a1" });
    await set(b, { did: "did:plc:s2", refreshJwt: "b1" });
    await set(a, { did: "did:plc:s1", refreshJwt: "a2" });
    expect((await get(a))?.refreshJwt).toBe("a2");
    expect((await get(b))?.refreshJwt).toBe("b1");
    await set(a, null);
    expect(await get(a)).toBeNull();
    expect((await get(b))?.refreshJwt).toBe("b1");
  });

  it("limits decks to 30 columns and checks post states", async () => {
    await db.query(
      "insert into auth.users(id) values ('00000000-0000-0000-0000-000000000001')",
    );
    const deck = (cols: number) =>
      db.query(
        "insert into public.atlas_deck_decks(owner, name, columns) values ('00000000-0000-0000-0000-000000000001', 'Main', $1::jsonb)",
        [JSON.stringify(Array.from({ length: cols }, () => ({})))],
      );
    await deck(30);
    await expect(deck(31)).rejects.toThrow();
    const acc = await account("did:plc:states");
    await expect(
      db.query(
        "insert into public.atlas_deck_posts(account_id, status) values ($1, 'scheduled')",
        [acc],
      ),
    ).rejects.toThrow();
    await expect(
      db.query(
        "insert into public.atlas_deck_posts(account_id, status) values ($1, 'posted')",
        [acc],
      ),
    ).rejects.toThrow();
  });

  it("claims a scheduled post once, under the 15-minute rule per account", async () => {
    const a = await account("did:plc:gap1");
    const b = await account("did:plc:gap2");
    const add = async (acc: string, reply = false) =>
      (
        await db.query<{ id: string }>(
          "insert into public.atlas_deck_posts(account_id, status, text, scheduled_at, reply) values ($1, 'scheduled', 'hi', now(), $2::jsonb) returning id",
          [acc, reply ? JSON.stringify({ root: {}, parent: {} }) : null],
        )
      ).rows[0].id;
    const p1 = await add(a);
    expect(await claim(p1)).toBe("claimed");
    expect(await claim(p1)).toBe("taken");
    // Another post from the same account waits; another account and replies do not.
    const p2 = await add(a);
    expect(await claim(p2)).toBe("gap");
    expect(await claim(await add(b))).toBe("claimed");
    expect(await claim(await add(a, true))).toBe("claimed");
    await db.query(
      "update public.atlas_deck_posts set status = 'published', published_at = now() - interval '16 minutes' where id = $1",
      [p1],
    );
    expect(await claim(p2)).toBe("claimed");
  });

  it("shares the 15-minute rule with the automatic posts of the same account", async () => {
    await db.exec(
      "delete from public.atlas_deck_posts; delete from public.atlas_bluesky_posts",
    );
    const acc = await account("did:plc:atlas");
    await db.exec(
      "update public.atlas_bluesky_settings set account_did = 'did:plc:atlas'",
    );
    // An automatic post just went out: the deck's post from that account waits.
    await db.exec(
      "insert into public.atlas_bluesky_posts(kind, sign, day, slot_at, status, posted_at) values ('horoscope', 'leo', current_date, now(), 'posted', now())",
    );
    const d = (
      await db.query<{ id: string }>(
        "insert into public.atlas_deck_posts(account_id, status, text, scheduled_at) values ($1, 'scheduled', 'hi', now()) returning id",
        [acc],
      )
    ).rows[0].id;
    expect(await claim(d)).toBe("gap");
    await db.exec(
      "update public.atlas_bluesky_posts set posted_at = now() - interval '20 minutes'",
    );
    expect(await claim(d)).toBe("claimed");
    // And a deck post being sent holds the next automatic post.
    const auto = (
      await db.query<{ id: string }>(
        "insert into public.atlas_bluesky_posts(kind, sign, day, slot_at) values ('horoscope', 'aries', current_date, now()) returning id",
      )
    ).rows[0].id;
    const autoClaim = async () =>
      (
        await db.query<{ r: string }>(
          "select public.atlas_bluesky_claim($1, array['planned'], 900) as r",
          [auto],
        )
      ).rows[0].r;
    expect(await autoClaim()).toBe("gap");
    // Posts from other deck accounts do not.
    await db.exec(
      "update public.atlas_bluesky_settings set account_did = 'did:plc:other'",
    );
    expect(await autoClaim()).toBe("claimed");
  });

  it("gives the API roles no access", async () => {
    await db.exec("set role authenticated");
    try {
      for (const t of [
        "atlas_deck_settings",
        "atlas_deck_accounts",
        "atlas_deck_decks",
        "atlas_deck_posts",
      ])
        await expect(db.query(`select * from public.${t}`)).rejects.toThrow(
          /permission denied/,
        );
      await expect(
        db.query("select public.atlas_deck_session_get(gen_random_uuid())"),
      ).rejects.toThrow(/permission denied/);
      await expect(
        db.query(
          "select public.atlas_deck_claim(gen_random_uuid(), array['scheduled'], 900)",
        ),
      ).rejects.toThrow(/permission denied/);
    } finally {
      await db.exec("reset role");
    }
  });
});
