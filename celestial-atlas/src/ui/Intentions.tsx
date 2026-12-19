// Personal intentions: the sheet to set and look after one, the compact Today section, the
// buttons readings show, and the list on the More page. Connections are suggested from shared
// themes only; the member decides whether to save or dismiss each one. Nothing here scores a
// person or predicts whether an intention will be fulfilled.
import { IonButton, IonCard, IonCardContent, IonIcon, IonToggle, useIonActionSheet, useIonAlert } from '@ionic/react';
import {
  addCircleOutline, addOutline, checkmarkCircleOutline, chevronForward, checkmarkDoneOutline, createOutline, ellipsisHorizontal, flag, flagOutline,
  leafOutline, linkOutline, pauseOutline, refreshOutline, trashOutline,
} from 'ionicons/icons';
import { useMemo, useState, type ReactNode } from 'react';
import { fill, useContent, useStrings, type Strings } from '../i18n';
import {
  DURATIONS, MAX_THEMES, STATEMENT_MAX, THEMES, allowedActions, connectionsFor, cyclePosition, draftProblem, linkedTo,
  localDay, periodEnd, refThemes, reviewDue, startOf, suggestThemes, timeline, todayIso,
  type Action, type Candidate, type Duration, type Intention, type ReadingRef, type Theme,
} from '../state/intentions';
import { useApp } from '../state/store';
import { BottomSheet, SheetSection } from './BottomSheet';
import { sectionCss as sc } from './sectionCss';
import { Section } from './SectionHead';
import { refLabel } from './intentionLabels';
import { LinkDetailSheet } from './intentionDetails';
import { linkSummary } from './intentionSummary';
import css from './Intentions.module.css';

type S = Strings['intentions'];

/* ---------- Labels ---------- */

const themeList = (themes: Theme[], s: S) => themes.map(t => s.themeNames[t]).join(', ');
const shortDate = (iso: string, locale: string) => startOf(localDay(iso)).toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' });

/** Elapsed time in the period, as a bar and words (never a score). */
function Progress({ i, today, s }: { i: Intention; today: string; s: S }) {
  const c = useContent();
  const pos = cyclePosition(i, today);
  if (!pos) return <p className={css.meta}>{fill(s.openEnded, { date: shortDate(i.startsOn, c.locale) })}</p>;
  return (
    <div className={css.field}>
      <div className={css.spread}>
        <span className={css.meta}>{fill(s.dayOf, pos)}</span>
        <span className={css.meta}>{fill(s.period, { start: shortDate(i.startsOn, c.locale), end: shortDate(i.endsOn!, c.locale) })}</span>
      </div>
      <div className={css.bar} role="img" aria-label={fill(s.dayOf, pos)}>
        <div className={css.barFill} style={{ width: `${Math.round((pos.day / pos.total) * 100)}%` }} />
      </div>
    </div>
  );
}

function ThemePicker({ value, onChange, s }: { value: Theme[]; onChange: (t: Theme[]) => void; s: S }) {
  return (
    <div className={css.chips} role="group" aria-label={s.themes}>
      {THEMES.map(t => {
        const on = value.includes(t);
        return (
          <button key={t} type="button" className={css.chip} aria-pressed={on} disabled={!on && value.length >= MAX_THEMES}
            onClick={() => onChange(on ? value.filter(x => x !== t) : [...value, t])}>{s.themeNames[t]}</button>
        );
      })}
    </div>
  );
}

/* ---------- Setting an intention ---------- */

function NewIntention({ origin, onDone }: { origin: ReadingRef | null; onDone: () => void }) {
  const app = useApp();
  const strings = useStrings();
  const c = useContent();
  const s = strings.intentions;
  const today = todayIso(app.now);
  const [statement, setStatement] = useState('');
  const [description, setDescription] = useState('');
  const [themes, setThemes] = useState<Theme[]>(() => suggestThemes(origin));
  const [duration, setDuration] = useState<Duration>('lunar_cycle');
  const [customEnd, setCustomEnd] = useState('');
  const [reviewOn, setReviewOn] = useState('');
  const [notify, setNotify] = useState(true);
  const [reflection, setReflection] = useState('');
  const [problem, setProblem] = useState<keyof S['problems'] | null>(null);
  const [busy, setBusy] = useState(false);
  const computedEnd = useMemo(() => periodEnd(duration, startOf(today)), [duration, today]);
  const endsOn = duration === 'custom' ? (customEnd || null) : computedEnd;

  const submit = async () => {
    const draft = { statement, description, themes, origin, duration, endsOn, reviewOn: reviewOn || null, notify };
    const p = draftProblem(draft, today);
    setProblem(p);
    if (p) return;
    setBusy(true);
    const created = await app.createIntention(draft);
    if (created && reflection.trim()) await app.addReflection(created.id, fill(s.reflectionTitle, { statement: created.statement }), reflection.trim());
    setBusy(false);
    if (created) onDone();
  };

  return (
    <div className={css.form}>
      {origin && <p className={css.meta}>{fill(s.origin, { reading: refLabel(origin, c, strings) })}</p>}
      <label className={css.field}>
        <span className={css.label}>{s.statement}</span>
        <textarea className={css.input} rows={2} maxLength={STATEMENT_MAX} value={statement} onChange={e => setStatement(e.target.value)} placeholder={s.statementHint} />
      </label>
      <div className={css.field}>
        <span className={css.label} id="intention-themes">{s.themes}</span>
        <p className={css.hint}>{s.themesHint}</p>
        <ThemePicker value={themes} onChange={setThemes} s={s} />
      </div>
      <label className={css.field}>
        <span className={css.label}>{s.duration}</span>
        <select className={css.input} value={duration} onChange={e => setDuration(e.target.value as Duration)}>
          {DURATIONS.map(d => <option key={d} value={d}>{s.durations[d]}</option>)}
        </select>
        {duration !== 'custom' && computedEnd && <span className={css.hint}>{fill(s.endsOn, { date: shortDate(computedEnd, c.locale) })}</span>}
      </label>
      {duration === 'custom' && (
        <label className={css.field}>
          <span className={css.label}>{s.endDate}</span>
          <input className={css.input} type="date" min={today} value={customEnd} onChange={e => setCustomEnd(e.target.value)} />
        </label>
      )}
      <label className={css.field}>
        <span className={css.label}>{s.reviewDate}</span>
        <input className={css.input} type="date" min={today} value={reviewOn} onChange={e => setReviewOn(e.target.value)} />
        <span className={css.hint}>{s.reviewHint}</span>
      </label>
      <IonToggle checked={notify} onIonChange={e => setNotify(e.detail.checked)} labelPlacement="start" justify="space-between">{s.notify}</IonToggle>
      <label className={css.field}>
        <span className={css.label}>{s.description}</span>
        <textarea className={css.input} rows={3} maxLength={2000} value={description} onChange={e => setDescription(e.target.value)} />
      </label>
      <label className={css.field}>
        <span className={css.label}>{s.firstReflection}</span>
        <textarea className={css.input} rows={3} maxLength={20000} value={reflection} onChange={e => setReflection(e.target.value)} placeholder={s.reflectionPlaceholder} />
        <span className={css.hint}>{s.firstReflectionHint}</span>
      </label>
      {problem && <p className={css.error} role="alert">{s.problems[problem]}</p>}
      <IonButton expand="block" className={sc.cta} disabled={busy} onClick={() => void submit()}>{s.save}</IonButton>
    </div>
  );
}

/* ---------- Looking after an intention ---------- */

function Edit({ i, onDone }: { i: Intention; onDone: () => void }) {
  const app = useApp();
  const strings = useStrings();
  const s = strings.intentions;
  const today = todayIso(app.now);
  const [statement, setStatement] = useState(i.statement);
  const [description, setDescription] = useState(i.description ?? '');
  const [themes, setThemes] = useState<Theme[]>(i.themes);
  const [endsOn, setEndsOn] = useState(i.endsOn ?? '');
  const [reviewOn, setReviewOn] = useState(i.reviewOn ?? '');
  const [notify, setNotify] = useState(i.notify);
  const [problem, setProblem] = useState<keyof S['problems'] | null>(null);
  const submit = async () => {
    const draft = { statement, description, themes, origin: null, duration: i.endsOn ? 'custom' as const : 'open' as const, endsOn: endsOn || null, reviewOn: reviewOn || null, notify };
    const p = draftProblem(draft, i.startsOn);
    setProblem(p);
    if (p) return;
    // A new wording is a revision; anything else is an edit.
    const action: Action = statement.trim() !== i.statement ? 'revised' : 'edited';
    const ok = await app.changeIntention(i.id, {
      statement, description: description || null, themes, endsOn: i.endsOn ? endsOn : null, reviewOn: reviewOn || null, notify,
    }, action);
    if (ok) onDone();
  };
  return (
    <div className={css.form}>
      <label className={css.field}>
        <span className={css.label}>{s.statement}</span>
        <textarea className={css.input} rows={2} maxLength={STATEMENT_MAX} value={statement} onChange={e => setStatement(e.target.value)} />
      </label>
      <div className={css.field}>
        <span className={css.label}>{s.themes}</span>
        <ThemePicker value={themes} onChange={setThemes} s={s} />
      </div>
      {i.endsOn && (
        <label className={css.field}>
          <span className={css.label}>{s.endDate}</span>
          <input className={css.input} type="date" min={i.startsOn} value={endsOn} onChange={e => setEndsOn(e.target.value)} />
        </label>
      )}
      <label className={css.field}>
        <span className={css.label}>{s.reviewDate}</span>
        <input className={css.input} type="date" min={today} value={reviewOn} onChange={e => setReviewOn(e.target.value)} />
      </label>
      <IonToggle checked={notify} onIonChange={e => setNotify(e.detail.checked)} labelPlacement="start" justify="space-between">{s.notify}</IonToggle>
      <label className={css.field}>
        <span className={css.label}>{s.description}</span>
        <textarea className={css.input} rows={3} maxLength={2000} value={description} onChange={e => setDescription(e.target.value)} />
      </label>
      {problem && <p className={css.error} role="alert">{s.problems[problem]}</p>}
      <div className={css.actions}>
        <IonButton className={sc.cta} onClick={() => void submit()}>{s.saveChanges}</IonButton>
        <IonButton fill="outline" onClick={onDone}>{s.cancel}</IonButton>
      </div>
    </div>
  );
}

function Continue({ i, onDone }: { i: Intention; onDone: () => void }) {
  const app = useApp();
  const s = useStrings().intentions;
  const c = useContent();
  const today = todayIso(app.now);
  const [duration, setDuration] = useState<Duration>(i.duration === 'open' || i.duration === 'custom' ? 'lunar_cycle' : i.duration);
  const [customEnd, setCustomEnd] = useState('');
  // A new period from today, worked out the same way as when it was set.
  const end = duration === 'custom' ? customEnd || null : periodEnd(duration, startOf(today));
  const options = DURATIONS.filter(d => d !== 'open');
  const submit = async () => {
    if (!end || end < today) return;
    if (await app.changeIntention(i.id, { endsOn: end, reviewOn: end }, 'continued')) onDone();
  };
  return (
    <div className={css.form}>
      <label className={css.field}>
        <span className={css.label}>{s.continueTitle}</span>
        <select className={css.input} value={duration} onChange={e => setDuration(e.target.value as Duration)}>
          {options.map(d => <option key={d} value={d}>{s.durations[d]}</option>)}
        </select>
      </label>
      {duration === 'custom' && <input className={css.input} type="date" min={today} value={customEnd} onChange={e => setCustomEnd(e.target.value)} aria-label={s.endDate} />}
      {end && <span className={css.hint}>{fill(s.endsOn, { date: shortDate(end, c.locale) })}</span>}
      <div className={css.actions}>
        <IonButton className={sc.cta} disabled={!end} onClick={() => void submit()}>{s.continueSave}</IonButton>
        <IonButton fill="outline" onClick={onDone}>{s.cancel}</IonButton>
      </div>
    </div>
  );
}

function Reflect({ i, onDone }: { i: Intention; onDone: () => void }) {
  const app = useApp();
  const s = useStrings().intentions;
  const [prompt, setPrompt] = useState(0);
  const [body, setBody] = useState('');
  const submit = async () => {
    if (!body.trim()) return;
    const text = `${s.reflectPrompts[prompt]}\n\n${body.trim()}`;
    if (await app.addReflection(i.id, fill(s.reflectionTitle, { statement: i.statement }), text)) onDone();
  };
  return (
    <div className={css.form}>
      <div className={css.chips} role="radiogroup" aria-label={s.reflect}>
        {s.reflectPrompts.map((p, n) => (
          <button key={n} type="button" role="radio" aria-checked={prompt === n} aria-pressed={prompt === n} className={css.chip} onClick={() => setPrompt(n)}>{p}</button>
        ))}
      </div>
      <textarea className={css.input} rows={5} maxLength={20000} value={body} onChange={e => setBody(e.target.value)} placeholder={s.reflectionPlaceholder} aria-label={s.reflectPrompts[prompt]} />
      <div className={css.actions}>
        <IonButton className={sc.cta} disabled={!body.trim()} onClick={() => void submit()}>{s.saveReflection}</IonButton>
        <IonButton fill="outline" onClick={onDone}>{s.cancel}</IonButton>
      </div>
    </div>
  );
}

function Timeline({ i }: { i: Intention }) {
  const app = useApp();
  const strings = useStrings();
  const c = useContent();
  const s = strings.intentions;
  const items = timeline(i, todayIso(app.now));
  const entry = (id: string | null) => (id ? app.journal.find(e => e.remoteId === id || String(e.id) === id) : undefined);
  const [openLink, setOpenLink] = useState<string | null>(null);
  const openJournal = (id: number) => { setOpenLink(null); app.closeIntention(); app.setUi({ openEntry: id }); app.setAccountTab('journal'); app.go('profile'); };
  const shown = i.links.find(l => l.id === openLink) ?? null;
  const shownEntry = shown?.kind === 'journal' ? entry(shown.journalEntryId) : undefined;
  return (
    <>
    <ol className={css.timeline}>
      {items.map((t, n) => {
        if (t.kind === 'history') {
          const old = t.item.detail.statement;
          return (
            <li key={n} className={css.event}>
              <span className={css.eventTitle}>{s.history[t.item.action]}</span>
              <span className={css.meta}>{shortDate(t.at, c.locale)}</span>
              {t.item.action === 'revised' && typeof old === 'string' && <p className={css.eventBody}>{fill(s.revisedFrom, { text: old })}</p>}
            </li>
          );
        }
        if (t.kind === 'link') {
          const link = t.link;
          const journalEntry = link.kind === 'journal' ? entry(link.journalEntryId) : undefined;
          const summary = linkSummary(link, c, strings, journalEntry);
          return (
            <li key={n} className={`${css.event} ${css.eventLink}`} data-link-kind={link.kind}>
              <span className={css.eventTitle}>{link.kind === 'journal' ? s.linkKinds.journal : refLabel(link.ref, c, strings)}</span>
              <span className={css.meta}>{shortDate(t.at, c.locale)}{link.themes.length ? ` · ${themeList(link.themes, s)}` : ''}</span>
              {summary && <p className={css.eventBody} data-link-summary>{summary}</p>}
              <div className={css.eventActions}>
                <button type="button" className={`${css.textButton} ${css.textViolet}`} onClick={() => setOpenLink(link.id)} aria-haspopup="dialog">
                  {s.details}<IonIcon icon={chevronForward} aria-hidden="true" />
                </button>
                {journalEntry && <button type="button" className={css.textButton} onClick={() => openJournal(journalEntry.id)}>{s.openJournal}</button>}
                <button type="button" className={`${css.textButton} ${css.textMuted}`} onClick={() => void app.unlinkReading(i.id, link.id)}>{s.remove}</button>
              </div>
            </li>
          );
        }
        return (
          <li key={n} className={`${css.event} ${css.eventUpcoming}`}>
            <span className={css.eventTitle}>{s.upcoming[t.what]}</span>
            <span className={css.meta}>{shortDate(t.at, c.locale)}</span>
          </li>
        );
      })}
    </ol>
    <LinkDetailSheet link={shown} entry={shownEntry} open={shown !== null} onClose={() => setOpenLink(null)}
      dateLabel={shown ? shortDate(shown.createdAt, c.locale) : ''} themes={shown ? themeList(shown.themes, s) : ''}
      onOpenJournal={shownEntry ? () => openJournal(shownEntry.id) : undefined} />
    </>
  );
}

function Detail({ i }: { i: Intention }) {
  const app = useApp();
  const strings = useStrings();
  const c = useContent();
  const s = strings.intentions;
  const [alert] = useIonAlert();
  const [sheet] = useIonActionSheet();
  const [mode, setMode] = useState<'view' | 'edit' | 'continue' | 'reflect'>('view');
  const today = todayIso(app.now);
  const allowed = allowedActions(i.status);
  const ask = (message: string, label: string, run: () => void, destructive = false) => void alert({
    message, buttons: [{ text: s.cancel, role: 'cancel' }, { text: label, role: destructive ? 'destructive' : undefined, handler: run }],
  });
  const tone = i.status === 'active' ? css.tagTeal : i.status === 'paused' ? css.tagAmber : '';

  if (mode === 'edit') return <Edit i={i} onDone={() => setMode('view')} />;
  if (mode === 'continue') return <Continue i={i} onDone={() => setMode('view')} />;
  if (mode === 'reflect') return <Reflect i={i} onDone={() => setMode('view')} />;
  const open = i.status === 'active' || i.status === 'paused';
  const change = (action: Action) => void app.changeIntention(i.id, {}, action);
  const deleteButton = { text: s.actions.delete, role: 'destructive', handler: () => ask(s.confirmDelete, s.actions.delete, () => void app.deleteIntention(i.id), true) };
  // Everything but Reflect (and Resume) sits in one menu, grouped: change it, then close it, then delete.
  const item = (text: string, icon: string, handler: () => void, cssClass = 'menu-item') => ({ text, icon, handler, cssClass });
  const more = () => void sheet({
    header: i.statement,
    cssClass: 'atlas-menu',
    buttons: [
      ...(allowed.includes('edited') ? [item(s.actions.edit, createOutline, () => setMode('edit'))] : []),
      ...(allowed.includes('continued') ? [item(s.actions.continue, refreshOutline, () => setMode('continue'))] : []),
      ...(allowed.includes('reviewed') && reviewDue(i, today) ? [item(s.actions.review, checkmarkDoneOutline, () => change('reviewed'))] : []),
      ...(allowed.includes('paused') ? [item(s.actions.pause, pauseOutline, () => change('paused'))] : []),
      ...(allowed.includes('completed') ? [item(s.actions.complete, checkmarkCircleOutline, () => ask(s.confirmComplete, s.actions.complete, () => change('completed')), 'menu-item menu-break')] : []),
      ...(allowed.includes('released') ? [item(s.actions.release, leafOutline, () => ask(s.confirmRelease, s.actions.release, () => change('released')), allowed.includes('completed') ? 'menu-item' : 'menu-item menu-break')] : []),
      { ...deleteButton, icon: trashOutline, cssClass: 'menu-item menu-break' },
      { text: s.cancel, role: 'cancel', cssClass: 'menu-cancel' },
    ],
  });
  return (
    <div className={css.detail}>
      <div className={css.tags}>
        <span className={`${css.tag} ${tone}`}>{s.status[i.status]}</span>
        {reviewDue(i, today) && <span className={`${css.tag} ${css.tagAmber}`}>{s.reviewDue}</span>}
        {i.themes.map(t => <span key={t} className={css.tag}>{s.themeNames[t]}</span>)}
      </div>
      {open && <Progress i={i} today={today} s={s} />}
      {i.reviewOn && open && <p className={css.meta}>{fill(s.reviewOn, { date: shortDate(i.reviewOn, c.locale) })}</p>}
      {i.description && <p className={sc.text} style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{i.description}</p>}
      {i.origin && <p className={css.meta}>{fill(s.origin, { reading: refLabel(i.origin, c, strings) })}</p>}

      {allowed.length > 0 ? (
        <div className={css.toolbar}>
          <IonButton size="small" className={`${sc.cta} ${css.reflectButton}`} onClick={() => setMode('reflect')}>{s.reflect}</IonButton>
          {allowed.includes('resumed') && <IonButton size="small" fill="outline" onClick={() => change('resumed')}>{s.actions.resume}</IonButton>}
          <IonButton size="small" fill="outline" className={css.moreButton} onClick={more} aria-label={s.actions.more} aria-haspopup="menu">
            <IonIcon slot="icon-only" aria-hidden="true" icon={ellipsisHorizontal} />
          </IonButton>
        </div>
      ) : (
        <div className={css.toolbar}>
          <IonButton size="small" fill="clear" color="danger" onClick={() => deleteButton.handler()}>{s.actions.delete}</IonButton>
        </div>
      )}

      <SheetSection label={s.timeline}>
        <Timeline i={i} />
      </SheetSection>
    </div>
  );
}

/** The one intention sheet, opened from anywhere through the store. */
export function IntentionSheetHost() {
  const app = useApp();
  const s = useStrings().intentions;
  const sheet = app.intentionSheet;
  const current = sheet?.mode === 'view' ? app.intentions.find(i => i.id === sheet.id) ?? null : null;
  const open = sheet !== null && (sheet.mode === 'new' || current !== null);
  // A fresh form each time the sheet opens.
  const key = sheet ? (sheet.mode === 'new' ? `new:${JSON.stringify(sheet.origin)}` : `view:${sheet.id}`) : 'closed';
  return (
    <BottomSheet full open={open} onClose={app.closeIntention} kicker={s.kicker} title={sheet?.mode === 'new' ? s.newTitle : current?.statement ?? ''}>
      {sheet?.mode === 'new' && <NewIntention key={key} origin={sheet.origin} onDone={app.closeIntention} />}
      {current && <Detail key={key} i={current} />}
    </BottomSheet>
  );
}

/* ---------- On readings ---------- */

/**
 * "Set an intention" and, when the member has active intentions, "Connect to an intention" for
 * the reading on screen. Shows which intentions it is already connected to.
 */
export function IntentionActions({ reading }: { reading: ReadingRef }) {
  const app = useApp();
  const strings = useStrings();
  const s = strings.intentions;
  const [sheet] = useIonActionSheet();
  const linked = linkedTo(app.intentions, reading);
  // Active intentions this reading can still be connected to.
  const open = app.intentions.filter(i => i.status === 'active' && !linked.some(l => l.id === i.id));
  const setNew = () => app.openIntention({ mode: 'new', origin: reading });
  // One quiet button: it sets an intention, or offers set and connect when there is a choice.
  const choose = () => {
    if (!open.length) return setNew();
    void sheet({
      header: s.connectHeader,
      cssClass: 'atlas-menu atlas-menu-kicker',
      buttons: [
        ...open.map(i => ({
          text: i.statement, icon: linkOutline, cssClass: 'menu-item menu-connect',
          htmlAttributes: { 'aria-label': fill(s.connectTo, { statement: i.statement }) },
          handler: () => void app.linkReading(i.id, reading, refThemes(reading).slice(0, 5), 'saved'),
        })),
        { text: s.set, icon: addCircleOutline, cssClass: 'menu-item menu-new menu-break', handler: setNew },
        { text: s.cancel, role: 'cancel', cssClass: 'menu-cancel' },
      ],
    });
  };
  return (
    <div className={css.readingIntent}>
      {linked.map(i => (
        <button key={i.id} type="button" className={css.linkedChip} onClick={() => app.openIntention({ mode: 'view', id: i.id })}
          aria-label={fill(s.connectedTo, { list: i.statement })}>
          <IonIcon aria-hidden="true" icon={flag} />
          <span className={css.linkedText}>{i.statement}</span>
        </button>
      ))}
      <button type="button" className={css.intentButton} onClick={choose} aria-haspopup={open.length ? 'menu' : undefined}>
        <IonIcon aria-hidden="true" icon={linked.length ? addOutline : flagOutline} />
        {open.length ? s.menu : s.set}
      </button>
    </div>
  );
}

/* ---------- Today ---------- */

/** One suggested connection, as a single line: why it was suggested, then save or dismiss. */
function ConnectionLine({ intention, candidate, shared }: { intention: Intention; candidate: Candidate; shared: Theme[] }) {
  const app = useApp();
  const strings = useStrings();
  const c = useContent();
  const s = strings.intentions;
  const why = fill(s.connection, { source: refLabel(candidate.ref, c, strings), themes: themeList(shared, s), statement: intention.statement });
  return (
    <div className={css.stripConnection}>
      <IonIcon aria-hidden="true" icon={linkOutline} className={css.stripConnectionIcon} />
      <p><span className="sr-only">{s.connectionTitle}: </span>{why}</p>
      <div className={css.eventActions}>
        <button type="button" className={css.textButton} onClick={() => void app.linkReading(intention.id, candidate.ref, shared, 'saved')}>{s.saveConnection}</button>
        <button type="button" className={`${css.textButton} ${css.textMuted}`} onClick={() => void app.linkReading(intention.id, candidate.ref, shared, 'dismissed')}>{s.dismiss}</button>
      </div>
    </div>
  );
}

/**
 * A quiet strip on Today, below the day's readings: each active intention on one line with its
 * elapsed time, and at most one suggested connection. Nothing shows until an intention is set;
 * readings and More › Intentions are where one is set.
 */
export function IntentionsToday({ candidates }: { candidates: Candidate[] }) {
  const app = useApp();
  const s = useStrings().intentions;
  const today = todayIso(app.now);
  const all = app.intentions.filter(i => i.status === 'active');
  const active = all.slice(0, 3);
  if (active.length === 0) return null;
  // One suggestion at most on Today: the intention and reading sharing the most themes.
  const best = active
    .flatMap(i => candidates.map(cand => ({ i, m: connectionsFor([i], cand)[0] })))
    .filter(x => x.m)
    .sort((a, b) => b.m!.shared.length - a.m!.shared.length)[0];
  return (
    <Section icon={flagOutline} tone="teal" title={s.todayTitle}
      action={all.length > active.length ? (
        <button type="button" className={`${css.textButton} ${css.textMuted}`} onClick={() => { app.setAccountTab('intentions'); app.go('profile'); }}>
          {fill(s.moreCount, { n: all.length - active.length })}
        </button>
      ) : undefined}>
      <div className={css.strip}>
        {active.map(i => {
          const pos = cyclePosition(i, today);
          return (
            <button key={i.id} type="button" className={css.stripItem} onClick={() => app.openIntention({ mode: 'view', id: i.id })}>
              <span className={css.stripTitle}>{i.statement}</span>
              <span className={css.stripMeta}>
                {reviewDue(i, today) ? s.reviewDue : pos ? fill(s.dayOf, pos) : s.durations.open}
              </span>
              {pos && <span className={css.stripBar} aria-hidden="true"><span style={{ width: `${Math.round((pos.day / pos.total) * 100)}%` }} /></span>}
            </button>
          );
        })}
        {best && <ConnectionLine intention={best.i} candidate={best.m!.candidate} shared={best.m!.shared} />}
      </div>
    </Section>
  );
}

/** Intentions that start, end or come up for review on a calendar day, as rows like Today's strip. */
export function IntentionDayRows({ marks }: { marks: { intention: Intention; what: 'start' | 'end' | 'review' }[] }) {
  const app = useApp();
  const s = useStrings().intentions;
  const today = todayIso(app.now);
  return (
    <div className={css.stripPlain}>
      {marks.map(({ intention: i, what }) => {
        const pos = cyclePosition(i, today);
        return (
          <button key={`${i.id}${what}`} type="button" className={css.stripItem} data-intention-mark={what} onClick={() => app.openIntention({ mode: 'view', id: i.id })}>
            <span className={css.stripTitle}>{i.statement}</span>
            <span className={css.stripMeta}>{s.calendar[what]}</span>
            {pos && i.status === 'active' && <span className={css.stripBar} aria-hidden="true"><span style={{ width: `${Math.round((pos.day / pos.total) * 100)}%` }} /></span>}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- More › Intentions ---------- */

function Group({ title, items, children }: { title: string; items: Intention[]; children?: ReactNode }) {
  const app = useApp();
  const s = useStrings().intentions;
  const today = todayIso(app.now);
  if (!items.length) return null;
  return (
    <section className="stack" style={{ gap: 10 }} aria-label={title}>
      <h3 className={css.label} style={{ margin: 0 }}>{title}</h3>
      {items.map(i => (
        <button key={i.id} type="button" className={css.item} onClick={() => app.openIntention({ mode: 'view', id: i.id })}>
          <h4 className={css.itemTitle}>{i.statement}</h4>
          <div className={css.row}>
            <span className={css.tag}>{s.status[i.status]}</span>
            {reviewDue(i, today) && <span className={`${css.tag} ${css.tagAmber}`}>{s.reviewDue}</span>}
            {i.themes.slice(0, 3).map(t => <span key={t} className={css.meta}>{s.themeNames[t]}</span>)}
          </div>
          {(i.status === 'active' || i.status === 'paused') && <Progress i={i} today={today} s={s} />}
        </button>
      ))}
      {children}
    </section>
  );
}

/** Intentions on the More page: active, paused and closed, each opening its sheet and timeline. */
export function IntentionsPanel() {
  const app = useApp();
  const s = useStrings().intentions;
  const { intentions } = app;
  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className={css.spread}>
        <h2 className={sc.cardTitle} style={{ margin: 0 }}>{s.section}</h2>
        <IonButton size="small" className={sc.cta} onClick={() => app.openIntention({ mode: 'new', origin: null })}>
          <IonIcon aria-hidden="true" slot="start" icon={addCircleOutline} />{s.set}
        </IonButton>
      </div>
      {intentions.length === 0 && (
        <IonCard>
          <IonCardContent>
            <h3 className={sc.cardTitle} style={{ marginBottom: 8 }}>{s.emptyTitle}</h3>
            <p className="small" style={{ margin: 0 }}>{s.emptyCopy}</p>
          </IonCardContent>
        </IonCard>
      )}
      <Group title={s.groups.active} items={intentions.filter(i => i.status === 'active')} />
      <Group title={s.groups.paused} items={intentions.filter(i => i.status === 'paused')} />
      <Group title={s.groups.closed} items={intentions.filter(i => i.status === 'completed' || i.status === 'released')} />
    </div>
  );
}

