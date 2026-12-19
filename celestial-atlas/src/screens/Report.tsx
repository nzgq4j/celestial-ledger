import { IonCard, IonCardContent } from '@ionic/react';
import { albumsOutline, documentTextOutline } from 'ionicons/icons';
import { PageTitle, Section, SectionHead, type Tone } from '../ui/SectionHead';
import { sectionCss as sc } from '../ui/sectionCss';

const TONES: Tone[] = ['amber', 'violet', 'teal'];
import { fill, useContent, useStrings } from '../i18n';
import { useApp } from '../state/store';
import { CalcDetails, CardFace, ROMAN, deckArt } from '../ui/components';
import { cardsIn } from '../engine/localize';
import { composeJournal } from '../state/journalFormat';
import { SaveToJournalButton } from '../ui/SaveToJournalButton';

export function ReportScreen() {
  const app = useApp();
  const strings = useStrings();
  const s = strings.report;
  const c = useContent();
  const deck = cardsIn(c);
  const rep = app.report!, p = app.chartProfile!, { chart, nums } = app.derived!, now = app.now;
  const moon = chart.moon.uncertain ? chart.moon.possibleSigns.map(x => x.name).join(' / ') : chart.moon.sign.name;
  const sub = fill(s.sub, {
    sun: chart.sun.sign.name, moon, lp: nums.lifePath,
    rising: chart.rising ? fill(s.rising, { sign: chart.rising.sign.name }) : '',
  });

  const reportTitle = fill(s.journalTitle, { date: now.toLocaleDateString(c.locale, { month: 'short', day: 'numeric' }) });
  const reportBody = composeJournal([
    ...rep.sections.map(x => ({ heading: x.h, level: 2 as const, text: x.body })),
    { heading: s.cardsTitle, level: 2, text: '' },
    ...rep.cards.map(k => ({
      heading: `${k.position} — ${k.name} (${k.orientation === 'Reversed' ? strings.common.reversed : strings.common.upright})`,
      level: 3 as const, text: k.meaning,
    })),
  ]);

  return (
    <div className="screen fade-up" style={{ gap: 22, maxWidth: 780 }}>
      <div style={{ textAlign: 'center', padding: '6px 0' }}>
        <div className="eyebrow" style={{ letterSpacing: '0.22em', marginBottom: 12 }}>
          {fill(s.kicker, { date: now.toLocaleDateString(c.locale, { month: 'long', day: 'numeric', year: 'numeric' }) })}
        </div>
        <div style={{ marginBottom: 12 }}><PageTitle center icon={documentTextOutline} tone="violet" title={p.name} /></div>
        <div className="small">{sub}</div>
      </div>
      {rep.sections.map((sec, i) => (
        <Section key={sec.h} glyph={ROMAN[i + 1]} tone={TONES[i % 3]} title={sec.h}>
          <IonCard data-evidence={sec.evidenceIds.join(' ')}>
            <IonCardContent>
              <p className="body" style={{ fontSize: 16, lineHeight: 1.75, textWrap: 'pretty' }}>{sec.body}</p>
            </IonCardContent>
          </IonCard>
        </Section>
      ))}
      <SectionHead icon={albumsOutline} tone="violet" title={s.cardsTitle} />
      <div className="grid-auto" style={{ gap: 14 }}>
        {rep.cards.map(c => {
          const card = deck.find(d => d.id === c.cardId);
          return (
            <IonCard key={c.position} data-evidence={c.evidenceId}>
              <IonCardContent style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                {card && (
                  <div style={{ flex: 'none' }} data-report-card={card.id}>
                    <CardFace card={card} accent="#c9a35a" panel="var(--bg-chip)" art={deckArt('traditional', card)} reversed={c.orientation === 'Reversed'} width={72} compact />
                  </div>
                )}
                <div className="stack" style={{ gap: 4, minWidth: 0 }}>
                  <div className="eyebrow">{c.position}</div>
                  <h3 className={sc.cardTitle}>{c.name}</h3>
                  <div className="label-caps">{c.orientation === 'Reversed' ? strings.common.reversed : strings.common.upright}</div>
                  <p className="body" style={{ fontSize: 14, marginTop: 6 }}>{c.meaning}</p>
                </div>
              </IonCardContent>
            </IonCard>
          );
        })}
      </div>
      <SaveToJournalButton primary type="Atlas Report" title={reportTitle} body={reportBody} refs={{ recordIds: rep.recordIds, evidence: rep.evidence }} label={s.save} />
      <CalcDetails records={rep.records} evidence={Object.values(rep.evidence)} summary={strings.common.howCalculated}>
        <p className="note" style={{ margin: '4px 0 0' }}>{s.calcNote}</p>
      </CalcDetails>
    </div>
  );
}
