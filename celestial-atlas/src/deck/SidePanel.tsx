// The side panel: a thread or a profile, as a column's account. Escape closes it and returns focus to
// the post or name it was opened from.
import { useCallback, useEffect, useRef, useState } from 'react';
import { readColumn, readProfile, readThread } from './api';
import { useDeck } from './context';
import { newColumn } from './logic';
import { AccountTag, Avatar, PostCard } from './PostCard';
import type { FeedItem, ProfileView, ThreadView } from './types';

export type PanelState = { kind: 'thread'; account: string; uri: string } | { kind: 'profile'; account: string; actor: string };

export function SidePanel({ state, onClose }: { state: PanelState; onClose: () => void }) {
  const deck = useDeck();
  const ref = useRef<HTMLElement>(null);
  const [thread, setThread] = useState<ThreadView | null>(null);
  const [profile, setProfile] = useState<ProfileView | null>(null);
  const [posts, setPosts] = useState<FeedItem[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError('');
    setThread(null);
    setProfile(null);
    setPosts([]);
    try {
      if (state.kind === 'thread') setThread(await readThread(state.account, state.uri));
      else {
        const p = await readProfile(state.account, state.actor);
        setProfile(p);
        const page = await readColumn(newColumn('profile', state.account, { actor: p.did }, 'panel'));
        setPosts(page.items as FeedItem[]);
      }
    } catch (e) {
      setError((e as Error).message || 'Could not load.');
    }
  }, [state]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { ref.current?.focus(); }, [state]);

  const relation = async (kind: 'follow' | 'unfollow' | 'mute' | 'unmute' | 'block' | 'unblock') => {
    if (!profile || busy) return;
    if (kind === 'block' && !window.confirm(`Block @${profile.handle}?`)) return;
    setBusy(true);
    const record = kind === 'unfollow' ? profile.viewer.following : kind === 'unblock' ? profile.viewer.blocking : undefined;
    const r = await deck.run(state.account, kind, { did: profile.did, ...(record ? { record } : {}) });
    if (r !== undefined)
      setProfile(p => p && ({
        ...p,
        viewer: {
          ...p.viewer,
          ...(kind === 'follow' ? { following: r } : kind === 'unfollow' ? { following: null } : {}),
          ...(kind === 'block' ? { blocking: r } : kind === 'unblock' ? { blocking: null } : {}),
          ...(kind === 'mute' ? { muted: true } : kind === 'unmute' ? { muted: false } : {}),
        },
        followers: p.followers + (kind === 'follow' ? 1 : kind === 'unfollow' ? -1 : 0),
      }));
    setBusy(false);
  };

  return (
    <aside className="bd-panel" ref={ref} tabIndex={-1} aria-label={state.kind === 'thread' ? 'Thread' : 'Profile'}
      onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }}>
      <header className="bd-panel-head">
        <h2>{state.kind === 'thread' ? 'Thread' : 'Profile'}</h2>
        <AccountTag account={deck.account(state.account)} />
        <button type="button" className="bd-icon-btn" aria-label="Close panel (Escape)" onClick={onClose}>✕</button>
      </header>
      <div className="bd-panel-body">
        {error && <p className="bd-error" role="alert">{error} <button type="button" className="bd-btn bd-btn-small" onClick={() => void load()}>Try again</button></p>}
        {!error && !thread && !profile && <p className="bd-muted">Loading…</p>}
        {thread && (
          <>
            {thread.parents.filter(p => !deck.deleted.has(p.uri)).map(p => <PostCard key={p.uri} post={p} account={state.account} compact />)}
            {thread.post && deck.deleted.has(thread.post.uri) ? <p className="bd-muted">This post was deleted.</p>
              : thread.post ? <div className="bd-focus-post"><PostCard post={thread.post} account={state.account} /></div>
              : <p className="bd-muted">This post is unavailable.</p>}
            {thread.replies.filter(r => !deck.deleted.has(r.post.uri)).map(r => (
              <div key={r.post.uri} style={{ marginLeft: Math.min(r.depth - 1, 5) * 14 }}><PostCard post={r.post} account={state.account} compact /></div>
            ))}
          </>
        )}
        {profile && (
          <>
            <section className="bd-profile">
              {profile.banner && <img className="bd-banner" src={profile.banner} alt="" referrerPolicy="no-referrer" />}
              <div className="bd-profile-row">
                <Avatar actor={profile} size={64} />
                <div>
                  <h3>{profile.displayName || profile.handle}</h3>
                  <p className="bd-handle">@{profile.handle}{profile.viewer.followedBy && <span className="bd-chip">Follows you</span>}</p>
                </div>
              </div>
              {profile.description && <p className="bd-bio">{profile.description}</p>}
              <p className="bd-muted">{profile.followers.toLocaleString()} followers · {profile.follows.toLocaleString()} following · {profile.posts.toLocaleString()} posts</p>
              {deck.account(state.account)?.did !== profile.did && (
                <div className="bd-row">
                  {profile.viewer.following
                    ? <button type="button" className="bd-btn" disabled={busy || deck.writesPaused} onClick={() => relation('unfollow')}>Unfollow</button>
                    : <button type="button" className="bd-btn bd-btn-gold" disabled={busy || deck.writesPaused || !!profile.viewer.blocking} onClick={() => relation('follow')}>Follow</button>}
                  <button type="button" className="bd-btn" disabled={busy || deck.writesPaused} onClick={() => relation(profile.viewer.muted ? 'unmute' : 'mute')}>{profile.viewer.muted ? 'Unmute' : 'Mute'}</button>
                  <button type="button" className="bd-btn bd-danger" disabled={busy || deck.writesPaused} onClick={() => relation(profile.viewer.blocking ? 'unblock' : 'block')}>{profile.viewer.blocking ? 'Unblock' : 'Block…'}</button>
                  <button type="button" className="bd-btn" onClick={() => deck.addColumn(newColumn('profile', state.account, { actor: profile.handle }))}>Add as column</button>
                  <a className="bd-btn" href={`https://bsky.app/profile/${profile.handle}`} target="_blank" rel="noopener noreferrer">Open on Bluesky</a>
                </div>
              )}
            </section>
            {posts.filter(i => !deck.deleted.has(i.post.uri)).map(i => <PostCard key={i.key} post={i.post} account={state.account} repostBy={i.repostBy} replyTo={i.replyTo} compact />)}
          </>
        )}
      </div>
    </aside>
  );
}
