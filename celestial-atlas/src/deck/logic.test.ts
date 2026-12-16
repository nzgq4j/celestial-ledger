import { describe, expect, it } from 'vitest';
import { actorFrom, appendPage, columnTitle, emptyFilters, filtersActive, firstLink, mentionAt, mergeTop, move, newColumn, passes, unreadCount } from './logic';
import type { DeckPost, FeedItem, NotificationItem } from './types';

const post = (o: Partial<DeckPost> = {}): DeckPost => ({
  uri: 'at://did:plc:a/app.bsky.feed.post/1', cid: 'c', url: '', author: { did: 'did:plc:a', handle: 'alice.test', displayName: 'Alice', avatar: null },
  text: 'The Moon in Pisces', segments: [{ text: 'The Moon ' }, { text: '#Pisces', tag: 'Pisces' }, { text: ' https://x.example.com/a', link: 'https://x.example.com/a' }],
  createdAt: '2026-12-16T10:00:00Z', langs: ['en'], counts: { replies: 0, reposts: 0, likes: 5, quotes: 0 }, viewer: { like: null, repost: null },
  embed: null, warn: [], replyRefs: { root: { uri: '', cid: '' }, parent: { uri: '', cid: '' } }, isReply: false, ...o,
});
const item = (key: string, at = '2026-12-16T10:00:00Z', o: Partial<FeedItem> = {}): FeedItem => ({ key, post: post(), at, ...o });

describe('BlueDeck filters', () => {
  const f = (o: object) => ({ ...emptyFilters(), ...o });
  it('requires all phrases, excludes any, and lets exclusions win', () => {
    expect(passes(item('a'), f({ include: ['moon', 'pisces'] }))).toBe(true);
    expect(passes(item('a'), f({ include: ['moon', 'mars'] }))).toBe(false);
    expect(passes(item('a'), f({ include: ['moon'], exclude: ['pisces'] }))).toBe(false);
  });
  it('filters by author, tag, domain, language, date, media, replies, reposts and likes', () => {
    expect(passes(item('a'), f({ author: '@Alice.test' }))).toBe(true);
    expect(passes(item('a'), f({ author: 'bob.test' }))).toBe(false);
    expect(passes(item('a'), f({ tag: '#pisces' }))).toBe(true);
    expect(passes(item('a'), f({ domain: 'example.com' }))).toBe(true);
    expect(passes(item('a'), f({ domain: 'ample.com' }))).toBe(false);
    expect(passes(item('a'), f({ lang: 'es' }))).toBe(false);
    expect(passes(item('a'), f({ since: '2026-12-17' }))).toBe(false);
    expect(passes(item('a'), f({ media: true }))).toBe(false);
    expect(passes({ ...item('a'), post: post({ isReply: true }) }, f({ hideReplies: true }))).toBe(false);
    expect(passes(item('a', undefined, { repostBy: post().author }), f({ hideReposts: true }))).toBe(false);
    expect(passes(item('a'), f({ minLikes: 6 }))).toBe(false);
    expect(filtersActive(emptyFilters())).toBe(false);
    expect(filtersActive(f({ minLikes: 1 }))).toBe(true);
  });
  it('filters notifications by who acted', () => {
    const n: NotificationItem = { key: 'n', reason: 'follow', author: { did: 'did:plc:b', handle: 'bob.test', displayName: '', avatar: null }, at: '', isRead: false, post: null, subjectUri: null };
    expect(passes(n, f({ author: 'bob.test' }))).toBe(true);
    expect(passes(n, f({ author: 'alice.test' }))).toBe(false);
  });
});

describe('BlueDeck refreshing', () => {
  it('finds the new items above those shown, and a possible gap', () => {
    const shown = [item('c'), item('d')];
    expect(mergeTop(shown, [item('a'), item('b'), item('c')])).toEqual({ fresh: [item('a'), item('b')], gap: false });
    expect(mergeTop([], [item('a')])).toEqual({ fresh: [item('a')], gap: false });
    const full = Array.from({ length: 30 }, (_, i) => item(`n${i}`));
    expect(mergeTop(shown, full).gap).toBe(true);
    expect(mergeTop(shown, full.slice(0, 5)).gap).toBe(false);
    expect(appendPage(shown, [item('d'), item('e')]).map(i => i.key)).toEqual(['c', 'd', 'e']);
  });
  it('counts items newer than the reading position', () => {
    const xs = [item('a', '2026-12-16T12:00:00Z'), item('b', '2026-12-16T11:00:00Z')];
    expect(unreadCount(xs, '')).toBe(2);
    expect(unreadCount(xs, '2026-12-16T11:00:00Z')).toBe(1);
  });
});

describe('BlueDeck helpers', () => {
  it('names columns and moves them by one place', () => {
    expect(columnTitle(newColumn('search', 'a', { query: 'tarot' }))).toBe('Search: tarot');
    expect(columnTitle(newColumn('following', 'a', { title: 'Home' }))).toBe('Home');
    expect(newColumn('outbox', 'a').account).toBeNull();
    expect(move([1, 2, 3], 0, 1)).toEqual([2, 1, 3]);
    expect(move([1, 2, 3], 0, -1)).toEqual([1, 2, 3]);
  });
  it('finds the first link and the mention being typed', () => {
    expect(firstLink('see https://celestialatlas.app/m/today.')).toBe('https://celestialatlas.app/m/today');
    expect(firstLink('no link')).toBeNull();
    expect(mentionAt('hi @ali', 7)).toEqual({ start: 3, query: 'ali' });
    expect(mentionAt('mail@ali', 8)).toBeNull();
  });
});

describe('BlueDeck profile handles', () => {
  it('accepts handles, DIDs and profile addresses, and refuses names', () => {
    expect(actorFrom('@CelestialAtlas.app')).toBe('celestialatlas.app');
    expect(actorFrom(' sisma.io ')).toBe('sisma.io');
    expect(actorFrom('https://bsky.app/profile/polarlights.io/post/3abc')).toBe('polarlights.io');
    expect(actorFrom('did:plc:abc123')).toBe('did:plc:abc123');
    expect(actorFrom('C-A Profile')).toBeNull();
    expect(actorFrom('celestial')).toBeNull();
    expect(actorFrom('')).toBeNull();
  });
});
