// Your Lucky Numbers: six numbers for the member and the day (engine/lucky.ts), on Today and in their
// own section on Numbers. Each is a button that shows what it was made from; `full` lists every source.
import { IonButton, IonCard, IonCardContent } from '@ionic/react';
import { flowerOutline } from 'ionicons/icons';
import { useMemo, useState } from 'react';
import { luckyNumbers, type LuckyNumber } from '../engine/lucky';
import { fill, useContent, useStrings } from '../i18n';
import { useApp } from '../state/store';
import { CalcDetails } from './components';
import css from './LuckyNumbers.module.css';
import { NumbersShareSection } from './NumbersShareSection';
import { Section } from './SectionHead';
import { sectionCss as sec } from './sectionCss';

export function LuckyNumbers({ full = false }: { full?: boolean }) {
  const app = useApp();
  const strings = useStrings();
  const s = strings.numbers, t = s.lucky, share = strings.shareNumbers;
  const c = useContent();
  const { nums } = app.derived!;
  const { items, evidence } = useMemo(() => luckyNumbers(nums), [nums]);
  const [picked, setPicked] = useState<number | null>(null);

  const label = (key: LuckyNumber['parts'][number]['key']): string => {
    if (key === 'date') return t.date;
    if (key === 'core') return s.core;
    if (key === 'personalYear' || key === 'personalMonth' || key === 'personalDay') return s[key];
    return c.numTypes[key].label;
  };
  /** "Life Path 7 × Personal Day 5 = 35", with "→ 14" when the result was moved. */
  const source = (n: LuckyNumber): string => {
    const sum = n.parts.map(p => `${label(p.key)} ${p.value}`).join(` ${n.op} `);
    return `${sum}${n.op ? `\u00a0=\u00a0${n.result}` : ''}${n.result !== n.value ? `\u00a0→\u00a0${n.value}` : ''}`;
  };

  const values = items.map(i => i.value);
  // The day the numbers were made for, which the card and its link name.
  const date = nums.record.referenceDate;
  const dateLabel = new Date(`${date}T12:00:00`).toLocaleDateString(c.locale, { month: 'long', day: 'numeric', year: 'numeric' });
  const chosen = items.find(i => i.value === picked);

  return (
    <Section icon={flowerOutline} tone="teal" title={t.title} className={full ? css.full : undefined}
      action={(
        <NumbersShareSection placement="inline" share={{ type: 'lucky', values, date }} filename={`celestial-atlas-lucky-numbers-${date}.png`}
          title={share.luckyTitle} text={fill(share.luckyText, { date: dateLabel })} summary={values.join(' · ')}
          tags={['luckynumbers', 'numerology', 'CelestialAtlas']}
          card={{
            eyebrow: `${share.eyebrow} · ${t.tab}`, figures: values.map(value => ({ value })), title: dateLabel,
            blocks: [{ kind: 'text', text: share.luckyAbout }],
          }} />
      )}>
      <IonCard data-testid="lucky-numbers">
        <IonCardContent className="stack" style={{ gap: 14 }}>
          <p className={sec.text}>{t.lead}</p>
          <div className={css.wrap}><div className={css.grid}>
            {items.map(i => (
              <button key={i.value} type="button" className={css.number} aria-label={fill(t.each, { n: i.value })}
                aria-pressed={i.value === picked} data-evidence={i.evidenceId}
                onClick={() => setPicked(p => (p === i.value ? null : i.value))}>
                <span className={css.value}>{i.value}</span>
              </button>
            ))}
          </div></div>
          <p className={css.source} role="status">{chosen ? source(chosen) : t.daily}</p>
          {full ? (
            <>
              <h3 className={sec.cardTitle}>{t.sources}</h3>
              <ul className={css.list}>
                {items.map(i => (
                  <li key={i.value}><strong>{i.value}</strong><span>{source(i)}</span></li>
                ))}
              </ul>
              <p className="small" style={{ margin: 0 }}>{t.how}</p>
            </>
          ) : (
            <IonButton expand="block" className={sec.cta} onClick={() => app.go('numbers', 'lucky')}>{t.see}</IonButton>
          )}
        </IonCardContent>
      </IonCard>
      {full && <CalcDetails records={[nums.record]} evidence={Object.values(evidence)} summary={strings.common.howCalculated} />}
    </Section>
  );
}
