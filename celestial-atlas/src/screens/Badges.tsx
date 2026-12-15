import { IonButton, IonCard, IonCardHeader, IonCardSubtitle, IonIcon, IonModal, IonNote, IonProgressBar, useIonAlert } from '@ionic/react';
import { useState } from 'react';
import { canShareImages, shareImage } from '../platform/share';
import { renderBadgeCard } from '../ui/shareCard';
import {
  albums, aperture, contrast, create, ellipse, flag, flash, gift, heart, helpOutline, keyOutline, moon, partlySunny, shareSocialOutline,
  planet, sparkles, star, sunny,
} from 'ionicons/icons';
import { fill, useStrings } from '../i18n';
import {
  BADGE_GROUPS, BADGE_IDS, eventText, progressOf, type BadgeGroupId, type BadgeId, type EventBadge, type EventIcon,
  type ShieldColor,
} from '../state/badges';
import { useApp } from '../state/store';
import { BadgeShield } from '../ui/BadgeShield';
import css from './screens.module.css';

const ICONS: Record<BadgeId, string> = {
  first_light: sunny,
  seven_dawns: partlySunny,
  first_entry: create,
  every_lens: aperture,
  daily_draw: albums,
  major_arcana: sparkles,
  new_moon: ellipse,
  full_moon: moon,
  solar_return: gift,
};

const EVENT_ICONS: Record<EventIcon, string> = {
  star, moon, sun: sunny, eclipse: contrast, comet: flash, planet, gift, heart, flag, sparkles,
};

/** What the badge window shows: the shield as it is now, then the text. */
interface BadgeDetail {
  key: string;
  icon: string;
  color: ShieldColor;
  earned: boolean;
  name: string;
  desc: string;
  status: string;
  progress: { done: number; total: number } | null;
}

const GROUP_COLORS: Record<BadgeGroupId, ShieldColor> = { practice: 'gold', journal: 'rose', tarot: 'violet', sky: 'blue' };

/** Badges section of the Account page. Nothing here can be lost: no streaks, no counters that go down. */
export function Badges() {
  const app = useApp();
  const s = useStrings().badges;
  const [alert] = useIonAlert();
  const [detail, setDetail] = useState<BadgeDetail | null>(null);
  const [sharing, setSharing] = useState(false);
  const shareable = canShareImages();

  const share = async (d: BadgeDetail) => {
    setSharing(true);
    try {
      const card = await renderBadgeCard({ icon: d.icon, color: d.color, name: d.name, desc: d.desc, date: d.status, eyebrow: s.shareEyebrow });
      const file = `celestial-atlas-${d.key.replace(/[^a-z0-9_]/g, '-')}.png`;
      const r = await shareImage(card, file, fill(s.shareText, { name: d.name }), fill(s.shareTitle, { name: d.name }), 'https://www.celestialatlas.app');
      if (r === 'saved') app.showToast(s.shareSaved);
    } catch {
      app.showToast(s.shareFailed);
    } finally {
      setSharing(false);
    }
  };
  const earnedCount = BADGE_IDS.filter(id => app.badges.earned[id]).length;
  const events = app.badges.events;
  const date = (iso: string) => new Date(iso).toLocaleDateString(app.locale, { year: 'numeric', month: 'long', day: 'numeric' });

  const statusOf = (id: BadgeId) => {
    const when = app.badges.earned[id];
    if (when) return { earned: true, text: s.earnedShort, progress: null };
    const progress = progressOf(app.badges, id);
    return { earned: false, text: progress ? fill(s.progress, { done: progress.done, total: progress.total }) : s.notYet, progress };
  };

  const colorOf = (id: BadgeId): ShieldColor => GROUP_COLORS[BADGE_GROUPS.find(g => (g.badges as readonly BadgeId[]).includes(id))!.id];

  const showBadge = (id: BadgeId) => {
    const item = s.items[id];
    const when = app.badges.earned[id];
    const st = statusOf(id);
    setDetail({
      key: id, icon: ICONS[id], color: colorOf(id), earned: st.earned, name: item.name, desc: item.desc,
      status: when ? fill(s.earnedOn, { date: date(when) }) : st.progress ? st.text : s.notYet, progress: st.progress,
    });
  };

  const showEvent = (e: EventBadge) => {
    setDetail({
      key: `event:${e.id}`, icon: EVENT_ICONS[e.icon], color: e.color, earned: true, name: eventText(e.names, app.locale),
      desc: eventText(e.blurbs, app.locale), status: fill(s.earnedOn, { date: date(e.earnedAt) }), progress: null,
    });
  };

  const showSecret = () => {
    setDetail({ key: 'secret', icon: helpOutline, color: 'gold', earned: false, name: s.secret, desc: s.secretDesc, status: s.hidden, progress: null });
  };

  const enterCode = () => {
    if (!app.account.signedIn) {
      void alert({
        header: s.enterCode,
        message: s.signInForCode,
        buttons: [{ text: s.cancel, role: 'cancel' }, { text: s.signIn, handler: () => app.openSignIn() }],
      });
      return;
    }
    void alert({
      header: s.enterCode,
      inputs: [{ name: 'code', type: 'text', placeholder: s.codeLabel, attributes: { 'aria-label': s.codeLabel, autocapitalize: 'characters', autocomplete: 'off', maxlength: 40 } }],
      buttons: [
        { text: s.cancel, role: 'cancel' },
        {
          text: s.unlock,
          handler: (values: { code?: string }) => {
            const code = (values.code ?? '').trim();
            if (!code) return false;
            void app.redeemCode(code).then(r => {
              if (r.status === 'earned') app.showToast(fill(s.codeEarned, { name: eventText(r.event.names, app.locale) }));
              else if (r.status === 'already') app.showToast(fill(s.codeAlready, { name: eventText(r.event.names, app.locale) }));
              else if (r.status === 'signed_out') app.showToast(s.signInForCode);
              else app.showToast({ invalid: s.codeInvalid, expired: s.codeExpired, used_up: s.codeUsedUp, too_many: s.codeTooMany, failed: s.codeFailed }[r.status]);
            });
            return true;
          },
        },
      ],
    });
  };

  return (
    <div className="stack" style={{ gap: 18 }}>
      <IonCard>
        <IonCardHeader>
          <div className={css.chartsHead}>
            <IonCardSubtitle className="eyebrow">{s.section}</IonCardSubtitle>
            <IonNote>{fill(s.count, { n: earnedCount, total: BADGE_IDS.length })}</IonNote>
          </div>
          <IonProgressBar className={css.badgeTotal} value={earnedCount / BADGE_IDS.length}
            aria-label={fill(s.count, { n: earnedCount, total: BADGE_IDS.length })} />
          <p className="small" style={{ margin: '10px 0 0' }}>{s.intro}</p>
        </IonCardHeader>
      </IonCard>

      {BADGE_GROUPS.map(group => {
        const done = group.badges.filter(id => app.badges.earned[id]).length;
        return (
          <section key={group.id} className={css.badgeGroup} aria-labelledby={`badge-group-${group.id}`}>
            <div className={css.badgeGroupHead}>
              <h3 id={`badge-group-${group.id}`} className="serif">{s.groups[group.id]}</h3>
              <span className={css.badgeCount}>{fill(s.groupCount, { n: done, total: group.badges.length })}</span>
            </div>
            <div className={css.badgeGrid}>
              {group.badges.map(id => {
                const st = statusOf(id);
                const name = s.items[id].name;
                return (
                  <button key={id} type="button" className={`${css.badgeTile} ${st.earned ? css.badgeEarned : css.badgeOpen}`}
                    data-badge={id} data-earned={st.earned ? 'true' : 'false'} onClick={() => showBadge(id)}>
                    <BadgeShield icon={ICONS[id]} color={GROUP_COLORS[group.id]} earned={st.earned} />
                    <span className={css.badgeName}>{name}</span>
                    <span className={css.badgeStatus}>{st.text}</span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}

      <section className={css.badgeGroup} aria-labelledby="badge-group-events" data-badge-events={events.length}>
        <div className={css.badgeGroupHead}>
          <h3 id="badge-group-events" className="serif">{s.events}</h3>
        </div>
        <p className={css.badgeLead}>{events.length ? fill(s.eventsFound, { n: events.length }) : s.eventsNone}</p>
        <div className={css.badgeGrid}>
          {events.map(e => {
            const name = eventText(e.names, app.locale);
            return (
              <button key={e.id} type="button" className={`${css.badgeTile} ${css.badgeEarned}`} data-badge={`event:${e.id}`}
                data-earned="true" onClick={() => showEvent(e)}>
                <BadgeShield icon={EVENT_ICONS[e.icon]} color={e.color} earned />
                <span className={css.badgeName}>{name}</span>
                <span className={css.badgeStatus}>{s.earnedShort}</span>
              </button>
            );
          })}
          <button type="button" className={`${css.badgeTile} ${css.badgeOpen}`} data-badge="secret" data-earned="false"
            onClick={showSecret}>
            <BadgeShield icon={helpOutline} color="gold" earned={false} />
            <span className={css.badgeName}>{s.secret}</span>
            <span className={css.badgeStatus}>{s.hidden}</span>
          </button>
        </div>
        <IonButton fill="outline" className={css.badgeCodeButton} onClick={enterCode} data-testid="badge-code">
          <IonIcon slot="start" icon={keyOutline} aria-hidden="true" />{s.enterCode}
        </IonButton>
      </section>
      <IonModal isOpen={detail !== null} onDidDismiss={() => setDetail(null)} className={css.badgeModal}
        aria-labelledby="badge-detail-title">
        {detail && (
          <div className={css.badgeDetail} data-badge-detail={detail.key} data-earned={detail.earned ? 'true' : 'false'}>
            <BadgeShield icon={detail.icon} color={detail.color} earned={detail.earned} size={112} />
            <h2 id="badge-detail-title" className="serif">{detail.name}</h2>
            <p className={css.badgeDetailDesc}>{detail.desc}</p>
            {detail.progress ? (
              <div className={css.badgeDetailProgress}>
                <IonProgressBar value={detail.progress.done / detail.progress.total}
                  aria-label={fill(s.progressLabel, { name: detail.name, done: detail.progress.done, total: detail.progress.total })} />
                <span className={css.badgeCount}>{detail.status}</span>
              </div>
            ) : (
              <p className={detail.earned ? css.badgeDetailEarned : css.badgeDetailStatus}>{detail.status}</p>
            )}
            <div className={css.badgeDetailActions}>
              {detail.earned && shareable && (
                <IonButton fill="outline" onClick={() => void share(detail)} disabled={sharing} data-testid="badge-share">
                  <IonIcon slot="start" icon={shareSocialOutline} aria-hidden="true" />{s.share}
                </IonButton>
              )}
              <IonButton fill="clear" onClick={() => setDetail(null)}>{s.close}</IonButton>
            </div>
          </div>
        )}
      </IonModal>
    </div>
  );
}
