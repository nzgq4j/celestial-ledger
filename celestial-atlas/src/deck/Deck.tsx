// BlueDeck: the administrators' Bluesky deck. Named decks of columns (kept on the server, so they follow
// the administrator across devices), a rail with Compose, Add column, decks, accounts and settings, a side
// panel for threads and profiles, and the composer. Reading positions stay on each device.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ApiError } from '../platform/api';
import { supabase } from '../platform/supabase';
import { act, deckBootstrap, deleteDeck, saveDeck, type ActKind, type Bootstrap } from './api';
import { ColumnView } from './ColumnView';
import { Composer } from './Composer';
import { DeckContext, type ComposeOptions, type DeckApi } from './context';
import { AccountsDialog, AddColumnDialog, SettingsDialog } from './Dialogs';
import { lastDeck, setLastDeck } from './local';
import { MAX_COLUMNS, move, newColumn, randomId } from './logic';
import { OutboxColumn } from './OutboxColumn';
import { Avatar } from './PostCard';
import { SidePanel, type PanelState } from './SidePanel';
import type { ColumnDef, Deck as DeckT } from './types';

type Phase = 'loading' | 'signed_out' | 'forbidden' | 'error' | 'ready';
type DeckRow = DeckT & { id?: string };

const sourceKey = (c: ColumnDef) => [c.id, c.type, c.account, c.query, c.feed, c.actor, c.reasons.join(',')].join('|');

function starterColumns(accounts: Bootstrap['accounts']): ColumnDef[] {
  const a = accounts[0]?.id;
  return a
    ? [newColumn('following', a), newColumn('notifications', a), newColumn('outbox', null)]
    : [newColumn('outbox', null)];
}

export function Deck() {
  const [phase, setPhase] = useState<Phase>('loading');
  const [message, setMessage] = useState('');
  const [boot, setBoot] = useState<Bootstrap | null>(null);
  const [decks, setDecks] = useState<DeckRow[]>([]);
  const [current, setCurrent] = useState(0);
  const [panel, setPanel] = useState<PanelState | null>(null);
  const [composer, setComposer] = useState<ComposeOptions | null>(null);
  const [dialog, setDialog] = useState<'add' | 'accounts' | 'settings' | null>(null);
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null);
  const [outboxVersion, setOutboxVersion] = useState(0);
  const panelFrom = useRef<HTMLElement | null>(null);
  const saveTimer = useRef<number | undefined>(undefined);
  const toastTimer = useRef<number | undefined>(undefined);

  const load = useCallback(async () => {
    if (!supabase) { setPhase('error'); setMessage('Accounts are not available on this build.'); return; }
    const { data } = await supabase.auth.getSession();
    if (!data.session) { setPhase('signed_out'); return; }
    try {
      const b = await deckBootstrap();
      setBoot(b);
      let list: DeckRow[] = b.decks;
      if (!list.length) {
        const first: DeckRow = { name: 'Main', position: 0, columns: starterColumns(b.accounts) };
        const saved = await saveDeck(first);
        list = [{ ...first, id: saved.id }];
      }
      setDecks(list);
      const keep = list.findIndex(d => d.id === lastDeck());
      setCurrent(keep >= 0 ? keep : 0);
      setPhase('ready');
    } catch (e) {
      const err = e as ApiError;
      if (err.status === 403) setPhase('forbidden');
      else if (err.status === 401) setPhase('signed_out');
      else { setPhase('error'); setMessage(err.message || 'BlueDeck could not load.'); }
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const refreshBoot = useCallback(async () => {
    try { setBoot(await deckBootstrap()); } catch { /* the deck keeps what it has */ }
  }, []);

  const notify = useCallback((text: string, undo?: () => void) => {
    window.clearTimeout(toastTimer.current);
    setToast({ text, undo });
    toastTimer.current = window.setTimeout(() => setToast(null), undo ? 9000 : 4000);
  }, []);

  const persist = useCallback((d: DeckRow) => {
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      saveDeck(d).catch(() => notify('The deck could not be saved. Your changes stay on this page; try again shortly.'));
    }, 700);
  }, [notify]);

  const deck = decks[current];
  const setColumns = useCallback((f: (cs: ColumnDef[]) => ColumnDef[]) => {
    setDecks(ds => ds.map((d, i) => {
      if (i !== current) return d;
      const next = { ...d, columns: f(d.columns) };
      persist(next);
      return next;
    }));
  }, [current, persist]);

  const addColumn = useCallback((c: ColumnDef) => {
    let added = false;
    setColumns(cs => {
      if (cs.length >= MAX_COLUMNS) return cs;
      added = true;
      return [...cs, c];
    });
    window.setTimeout(() => {
      if (!added) notify(`A deck holds at most ${MAX_COLUMNS} columns.`);
      else document.querySelector('.bd-columns')?.scrollTo({ left: 1e6, behavior: 'smooth' });
    });
  }, [setColumns, notify]);

  const [deleted, setDeleted] = useState<ReadonlySet<string>>(() => new Set());
  const run = useCallback<DeckApi['run']>(async (account: string, kind: ActKind, o) => {
    try {
      const r = (await act(account, kind, o)).record;
      const uri = o.uri;
      if (kind === 'delete' && uri) setDeleted(d => new Set(d).add(uri));
      return r;
    } catch (e) { notify((e as Error).message || 'That did not work.'); return undefined; }
  }, [notify]);

  const api = useMemo<DeckApi>(() => ({
    accounts: boot?.accounts ?? [],
    account: id => boot?.accounts.find(a => a.id === id),
    writesPaused: !!boot?.writesPaused,
    openThread: (account, uri, from) => { panelFrom.current = from; setPanel({ kind: 'thread', account, uri }); },
    openProfile: (account, actor, from) => { panelFrom.current = from; setPanel({ kind: 'profile', account, actor }); },
    compose: o => setComposer(o),
    addColumn,
    notify,
    run,
    deleted,
    outboxVersion,
    bumpOutbox: () => setOutboxVersion(v => v + 1),
  }), [boot, addColumn, notify, run, deleted, outboxVersion]);

  const closePanel = () => {
    setPanel(null);
    const from = panelFrom.current;
    if (from?.isConnected) window.setTimeout(() => from.focus());
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select, [contenteditable]') || composer || dialog) return;
      if (e.key === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); setComposer({}); }
      if (e.key === 'Escape' && panel) closePanel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const switchDeck = (i: number) => { setCurrent(i); setPanel(null); if (decks[i]?.id) setLastDeck(decks[i].id!); };
  const newDeck = async () => {
    const name = window.prompt('Name for the new deck:', `Deck ${decks.length + 1}`);
    if (!name?.trim()) return;
    const d: DeckRow = { name: name.trim().slice(0, 60), position: decks.length, columns: starterColumns(boot?.accounts ?? []) };
    try {
      const r = await saveDeck(d);
      setDecks(ds => [...ds, { ...d, id: r.id }]);
      switchDeck(decks.length);
    } catch (e) { notify((e as Error).message); }
  };
  const renameDeck = (name: string) => {
    setDecks(ds => ds.map((d, i) => (i === current ? (persist({ ...d, name }), { ...d, name }) : d)));
    notify('Deck renamed.');
  };
  const removeDeck = async () => {
    if (!deck?.id || decks.length < 2) return;
    try {
      await deleteDeck(deck.id);
      setDecks(ds => ds.filter((_, i) => i !== current));
      setCurrent(0);
      setDialog(null);
      notify('Deck deleted.');
    } catch (e) { notify((e as Error).message); }
  };

  if (phase !== 'ready' || !boot || !deck) {
    return (
      <main className="bd-gate">
        <h1>BlueDeck</h1>
        {phase === 'loading' && <p>Loading…</p>}
        {phase === 'signed_out' && <p>Sign in with your administrator account in Celestial Atlas, then come back to this page.<br /><a className="bd-btn bd-btn-gold" href="/m/profile">Sign in</a></p>}
        {phase === 'forbidden' && <p>BlueDeck is for Celestial Atlas administrators only.<br /><a className="bd-btn" href="/m/today">Open Celestial Atlas</a></p>}
        {phase === 'error' && <p role="alert">{message} <button type="button" className="bd-btn" onClick={() => { setPhase('loading'); void load(); }}>Try again</button></p>}
      </main>
    );
  }

  const columns = deck.columns;
  const controls = (i: number) => ({
    index: i,
    count: columns.length,
    onChange: (c: ColumnDef) => setColumns(cs => cs.map((x, j) => (j === i ? c : x))),
    onMove: (by: -1 | 1) => setColumns(cs => move(cs, i, by)),
    onDuplicate: () => addColumn({ ...columns[i], id: randomId(), title: columns[i].title ? `${columns[i].title} (copy)` : '' }),
    onRemove: () => {
      const removed = columns[i];
      setColumns(cs => cs.filter((_, j) => j !== i));
      notify('Column removed.', () => setColumns(cs => (cs.some(c => c.id === removed.id) ? cs : [...cs.slice(0, i), removed, ...cs.slice(i)])));
    },
  });
  const firstAccount = boot.accounts[0]?.id ?? '';

  return (
    <DeckContext.Provider value={api}>
      <div className="bd-app">
        <nav className="bd-rail" aria-label="BlueDeck">
          <p className="bd-brand"><span className="bd-tile" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 64 64" fill="none" stroke="currentColor"><circle cx="32" cy="32" r="19" strokeWidth="4" /><circle cx="32" cy="32" r="12" strokeWidth="3" strokeDasharray="4 3.5" opacity=".75" /><path d="M32 6v52M6 32h52" strokeWidth="3" opacity=".75" /><circle cx="32" cy="32" r="6" fill="currentColor" stroke="none" /></svg></span><span>BlueDeck</span></p>
          <button type="button" className="bd-btn bd-btn-gold bd-rail-btn" disabled={!boot.accounts.length} onClick={() => setComposer({})} title="New post (n)">✎ Compose</button>
          <button type="button" className="bd-btn bd-rail-btn" onClick={() => setDialog('add')}>＋ Add column</button>
          <h2 className="bd-rail-head">Decks</h2>
          <ul className="bd-deck-list">
            {decks.map((d, i) => (
              <li key={d.id ?? i}><button type="button" className={`bd-deck-btn${i === current ? ' bd-deck-on' : ''}`} aria-current={i === current ? 'page' : undefined} onClick={() => switchDeck(i)}>{d.name}</button></li>
            ))}
            <li><button type="button" className="bd-deck-btn bd-muted" onClick={() => void newDeck()}>＋ New deck</button></li>
          </ul>
          <h2 className="bd-rail-head">Accounts</h2>
          <ul className="bd-rail-accounts">
            {boot.accounts.map(a => (
              <li key={a.id} title={`@${a.handle}${a.status !== 'active' ? ' (needs signing in again)' : ''}`}>
                <Avatar actor={a} size={26} /> <span>@{a.handle}</span>{a.status !== 'active' && <span className="bd-dot" aria-label="needs signing in again">!</span>}
              </li>
            ))}
          </ul>
          <button type="button" className="bd-btn bd-rail-btn" onClick={() => setDialog('accounts')}>Manage accounts</button>
          <button type="button" className="bd-btn bd-rail-btn" onClick={() => setDialog('settings')}>Settings</button>
          {(boot.writesPaused || boot.dispatchPaused) && <p className="bd-paused">{boot.writesPaused ? 'Posts and actions paused' : 'Scheduled sending paused'}</p>}
          <a className="bd-rail-link" href="/m/today">Back to Celestial Atlas</a>
        </nav>
        <main className="bd-main">
          <h1 className="bd-sr">BlueDeck · {deck.name}</h1>
          {!boot.accounts.length && (
            <div className="bd-welcome">
              <h2>Add a Bluesky account to start</h2>
              <p>Accounts are added with an app password. Each column then reads as one account, and every action shows which account it is made as.</p>
              <button type="button" className="bd-btn bd-btn-gold" onClick={() => setDialog('accounts')}>Add an account</button>
            </div>
          )}
          <div className="bd-columns">
            {columns.map((c, i) => c.type === 'outbox'
              ? <OutboxColumn key={sourceKey(c)} def={c} controls={controls(i)} />
              : boot.accounts.some(a => a.id === c.account)
                ? <ColumnView key={sourceKey(c)} def={c} controls={controls(i)} feedName="" />
                : (
                  <section key={c.id} className="bd-column bd-w-narrow" aria-label="Unavailable column">
                    <header className="bd-col-head"><div className="bd-col-title"><h2>Unavailable</h2></div></header>
                    <p className="bd-muted bd-pad">This column's account was removed from BlueDeck.</p>
                    <button type="button" className="bd-btn bd-more" onClick={() => controls(i).onRemove()}>Remove column</button>
                  </section>
                ))}
            <button type="button" className="bd-add-col" onClick={() => setDialog('add')}>＋ Add column</button>
          </div>
        </main>
        {panel && <SidePanel state={panel} onClose={closePanel} />}
        {composer && <Composer options={composer} onClose={() => setComposer(null)} />}
        {dialog === 'add' && <AddColumnDialog initialAccount={firstAccount} onAdd={addColumn} onClose={() => setDialog(null)} />}
        {dialog === 'accounts' && <AccountsDialog accounts={boot.accounts} postingDid={boot.postingDid} onChanged={() => void refreshBoot()} onClose={() => setDialog(null)} />}
        {dialog === 'settings' && (
          <SettingsDialog writesPaused={boot.writesPaused} dispatchPaused={boot.dispatchPaused} onChanged={() => void refreshBoot()} onClose={() => setDialog(null)}
            deckName={deck.name} onRename={renameDeck} onDeleteDeck={() => void removeDeck()} canDelete={decks.length > 1} />
        )}
        <div className="bd-toast-wrap" aria-live="polite">
          {toast && (
            <div className="bd-toast">
              <span>{toast.text}</span>
              {toast.undo && <button type="button" className="bd-btn bd-btn-small" onClick={() => { toast.undo?.(); setToast(null); }}>Undo</button>}
            </div>
          )}
        </div>
      </div>
    </DeckContext.Provider>
  );
}
