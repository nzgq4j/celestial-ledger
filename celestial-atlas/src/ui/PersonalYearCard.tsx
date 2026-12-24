// The Personal Year campaign card (Stage 3): on Today and Numbers during the promotion days, for a
// member with a birth date on their own chart. It shows the campaign year's Personal Year with the
// app's own text, opens the annual reflection (saved to the journal) and opens the Energy Calendar
// at January of that year. Symbolic reflection, not prediction.
import { IonButton, IonCard, IonCardContent, IonIcon, IonItem, IonList, IonSelect, IonSelectOption, IonTextarea } from '@ionic/react';
import { bookOutline, calendarOutline, createOutline, sparklesOutline } from 'ionicons/icons';
import { useEffect, useMemo, useState } from 'react';
import { CURRENT_CAMPAIGN, SITE, type PersonalYearNumber } from '../campaigns/personalYear';
import { campaignNumber, promotionActive, publishedNumberPath } from '../campaigns/promotion';
import { countEvent } from '../campaigns/measure';
import { ANSWER_MAX, reflectionBody, reflectionQuestions } from '../campaigns/reflection';
import { fill, useContent, useStrings } from '../i18n';
import { openExternal } from '../platform/native';
import { KEYS, load, save } from '../platform/storage';
import { useApp } from '../state/store';
import { BottomSheet } from './BottomSheet';
import { Section } from './SectionHead';
import { sectionCss as sec } from './sectionCss';
import css from './PersonalYearCard.module.css';

const c = CURRENT_CAMPAIGN;
/** The card's view is counted at most once per app session. */
let viewCounted = false;

/** The campaign year's Personal Year for the member's own chart, or null when the card should not show. */
function useCampaignNumber(): PersonalYearNumber | null {
  const app = useApp();
  const [hidden, setHidden] = useState<number[] | null>(null);
  useEffect(() => { void load<number[]>(KEYS.campaignHidden, []).then(setHidden); }, []);
  if (hidden === null || hidden.includes(c.year) || app.viewing) return null;
  if (!promotionActive(c, app.now)) return null;
  return campaignNumber(c, app.profile?.date);
}

export function PersonalYearCard() {
  const app = useApp();
  const s = useStrings(), t = s.campaign;
  const content = useContent();
  const n = useCampaignNumber();
  const [gone, setGone] = useState(false);
  const [open, setOpen] = useState(false);
  const shown = n !== null && !gone;
  useEffect(() => {
    if (shown && !viewCounted) { viewCounted = true; countEvent(c.campaignTag, 'app_card_view'); }
  }, [shown]);
  if (!shown) return null;

  const hide = () => {
    setGone(true);
    void load<number[]>(KEYS.campaignHidden, []).then(list => save(KEYS.campaignHidden, [...new Set([...list, c.year])]));
  };
  const openCalendar = () => {
    countEvent(c.campaignTag, 'app_calendar_click');
    app.setUi({ todaySection: 'energy', energyFocus: `${c.year}-01` });
    app.go('home');
  };
  const page = publishedNumberPath(c, n);

  return (
    <Section icon={sparklesOutline} tone="amber" title={fill(t.kicker, { year: c.year })}>
      <IonCard className={css.card} data-campaign={c.campaignTag}>
        <IonCardContent className="stack" style={{ gap: 12 }}>
          <div className={css.head}>
            <div className={css.number} aria-hidden="true">{n}</div>
            <div>
              <h3 className={css.title}>{fill(t.title, { year: c.year, n })}</h3>
              <p className={css.lead}>{t.lead}</p>
            </div>
          </div>
          <p className={sec.text}>{content.personalYear[n]}</p>
          <div className={css.actions}>
            <IonButton expand="block" onClick={() => setOpen(true)}>
              <IonIcon aria-hidden="true" slot="start" icon={createOutline} />{fill(t.reflect, { year: c.year })}
            </IonButton>
            <IonButton expand="block" fill="outline" onClick={openCalendar}>
              <IonIcon aria-hidden="true" slot="start" icon={calendarOutline} />{fill(t.calendar, { year: c.year })}
            </IonButton>
            {page && (
              <IonButton expand="block" fill="clear" onClick={() => void openExternal(`${SITE}${page}?utm_source=app&utm_medium=card&utm_campaign=${c.campaignTag}`)}>
                <IonIcon aria-hidden="true" slot="start" icon={bookOutline} />{fill(t.readMore, { n })}
              </IonButton>
            )}
          </div>
          <IonButton fill="clear" size="small" color="medium" className={css.hide} aria-label={fill(t.hideLabel, { year: c.year })} onClick={hide}>{t.hide}</IonButton>
        </IonCardContent>
      </IonCard>
      <ReflectionSheet n={n} open={open} onClose={() => setOpen(false)} />
    </Section>
  );
}

function ReflectionSheet({ n, open, onClose }: { n: PersonalYearNumber; open: boolean; onClose: () => void }) {
  const app = useApp();
  const s = useStrings(), t = s.campaign;
  const questions = useMemo(() => reflectionQuestions(t, c.year, n), [t, n]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [intention, setIntention] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const active = app.intentions.filter(i => i.status === 'active');

  const submit = async () => {
    const body = reflectionBody(questions, answers);
    if (!body) { setError(true); return; }
    // Signed out with accounts, saving asks the person to sign in; the answers stay in the sheet.
    if (app.account.available && !app.account.signedIn) { app.openSignIn(); return; }
    const title = fill(t.entryTitle, { year: c.year });
    setBusy(true);
    let ok = true;
    if (intention) ok = await app.addReflection(intention, title, body);
    else app.addJournal('Reflection', title, body);
    setBusy(false);
    if (ok) { countEvent(c.campaignTag, 'app_reflection_saved'); setAnswers({}); setIntention(''); onClose(); }
  };

  return (
    <BottomSheet open={open} onClose={onClose} full kicker={fill(t.sheetKicker, { year: c.year })} title={t.sheetTitle}>
      <form className="stack" style={{ gap: 14 }} onSubmit={e => { e.preventDefault(); void submit(); }}>
        <p className={sec.text}>{t.sheetLead}</p>
        <IonList lines="none" className="field-list">
          {questions.map((q, i) => {
            const head = i === 0 || questions[i - 1].area !== q.area ? q.area : null;
            return (
              <IonItem key={q.id} className={css.question}>
                <div className={css.field}>
                  {head && <div className={css.area}>{head}</div>}
                  {/* The full question shown above the box (a box label would be cut off); the box carries it as its name. */}
                  <div className={css.prompt} aria-hidden="true">{q.question}</div>
                  <IonTextarea aria-label={q.question} fill="outline" autoGrow rows={2}
                    maxlength={ANSWER_MAX} placeholder={t.answer} value={answers[q.id] ?? ''}
                    onIonInput={e => { setError(false); setAnswers(a => ({ ...a, [q.id]: String(e.detail.value ?? '') })); }} />
                </div>
              </IonItem>
            );
          })}
          {active.length > 0 && (
            <IonItem>
              <IonSelect label={t.link} labelPlacement="stacked" interface="action-sheet" value={intention}
                onIonChange={e => setIntention(String(e.detail.value ?? ''))}>
                <IonSelectOption value="">{t.noLink}</IonSelectOption>
                {active.map(i => <IonSelectOption key={i.id} value={i.id}>{i.statement}</IonSelectOption>)}
              </IonSelect>
            </IonItem>
          )}
        </IonList>
        {error && <p className={css.error} role="alert">{t.needAnswer}</p>}
        <IonButton type="submit" expand="block" disabled={busy}>{t.save}</IonButton>
      </form>
    </BottomSheet>
  );
}
