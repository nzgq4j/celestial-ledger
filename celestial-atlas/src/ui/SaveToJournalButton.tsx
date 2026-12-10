import { IonButton, IonIcon } from '@ionic/react';
import { bookmarkOutline } from 'ionicons/icons';
import { useStrings } from '../i18n';

/** The one "Save to journal" button used on every page: outlined, full width, bookmark icon. */
export function SaveToJournalButton({ onClick }: { onClick: () => void }) {
  const s = useStrings();
  return (
    <IonButton expand="block" fill="outline" className="journal-button" onClick={onClick}>
      <IonIcon aria-hidden="true" slot="start" icon={bookmarkOutline} />{s.common.saveToJournal}
    </IonButton>
  );
}
