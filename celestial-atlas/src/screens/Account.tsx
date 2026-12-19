import { IonButton, IonIcon, IonSelect, IonSelectOption } from '@ionic/react';
import { chevronForward, settingsOutline } from 'ionicons/icons';
import { fill, useStrings } from '../i18n';
import { billing } from '../platform/billing';
import { useApp, type AccountTab } from '../state/store';
import { Badges } from './Badges';
import { Charts } from './Charts';
import { Journal } from './Journal';
import { IntentionsPanel } from '../ui/Intentions';
import { ReadingRoom } from './ReadingRoom';
import { AccountSettings } from './Profile';
import css from './screens.module.css';

/** The More tab: who is signed in and the plan, then one Section selector (Journal, Reading Room, Intentions, Charts, Badges). Settings opens from the gear. */
export function Account() {
  const app = useApp();
  const strings = useStrings();
  const s = strings.profile;
  // Signed in: the account's own name. Signed out: the name on this device's chart.
  const name = app.account.name || app.profile?.name.trim() || s.account;
  const email = app.account.email;
  const m = app.account.membership;
  const date = (iso: string) => new Date(iso).toLocaleDateString(app.locale, { year: 'numeric', month: 'long', day: 'numeric' });
  const settings = app.accountTab === 'settings';
  const planAction = app.premium ? (billing.isDemo ? s.cancelTrial : s.manage) : s.upgrade;

  return (
    <div className="screen fade-up" style={{ gap: 18, maxWidth: 720 }}>
      <div className={css.accountHead}>
        <span className={css.avatar} aria-hidden="true">{name.charAt(0).toUpperCase() || '·'}</span>
        <div className={css.accountWho}>
          <h1 className={css.accountName}>{name}</h1>
          {app.account.available && (
            <p className="small" style={{ margin: 0, overflowWrap: 'anywhere' }}>{email ?? s.notSignedInShort}</p>
          )}
        </div>
        <IonButton fill="clear" className={`${css.settingsGear} ${settings ? css.settingsGearOn : ''}`} aria-label={s.settings} aria-pressed={settings}
          onClick={() => app.setAccountTab('settings')}>
          <IonIcon slot="icon-only" aria-hidden="true" icon={settingsOutline} />
        </IonButton>
      </div>

      <button type="button" className={`${css.planCard} ${app.premium ? css.planActive : ''}`}
        onClick={() => void app.manageMembership()}>
        <span className={css.planTop}>
          <span className={css.planKicker}>{s.currentPlan}</span>
          {app.premium && <span className={css.planBadge}>{s.active}</span>}
        </span>
        <span className={css.planName}>{app.premium ? strings.common.atlasPlus : s.free}</span>
        {m?.currentPeriodEnd && (
          <span className={css.planNote}>{fill(m.cancelAtPeriodEnd ? s.ends : s.renews, { date: date(m.currentPeriodEnd) })}</span>
        )}
        <span className={css.planAction}>{planAction}<IonIcon aria-hidden="true" icon={chevronForward} /></span>
      </button>

      <nav className={css.selectors} style={{ margin: 0 }} aria-label={s.sections}>
        <IonSelect className={css.selector} label={strings.stars.sectionLabel} labelPlacement="stacked" interface="action-sheet"
          interfaceOptions={{ cssClass: 'atlas-menu atlas-menu-kicker', header: strings.stars.sectionLabel }}
          value={settings ? undefined : app.accountTab} placeholder={s.settings}
          onIonChange={e => { if (e.detail.value) app.setAccountTab(e.detail.value as AccountTab); }}>
          <IonSelectOption value="journal">{strings.journal.title}</IonSelectOption>
          <IonSelectOption value="reading">{strings.reading.section}</IonSelectOption>
          <IonSelectOption value="intentions">{strings.intentions.section}</IonSelectOption>
          <IonSelectOption value="charts">{strings.charts.section}</IonSelectOption>
          <IonSelectOption value="badges">{strings.badges.section}</IonSelectOption>
        </IonSelect>
      </nav>

      {app.accountTab === 'journal' ? <Journal /> : app.accountTab === 'intentions' ? <IntentionsPanel /> : app.accountTab === 'reading' ? <ReadingRoom /> : app.accountTab === 'charts' ? <Charts /> : app.accountTab === 'badges' ? <Badges /> : (
        <section className="stack" style={{ gap: 12 }} aria-label={s.settings}>
          <AccountSettings />
        </section>
      )}
    </div>
  );
}
