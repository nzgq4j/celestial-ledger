import { IonCard, IonCardContent } from '@ionic/react';
import { flameOutline, gridOutline } from 'ionicons/icons';
import type { Placement } from '../engine/atlas';
import { useContent, useStrings } from '../i18n';
import css from '../screens/screens.module.css';
import { Section } from './SectionHead';
import { sectionCss as sec } from './sectionCss';

/** How placements spread across the elements and modalities. `notes` adds the birth chart's line on the leading element. */
export function BalanceCards({ placements, notes = false }: { placements: readonly Placement[]; notes?: boolean }) {
  const s = useStrings().stars;
  const c = useContent();
  const bal = (key: 'element' | 'modality', vals: string[]) => vals.map(v => {
    const n = placements.filter(b => b.sign[key] === v).length;
    return { key: v, label: (key === 'element' ? c.elements : c.modalities)[v as never] as string, n, width: Math.round(n / placements.length * 100) };
  });
  const elements = bal('element', ['Fire', 'Earth', 'Air', 'Water']);
  const modalities = bal('modality', ['Cardinal', 'Fixed', 'Mutable']);
  const domEl = [...elements].sort((a, b) => b.n - a.n)[0].key as keyof typeof s.elementNotes;
  return (
    <div className="grid-auto">
      <Section icon={flameOutline} title={s.elementBalance}>
        <IonCard>
          <IonCardContent>
            <div className="stack" style={{ gap: 8 }}>
              {elements.map(b => (
                <div key={b.label} style={{ display: 'grid', gridTemplateColumns: '64px minmax(0,1fr) 20px', gap: 10, alignItems: 'center', fontSize: 13 }}>
                  <span style={{ color: 'var(--ink-soft)' }}>{b.label}</span>
                  <div style={{ height: 8, background: 'rgb(var(--gold-rgb) / 0.14)', borderRadius: 4 }}><div style={{ height: '100%', width: `${b.width}%`, background: 'var(--accent-grad)', borderRadius: 4 }} /></div>
                  <span style={{ color: 'var(--muted)', textAlign: 'right' }}>{b.n}</span>
                </div>
              ))}
            </div>
            {notes && <p className={sec.text} style={{ marginTop: 12 }}>{s.elementNotes[domEl]}</p>}
          </IonCardContent>
        </IonCard>
      </Section>
      <Section icon={gridOutline} tone="teal" title={s.modality}>
        <IonCard>
          <IonCardContent>
            <div className={css.statRow}>
              {modalities.map(b => (
                <div key={b.label} className={css.stat}>
                  <div className={css.statValue}>{b.n}</div>
                  <div className={css.statLabel}>{b.label}</div>
                </div>
              ))}
            </div>
          </IonCardContent>
        </IonCard>
      </Section>
    </div>
  );
}
