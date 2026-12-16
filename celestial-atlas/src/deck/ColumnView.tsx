// One Bluesky column: its header (source, account, unread count, refresh status), new items held behind
// "Show new" while reading, a gap marker when a refresh may have skipped items, filters on the loaded
// posts, and its settings (rename, width, pause, duplicate, move, clear, remove).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { readColumn, readProfile } from './api';
import { useDeck } from './context';
import { clearedAt, readAt, setClearedAt, setReadAt } from './local';
import { COLUMN_NAMES, actorFrom, appendPage, columnTitle, filtersActive, isGone, mergeTop, passes, unreadCount, vanished } from './logic';
import { AccountTag, Avatar, PostCard } from './PostCard';
import type { ColumnDef, Filters, Item, NotificationItem } from './types';
import { isNotification } from './types';

const POLL_MS = 60_000;
const time = (d: Date) => d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

export interface ColumnControls {
  index: number; count: number;
  onChange: (c: ColumnDef) => void; onMove: (by: -1 | 1) => void; onDuplicate: () => void; onRemove: () => void;
}

const REASON_TEXT: Record<string, string> = {
  like: 'liked your post', repost: 'reposted your post', follow: 'followed you', mention: 'mentioned you',
  reply: 'replied', quote: 'quoted your post', 'starterpack-joined': 'joined from your starter pack',
};
const REASON_ICON: Record<string, string> = { like: '♥', repost: '↻', follow: '+', mention: '@', reply: '💬', quote: '❝' };

function NotificationRow({ n, account }: { n: NotificationItem; account: string }) {
  const deck = useDeck();
  const full = n.post && (n.reason === 'reply' || n.reason === 'mention' || n.reason === 'quote');
  return (
    <div className={`bd-note${n.isRead ? '' : ' bd-note-unread'}`}>
      <p className="bd-note-head">
        <span className="bd-note-icon" aria-hidden="true">{REASON_ICON[n.reason] ?? '•'}</span>
        <button type="button" className="bd-name" onClick={e => deck.openProfile(account, n.author.did, e.currentTarget)}>
          <Avatar actor={n.author} size={22} /> <strong>{n.author.displayName || n.author.handle}</strong>
        </button>{' '}
        <span>{REASON_TEXT[n.reason] ?? n.reason}</span>
      </p>
      {full && n.post && <PostCard post={n.post} account={account} compact />}
      {!full && n.post && (
        <button type="button" className="bd-note-subject" onClick={e => deck.openThread(account, n.post!.uri, e.currentTarget)}>{n.post.text || 'Your post'}</button>
      )}
    </div>
  );
}

function FilterEditor({ value, onChange, search }: { value: Filters; onChange: (f: Filters) => void; search: boolean }) {
  const list = (s: string) => s.split(',').map(x => x.trim()).filter(Boolean).slice(0, 10);
  const [include, setInclude] = useState(value.include.join(', '));
  const [exclude, setExclude] = useState(value.exclude.join(', '));
  const set = (patch: Partial<Filters>) => onChange({ ...value, ...patch });
  return (
    <fieldset className="bd-filters">
      <legend>Filters <span className="bd-chip">Loaded posts only</span></legend>
      {search && <p className="bd-muted bd-small">Bluesky search shows recent matching posts. It is not a complete archive.</p>}
      <label>Must include (all, comma-separated)<input value={include} maxLength={900} onChange={e => setInclude(e.target.value)} onBlur={() => set({ include: list(include) })} /></label>
      <label>Exclude (any, comma-separated; exclusions win)<input value={exclude} maxLength={900} onChange={e => setExclude(e.target.value)} onBlur={() => set({ exclude: list(exclude) })} /></label>
      <div className="bd-grid2">
        <label>Author<input value={value.author} maxLength={253} placeholder="handle" onChange={e => set({ author: e.target.value.trim() })} /></label>
        <label>Hashtag<input value={value.tag} maxLength={64} placeholder="#tag" onChange={e => set({ tag: e.target.value.trim() })} /></label>
        <label>Link domain<input value={value.domain} maxLength={253} placeholder="example.com" onChange={e => set({ domain: e.target.value.trim() })} /></label>
        <label>Language<input value={value.lang} maxLength={10} placeholder="en" onChange={e => set({ lang: e.target.value.trim() })} /></label>
        <label>Posted since<input type="date" value={value.since} onChange={e => set({ since: e.target.value })} /></label>
        <label>Minimum likes<input type="number" min={0} max={1000000} value={value.minLikes} onChange={e => set({ minLikes: Math.max(0, Math.min(1_000_000, Number(e.target.value) || 0)) })} /></label>
      </div>
      <label className="bd-check"><input type="checkbox" checked={value.media} onChange={e => set({ media: e.target.checked })} /> Only posts with images or video</label>
      <label className="bd-check"><input type="checkbox" checked={value.hideReplies} onChange={e => set({ hideReplies: e.target.checked })} /> Hide replies</label>
      <label className="bd-check"><input type="checkbox" checked={value.hideReposts} onChange={e => set({ hideReposts: e.target.checked })} /> Hide reposts</label>
    </fieldset>
  );
}

export function ColumnView({ def, controls, feedName }: { def: ColumnDef; controls: ColumnControls; feedName: string }) {
  const deck = useDeck();
  const account = def.account!;
  const acc = deck.account(account);
  const [items, setItems] = useState<Item[]>([]);
  const [pending, setPending] = useState<Item[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [gap, setGap] = useState<{ afterKey: string; cursor: string } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [updated, setUpdated] = useState<Date | null>(null);
  const [failed, setFailed] = useState<{ at: Date; message: string } | null>(null);
  const [read, setRead] = useState(() => readAt(def.id));
  const [cleared, setCleared] = useState(() => clearedAt(def.id));
  const [settings, setSettings] = useState(false);
  const [title, setTitle] = useState(def.title);
  const [who, setWho] = useState(def.actor);
  const [whoError, setWhoError] = useState('');
  const [whoBusy, setWhoBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef(items);
  const pendingRef = useRef(pending);
  useEffect(() => { itemsRef.current = items; pendingRef.current = pending; }, [items, pending]);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const page = await readColumn(def);
      const shown = [...pendingRef.current, ...itemsRef.current];
      if (!shown.length) {
        setItems(page.items);
        setCursor(page.cursor);
      } else {
        // Drop shown posts the fresh page no longer has (deleted on Bluesky or from another device).
        const gone = vanished(def.type, shown, page.items);
        if (gone.size) {
          setItems(xs => xs.filter(i => !gone.has(i.key)));
          setPending(xs => xs.filter(i => !gone.has(i.key)));
        }
        const { fresh, gap: maybeGap } = mergeTop(shown, page.items);
        if (fresh.length) {
          const el = listRef.current;
          const reading = !!el && (el.scrollTop > 40 || el.contains(document.activeElement));
          if (maybeGap && page.cursor) setGap({ afterKey: fresh[fresh.length - 1].key, cursor: page.cursor });
          if (reading) setPending(p => [...fresh, ...p]);
          else setItems(xs => [...fresh, ...pendingRef.current, ...xs]);
          if (!reading) setPending([]);
        }
      }
      setFailed(null);
      setUpdated(new Date());
    } catch (e) {
      setFailed({ at: new Date(), message: (e as Error).message || 'Could not refresh.' });
    } finally {
      setLoading(false);
      setLoaded(true);
    }
  }, [def]);

  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => {
    if (def.paused) return;
    const t = window.setInterval(() => { if (document.visibilityState === 'visible') void refresh(); }, POLL_MS + Math.random() * 5000);
    return () => window.clearInterval(t);
  }, [def.paused, refresh]);

  const older = async () => {
    if (!cursor || loading) return;
    setLoading(true);
    try {
      const page = await readColumn(def, cursor);
      setItems(xs => appendPage(xs, page.items));
      setCursor(page.cursor);
    } catch (e) {
      setFailed({ at: new Date(), message: (e as Error).message || 'Could not load more.' });
    } finally { setLoading(false); }
  };
  const fillGap = async () => {
    if (!gap || loading) return;
    setLoading(true);
    try {
      const page = await readColumn(def, gap.cursor);
      const known = new Set(itemsRef.current.map(i => i.key));
      const fresh: Item[] = [];
      let overlap = false;
      for (const i of page.items) { if (known.has(i.key)) { overlap = true; break; } fresh.push(i); }
      setItems(xs => {
        const at = xs.findIndex(i => i.key === gap.afterKey) + 1;
        return [...xs.slice(0, at), ...fresh, ...xs.slice(at)];
      });
      setGap(!overlap && page.cursor && fresh.length ? { afterKey: fresh[fresh.length - 1].key, cursor: page.cursor } : null);
    } catch (e) {
      setFailed({ at: new Date(), message: (e as Error).message || 'Could not load more.' });
    } finally { setLoading(false); }
  };
  const showNew = () => {
    setItems(xs => [...pending, ...xs]);
    setPending([]);
    listRef.current?.scrollTo({ top: 0 });
  };
  const newest = () => [...pending, ...items].reduce((m, i) => (i.at > m ? i.at : m), '');
  const markRead = () => { const n = newest(); setReadAt(def.id, n); setRead(n); };
  const clear = () => {
    const n = newest();
    setClearedAt(def.id, n);
    setCleared(n);
    deck.notify('Column cleared on this device.', () => { setClearedAt(def.id, ''); setCleared(''); });
  };

  const visible = useMemo(() => items.filter(i => (!cleared || i.at > cleared) && !isGone(i, deck.deleted)), [items, cleared, deck.deleted]);
  const shown = useMemo(() => visible.filter(i => passes(i, def.filters)), [visible, def.filters]);
  const saveWho = async () => {
    setWhoError('');
    if (!who.trim()) return controls.onChange({ ...def, actor: '' });
    const a = actorFrom(who);
    if (!a) return setWhoError(`“${who.trim().slice(0, 60)}” is not a Bluesky handle. A handle looks like name.bsky.social; the column's name goes in Name.`);
    if (!def.account) return;
    setWhoBusy(true);
    try {
      const p = await readProfile(def.account, a);
      setWho(p.handle || a);
      controls.onChange({ ...def, actor: p.handle || a });
    } catch {
      setWhoError(`No Bluesky account was found for “${a}”.`);
    }
    setWhoBusy(false);
  };

  const waiting = pending.filter(i => !isGone(i, deck.deleted));
  const unread = unreadCount([...waiting, ...visible], read);
  const name = columnTitle(def, feedName);
  const status = def.paused ? 'Paused' : failed ? `Couldn't refresh · ${time(failed.at)}` : loading ? 'Refreshing…' : updated ? `Updated ${time(updated)}` : '';

  return (
    <section className={`bd-column bd-w-${def.width}`} aria-label={`${name} column`}>
      <header className="bd-col-head">
        <div className="bd-col-title">
          <h2>{name}</h2>
          {unread > 0 && <span className="bd-unread" aria-label={`${unread} unread`}>{unread > 99 ? '99+' : unread}</span>}
        </div>
        <div className="bd-col-meta">
          <AccountTag account={acc} />
          <span className={`bd-status${failed ? ' bd-status-bad' : ''}`} role="status">{status}</span>
        </div>
        <div className="bd-col-tools">
          <button type="button" className="bd-icon-btn" aria-label={`Refresh ${name}`} disabled={loading} onClick={() => void refresh()}>⟳</button>
          <button type="button" className="bd-icon-btn" aria-label={`Mark ${name} read`} disabled={!unread} onClick={markRead}>✓</button>
          <button type="button" className="bd-icon-btn" aria-label={`${name} settings`} aria-expanded={settings} onClick={() => setSettings(s => !s)}>⚙</button>
        </div>
      </header>
      {settings && (
        <div className="bd-col-settings">
          <label>Name<input value={title} maxLength={60} placeholder={COLUMN_NAMES[def.type]} onChange={e => setTitle(e.target.value)}
            onBlur={() => controls.onChange({ ...def, title: title.trim() })} /></label>
          {def.type === 'profile' && (
            <div className="bd-row bd-handle-row">
              <label>Handle (empty for {acc ? `@${acc.handle}` : 'this account'})
                <input value={who} maxLength={253} placeholder={acc?.handle ?? 'name.bsky.social'} autoCapitalize="none" spellCheck={false}
                  onChange={e => { setWho(e.target.value); setWhoError(''); }} />
              </label>
              <button type="button" className="bd-btn bd-btn-small" disabled={whoBusy || who.trim() === def.actor} onClick={() => void saveWho()}>Save handle</button>
              {whoError && <p className="bd-error" role="alert">{whoError}</p>}
            </div>
          )}
          <label>Width
            <select value={def.width} onChange={e => controls.onChange({ ...def, width: e.target.value as ColumnDef['width'] })}>
              <option value="narrow">Narrow</option><option value="medium">Medium</option><option value="wide">Wide</option>
            </select>
          </label>
          <div className="bd-row">
            <button type="button" className="bd-btn bd-btn-small" onClick={() => controls.onChange({ ...def, paused: !def.paused })}>{def.paused ? 'Resume updates' : 'Pause updates'}</button>
            <button type="button" className="bd-btn bd-btn-small" disabled={controls.index === 0} onClick={() => controls.onMove(-1)}>Move left</button>
            <button type="button" className="bd-btn bd-btn-small" disabled={controls.index === controls.count - 1} onClick={() => controls.onMove(1)}>Move right</button>
            <button type="button" className="bd-btn bd-btn-small" onClick={controls.onDuplicate}>Duplicate</button>
            <button type="button" className="bd-btn bd-btn-small" onClick={clear}>Clear (this device)</button>
            <button type="button" className="bd-btn bd-btn-small bd-danger" onClick={controls.onRemove}>Remove column</button>
          </div>
          <FilterEditor value={def.filters} search={def.type === 'search'} onChange={filters => controls.onChange({ ...def, filters })} />
        </div>
      )}
      {waiting.length > 0 && <button type="button" className="bd-show-new" onClick={showNew}>Show {waiting.length} new</button>}
      <div className="bd-col-list" ref={listRef} tabIndex={0} aria-label={`${name} posts`}>
        {!loaded && <p className="bd-muted bd-pad">Loading…</p>}
        {loaded && failed && !items.length && <p className="bd-error bd-pad" role="alert">{failed.message}</p>}
        {loaded && !failed && !items.length && <p className="bd-muted bd-pad">Nothing here yet.</p>}
        {loaded && visible.length > 0 && !shown.length && (
          <p className="bd-muted bd-pad">{visible.length} loaded {visible.length === 1 ? 'post is' : 'posts are'} hidden by this column's filters.</p>
        )}
        {shown.map(i => (
          <div key={i.key}>
            {isNotification(i)
              ? <NotificationRow n={i} account={account} />
              : <PostCard post={i.post} account={account} repostBy={i.repostBy} replyTo={i.replyTo} />}
            {gap?.afterKey === i.key && (
              <button type="button" className="bd-gap" disabled={loading} onClick={() => void fillGap()}>There may be more posts here · Load more</button>
            )}
          </div>
        ))}
        {filtersActive(def.filters) && shown.length > 0 && shown.length < visible.length && (
          <p className="bd-muted bd-small bd-pad">{visible.length - shown.length} hidden by filters.</p>
        )}
        {cursor && items.length > 0 && (
          <button type="button" className="bd-btn bd-more" disabled={loading} onClick={() => void older()}>Load older</button>
        )}
      </div>
    </section>
  );
}
