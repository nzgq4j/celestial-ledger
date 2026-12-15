import { useStrings } from '../i18n';
import { ShareButton, type ShareContent } from './ShareSheet';
import css from './ShareSection.module.css';

/** The Share button under a reading; the networks and options are in the window it opens. */
export function ShareSection({ testId, ...content }: ShareContent & { testId: string }) {
  const t = useStrings().shareHoroscope;
  return (
    <div className={css.shareRow}>
      <ShareButton content={content} heading={t.heading} testId={testId} label={t.share} />
    </div>
  );
}
