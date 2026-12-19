// BlueDeck's pure helpers: new columns, filters, merging refreshed pages, unread counts and text limits.
import type { ColumnDef, ColumnType, Filters, Item, OutboxPost } from './types';
import { isNotification } from './types';

export const PAGE = 30;
export const MAX_GRAPHEMES = 300;
export const MAX_COLUMNS = 30;

export const COLUMN_NAMES: Record<ColumnType, string> = {
  following: 'Following', notifications: 'Notifications', mentions: 'Mentions', search: 'Search', feed: 'Custom feed',
  list: 'List', profile: 'Profile', likes: 'Likes', outbox: 'Outbox',
};

export const emptyFilters = (): Filters => ({
  include: [], exclude: [], author: '', tag: '', domain: '', lang: '', since: '', media: false, hideReplies: false, hideReposts: false, minLikes: 0,
});

export function newColumn(type: ColumnType, account: string | null, extra: Partial<ColumnDef> = {}, id = randomId()): ColumnDef {
  return {
    id, type, account: type === 'outbox' ? (extra.account ?? null) : account, title: '', query: '', feed: '', actor: '', reasons: [],
    width: 'medium', paused: false, filters: emptyFilters(), ...extra,
  };
}

export function randomId(): string {
  const a = new Uint8Array(6);
  crypto.getRandomValues(a);
  return 'c' + [...a].map(b => b.toString(16).padStart(2, '0')).join('');
}

/** A column's heading: its own title, or its type and source. */
export function columnTitle(c: ColumnDef, feedName = ''): string {
  if (c.title) return c.title;
  if (c.type === 'search') return `Search: ${c.query}`;
  if (c.type === 'profile' && c.actor) return `@${c.actor.replace(/^@/, '')}`;
  if ((c.type === 'feed' || c.type === 'list') && feedName) return feedName;
  return COLUMN_NAMES[c.type];
}

const HANDLE = /^([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;
const DID = /^did:(plc|web):[a-zA-Z0-9._:%-]{1,200}$/;

/**
 * A Bluesky handle or DID from what was typed: "@name.bsky.social", "name.bsky.social", a DID or a
 * bsky.app profile address. Null when it is none of those (for example a column name typed into the
 * handle field).
 */
export function actorFrom(input: string): string | null {
  let s = input.trim().replace(/^@/, '');
  const link = /^https:\/\/(www\.)?bsky\.app\/profile\/([^/?#]+)/i.exec(s);
  if (link) s = decodeURIComponent(link[2]).replace(/^@/, '');
  if (DID.test(s)) return s;
  return HANDLE.test(s) && s.length <= 253 ? s.toLowerCase() : null;
}

export const filtersActive =(f: Filters): boolean =>
  f.include.length > 0 || f.exclude.length > 0 || !!f.author || !!f.tag || !!f.domain || !!f.lang || !!f.since ||
  f.media || f.hideReplies || f.hideReposts || f.minLikes > 0;

const host = (u: string) => { try { return new URL(u).hostname.toLowerCase(); } catch { return ''; } };

/** Whether an item passes a column's filters (applied to the posts already loaded). Exclusions win. */
export function passes(item: Item, f: Filters): boolean {
  const post = item.post;
  const author = isNotification(item) ? item.author : post?.author;
  const words = [post?.text ?? '', post?.embed?.external?.title ?? '', post?.embed?.external?.description ?? '',
    post?.embed?.record && 'text' in post.embed.record ? post.embed.record.text : ''].join('\n').toLowerCase();
  if (f.exclude.some(p => words.includes(p.toLowerCase()))) return false;
  if (!f.include.every(p => words.includes(p.toLowerCase()))) return false;
  if (f.author) {
    const a = f.author.replace(/^@/, '').toLowerCase();
    if (!author || (author.handle.toLowerCase() !== a && author.did !== f.author)) return false;
  }
  if (f.tag) {
    const t = f.tag.replace(/^#/, '').toLowerCase();
    const tags = (post?.segments ?? []).filter(s => s.tag).map(s => s.tag!.toLowerCase());
    if (!tags.includes(t)) return false;
  }
  if (f.domain) {
    const d = f.domain.toLowerCase().replace(/^www\./, '');
    const links = [...(post?.segments ?? []).filter(s => s.link).map(s => s.link!), post?.embed?.external?.uri ?? ''];
    if (!links.some(l => { const h = host(l); return h === d || h.endsWith('.' + d); })) return false;
  }
  if (f.lang && !(post?.langs ?? []).some(l => l.toLowerCase().startsWith(f.lang.toLowerCase()))) return false;
  if (f.since && (post?.createdAt ?? item.at) < f.since) return false;
  if (f.media && !(post?.embed?.images?.length || post?.embed?.video)) return false;
  if (f.hideReplies && post?.isReply) return false;
  if (f.hideReposts && !isNotification(item) && item.repostBy) return false;
  if (f.minLikes > 0 && (post?.counts.likes ?? 0) < f.minLikes) return false;
  return true;
}

/**
 * A refreshed first page against the items already shown: the new items above the first one already
 * shown, and whether there may be more new items between them (no overlap in a full page).
 */
export function mergeTop(existing: Item[], fetched: Item[]): { fresh: Item[]; gap: boolean } {
  if (!existing.length) return { fresh: fetched, gap: false };
  const known = new Set(existing.map(i => i.key));
  const fresh: Item[] = [];
  for (const i of fetched) {
    if (known.has(i.key)) return { fresh, gap: false };
    fresh.push(i);
  }
  return { fresh, gap: fetched.length >= PAGE };
}

/**
 * Keys of shown items that a fresh first page no longer has (deleted, or hidden by moderation), within
 * the time that page covers. Only when the page overlaps what is shown, and only for columns in time
 * order: a custom feed orders its own posts, so a missing post there may only have moved.
 */
export function vanished(type: ColumnType, shown: Item[], fetched: Item[]): Set<string> {
  const gone = new Set<string>();
  if (type === 'feed' || type === 'outbox' || !fetched.length) return gone;
  const keys = new Set(fetched.map(i => i.key));
  if (!shown.some(i => keys.has(i.key))) return gone;
  // A page shorter than a full one is the whole column; otherwise only its time span counts.
  const oldest = fetched.length < PAGE ? '' : fetched.reduce((m, i) => (i.at < m ? i.at : m), fetched[0].at);
  for (const i of shown) if (!keys.has(i.key) && i.at >= oldest) gone.add(i.key);
  return gone;
}

/** Whether an item shows a post deleted from this deck (its own post, or the post a notification is about). */
export const isGone = (i: Item, deleted: ReadonlySet<string>): boolean =>
  deleted.size > 0 && ((!!i.post && deleted.has(i.post.uri)) || (isNotification(i) && !!i.subjectUri && deleted.has(i.subjectUri)));

/** Appends an older page, without items already shown. */
export function appendPage(existing: Item[], page: Item[]): Item[] {
  const known = new Set(existing.map(i => i.key));
  return [...existing, ...page.filter(i => !known.has(i.key))];
}

/** Items newer than the reading position (an ISO time; '' = everything is new). */
export const unreadCount = (items: Item[], readAt: string): number => items.filter(i => i.at > readAt).length;

const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });
export const graphemes = (s: string): number => [...segmenter.segment(s)].length;

/** The first web address in a text (for a link card). */
export function firstLink(text: string): string | null {
  const m = /https?:\/\/[^\s]+/.exec(text);
  if (!m) return null;
  const u = m[0].replace(/[.,;:!?'")\]]+$/, '');
  try { return new URL(u).href; } catch { return null; }
}

/** The @handle being typed just before the caret, for suggestions. */
export function mentionAt(text: string, caret: number): { start: number; query: string } | null {
  const m = /(^|[\s(])@([a-zA-Z0-9.-]{1,60})$/.exec(text.slice(0, caret));
  return m ? { start: caret - m[2].length - 1, query: m[2] } : null;
}

/** "3m", "5h", "2d" or a date. */
export function ago(iso: string, now = Date.now()): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return '';
  const s = Math.max(0, Math.round((now - t) / 1000));
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)}d`;
  return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

/** Moves an item in a list by one place (keyboard reordering). */
export function move<T>(xs: T[], from: number, by: -1 | 1): T[] {
  const to = from + by;
  if (from < 0 || from >= xs.length || to < 0 || to >= xs.length) return xs;
  const out = [...xs];
  [out[from], out[to]] = [out[to], out[from]];
  return out;
}

/** Errors the Outbox shows for a post that needs attention. */
export function outboxError(code: string | null): string {
  switch (code) {
    case 'sending_unfinished': return 'Sending did not finish. Check the account on Bluesky before sending it again.';
    case 'late': return 'It was more than three hours late (sending was paused or the account needed signing in), so it was not sent.';
    case 'not_connected': case 'ExpiredToken': case 'InvalidToken': return 'The account needs to be signed in again.';
    case 'image_missing': return 'An image is missing. Edit the post and add it again.';
    case 'too_long': return 'The text is over 300 characters.';
    case 'RateLimitExceeded': return 'Bluesky was limiting requests.';
    case null: case '': return 'Bluesky did not accept the post.';
    default: return `Bluesky did not accept the post (${code}).`;
  }
}

/** When a scheduled post goes out: in its own time zone, and in UTC. */
export function scheduleText(p: OutboxPost): string {
  if (!p.scheduled_at) return '';
  const at = new Date(p.scheduled_at);
  const zone = p.time_zone ?? 'UTC';
  let there = '';
  try { there = at.toLocaleString(undefined, { timeZone: zone, dateStyle: 'medium', timeStyle: 'short' }); } catch { there = at.toISOString(); }
  return `${there} (${zone}) · ${at.toISOString().slice(11, 16)} UTC`;
}

/**
 * A link target from Bluesky content, or undefined when it is not a web address. Post content is
 * written by anyone, and React 18 does not block "javascript:" links, so every outside link in a
 * post goes through this.
 */
export function webHref(u: string | null | undefined): string | undefined {
  if (!u || !/^https?:\/\//i.test(u)) return undefined;
  try { const p = new URL(u); return p.protocol === 'https:' || p.protocol === 'http:' ? p.href : undefined; } catch { return undefined; }
}
