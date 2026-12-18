import {
  IonButton, IonInput, IonItem, IonLabel, IonList, IonNote, IonSegment, IonSegmentButton, IonSelect, IonSelectOption,
  IonSpinner, IonText, IonToggle, useIonAlert,
} from '@ionic/react';
import { calendarOutline, createOutline, gridOutline, megaphoneOutline, personCircleOutline, timerOutline } from 'ionicons/icons';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { API_BASE } from '../platform/api';
import {
  blueskyCheck, blueskyConnect, blueskyDisconnect, blueskyPost, blueskyPreview, blueskyPublish, blueskyRetry, blueskySettings, blueskySkip,
  blueskyCalendar, blueskyStatus, type BlueskyPost, type BlueskyPreview, type BlueskyStatus, type PostKind, type PostSpec,
} from '../platform/bluesky';
import {
  CORE_NUMBERS, KIND_NAMES, NUMBER_TYPES, STATUS_NAMES, TAROT_CARDS, TAROT_DECKS, cardName, dayTitle, deckName, monthRange,
  postGlyph, postSubject, signName,
} from '../state/blueskyCalendar';
import { BlueskyCalendar } from './BlueskyCalendar';
import cal from './blueskyCalendar.module.css';
import { useApp } from '../state/store';
import { PageTitle, SectionHead } from '../ui/SectionHead';
import { SIGN_SLUGS } from '../ui/signArt';
import css from './screens.module.css';

// Bluesky posting (administrators only; the server checks the role on every request). English
// only, like the rest of the operator tools. Automatic posts of three kinds, each with its own
// switch and posts a day: horoscopes (signs on a random rotation), a tarot card of the day and a
// numerology number meaning. No post goes out within 15 minutes of another. Manual posts:
// preview, then post now.

const name = signName;
const KINDS: PostKind[] = ['horoscope', 'tarot', 'numerology'];
const RANDOM = 'random';
const KIND_NOTES: Record<PostKind, string> = {
  horoscope: 'A sign\'s daily horoscope, for signs not yet posted in the current round of twelve.',
  tarot: 'A card of the day, upright, from a random deck, for cards not yet posted in the current round of 78.',
  numerology: 'One core number\'s meaning (Life Path, Expression, Soul Urge, Personality or Birthday), on a rotation of all 59.',
};
const utcToday = () => new Date().toISOString().slice(0, 10);
const utcTime = (iso: string) => `${new Date(iso).toISOString().slice(11, 16)} UTC`;
const ERRORS: Record<string, string> = {
  WRONG_PASSWORD: 'Bluesky did not accept the handle or password.',
  TWO_FACTOR: 'This account asks for a sign-in code. Use an app password instead.',
  RATE_LIMITED: 'Bluesky is limiting sign-ins. Try again later.',
  UNREACHABLE: 'Bluesky could not be reached.',
  EXPIRED: 'The session has expired. Connect again.',
  NOT_CONNECTED: 'Bluesky is not connected.',
  FORBIDDEN: 'Administrators only.',
  NOT_PLANNED: 'That post is no longer planned.',
};
const message = (e: unknown) => {
  const code = (e as { code?: string })?.code ?? '';
  return ERRORS[code] ?? (e instanceof Error ? e.message : String(e));
};
const when = (iso: string) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export function BlueskyAdmin() {
  const app = useApp();
  const [alert] = useIonAlert();
  const [status, setStatus] = useState<BlueskyStatus | 'loading' | 'forbidden' | 'error'>('loading');
  const [busy, setBusy] = useState<string | null>(null);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [kind, setKind] = useState<PostKind>('horoscope');
  const [sign, setSign] = useState<string>('aries');
  const [period, setPeriod] = useState<'daily' | 'weekly'>('daily');
  const [deck, setDeck] = useState<string>(RANDOM);
  const [card, setCard] = useState<string>(RANDOM);
  const [numType, setNumType] = useState<string>(RANDOM);
  const [num, setNum] = useState<string>(RANDOM);
  const [preview, setPreview] = useState<BlueskyPreview | null>(null);
  const [month, setMonth] = useState(() => utcToday().slice(0, 7));
  const [selected, setSelected] = useState(utcToday);
  const [calendar, setCalendar] = useState<BlueskyPost[] | null>(null);
  const loadCalendar = useCallback((m: string) => {
    const { from, to } = monthRange(m);
    return blueskyCalendar(from, to).then(r => setCalendar(r.posts), () => setCalendar([]));
  }, []);
  useEffect(() => {
    let live = true;
    const { from, to } = monthRange(month);
    blueskyCalendar(from, to).then(r => { if (live) setCalendar(r.posts); }, () => { if (live) setCalendar([]); });
    return () => { live = false; };
  }, [month]);

  const load = useCallback(() => blueskyStatus().then(setStatus, (e: unknown) => {
    setStatus((e as { status?: number })?.status === 403 ? 'forbidden' : 'error');
  }), []);
  useEffect(() => {
    let live = true;
    blueskyStatus().then(v => { if (live) setStatus(v); }, (e: unknown) => {
      if (live) setStatus((e as { status?: number })?.status === 403 ? 'forbidden' : 'error');
    });
    return () => { live = false; };
  }, []);

  const run = async (key: string, task: () => Promise<unknown>, done?: string) => {
    setBusy(key);
    try { await task(); if (done) app.showToast(done); await Promise.all([load(), loadCalendar(month)]); } catch (e) { app.showToast(message(e)); } finally { setBusy(null); }
  };

  const SECTION_ICONS: Record<string, [string, 'amber' | 'violet' | 'teal']> = {
    deck: [gridOutline, 'violet'], account: [personCircleOutline, 'teal'], auto: [timerOutline, 'amber'],
    manual: [createOutline, 'violet'], calendar: [calendarOutline, 'teal'],
  };
  const section = (id: string, label: string, children: ReactNode, note?: string) => (
    <section className={css.menuSection} style={{ gap: 12 }} aria-labelledby={`bsky-${id}`}>
      <SectionHead id={`bsky-${id}`} icon={SECTION_ICONS[id]?.[0]} tone={SECTION_ICONS[id]?.[1]} title={label} />
      {note && <p className="small" style={{ margin: '0 4px' }}>{note}</p>}
      {children}
    </section>
  );

  if (status === 'loading') return <div className="screen" role="status"><IonSpinner name="dots" aria-label="Loading" /></div>;
  if (status === 'forbidden' || status === 'error') {
    return (
      <div className="screen fade-up stack" style={{ gap: 12, maxWidth: 720 }}>
        <PageTitle icon={megaphoneOutline} tone="violet" title="Bluesky" />
        <p className="body">{status === 'forbidden' ? 'This page is for administrators.' : 'Could not load. Check the connection and try again.'}</p>
        {status === 'error' && <IonButton fill="outline" onClick={() => { setStatus('loading'); void load(); }}>Try again</IonButton>}
      </div>
    );
  }

  const s = status;
  /** The post chosen by hand; a tarot or numerology choice left on Random is taken from the last preview. */
  const chosen = (): PostSpec | null => {
    if (kind === 'horoscope') return { kind, sign, period };
    if (kind === 'tarot') {
      if (deck !== RANDOM && card !== RANDOM) return { kind, subject: `${deck}:${card}` };
      return preview?.kind === 'tarot' && preview.subject ? { kind, subject: preview.subject } : null;
    }
    if (numType !== RANDOM && num !== RANDOM) return { kind, subject: `${numType}:${num}` };
    return preview?.kind === 'numerology' && preview.subject ? { kind, subject: preview.subject } : null;
  };
  const previewSpec = (): PostSpec => {
    if (kind === 'horoscope') return { kind, sign, period };
    if (kind === 'tarot') return deck !== RANDOM && card !== RANDOM ? { kind, subject: `${deck}:${card}` } : { kind };
    return numType !== RANDOM && num !== RANDOM ? { kind, subject: `${numType}:${num}` } : { kind };
  };
  const showPreview = async () => {
    const p = await blueskyPreview(previewSpec());
    setPreview(p);
    // A random pick fills in the choices, so Post now publishes what was previewed.
    if (p.kind === 'tarot' && p.subject) { const [d, c] = p.subject.split(':'); setDeck(d); setCard(c); }
    if (p.kind === 'numerology' && p.subject) { const [t, n] = p.subject.split(':'); setNumType(t); setNum(n); }
  };
  const describe = (spec: PostSpec) => spec.kind === 'horoscope'
    ? `${name(spec.sign ?? '')} ${spec.period} horoscope`
    : `${KIND_NAMES[spec.kind]} post (${postSubject({ kind: spec.kind, sign: null, subject: spec.subject ?? null })})`;
  const confirmPost = () => {
    const spec = chosen();
    if (!spec) { app.showToast('Choose a post or preview a random one first.'); return; }
    void alert({
      header: 'Post now?',
      message: `${describe(spec)} goes to @${s.handle ?? 'Bluesky'} now.`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Post', handler: () => { void run('post', async () => { const r = await blueskyPost(spec); window.open(r.url, '_blank', 'noopener'); }, 'Posted.'); } },
      ],
    });
  };
  const clearPreview = () => setPreview(null);
  const confirmPublish = (p: BlueskyPost) => void alert({
    header: 'Post now?',
    message: `${p.kind === 'horoscope' ? `${postSubject(p)} daily horoscope` : `${KIND_NAMES[p.kind]} post (${postSubject(p)})`}, planned for ${p.day === s.today ? utcTime(p.slot_at) : `${dayTitle(p.day)} ${utcTime(p.slot_at)}`}, goes to @${s.handle ?? 'Bluesky'} now.${p.day > s.today ? ' It moves to today, with today\'s reading.' : ''}`,
    buttons: [
      { text: 'Cancel', role: 'cancel' },
      { text: 'Post', handler: () => { void run(p.id, async () => { const r = await blueskyPublish(p.id); window.open(r.url, '_blank', 'noopener'); }, 'Posted.'); } },
    ],
  });
  const confirmDisconnect = () => void alert({
    header: 'Disconnect Bluesky?',
    message: 'Automatic posting switches off until the account is connected again.',
    buttons: [
      { text: 'Cancel', role: 'cancel' },
      { text: 'Disconnect', role: 'destructive', handler: () => { void run('disconnect', blueskyDisconnect, 'Disconnected.'); } },
    ],
  });

  return (
    <div className="screen fade-up" style={{ gap: 22, maxWidth: 720 }}>
      <div className={css.pageHead}>
        <div className="eyebrow">Administration</div>
        <PageTitle icon={megaphoneOutline} tone="violet" title="Bluesky" />
        <p className="body" style={{ margin: 0 }}>Horoscope, tarot and numerology posts with their cards, on random rotations. No post goes out within 15 minutes of another.</p>
      </div>

      {section('deck', 'BlueDeck', (
        <IonList lines="full" className={css.menuList}>
          <IonItem href="/deck" detail lines="none">
            <IonLabel className="ion-text-wrap">
              <h3>Open BlueDeck</h3>
              <p>Read, reply and schedule posts across several Bluesky accounts in columns. Best on a wide screen.</p>
            </IonLabel>
          </IonItem>
        </IonList>
      ))}

      {section('account', 'Account', s.connected ? (
        <IonList lines="full" className={css.menuList}>
          <IonItem>
            <IonLabel className="ion-text-wrap">
              <h3>@{s.handle}</h3>
              {s.connectedAt && <p>Connected {when(s.connectedAt)}</p>}
              {s.lastError && <IonText color="danger"><p role="alert">{s.lastError}</p></IonText>}
            </IonLabel>
          </IonItem>
          <IonItem lines="none">
            <IonButton slot="start" fill="outline" disabled={!!busy} onClick={() => void run('check', async () => { const r = await blueskyCheck(); app.showToast(`Connected as @${r.handle}.`); })}>Check</IonButton>
            <IonButton slot="end" fill="clear" color="danger" disabled={!!busy} onClick={confirmDisconnect}>Disconnect</IonButton>
          </IonItem>
        </IonList>
      ) : (
        <IonList lines="full" className={css.menuList}>
          <IonItem>
            <IonInput label="Handle or email" labelPlacement="stacked" autocomplete="username" value={identifier} onIonInput={e => setIdentifier(String(e.detail.value ?? ''))} />
          </IonItem>
          <IonItem>
            <IonInput label="App password" labelPlacement="stacked" type="password" autocomplete="off" value={password} onIonInput={e => setPassword(String(e.detail.value ?? ''))} />
          </IonItem>
          <IonItem lines="none">
            <IonButton slot="end" disabled={!!busy || !identifier.trim() || !password} onClick={() => void run('connect', async () => { await blueskyConnect(identifier.trim(), password); setPassword(''); }, 'Connected.')}>Connect</IonButton>
          </IonItem>
        </IonList>
      ), s.connected ? undefined : 'Use an app password from Bluesky (Settings › Privacy and security › App passwords). It is used once to sign in and is not stored.')}

      {section('auto', 'Automatic posts', (
        <div className="stack" style={{ gap: 12 }}>
          <IonList lines="full" className={css.menuList}>
            <IonItem lines="none">
              <IonToggle checked={s.enabled} disabled={!s.connected || !!busy} onIonChange={e => void run('enabled', () => blueskySettings({ enabled: e.detail.checked }))}>Post automatically</IonToggle>
            </IonItem>
          </IonList>
          {KINDS.map(k => (
            <IonList key={k} lines="full" className={css.menuList} aria-label={`${KIND_NAMES[k]} posts`}>
              <IonItem>
                <IonToggle checked={s.kinds[k].on} disabled={!!busy} onIonChange={e => void run(`${k}-on`, () => blueskySettings({ kinds: { [k]: { on: e.detail.checked } } }))}>
                  <IonLabel className="ion-text-wrap"><h3>{KIND_NAMES[k]}</h3><p>{KIND_NOTES[k]}</p></IonLabel>
                </IonToggle>
              </IonItem>
              <IonItem lines="none">
                <IonSelect label={`${KIND_NAMES[k]} posts a day`} interface="popover" value={s.kinds[k].perDay} disabled={!!busy || !s.kinds[k].on}
                  onIonChange={e => void run(`${k}-perDay`, () => blueskySettings({ kinds: { [k]: { perDay: Number(e.detail.value) } } }))}>
                  {[1, 2, 3, 4, 5, 6].map(n => <IonSelectOption key={n} value={n}>{n}</IonSelectOption>)}
                </IonSelect>
              </IonItem>
            </IonList>
          ))}
        </div>
      ), 'The next seven UTC days are planned at random times, at least 15 minutes from every other post. Switching posting or a kind off removes its planned posts; a new posts a day re-plans that kind from tomorrow.')}

      {section('manual', 'Post by hand', (
        <div className="stack" style={{ gap: 12 }}>
          <IonSegment mode="ios" className="pill-segment" value={kind} aria-label="Kind of post" onIonChange={e => { setKind(e.detail.value as PostKind); clearPreview(); }}>
            {KINDS.map(k => <IonSegmentButton key={k} value={k}><IonLabel>{KIND_NAMES[k]}</IonLabel></IonSegmentButton>)}
          </IonSegment>
          {kind === 'horoscope' && (
            <IonList lines="full" className={css.menuList}>
              <IonItem>
                <IonSelect label="Sign" interface="popover" value={sign} onIonChange={e => { setSign(String(e.detail.value)); clearPreview(); }}>
                  {SIGN_SLUGS.map(x => <IonSelectOption key={x} value={x}>{name(x)}</IonSelectOption>)}
                </IonSelect>
              </IonItem>
              <IonItem lines="none">
                <IonSegment mode="ios" className="pill-segment" value={period} aria-label="Period" onIonChange={e => { setPeriod(e.detail.value as 'daily' | 'weekly'); clearPreview(); }}>
                  <IonSegmentButton value="daily"><IonLabel>Daily</IonLabel></IonSegmentButton>
                  <IonSegmentButton value="weekly"><IonLabel>Weekly</IonLabel></IonSegmentButton>
                </IonSegment>
              </IonItem>
            </IonList>
          )}
          {kind === 'tarot' && (
            <IonList lines="full" className={css.menuList}>
              <IonItem>
                <IonSelect label="Deck" interface="popover" value={deck} onIonChange={e => { setDeck(String(e.detail.value)); clearPreview(); }}>
                  <IonSelectOption value={RANDOM}>Random</IonSelectOption>
                  {TAROT_DECKS.map(x => <IonSelectOption key={x} value={x}>{deckName(x)}</IonSelectOption>)}
                </IonSelect>
              </IonItem>
              <IonItem lines="none">
                <IonSelect label="Card" interface="action-sheet" value={card} onIonChange={e => { setCard(String(e.detail.value)); clearPreview(); }}>
                  <IonSelectOption value={RANDOM}>Random</IonSelectOption>
                  {TAROT_CARDS.map(x => <IonSelectOption key={x} value={x}>{cardName(x)}</IonSelectOption>)}
                </IonSelect>
              </IonItem>
            </IonList>
          )}
          {kind === 'numerology' && (
            <IonList lines="full" className={css.menuList}>
              <IonItem>
                <IonSelect label="Number" interface="popover" value={numType} onIonChange={e => { setNumType(String(e.detail.value)); clearPreview(); }}>
                  <IonSelectOption value={RANDOM}>Random</IonSelectOption>
                  {Object.entries(NUMBER_TYPES).map(([k, v]) => <IonSelectOption key={k} value={k}>{v}</IonSelectOption>)}
                </IonSelect>
              </IonItem>
              <IonItem lines="none">
                <IonSelect label="Value" interface="popover" value={num} onIonChange={e => { setNum(String(e.detail.value)); clearPreview(); }}>
                  <IonSelectOption value={RANDOM}>Random</IonSelectOption>
                  {CORE_NUMBERS.filter(n => !(numType === 'birthday' && n === 33)).map(n => <IonSelectOption key={n} value={String(n)}>{n}</IonSelectOption>)}
                </IonSelect>
              </IonItem>
            </IonList>
          )}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <IonButton fill="outline" disabled={!!busy} onClick={() => void run('preview', showPreview)}>Preview</IonButton>
            <IonButton disabled={!!busy || !s.connected} onClick={confirmPost}>Post now</IonButton>
          </div>
          {preview && (
            <figure className="panel stack" style={{ gap: 10, margin: 0 }}>
              <p className="body" style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{preview.text}</p>
              <img src={`${API_BASE}${preview.image}`} alt={preview.alt} width={1000} height={1500} style={{ width: '100%', maxWidth: 360, height: 'auto', borderRadius: 12 }} />
              <figcaption className="small">Alt text: {preview.alt}</figcaption>
            </figure>
          )}
        </div>
      ))}

      {section('calendar', 'Calendar', (
        <div>
          {calendar === null ? <IonSpinner name="dots" aria-label="Loading the calendar" /> : (
            <BlueskyCalendar month={month} posts={calendar} today={s.today} selected={selected}
              onSelect={setSelected} onMonth={m => { setMonth(m); setSelected(m === s.today.slice(0, 7) ? s.today : `${m}-01`); }} />
          )}
          <h3 className={cal.dayTitle}>{dayTitle(selected)}</h3>
          {(() => {
            const list = (calendar ?? []).filter(p => p.day === selected);
            if (!list.length) return <IonNote className="small">{selected > s.today && !s.enabled ? 'Nothing planned. Switch on automatic posts to plan the week ahead.' : 'No posts on this day.'}</IonNote>;
            return (
              <IonList lines="full" className={css.menuList}>
                {list.map((p, i) => (
                  <IonItem key={p.id} lines={i === list.length - 1 ? 'none' : 'full'}>
                    <span slot="start" className={`${cal.mark} ${cal[p.status]}`} aria-hidden="true">{postGlyph(p)}</span>
                    <IonLabel className="ion-text-wrap">
                      <h3>{p.kind === 'horoscope' ? `${postSubject(p)} · ${p.period === 'daily' ? 'Daily' : 'Weekly'}` : `${KIND_NAMES[p.kind]} · ${postSubject(p)}`}{p.manual ? ' · by hand' : ''}</h3>
                      <p>{utcTime(p.posted_at ?? p.slot_at)} · {STATUS_NAMES[p.status]}</p>
                      {p.error && p.status !== 'posted' && <IonText color="danger"><p>{p.error}</p></IonText>}
                    </IonLabel>
                    {p.post_url && <IonButton slot="end" fill="clear" href={p.post_url} target="_blank" rel="noopener noreferrer">Open</IonButton>}
                    {p.status === 'planned' && <IonButton slot="end" fill="clear" disabled={!!busy || !s.connected} onClick={() => confirmPublish(p)}>Post now</IonButton>}
                    {p.status === 'planned' && <IonButton slot="end" fill="clear" disabled={!!busy} onClick={() => void run(p.id, () => blueskySkip(p.id), 'Skipped.')}>Skip</IonButton>}
                    {(p.status === 'failed' || p.status === 'missed') && <IonButton slot="end" fill="clear" disabled={!!busy || !s.connected} onClick={() => void run(p.id, () => blueskyRetry(p.id), 'Posted.')}>Retry</IonButton>}
                  </IonItem>
                ))}
              </IonList>
            );
          })()}
        </div>
      ))}
    </div>
  );
}
