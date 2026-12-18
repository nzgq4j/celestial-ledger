import { IonCard, IonCardContent } from '@ionic/react';
import { documentTextOutline, shieldCheckmarkOutline } from 'ionicons/icons';
import { useStrings } from '../i18n';
import { PageTitle } from '../ui/SectionHead';
import css from './screens.module.css';

export function Legal({ kind }: { kind: 'privacy' | 'terms' }) {
  const strings = useStrings();
  const doc = strings.legal[kind];
  return (
    <div className="screen fade-up" style={{ gap: 18, maxWidth: 720 }}>
      <div className={css.pageHead}>
        <div className="eyebrow">{strings.legal.kicker}</div>
        <PageTitle icon={kind === 'privacy' ? shieldCheckmarkOutline : documentTextOutline} tone="violet" title={doc.title} />
        <p className="small" style={{ margin: 0 }}>{doc.updated}</p>
      </div>
      <IonCard>
        <IonCardContent className="stack" style={{ gap: 18 }}>
          {doc.sections.map(sec => (
            <section key={sec.h}>
              <h2 style={{ fontFamily: 'var(--font-ui)', fontSize: 19, fontWeight: 800, color: 'var(--ink)', margin: '0 0 6px' }}>{sec.h}</h2>
              <p className="body" style={{ margin: 0 }}>{sec.p}</p>
            </section>
          ))}
        </IonCardContent>
      </IonCard>
    </div>
  );
}
