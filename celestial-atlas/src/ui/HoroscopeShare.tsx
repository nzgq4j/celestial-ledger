import { fill, useStrings } from '../i18n';
import { useApp } from '../state/store';
import { renderHoroscopeCard } from './horoscopeCard';
import { ShareSection } from './ShareSection';
import { horoscopePortraitUrl, horoscopeShareUrl, localDate, weekStart } from './sharePageUrl';
import { SIGN_GLYPHS, SIGN_SLUGS } from './signArt';

interface Props {
  signIdx: number;
  /** The Moon's sign now (the daily overview mentions it). */
  moonIdx: number;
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

/** Sharing for a daily or weekly horoscope (card with the full summary, network buttons, link preview). */
export function HoroscopeShare({ signIdx, moonIdx, period, name, label, overview, extra, areas, footer }: Props) {
  const app = useApp();
  const t = useStrings().shareHoroscope;
  const slug = SIGN_SLUGS[signIdx];
  const day = period === 'daily' ? localDate(app.now.toISOString()) : weekStart(app.now);
  const eyebrow = `${period === 'daily' ? t.daily : t.weekly} · ${label}`;
  return (
    <ShareSection
      testId="horoscope-share"
      card={() => renderHoroscopeCard({ slug, glyph: SIGN_GLYPHS[signIdx], name, eyebrow, overview, extra, areas, footer })}
      filename={`celestial-atlas-${slug}-${period}.png`}
      text={fill(period === 'daily' ? t.textDaily : t.textWeekly, { sign: name })}
      title={fill(t.title, { sign: name })}
      url={horoscopeShareUrl(slug, period, day, moonIdx, app.locale)}
      summary={overview}
      tags={[name, 'horoscope', 'astrology', 'CelestialAtlas']}
      portraitImage={horoscopePortraitUrl(slug, period, day, moonIdx, app.locale)}
      toasts={{ saved: t.saved, copied: t.copied, failed: t.failed }}
    />
  );
}
