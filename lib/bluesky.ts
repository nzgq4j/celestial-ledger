import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/lib/supabase/database.types";

// Posting to Bluesky for the Celestial Atlas account. Our own small client for the AT Protocol
// XRPC endpoints (createSession, refreshSession, getSession, deleteSession, uploadBlob,
// createRecord), with the record formats of the app.bsky / com.atproto lexicons.
//
// Credentials: an administrator signs the account in from the app (Account > Settings >
// Bluesky). The password (an app password is recommended) is used for that one request and never
// stored; the session tokens are kept encrypted in Supabase Vault
// (public.atlas_bluesky_session_get/set) and renewed here when they are about to expire.

export type Db = SupabaseClient<Database>;

/** Post text limit (graphemes) and byte limit of app.bsky.feed.post. */
export const MAX_GRAPHEMES = 300;
export const MAX_TEXT_BYTES = 3000;
/** Alt text limit used by the Bluesky app. */
export const MAX_ALT = 2000;
/** Largest image blob attached to a post (app.bsky.embed.images allows 1,000,000 bytes). */
export const MAX_IMAGE_BYTES = 1_000_000;
export const DEFAULT_SERVICE = "https://bsky.social";

const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
export const graphemes = (s: string) => [...segmenter.segment(s)].length;
export const byteLength = (s: string) => Buffer.byteLength(s, "utf8");

export interface Facet {
  index: { byteStart: number; byteEnd: number };
  features: (
    | { $type: "app.bsky.richtext.facet#link"; uri: string }
    | { $type: "app.bsky.richtext.facet#tag"; tag: string }
  )[];
}

/** Why a post text cannot be published, or null. */
export function textProblem(text: string): "empty" | "too_long" | null {
  if (!text.trim()) return "empty";
  if (graphemes(text) > MAX_GRAPHEMES || byteLength(text) > MAX_TEXT_BYTES)
    return "too_long";
  return null;
}

/**
 * Link and hashtag facets for a text: http(s) addresses up to the next space (without trailing
 * punctuation), and #tags at the start or after a space (letters, digits and _, not digits only,
 * at most 64 characters; stored without the #). `links` adds facets that show a short label for
 * a longer address: each label's first occurrence links to its address.
 */
export function detectFacets(
  text: string,
  links: { label: string; uri: string }[] = [],
): Facet[] {
  const out: Facet[] = [];
  const span = (i: number, len: number) => ({
    byteStart: byteLength(text.slice(0, i)),
    byteEnd: byteLength(text.slice(0, i + len)),
  });
  for (const m of text.matchAll(/https?:\/\/[^\s]+/g)) {
    const uri = m[0].replace(/[.,;:!?'")\]]+$/, "");
    if (uri.length > 10)
      out.push({
        index: span(m.index, uri.length),
        features: [{ $type: "app.bsky.richtext.facet#link", uri }],
      });
  }
  for (const l of links) {
    const i = text.indexOf(l.label);
    if (i < 0) continue;
    const index = span(i, l.label.length);
    if (
      out.some(
        (f) =>
          f.index.byteStart < index.byteEnd &&
          index.byteStart < f.index.byteEnd,
      )
    )
      continue;
    out.push({
      index,
      features: [{ $type: "app.bsky.richtext.facet#link", uri: l.uri }],
    });
  }
  for (const m of text.matchAll(/(^|\s)#([\p{L}\p{N}_]+)/gu)) {
    const tag = m[2];
    if (/^\d+$/.test(tag) || graphemes(tag) > 64) continue;
    out.push({
      index: span(m.index + m[1].length, tag.length + 1),
      features: [{ $type: "app.bsky.richtext.facet#tag", tag }],
    });
  }
  return out.sort((a, b) => a.index.byteStart - b.index.byteStart);
}

/**
 * Cuts a text to at most `max` graphemes: whole sentences if any fit, else whole words and "…";
 * '' when not even a short phrase fits.
 */
export function fitText(text: string, max: number): string {
  const t = text.trim();
  if (graphemes(t) <= max) return t;
  if (max <= 0) return "";
  const sentences = t.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [];
  let s = "";
  for (const x of sentences) {
    if (graphemes(s + x) > max) break;
    s += x;
  }
  if (s.trim()) return s.trim();
  let w = "";
  for (const x of t.split(/\s+/)) {
    const next = w ? `${w} ${x}` : x;
    if (graphemes(next) + 1 > max) break;
    w = next;
  }
  return w.length >= 20 ? w.replace(/[\s,;:.–—-]+$/, "") + "…" : "";
}

// --- AT Protocol client ---

export interface StoredSession {
  service: string;
  did: string;
  handle: string;
  accessJwt: string;
  refreshJwt: string;
}

/** An error answered by Bluesky; `code` is its error name or HTTP_<status>. */
export class BlueskyError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = "BlueskyError";
  }
}

export async function xrpc<T>(
  service: string,
  method: string,
  init: RequestInit,
): Promise<T> {
  let r: Response;
  try {
    r = await fetch(`${service.replace(/\/$/, "")}/xrpc/${method}`, {
      ...init,
      cache: "no-store",
    });
  } catch (e) {
    throw new BlueskyError(
      "unreachable",
      `${method}: ${String((e as Error)?.message ?? e)}`,
    );
  }
  if (!r.ok) {
    const j = (await r.json().catch(() => ({}))) as {
      error?: string;
      message?: string;
    };
    throw new BlueskyError(
      j.error || `HTTP_${r.status}`,
      `${method} ${r.status}${j.error ? ` ${j.error}` : ""}${j.message ? `: ${j.message}` : ""}`,
    );
  }
  return (await r.json()) as T;
}

/** Expiry (ms) of a JWT from its payload; 0 when unreadable. */
export function jwtExpiry(jwt: string): number {
  try {
    const exp = (
      JSON.parse(
        Buffer.from(jwt.split(".")[1] ?? "", "base64url").toString(),
      ) as { exp?: unknown }
    ).exp;
    return typeof exp === "number" ? exp * 1000 : 0;
  } catch {
    return 0;
  }
}

/** The Bluesky server (PDS) to sign in to: https origin only, no credentials, path or query. */
export function serviceUrl(v: unknown): string | null {
  if (v === undefined || v === null || v === "") return DEFAULT_SERVICE;
  if (typeof v !== "string" || v.length > 200) return null;
  try {
    const u = new URL(v);
    if (
      u.protocol !== "https:" ||
      u.username ||
      u.password ||
      (u.pathname !== "/" && u.pathname !== "") ||
      u.search ||
      u.hash
    )
      return null;
    return u.origin;
  } catch {
    return null;
  }
}

async function storedSession(db: Db): Promise<StoredSession | null> {
  const { data, error } = await db.rpc("atlas_bluesky_session_get");
  if (error || !data || typeof data !== "object") return null;
  const s = data as unknown as StoredSession;
  return s.refreshJwt && s.did ? s : null;
}

async function saveSession(db: Db, s: StoredSession | null) {
  const { error } = await db.rpc("atlas_bluesky_session_set", {
    p_session: s as unknown as Json,
  });
  if (error) throw new Error("Could not save the Bluesky session.");
}

async function updateSettings(
  db: Db,
  patch: Database["public"]["Tables"]["atlas_bluesky_settings"]["Update"],
) {
  await db.from("atlas_bluesky_settings").update(patch).eq("id", 1);
}

/** True when an account is connected. */
export async function connected(db: Db): Promise<boolean> {
  return !!(await storedSession(db));
}

/** Signs in (the password is used for this request only) and stores the session. */
export async function connectAccount(
  db: Db,
  identifier: string,
  password: string,
  service: string,
  by: string,
) {
  const s = await xrpc<StoredSession>(
    service,
    "com.atproto.server.createSession",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    },
  );
  await saveSession(db, {
    service,
    did: s.did,
    handle: s.handle,
    accessJwt: s.accessJwt,
    refreshJwt: s.refreshJwt,
  });
  await updateSettings(db, {
    account_handle: s.handle,
    account_did: s.did,
    connected_at: new Date().toISOString(),
    last_error: null,
    updated_at: new Date().toISOString(),
    updated_by: by,
  });
  return { handle: s.handle };
}

/** Signs out on Bluesky too, and forgets the session. */
export async function disconnectAccount(db: Db, by: string) {
  const s = await storedSession(db);
  if (s)
    await xrpc(s.service, "com.atproto.server.deleteSession", {
      method: "POST",
      headers: { authorization: `Bearer ${s.refreshJwt}` },
    }).catch(() => undefined);
  await saveSession(db, null);
  await updateSettings(db, {
    account_handle: null,
    account_did: null,
    connected_at: null,
    last_error: null,
    enabled: false,
    updated_at: new Date().toISOString(),
    updated_by: by,
  });
}

/**
 * A usable session: the stored one, renewed with its refresh token when it expires within five
 * minutes (Bluesky rotates the refresh token, so the new pair is saved). A failed renewal is
 * recorded for the admin screen; connecting again fixes it.
 */
export async function authFor(
  db: Db,
  now = Date.now(),
): Promise<StoredSession> {
  const s = await storedSession(db);
  if (!s) throw new BlueskyError("not_connected", "Bluesky is not connected.");
  if (jwtExpiry(s.accessJwt) > now + 5 * 60_000) return s;
  try {
    const r = await xrpc<StoredSession>(
      s.service,
      "com.atproto.server.refreshSession",
      {
        method: "POST",
        headers: { authorization: `Bearer ${s.refreshJwt}` },
      },
    );
    const next = {
      service: s.service,
      did: r.did,
      handle: r.handle,
      accessJwt: r.accessJwt,
      refreshJwt: r.refreshJwt,
    };
    await saveSession(db, next);
    if (r.handle !== s.handle)
      await updateSettings(db, { account_handle: r.handle });
    return next;
  } catch (e) {
    await updateSettings(db, {
      last_error: String((e as Error)?.message ?? e).slice(0, 300),
    });
    throw e;
  }
}

/** Checks the connection now: gets a token and asks Bluesky whose it is. */
export async function checkConnection(db: Db): Promise<{ handle: string }> {
  const a = await authFor(db);
  const me = await xrpc<{ handle: string }>(
    a.service,
    "com.atproto.server.getSession",
    { headers: { authorization: `Bearer ${a.accessJwt}` } },
  );
  await updateSettings(db, { last_error: null });
  return { handle: me.handle };
}

/** An image attached to a post, with its size in pixels (Bluesky shows it at this aspect ratio). */
export interface PostImage {
  data: Uint8Array;
  mime: "image/png" | "image/jpeg";
  width: number;
  height: number;
}

/** Publishes a post (text, facets, optional image with alt text); returns its at:// uri and bsky.app link. */
export async function publishPost(
  db: Db,
  post: { text: string; facets: Facet[]; alt: string; langs: string[] },
  image: PostImage | null,
): Promise<{ uri: string; url: string }> {
  const s = await authFor(db);
  const auth = { authorization: `Bearer ${s.accessJwt}` };
  let embed: object | undefined;
  if (image) {
    const { blob } = await xrpc<{ blob: object }>(
      s.service,
      "com.atproto.repo.uploadBlob",
      {
        method: "POST",
        headers: { ...auth, "content-type": image.mime },
        body: image.data as BodyInit,
      },
    );
    embed = {
      $type: "app.bsky.embed.images",
      images: [
        {
          image: blob,
          alt: post.alt,
          aspectRatio: { width: image.width, height: image.height },
        },
      ],
    };
  }
  const record = {
    $type: "app.bsky.feed.post",
    text: post.text,
    facets: post.facets,
    langs: post.langs,
    createdAt: new Date().toISOString(),
    ...(embed ? { embed } : {}),
  };
  const res = await xrpc<{ uri: string }>(
    s.service,
    "com.atproto.repo.createRecord",
    {
      method: "POST",
      headers: { ...auth, "content-type": "application/json" },
      body: JSON.stringify({
        repo: s.did,
        collection: "app.bsky.feed.post",
        record,
      }),
    },
  );
  const rkey = res.uri.split("/").pop();
  return {
    uri: res.uri,
    url: `https://bsky.app/profile/${s.handle}/post/${rkey}`,
  };
}

/** Bluesky's error names, as the admin screen shows them. */
export function errorCode(e: unknown): string {
  const code = e instanceof BlueskyError ? e.code : "";
  if (code === "AuthFactorTokenRequired") return "two_factor";
  if (code === "AuthenticationRequired" || code === "HTTP_401")
    return "wrong_password";
  if (code === "AccountTakedown") return "account_takedown";
  if (code === "RateLimitExceeded" || code === "HTTP_429")
    return "rate_limited";
  if (code === "unreachable") return "unreachable";
  if (code === "not_connected") return "not_connected";
  if (code === "ExpiredToken" || code === "InvalidToken") return "expired";
  return "failed";
}
