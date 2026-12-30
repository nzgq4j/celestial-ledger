import { IonAccordion, IonAccordionGroup, IonButton, IonCard, IonCardContent, IonIcon, IonItem, IonLabel, IonTextarea, useIonAlert } from '@ionic/react';
import { useEffect, useState } from 'react';
import { bookmarksOutline, cloudDoneOutline, createOutline, phonePortraitOutline } from 'ionicons/icons';
import { SectionHead } from '../ui/SectionHead';
import { sectionCss as sc } from '../ui/sectionCss';
import { fill, useStrings } from '../i18n';
import { useApp } from '../state/store';
import css from './screens.module.css';
import { parseJournal } from '../state/journalFormat';
import { IntentionActions } from '../ui/Intentions';
import { NOTE_MAX, type JournalEntry } from '../state/journal';

/** Journal section of the Account page. */
export function Journal() {
  const app = useApp();
  const strings = useStrings();
  const s = strings.journal;
  const [confirm] = useIonAlert();
  const { journal } = app;
  const signedIn = !!app.account.email;

  const askDelete = (id: number) => void confirm({
    message: s.confirmDelete,
    buttons: [
      { text: strings.common.cancel, role: 'cancel' },
      { text: s.delete, role: 'destructive', handler: () => app.deleteJournal(id) },
    ],
  });

  // An entry opened from elsewhere (Saved to journal, an intention) is scrolled into view.
  const openEntry = app.ui.openEntry;
  // The list is told which entry is open on every render; without that, any update (a badge, a saved note) closes it.
  const [openId, setOpenId] = useState(openEntry != null ? String(openEntry) : undefined);
  useEffect(() => {
    if (openEntry == null) return;
    setOpenId(String(openEntry));
    const t = setTimeout(() => document.querySelector(`[data-entry="${openEntry}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350);
    return () => clearTimeout(t);
  }, [openEntry]);

  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className={css.pageHead}>
        <SectionHead icon={bookmarksOutline} title={journal.length === 1 ? s.one : fill(s.many, { n: journal.length })} />
        {app.account.available && !signedIn && (
          <p className="small" style={{ margin: 0 }}>
            {s.syncHint} <IonButton fill="clear" size="small" onClick={app.openSignIn}>{strings.common.signIn}</IonButton>
          </p>
        )}
      </div>
      {journal.length === 0 && (
        <IonCard className={css.empty}>
          <IonCardContent>
            <h3 className={sc.cardTitle} style={{ marginBottom: 8 }}>{s.emptyTitle}</h3>
            <p className="small" style={{ margin: 0 }}>{s.emptyCopy}</p>
          </IonCardContent>
        </IonCard>
      )}
      {journal.length > 0 && (
        <IonAccordionGroup className={css.journalList} value={openId} onIonChange={e => {
          if (e.target !== e.currentTarget) return;
          const id: string | undefined = e.detail.value ?? undefined;
          setOpenId(id);
          // The member moved on from the entry opened elsewhere, so that link can open it again later.
          if (openEntry != null && String(openEntry) !== id) app.setUi({ openEntry: null });
          // Reopening an entry saved long ago counts toward Second Look.
          const open = journal.find(j => String(j.id) === id);
          if (open) app.noteActivity({ kind: 'revisit', savedAt: open.date });
        }}>
          {journal.map(e => (
            <IonAccordion key={e.id} value={String(e.id)} data-entry={e.id}>
              <IonItem slot="header" lines="full">
                <IonLabel className="ion-text-wrap">
                  <div className="eyebrow" style={{ letterSpacing: '0.14em', marginBottom: 4 }}>
                    {(s.types as Record<string, string>)[e.type] ?? e.type} · {new Date(e.date).toLocaleDateString(app.locale, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                  <h2 style={{ fontFamily: 'var(--font-ui)', fontSize: 19, fontWeight: 700 }}>{e.title}</h2>
                </IonLabel>
                {app.account.available && (
                  <IonIcon slot="end" icon={e.remoteId ? cloudDoneOutline : phonePortraitOutline} aria-label={e.remoteId ? s.synced : s.local} color="medium" />
                )}
              </IonItem>
              <div slot="content" className={css.journalBody}>
                <JournalBody body={e.body} />
                <JournalNote entry={e} />
                {(!app.account.available || signedIn) && (
                  <IntentionActions reading={{ kind: 'journal', entryId: e.remoteId ?? String(e.id), type: e.type, date: e.date.slice(0, 10) }} />
                )}
                <IonButton fill="clear" color="danger" className="link-button" onClick={() => askDelete(e.id)}>{s.delete}</IonButton>
              </div>
            </IonAccordion>
          ))}
        </IonAccordionGroup>
      )}
    </div>
  );
}

/** An entry's text with a heading above each section and paragraph. */
function JournalBody({ body }: { body: string }) {
  return (
    <div className={css.journalText}>
      {parseJournal(body).map((b, i) => (
        <section key={i}>
          {b.heading && (b.level === 3
            ? <h4 className={css.journalSub}>{b.heading}</h4>
            : <h3 className={css.journalHead}>{b.heading}</h3>)}
          {b.text && <p className="body">{b.text}</p>}
        </section>
      ))}
    </div>
  );
}

/** The member's own note on an entry: shown under the reading, added or edited in place. */
function JournalNote({ entry }: { entry: JournalEntry }) {
  const app = useApp();
  const s = useStrings().journal;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const note = entry.note ?? null;
  const start = () => { setDraft(note ?? ''); setEditing(true); };
  const commit = async (text: string) => { setBusy(true); await app.setJournalNote(entry.id, text); setBusy(false); setEditing(false); };

  if (editing) {
    return (
      <div className={css.journalNote} data-note-editor>
        <div className={css.journalNoteLabel}>{s.note}</div>
        <IonTextarea value={draft} onIonInput={ev => setDraft(String(ev.detail.value ?? ''))} autoGrow rows={3}
          maxlength={NOTE_MAX} counter counterFormatter={(n, max) => fill(s.noteCount, { n, max })}
          placeholder={s.notePlaceholder} aria-label={s.note} fill="outline" className={css.journalNoteInput} />
        <div className={css.journalNoteActions}>
          <IonButton size="small" disabled={busy || !draft.trim()} onClick={() => void commit(draft)}>{s.saveNote}</IonButton>
          <IonButton size="small" fill="clear" disabled={busy} onClick={() => setEditing(false)}>{s.cancelNote}</IonButton>
          {note && <IonButton size="small" fill="clear" color="danger" disabled={busy} onClick={() => void commit('')}>{s.removeNote}</IonButton>}
        </div>
      </div>
    );
  }
  if (!note) {
    return (
      <IonButton fill="outline" size="small" className={css.journalNoteAdd} onClick={start}>
        <IonIcon aria-hidden="true" slot="start" icon={createOutline} />{s.addNote}
      </IonButton>
    );
  }
  return (
    <div className={css.journalNote} data-note>
      <div className={css.journalNoteLabel}>{s.note}</div>
      <p className={css.journalNoteText}>{note}</p>
      <button type="button" className={css.journalNoteEdit} onClick={start}>{s.editNote}</button>
    </div>
  );
}
