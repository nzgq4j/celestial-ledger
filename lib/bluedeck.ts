import "server-only";
import type { Json } from "@/lib/supabase/database.types";
import {
  BlueskyError,
  MAX_ALT,
  MAX_IMAGE_BYTES,
  detectFacets,
  errorCode,
  jwtExpiry,
  textProblem,
  xrpc,
  type Db,
  type Facet,
  type StoredSession,
} from "@/lib/bluesky";
import { GAP_MS } from "@/lib/bluesky-plan";
import {
  AT_URI,
  CID,
  DID,
  HANDLE,
  feedItems,
  findMentions,
  notificationItems,
  notificationSubjects,
  parseBskyLink,
  postOf,
  postUrl,
  profileOf,
  threadOf,
  type Column,
  type DeckPost,
  type Ref,
} from "@/lib/bluedeck-views";

// BlueDeck on the server: several Bluesky accounts, each signed in with an app password (used for
// that one request, never stored) and kept as its own session in Supabase Vault
// (public.atlas_deck_session_get/set), bound to the account's DID. Every read and action names the
// account it is made as. Reads go through the account's server (PDS), which forwards app.bsky
// requests to Bluesky's App View with that account's mutes, blocks and labels applied.
//
// Never logged: post text, drafts, tokens. Errors are kept as Bluesky's error names.

export type AccountRow = {
  id: string;
  did: string;
  handle: string;
  display_name: string | null;
  avatar: string | null;
  service: string;
  status: string;
  last_error: string | null;
};
export const ACCOUNT_COLUMNS =
  "id, did, handle, display_name, avatar, service, status, last_error";
export const MEDIA_BUCKET = "deck-media";
/** A scheduled post more than this late (sending paused, account signed out) is not sent on its own. */
export const DECK_LATE_MS = 3 * 60 * 60_000;
/** A send that has not finished after this long needs an administrator to check it. */
export const STALE_SENDING_MS = 10 * 60_000;
/** The 15-minute rule (lib/bluesky-plan.ts), in seconds. */
const GAP_SECONDS = GAP_MS / 1000;

type Session = StoredSession & { accountId: string };

async function stored(
  db: Db,
  accountId: string,
): Promise<StoredSession | null> {
  const { data, error } = await db.rpc("atlas_deck_session_get", {
    p_account: accountId,
  });
  if (error || !data || typeof data !== "object") return null;
  const s = data as unknown as StoredSession;
  return s.refreshJwt && s.did ? s : null;
}

async function store(db: Db, accountId: string, s: StoredSession | null) {
  const { error } = await db.rpc("atlas_deck_session_set", {
    p_account: accountId,
    p_session: s as unknown as Json,
  });
  if (error) throw new Error("Could not save the Bluesky session.");
}

async function markAccount(
  db: Db,
  id: string,
  patch: { status?: string; last_error?: string | null; handle?: string },
) {
  await db
    .from("atlas_deck_accounts")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id);
}

/**
 * Adds an account (or signs an added one in again): signs in, keeps the session under the
 * account's row, and records its handle, name and avatar. The DID decides which row it is.
 */
export async function addAccount(
  db: Db,
  identifier: string,
  password: string,
  service: string,
  by: string,
): Promise<AccountRow> {
  const s = await xrpc<StoredSession>(
    service,
    "com.atproto.server.createSession",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    },
  );
  if (!DID.test(s.did)) throw new BlueskyError("failed", "Unexpected DID.");
  const profile = await xrpc<Record<string, unknown>>(
    service,
    `app.bsky.actor.getProfile?actor=${encodeURIComponent(s.did)}`,
    { headers: { authorization: `Bearer ${s.accessJwt}` } },
  ).catch(() => ({}) as Record<string, unknown>);
  const p = profileOf(profile);
  const { data, error } = await db
    .from("atlas_deck_accounts")
    .upsert(
      {
        did: s.did,
        handle: s.handle,
        display_name: p.displayName || null,
        avatar: p.avatar,
        service,
        status: "active",
        last_error: null,
        added_by: by,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "did" },
    )
    .select(ACCOUNT_COLUMNS)
    .single();
  if (error || !data) throw new Error("Could not save the account.");
  await store(db, data.id, {
    service,
    did: s.did,
    handle: s.handle,
    accessJwt: s.accessJwt,
    refreshJwt: s.refreshJwt,
  });
  return data;
}

/** Signs the account out on Bluesky, forgets its session, and removes it with its drafts and scheduled posts. */
export async function removeAccount(db: Db, id: string) {
  const s = await stored(db, id);
  if (s)
    await xrpc(s.service, "com.atproto.server.deleteSession", {
      method: "POST",
      headers: { authorization: `Bearer ${s.refreshJwt}` },
    }).catch(() => undefined);
  const { data: posts } = await db
    .from("atlas_deck_posts")
    .select("images")
    .eq("account_id", id);
  await removeMedia(
    db,
    (posts ?? []).flatMap((p) => imagePaths(p.images)),
  );
  await store(db, id, null);
  await db.from("atlas_deck_accounts").delete().eq("id", id);
}

/**
 * A usable session for an account, renewed when its access token expires within five minutes.
 * When two requests renew at once, the one that loses reads the pair the other saved.
 */
export async function sessionFor(
  db: Db,
  accountId: string,
  now = Date.now(),
): Promise<Session> {
  const s = await stored(db, accountId);
  if (!s) throw new BlueskyError("not_connected", "Account not signed in.");
  if (jwtExpiry(s.accessJwt) > now + 5 * 60_000) return { ...s, accountId };
  try {
    const r = await xrpc<StoredSession>(
      s.service,
      "com.atproto.server.refreshSession",
      {
        method: "POST",
        headers: { authorization: `Bearer ${s.refreshJwt}` },
      },
    );
    if (r.did !== s.did)
      throw new BlueskyError("failed", "The session changed account.");
    const next = {
      service: s.service,
      did: r.did,
      handle: r.handle,
      accessJwt: r.accessJwt,
      refreshJwt: r.refreshJwt,
    };
    await store(db, accountId, next);
    if (r.handle !== s.handle)
      await markAccount(db, accountId, { handle: r.handle });
    return { ...next, accountId };
  } catch (e) {
    const again = await stored(db, accountId);
    if (again && again.refreshJwt !== s.refreshJwt)
      return { ...again, accountId };
    await markAccount(db, accountId, {
      status: "needs_sign_in",
      last_error: String((e as Error)?.message ?? e).slice(0, 300),
    });
    throw e;
  }
}

type Params = Record<string, string | number | boolean | string[] | undefined>;
function query(params: Params): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === "") continue;
    if (Array.isArray(v)) v.forEach((x) => q.append(k, x));
    else q.append(k, String(v));
  }
  const s = q.toString();
  return s ? `?${s}` : "";
}

/** An XRPC query as the account. */
export async function get<T>(s: Session, method: string, params: Params = {}) {
  return xrpc<T>(s.service, `${method}${query(params)}`, {
    headers: { authorization: `Bearer ${s.accessJwt}` },
  });
}
/** An XRPC procedure as the account. */
export async function post<T>(s: Session, method: string, body: unknown) {
  return xrpc<T>(s.service, method, {
    method: "POST",
    headers: {
      authorization: `Bearer ${s.accessJwt}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

// --- Reading ---

export type Page<T> = { items: T[]; cursor: string | null };
const LIMIT = 30;

async function actorDid(s: Session, actor: string): Promise<string> {
  if (DID.test(actor)) return actor;
  const handle = actor.replace(/^@/, "");
  if (!HANDLE.test(handle))
    throw new BlueskyError("bad_actor", "Unknown account.");
  try {
    const r = await get<{ did: string }>(
      s,
      "com.atproto.identity.resolveHandle",
      { handle },
    );
    return r.did;
  } catch (e) {
    // A handle no account holds: say so, rather than "Bluesky did not accept that".
    if (errorCode(e) === "failed")
      throw new BlueskyError("bad_actor", "Unknown account.");
    throw e;
  }
}

/** One page of a column, as its account. */
export async function readColumn(
  db: Db,
  col: Column,
  cursor?: string,
): Promise<Page<unknown>> {
  if (!col.account) throw new BlueskyError("bad_column", "No account.");
  const s = await sessionFor(db, col.account);
  const page = { limit: LIMIT, cursor };
  type Feed = { feed: unknown[]; cursor?: string };
  const feed = (r: Feed) => ({
    items: feedItems(r.feed),
    cursor: r.cursor ?? null,
  });
  switch (col.type) {
    case "following":
      return feed(await get<Feed>(s, "app.bsky.feed.getTimeline", page));
    case "feed":
      return feed(
        await get<Feed>(s, "app.bsky.feed.getFeed", {
          ...page,
          feed: col.feed,
        }),
      );
    case "list":
      return feed(
        await get<Feed>(s, "app.bsky.feed.getListFeed", {
          ...page,
          list: col.feed,
        }),
      );
    case "profile":
      return feed(
        await get<Feed>(s, "app.bsky.feed.getAuthorFeed", {
          ...page,
          actor: await actorDid(s, col.actor || s.did),
          filter: "posts_and_author_threads",
        }),
      );
    case "likes":
      // Bluesky shows an account's likes to that account only.
      return feed(
        await get<Feed>(s, "app.bsky.feed.getActorLikes", {
          ...page,
          actor: s.did,
        }),
      );
    case "search": {
      const r = await get<{ posts: unknown[]; cursor?: string }>(
        s,
        "app.bsky.feed.searchPosts",
        { q: col.query, sort: "latest", limit: LIMIT, cursor },
      );
      return {
        items: feedItems((r.posts ?? []).map((post) => ({ post }))),
        cursor: r.cursor ?? null,
      };
    }
    case "notifications":
    case "mentions": {
      const reasons =
        col.type === "mentions"
          ? ["mention", "reply", "quote"]
          : col.reasons.length
            ? col.reasons
            : undefined;
      const r = await get<{ notifications: unknown[]; cursor?: string }>(
        s,
        "app.bsky.notification.listNotifications",
        { ...page, reasons },
      );
      const uris = notificationSubjects(r.notifications);
      const posts = new Map<string, DeckPost>();
      for (let i = 0; i < uris.length; i += 25) {
        const got = await get<{ posts: unknown[] }>(
          s,
          "app.bsky.feed.getPosts",
          {
            uris: uris.slice(i, i + 25),
          },
        );
        for (const p of got.posts ?? []) {
          const v = postOf(p);
          if (v) posts.set(v.uri, v);
        }
      }
      return {
        items: notificationItems(r.notifications, posts),
        cursor: r.cursor ?? null,
      };
    }
    default:
      throw new BlueskyError("bad_column", "Not a Bluesky column.");
  }
}

export async function readThread(db: Db, accountId: string, uri: string) {
  const s = await sessionFor(db, accountId);
  const r = await get<{ thread: unknown }>(s, "app.bsky.feed.getPostThread", {
    uri,
    depth: 6,
    parentHeight: 20,
  });
  return threadOf(r.thread);
}

export async function readProfile(db: Db, accountId: string, actor: string) {
  const s = await sessionFor(db, accountId);
  return profileOf(
    await get(s, "app.bsky.actor.getProfile", {
      actor: await actorDid(s, actor),
    }),
  );
}

export async function typeahead(db: Db, accountId: string, q: string) {
  const s = await sessionFor(db, accountId);
  const r = await get<{ actors: unknown[] }>(
    s,
    "app.bsky.actor.searchActorsTypeahead",
    { q, limit: 8 },
  );
  return (r.actors ?? []).map(profileOf).map((p) => ({
    did: p.did,
    handle: p.handle,
    displayName: p.displayName,
    avatar: p.avatar,
  }));
}

/** A pasted custom feed or list address (or at:// URI) checked and named, as the account sees it. */
export async function resolveSource(db: Db, accountId: string, link: string) {
  const parsed = parseBskyLink(link);
  if (!parsed || (parsed.kind !== "feed" && parsed.kind !== "list"))
    throw new BlueskyError("bad_link", "Not a feed or list address.");
  const s = await sessionFor(db, accountId);
  const did = await actorDid(s, parsed.actor);
  if (parsed.kind === "feed") {
    const uri = `at://${did}/app.bsky.feed.generator/${parsed.rkey}`;
    const r = await get<{ view: { displayName?: string } }>(
      s,
      "app.bsky.feed.getFeedGenerator",
      { feed: uri },
    );
    return {
      type: "feed" as const,
      uri,
      name: String(r.view?.displayName ?? "Feed").slice(0, 60),
    };
  }
  const uri = `at://${did}/app.bsky.graph.list/${parsed.rkey}`;
  const r = await get<{ list: { name?: string } }>(
    s,
    "app.bsky.graph.getList",
    {
      list: uri,
      limit: 1,
    },
  );
  return {
    type: "list" as const,
    uri,
    name: String(r.list?.name ?? "List").slice(0, 60),
  };
}

/** A link card for a web address, from Bluesky's own card service (cardyb.bsky.app). */
export async function linkCard(url: string) {
  const u = new URL(url);
  if (u.protocol !== "https:" && u.protocol !== "http:")
    throw new BlueskyError("bad_link", "Not a web address.");
  const r = await fetch(
    `https://cardyb.bsky.app/v1/extract?url=${encodeURIComponent(u.href)}`,
    { cache: "no-store", signal: AbortSignal.timeout(8000) },
  );
  if (!r.ok) throw new BlueskyError("no_card", "No card for that address.");
  const j = (await r.json()) as Record<string, unknown>;
  if (j.error) throw new BlueskyError("no_card", "No card for that address.");
  const image =
    typeof j.image === "string" && cardImageUrl(j.image) ? j.image : null;
  return {
    uri: u.href,
    title: String(j.title ?? "").slice(0, 300),
    description: String(j.description ?? "").slice(0, 1000),
    image,
  };
}
/** Card images are fetched from Bluesky's card service only. */
function cardImageUrl(v: string) {
  try {
    const u = new URL(v);
    return u.protocol === "https:" && u.hostname === "cardyb.bsky.app";
  } catch {
    return false;
  }
}

// --- Actions ---

export const ACTIONS = [
  "like",
  "unlike",
  "repost",
  "unrepost",
  "follow",
  "unfollow",
  "mute",
  "unmute",
  "block",
  "unblock",
  "delete",
  "report",
] as const;
export type Action = (typeof ACTIONS)[number];
export const REPORT_REASONS = [
  "spam",
  "violation",
  "misleading",
  "sexual",
  "rude",
  "other",
] as const;

const rkeyOf = (uri: string) => uri.split("/").pop() ?? "";
const collectionOf = (uri: string) => uri.split("/")[3] ?? "";
const repoOf = (uri: string) => uri.split("/")[2] ?? "";

async function createRecord(s: Session, collection: string, record: object) {
  return post<{ uri: string; cid: string }>(
    s,
    "com.atproto.repo.createRecord",
    {
      repo: s.did,
      collection,
      record: {
        ...record,
        $type: collection,
        createdAt: new Date().toISOString(),
      },
    },
  );
}
/** Deletes one of the account's own records (a like, repost, follow, block or post). */
async function deleteOwn(s: Session, uri: string, collection: string) {
  if (
    !AT_URI.test(uri) ||
    repoOf(uri) !== s.did ||
    collectionOf(uri) !== collection
  )
    throw new BlueskyError("not_yours", "That record is not this account's.");
  await post(s, "com.atproto.repo.deleteRecord", {
    repo: s.did,
    collection,
    rkey: rkeyOf(uri),
  });
}

/**
 * One action as the account. `subject` is a post (uri, cid) for likes, reposts, deletes and post
 * reports; an actor DID for follows, mutes, blocks and account reports; `record` is the account's
 * own like, repost, follow or block record to undo.
 */
export async function act(
  db: Db,
  accountId: string,
  a: {
    action: Action;
    uri?: string;
    cid?: string;
    did?: string;
    record?: string;
    reason?: (typeof REPORT_REASONS)[number];
    details?: string;
  },
): Promise<{ record: string | null }> {
  const s = await sessionFor(db, accountId);
  const ref = () => {
    if (!a.uri || !AT_URI.test(a.uri) || !a.cid || !CID.test(a.cid))
      throw new BlueskyError("bad_subject", "No post given.");
    return { uri: a.uri, cid: a.cid };
  };
  const did = () => {
    if (!a.did || !DID.test(a.did))
      throw new BlueskyError("bad_subject", "No account given.");
    return a.did;
  };
  switch (a.action) {
    case "like":
      return {
        record: (
          await createRecord(s, "app.bsky.feed.like", { subject: ref() })
        ).uri,
      };
    case "repost":
      return {
        record: (
          await createRecord(s, "app.bsky.feed.repost", { subject: ref() })
        ).uri,
      };
    case "follow":
      return {
        record: (
          await createRecord(s, "app.bsky.graph.follow", { subject: did() })
        ).uri,
      };
    case "block":
      return {
        record: (
          await createRecord(s, "app.bsky.graph.block", { subject: did() })
        ).uri,
      };
    case "unlike":
      await deleteOwn(s, a.record ?? "", "app.bsky.feed.like");
      return { record: null };
    case "unrepost":
      await deleteOwn(s, a.record ?? "", "app.bsky.feed.repost");
      return { record: null };
    case "unfollow":
      await deleteOwn(s, a.record ?? "", "app.bsky.graph.follow");
      return { record: null };
    case "unblock":
      await deleteOwn(s, a.record ?? "", "app.bsky.graph.block");
      return { record: null };
    case "delete":
      await deleteOwn(s, ref().uri, "app.bsky.feed.post");
      return { record: null };
    case "mute":
      await post(s, "app.bsky.graph.muteActor", { actor: did() });
      return { record: null };
    case "unmute":
      await post(s, "app.bsky.graph.unmuteActor", { actor: did() });
      return { record: null };
    case "report": {
      const subject = a.uri
        ? { $type: "com.atproto.repo.strongRef", ...ref() }
        : { $type: "com.atproto.admin.defs#repoRef", did: did() };
      const reasonType = {
        spam: "com.atproto.moderation.defs#reasonSpam",
        violation: "com.atproto.moderation.defs#reasonViolation",
        misleading: "com.atproto.moderation.defs#reasonMisleading",
        sexual: "com.atproto.moderation.defs#reasonSexual",
        rude: "com.atproto.moderation.defs#reasonRude",
        other: "com.atproto.moderation.defs#reasonOther",
      }[a.reason ?? "other"];
      await post(s, "com.atproto.moderation.createReport", {
        reasonType,
        subject,
        ...(a.details ? { reason: a.details.slice(0, 2000) } : {}),
      });
      return { record: null };
    }
  }
}

// --- Posting ---

export interface DeckImage {
  path: string;
  alt: string;
  mime: "image/jpeg" | "image/png";
  width: number;
  height: number;
}
export interface LinkCardSpec {
  uri: string;
  title: string;
  description: string;
  image: string | null;
}
export interface PostRow {
  id: string;
  account_id: string;
  text: string;
  langs: string[];
  images: Json;
  reply: Json | null;
  quote: Json | null;
  link_card: Json | null;
}

export function imagePaths(images: unknown): string[] {
  return (Array.isArray(images) ? images : [])
    .map((i) =>
      i && typeof i === "object" ? (i as { path?: unknown }).path : null,
    )
    .filter(
      (p): p is string =>
        typeof p === "string" && /^tmp\/[a-f0-9-]{36}\.(jpg|png)$/.test(p),
    );
}
export async function removeMedia(db: Db, paths: string[]) {
  if (paths.length)
    await db.storage
      .from(MEDIA_BUCKET)
      .remove(paths)
      .catch(() => undefined);
}

/** Mention facets for the @handles in a text that resolve to accounts (others stay plain text). */
async function mentionFacets(s: Session, text: string): Promise<Facet[]> {
  const found = findMentions(text).slice(0, 20);
  const dids = new Map<string, string | null>();
  for (const m of found)
    if (!dids.has(m.handle))
      dids.set(
        m.handle,
        await get<{ did: string }>(s, "com.atproto.identity.resolveHandle", {
          handle: m.handle,
        })
          .then((r) => (DID.test(r.did) ? r.did : null))
          .catch(() => null),
      );
  return found.flatMap((m) => {
    const did = dids.get(m.handle);
    return did
      ? [
          {
            index: { byteStart: m.byteStart, byteEnd: m.byteEnd },
            features: [{ $type: "app.bsky.richtext.facet#mention", did }],
          } as unknown as Facet,
        ]
      : [];
  });
}

/** All facets of a text: links and hashtags, and mentions where they do not overlap them. */
export async function facetsFor(s: Session, text: string): Promise<Facet[]> {
  const base = detectFacets(text);
  const mentions = (await mentionFacets(s, text)).filter(
    (m) =>
      !base.some(
        (f) =>
          f.index.byteStart < m.index.byteEnd &&
          m.index.byteStart < f.index.byteEnd,
      ),
  );
  return [...base, ...mentions].sort(
    (a, b) => a.index.byteStart - b.index.byteStart,
  );
}

async function uploadBlob(s: Session, data: Uint8Array, mime: string) {
  const r = await xrpc<{ blob: object }>(
    s.service,
    "com.atproto.repo.uploadBlob",
    {
      method: "POST",
      headers: { authorization: `Bearer ${s.accessJwt}`, "content-type": mime },
      body: data as BodyInit,
    },
  );
  return r.blob;
}

function refOf(v: unknown): Ref | null {
  const o = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  return typeof o.uri === "string" &&
    AT_URI.test(o.uri) &&
    typeof o.cid === "string" &&
    CID.test(o.cid)
    ? { uri: o.uri, cid: o.cid }
    : null;
}

/** Publishes a deck post as its account; returns the post's at:// URI and bsky.app address. */
export async function sendRow(
  db: Db,
  row: PostRow,
): Promise<{ uri: string; url: string }> {
  const problem = textProblem(row.text);
  const images = (Array.isArray(row.images)
    ? row.images
    : []) as unknown as DeckImage[];
  if (problem === "too_long" || (problem === "empty" && !images.length))
    throw new BlueskyError(problem, "The text cannot be posted.");
  const s = await sessionFor(db, row.account_id);
  let media: object | undefined;
  if (images.length) {
    const out = [];
    for (const img of images) {
      const { data, error } = await db.storage
        .from(MEDIA_BUCKET)
        .download(img.path);
      if (error || !data)
        throw new BlueskyError("image_missing", "An image is missing.");
      const bytes = new Uint8Array(await data.arrayBuffer());
      if (bytes.length > MAX_IMAGE_BYTES)
        throw new BlueskyError("image_too_big", "An image is over 1 MB.");
      out.push({
        image: await uploadBlob(s, bytes, img.mime),
        alt: String(img.alt ?? "").slice(0, MAX_ALT),
        aspectRatio: { width: img.width, height: img.height },
      });
    }
    media = { $type: "app.bsky.embed.images", images: out };
  }
  const quote = refOf(row.quote);
  const card = row.link_card as unknown as LinkCardSpec | null;
  if (!media && !quote && card && typeof card.uri === "string") {
    let thumb: object | undefined;
    if (card.image && cardImageUrl(card.image)) {
      const r = await fetch(card.image, {
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }).catch(() => null);
      const type = r?.headers.get("content-type") ?? "";
      if (r?.ok && /^image\/(jpeg|png|webp)$/.test(type)) {
        const bytes = new Uint8Array(await r.arrayBuffer());
        if (bytes.length <= MAX_IMAGE_BYTES)
          thumb = await uploadBlob(s, bytes, type);
      }
    }
    media = {
      $type: "app.bsky.embed.external",
      external: {
        uri: card.uri,
        title: String(card.title ?? "").slice(0, 300),
        description: String(card.description ?? "").slice(0, 1000),
        ...(thumb ? { thumb } : {}),
      },
    };
  }
  const embed = quote
    ? media && (media as { $type: string }).$type === "app.bsky.embed.images"
      ? {
          $type: "app.bsky.embed.recordWithMedia",
          record: { $type: "app.bsky.embed.record", record: quote },
          media,
        }
      : { $type: "app.bsky.embed.record", record: quote }
    : media;
  const r = row.reply as { root?: unknown; parent?: unknown } | null;
  const root = refOf(r?.root);
  const parent = refOf(r?.parent);
  const record = {
    text: row.text,
    facets: await facetsFor(s, row.text),
    langs: row.langs.length ? row.langs : ["en"],
    ...(root && parent ? { reply: { root, parent } } : {}),
    ...(embed ? { embed } : {}),
  };
  const res = await createRecord(s, "app.bsky.feed.post", record);
  return { uri: res.uri, url: postUrl(res.uri, s.handle) };
}

export type DeckClaim = "claimed" | "gap" | "taken";
export async function claimPost(
  db: Db,
  id: string,
  from: string[],
): Promise<DeckClaim> {
  const { data, error } = await db.rpc("atlas_deck_claim", {
    p_id: id,
    p_from: from,
    p_gap_seconds: GAP_SECONDS,
  });
  if (error) return "taken";
  return data === "claimed" || data === "gap" ? data : "taken";
}

/** Error names kept on a post that needs attention (never its text). */
export function deckError(e: unknown): string {
  const code = e instanceof BlueskyError ? e.code : "failed";
  return String(code).slice(0, 80);
}

/** Sends a claimed post and records the result; a published post's images are removed. */
export async function finishSend(
  db: Db,
  row: PostRow,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  try {
    const r = await sendRow(db, row);
    await db
      .from("atlas_deck_posts")
      .update({
        status: "published",
        post_uri: r.uri,
        post_url: r.url,
        published_at: new Date().toISOString(),
        error: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", row.id);
    await removeMedia(db, imagePaths(row.images));
    await db.from("atlas_deck_posts").update({ images: [] }).eq("id", row.id);
    return { ok: true, url: r.url };
  } catch (e) {
    const error = deckError(e);
    console.error("bluedeck send", error);
    await db
      .from("atlas_deck_posts")
      .update({
        status: "needs_attention",
        error,
        updated_at: new Date().toISOString(),
      })
      .eq("id", row.id);
    return { ok: false, error };
  }
}

/** When an account may post next under the 15-minute rule (ISO time), or null if it may now. */
export async function nextPostAt(
  db: Db,
  accountId: string,
  now = Date.now(),
): Promise<string | null> {
  const { data: acc } = await db
    .from("atlas_deck_accounts")
    .select("did")
    .eq("id", accountId)
    .maybeSingle();
  const times: number[] = [];
  const { data: deck } = await db
    .from("atlas_deck_posts")
    .select("published_at, claimed_at, status")
    .eq("account_id", accountId)
    .is("reply", null)
    .or("status.eq.published,status.eq.sending")
    .order("updated_at", { ascending: false })
    .limit(5);
  for (const p of deck ?? [])
    times.push(
      Date.parse(
        (p.status === "sending" ? p.claimed_at : p.published_at) ?? "",
      ),
    );
  const { data: settings } = await db
    .from("atlas_bluesky_settings")
    .select("account_did")
    .eq("id", 1)
    .maybeSingle();
  if (acc && settings?.account_did === acc.did) {
    const { data: auto } = await db
      .from("atlas_bluesky_posts")
      .select("posted_at")
      .not("posted_at", "is", null)
      .order("posted_at", { ascending: false })
      .limit(1);
    for (const p of auto ?? []) times.push(Date.parse(p.posted_at ?? ""));
  }
  const last = Math.max(0, ...times.filter(Number.isFinite));
  const next = last + GAP_SECONDS * 1000;
  return next > now ? new Date(next).toISOString() : null;
}

export type DeckRun =
  | { skipped: "paused" }
  | {
      sent: number;
      waiting: number;
      failed: number;
      late: number;
      stale: number;
    };

/**
 * The deck's share of the posting job (every 5 minutes): scheduled posts that are due go out, at
 * most three a run, each claimed once under the 15-minute rule (a post that must wait stays
 * scheduled for the next run). A send that never finished, or a post over three hours late, is not
 * sent on its own: it needs attention.
 */
export async function runDeck(db: Db, now = Date.now()): Promise<DeckRun> {
  const { data: settings } = await db
    .from("atlas_deck_settings")
    .select("writes_paused, dispatch_paused")
    .eq("id", 1)
    .maybeSingle();
  if (!settings || settings.writes_paused || settings.dispatch_paused)
    return { skipped: "paused" };
  const stamp = new Date(now).toISOString();
  const { data: stale } = await db
    .from("atlas_deck_posts")
    .update({
      status: "needs_attention",
      error: "sending_unfinished",
      updated_at: stamp,
    })
    .eq("status", "sending")
    .lt("claimed_at", new Date(now - STALE_SENDING_MS).toISOString())
    .select("id");
  const { data: late } = await db
    .from("atlas_deck_posts")
    .update({ status: "needs_attention", error: "late", updated_at: stamp })
    .eq("status", "scheduled")
    .lt("scheduled_at", new Date(now - DECK_LATE_MS).toISOString())
    .select("id");
  const { data: due } = await db
    .from("atlas_deck_posts")
    .select("id, account_id, text, langs, images, reply, quote, link_card")
    .eq("status", "scheduled")
    .lte("scheduled_at", stamp)
    .order("scheduled_at", { ascending: true })
    .limit(10);
  const { data: accounts } = await db
    .from("atlas_deck_accounts")
    .select("id, status");
  const active = new Set(
    (accounts ?? []).filter((a) => a.status === "active").map((a) => a.id),
  );
  let sent = 0;
  let waiting = 0;
  let failed = 0;
  for (const row of due ?? []) {
    if (sent + failed >= 3) break;
    if (!active.has(row.account_id)) {
      waiting++;
      continue;
    }
    const c = await claimPost(db, row.id, ["scheduled"]);
    if (c !== "claimed") {
      waiting++;
      continue;
    }
    const r = await finishSend(db, row);
    if (r.ok) sent++;
    else failed++;
  }
  return {
    sent,
    waiting,
    failed,
    late: late?.length ?? 0,
    stale: stale?.length ?? 0,
  };
}

/** Uploaded images left behind by posts that were never saved (older than a day) are removed. */
export async function sweepMedia(db: Db, now = Date.now()) {
  const { data: objects } = await db.storage
    .from(MEDIA_BUCKET)
    .list("tmp", { limit: 500 });
  const old = (objects ?? [])
    .filter(
      (o) => o.created_at && Date.parse(o.created_at) < now - 24 * 60 * 60_000,
    )
    .map((o) => `tmp/${o.name}`);
  if (!old.length) return 0;
  const { data: posts } = await db
    .from("atlas_deck_posts")
    .select("images")
    .in("status", ["draft", "scheduled", "sending", "needs_attention"]);
  const used = new Set((posts ?? []).flatMap((p) => imagePaths(p.images)));
  const gone = old.filter((p) => !used.has(p));
  await removeMedia(db, gone);
  return gone.length;
}
