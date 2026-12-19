import { z } from "zod";

// BlueDeck: column definitions and the compact post, profile and notification shapes the deck shows,
// made from the views Bluesky's App View answers (app.bsky.feed.defs, app.bsky.actor.defs,
// app.bsky.notification.listNotifications). Pure functions only, shared by the API and the tests.

export const DID = /^did:(plc|web):[a-zA-Z0-9._:%-]{1,200}$/;
export const HANDLE =
  /^([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;
export const AT_URI =
  /^at:\/\/did:(plc|web):[a-zA-Z0-9._:%-]{1,200}\/[a-zA-Z0-9.]{1,100}\/[a-zA-Z0-9._:~-]{1,100}$/;
export const CID = /^[a-z2-7]{20,120}$/;

export const COLUMN_TYPES = [
  "following",
  "notifications",
  "mentions",
  "search",
  "feed",
  "list",
  "profile",
  "likes",
  "outbox",
] as const;
export type ColumnType = (typeof COLUMN_TYPES)[number];

export const NOTIFICATION_REASONS = [
  "like",
  "repost",
  "follow",
  "mention",
  "reply",
  "quote",
] as const;

const phrase = z.string().trim().min(1).max(80);
export const ColumnFilters = z
  .object({
    include: z.array(phrase).max(10).default([]),
    exclude: z.array(phrase).max(10).default([]),
    author: z.string().trim().max(253).default(""),
    tag: z.string().trim().max(64).default(""),
    domain: z.string().trim().max(253).default(""),
    lang: z.string().trim().max(10).default(""),
    since: z.union([z.iso.date(), z.literal("")]).default(""),
    media: z.boolean().default(false),
    hideReplies: z.boolean().default(false),
    hideReposts: z.boolean().default(false),
    minLikes: z.number().int().min(0).max(1_000_000).default(0),
  })
  .strict();
export type ColumnFilters = z.infer<typeof ColumnFilters>;

export const Column = z
  .object({
    id: z.string().regex(/^[a-z0-9-]{1,40}$/),
    type: z.enum(COLUMN_TYPES),
    /** The deck account the column reads as (all accounts for an Outbox column when null). */
    account: z.uuid().nullable(),
    title: z.string().trim().max(60).default(""),
    query: z.string().trim().max(200).default(""),
    feed: z.union([z.string().regex(AT_URI), z.literal("")]).default(""),
    actor: z.string().trim().max(253).default(""),
    reasons: z.array(z.enum(NOTIFICATION_REASONS)).max(6).default([]),
    width: z.enum(["narrow", "medium", "wide"]).default("medium"),
    paused: z.boolean().default(false),
    filters: ColumnFilters.default(ColumnFilters.parse({})),
  })
  .strict()
  .superRefine((c, ctx) => {
    if (c.type !== "outbox" && !c.account)
      ctx.addIssue({ code: "custom", message: "account required" });
    if (c.type === "search" && !c.query)
      ctx.addIssue({ code: "custom", message: "query required" });
    if ((c.type === "feed" || c.type === "list") && !c.feed)
      ctx.addIssue({ code: "custom", message: "feed required" });
  });
export type Column = z.infer<typeof Column>;

export const Columns = z.array(Column).max(30);

// --- Views ---

export interface Actor {
  did: string;
  handle: string;
  displayName: string;
  avatar: string | null;
}
/** A run of post text: plain, or a link, mention or hashtag. */
export interface Segment {
  text: string;
  link?: string;
  mention?: string;
  tag?: string;
}
export interface Ref {
  uri: string;
  cid: string;
}
export interface PostEmbed {
  images?: { thumb: string; full: string; alt: string }[];
  external?: {
    uri: string;
    title: string;
    description: string;
    thumb: string | null;
  };
  video?: { thumb: string | null; alt: string };
  record?:
    | {
        uri: string;
        cid: string;
        author: Actor;
        text: string;
        createdAt: string;
      }
    | { unavailable: true; uri: string };
}
export interface DeckPost {
  uri: string;
  cid: string;
  url: string;
  author: Actor;
  text: string;
  segments: Segment[];
  createdAt: string;
  langs: string[];
  counts: { replies: number; reposts: number; likes: number; quotes: number };
  viewer: { like: string | null; repost: string | null };
  embed: PostEmbed | null;
  /** Labels that put the post behind a warning (shown on request). */
  warn: string[];
  /** The thread's root and this post, for replying. */
  replyRefs: { root: Ref; parent: Ref };
  isReply: boolean;
}
export interface FeedItem {
  key: string;
  post: DeckPost;
  repostBy?: Actor;
  replyTo?: Actor;
  at: string;
}
export interface NotificationItem {
  key: string;
  reason: string;
  author: Actor;
  at: string;
  isRead: boolean;
  /** The post that mentions, replies to or quotes the account, or the account's post that was liked or reposted. */
  post: DeckPost | null;
  subjectUri: string | null;
}

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Obj) : {};
const str = (v: unknown, max = 3000) =>
  typeof v === "string" ? v.slice(0, max) : "";
const num = (v: unknown) =>
  typeof v === "number" && Number.isFinite(v) ? v : 0;
const httpsUrl = (v: unknown) =>
  typeof v === "string" && /^https:\/\//.test(v) ? v : null;

export function actorOf(v: unknown): Actor {
  const a = obj(v);
  return {
    did: str(a.did, 300),
    handle: str(a.handle, 253),
    displayName: str(a.displayName, 640),
    avatar: httpsUrl(a.avatar),
  };
}

/** The bsky.app address of a post. */
export function postUrl(uri: string, handle?: string): string {
  const m = /^at:\/\/([^/]+)\/app\.bsky\.feed\.post\/([^/]+)$/.exec(uri);
  if (!m) return "https://bsky.app";
  return `https://bsky.app/profile/${handle || m[1]}/post/${m[2]}`;
}

/** Splits a post text into runs by its facets (byte ranges), dropping facets that do not fit. */
export function segmentsOf(text: string, facets: unknown): Segment[] {
  const bytes = Buffer.from(text, "utf8");
  const list = (Array.isArray(facets) ? facets : [])
    .map((f) => {
      const o = obj(f);
      const i = obj(o.index);
      const start = num(i.byteStart);
      const end = num(i.byteEnd);
      const feat = obj((Array.isArray(o.features) ? o.features : [])[0]);
      const t = str(feat.$type, 100);
      const mark: Omit<Segment, "text"> | null =
        t === "app.bsky.richtext.facet#link" && httpsOrHttp(feat.uri)
          ? { link: str(feat.uri, 2000) }
          : t === "app.bsky.richtext.facet#mention" && DID.test(str(feat.did))
            ? { mention: str(feat.did) }
            : t === "app.bsky.richtext.facet#tag" && str(feat.tag, 640)
              ? { tag: str(feat.tag, 640) }
              : null;
      return { start, end, mark };
    })
    .filter(
      (f) =>
        f.mark &&
        Number.isInteger(f.start) &&
        Number.isInteger(f.end) &&
        f.start >= 0 &&
        f.end > f.start &&
        f.end <= bytes.length,
    )
    .sort((a, b) => a.start - b.start);
  const out: Segment[] = [];
  let at = 0;
  for (const f of list) {
    if (f.start < at) continue;
    if (f.start > at)
      out.push({ text: bytes.subarray(at, f.start).toString("utf8") });
    out.push({
      text: bytes.subarray(f.start, f.end).toString("utf8"),
      ...f.mark,
    });
    at = f.end;
  }
  if (at < bytes.length)
    out.push({ text: bytes.subarray(at).toString("utf8") });
  return out.length ? out : [{ text }];
}
function httpsOrHttp(v: unknown) {
  return typeof v === "string" && /^https?:\/\//.test(v);
}

/** Labels that hide a post entirely, and labels that put it behind a warning. */
const HIDE = new Set(["!hide", "!takedown", "!suspend", "dmca-violation"]);
const WARN = new Set([
  "!warn",
  "porn",
  "sexual",
  "nudity",
  "graphic-media",
  "gore",
  "spam",
  "impersonation",
]);
function labelsOf(v: unknown): string[] {
  return (Array.isArray(v) ? v : [])
    .map((l) => str(obj(l).val, 128))
    .filter(Boolean);
}

/** True when the viewing account's moderation keeps this author out of the deck. */
export function hiddenAuthor(v: unknown): boolean {
  const viewer = obj(obj(v).viewer);
  return (
    viewer.muted === true ||
    viewer.blockedBy === true ||
    typeof viewer.blocking === "string"
  );
}

function embedOf(v: unknown): PostEmbed | null {
  const e = obj(v);
  const t = str(e.$type, 100);
  if (t === "app.bsky.embed.images#view")
    return {
      images: (Array.isArray(e.images) ? e.images : [])
        .slice(0, 4)
        .map((i) => {
          const o = obj(i);
          return {
            thumb: httpsUrl(o.thumb) ?? "",
            full: httpsUrl(o.fullsize) ?? httpsUrl(o.thumb) ?? "",
            alt: str(o.alt, 2000),
          };
        })
        .filter((i) => i.thumb),
    };
  if (t === "app.bsky.embed.external#view") {
    const x = obj(e.external);
    return {
      external: {
        // Any Bluesky author sets this address; only web addresses are shown as links.
        uri: httpsOrHttp(x.uri) ? str(x.uri, 2000) : "",
        title: str(x.title, 300),
        description: str(x.description, 1000),
        thumb: httpsUrl(x.thumb),
      },
    };
  }
  if (t === "app.bsky.embed.video#view")
    return { video: { thumb: httpsUrl(e.thumbnail), alt: str(e.alt, 2000) } };
  if (t === "app.bsky.embed.record#view") return { record: recordOf(e.record) };
  if (t === "app.bsky.embed.recordWithMedia#view")
    return {
      ...(embedOf(e.media) ?? {}),
      record: recordOf(obj(e.record).record),
    };
  return null;
}
function recordOf(v: unknown): NonNullable<PostEmbed["record"]> {
  const r = obj(v);
  const uri = str(r.uri, 500);
  if (str(r.$type, 100) !== "app.bsky.embed.record#viewRecord")
    return { unavailable: true, uri };
  return {
    uri,
    cid: str(r.cid, 200),
    author: actorOf(r.author),
    text: str(obj(r.value).text),
    createdAt: str(obj(r.value).createdAt, 40),
  };
}

/** A post view as the deck shows it; null when it is hidden by moderation or unreadable. */
export function postOf(v: unknown): DeckPost | null {
  const p = obj(v);
  const uri = str(p.uri, 500);
  const cid = str(p.cid, 200);
  const record = obj(p.record);
  if (!AT_URI.test(uri) || !cid || hiddenAuthor(p.author)) return null;
  const labels = [
    ...labelsOf(p.labels),
    ...labelsOf(obj(record.labels).values),
  ];
  if (labels.some((l) => HIDE.has(l))) return null;
  const author = actorOf(p.author);
  const text = str(record.text);
  const reply = obj(record.reply);
  const root = obj(reply.root);
  const viewer = obj(p.viewer);
  const self = { uri, cid };
  return {
    uri,
    cid,
    url: postUrl(uri, author.handle),
    author,
    text,
    segments: segmentsOf(text, record.facets),
    createdAt: str(record.createdAt, 40) || str(p.indexedAt, 40),
    langs: (Array.isArray(record.langs) ? record.langs : [])
      .map((l) => str(l, 10))
      .slice(0, 3),
    counts: {
      replies: num(p.replyCount),
      reposts: num(p.repostCount),
      likes: num(p.likeCount),
      quotes: num(p.quoteCount),
    },
    viewer: {
      like: str(viewer.like, 500) || null,
      repost: str(viewer.repost, 500) || null,
    },
    embed: embedOf(p.embed),
    warn: [...new Set(labels.filter((l) => WARN.has(l)))],
    replyRefs: {
      root:
        AT_URI.test(str(root.uri, 500)) && str(root.cid, 200)
          ? { uri: str(root.uri, 500), cid: str(root.cid, 200) }
          : self,
      parent: self,
    },
    isReply: !!record.reply,
  };
}

/** A timeline or feed page (app.bsky.feed.defs#feedViewPost[]) as deck items. */
export function feedItems(feed: unknown): FeedItem[] {
  const out: FeedItem[] = [];
  for (const f of Array.isArray(feed) ? feed : []) {
    const o = obj(f);
    const post = postOf(o.post);
    if (!post) continue;
    const reason = obj(o.reason);
    const repost = str(reason.$type, 100) === "app.bsky.feed.defs#reasonRepost";
    if (repost && hiddenAuthor(reason.by)) continue;
    const parent = obj(obj(o.reply).parent);
    out.push({
      key: repost ? `${post.uri}|r|${str(obj(reason.by).did, 300)}` : post.uri,
      post,
      ...(repost ? { repostBy: actorOf(reason.by) } : {}),
      ...(parent.author ? { replyTo: actorOf(parent.author) } : {}),
      at: repost ? str(reason.indexedAt, 40) || post.createdAt : post.createdAt,
    });
  }
  return out;
}

/** The URIs a notification page needs as posts: the post itself, or the liked or reposted post. */
export function notificationSubjects(list: unknown): string[] {
  const uris = new Set<string>();
  for (const n of Array.isArray(list) ? list : []) {
    const o = obj(n);
    const r = str(o.reason, 40);
    const uri =
      r === "mention" || r === "reply" || r === "quote"
        ? str(o.uri, 500)
        : r === "like" || r === "repost"
          ? str(o.reasonSubject, 500)
          : "";
    if (AT_URI.test(uri) && uri.includes("/app.bsky.feed.post/")) uris.add(uri);
  }
  return [...uris];
}

export function notificationItems(
  list: unknown,
  posts: Map<string, DeckPost>,
): NotificationItem[] {
  const out: NotificationItem[] = [];
  for (const n of Array.isArray(list) ? list : []) {
    const o = obj(n);
    if (hiddenAuthor(o.author)) continue;
    const reason = str(o.reason, 40);
    const subjectUri =
      reason === "like" || reason === "repost"
        ? str(o.reasonSubject, 500) || null
        : str(o.uri, 500) || null;
    if (labelsOf(o.labels).some((l) => HIDE.has(l))) continue;
    out.push({
      key: str(o.uri, 500) + "|" + reason,
      reason,
      author: actorOf(o.author),
      at: str(o.indexedAt, 40),
      isRead: o.isRead === true,
      post: subjectUri ? (posts.get(subjectUri) ?? null) : null,
      subjectUri,
    });
  }
  return out;
}

export interface ProfileView extends Actor {
  description: string;
  banner: string | null;
  followers: number;
  follows: number;
  posts: number;
  viewer: {
    following: string | null;
    followedBy: boolean;
    muted: boolean;
    blocking: string | null;
    blockedBy: boolean;
  };
}
export function profileOf(v: unknown): ProfileView {
  const p = obj(v);
  const viewer = obj(p.viewer);
  return {
    ...actorOf(p),
    description: str(p.description, 2560),
    banner: httpsUrl(p.banner),
    followers: num(p.followersCount),
    follows: num(p.followsCount),
    posts: num(p.postsCount),
    viewer: {
      following: str(viewer.following, 500) || null,
      followedBy: typeof viewer.followedBy === "string",
      muted: viewer.muted === true,
      blocking: str(viewer.blocking, 500) || null,
      blockedBy: viewer.blockedBy === true,
    },
  };
}

export interface ThreadView {
  parents: DeckPost[];
  post: DeckPost | null;
  replies: { post: DeckPost; depth: number }[];
}
/** A post thread (app.bsky.feed.getPostThread): its parents, the post and replies, depth first. */
export function threadOf(v: unknown): ThreadView {
  const t = obj(v);
  const parents: DeckPost[] = [];
  let p = obj(t.parent);
  while (str(p.$type, 100) === "app.bsky.feed.defs#threadViewPost") {
    const post = postOf(p.post);
    if (post) parents.unshift(post);
    p = obj(p.parent);
  }
  const replies: ThreadView["replies"] = [];
  const walk = (list: unknown, depth: number) => {
    for (const r of Array.isArray(list) ? list : []) {
      const o = obj(r);
      if (str(o.$type, 100) !== "app.bsky.feed.defs#threadViewPost") continue;
      const post = postOf(o.post);
      if (!post) continue;
      replies.push({ post, depth });
      if (depth < 6 && replies.length < 200) walk(o.replies, depth + 1);
    }
  };
  walk(t.replies, 1);
  return {
    parents,
    post:
      str(t.$type, 100) === "app.bsky.feed.defs#threadViewPost"
        ? postOf(t.post)
        : null,
    replies,
  };
}

/**
 * A bsky.app address of a custom feed, list or profile as an AT URI or actor; the handle in the
 * address still needs resolving to a DID (`needs`), unless it is a DID already.
 */
export function parseBskyLink(
  link: string,
):
  | { kind: "feed" | "list"; actor: string; rkey: string }
  | { kind: "profile"; actor: string }
  | { kind: "post"; actor: string; rkey: string }
  | null {
  const s = link.trim();
  const at =
    /^at:\/\/([^/]+)\/(app\.bsky\.feed\.generator|app\.bsky\.graph\.list)\/([a-zA-Z0-9._:~-]{1,100})$/.exec(
      s,
    );
  if (at)
    return {
      kind: at[2] === "app.bsky.feed.generator" ? "feed" : "list",
      actor: at[1],
      rkey: at[3],
    };
  let u: URL;
  try {
    u = new URL(s);
  } catch {
    return HANDLE.test(s.replace(/^@/, "")) || DID.test(s)
      ? { kind: "profile", actor: s.replace(/^@/, "") }
      : null;
  }
  if (u.protocol !== "https:" || !/^(www\.)?bsky\.app$/.test(u.hostname))
    return null;
  const parts = u.pathname.split("/").filter(Boolean);
  if (parts[0] !== "profile" || !parts[1]) return null;
  const actor = decodeURIComponent(parts[1]);
  if (!HANDLE.test(actor) && !DID.test(actor)) return null;
  if (parts.length === 2) return { kind: "profile", actor };
  const rkey = parts[3] ?? "";
  if (!/^[a-zA-Z0-9._:~-]{1,100}$/.test(rkey)) return null;
  if (parts[2] === "feed") return { kind: "feed", actor, rkey };
  if (parts[2] === "lists") return { kind: "list", actor, rkey };
  if (parts[2] === "post") return { kind: "post", actor, rkey };
  return null;
}

/** @handles in a post text with their UTF-8 byte ranges (the mention facets, once resolved). */
export function findMentions(
  text: string,
): { handle: string; byteStart: number; byteEnd: number }[] {
  const out: { handle: string; byteStart: number; byteEnd: number }[] = [];
  for (const m of text.matchAll(
    /(^|[\s(])@(([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)/g,
  )) {
    const start = m.index + m[1].length;
    const handle = m[2].replace(/\.$/, "");
    out.push({
      handle: handle.toLowerCase(),
      byteStart: Buffer.byteLength(text.slice(0, start), "utf8"),
      byteEnd: Buffer.byteLength(
        text.slice(0, start + 1 + handle.length),
        "utf8",
      ),
    });
  }
  return out;
}
