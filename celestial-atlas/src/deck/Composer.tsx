// The composer: the sending account (switched explicitly), text with a live count and @mention
// suggestions, language, up to four images with alt text, a link card, and Post now, Schedule (date,
// time and a named time zone, stored in UTC) or Save draft. Unsent text is kept on this device per account.
import { DateTime } from 'luxon';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ApiError } from '../platform/api';
import { linkCard as fetchCard, saveDraft, schedulePost, sendNow, sendPost, typeahead, uploadImage, type PostFields } from './api';
import { useDeck, type ComposeOptions } from './context';
import { prepareImage } from './images';
import { draftText, setDraftText } from './local';
import { MAX_GRAPHEMES, firstLink, graphemes, mentionAt, move } from './logic';
import { AccountTag, Avatar } from './PostCard';
import type { DeckImage, LinkCard } from './types';

type Img = DeckImage & { preview: string };
const LANGS = [['en', 'English'], ['es', 'Spanish'], ['fr', 'French'], ['de', 'German'], ['pt', 'Portuguese'], ['it', 'Italian'], ['ja', 'Japanese']] as const;

function zones(): string[] {
  try { return (Intl as unknown as { supportedValuesOf(k: string): string[] }).supportedValuesOf('timeZone'); } catch { return ['UTC']; }
}

export function Composer({ options, onClose }: { options: ComposeOptions; onClose: () => void }) {
  const deck = useDeck();
  const edit = options.edit;
  const firstAccount = edit?.account_id ?? options.account ?? deck.accounts.find(a => a.status === 'active')?.id ?? deck.accounts[0]?.id ?? '';
  const [account, setAccount] = useState(firstAccount);
  const plain = !edit && !options.reply && !options.quote;
  const [text, setText] = useState(edit?.text ?? (plain && firstAccount ? draftText(firstAccount) : ''));
  const [lang, setLang] = useState(edit?.langs[0] ?? (navigator.language.slice(0, 2) || 'en'));
  const [images, setImages] = useState<Img[]>((edit?.images ?? []).map(i => ({ ...i, preview: '' })));
  const [card, setCard] = useState<LinkCard | null>(edit?.link_card ?? null);
  const [cardOff, setCardOff] = useState(false);
  const [scheduling, setScheduling] = useState(edit?.status === 'scheduled');
  const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const [zone, setZone] = useState(edit?.time_zone ?? localZone);
  const start = edit?.scheduled_at ? DateTime.fromISO(edit.scheduled_at, { zone: edit.time_zone ?? 'UTC' }) : DateTime.now().setZone(localZone).plus({ hours: 1 }).startOf('hour');
  const [date, setDate] = useState(start.toFormat('yyyy-LL-dd'));
  const [clock, setClock] = useState(start.toFormat('HH:mm'));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [suggest, setSuggest] = useState<{ start: number; actors: { did: string; handle: string; displayName: string; avatar: string | null }[] } | null>(null);
  const [active, setActive] = useState(0);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<number | null>(null);
  const reply = options.reply ?? null;
  const quote = options.quote ?? null;
  const replyRefs = edit?.reply ?? (reply ? { root: reply.replyRefs.root, parent: { uri: reply.uri, cid: reply.cid } } : null);
  const quoteRef = edit?.quote ?? (quote ? { uri: quote.uri, cid: quote.cid } : null);
  const count = graphemes(text);
  const link = firstLink(text);
  const missingAlt = images.filter(i => !i.alt.trim()).length;
  const zoneList = useMemo(() => zones(), []);
  const when = DateTime.fromISO(`${date}T${clock}`, { zone });
  const acc = deck.account(account);

  useEffect(() => { textRef.current?.focus(); }, []);
  useEffect(() => { if (plain && account) setDraftText(account, text); }, [plain, account, text]);
  const quoting = !!quoteRef;
  useEffect(() => {
    if (!link || images.length || quoting || cardOff || card?.uri === link) return;
    const t = window.setTimeout(() => { fetchCard(link).then(setCard).catch(() => setCard(null)); }, 700);
    return () => window.clearTimeout(t);
  }, [link, images.length, quoting, cardOff, card?.uri]);

  const onText = (v: string) => {
    setText(v);
    const caret = textRef.current?.selectionStart ?? v.length;
    const m = mentionAt(v, caret);
    if (!m || m.query.length < 2 || !account) { setSuggest(null); return; }
    typeahead(account, m.query).then(r => { setSuggest(r.actors.length ? { start: m.start, actors: r.actors } : null); setActive(0); }).catch(() => setSuggest(null));
  };
  const pick = (handle: string) => {
    if (!suggest) return;
    const caret = textRef.current?.selectionStart ?? text.length;
    const next = `${text.slice(0, suggest.start)}@${handle} ${text.slice(caret)}`;
    caretRef.current = suggest.start + handle.length + 2;
    setText(next);
    setSuggest(null);
  };
  // After a mention is picked, the caret goes after it before anything else is typed.
  useLayoutEffect(() => {
    const p = caretRef.current;
    if (p === null) return;
    caretRef.current = null;
    textRef.current?.setSelectionRange(p, p);
    textRef.current?.focus();
  }, [text]);
  const addFiles = async (files: FileList | null) => {
    if (!files) return;
    setError('');
    for (const f of Array.from(files).slice(0, 4 - images.length)) {
      try {
        const p = await prepareImage(f);
        const up = await uploadImage(p.data, p.mime, p.width, p.height);
        setImages(xs => [...xs, { ...up, alt: '', preview: p.preview }].slice(0, 4));
      } catch (e) { setError((e as Error).message || 'Could not add that image.'); }
    }
    if (fileRef.current) fileRef.current.value = '';
  };
  const fields = (): PostFields => ({
    account, text, langs: lang ? [lang] : [], images: images.map(({ preview: _p, ...i }) => i), reply: replyRefs, quote: quoteRef,
    linkCard: !images.length && !quoteRef && !cardOff && card && card.uri === link ? card : null,
  });
  const fail = (e: unknown) => {
    const err = e as ApiError;
    if (err.code === 'GAP') setError(`${err.message} You can schedule it for then instead.`);
    else setError(err.message || 'That did not work.');
  };
  const done = (msg: string) => {
    if (plain) setDraftText(account, '');
    deck.bumpOutbox();
    deck.notify(msg);
    onClose();
  };
  const submit = async (kind: 'post' | 'schedule' | 'draft') => {
    if (busy) return;
    if (kind !== 'draft' && missingAlt && !window.confirm(`${missingAlt} image${missingAlt > 1 ? 's have' : ' has'} no alt text. Post anyway?`)) return;
    setBusy(true);
    setError('');
    try {
      if (kind === 'post') {
        if (edit) {
          await saveDraft(fields(), edit.id);
          await sendNow(edit.id);
        } else await sendPost(fields());
        done(`Posted as @${acc?.handle}.`);
      } else if (kind === 'schedule') {
        if (!when.isValid) throw new Error('Choose a valid date and time.');
        await schedulePost(fields(), when.toUTC().toISO()!, zone, edit?.id);
        done(`Scheduled for ${when.toFormat('d LLL, HH:mm')} ${zone}.`);
      } else {
        await saveDraft(fields(), edit?.id);
        done('Draft saved.');
      }
    } catch (e) { fail(e); }
    setBusy(false);
  };
  const canSend = !!account && (text.trim().length > 0 || images.length > 0) && count <= MAX_GRAPHEMES && !busy;

  return (
    <div className="bd-backdrop" onMouseDown={e => { if (e.target === e.currentTarget && !busy) onClose(); }}>
      <div className="bd-composer" role="dialog" aria-modal="true" aria-labelledby="bd-compose-title" ref={dialogRef}
        onKeyDown={e => {
          if (e.key === 'Escape') { e.stopPropagation(); if (suggest) setSuggest(null); else if (!busy) onClose(); }
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && canSend && !scheduling && !deck.writesPaused) void submit('post');
        }}>
        <header className="bd-panel-head">
          <h2 id="bd-compose-title">{edit ? 'Edit post' : reply ? 'Reply' : quote ? 'Quote post' : 'New post'}</h2>
          <button type="button" className="bd-icon-btn" aria-label="Close composer" onClick={onClose} disabled={busy}>✕</button>
        </header>
        <div className="bd-composer-body">
          <label>From
            <select value={account} disabled={!!edit} onChange={e => { const id = e.target.value; setAccount(id); if (plain && !text) setText(draftText(id)); }}>
              {deck.accounts.map(a => <option key={a.id} value={a.id}>@{a.handle}{a.status !== 'active' ? ' (needs signing in)' : ''}</option>)}
            </select>
          </label>
          <p className="bd-small"><AccountTag account={acc} />{(reply || quote) && options.account && options.account !== account && <strong> · Sending from a different account than the column's.</strong>}</p>
          {reply && <div className="bd-context-box"><span className="bd-muted">Replying to</span> <Avatar actor={reply.author} size={18} /> <strong>@{reply.author.handle}</strong>: {reply.text.slice(0, 140)}</div>}
          {edit?.reply && !reply && <p className="bd-context">↳ Reply</p>}
          <div className="bd-textarea-wrap">
            <label htmlFor="bd-text" className="bd-sr">Post text</label>
            <textarea id="bd-text" ref={textRef} value={text} rows={6} maxLength={3000} placeholder="What's happening?"
              aria-describedby="bd-count" aria-autocomplete="list" aria-controls={suggest ? 'bd-suggest' : undefined}
              onChange={e => onText(e.target.value)}
              onKeyDown={e => {
                if (!suggest) return;
                if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => Math.min(a + 1, suggest.actors.length - 1)); }
                if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => Math.max(a - 1, 0)); }
                if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); pick(suggest.actors[active].handle); }
              }} />
            {suggest && (
              <ul className="bd-suggest" id="bd-suggest" role="listbox" aria-label="Accounts to mention">
                {suggest.actors.map((a, i) => (
                  <li key={a.did} role="option" aria-selected={i === active}>
                    <button type="button" onMouseDown={e => { e.preventDefault(); pick(a.handle); }}><Avatar actor={a} size={22} /> {a.displayName || a.handle} <span className="bd-handle">@{a.handle}</span></button>
                  </li>
                ))}
              </ul>
            )}
            <span id="bd-count" className={`bd-count${count > MAX_GRAPHEMES ? ' bd-over' : count > MAX_GRAPHEMES - 20 ? ' bd-near' : ''}`}>{count} / {MAX_GRAPHEMES}</span>
          </div>
          {quote && <div className="bd-context-box"><span className="bd-muted">Quoting</span> <strong>@{quote.author.handle}</strong>: {quote.text.slice(0, 140)}</div>}
          {images.length > 0 && (
            <ol className="bd-attach">
              {images.map((im, i) => (
                <li key={im.path}>
                  {im.preview ? <img src={im.preview} alt="" /> : <span className="bd-chip">image {i + 1}</span>}
                  <label>Alt text for image {i + 1}
                    <textarea rows={2} maxLength={2000} value={im.alt} placeholder="Describe the image for people who cannot see it"
                      onChange={e => setImages(xs => xs.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))} />
                  </label>
                  {!im.alt.trim() && <span className="bd-warn-text">No alt text</span>}
                  <span className="bd-row">
                    <button type="button" className="bd-btn bd-btn-small" disabled={i === 0} onClick={() => setImages(xs => move(xs, i, -1))} aria-label={`Move image ${i + 1} earlier`}>↑</button>
                    <button type="button" className="bd-btn bd-btn-small" disabled={i === images.length - 1} onClick={() => setImages(xs => move(xs, i, 1))} aria-label={`Move image ${i + 1} later`}>↓</button>
                    <button type="button" className="bd-btn bd-btn-small bd-danger" onClick={() => setImages(xs => xs.filter((_, j) => j !== i))} aria-label={`Remove image ${i + 1}`}>Remove</button>
                  </span>
                </li>
              ))}
            </ol>
          )}
          {!images.length && !quoteRef && card && card.uri === link && !cardOff && (
            <div className="bd-card bd-card-static">
              {card.image && <img src={card.image} alt="" referrerPolicy="no-referrer" />}
              <span><strong>{card.title || card.uri}</strong><small>{card.description}</small></span>
              <button type="button" className="bd-icon-btn" aria-label="Remove link card" onClick={() => setCardOff(true)}>✕</button>
            </div>
          )}
          <div className="bd-row">
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple className="bd-sr" id="bd-file" aria-label="Add images" tabIndex={-1} onChange={e => void addFiles(e.target.files)} />
            <button type="button" className="bd-btn" disabled={images.length >= 4 || busy} onClick={() => fileRef.current?.click()}>Add image{images.length ? ` (${images.length}/4)` : ''}</button>
            <label className="bd-inline-label">Language
              <select value={lang} onChange={e => setLang(e.target.value)}>
                {LANGS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
              </select>
            </label>
            <label className="bd-check"><input type="checkbox" checked={scheduling} onChange={e => setScheduling(e.target.checked)} /> Schedule</label>
          </div>
          {scheduling && (
            <fieldset className="bd-schedule">
              <legend>Schedule</legend>
              <div className="bd-grid3">
                <label>Date<input type="date" value={date} onChange={e => setDate(e.target.value)} /></label>
                <label>Time<input type="time" value={clock} onChange={e => setClock(e.target.value)} /></label>
                <label>Time zone
                  <select value={zone} onChange={e => setZone(e.target.value)}>
                    {zoneList.map(z => <option key={z} value={z}>{z}</option>)}
                  </select>
                </label>
              </div>
              <p className="bd-small bd-muted">
                {when.isValid ? `${when.toUTC().toFormat("ccc d LLL yyyy, HH:mm")} UTC. ` : ''}
                The posting job runs every 5 minutes, so it goes out within 5 minutes of this time, and at least 15 minutes after this account's previous post. You can edit it until it is sent.
              </p>
            </fieldset>
          )}
          {deck.writesPaused && <p className="bd-error">New posts and actions are paused in BlueDeck settings. You can still save drafts and schedule.</p>}
          {error && <p className="bd-error" role="alert">{error}</p>}
        </div>
        <footer className="bd-composer-foot">
          <button type="button" className="bd-btn" disabled={busy || !account} onClick={() => void submit('draft')}>Save draft</button>
          {scheduling
            ? <button type="button" className="bd-btn bd-btn-gold" disabled={!canSend} onClick={() => void submit('schedule')}>{edit?.status === 'scheduled' ? 'Update schedule' : 'Schedule'}</button>
            : <button type="button" className="bd-btn bd-btn-gold" disabled={!canSend || deck.writesPaused} onClick={() => void submit('post')}>{busy ? 'Posting…' : reply ? 'Reply' : 'Post now'}</button>}
        </footer>
      </div>
    </div>
  );
}
