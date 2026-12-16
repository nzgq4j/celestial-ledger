import {
  IonButton, IonInput, IonItem, IonLabel, IonList, IonNote, IonSegment, IonSegmentButton, IonSelect, IonSelectOption,
  IonSpinner, IonText, IonToggle, useIonAlert,
} from '@ionic/react';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { API_BASE } from '../platform/api';
import {
  blueskyCheck, blueskyConnect, blueskyDisconnect, blueskyPost, blueskyPreview, blueskyRetry, blueskySettings, blueskySkip,
  blueskyCalendar, blueskyStatus, type BlueskyPost, type BlueskyPreview, type BlueskyStatus,
} from '../platform/bluesky';
import { STATUS_NAMES, dayTitle, glyph, monthRange, signName } from '../state/blueskyCalendar';
import { BlueskyCalendar } from './BlueskyCalendar';
import cal from './blueskyCalendar.module.css';
import { useApp } from '../state/store';
import { SIGN_SLUGS } from '../ui/signArt';
import css from './screens.module.css';

// Bluesky posting (administrators only; the server checks the role on every request). English
// only, like the rest of the operator tools. Automatic posts: a few signs a day on a random
// rotation, each the sign's daily horoscope with its card. Manual posts: preview, then post now.

const name = signName;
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
  const [sign, setSign] = useState<string>('aries');
  const [period, setPeriod] = useState<'daily' | 'weekly'>('daily');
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

  const section = (id: string, label: string, children: ReactNode, note?: string) => (
    <section className={css.menuSection} aria-labelledby={`bsky-${id}`}>
      <h2 id={`bsky-${id}`} className={css.menuLabel}>{label}</h2>
      {note && <p className="small" style={{ margin: '0 4px 10px' }}>{note}</p>}
      {children}
    </section>
  );

  if (status === 'loading') return <div className="screen" role="status"><IonSpinner name="dots" aria-label="Loading" /></div>;
  if (status === 'forbidden' || status === 'error') {
    return (
      <div className="screen fade-up stack" style={{ gap: 12, maxWidth: 720 }}>
        <h1 className="h1">Bluesky</h1>
        <p className="body">{status === 'forbidden' ? 'This page is for administrators.' : 'Could not load. Check the connection and try again.'}</p>
        {status === 'error' && <IonButton fill="outline" onClick={() => { setStatus('loading'); void load(); }}>Try again</IonButton>}
      </div>
    );
  }

  const s = status;
  const confirmPost = () => void alert({
    header: 'Post now?',
    message: `${name(sign)} ${period} horoscope goes to @${s.handle ?? 'Bluesky'} now.`,
    buttons: [
      { text: 'Cancel', role: 'cancel' },
      { text: 'Post', handler: () => { void run('post', async () => { const r = await blueskyPost(sign, period); window.open(r.url, '_blank', 'noopener'); }, 'Posted.'); } },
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
        <h1 className="h1">Bluesky</h1>
        <p className="body" style={{ margin: 0 }}>Daily horoscope posts with their cards, for a few signs a day on a random rotation.</p>
      </div>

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
        <IonList lines="full" className={css.menuList}>
          <IonItem>
            <IonToggle checked={s.enabled} disabled={!s.connected || !!busy} onIonChange={e => void run('enabled', () => blueskySettings({ enabled: e.detail.checked }))}>Post automatically</IonToggle>
          </IonItem>
          <IonItem lines="none">
            <IonSelect label="Posts a day" interface="popover" value={s.perDay} disabled={!!busy} onIonChange={e => void run('perDay', () => blueskySettings({ perDay: Number(e.detail.value) }))}>
              {[1, 2, 3, 4, 5, 6].map(n => <IonSelectOption key={n} value={n}>{n}</IonSelectOption>)}
            </IonSelect>
          </IonItem>
        </IonList>
      ), 'The next seven UTC days are planned at random times, for signs not yet posted in the current round of twelve. Switching off removes the planned posts; a new posts a day re-plans the days after today.')}

      {section('manual', 'Post by hand', (
        <div className="stack" style={{ gap: 12 }}>
          <IonList lines="full" className={css.menuList}>
            <IonItem>
              <IonSelect label="Sign" interface="popover" value={sign} onIonChange={e => { setSign(String(e.detail.value)); setPreview(null); }}>
                {SIGN_SLUGS.map(x => <IonSelectOption key={x} value={x}>{name(x)}</IonSelectOption>)}
              </IonSelect>
            </IonItem>
            <IonItem lines="none">
              <IonSegment mode="ios" className="pill-segment" value={period} aria-label="Period" onIonChange={e => { setPeriod(e.detail.value as 'daily' | 'weekly'); setPreview(null); }}>
                <IonSegmentButton value="daily"><IonLabel>Daily</IonLabel></IonSegmentButton>
                <IonSegmentButton value="weekly"><IonLabel>Weekly</IonLabel></IonSegmentButton>
              </IonSegment>
            </IonItem>
          </IonList>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <IonButton fill="outline" disabled={!!busy} onClick={() => void run('preview', async () => setPreview(await blueskyPreview(sign, period)))}>Preview</IonButton>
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
                    <span slot="start" className={`${cal.mark} ${cal[p.status]}`} aria-hidden="true">{glyph(p.sign)}</span>
                    <IonLabel className="ion-text-wrap">
                      <h3>{name(p.sign)} · {p.period === 'daily' ? 'Daily' : 'Weekly'}{p.manual ? ' · by hand' : ''}</h3>
                      <p>{utcTime(p.posted_at ?? p.slot_at)} · {STATUS_NAMES[p.status]}</p>
                      {p.error && p.status !== 'posted' && <IonText color="danger"><p>{p.error}</p></IonText>}
                    </IonLabel>
                    {p.post_url && <IonButton slot="end" fill="clear" href={p.post_url} target="_blank" rel="noopener noreferrer">Open</IonButton>}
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
