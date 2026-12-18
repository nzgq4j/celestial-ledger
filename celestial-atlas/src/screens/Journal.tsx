import { IonAccordion, IonAccordionGroup, IonButton, IonCard, IonCardContent, IonIcon, IonItem, IonLabel, useIonAlert } from '@ionic/react';
import { bookmarksOutline, cloudDoneOutline, phonePortraitOutline } from 'ionicons/icons';
import { SectionHead } from '../ui/SectionHead';
import { sectionCss as sc } from '../ui/sectionCss';
import { fill, useStrings } from '../i18n';
import { useApp } from '../state/store';
import css from './screens.module.css';
import { parseJournal } from '../state/journalFormat';
import { IntentionActions } from '../ui/Intentions';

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
        <IonAccordionGroup className={css.journalList} value={app.ui.openEntry != null ? String(app.ui.openEntry) : undefined} onIonChange={e => {
          // Reopening an entry saved long ago counts toward Second Look.
          if (e.target !== e.currentTarget) return;
          const open = journal.find(j => String(j.id) === e.detail.value);
          if (open) app.noteActivity({ kind: 'revisit', savedAt: open.date });
        }}>
          {journal.map(e => (
            <IonAccordion key={e.id} value={String(e.id)}>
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
