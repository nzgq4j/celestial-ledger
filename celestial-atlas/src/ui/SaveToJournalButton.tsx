import { IonButton, IonIcon } from '@ionic/react';
import { bookmark, bookmarkOutline, chevronForward } from 'ionicons/icons';
import { useStrings } from '../i18n';
import type { EvidenceMap } from '../engine/records';
import { useApp } from '../state/store';
import { findSaved } from '../state/journal';

/**
 * The one journal button used on every page: outlined, full width, bookmark icon. Once the reading
 * is saved it becomes "Saved to journal", which opens that entry in the Journal.
 */
export function SaveToJournalButton({ type, title, body, refs, label, primary = false }: {
  type: string; title: string; body: string;
  refs?: { recordIds?: string[]; evidence?: EvidenceMap };
  /** Replaces "Save to journal", e.g. "Save report to journal". */
  label?: string;
  /** A filled button, for a page whose main action is saving. */
  primary?: boolean;
}) {
  const app = useApp();
  const s = useStrings();
  const saved = findSaved(app.journal, type, title, body, app.now);
  if (saved) {
    const open = () => { app.setUi({ openEntry: saved.id }); app.setAccountTab('journal'); app.go('profile'); };
    return (
      <IonButton expand="block" fill="outline" className="journal-button journal-saved" data-journal-saved={saved.id} onClick={open}>
        <IonIcon aria-hidden="true" slot="start" icon={bookmark} />{s.common.savedOpen}
        <IonIcon aria-hidden="true" slot="end" icon={chevronForward} />
      </IonButton>
    );
  }
  return (
    <IonButton expand="block" fill={primary ? 'solid' : 'outline'} className={primary ? undefined : 'journal-button'} onClick={() => app.addJournal(type, title, body, refs)}>
      <IonIcon aria-hidden="true" slot="start" icon={bookmarkOutline} />{label ?? s.common.saveToJournal}
    </IonButton>
  );
}
