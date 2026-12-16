// BlueDeck's dialogs: adding a column, the accounts (added with an app password), and the switches.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { addAccount, deckSettings, readProfile, removeAccount, resolveSource } from './api';
import { useDeck } from './context';
import { COLUMN_NAMES, actorFrom, newColumn } from './logic';
import { Avatar } from './PostCard';
import type { Account, ColumnDef, ColumnType, Reason } from './types';

export function Dialog({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>('input, select, textarea, button:not(.bd-icon-btn)');
    el?.focus();
  }, []);
  const id = `bd-dlg-${title.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <div className="bd-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`bd-dialog${wide ? ' bd-dialog-wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby={id} ref={ref}
        onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }}>
        <header className="bd-panel-head">
          <h2 id={id}>{title}</h2>
          <button type="button" className="bd-icon-btn" aria-label="Close" onClick={onClose}>✕</button>
        </header>
        <div className="bd-dialog-body">{children}</div>
      </div>
    </div>
  );
}

const TYPES: { type: ColumnType; note: string }[] = [
  { type: 'following', note: 'Posts from accounts the account follows.' },
  { type: 'notifications', note: 'Likes, reposts, follows, mentions, replies and quotes.' },
  { type: 'mentions', note: 'Mentions, replies and quotes only.' },
  { type: 'search', note: 'Recent posts matching a saved search.' },
  { type: 'feed', note: 'A custom feed, by its bsky.app address.' },
  { type: 'list', note: 'Posts from a list, by its bsky.app address.' },
  { type: 'profile', note: "One account's posts." },
  { type: 'likes', note: "The account's own likes." },
  { type: 'outbox', note: 'Drafts, scheduled posts, receipts and failures.' },
];
const REASONS: Reason[] = ['like', 'repost', 'follow', 'mention', 'reply', 'quote'];

export function AddColumnDialog({ onAdd, onClose, initialAccount }: { onAdd: (c: ColumnDef, feedName?: string) => void; onClose: () => void; initialAccount: string }) {
  const deck = useDeck();
  const [type, setType] = useState<ColumnType>('following');
  const [account, setAccount] = useState(initialAccount);
  const [query, setQuery] = useState('');
  const [link, setLink] = useState('');
  const [actor, setActor] = useState('');
  const [name, setName] = useState('');
  const [reasons, setReasons] = useState<Reason[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const readAs = deck.accounts.find(a => a.id === account);

  const add = async () => {
    setError('');
    if (type === 'search' && !query.trim()) return setError('Enter what to search for.');
    let who = '';
    if (type === 'profile' && actor.trim()) {
      const a = actorFrom(actor);
      if (!a) return setError(`“${actor.trim().slice(0, 60)}” is not a Bluesky handle. A handle looks like name.bsky.social. Put a column name in Name instead.`);
      who = a;
    }
    setBusy(true);
    try {
      const title = name.trim().slice(0, 60);
      if (type === 'feed' || type === 'list') {
        const r = await resolveSource(account, link);
        if (r.type !== type) throw new Error(`That address is a ${r.type === 'feed' ? 'custom feed' : 'list'}. Choose that column type.`);
        onAdd(newColumn(type, account, { feed: r.uri, title: title || r.name.slice(0, 60) }), r.name);
      } else if (type === 'outbox') onAdd(newColumn('outbox', null, { account: account || null, title }));
      else {
        if (who) {
          // Check the account exists before the column is saved, and keep its current handle.
          const p = await readProfile(account, who).catch(() => {
            throw new Error(`No Bluesky account was found for “${who}”.`);
          });
          who = p.handle || who;
        }
        onAdd(newColumn(type, account, {
          title,
          query: type === 'search' ? query.trim().slice(0, 200) : '',
          actor: type === 'profile' ? who : '',
          reasons: type === 'notifications' ? reasons : [],
        }));
      }
      onClose();
    } catch (e) {
      setError((e as Error).message || 'Could not add that column.');
    }
    setBusy(false);
  };

  return (
    <Dialog title="Add column" onClose={onClose} wide>
      <fieldset className="bd-types">
        <legend>Column type</legend>
        {TYPES.map(t => (
          <label key={t.type} className={`bd-type${type === t.type ? ' bd-type-on' : ''}`}>
            <input type="radio" name="bd-type" value={t.type} checked={type === t.type} onChange={() => setType(t.type)} />
            <strong>{COLUMN_NAMES[t.type]}</strong><small>{t.note}</small>
          </label>
        ))}
      </fieldset>
      <label>{type === 'outbox' ? 'Account (or all)' : 'Read as'}
        <select value={account} onChange={e => setAccount(e.target.value)}>
          {type === 'outbox' && <option value="">All accounts</option>}
          {deck.accounts.map(a => <option key={a.id} value={a.id}>@{a.handle}</option>)}
        </select>
      </label>
      {type === 'search' && <label>Search<input value={query} maxLength={200} placeholder="#astrology or words" onChange={e => setQuery(e.target.value)} /></label>}
      {(type === 'feed' || type === 'list') && (
        <label>{type === 'feed' ? 'Custom feed' : 'List'} address
          <input value={link} maxLength={500} placeholder={`https://bsky.app/profile/…/${type === 'feed' ? 'feed' : 'lists'}/…`} onChange={e => setLink(e.target.value)} />
        </label>
      )}
      {type === 'profile' && (
        <label>Handle (empty for {readAs ? `@${readAs.handle}` : 'this account'})
          <input value={actor} maxLength={253} placeholder={readAs?.handle ?? 'name.bsky.social'} autoCapitalize="none" spellCheck={false}
            onChange={e => setActor(e.target.value)} />
        </label>
      )}
      <label>Name (optional)<input value={name} maxLength={60} placeholder={COLUMN_NAMES[type]} onChange={e => setName(e.target.value)} /></label>
      {type === 'notifications' && (
        <fieldset className="bd-inline-set">
          <legend>Show (none ticked shows all)</legend>
          {REASONS.map(r => (
            <label key={r} className="bd-check"><input type="checkbox" checked={reasons.includes(r)}
              onChange={e => setReasons(xs => (e.target.checked ? [...xs, r] : xs.filter(x => x !== r)))} /> {r}</label>
          ))}
        </fieldset>
      )}
      {error && <p className="bd-error" role="alert">{error}</p>}
      <div className="bd-row bd-end">
        <button type="button" className="bd-btn" onClick={onClose}>Cancel</button>
        <button type="button" className="bd-btn bd-btn-gold" disabled={busy || (!account && type !== 'outbox')} onClick={() => void add()}>Add column</button>
      </div>
    </Dialog>
  );
}

export function AccountsDialog({ accounts, postingDid, onChanged, onClose }: { accounts: Account[]; postingDid: string | null; onChanged: () => void; onClose: () => void }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [service, setService] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const deck = useDeck();

  const add = async () => {
    setBusy(true);
    setError('');
    try {
      const r = await addAccount(identifier.trim(), password, service.trim() || undefined);
      setPassword('');
      setIdentifier('');
      deck.notify(`Signed in as @${r.account.handle}.`);
      onChanged();
    } catch (e) { setError((e as Error).message || 'Could not sign in.'); }
    setBusy(false);
  };
  const remove = async (a: Account) => {
    if (!window.confirm(`Remove @${a.handle} from BlueDeck? It signs out here, and its drafts and scheduled posts are deleted. Columns reading as it stop working.`)) return;
    try { await removeAccount(a.id); deck.notify(`Removed @${a.handle}.`); onChanged(); } catch (e) { setError((e as Error).message); }
  };

  return (
    <Dialog title="Accounts" onClose={onClose} wide>
      {accounts.length === 0 && <p className="bd-muted">No accounts yet. Add one with an app password.</p>}
      <ul className="bd-accounts">
        {accounts.map(a => (
          <li key={a.id}>
            <Avatar actor={a} size={36} />
            <span><strong>{a.display_name || a.handle}</strong> <span className="bd-handle">@{a.handle}</span>
              {a.did === postingDid && <span className="bd-chip">Automatic posts</span>}
              {a.status !== 'active' && <span className="bd-chip bd-chip-bad">Needs signing in again</span>}</span>
            <button type="button" className="bd-btn bd-btn-small" onClick={() => setIdentifier(a.handle)}>Sign in again</button>
            <button type="button" className="bd-btn bd-btn-small bd-danger" onClick={() => void remove(a)}>Remove…</button>
          </li>
        ))}
      </ul>
      <form className="bd-add-account" onSubmit={e => { e.preventDefault(); void add(); }}>
        <h3>Add an account</h3>
        <p className="bd-small bd-muted">
          Use an app password (Bluesky: Settings › Privacy and security › App passwords), not the account password. It is used once to
          sign in and is not kept; the session is stored encrypted on the server.
        </p>
        <label>Handle or email<input value={identifier} autoComplete="username" maxLength={254} onChange={e => setIdentifier(e.target.value)} required /></label>
        <label>App password<input type="password" value={password} autoComplete="current-password" maxLength={256} onChange={e => setPassword(e.target.value)} required /></label>
        <details><summary>Server (optional)</summary>
          <label>Server address<input value={service} placeholder="https://bsky.social" maxLength={200} onChange={e => setService(e.target.value)} /></label>
        </details>
        {error && <p className="bd-error" role="alert">{error}</p>}
        <div className="bd-row bd-end"><button type="submit" className="bd-btn bd-btn-gold" disabled={busy || !identifier || !password}>{busy ? 'Signing in…' : 'Sign in'}</button></div>
      </form>
    </Dialog>
  );
}

export function SettingsDialog({ writesPaused, dispatchPaused, onChanged, onClose, deckName, onRename, onDeleteDeck, canDelete }: {
  writesPaused: boolean; dispatchPaused: boolean; onChanged: () => void; onClose: () => void;
  deckName: string; onRename: (name: string) => void; onDeleteDeck: () => void; canDelete: boolean;
}) {
  const [name, setName] = useState(deckName);
  const [error, setError] = useState('');
  const toggle = async (patch: { writesPaused?: boolean; dispatchPaused?: boolean }) => {
    try { await deckSettings(patch); onChanged(); } catch (e) { setError((e as Error).message); }
  };
  return (
    <Dialog title="Deck settings" onClose={onClose}>
      <form onSubmit={e => { e.preventDefault(); if (name.trim()) onRename(name.trim()); }}>
        <label>Deck name<input value={name} maxLength={60} onChange={e => setName(e.target.value)} /></label>
        <div className="bd-row"><button type="submit" className="bd-btn bd-btn-small">Rename</button>
          <button type="button" className="bd-btn bd-btn-small bd-danger" disabled={!canDelete}
            onClick={() => window.confirm(`Delete the deck "${deckName}"? Its columns are removed; posts and accounts stay.`) && onDeleteDeck()}>Delete deck…</button></div>
      </form>
      <h3>Switches (all administrators)</h3>
      <label className="bd-check"><input type="checkbox" checked={writesPaused} onChange={e => void toggle({ writesPaused: e.target.checked })} />
        Pause new posts and actions (likes, reposts, follows, replies and scheduled sending)</label>
      <label className="bd-check"><input type="checkbox" checked={dispatchPaused} onChange={e => void toggle({ dispatchPaused: e.target.checked })} />
        Pause scheduled sending only</label>
      <p className="bd-small bd-muted">Scheduled posts that become more than three hours late while paused are not sent on their own; they move to Needs attention.</p>
      {error && <p className="bd-error" role="alert">{error}</p>}
    </Dialog>
  );
}
