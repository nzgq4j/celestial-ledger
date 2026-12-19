import { afterEach, describe, expect, it, vi } from "vitest";
import type { Db } from "@/lib/bluesky";
import {
  act,
  readColumn,
  runDeck,
  sendRow,
  type PostRow,
} from "@/lib/bluedeck";
import {
  Column,
  feedItems,
  findMentions,
  notificationItems,
  notificationSubjects,
  parseBskyLink,
  postOf,
  segmentsOf,
  threadOf,
} from "@/lib/bluedeck-views";

const ACC = "11111111-1111-4111-8111-111111111111";
const DID_A = "did:plc:aaaaaaaaaaaaaaaaaaaaaaaa";
const CID_A = "bafyreiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const uri = (did: string, rkey: string) =>
  `at://${did}/app.bsky.feed.post/${rkey}`;

function view(o: Record<string, unknown> = {}) {
  return {
    uri: uri(DID_A, "3abc"),
    cid: CID_A,
    author: {
      did: DID_A,
      handle: "alice.test",
      displayName: "Alice",
      avatar: "https://cdn.bsky.app/a.jpg",
      viewer: {},
    },
    record: {
      $type: "app.bsky.feed.post",
      text: "Hi ✨ #tag",
      createdAt: "2026-12-16T10:00:00Z",
    },
    replyCount: 1,
    repostCount: 2,
    likeCount: 3,
    indexedAt: "2026-12-16T10:00:01Z",
    viewer: { like: `at://did:plc:me/app.bsky.feed.like/1` },
    ...o,
  };
}

describe("BlueDeck columns", () => {
  const base = { id: "c1", account: ACC };
  it("fills defaults and checks each type's source", () => {
    const c = Column.parse({ ...base, type: "following" });
    expect(c.width).toBe("medium");
    expect(c.filters.include).toEqual([]);
    expect(Column.safeParse({ ...base, type: "search" }).success).toBe(false);
    expect(
      Column.safeParse({ ...base, type: "search", query: "astrology" }).success,
    ).toBe(true);
    expect(Column.safeParse({ ...base, type: "feed" }).success).toBe(false);
    expect(
      Column.safeParse({ ...base, type: "feed", feed: "https://evil.test" })
        .success,
    ).toBe(false);
    expect(
      Column.safeParse({ id: "c2", type: "outbox", account: null }).success,
    ).toBe(true);
    expect(
      Column.safeParse({ id: "c3", type: "following", account: null }).success,
    ).toBe(false);
    expect(
      Column.safeParse({ ...base, type: "following", extra: 1 }).success,
    ).toBe(false);
  });
});

describe("BlueDeck views", () => {
  it("splits text by byte-range facets, with characters of any width", () => {
    const text = "✨ see https://x.test and #tag";
    const b = (s: string) => Buffer.byteLength(s);
    const facets = [
      {
        index: { byteStart: b("✨ see "), byteEnd: b("✨ see https://x.test") },
        features: [
          { $type: "app.bsky.richtext.facet#link", uri: "https://x.test" },
        ],
      },
      {
        index: { byteStart: b("✨ see https://x.test and "), byteEnd: b(text) },
        features: [{ $type: "app.bsky.richtext.facet#tag", tag: "tag" }],
      },
      {
        index: { byteStart: 0, byteEnd: 999 },
        features: [
          { $type: "app.bsky.richtext.facet#link", uri: "https://bad" },
        ],
      },
      {
        index: { byteStart: 0, byteEnd: 3 },
        features: [
          { $type: "app.bsky.richtext.facet#link", uri: "javascript:alert(1)" },
        ],
      },
    ];
    expect(segmentsOf(text, facets)).toEqual([
      { text: "✨ see " },
      { text: "https://x.test", link: "https://x.test" },
      { text: " and " },
      { text: "#tag", tag: "tag" },
    ]);
  });

  it("makes compact posts, with the thread root for replies", () => {
    const p = postOf(view())!;
    expect(p.url).toBe("https://bsky.app/profile/alice.test/post/3abc");
    expect(p.counts).toEqual({ replies: 1, reposts: 2, likes: 3, quotes: 0 });
    expect(p.replyRefs.root).toEqual({ uri: p.uri, cid: CID_A });
    const root = { uri: uri(DID_A, "3root"), cid: CID_A };
    const r = postOf(
      view({ record: { text: "re", reply: { root, parent: root } } }),
    )!;
    expect(r.isReply).toBe(true);
    expect(r.replyRefs).toEqual({ root, parent: { uri: r.uri, cid: CID_A } });
  });

  it("shows only web addresses from link cards and text links", () => {
    const card = (uri: string) =>
      postOf(
        view({
          embed: {
            $type: "app.bsky.embed.external#view",
            external: { uri, title: "t", description: "d" },
          },
        }),
      )!.embed?.external?.uri;
    expect(card("https://example.com/a")).toBe("https://example.com/a");
    expect(card("javascript:alert(document.cookie)")).toBe("");
    expect(card("data:text/html,<script>1</script>")).toBe("");
    const text = "see here";
    const p = postOf(
      view({
        record: {
          text,
          facets: [
            {
              index: { byteStart: 4, byteEnd: 8 },
              features: [
                {
                  $type: "app.bsky.richtext.facet#link",
                  uri: "javascript:alert(1)",
                },
              ],
            },
          ],
        },
      }),
    )!;
    expect(p.segments.some((x) => x.link)).toBe(false);
  });

  it("applies the viewing account's moderation", () => {
    expect(
      postOf(
        view({
          author: { did: DID_A, handle: "a.test", viewer: { muted: true } },
        }),
      ),
    ).toBeNull();
    expect(
      postOf(
        view({
          author: {
            did: DID_A,
            handle: "a.test",
            viewer: { blocking: "at://x" },
          },
        }),
      ),
    ).toBeNull();
    expect(postOf(view({ labels: [{ val: "!hide" }] }))).toBeNull();
    expect(
      postOf(view({ labels: [{ val: "porn" }, { val: "porn" }] }))!.warn,
    ).toEqual(["porn"]);
  });

  it("keys reposts apart from the original post", () => {
    const items = feedItems([
      { post: view() },
      {
        post: view(),
        reason: {
          $type: "app.bsky.feed.defs#reasonRepost",
          by: { did: "did:plc:bob", handle: "bob.test" },
          indexedAt: "2026-12-16T11:00:00Z",
        },
      },
      { post: { uri: "bad" } },
    ]);
    expect(items.map((i) => i.key)).toEqual([
      uri(DID_A, "3abc"),
      `${uri(DID_A, "3abc")}|r|did:plc:bob`,
    ]);
    expect(items[1].repostBy?.handle).toBe("bob.test");
    expect(items[1].at).toBe("2026-12-16T11:00:00Z");
  });

  it("joins notifications to their posts", () => {
    const list = [
      {
        uri: uri(DID_A, "3abc"),
        reason: "reply",
        author: { did: DID_A, handle: "alice.test" },
        indexedAt: "t",
        isRead: false,
      },
      {
        uri: "at://did:plc:bob/app.bsky.feed.like/1",
        reason: "like",
        reasonSubject: uri("did:plc:me", "3mine"),
        author: { did: "did:plc:bob", handle: "bob.test" },
        indexedAt: "t",
        isRead: true,
      },
      {
        uri: "at://did:plc:c/app.bsky.graph.follow/1",
        reason: "follow",
        author: { did: "did:plc:c", handle: "c.test" },
        indexedAt: "t",
      },
      {
        uri: "at://did:plc:d/app.bsky.graph.follow/1",
        reason: "follow",
        author: { did: "did:plc:d", handle: "d.test", viewer: { muted: true } },
        indexedAt: "t",
      },
    ];
    expect(notificationSubjects(list)).toEqual([
      uri(DID_A, "3abc"),
      uri("did:plc:me", "3mine"),
    ]);
    const posts = new Map([[uri(DID_A, "3abc"), postOf(view())!]]);
    const items = notificationItems(list, posts);
    expect(items.map((i) => i.reason)).toEqual(["reply", "like", "follow"]);
    expect(items[0].post?.text).toBe("Hi ✨ #tag");
    expect(items[1].post).toBeNull();
    expect(items[1].subjectUri).toBe(uri("did:plc:me", "3mine"));
  });

  it("reads threads parents first and replies depth first", () => {
    const tv = (rkey: string, o = {}) => ({
      $type: "app.bsky.feed.defs#threadViewPost",
      post: view({ uri: uri(DID_A, rkey) }),
      ...o,
    });
    const t = threadOf(
      tv("3b", {
        parent: tv("3a"),
        replies: [
          tv("3c", { replies: [tv("3d")] }),
          { $type: "app.bsky.feed.defs#blockedPost" },
          tv("3e"),
        ],
      }),
    );
    expect(t.parents.map((p) => p.uri.slice(-2))).toEqual(["3a"]);
    expect(t.post?.uri.slice(-2)).toBe("3b");
    expect(t.replies.map((r) => [r.post.uri.slice(-2), r.depth])).toEqual([
      ["3c", 1],
      ["3d", 2],
      ["3e", 1],
    ]);
  });

  it("reads pasted feed, list and profile addresses", () => {
    expect(
      parseBskyLink("https://bsky.app/profile/alice.test/feed/whats-hot"),
    ).toEqual({ kind: "feed", actor: "alice.test", rkey: "whats-hot" });
    expect(
      parseBskyLink("https://bsky.app/profile/did:plc:abc/lists/3xyz"),
    ).toEqual({ kind: "list", actor: "did:plc:abc", rkey: "3xyz" });
    expect(parseBskyLink("at://did:plc:abc/app.bsky.graph.list/3xyz")).toEqual({
      kind: "list",
      actor: "did:plc:abc",
      rkey: "3xyz",
    });
    expect(parseBskyLink("@alice.test")).toEqual({
      kind: "profile",
      actor: "alice.test",
    });
    expect(
      parseBskyLink("https://evil.test/profile/alice.test/feed/x"),
    ).toBeNull();
    expect(parseBskyLink("http://bsky.app/profile/alice.test")).toBeNull();
    expect(parseBskyLink("not a link")).toBeNull();
  });

  it("finds @mentions with their byte ranges", () => {
    const text = "✨ hi @Alice.test and (@bob.bsky.social). me@mail.test";
    const m = findMentions(text);
    expect(m.map((x) => x.handle)).toEqual(["alice.test", "bob.bsky.social"]);
    const bytes = Buffer.from(text);
    expect(bytes.subarray(m[0].byteStart, m[0].byteEnd).toString()).toBe(
      "@Alice.test",
    );
    expect(bytes.subarray(m[1].byteStart, m[1].byteEnd).toString()).toBe(
      "@bob.bsky.social",
    );
  });
});

// A stand-in for the service-role client: sessions, the media bucket and the tables runDeck uses.
function fakeDb(
  opts: {
    session?: object;
    files?: Record<string, Uint8Array>;
    tables?: Record<string, unknown[]>;
    rpc?: Record<string, unknown>;
  } = {},
) {
  const session = opts.session ?? {
    service: "https://pds.test",
    did: "did:plc:me",
    handle: "me.test",
    accessJwt: `x.${Buffer.from(JSON.stringify({ exp: Date.now() / 1000 + 3600 })).toString("base64url")}.y`,
    refreshJwt: "r",
  };
  const updates: { table: string; patch: unknown }[] = [];
  const removed: string[] = [];
  const chain = (table: string, rows: unknown[]): unknown => {
    const q: Record<string, unknown> = {};
    const self = new Proxy(q, {
      get(_t, k) {
        if (k === "then")
          return (res: (v: unknown) => void) =>
            res({ data: rows, error: null });
        if (k === "maybeSingle" || k === "single")
          return async () => ({ data: rows[0] ?? null, error: null });
        if (k === "update")
          return (patch: unknown) => {
            updates.push({ table, patch });
            return self;
          };
        return () => self;
      },
    });
    return self;
  };
  const db = {
    rpc: async (name: string) => ({
      data:
        name === "atlas_deck_session_get"
          ? session
          : (opts.rpc?.[name] ?? null),
      error: null,
    }),
    from: (table: string) => chain(table, opts.tables?.[table] ?? []),
    storage: {
      from: () => ({
        download: async (p: string) =>
          opts.files?.[p]
            ? { data: new Blob([opts.files[p] as BlobPart]), error: null }
            : { data: null, error: new Error("missing") },
        remove: async (paths: string[]) => {
          removed.push(...paths);
          return { data: null, error: null };
        },
      }),
    },
  };
  return { db: db as unknown as Db, updates, removed };
}

afterEach(() => vi.unstubAllGlobals());

describe("BlueDeck posting", () => {
  it("posts as the row's account with images, a reply, a quote and resolved mentions", async () => {
    const calls: { url: string; body: unknown }[] = [];
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      const body =
        typeof init?.body === "string" ? JSON.parse(init.body) : init?.body;
      calls.push({ url, body });
      if (url.includes("resolveHandle")) {
        return url.includes("alice.test")
          ? Response.json({ did: "did:plc:alice" })
          : Response.json({ error: "InvalidRequest" }, { status: 400 });
      }
      if (url.endsWith("uploadBlob"))
        return Response.json({ blob: { ref: "b" } });
      if (url.endsWith("createRecord"))
        return Response.json({
          uri: "at://did:plc:me/app.bsky.feed.post/3new",
          cid: CID_A,
        });
      return Response.json({}, { status: 404 });
    });
    const { db } = fakeDb({
      files: {
        "tmp/00000000-0000-4000-8000-000000000000.jpg": new Uint8Array([
          0xff, 0xd8, 1,
        ]),
      },
    });
    const ref = { uri: uri(DID_A, "3abc"), cid: CID_A };
    const row: PostRow = {
      id: "p1",
      account_id: ACC,
      text: "Hello @alice.test and @nobody.test #tarot",
      langs: [],
      images: [
        {
          path: "tmp/00000000-0000-4000-8000-000000000000.jpg",
          alt: "A card",
          mime: "image/jpeg",
          width: 10,
          height: 20,
        },
      ],
      reply: { root: ref, parent: ref },
      quote: ref,
      link_card: null,
    };
    const r = await sendRow(db, row);
    expect(r.url).toBe("https://bsky.app/profile/me.test/post/3new");
    const create = calls.find((c) => c.url.endsWith("createRecord"))!.body as {
      repo: string;
      record: Record<string, unknown>;
    };
    expect(create.repo).toBe("did:plc:me");
    expect(create.record.reply).toEqual({ root: ref, parent: ref });
    expect(create.record.langs).toEqual(["en"]);
    expect(create.record.embed).toMatchObject({
      $type: "app.bsky.embed.recordWithMedia",
      record: { record: ref },
      media: {
        $type: "app.bsky.embed.images",
        images: [{ alt: "A card", aspectRatio: { width: 10, height: 20 } }],
      },
    });
    const facets = create.record.facets as {
      features: { $type: string; did?: string; tag?: string }[];
    }[];
    expect(facets.map((f) => f.features[0].$type.split("#")[1])).toEqual([
      "mention",
      "tag",
    ]);
    expect(facets[0].features[0].did).toBe("did:plc:alice");
  });

  it("fetches link card images from Bluesky's card service only", async () => {
    const fetched: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      fetched.push(url);
      if (url.endsWith("createRecord"))
        return Response.json({
          uri: "at://did:plc:me/app.bsky.feed.post/3n",
          cid: CID_A,
        });
      if (url.endsWith("uploadBlob"))
        return Response.json({ blob: { ref: "t" } });
      return new Response(new Uint8Array([1]), {
        headers: { "content-type": "image/png" },
      });
    });
    const { db } = fakeDb();
    const row = (image: string): PostRow => ({
      id: "p",
      account_id: ACC,
      text: "See https://example.test/page",
      langs: ["en"],
      images: [],
      reply: null,
      quote: null,
      link_card: {
        uri: "https://example.test/page",
        title: "T",
        description: "D",
        image,
      },
    });
    await sendRow(db, row("https://evil.test/i.png"));
    expect(fetched.some((u) => u.includes("evil.test"))).toBe(false);
    await sendRow(db, row("https://cardyb.bsky.app/v1/image?url=x"));
    expect(fetched.some((u) => u.startsWith("https://cardyb.bsky.app/"))).toBe(
      true,
    );
  });

  it("refuses empty or overlong posts before calling Bluesky", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    const { db } = fakeDb();
    const base = {
      id: "p",
      account_id: ACC,
      langs: [],
      images: [],
      reply: null,
      quote: null,
      link_card: null,
    };
    await expect(sendRow(db, { ...base, text: " " })).rejects.toThrow();
    await expect(
      sendRow(db, { ...base, text: "a".repeat(301) }),
    ).rejects.toThrow();
    expect(f).not.toHaveBeenCalled();
  });

  it("only undoes or deletes the account's own records", async () => {
    const calls: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      calls.push(url);
      return Response.json({});
    });
    const { db } = fakeDb();
    await expect(
      act(db, ACC, {
        action: "unlike",
        record: "at://did:plc:other/app.bsky.feed.like/1",
      }),
    ).rejects.toThrow();
    await expect(
      act(db, ACC, {
        action: "delete",
        uri: uri("did:plc:other", "3x"),
        cid: CID_A,
      }),
    ).rejects.toThrow();
    await expect(
      act(db, ACC, {
        action: "unlike",
        record: "at://did:plc:me/app.bsky.feed.post/1",
      }),
    ).rejects.toThrow();
    expect(calls).toEqual([]);
    await act(db, ACC, {
      action: "unlike",
      record: "at://did:plc:me/app.bsky.feed.like/1",
    });
    expect(calls).toEqual([
      "https://pds.test/xrpc/com.atproto.repo.deleteRecord",
    ]);
  });
});

describe("BlueDeck profile columns", () => {
  const col = (actor: string) =>
    Column.parse({ id: "c1", type: "profile", account: ACC, actor });

  it("names an unknown or malformed handle instead of a general refusal", async () => {
    const calls: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      calls.push(url);
      return Response.json(
        { error: "InvalidRequest", message: "Unable to resolve handle" },
        { status: 400 },
      );
    });
    const { db } = fakeDb();
    await expect(readColumn(db, col("C-A Profile"))).rejects.toMatchObject({
      code: "bad_actor",
    });
    expect(calls).toEqual([]);
    await expect(readColumn(db, col("nobody.example"))).rejects.toMatchObject({
      code: "bad_actor",
    });
  });

  it("reads the account's own posts when no handle is set", async () => {
    const calls: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      calls.push(url);
      return Response.json({ feed: [] });
    });
    const { db } = fakeDb();
    await readColumn(db, col(""));
    expect(calls[0]).toContain("app.bsky.feed.getAuthorFeed");
    expect(calls[0]).toContain(encodeURIComponent("did:plc:me"));
  });
});

describe("BlueDeck posting job", () => {
  it("does nothing while sending is paused", async () => {
    const { db } = fakeDb({
      tables: {
        atlas_deck_settings: [{ writes_paused: false, dispatch_paused: true }],
      },
    });
    expect(await runDeck(db)).toEqual({ skipped: "paused" });
    const w = fakeDb({
      tables: {
        atlas_deck_settings: [{ writes_paused: true, dispatch_paused: false }],
      },
    });
    expect(await runDeck(w.db)).toEqual({ skipped: "paused" });
  });

  it("leaves posts of accounts that need signing in, and posts that must wait, scheduled", async () => {
    const due = [
      {
        id: "a",
        account_id: "acc-out",
        text: "x",
        langs: [],
        images: [],
        reply: null,
        quote: null,
        link_card: null,
      },
      {
        id: "b",
        account_id: "acc-in",
        text: "y",
        langs: [],
        images: [],
        reply: null,
        quote: null,
        link_card: null,
      },
    ];
    const { db } = fakeDb({
      tables: {
        atlas_deck_settings: [{ writes_paused: false, dispatch_paused: false }],
        atlas_deck_posts: due,
        atlas_deck_accounts: [
          { id: "acc-out", status: "needs_sign_in" },
          { id: "acc-in", status: "active" },
        ],
      },
      rpc: { atlas_deck_claim: "gap" },
    });
    const r = await runDeck(db);
    expect(r).toMatchObject({ sent: 0, waiting: 2, failed: 0 });
  });
});
