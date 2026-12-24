import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

// The campaign counter: a dry run of every migration in order (in-process PostgreSQL with
// stand-ins for Supabase's schemas), then the route with the database client mocked.

let db: PGlite;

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
}, 120_000);

afterAll(async () => {
  await db?.close();
});

async function asRole<T>(role: string, run: () => Promise<T>): Promise<T> {
  await db.exec(`set role ${role};`);
  try {
    return await run();
  } finally {
    await db.exec("reset role;");
  }
}

describe("campaign_event_counts migration", () => {
  it("adds 1 per call to the day's row for that campaign and event", async () => {
    await asRole("service_role", async () => {
      for (let i = 0; i < 3; i++)
        await db.query("select public.count_campaign_event($1, $2)", [
          "personal_year_2027",
          "calculator_result",
        ]);
      await db.query("select public.count_campaign_event($1, $2)", [
        "personal_year_2027",
        "play_click",
      ]);
    });
    const rows = await db.query<{ event: string; count: string }>(
      "select event, count::text from public.campaign_event_counts order by event",
    );
    expect(rows.rows).toEqual([
      { event: "calculator_result", count: "3" },
      { event: "play_click", count: "1" },
    ]);
  });

  it("refuses unknown events and campaign tags", async () => {
    for (const [campaign, event] of [
      ["personal_year_2027", "pageview"],
      ["anything", "calculator_result"],
    ])
      await expect(
        asRole("service_role", () =>
          db.query("select public.count_campaign_event($1, $2)", [
            campaign,
            event,
          ]),
        ),
      ).rejects.toThrow();
  });

  it("keeps the table and function away from browsers", async () => {
    for (const role of ["anon", "authenticated"]) {
      await expect(
        asRole(role, () =>
          db.query("select * from public.campaign_event_counts"),
        ),
      ).rejects.toThrow(/permission denied/);
      await expect(
        asRole(role, () =>
          db.query("select public.count_campaign_event($1, $2)", [
            "personal_year_2027",
            "play_click",
          ]),
        ),
      ).rejects.toThrow(/permission denied/);
    }
  });

  it("stores only the day, campaign, event and count", async () => {
    const cols = await db.query<{ column_name: string }>(
      "select column_name from information_schema.columns where table_schema = 'public' and table_name = 'campaign_event_counts' order by ordinal_position",
    );
    expect(cols.rows.map((r) => r.column_name)).toEqual([
      "day",
      "campaign",
      "event",
      "count",
    ]);
  });
});

const rpc = vi.fn();
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({ rpc }),
}));

const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request("https://www.celestialatlas.app/api/campaign/count", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "https://www.celestialatlas.app",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

describe("POST /api/campaign/count", () => {
  beforeEach(() => {
    rpc.mockReset();
    rpc.mockResolvedValue({ data: null, error: null });
  });

  it("counts a listed event for a campaign and answers 204 without caching", async () => {
    const { POST } = await import("@/app/api/campaign/count/route");
    const res = await POST(
      post({ campaign: "personal_year_2027", event: "calculator_result" }),
    );
    expect(res.status).toBe(204);
    expect(res.headers.get("cache-control")).toMatch(/no-store/);
    expect(rpc).toHaveBeenCalledWith("count_campaign_event", {
      p_campaign: "personal_year_2027",
      p_event: "calculator_result",
    });
  });

  it("refuses other sites, unknown events, extra fields and large bodies", async () => {
    const { POST } = await import("@/app/api/campaign/count/route");
    expect(
      (
        await POST(
          post(
            { campaign: "personal_year_2027", event: "play_click" },
            { origin: "https://example.com" },
          ),
        )
      ).status,
    ).toBe(403);
    for (const body of [
      { campaign: "personal_year_2027", event: "pageview" },
      { campaign: "x", event: "play_click" },
      {
        campaign: "personal_year_2027",
        event: "play_click",
        birth: "1990-07-14",
      },
      "not json",
      {
        campaign: "personal_year_2027",
        event: "play_click",
        pad: "x".repeat(400),
      },
    ])
      expect((await POST(post(body))).status).toBe(400);
    expect(rpc).not.toHaveBeenCalled();
  });

  it("still answers 204 when the database is unavailable", async () => {
    rpc.mockRejectedValue(new Error("relation does not exist"));
    const { POST } = await import("@/app/api/campaign/count/route");
    expect(
      (
        await POST(
          post({ campaign: "personal_year_2027", event: "share_click" }),
        )
      ).status,
    ).toBe(204);
  });
});
