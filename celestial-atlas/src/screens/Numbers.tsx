import {
  IonCard, IonCardContent, IonInput, IonItem, IonList,
  IonSelect, IonSelectOption,
} from '@ionic/react';
import { useEffect } from 'react';
import { calculatorOutline, heartOutline, infiniteOutline, keypadOutline, moonOutline, todayOutline } from 'ionicons/icons';
import { PageTitle, Section, type Tone } from '../ui/SectionHead';
import { sectionCss as sec } from '../ui/sectionCss';
import { NUM_TYPES, lifePathOf, numCompat } from '../engine/atlas';
import { fill, useContent, useStrings } from '../i18n';
import { useApp, type NumTab } from '../state/store';
import { MIN_DATE, todayISO, validDate } from '../state/validation';
import { CalcDetails, Meter } from '../ui/components';
import { PickerField } from '../ui/PickerField';
import { SaveToJournalButton } from '../ui/SaveToJournalButton';
import { IntentionActions } from '../ui/Intentions';
import { PersonalYearCard } from '../ui/PersonalYearCard';
import { todayIso } from '../state/intentions';
import css from './screens.module.css';
import { composeJournal } from '../state/journalFormat';
import { renderNumbersCard } from '../ui/numbersCard';
import { ShareSection } from '../ui/ShareSection';
import { localDate, numbersShareUrl, type NumbersShare } from '../ui/sharePageUrl';
import type { Block } from '../ui/horoscopeCard';

export function Numbers() {
  const app = useApp();
  const strings = useStrings();
  const s = strings.numbers;
  const c = useContent();
  const typesIn = NUM_TYPES.map(t => ({ ...t, ...c.numTypes[t.key] }));
  const { nums } = app.derived!;
  const now = app.now;
  const hasName = !!app.chartProfile?.name.trim();
  const types = hasName ? typesIn : typesIn.filter(t => t.key === 'lifePath' || t.key === 'birthday');
  const sel = types.some(t => t.key === app.ui.numSel) ? app.ui.numSel : 'lifePath';
  const nd = typesIn.find(t => t.key === sel)!, nv = nums[sel], nm = c.num[nv];
  const myLP = nums.lifePath;
  const { noteActivity, numTab } = app;
  useEffect(() => {
    if (numTab === 'core') noteActivity({ kind: 'number', key: sel });
    else if (numTab === 'cycles') noteActivity({ kind: 'cycles' });
  }, [numTab, sel, noteActivity]);
  const partnerOk = validDate(app.ui.partnerDate);
  const t = strings.shareNumbers;
  const dateLabel = now.toLocaleDateString(c.locale, { month: 'long', day: 'numeric', year: 'numeric' });
  const monthLabel = now.toLocaleDateString(c.locale, { month: 'long', year: 'numeric' });
  const nc = partnerOk ? (() => { const b = lifePathOf(app.ui.partnerDate), r = numCompat(myLP, b, c); return { a: myLP, b, ...r, who: app.ui.partnerName.trim() || s.them }; })() : null;

  const coreShare = (
    <NumbersShareSection placement="inline" share={{ type: sel, n: nv }} filename={`celestial-atlas-${sel}-${nv}.png`}
            title={fill(t.coreTitle, { type: nd.label, n: nv, title: nm.title })} text={fill(t.coreText, { type: nd.label })}
            summary={`${nd.label} ${nv}: ${nm.title}. ${nm.keywords}`} tags={['numerology', nd.label, 'CelestialAtlas']}
            card={{
              eyebrow: `${t.eyebrow} · ${nd.label}`, figures: [{ value: nv }], title: nm.title, subtitle: nm.keywords,
              blocks: [
                { kind: 'text', text: nd.frame }, { kind: 'text', text: nm.core },
                { kind: 'label', text: s.love }, { kind: 'text', text: nm.love },
                { kind: 'label', text: s.work }, { kind: 'text', text: nm.work },
                { kind: 'label', text: s.challenge }, { kind: 'text', text: nm.challenge },
              ],
            }} />
  );
  const cyclesShare = (
    <NumbersShareSection placement="corner"
            share={{ type: 'cycles', year: nums.personalYear, month: nums.personalMonth, day: nums.personalDay, date: localDate(now.toISOString()) }}
            filename="celestial-atlas-numerology-cycles.png" title={t.cyclesTitle} text={fill(t.cyclesText, { date: dateLabel })}
            summary={`${s.personalYear} ${nums.personalYear} · ${s.personalMonth} ${nums.personalMonth} · ${s.personalDay} ${nums.personalDay}`}
            tags={['numerology', 'CelestialAtlas']}
            card={{
              eyebrow: `${t.eyebrow} · ${s.cycles}`, title: dateLabel,
              figures: [{ value: nums.personalYear, label: s.personalYear }, { value: nums.personalMonth, label: s.personalMonth }, { value: nums.personalDay, label: s.personalDay }],
              blocks: [
                { kind: 'label', text: `${s.personalYear} · ${now.getFullYear()}` }, { kind: 'text', text: c.personalYear[nums.personalYear] },
                { kind: 'label', text: `${s.personalMonth} · ${monthLabel}` }, { kind: 'text', text: fill(s.monthTheme, { text: c.personalDay[nums.personalMonth] }) },
                { kind: 'label', text: `${s.personalDay} · ${s.today}` }, { kind: 'text', text: c.personalDay[nums.personalDay] },
              ],
            }} />
  );

  return (
    <div className="screen fade-up">
      <div className={css.pageHead} style={{ position: 'relative' }}>
        <div className="eyebrow">{s.eyebrow}</div>
        <PageTitle icon={calculatorOutline} tone="teal" title={s.title} />
        {app.numTab === 'cycles' && cyclesShare}
      </div>
      <nav className={css.selectors} aria-label={s.sections}>
        <IonSelect className={css.selector} label={strings.stars.sectionLabel} labelPlacement="stacked" interface="action-sheet"
          value={app.numTab} onIonChange={e => app.setNumTab(e.detail.value as NumTab)}>
          <IonSelectOption value="core">{s.core}</IonSelectOption>
          <IonSelectOption value="cycles">{s.cycles}</IonSelectOption>
          <IonSelectOption value="compat">{s.compat}</IonSelectOption>
        </IonSelect>
        {app.numTab === 'core' && (
          <IonSelect className={css.selector} label={s.number} labelPlacement="stacked" interface="action-sheet"
            value={sel} selectedText={`${nd.label} · ${nv}`} onIonChange={e => app.setUi({ numSel: e.detail.value })}>
            {types.map(t => <IonSelectOption key={t.key} value={t.key}>{`${t.label} · ${nums[t.key]}`}</IonSelectOption>)}
          </IonSelect>
        )}
      </nav>

      {app.numTab === 'core' && (
        <div className="stack" style={{ gap: 16 }}>
          {!hasName && <p className="small" style={{ margin: 0 }}>{s.addName}</p>}
          <Section icon={keypadOutline} title={nd.label} action={coreShare}>
          <IonCard>
            <IonCardContent className="grid-auto" style={{ gap: 24 }}>
              <div className="stack" style={{ gap: 12 }} data-evidence={nums.evidenceIds[sel]}>
                <div className={css.numberValue}>{nv}</div>
                <h3 className={sec.cardTitle} style={{ fontSize: 26 }}>{nm.title}</h3>
                <div style={{ fontSize: 13, letterSpacing: '0.04em', color: 'var(--gold-bright)' }}>{nm.keywords}</div>
                <p className="small" style={{ margin: 0, lineHeight: 1.6 }}>{nd.frame}</p>
                <p className={sec.text} style={{ fontSize: 16.5 }}>{nm.core}</p>
              </div>
              <div className="stack" style={{ gap: 14 }}>
                {[{ label: s.love, text: nm.love }, { label: s.work, text: nm.work }, { label: s.challenge, text: nm.challenge }].map(a => (
                  <div key={a.label} className={css.area}>
                    <div className={css.areaLabel}>{a.label}</div>
                    <div className="body">{a.text}</div>
                  </div>
                ))}
                <SaveToJournalButton type={'Numerology'} title={`${nd.label} ${nv} · ${nm.title}`} body={composeJournal([
                    { heading: nd.label, text: nd.frame },
                    { heading: nm.title, text: nm.core },
                    { heading: s.love, text: nm.love },
                    { heading: s.work, text: nm.work },
                    { heading: s.challenge, text: nm.challenge },
                  ])} refs={{ recordIds: [nums.record.id], evidence: { [nums.evidenceIds[sel]]: nums.evidence[nums.evidenceIds[sel]] } }} />
                {!app.viewing && <IntentionActions reading={{ kind: 'numerology', number: sel, value: nv, date: todayIso(now) }} />}
              </div>
            </IonCardContent>
          </IonCard>
          </Section>
          <CalcDetails records={[nums.record]} summary={strings.common.howCalculated} />
        </div>
      )}

      {app.numTab === 'cycles' && <PersonalYearCard />}
      {app.numTab === 'cycles' && (
        <div className="grid-auto">
          {[
            { key: 'personalYear' as const, label: s.personalYear, value: nums.personalYear, icon: infiniteOutline, tone: 'amber' as Tone, span: `${now.getFullYear()}`, text: c.personalYear[nums.personalYear], ev: nums.evidenceIds.personalYear },
            { key: 'personalMonth' as const, label: s.personalMonth, value: nums.personalMonth, icon: moonOutline, tone: 'violet' as Tone, span: now.toLocaleDateString(c.locale, { month: 'long', year: 'numeric' }), text: fill(s.monthTheme, { text: c.personalDay[nums.personalMonth] }), ev: nums.evidenceIds.personalMonth },
            { key: 'personalDay' as const, label: s.personalDay, value: nums.personalDay, icon: todayOutline, tone: 'teal' as Tone, span: s.today, text: c.personalDay[nums.personalDay], ev: nums.evidenceIds.personalDay },
          ].map(c => (
            <Section key={c.label} icon={c.icon} tone={c.tone} title={c.label}>
            <IonCard data-evidence={c.ev}>
              <IonCardContent className="stack" style={{ gap: 8 }}>
                <div className={css.numberValue}>{c.value}</div>
                <div className="small">{c.span}</div>
                <p className={sec.text}>{c.text}</p>
                {!app.viewing && <IntentionActions reading={{ kind: 'numerology', number: c.key, value: c.value, date: todayIso(now) }} />}
              </IonCardContent>
            </IonCard>
            </Section>
          ))}
        </div>
      )}

      {app.numTab === 'compat' && (
        <Section icon={heartOutline} tone="violet" title={s.compat} className={css.narrow}>
        <IonCard>
          <IonCardContent className="stack" style={{ gap: 18 }}>
            <p className="small" style={{ margin: 0 }}>{fill(s.compare, { n: myLP })}</p>
            <IonList lines="none" className="field-list">
              <IonItem>
                <IonInput label={s.theirName} labelPlacement="stacked" fill="outline" placeholder={s.optional} value={app.ui.partnerName}
                  onIonInput={e => app.setUi({ partnerName: String(e.detail.value ?? '') })} />
              </IonItem>
              <IonItem>
                <PickerField kind="date" label={s.theirDate} value={app.ui.partnerDate} min={MIN_DATE} max={todayISO()}
                  onChange={partnerDate => app.setUi({ partnerDate })} />
              </IonItem>
            </IonList>
            {nc && (
              <div className="stack" style={{ gap: 14, paddingTop: 16, borderTop: '1px solid rgb(var(--gold-rgb) / 0.18)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
                  <div className={css.numberValue} style={{ fontSize: 46 }}>{nc.a} <span style={{ fontSize: 24, WebkitTextFillColor: 'var(--muted)' }}>&amp;</span> {nc.b}</div>
                  <div>
                    <div className={sec.cardTitle}>{nc.band}</div>
                    <div className="small">{fill(s.youAnd, { score: nc.score, who: nc.who })}</div>
                  </div>
                  <NumbersShareSection placement="inline" share={{ type: 'compat', a: nc.a, b: nc.b }} filename={`celestial-atlas-life-paths-${nc.a}-${nc.b}.png`}
                  title={fill(t.compatTitle, { a: nc.a, b: nc.b, band: nc.band })} text={t.compatText}
                  summary={`${fill(t.compatTitle, { a: nc.a, b: nc.b, band: nc.band })} · ${nc.score}/100`} tags={['numerology', 'compatibility', 'CelestialAtlas']}
                  card={{
                    eyebrow: `${t.eyebrow} · ${t.lifePath}`, figures: [{ value: nc.a }, { value: nc.b }], joiner: '&',
                    title: nc.band, subtitle: `${nc.score}/100`, blocks: [{ kind: 'text', text: nc.text }],
                  }} />
                </div>
                <Meter value={nc.score} label={s.score} />
                <p className="body" style={{ fontSize: 15.5, lineHeight: 1.7 }}>{nc.text}</p>
                <SaveToJournalButton type={'Compatibility'} title={fill(s.journalTitle, { a: nc.a, b: nc.b, band: nc.band })} body={composeJournal([{ heading: nc.band, text: nc.text }])} />
              </div>
            )}
          </IonCardContent>
        </IonCard>
        </Section>
      )}
    </div>
  );
}

/** Sharing for the Numbers page: the card drawn on the device, the share window and the link. */
function NumbersShareSection({ share, card, filename, title, text, summary, tags, placement }: {
  share: NumbersShare; placement: 'inline' | 'corner'; card: { eyebrow: string; figures: { value: number; label?: string }[]; joiner?: string; title: string; subtitle?: string; blocks: Block[] };
  filename: string; title: string; text: string; summary: string; tags: string[];
}) {
  const app = useApp();
  const t = useStrings().shareNumbers;
  return (
    <ShareSection
      testId="numbers-share"
      placement={placement}
      card={() => renderNumbersCard(card)}
      filename={filename}
      text={text}
      title={title}
      url={numbersShareUrl(share, app.locale)}
      summary={summary}
      tags={tags}
      portraitImage={numbersShareUrl(share, app.locale, 'portrait')}
      toasts={{ saved: t.saved, copied: t.copied, failed: t.failed }}
    />
  );
}
