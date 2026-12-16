import { useStrings } from '../i18n';
import { ShareButton, type ShareContent } from './ShareSheet';
import css from './ShareSection.module.css';

/**
 * The share icon for a reading; the networks and options are in the window it opens.
 * "inline": at the end of a heading row (a flex row), pushed to the right;
 * "corner": the top-right corner of its container (which must be `position: relative`).
 */
export function ShareSection({ testId, placement = 'inline', ...content }: ShareContent & { testId: string; placement?: 'inline' | 'corner' }) {
  const t = useStrings().shareHoroscope;
  return (
    <ShareButton content={content} heading={t.heading} testId={testId} label={t.share}
      className={placement === 'corner' ? css.shareCorner : css.shareInline} />
  );
}
