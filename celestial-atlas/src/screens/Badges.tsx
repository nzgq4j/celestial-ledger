import { IonButton, IonCard, IonCardContent, IonIcon, IonModal, IonNote, IonProgressBar, useIonAlert } from '@ionic/react';
import { useState } from 'react';
import { badgeImageUrl, sharePageUrl } from '../ui/sharePageUrl';
import { renderBadgeCard } from '../ui/shareCard';
import { ShareButton, type ShareContent } from '../ui/ShareSheet';
import { closeOutline, helpOutline, hourglassOutline, keyOutline, moonOutline, ribbonOutline } from 'ionicons/icons';
import { Section } from '../ui/SectionHead';
import { fill, useStrings } from '../i18n';
import { BADGE_GROUPS, BADGE_IDS, eventText, progressOf, type BadgeId, type EventBadge, type ShieldColor } from '../state/badges';
import { useApp } from '../state/store';
import { BadgeShield } from '../ui/BadgeShield';
import { badgeStill } from '../ui/metalBadge';
import { SpinningBadge } from '../ui/SpinningBadge';
import { Constellation, YearRecap } from '../ui/BadgeLevel';
import { MoonCard } from '../ui/MoonCycle';
import { BADGE_ICONS, EVENT_BADGE_ICONS, GROUP_COLORS, badgeColor } from '../ui/badgeArt';
import css from './screens.module.css';
import { summary, todayIso } from '../state/intentions';
import shareCss from '../ui/ShareSection.module.css';

const ICONS = BADGE_ICONS;
const EVENT_ICONS = EVENT_BADGE_ICONS;

/** What the badge window shows: the shield as it is now, then the text. */
interface BadgeDetail {
  key: string;
  /** When it was earned (ISO), for the share card. */
  earnedAt: string | null;
  icon: string;
  color: ShieldColor;
  earned: boolean;
  name: string;
  desc: string;
  status: string;
  progress: { done: number; total: number } | null;
}


/** Badges section of the Account page: Your Moon and the Zodiac Wheel, then the badges. An earned badge stays. */
export function Badges() {
  const app = useApp();
  const strings = useStrings();
  const s = strings.badges;
  const [alert] = useIonAlert();
  const [detail, setDetail] = useState<BadgeDetail | null>(null);
  // The year's intentions, counted from their recorded history (no scores).
  const yearAgo = new Date(app.now); yearAgo.setFullYear(yearAgo.getFullYear() - 1);
  const sum = summary(app.intentions, todayIso(yearAgo), todayIso(app.now));
  const r = strings.intentions.recap;
  const intentionRecap = {
    title: r.title,
    lines: [
      ...(sum.set ? [fill(r.set, { n: sum.set })] : []), ...(sum.continued ? [fill(r.continued, { n: sum.continued })] : []),
      ...(sum.completed ? [fill(r.completed, { n: sum.completed })] : []), ...(sum.released ? [fill(r.released, { n: sum.released })] : []),
      ...(sum.themes.length ? [fill(r.themes, { themes: sum.themes.map(t => strings.intentions.themeNames[t]).join(', ') })] : []),
    ],
  };

  /** What the share window offers for an earned badge. */
  const shareContent = (d: BadgeDetail, earnedAt: string): ShareContent => ({
    card: async () => renderBadgeCard({
      icon: d.icon, color: d.color, name: d.name, desc: d.desc, date: d.status, eyebrow: s.shareEyebrow,
      art: await badgeStill({ icon: d.icon, color: d.color, earned: true }, 720),
    }),
    filename: `celestial-atlas-${d.key.replace(/[^a-z0-9_]/g, '-')}.png`,
    text: fill(s.shareText, { name: d.name }),
    title: fill(s.shareTitle, { name: d.name }),
    url: sharePageUrl(d.key, earnedAt, app.locale),
    summary: d.desc,
    tags: ['CelestialAtlas', 'badge'],
    portraitImage: badgeImageUrl(d.key, earnedAt, app.locale),
    toasts: { saved: s.shareSaved, copied: s.shareCopied, failed: s.shareFailed },
  });
  const earnedCount = BADGE_IDS.filter(id => app.badges.earned[id]).length;
  const events = app.badges.events;
  const date = (iso: string) => new Date(iso).toLocaleDateString(app.locale, { year: 'numeric', month: 'long', day: 'numeric' });

  const statusOf = (id: BadgeId) => {
    const when = app.badges.earned[id];
    if (when) return { earned: true, text: s.earnedShort, progress: null };
    const progress = progressOf(app.badges, id);
    return { earned: false, text: progress ? fill(s.progress, { done: progress.done, total: progress.total }) : s.notYet, progress };
  };

  const colorOf = badgeColor;

  /** What is engraved on the back: the member's own first name and the day it was earned. Shown on this device only. */
  const engraving = (d: BadgeDetail): string[] => {
    if (!d.earned || !d.earnedAt) return [];
    const name = app.profile?.name.trim().split(/\s+/)[0];
    return [name ? fill(s.earnedBy, { name }) : s.earnedShort, date(d.earnedAt)];
  };

  const showBadge = (id: BadgeId) => {
    const item = s.items[id];
    const when = app.badges.earned[id];
    const st = statusOf(id);
    setDetail({
      key: id, earnedAt: when ?? null, icon: ICONS[id], color: colorOf(id), earned: st.earned, name: item.name, desc: item.desc,
      status: when ? fill(s.earnedOn, { date: date(when) }) : st.progress ? st.text : s.notYet, progress: st.progress,
    });
  };

  const showEvent = (e: EventBadge) => {
    setDetail({
      key: `event:${e.id}`, earnedAt: e.earnedAt, icon: EVENT_ICONS[e.icon], color: e.color, earned: true, name: eventText(e.names, app.locale),
      desc: eventText(e.blurbs, app.locale), status: fill(s.earnedOn, { date: date(e.earnedAt) }), progress: null,
    });
  };

  const showSecret = () => {
    setDetail({ key: 'secret', earnedAt: null, icon: helpOutline, color: 'gold', earned: false, name: s.secret, desc: s.secretDesc, status: s.hidden, progress: null });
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
              else app.showToast({ invalid: s.codeInvalid, expired: s.codeExpired, used_up: s.codeUsedUp, plus_required: s.codePlusRequired, payment_pending: s.codePaymentPending, too_many: s.codeTooMany, failed: s.codeFailed }[r.status]);
            });
            return true;
          },
        },
      ],
    });
  };

  return (
    <div className="stack" style={{ gap: 18 }}>
      <Section icon={moonOutline} tone="violet" title={strings.moon.title}>
        <IonCard>
          <IonCardContent>
            <MoonCard />
          </IonCardContent>
        </IonCard>
      </Section>

      {app.badges.earned.year_in_atlas && (
        <Section icon={hourglassOutline} tone="violet" title={s.recapTitle}>
          <IonCard>
            <IonCardContent>
              <YearRecap state={app.badges} s={s} locale={app.locale} intentions={intentionRecap} />
            </IonCardContent>
          </IonCard>
        </Section>
      )}

      <Section icon={ribbonOutline} title={s.section} action={<IonNote>{fill(s.count, { n: earnedCount, total: BADGE_IDS.length })}</IonNote>}>
      <IonCard>
        <IonCardContent>
          <IonProgressBar className={css.badgeTotal} value={earnedCount / BADGE_IDS.length}
            aria-label={fill(s.count, { n: earnedCount, total: BADGE_IDS.length })} />
          <p className="small" style={{ margin: '10px 0 0' }}>{s.intro}</p>
          <div style={{ marginTop: 12 }}>
            <Constellation state={app.badges} label={fill(s.constellation, { n: earnedCount, total: BADGE_IDS.length })} />
          </div>
        </IonCardContent>
      </IonCard>
      </Section>

      {BADGE_GROUPS.map(group => {
        const done = group.badges.filter(id => app.badges.earned[id]).length;
        return (
          <section key={group.id} className={css.badgeGroup} aria-labelledby={`badge-group-${group.id}`}>
            <div className={css.badgeGroupHead}>
              <h3 id={`badge-group-${group.id}`}>{s.groups[group.id]}</h3>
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
            <div className={css.badgeDetailActions}>
              {detail.earned && detail.earnedAt && (
                <ShareButton content={shareContent(detail, detail.earnedAt)} heading={fill(s.shareTitle, { name: detail.name })}
                  testId="badge-share" label={s.share} />
              )}
              <IonButton fill="clear" className={shareCss.iconButton} onClick={() => setDetail(null)} aria-label={s.close} title={s.close}>
                <IonIcon slot="icon-only" icon={closeOutline} aria-hidden="true" />
              </IonButton>
            </div>
            <SpinningBadge key={detail.key} icon={detail.icon} color={detail.color} earned={detail.earned} back={engraving(detail)}
              label={s.turnOver} />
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
          </div>
        )}
      </IonModal>
    </div>
  );
}
