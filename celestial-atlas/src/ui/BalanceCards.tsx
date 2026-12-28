import { IonCard, IonCardContent, IonIcon } from '@ionic/react';
import { chevronForwardOutline, flameOutline, gridOutline } from 'ionicons/icons';
import { useState } from 'react';
import type { BodyPlacement, Modality } from '../engine/atlas';
import { useContent, useStrings } from '../i18n';
import css from '../screens/screens.module.css';
import { ModalitySheet } from './ModalitySheet';
import { Section } from './SectionHead';
import { sectionCss as sec } from './sectionCss';

/** How placements spread across the elements and modalities. Each modality opens its description. `notes` adds the birth chart's line on the leading element. */
export function BalanceCards({ placements, notes = false }: { placements: readonly BodyPlacement[]; notes?: boolean }) {
  const s = useStrings().stars;
  const c = useContent();
  // The modality stays set while the sheet slides away.
  const [open, setOpen] = useState(false);
  const [modality, setModality] = useState<Modality>('Cardinal');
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
                <button key={b.key} type="button" className={`${css.stat} ${css.statButton}`} aria-haspopup="dialog" data-modality={b.key} onClick={() => { setModality(b.key as Modality); setOpen(true); }}>
                  <span className={css.statValue}>{b.n}</span>
                  <span className={css.statLabel}>{b.label}<IonIcon aria-hidden="true" icon={chevronForwardOutline} /></span>
                </button>
              ))}
            </div>
            <p className={sec.text} style={{ marginTop: 12 }}>{s.modalityHint}</p>
          </IonCardContent>
        </IonCard>
      </Section>
      <ModalitySheet open={open} modality={modality} placements={placements} onClose={() => setOpen(false)} />
    </div>
  );
}
