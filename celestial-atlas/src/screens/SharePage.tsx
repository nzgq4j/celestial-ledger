import { useEffect, useState } from 'react';
import { fill, isLocale, stringsFor, type Locale } from '../i18n';
import { eventText, normalizeEvent, type BadgeId } from '../state/badges';
import { BADGE_ICONS, EVENT_BADGE_ICONS, badgeColor } from '../ui/badgeArt';
import { renderBadgeCard } from '../ui/shareCard';
import { isShareRef } from '../ui/sharePageUrl';
import css from './SharePage.module.css';

/**
 * The badge share page (/m/share/badge?b=…&d=YYYY-MM-DD&lang=…). The Android app opens it
 * in Chrome, which has the share sheet the in-app web view lacks; the card is drawn here.
 * Starter badges take their text from the app; event badges are looked up by id.
 */
export function SharePage() {
  const q = new URLSearchParams(window.location.search);
  const lang = q.get('lang');
  const locale: Locale = isLocale(lang) ? lang : 'en';
  const s = stringsFor(locale).badges;
  const [card, setCard] = useState<{ url: string; blob: Blob; name: string; file: string } | null>(null);
  const ref = q.get('b') ?? '';
  const day = q.get('d') ?? '';
  const valid = isShareRef(ref) && /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(`${day}T12:00:00`));
  const [failed, setFailed] = useState(!valid);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    document.documentElement.lang = locale;
    const robots = document.createElement('meta');
    robots.name = 'robots'; robots.content = 'noindex';
    document.head.appendChild(robots);
    if (!valid) return () => robots.remove();
    const date = fill(s.earnedOn, {
      date: new Date(`${day}T12:00:00`).toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' }),
    });
    let url = '';
    void (async () => {
      let name: string, desc: string, icon: string, color;
      if (ref.startsWith('event:')) {
        const res = await fetch(`/api/app/badge-event?id=${encodeURIComponent(ref.slice(6))}`);
        const ev = res.ok ? normalizeEvent({ ...(await res.json()), earned_at: `${day}T12:00:00Z` }) : null;
        if (!ev) throw new Error('event not found');
        name = eventText(ev.names, locale); desc = eventText(ev.blurbs, locale); icon = EVENT_BADGE_ICONS[ev.icon]; color = ev.color;
      } else {
        const id = ref as BadgeId;
        name = s.items[id].name; desc = s.items[id].desc; icon = BADGE_ICONS[id]; color = badgeColor(id);
      }
      document.title = fill(s.shareTitle, { name });
      const blob = await renderBadgeCard({ icon, color, name, desc, date, eyebrow: s.shareEyebrow });
      url = URL.createObjectURL(blob);
      const file = `celestial-atlas-${ref.replace(/[^a-z0-9_]/g, '-')}.png`;
      setCanShare(typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File([blob], file, { type: 'image/png' })] }));
      setCard({ url, blob, name, file });
    })().catch(() => setFailed(true));
    return () => { robots.remove(); if (url) URL.revokeObjectURL(url); };
    // The address does not change while the page is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const share = async () => {
    if (!card) return;
    try {
      await navigator.share({
        files: [new File([card.blob], card.file, { type: 'image/png' })],
        text: fill(s.shareText, { name: card.name }),
        url: 'https://www.celestialatlas.app',
        title: fill(s.shareTitle, { name: card.name }),
      });
    } catch { /* closed without sharing */ }
  };

  return (
    <main className={css.page} data-share-page={failed ? 'failed' : card ? 'ready' : 'loading'}>
      {failed ? (
        <p className={css.hint}>{s.shareNotFound}</p>
      ) : card ? (
        <>
          <img className={css.card} src={card.url} alt={fill(s.shareTitle, { name: card.name })} width={1080} height={1080} />
          <p className={css.hint}>{s.sharePageHint}</p>
          <div className={css.actions}>
            {canShare && <button type="button" className={css.primary} onClick={() => void share()}>{s.share}</button>}
            <a className={canShare ? css.secondary : css.primary} href={card.url} download={card.file}>{s.shareSave}</a>
          </div>
        </>
      ) : (
        <div className={css.placeholder} aria-hidden="true" />
      )}
    </main>
  );
}
