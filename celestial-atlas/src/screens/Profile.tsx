import {
  IonAccordion, IonAccordionGroup, IonButton, IonIcon, IonInput, IonItem, IonLabel, IonList, IonNote,
  IonSegment, IonSegmentButton, IonSelect, IonSelectOption, IonText, IonToggle, useIonAlert,
} from '@ionic/react';
import {
  contrastOutline, documentTextOutline, helpBuoyOutline, languageOutline, logInOutline, logOutOutline, mailOutline, megaphoneOutline,
  notificationsOutline, optionsOutline, personCircleOutline, personOutline, refreshOutline, ribbonOutline, shieldCheckmarkOutline, timeOutline, trashOutline,
} from 'ionicons/icons';
import { SectionHead, type Tone } from '../ui/SectionHead';
import { useEffect, useState, type ReactNode } from 'react';
import { AVAILABLE_LOCALES, LANGUAGE_NAMES, useStrings, type Locale } from '../i18n';
import * as account from '../platform/account';
import { ApiError } from '../platform/api';
import { isBlueskyAdmin } from '../platform/bluesky';
import { isNative } from '../platform/native';
import { primePermission, pushSupport } from '../platform/push';
import type { ThemePref } from '../platform/theme';
import { PickerField } from '../ui/PickerField';
import { useApp } from '../state/store';
import { nameProblem, nameUsable } from '../state/validation';
import { CalcDetails } from '../ui/components';
import { DateTimeFields, TimeZoneCheck, blankDraft, draftFromProfile, draftToProfile, type Draft } from './BirthFields';
import { PlaceSearch } from './PlaceSearch';
import css from './screens.module.css';

/** Settings section of the Account page: birth details, account, preferences. */
export function AccountSettings() {
  const app = useApp();
  const strings = useStrings();
  const s = strings.profile;
  const o = strings.onboarding;
  const [alert] = useIonAlert();
  const p = app.profile;
  const [draft, setDraft] = useState<Draft>(() => (p ? draftFromProfile(p) : blankDraft));
  const set = (patch: Partial<Draft>) => setDraft(d => ({ ...d, ...patch }));
  const problem = nameProblem(draft.name);
  const support = pushSupport();
  // The Android app can always use on-device notifications; the web needs push.
  const notifPossible = isNative() || support === 'web';
  // News arrives only by push (the Firebase build on Android, or Web Push).
  const newsPossible = support === 'native' || support === 'web';

  const saveProfile = async () => {
    const next = nameUsable(draft.name) ? draftToProfile(draft) : null;
    if (!next) { app.showToast(s.invalid); return; }
    await app.setProfile(next);
    app.showToast(s.saved);
  };

  const confirmReset = () => void alert({
    message: s.resetConfirm,
    buttons: [
      { text: strings.common.cancel, role: 'cancel' },
      { text: s.reset, role: 'destructive', handler: () => { void app.resetAll(); } },
    ],
  });

  const confirmDelete = () => void alert({
    header: s.deleteTitle,
    message: s.deleteCopy,
    inputs: [{ name: 'confirm', type: 'text', placeholder: 'DELETE', attributes: { autocapitalize: 'characters', 'aria-label': 'DELETE' } }],
    buttons: [
      { text: strings.common.cancel, role: 'cancel' },
      {
        text: s.deleteAccount, role: 'destructive',
        handler: (values: { confirm?: string }) => {
          if (values.confirm?.trim() !== 'DELETE') return false;
          void account.deleteAccount().then(async () => {
            await app.resetAll();
            app.showToast(s.deleted);
          }).catch((e: unknown) => {
            if (e instanceof ApiError && e.code === 'REAUTH_REQUIRED') { app.showToast(s.deleteReauth); app.openSignIn(); return; }
            app.showToast(e instanceof ApiError && e.code === 'ACTIVE_SUBSCRIPTION' ? s.deleteActiveSub : e instanceof Error ? e.message : String(e));
          });
          return true;
        },
      },
    ],
  });

  // Administrators also see Bluesky posting; the server decides who is one.
  const [admin, setAdmin] = useState(false);
  const signedIn = app.account.signedIn;
  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    void isBlueskyAdmin().then(ok => { if (live) setAdmin(ok); });
    return () => { live = false; };
  }, [signedIn]);

  const section = (label: string, icon: string, tone: Tone, children: ReactNode) => (
    <section className={css.menuSection}>
      <SectionHead icon={icon} tone={tone} title={label} />
      {children}
    </section>
  );

  return (
    <div className="stack" style={{ gap: 22 }}>

      {app.account.available && section(s.account, personCircleOutline, 'amber', (
        <IonList lines="full" className={css.menuList}>
          {app.account.email ? (
            <>
              <IonItem>
                <IonIcon aria-hidden="true" slot="start" icon={mailOutline} className={css.menuIcon} />
                <IonLabel className="ion-text-wrap">
                  <h3>{s.email}</h3>
                  <p className={css.menuEmail}>{app.account.email}</p>
                  <p>{app.account.syncing ? s.syncing : s.synced}</p>
                </IonLabel>
              </IonItem>
              <IonItem button detail={false} lines="none" onClick={() => void app.signOut()}>
                <IonIcon aria-hidden="true" slot="start" icon={logOutOutline} className={css.menuIcon} />
                <IonLabel>{s.signOut}</IonLabel>
              </IonItem>
            </>
          ) : (
            <IonItem button detail lines="none" onClick={app.openSignIn}>
              <IonIcon aria-hidden="true" slot="start" icon={logInOutline} className={css.menuIcon} />
              <IonLabel className="ion-text-wrap">
                <h3>{s.signInRow}</h3>
                <p>{s.notSignedIn}</p>
              </IonLabel>
            </IonItem>
          )}
        </IonList>
      ))}

      {section(s.notifSection, notificationsOutline, 'violet', (
        <IonList lines="full" className={css.menuList}>
          <IonItem>
            <IonIcon aria-hidden="true" slot="start" icon={notificationsOutline} className={css.menuIcon} />
            <IonToggle checked={app.notif.enabled && notifPossible} disabled={!notifPossible}
              onIonChange={e => {
                // Safari only shows the permission prompt during the tap itself.
                if (e.detail.checked) primePermission();
                void app.setNotif({ ...app.notif, enabled: e.detail.checked });
              }}>
              <IonLabel className="ion-text-wrap">
                <h3>{s.notifTitle}</h3>
                <p>{s.notifCopy}</p>
              </IonLabel>
            </IonToggle>
          </IonItem>
          {app.notif.enabled && notifPossible && (
            <IonItem>
              <IonIcon aria-hidden="true" slot="start" icon={timeOutline} className={css.menuIcon} />
              <PickerField kind="time" label={s.notifTime} value={app.notif.time}
                onChange={time => void app.setNotif({ ...app.notif, time })} />
            </IonItem>
          )}
          <IonItem lines="none">
            <IonIcon aria-hidden="true" slot="start" icon={megaphoneOutline} className={css.menuIcon} />
            <IonToggle checked={app.notif.news && newsPossible} disabled={!newsPossible}
              onIonChange={e => {
                if (e.detail.checked) primePermission();
                void app.setNotif({ ...app.notif, news: e.detail.checked });
              }}>
              <IonLabel className="ion-text-wrap">
                <h3>{s.newsTitle}</h3>
                <p>{s.newsCopy}</p>
              </IonLabel>
            </IonToggle>
          </IonItem>
          {(support === 'needs-home-screen' || (support === 'unsupported' && !isNative()) || app.notifIssue) && (
            <div className={css.menuFoot}>
              {support === 'needs-home-screen' && <p className="small" style={{ margin: 0 }}>{s.notifHomeScreen}</p>}
              {support === 'unsupported' && !isNative() && <p className="small" style={{ margin: 0 }}>{s.notifUnsupported}</p>}
              {app.notifIssue && <IonText color="danger"><p className="small" style={{ margin: 0 }} role="alert">{app.notifIssue === 'blocked' ? s.notifBlocked : s.notifFailed}</p></IonText>}
            </div>
          )}
        </IonList>
      ))}

      {section(s.preferences, optionsOutline, 'teal', (
        <IonList lines="full" className={css.menuList}>
          <IonItem>
            <IonIcon aria-hidden="true" slot="start" icon={languageOutline} className={css.menuIcon} />
            <IonSelect label={s.language} interface="action-sheet" value={app.locale}
              onIonChange={e => app.setLocale(e.detail.value as Locale)}>
              {AVAILABLE_LOCALES.map(l => <IonSelectOption key={l} value={l} lang={l}>{LANGUAGE_NAMES[l]}</IonSelectOption>)}
            </IonSelect>
          </IonItem>
          <IonItem lines="none" className={css.menuStacked}>
            <IonIcon aria-hidden="true" slot="start" icon={contrastOutline} className={css.menuIcon} />
            <IonLabel id="appearance-label">{s.appearance}</IonLabel>
          </IonItem>
          <IonItem lines="none" className={css.menuSegment}>
            <IonSegment mode="ios" className="pill-segment" value={app.theme} aria-labelledby="appearance-label" onIonChange={e => app.setTheme(e.detail.value as ThemePref)}>
              <IonSegmentButton value="system"><IonLabel>{s.themeSystem}</IonLabel></IonSegmentButton>
              <IonSegmentButton value="light"><IonLabel>{s.themeLight}</IonLabel></IonSegmentButton>
              <IonSegmentButton value="dark"><IonLabel>{s.themeDark}</IonLabel></IonSegmentButton>
            </IonSegment>
          </IonItem>
        </IonList>
      ))}

      {p && section(s.eyebrow, personOutline, 'amber', (
        <IonAccordionGroup className={`${css.menuList} menu-card`}>
          <IonAccordion value="birth" className={css.menuAccordion}>
            <IonItem slot="header" lines="none">
              <IonIcon aria-hidden="true" slot="start" icon={personCircleOutline} className={css.menuIcon} />
              <IonLabel>{s.birthDetails}</IonLabel>
              <IonNote slot="end" className={css.menuValue}>{p.name}</IonNote>
            </IonItem>
            <div slot="content" className="stack" style={{ gap: 6, padding: '4px 16px 16px' }}>
              <IonList lines="none" className="field-list">
                <IonItem>
                  <IonInput label={s.fullName} labelPlacement="stacked" fill="outline" value={draft.name} autocomplete="name"
                    onIonInput={e => set({ name: String(e.detail.value ?? '') })} />
                </IonItem>
              </IonList>
              {problem && <IonText color="danger" role="alert"><p className="small-text">{o[problem]}</p></IonText>}
              <DateTimeFields draft={draft} set={set} />
              <PlaceSearch value={draft.place} onChange={place => set({ place, disambiguation: undefined })} label={s.changePlace} />
              <TimeZoneCheck draft={draft} set={set} />
              <IonButton onClick={() => void saveProfile()}>{s.save}</IonButton>
              {app.derived && <CalcDetails records={[app.derived.chart.record]} summary={strings.common.howCalculated} />}
            </div>
          </IonAccordion>
        </IonAccordionGroup>
      ))}

      {section(s.help, helpBuoyOutline, 'teal', (
        <IonList lines="full" className={css.menuList}>
          <IonItem button detail lines="none" onClick={() => app.go('support')}>
            <IonIcon aria-hidden="true" slot="start" icon={helpBuoyOutline} className={css.menuIcon} />
            <IonLabel className="ion-text-wrap">
              <h3>{s.support}</h3>
              <p>{s.supportCopy}</p>
            </IonLabel>
          </IonItem>
        </IonList>
      ))}

      {section(s.legal, documentTextOutline, 'violet', (
        <IonList lines="full" className={css.menuList}>
          <IonItem button detail onClick={() => app.go('privacy')}>
            <IonIcon aria-hidden="true" slot="start" icon={shieldCheckmarkOutline} className={css.menuIcon} />
            <IonLabel>{s.privacy}</IonLabel>
          </IonItem>
          <IonItem button detail onClick={() => app.go('terms')}>
            <IonIcon aria-hidden="true" slot="start" icon={documentTextOutline} className={css.menuIcon} />
            <IonLabel>{s.terms}</IonLabel>
          </IonItem>
          <IonItem button detail lines="none" onClick={() => app.go('credits')}>
            <IonIcon aria-hidden="true" slot="start" icon={ribbonOutline} className={css.menuIcon} />
            <IonLabel>{s.credits}</IonLabel>
          </IonItem>
        </IonList>
      ))}

      {admin && signedIn && section('Administration', shieldCheckmarkOutline, 'teal', (
        <IonList lines="full" className={css.menuList}>
          <IonItem button detail lines="none" onClick={() => app.go('bluesky')}>
            <IonIcon aria-hidden="true" slot="start" icon={megaphoneOutline} className={css.menuIcon} />
            <IonLabel>Bluesky</IonLabel>
          </IonItem>
        </IonList>
      ))}

      <section className={css.dangerZone} aria-labelledby="danger-zone">
        <h2 id="danger-zone" className={css.dangerLabel}><span>{s.dangerZone}</span></h2>
        {app.account.available && app.account.email && (
          <button type="button" className={css.dangerButton} onClick={confirmDelete}>
            <IonIcon aria-hidden="true" icon={trashOutline} />{s.deleteAccount}
          </button>
        )}
        <button type="button" className={css.dangerButton} onClick={confirmReset}>
          <IonIcon aria-hidden="true" icon={refreshOutline} />{s.reset}
        </button>
      </section>
    </div>
  );
}
