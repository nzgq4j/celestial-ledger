import { useStrings } from '../i18n';
import { useApp } from '../state/store';
import { renderNumbersCard, type NumbersCardContent } from './numbersCard';
import { ShareSection } from './ShareSection';
import { numbersShareUrl, type NumbersShare } from './sharePageUrl';

/** Sharing for numbers: the card drawn on the device, the share window and the link. */
export function NumbersShareSection({ share, card, filename, title, text, summary, tags, placement }: {
  share: NumbersShare; placement: 'inline' | 'corner'; card: NumbersCardContent;
  filename: string; title: string; text: string; summary: string; tags: string[];
}) {
  const app = useApp();
  const t = useStrings().shareNumbers;
  return (
    <ShareSection
      testId="numbers-share"
      placement={placement}
      card={() => renderNumbersCard(card)}
      filename={filename}
      text={text}
      title={title}
      url={numbersShareUrl(share, app.locale)}
      summary={summary}
      tags={tags}
      portraitImage={numbersShareUrl(share, app.locale, 'portrait')}
      toasts={{ saved: t.saved, copied: t.copied, failed: t.failed }}
    />
  );
}
