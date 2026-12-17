import { IonButton, IonCard, IonCardContent } from '@ionic/react';
import { useStrings } from '../i18n';
import { useApp } from '../state/store';

/** Shown where a screen needs a birth chart and there is none yet: build one, or sign in to an account that has one. */
export function NeedsChart({ title, copy }: { title?: string; copy?: string }) {
  const app = useApp();
  const s = useStrings();
  const g = s.guest;
  return (
    <IonCard style={{ maxWidth: 760 }}>
      <IonCardContent className="stack" style={{ gap: 12 }}>
        <h2 className="serif" style={{ fontSize: 24, fontWeight: 600, margin: 0, color: 'var(--ink)' }}>{title ?? g.needsTitle}</h2>
        <p className="body" style={{ margin: 0 }}>{copy ?? g.needsCopy}</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <IonButton onClick={() => app.setGuest(false)}>{s.onboarding.start}</IonButton>
          {app.account.available && !app.account.signedIn && (
            <IonButton fill="clear" color="medium" onClick={app.openSignIn}>{g.signIn}</IonButton>
          )}
        </div>
      </IonCardContent>
    </IonCard>
  );
}
