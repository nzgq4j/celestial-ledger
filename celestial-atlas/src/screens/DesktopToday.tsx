import { IonCard, IonCardContent } from '@ionic/react';
import { bookmarksOutline, calculatorOutline, moonOutline, planetOutline, sunnyOutline } from 'ionicons/icons';
import { useContent, useStrings } from '../i18n';
import { useApp } from '../state/store';
import { IntentionsToday } from '../ui/Intentions';
import { LuckyNumbers } from '../ui/LuckyNumbers';
import { MoonToday } from '../ui/MoonCycle';
import { PersonalYearCard } from '../ui/PersonalYearCard';
import { PageTitle, Section } from '../ui/SectionHead';
import css from '../ui/desktop.module.css';
import { TraditionCards } from './Energy';
import { NatalWheel } from './Stars';
import { CardOfDay, DayHoroscope, ReportCta } from './Today';
import { useTodayModel } from './todayModel';

const RECENT = 4;

/**
 * Today on the desktop dashboard: the same readings as the phone's Today screen, laid out in three
 * columns around the member's natal chart wheel. It shows calculated positions only; it adds no new calculation.
 */
export function DesktopToday() {
  const app = useApp();
  const s = useStrings();
  const c = useContent();
  const m = useTodayModel();
  const { chart, sky, nums } = m;
  const skyRows = [sky.sun, sky.moon, ...sky.planets];
  const recent = [...app.journal].sort((a, b) => b.date.localeCompare(a.date)).slice(0, RECENT);
  const types = s.journal.types as Record<string, string>;
  const openEntry = (id: number) => {
    app.setUi({ openEntry: id });
    app.go('profile');
  };

  return (
    <div className="screen fade-up" style={{ gap: 22 }} data-desktop-today>
      <header className={css.head}>
        <div>
          <div className="eyebrow">{m.dateLabel}</div>
          <PageTitle icon={m.hour < 18 ? sunnyOutline : moonOutline} tone={m.hour < 18 ? 'amber' : 'violet'} title={m.greeting} />
        </div>
        <ul className={css.chips} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          <li className={css.chip} data-evidence={sky.phaseEvidenceId}>
            <span className={`glyph ${css.glyph}`} aria-hidden="true">
              {sky.moon.glyph}
            </span>
            {sky.phase} · {sky.moon.sign.name}
          </li>
          <li className={css.chip} data-evidence={chart.sun.evidenceId}>
            <span className={`glyph ${css.glyph}`} aria-hidden="true">
              {chart.sun.glyph}
            </span>
            {chart.sun.sign.name}
          </li>
          <li className={css.chip}>
            {s.numbers.personalDay} {nums.personalDay}
          </li>
        </ul>
      </header>

      <TraditionCards />

      <div className={css.grid}>
        <div className={css.col}>
          <DayHoroscope m={m} />
          <CardOfDay m={m} />
          <Section icon={calculatorOutline} tone="teal" title={s.tabs.numbers}>
            <IonCard>
              <IonCardContent>
                <div className={css.numbers}>
                  {(
                    [
                      ['personalDay', nums.personalDay],
                      ['personalMonth', nums.personalMonth],
                      ['personalYear', nums.personalYear],
                    ] as const
                  ).map(([k, v]) => (
                    <button
                      key={k}
                      type="button"
                      className={css.number}
                      style={{ border: 0, cursor: 'pointer', font: 'inherit' }}
                      onClick={() => app.go('numbers', 'cycles')}
                    >
                      <span className={css.numberValue}>{v}</span>
                      <span className={css.numberLabel}>{s.numbers[k]}</span>
                    </button>
                  ))}
                </div>
              </IonCardContent>
            </IonCard>
          </Section>
        </div>

        <div className={css.col}>
          <Section icon={planetOutline} title={s.stars.chart}>
            <IonCard>
              <IonCardContent className={css.wheelWrap}>
                <NatalWheel />
              </IonCardContent>
            </IonCard>
          </Section>
          <Section icon={planetOutline} tone="violet" title={s.stars.skyNow}>
            <IonCard>
              <IonCardContent>
                <ul className={css.sky} data-evidence={sky.record.id}>
                  {skyRows.map(x => {
                    const retro = 'retro' in x && x.retro;
                    return (
                      <li key={x.name} className={css.skyRow} data-evidence={x.evidenceId}>
                        <span className={`glyph ${css.glyph}`} aria-hidden="true">
                          {x.glyph}
                        </span>
                        <span className={css.skyName}>
                          {x.name} <span className={css.skySign}>· {x.sign.name}</span>
                        </span>
                        <span className={`${css.skyDeg}${retro ? ` ${css.retro}` : ''}`}>
                          {x.deg}°{retro ? ' ℞' : ''}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </IonCardContent>
            </IonCard>
          </Section>
        </div>

        <div className={css.col}>
          <PersonalYearCard />
          <LuckyNumbers />
          <MoonToday />
          {!app.viewing && <IntentionsToday candidates={m.candidates} />}
          <Section icon={bookmarksOutline} tone="violet" title={s.journal.title}>
            <IonCard>
              <IonCardContent>
                {recent.length === 0 ? (
                  <p className="small" style={{ margin: 0 }}>
                    {s.journal.emptyCopy}
                  </p>
                ) : (
                  <ul className={css.entries}>
                    {recent.map(e => (
                      <li key={e.id}>
                        <button type="button" className={css.entry} onClick={() => openEntry(e.id)}>
                          <span className={css.entryTitle}>{e.title}</span>
                          <span className={css.entryMeta}>
                            {types[e.type] ?? e.type} ·{' '}
                            {new Date(e.date).toLocaleDateString(c.locale, {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </IonCardContent>
            </IonCard>
          </Section>
          <ReportCta />
        </div>
      </div>
    </div>
  );
}
