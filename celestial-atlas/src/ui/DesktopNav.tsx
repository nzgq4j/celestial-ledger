import { IonIcon } from '@ionic/react';
import {
  albumsOutline,
  bookmarksOutline,
  calculatorOutline,
  calendarOutline,
  documentTextOutline,
  flagOutline,
  planetOutline,
  libraryOutline,
  peopleOutline,
  ribbonOutline,
  settingsOutline,
  sparklesOutline,
  sunnyOutline,
} from 'ionicons/icons';
import { useStrings } from '../i18n';
import { useApp, type AccountTab, type TabId } from '../state/store';
import css from './desktop.module.css';

type Item = {
  key: string;
  icon: string;
  label: string;
  active: boolean;
  onClick: () => void;
};

/**
 * The desktop dashboard's left menu: the five phone tabs, the Account page's sections and the
 * Atlas Report, each opening the same screen the phone layout opens.
 */
export function DesktopNav({ onReport }: { onReport: () => void }) {
  const app = useApp();
  const s = useStrings();
  const tab: TabId = app.tab;
  const onAccount = tab === 'profile' || tab === 'journal';
  const home = (section: 'all' | 'energy') => {
    app.setUi({ todaySection: section });
    app.go('home');
  };
  // The journal is the Account page's default section, so it has no sub-route.
  const account = (sub: AccountTab) => app.go('profile', sub === 'journal' ? undefined : sub);
  const accountItem = (sub: AccountTab, icon: string, label: string): Item => ({
    key: sub,
    icon,
    label,
    active: onAccount && app.accountTab === sub,
    onClick: () => account(sub),
  });

  const main: Item[] = [
    {
      key: 'home',
      icon: sunnyOutline,
      label: s.tabs.home,
      active: tab === 'home' && app.ui.todaySection !== 'energy',
      onClick: () => home('all'),
    },
    {
      key: 'stars',
      icon: sparklesOutline,
      label: s.tabs.stars,
      active: tab === 'stars',
      onClick: () => app.go('stars'),
    },
    {
      key: 'numbers',
      icon: calculatorOutline,
      label: s.tabs.numbers,
      active: tab === 'numbers',
      onClick: () => app.go('numbers'),
    },
    {
      key: 'tarot',
      icon: albumsOutline,
      label: s.tabs.tarot,
      active: tab === 'tarot',
      onClick: () => app.go('tarot'),
    },
    {
      key: 'ask',
      icon: planetOutline,
      label: s.ask.name,
      active: tab === 'ask',
      onClick: () => app.go('ask'),
    },
    {
      key: 'energy',
      icon: calendarOutline,
      label: s.energy.title,
      active: tab === 'home' && app.ui.todaySection === 'energy',
      onClick: () => home('energy'),
    },
  ];
  const yours: Item[] = [
    accountItem('journal', bookmarksOutline, s.journal.title),
    accountItem('intentions', flagOutline, s.intentions.section),
    accountItem('badges', ribbonOutline, s.badges.section),
    accountItem('charts', peopleOutline, s.charts.section),
    accountItem('reading', libraryOutline, s.reading.section),
    {
      key: 'report',
      icon: documentTextOutline,
      label: s.today.reportKicker,
      active: tab === 'report',
      onClick: onReport,
    },
  ];

  const list = (items: Item[]) => (
    <ul className={css.navList}>
      {items.map(i => (
        <li key={i.key}>
          <button type="button" className={css.navItem} aria-current={i.active ? 'page' : undefined} onClick={i.onClick} data-desktop-nav={i.key}>
            <IonIcon aria-hidden="true" icon={i.icon} />
            <span>{i.label}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <nav className={css.rail} aria-label={s.tabs.label}>
      <button type="button" className={css.brand} onClick={() => home('all')}>
        <img src="/favicon.svg" alt="" width={30} height={30} />
        <span>{s.appName}</span>
      </button>
      {list(main)}
      <div className={css.navRule} role="separator" />
      {list(yours)}
      <div className={css.navFoot}>
        {list([accountItem('settings', settingsOutline, s.profile.settings)])}
      </div>
    </nav>
  );
}
