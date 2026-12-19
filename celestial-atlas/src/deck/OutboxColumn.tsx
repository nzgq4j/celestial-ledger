// The Outbox column: drafts, scheduled posts, posts being sent, receipts and posts that need attention,
// for one account or all. A post that needs attention is never sent again on its own.
import { useCallback, useEffect, useState } from 'react';
import { outbox, removePost, resend, sendNow, unschedule } from './api';
import type { ColumnControls } from './ColumnView';
import { useDeck } from './context';
import { columnTitle, outboxError, scheduleText, webHref } from './logic';
import { AccountTag } from './PostCard';
import type { ColumnDef, OutboxPost, OutboxStatus } from './types';

const GROUPS: { status: OutboxStatus; label: string }[] = [
  { status: 'needs_attention', label: 'Needs attention' },
  { status: 'sending', label: 'Sending' },
  { status: 'scheduled', label: 'Scheduled' },
  { status: 'draft', label: 'Drafts' },
  { status: 'published', label: 'Published' },
];

export function OutboxColumn({ def, controls }: { def: ColumnDef; controls: ColumnControls }) {
  const deck = useDeck();
  const [posts, setPosts] = useState<OutboxPost[] | null>(null);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [settings, setSettings] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await outbox(def.account);
      setPosts(r.posts);
      setUrls(r.imageUrls);
      setError('');
    } catch (e) { setError((e as Error).message || 'Could not load the Outbox.'); }
  }, [def.account]);
  useEffect(() => { void load(); }, [load, deck.outboxVersion]);
  useEffect(() => {
    if (def.paused) return;
    const t = window.setInterval(() => { if (document.visibilityState === 'visible') void load(); }, 60_000);
    return () => window.clearInterval(t);
  }, [def.paused, load]);

  const run = async (id: string, f: () => Promise<unknown>, done?: string) => {
    setBusy(id);
    try { await f(); if (done) deck.notify(done); } catch (e) { deck.notify((e as Error).message || 'That did not work.'); }
    setBusy('');
    deck.bumpOutbox();
  };
  const name = columnTitle(def) + (def.account ? '' : ' · all accounts');

  return (
    <section className={`bd-column bd-w-${def.width}`} aria-label={`${name} column`}>
      <header className="bd-col-head">
        <div className="bd-col-title"><h2>{name}</h2></div>
        <div className="bd-col-meta">{def.account ? <AccountTag account={deck.account(def.account)} /> : <span className="bd-as">Every account</span>}</div>
        <div className="bd-col-tools">
          <button type="button" className="bd-icon-btn" aria-label="Refresh Outbox" onClick={() => void load()}>⟳</button>
          <button type="button" className="bd-icon-btn" aria-label="Outbox settings" aria-expanded={settings} onClick={() => setSettings(s => !s)}>⚙</button>
        </div>
      </header>
      {settings && (
        <div className="bd-col-settings">
          <label>Account
            <select value={def.account ?? ''} onChange={e => controls.onChange({ ...def, account: e.target.value || null })}>
              <option value="">All accounts</option>
              {deck.accounts.map(a => <option key={a.id} value={a.id}>@{a.handle}</option>)}
            </select>
          </label>
          <label>Width
            <select value={def.width} onChange={e => controls.onChange({ ...def, width: e.target.value as ColumnDef['width'] })}>
              <option value="narrow">Narrow</option><option value="medium">Medium</option><option value="wide">Wide</option>
            </select>
          </label>
          <div className="bd-row">
            <button type="button" className="bd-btn bd-btn-small" disabled={controls.index === 0} onClick={() => controls.onMove(-1)}>Move left</button>
            <button type="button" className="bd-btn bd-btn-small" disabled={controls.index === controls.count - 1} onClick={() => controls.onMove(1)}>Move right</button>
            <button type="button" className="bd-btn bd-btn-small" onClick={controls.onDuplicate}>Duplicate</button>
            <button type="button" className="bd-btn bd-btn-small bd-danger" onClick={controls.onRemove}>Remove column</button>
          </div>
        </div>
      )}
      <div className="bd-col-list" tabIndex={0} aria-label="Outbox posts">
        {error && <p className="bd-error bd-pad" role="alert">{error}</p>}
        {!posts && !error && <p className="bd-muted bd-pad">Loading…</p>}
        {posts && !posts.length && <p className="bd-muted bd-pad">No drafts, scheduled posts or receipts yet. Use Compose to write one.</p>}
        {posts && GROUPS.map(g => {
          const list = posts.filter(p => p.status === g.status);
          if (g.status === 'scheduled') list.sort((a, b) => (a.scheduled_at ?? '').localeCompare(b.scheduled_at ?? ''));
          if (!list.length) return null;
          return (
            <div key={g.status} className="bd-group">
              <h3 className={`bd-group-head bd-st-${g.status}`}>{g.label} <span>{list.length}</span></h3>
              {list.map(p => (
                <article key={p.id} className="bd-out" aria-label={`${g.label} post`}>
                  <AccountTag account={deck.account(p.account_id)} />
                  {p.reply && <p className="bd-context">↳ Reply</p>}
                  {p.quote && <p className="bd-context">❝ Quote post</p>}
                  <p className="bd-text">{p.text || <span className="bd-muted">(images only)</span>}</p>
                  {p.images.length > 0 && (
                    <div className="bd-out-images">
                      {p.images.map(im => urls[im.path]
                        ? <img key={im.path} src={urls[im.path]} alt={im.alt} />
                        : <span key={im.path} className="bd-chip">image</span>)}
                    </div>
                  )}
                  {p.status === 'scheduled' && <p className="bd-small">⏱ {scheduleText(p)}</p>}
                  {p.status === 'published' && p.published_at && <p className="bd-small">Published {new Date(p.published_at).toLocaleString()}</p>}
                  {p.status === 'needs_attention' && <p className="bd-error bd-small">{outboxError(p.error)}</p>}
                  <div className="bd-row">
                    {(p.status === 'draft' || p.status === 'scheduled' || p.status === 'needs_attention') && (
                      <button type="button" className="bd-btn bd-btn-small" disabled={!!busy} onClick={() => deck.compose({ edit: p })}>Edit</button>
                    )}
                    {(p.status === 'draft' || p.status === 'scheduled') && (
                      <button type="button" className="bd-btn bd-btn-small" disabled={!!busy || deck.writesPaused}
                        onClick={() => window.confirm('Post this to Bluesky now?') && void run(p.id, () => sendNow(p.id), 'Posted.')}>Send now</button>
                    )}
                    {(p.status === 'scheduled' || p.status === 'needs_attention') && (
                      <button type="button" className="bd-btn bd-btn-small" disabled={!!busy} onClick={() => void run(p.id, () => unschedule(p.id), 'Moved to drafts.')}>Move to drafts</button>
                    )}
                    {p.status === 'needs_attention' && (
                      <>
                        <a className="bd-btn bd-btn-small" href={`https://bsky.app/profile/${deck.account(p.account_id)?.handle ?? ''}`} target="_blank" rel="noopener noreferrer">Check the account</a>
                        <button type="button" className="bd-btn bd-btn-small" disabled={!!busy || deck.writesPaused}
                          onClick={() => window.confirm('Send this again only if you checked on Bluesky that it was not published. Send it now?') && void run(p.id, () => resend(p.id), 'Posted.')}>Send again…</button>
                      </>
                    )}
                    {p.status === 'published' && p.post_url && (
                      <a className="bd-btn bd-btn-small" href={webHref(p.post_url)} target="_blank" rel="noopener noreferrer">View on Bluesky</a>
                    )}
                    {(p.status === 'draft' || p.status === 'needs_attention' || p.status === 'published') && (
                      <button type="button" className="bd-btn bd-btn-small bd-danger" disabled={!!busy}
                        onClick={() => window.confirm(p.status === 'published' ? 'Remove this receipt from the Outbox? The post stays on Bluesky.' : 'Delete this post from the Outbox?') && void run(p.id, () => removePost(p.id), 'Removed.')}>
                        {p.status === 'published' ? 'Remove receipt' : 'Delete'}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
