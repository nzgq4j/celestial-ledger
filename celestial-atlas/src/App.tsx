import {
  IonAlert, IonApp, IonButton, IonContent, IonFooter, IonIcon, IonModal, IonTabBar, IonTabButton, IonLabel, IonToast,
} from '@ionic/react';
import { albumsOutline, arrowBackOutline, calculatorOutline, personCircleOutline, sparklesOutline, sunnyOutline } from 'ionicons/icons';
import { Suspense, lazy, useEffect, useState } from 'react';
import { LocaleContext, fill, stringsFor, useStrings } from './i18n';
import { updatePassword } from './platform/account';
import { hideNativeSplash, setupSystemBars } from './platform/native';
import { Account } from './screens/Account';
import { Legal } from './screens/Legal';
import { Numbers } from './screens/Numbers';
import { Onboarding } from './screens/Onboarding';
import { Paywall } from './screens/Paywall';
import { ReportScreen } from './screens/Report';
import { SignIn, SignInPage } from './screens/SignIn';
import { IntentionSheetHost } from './ui/Intentions';
import { Splash } from './screens/Splash';
import { Stars } from './screens/Stars';
import { Tarot } from './screens/Tarot';
import { GuestToday, Today } from './screens/Today';
import { useOpenReport } from './screens/todayModel';
import { DesktopToday } from './screens/DesktopToday';
import { DesktopNav } from './ui/DesktopNav';
import dcss from './ui/desktop.module.css';
import { desktopEligible, useWideWindow } from './ui/useDesktop';
import { Capacitor } from '@capacitor/core';
import { NeedsChart } from './ui/NeedsChart';
import css from './screens/screens.module.css';
import { useApp, type TabId } from './state/store';
import { Starfield } from './ui/components';

const TABS: { id: TabId; icon: string; label: 'home' | 'stars' | 'numbers' | 'tarot' | 'account' }[] = [
  { id: 'home', icon: sunnyOutline, label: 'home' },
  { id: 'stars', icon: sparklesOutline, label: 'stars' },
  { id: 'numbers', icon: calculatorOutline, label: 'numbers' },
  { id: 'tarot', icon: albumsOutline, label: 'tarot' },
  // The Account tab holds the journal and settings (/m/journal and /m/profile).
  { id: 'profile', icon: personCircleOutline, label: 'account' },
];
/** Screens reached from the tab bar; everything else gets a back button. */
const MAIN_TABS = new Set<TabId>(['home', 'stars', 'numbers', 'tarot', 'journal', 'profile']);
/** Ask the Atlas belongs to the Tarot tab. */
const selectedTab = (tab: TabId): TabId | undefined => (tab === 'journal' ? 'profile' : tab === 'ask' ? 'tarot' : MAIN_TABS.has(tab) ? tab : undefined);

/** How long the animated web splash shows after the native splash hides. */
const SPLASH_MS = 2600;

// The Credits page carries every licence text, so it loads only when opened.
const Credits = lazy(() => import('./screens/Credits').then(m => ({ default: m.Credits })));
// Bluesky posting: administrators only, so it loads only when opened.
// The Reading Room's article screen loads only when an article is opened.
const ReadingArticle = lazy(() => import('./screens/ReadingArticle').then(m => ({ default: m.ReadingArticle })));
// Support (guides, questions and the knowledge base) loads only when opened.
const Support = lazy(() => import('./screens/Support').then(m => ({ default: m.Support })));
// Ask the Atlas carries its own drawing and sound code, so it loads only when opened.
const AskAtlas = lazy(() => import('./screens/AskAtlas').then(m => ({ default: m.AskAtlas })));
const BlueskyAdmin = lazy(() => import('./screens/BlueskyAdmin').then(m => ({ default: m.BlueskyAdmin })));

export function App() {
  const app = useApp();
  const locale = app.locale;
  const s = stringsFor(locale);
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  const [splashDone, setSplashDone] = useState(false);
  const [skipOnboarding, setSkipOnboarding] = useState(false);
  const wide = useWideWindow();
  const desktop = desktopEligible({ native: Capacitor.isNativePlatform(), wide, signedIn: app.account.signedIn, hasProfile: !!app.profile });
  const openSunHoroscope = () => { app.setUi({ period: 'daily', horoSign: null }); app.go('stars', 'horoscope'); };

  useEffect(() => {
    void setupSystemBars();
    void hideNativeSplash();
    const t = setTimeout(() => setSplashDone(true), SPLASH_MS);
    return () => clearTimeout(t);
  }, []);

  // Legal pages, credits, Reading Room articles, Support and Ask the Atlas (free, nothing personal) are reachable without an account.
  const legal = app.tab === 'privacy' || app.tab === 'terms' || app.tab === 'credits' || app.tab === 'reading' || app.tab === 'support' || app.tab === 'ask';
  // With accounts, nothing personal opens without one: sign in first, then the account's data loads.
  const needsAccount = app.account.available && !app.account.signedIn;
  const accountLoading = app.account.signedIn && !app.account.ready && !app.profile;
  let content;
  // First run: onboarding comes first; the account step follows it, or comes straight away
  // when the person chooses to sign in instead. Both paths end on the horoscope for their sun sign.
  if (!app.loaded || !splashDone) content = <Splash />;
  else if (legal) content = <Shell />;
  else if (needsAccount && (app.profile || skipOnboarding)) content = <SignInPage />;
  else if (accountLoading) content = <Splash />;
  else if (!app.profile && app.guest) content = <Shell />;
  else if (!app.profile) content = <Onboarding onSkip={needsAccount ? () => { openSunHoroscope(); setSkipOnboarding(true); } : undefined}
    onLookAround={() => { app.setUi({ period: 'daily', horoSign: null }); app.go('home'); app.setGuest(true); }} />;
  else content = <Shell />;

  return (
    <LocaleContext.Provider value={locale}>
      <IonApp>
        <Starfield />
        {content}
        <IonModal isOpen={app.paywall} onDidDismiss={app.closePaywall} aria-labelledby="paywall-title">
          <Paywall />
        </IonModal>
        <IonModal isOpen={app.signInOpen && (!needsAccount || (app.guest && !app.profile))} onDidDismiss={app.closeSignIn} aria-labelledby="signin-title">
          <SignIn />
        </IonModal>
        <IntentionSheetHost />
        <IonAlert
          isOpen={app.passwordPrompt}
          header={s.signin.newPasswordTitle}
          backdropDismiss={false}
          inputs={[{ name: 'password', type: 'password', placeholder: s.signin.newPasswordLabel, attributes: { autocomplete: 'new-password', minlength: 8, 'aria-label': s.signin.newPasswordLabel } }]}
          buttons={[
            { text: s.common.cancel, role: 'cancel', handler: () => app.closePasswordPrompt() },
            {
              text: s.signin.newPasswordSave,
              handler: (values: { password?: string }) => {
                const pw = values.password ?? '';
                if (pw.length < 8) { app.showToast(s.signin.passwordTooShort); return false; }
                void updatePassword(pw).then(() => app.showToast(s.signin.newPasswordSaved), (e: unknown) => app.showToast(e instanceof Error ? e.message : String(e)));
                app.closePasswordPrompt();
                return true;
              },
            },
          ]}
        />
        {/* The store closes the toast 2.6 s after the latest message, so a following message gets its full time. */}
        <IonToast isOpen={!!app.toast} message={app.toast ?? ''} position="bottom" positionAnchor={desktop ? undefined : 'atlas-tabbar'} />
      </IonApp>
    </LocaleContext.Provider>
  );
}

function Shell() {
  const app = useApp();
  const s = useStrings();
  const openReport = useOpenReport();
  const wide = useWideWindow();
  // Signed-in members on a wide web browser get the desktop dashboard: a left menu in place of the tab bar.
  const desktop = desktopEligible({ native: Capacitor.isNativePlatform(), wide, signedIn: app.account.signedIn, hasProfile: !!app.profile });
  const sub = !desktop && !MAIN_TABS.has(app.tab);

  const screen = (() => {
    if (app.tab === 'privacy' || app.tab === 'terms') return <Legal kind={app.tab} />;
    if (app.tab === 'credits') return <Suspense fallback={null}><Credits /></Suspense>;
    if (app.tab === 'reading') return <Suspense fallback={null}><ReadingArticle /></Suspense>;
    if (app.tab === 'support') return <Suspense fallback={null}><Support /></Suspense>;
    if (app.tab === 'ask') return <Suspense fallback={null}><AskAtlas /></Suspense>;
    if (app.tab === 'bluesky') return <Suspense fallback={null}><BlueskyAdmin /></Suspense>;
    if (app.tab === 'profile' || app.tab === 'journal') return <Account />;
    // Looking around without a chart: the screens that need one say so.
    if (!app.profile && app.guest) {
      switch (app.tab) {
        case 'stars': return <Stars />;
        case 'tarot': return <Tarot />;
        case 'numbers': return <NeedsChart />;
        default: return <GuestToday />;
      }
    }
    if (app.derivedError || !app.derived) {
      return (
        <div className="panel stack" style={{ gap: 12 }}>
          <p className="body">{s.common.chartError}</p>
          <IonButton onClick={() => app.go('profile', 'settings')}>{s.common.openProfile}</IonButton>
        </div>
      );
    }
    switch (app.tab) {
      case 'home': return desktop && app.ui.todaySection === 'all' ? <DesktopToday /> : <Today />;
      case 'stars': return <Stars />;
      case 'numbers': return <Numbers />;
      case 'tarot': return <Tarot />;
      case 'report': return app.report ? <ReportScreen /> : <Today />;
      default: return <Today />;
    }
  })();

  const currentTab = selectedTab(app.tab);

  return (
    <div className={`ion-page${desktop ? ` ${dcss.shell}` : ''}`} id="atlas-shell" data-layout={desktop ? 'desktop' : 'phone'}>
      {/* No header bar: this keeps the status-bar area solid so content never scrolls under the clock. */}
      <div className={css.safeTop} aria-hidden="true" />
      {desktop && <DesktopNav onReport={openReport} />}
      <IonContent fullscreen>
        <main className={`${css.main}${desktop ? ` ${dcss.main}` : ''}`}>
          {sub && (
            <div className={css.backRow}>
              <IonButton fill="clear" size="small" onClick={() => { if (!app.back()) app.go('home'); }}>
                <IonIcon aria-hidden="true" slot="start" icon={arrowBackOutline} />
                {s.common.back}
              </IonButton>
            </div>
          )}
          {app.viewing && (
            <div className={css.viewingBar} role="status">
              <span>{fill(s.charts.viewing, { name: app.viewing.profile.name })}</span>
              <IonButton size="small" fill="outline" onClick={() => app.viewChart(null)}>{s.charts.backToMine}</IonButton>
            </div>
          )}
          {screen}
        </main>
      </IonContent>
      {!desktop && (app.profile || app.guest) && (
        <IonFooter>
          {/* Ionic's React tab bar only tracks router links, which this app does not use, so each button gets its
              own selected state from the current screen. */}
          <IonTabBar id="atlas-tabbar" aria-label={s.tabs.label}>
            {TABS.map(t => (
              <IonTabButton key={t.id} tab={t.id} selected={currentTab === t.id} onClick={() => app.go(t.id)}>
                <IonIcon aria-hidden="true" icon={t.icon} />
                <IonLabel>{s.tabs[t.label]}</IonLabel>
              </IonTabButton>
            ))}
          </IonTabBar>
        </IonFooter>
      )}
    </div>
  );
}
