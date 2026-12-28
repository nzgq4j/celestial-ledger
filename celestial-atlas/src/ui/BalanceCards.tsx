import { IonCard, IonCardContent, IonIcon } from '@ionic/react';
import { chevronForwardOutline, flameOutline, gridOutline } from 'ionicons/icons';
import { useState } from 'react';
import type { BodyPlacement, Element, Modality } from '../engine/atlas';
import { useContent, useStrings } from '../i18n';
import css from '../screens/screens.module.css';
import { BalanceSheet, type BalanceTopic } from './BalanceSheet';
import { Section } from './SectionHead';
import { sectionCss as sec } from './sectionCss';

/** How placements spread across the elements and modalities. Each one opens its description. `notes` adds the birth chart's line on the leading element. */
export function BalanceCards({ placements, notes = false }: { placements: readonly BodyPlacement[]; notes?: boolean }) {
  const s = useStrings().stars;
  const c = useContent();
  // The topic stays set while the sheet slides away.
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState<BalanceTopic>({ kind: 'element', value: 'Fire' });
  const show = (next: BalanceTopic) => { setTopic(next); setOpen(true); };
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
            <div className="stack" style={{ gap: 6 }}>
              {elements.map(b => (
                <button key={b.key} type="button" className={css.balanceRow} aria-haspopup="dialog" data-element={b.key} onClick={() => show({ kind: 'element', value: b.key as Element })}>
                  <span className={css.balanceName}>{b.label}</span>
                  <span className={css.balanceTrack}><span style={{ width: `${b.width}%` }} /></span>
                  <span className={css.balanceCount}>{b.n}</span>
                  <IonIcon aria-hidden="true" icon={chevronForwardOutline} />
                </button>
              ))}
            </div>
            {notes && <p className={sec.text} style={{ marginTop: 12 }}>{s.elementNotes[domEl]}</p>}
            <p className={sec.text} style={{ marginTop: 12 }}>{s.elementHint}</p>
          </IonCardContent>
        </IonCard>
      </Section>
      <Section icon={gridOutline} tone="teal" title={s.modality}>
        <IonCard>
          <IonCardContent>
            <div className={css.statRow}>
              {modalities.map(b => (
                <button key={b.key} type="button" className={`${css.stat} ${css.statButton}`} aria-haspopup="dialog" data-modality={b.key} onClick={() => show({ kind: 'modality', value: b.key as Modality })}>
                  <span className={css.statValue}>{b.n}</span>
                  <span className={css.statLabel}>{b.label}<IonIcon aria-hidden="true" icon={chevronForwardOutline} /></span>
                </button>
              ))}
            </div>
            <p className={sec.text} style={{ marginTop: 12 }}>{s.modalityHint}</p>
          </IonCardContent>
        </IonCard>
      </Section>
      <BalanceSheet open={open} topic={topic} placements={placements} onClose={() => setOpen(false)} />
    </div>
  );
}
