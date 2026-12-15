import { IonCard, IonCardHeader, IonCardSubtitle, IonIcon, IonItem, IonLabel, IonList, IonNote, IonProgressBar } from '@ionic/react';
import {
  albumsOutline, apertureOutline, createOutline, ellipseOutline, giftOutline, moonOutline, partlySunnyOutline,
  sparklesOutline, sunnyOutline,
} from 'ionicons/icons';
import { fill, useStrings } from '../i18n';
import { BADGE_IDS, progressOf, type BadgeId } from '../state/badges';
import { useApp } from '../state/store';
import css from './screens.module.css';

const ICONS: Record<BadgeId, string> = {
  first_light: sunnyOutline,
  seven_dawns: partlySunnyOutline,
  first_entry: createOutline,
  every_lens: apertureOutline,
  daily_draw: albumsOutline,
  major_arcana: sparklesOutline,
  new_moon: ellipseOutline,
  full_moon: moonOutline,
  solar_return: giftOutline,
};

/** Badges section of the Account page. Nothing here can be lost: no streaks, no counters that go down. */
export function Badges() {
  const app = useApp();
  const s = useStrings().badges;
  const earnedCount = BADGE_IDS.filter(id => app.badges.earned[id]).length;
  const date = (iso: string) => new Date(iso).toLocaleDateString(app.locale, { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="stack" style={{ gap: 18 }}>
      <IonCard>
        <IonCardHeader>
          <div className={css.chartsHead}>
            <IonCardSubtitle className="eyebrow">{s.section}</IonCardSubtitle>
            <IonNote>{fill(s.count, { n: earnedCount, total: BADGE_IDS.length })}</IonNote>
          </div>
          <p className="small" style={{ margin: '8px 0 0' }}>{s.intro}</p>
        </IonCardHeader>
        <IonList lines="full" className={css.badgeList}>
          {BADGE_IDS.map(id => {
            const item = s.items[id];
            const when = app.badges.earned[id];
            const progress = when ? null : progressOf(app.badges, id);
            return (
              <IonItem key={id} className={when ? css.badgeEarned : css.badgeOpen} data-badge={id} data-earned={when ? 'true' : 'false'}>
                <span className={css.badgeMedal} slot="start" aria-hidden="true"><IonIcon icon={ICONS[id]} /></span>
                <IonLabel className="ion-text-wrap">
                  <h2 className={`serif ${css.badgeName}`} style={{ fontSize: 20, fontWeight: 600 }}>{item.name}</h2>
                  <p>{item.desc}</p>
                  {when ? (
                    <p className={css.badgeStatus}>{fill(s.earnedOn, { date: date(when) })}</p>
                  ) : progress ? (
                    <div className={css.badgeProgress}>
                      <IonProgressBar value={progress.done / progress.total}
                        aria-label={fill(s.progressLabel, { name: item.name, done: progress.done, total: progress.total })} />
                      <span className={css.badgeCount}>{fill(s.progress, { done: progress.done, total: progress.total })}</span>
                    </div>
                  ) : (
                    <p className={css.badgeStatus}>{s.notYet}</p>
                  )}
                </IonLabel>
              </IonItem>
            );
          })}
        </IonList>
      </IonCard>
    </div>
  );
}
