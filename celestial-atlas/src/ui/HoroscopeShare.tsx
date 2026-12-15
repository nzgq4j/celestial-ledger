import { IonButton, IonIcon } from '@ionic/react';
import { linkOutline, shareSocialOutline } from 'ionicons/icons';
import { useState } from 'react';
import { fill, useStrings } from '../i18n';
import { copyText, shareImage } from '../platform/share';
import { useApp } from '../state/store';
import { renderHoroscopeCard } from './horoscopeCard';
import { NETWORK_ICONS } from './networkIcons';
import { horoscopePortraitUrl, horoscopeShareUrl, localDate, weekStart } from './sharePageUrl';
import { shareTargets, type ShareTarget } from './shareLinks';
import { SIGN_GLYPHS, SIGN_SLUGS } from './signArt';
import css from './HoroscopeShare.module.css';

interface Props {
  signIdx: number;
  period: 'daily' | 'weekly';
  name: string;
  /** "Tuesday, December 15" or "Week of December 14". */
  label: string;
  overview: string;
  /** The week's best day, when there is one. */
  extra: string | null;
  areas: { label: string; text: string }[];
  /** Ratings and lucky number on one line. */
  footer: string;
}

/**
 * Sharing for a daily or weekly horoscope: a Share button that sends a card drawn on the
 * device (as Polar Lights does), and a row of network buttons (as the earlier website had).
 * The shared link's preview on social sites is the same card rendered on the server.
 */
export function HoroscopeShare({ signIdx, period, name, label, overview, extra, areas, footer }: Props) {
  const app = useApp();
  const t = useStrings().shareHoroscope;
  const [busy, setBusy] = useState(false);
  const slug = SIGN_SLUGS[signIdx];
  const day = period === 'daily' ? localDate(app.now.toISOString()) : weekStart(app.now);
  const url = horoscopeShareUrl(slug, period, day, app.locale);
  const title = fill(t.title, { sign: name });
  const text = fill(period === 'daily' ? t.textDaily : t.textWeekly, { sign: name });
  const eyebrow = `${period === 'daily' ? t.daily : t.weekly} · ${label}`;
  const targets = shareTargets({
    url, title, summary: overview, tags: [name, 'horoscope', 'astrology', 'CelestialAtlas'],
    portraitImage: horoscopePortraitUrl(slug, period, day, app.locale),
  });

  const share = async () => {
    setBusy(true);
    try {
      const card = await renderHoroscopeCard({ slug, glyph: SIGN_GLYPHS[signIdx], name, eyebrow, overview, extra, areas, footer });
      const r = await shareImage(card, `celestial-atlas-${slug}-${period}.png`, text, title, url);
      if (r === 'saved') app.showToast(t.saved);
      else if (r === 'copied') app.showToast(t.copied);
    } catch {
      app.showToast(t.failed);
    } finally {
      setBusy(false);
    }
  };

  const onNetwork = (target: ShareTarget) => {
    if (!target.copyPost) return;
    void copyText(`${title}\n\n${overview}\n\n${url}`).then(ok => { if (ok) app.showToast(fill(t.postCopied, { network: target.label })); });
  };

  const copyLink = async () => {
    if (await copyText(url)) app.showToast(t.copied);
    else app.showToast(t.failed);
  };

  return (
    <section className={css.share} aria-label={t.heading} data-testid="horoscope-share">
      <div className={css.heading}>{t.heading}</div>
      <IonButton fill="solid" className={css.shareButton} onClick={() => void share()} disabled={busy} data-testid="horoscope-share-button">
        <IonIcon slot="start" icon={shareSocialOutline} aria-hidden="true" />{t.share}
      </IonButton>
      <div className={css.networks}>
        {targets.map(target => {
          const label = target.network === 'email' ? t.email : fill(t.shareOn, { network: target.label });
          return (
            <a key={target.network} className={css.network} href={target.href} target="_blank" rel="noopener noreferrer"
              aria-label={label} title={label} data-network={target.network} onClick={() => onNetwork(target)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={NETWORK_ICONS[target.network]} /></svg>
            </a>
          );
        })}
        <button type="button" className={css.network} onClick={() => void copyLink()} aria-label={t.copyLink} title={t.copyLink} data-network="link">
          <IonIcon icon={linkOutline} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
