// One post in a column, thread or notification: author, text with links, mentions and hashtags, images,
// link card, quoted post, warnings, and the actions, made as the account shown beside them.
import { useState } from 'react';
import { useDeck } from './context';
import { ago, newColumn, webHref } from './logic';
import type { Account, Actor, DeckPost, Segment } from './types';

export function Avatar({ actor, size = 36 }: { actor: { avatar: string | null; handle: string }; size?: number }) {
  return actor.avatar
    ? <img className="bd-avatar" src={actor.avatar} alt="" width={size} height={size} loading="lazy" referrerPolicy="no-referrer" />
    : <span className="bd-avatar bd-avatar-blank" style={{ width: size, height: size }} aria-hidden="true">{actor.handle.slice(0, 1).toUpperCase()}</span>;
}

export function AccountTag({ account }: { account: Account | undefined }) {
  if (!account) return <span className="bd-as">no account</span>;
  return (
    <span className="bd-as" title={`Acting as @${account.handle}`}>
      <Avatar actor={account} size={18} /> <span>@{account.handle}</span>
    </span>
  );
}

function Text({ segments, account }: { segments: Segment[]; account: string }) {
  const deck = useDeck();
  return (
    <p className="bd-text">
      {segments.map((s, i) =>
        webHref(s.link) ? <a key={i} href={webHref(s.link)} target="_blank" rel="noopener noreferrer">{s.text}</a>
        : s.mention ? <button key={i} type="button" className="bd-inline" onClick={e => deck.openProfile(account, s.mention!, e.currentTarget)}>{s.text}</button>
        : s.tag ? <button key={i} type="button" className="bd-inline" title={`Add a search column for #${s.tag}`}
            onClick={() => deck.addColumn(newColumn('search', account, { query: `#${s.tag}` }))}>{s.text}</button>
        : <span key={i}>{s.text}</span>)}
    </p>
  );
}

function Name({ actor, account }: { actor: Actor; account: string }) {
  const deck = useDeck();
  return (
    <button type="button" className="bd-name" onClick={e => deck.openProfile(account, actor.did, e.currentTarget)}>
      <strong>{actor.displayName || actor.handle}</strong> <span className="bd-handle">@{actor.handle}</span>
    </button>
  );
}

export function PostCard({ post, account, repostBy, replyTo, compact = false }: {
  post: DeckPost; account: string; repostBy?: Actor; replyTo?: Actor; compact?: boolean;
}) {
  const deck = useDeck();
  const acc = deck.account(account);
  const [viewer, setViewer] = useState(post.viewer);
  const [counts, setCounts] = useState(post.counts);
  const [shown, setShown] = useState(post.warn.length === 0);
  const [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState(false);
  const own = acc?.did === post.author.did;
  const ref = { uri: post.uri, cid: post.cid };

  const toggle = async (kind: 'like' | 'repost') => {
    if (busy) return;
    setBusy(true);
    const current = kind === 'like' ? viewer.like : viewer.repost;
    const key = kind === 'like' ? 'likes' : 'reposts';
    const r = current
      ? await deck.run(account, kind === 'like' ? 'unlike' : 'unrepost', { record: current })
      : await deck.run(account, kind, ref);
    if (r !== undefined) {
      setViewer(v => ({ ...v, [kind]: r }));
      setCounts(c => ({ ...c, [key]: Math.max(0, c[key] + (current ? -1 : 1)) }));
    }
    setBusy(false);
  };
  const remove = async () => {
    setMenu(false);
    if (!window.confirm('Delete this post from Bluesky? This cannot be undone.')) return;
    if ((await deck.run(account, 'delete', ref)) !== undefined) deck.notify('Post deleted.');
  };
  const author = async (kind: 'mute' | 'block' | 'report') => {
    setMenu(false);
    if (kind === 'block' && !window.confirm(`Block @${post.author.handle} as @${acc?.handle}?`)) return;
    if (kind === 'report') {
      const details = window.prompt('Report this post to Bluesky moderation. Add details (optional):', '');
      if (details === null) return;
      if ((await deck.run(account, 'report', { ...ref, reason: 'other', details: details || undefined })) !== undefined) deck.notify('Report sent.');
      return;
    }
    if ((await deck.run(account, kind, { did: post.author.did })) !== undefined)
      deck.notify(kind === 'mute' ? `Muted @${post.author.handle}.` : `Blocked @${post.author.handle}.`);
  };
  const e = post.embed;

  return (
    <article className={`bd-post${compact ? ' bd-post-compact' : ''}`} aria-label={`Post by ${post.author.displayName || post.author.handle}`}>
      {repostBy && <p className="bd-context">↻ Reposted by {repostBy.displayName || repostBy.handle}</p>}
      {replyTo && !repostBy && <p className="bd-context">↳ Replying to @{replyTo.handle}</p>}
      <div className="bd-post-row">
        <Avatar actor={post.author} />
        <div className="bd-post-body">
          <header className="bd-post-head">
            <Name actor={post.author} account={account} />
            <a className="bd-time" href={webHref(post.url)} target="_blank" rel="noopener noreferrer" title={new Date(post.createdAt).toLocaleString()}>{ago(post.createdAt)}</a>
          </header>
          {!shown ? (
            <div className="bd-warn">
              <span>Content warning: {post.warn.join(', ')}</span>
              <button type="button" className="bd-btn bd-btn-small" onClick={() => setShown(true)}>Show</button>
            </div>
          ) : (
            <>
              {post.text && <Text segments={post.segments} account={account} />}
              {e?.images && e.images.length > 0 && (
                <div className={`bd-images bd-images-${Math.min(e.images.length, 4)}`}>
                  {e.images.map((im, i) => (
                    <a key={i} href={webHref(im.full)} target="_blank" rel="noopener noreferrer" title={im.alt || 'Image without description'}>
                      <img src={im.thumb} alt={im.alt} loading="lazy" referrerPolicy="no-referrer" />
                      {im.alt && <span className="bd-alt-badge" aria-hidden="true">ALT</span>}
                    </a>
                  ))}
                </div>
              )}
              {e?.video && (
                <a className="bd-video" href={webHref(post.url)} target="_blank" rel="noopener noreferrer">
                  {e.video.thumb && <img src={e.video.thumb} alt={e.video.alt} loading="lazy" referrerPolicy="no-referrer" />}
                  <span>▶ Play on Bluesky</span>
                </a>
              )}
              {e?.external && webHref(e.external.uri) && (
                <a className="bd-card" href={webHref(e.external.uri)} target="_blank" rel="noopener noreferrer">
                  {e.external.thumb && <img src={e.external.thumb} alt="" loading="lazy" referrerPolicy="no-referrer" />}
                  <span><strong>{e.external.title || e.external.uri}</strong><small>{e.external.description}</small></span>
                </a>
              )}
              {e?.record && ('unavailable' in e.record
                ? <p className="bd-quote bd-muted">Quoted post unavailable</p>
                : (
                  <button type="button" className="bd-quote" onClick={ev => deck.openThread(account, (e.record as { uri: string }).uri, ev.currentTarget)}>
                    <span className="bd-quote-head"><Avatar actor={e.record.author} size={18} /> <strong>{e.record.author.displayName || e.record.author.handle}</strong> <span className="bd-handle">@{e.record.author.handle}</span></span>
                    <span className="bd-quote-text">{e.record.text}</span>
                  </button>
                ))}
            </>
          )}
          <footer className="bd-actions">
            <button type="button" className="bd-act" disabled={deck.writesPaused}
              onClick={() => deck.compose({ account, reply: post })}><span aria-hidden="true">💬</span><span className="bd-sr">Reply</span> {counts.replies || ''}</button>
            <button type="button" className={`bd-act${viewer.repost ? ' bd-on' : ''}`} aria-pressed={!!viewer.repost} disabled={busy || deck.writesPaused}
              onClick={() => toggle('repost')}><span aria-hidden="true">↻</span><span className="bd-sr">Repost</span> {counts.reposts || ''}</button>
            <button type="button" className="bd-act" disabled={deck.writesPaused}
              onClick={() => deck.compose({ account, quote: post })}><span aria-hidden="true">❝</span><span className="bd-sr">Quote</span></button>
            <button type="button" className={`bd-act${viewer.like ? ' bd-on' : ''}`} aria-pressed={!!viewer.like} disabled={busy || deck.writesPaused}
              onClick={() => toggle('like')}><span aria-hidden="true">♥</span><span className="bd-sr">Like</span> {counts.likes || ''}</button>
            <button type="button" className="bd-act" onClick={ev => deck.openThread(account, post.uri, ev.currentTarget)}><span aria-hidden="true">⋯</span> Thread</button>
            <span className="bd-menu-wrap">
              <button type="button" className="bd-act" aria-haspopup="menu" aria-expanded={menu} aria-label="More actions" onClick={() => setMenu(m => !m)}>•••</button>
              {menu && (
                <span className="bd-menu" role="menu" onKeyDown={ev => { if (ev.key === 'Escape') { ev.stopPropagation(); setMenu(false); } }}>
                  <a role="menuitem" href={webHref(post.url)} target="_blank" rel="noopener noreferrer" onClick={() => setMenu(false)}>Open on Bluesky</a>
                  <button role="menuitem" type="button" onClick={() => { void navigator.clipboard?.writeText(post.url); setMenu(false); deck.notify('Link copied.'); }}>Copy link</button>
                  {own
                    ? <button role="menuitem" type="button" className="bd-danger" disabled={deck.writesPaused} onClick={remove}>Delete post…</button>
                    : <>
                        <button role="menuitem" type="button" disabled={deck.writesPaused} onClick={() => author('mute')}>Mute @{post.author.handle}</button>
                        <button role="menuitem" type="button" className="bd-danger" disabled={deck.writesPaused} onClick={() => author('block')}>Block @{post.author.handle}…</button>
                        <button role="menuitem" type="button" disabled={deck.writesPaused} onClick={() => author('report')}>Report post…</button>
                      </>}
                </span>
              )}
            </span>
            <AccountTag account={acc} />
          </footer>
        </div>
      </div>
    </article>
  );
}
