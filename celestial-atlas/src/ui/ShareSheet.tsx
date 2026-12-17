import { IonButton, IonIcon, IonModal, IonSpinner } from '@ionic/react';
import { closeOutline, downloadOutline, linkOutline, shareSocialOutline } from 'ionicons/icons';
import { useEffect, useRef, useState } from 'react';
import { fill, useStrings } from '../i18n';
import { copyText, imageAction, shareImage } from '../platform/share';
import { useApp } from '../state/store';
import { NETWORK_ICONS } from './networkIcons';
import { shareTargets, type ShareTarget } from './shareLinks';
import css from './ShareSection.module.css';

export interface ShareContent {
  /** Draws the card on the device. */
  card: () => Promise<Blob>;
  filename: string;
  /** "My daily Leo horoscope from Celestial Atlas." */
  text: string;
  title: string;
  /** The shared link (its preview on social sites is the card rendered on the server). */
  url: string;
  /** Up to about 96 characters, for the network captions. */
  summary: string;
  tags: string[];
  /** A portrait card for Pinterest. */
  portraitImage: string;
  toasts: { saved: string; copied: string; failed: string };
}

/**
 * The share window opened by a Share button: a preview of the card drawn on the device, the
 * network buttons (Facebook, X, Bluesky, Pinterest, WhatsApp, email), Copy link, and the
 * system share sheet or Save image where this device offers them.
 */
export function ShareSheet({ open, onClose, heading, content, testId }: {
  open: boolean; onClose: () => void; heading: string; content: ShareContent; testId: string;
}) {
  const app = useApp();
  const t = useStrings().shareHoroscope;
  const [card, setCard] = useState<{ blob: Blob; url: string } | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  // The latest drawing function; the card is drawn once each time the window opens.
  const draw = useRef(content.card);
  useEffect(() => { draw.current = content.card; });

  useEffect(() => {
    if (!open) return;
    let alive = true, url = '';
    draw.current().then(blob => {
      url = URL.createObjectURL(blob);
      if (alive) setCard({ blob, url });
    }).catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; if (url) URL.revokeObjectURL(url); setCard(null); setFailed(false); };
  }, [open]);

  const file = card ? new File([card.blob], content.filename, { type: 'image/png' }) : null;
  const action = file ? imageAction(file) : null;
  const targets = shareTargets(content);

  const shareCard = async () => {
    if (!card) return;
    setBusy(true);
    try {
      const r = await shareImage(card.blob, content.filename, content.text, content.title, content.url);
      if (r === 'saved') app.showToast(content.toasts.saved);
      else if (r === 'copied') app.showToast(content.toasts.copied);
    } catch {
      app.showToast(content.toasts.failed);
    } finally {
      setBusy(false);
    }
  };

  const onNetwork = (target: ShareTarget) => {
    if (!target.copyPost) return;
    void copyText(`${content.title}\n\n${content.summary}\n\n${content.url}`)
      .then(ok => { if (ok) app.showToast(fill(t.postCopied, { network: target.label })); });
  };

  const copyLink = async () => {
    app.showToast((await copyText(content.url)) ? content.toasts.copied : content.toasts.failed);
  };

  return (
    <IonModal isOpen={open} onDidDismiss={onClose} initialBreakpoint={1} breakpoints={[0, 1]} className={css.sheet}
      aria-labelledby={`${testId}-title`}>
      <div className={css.sheetBody} data-testid={testId}>
        <IonButton fill="clear" className={`${css.iconButton} ${css.sheetClose}`} onClick={onClose} aria-label={t.close} title={t.close}>
          <IonIcon slot="icon-only" icon={closeOutline} aria-hidden="true" />
        </IonButton>
        <h2 id={`${testId}-title`} className={css.sheetTitle}>{heading}</h2>
        <div className={css.preview}>
          {card ? <img src={card.url} alt={t.preview} data-testid={`${testId}-preview`} />
            : failed ? <p className="small">{content.toasts.failed}</p>
            : <IonSpinner name="crescent" aria-label={t.preview} />}
        </div>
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
        {action && (
          <div className={css.sheetActions}>
            <IonButton fill="solid" onClick={() => void shareCard()} disabled={busy || !card} data-testid={`${testId}-image`}>
              <IonIcon slot="start" icon={action === 'share' ? shareSocialOutline : downloadOutline} aria-hidden="true" />
              {action === 'share' ? t.shareImage : t.saveImage}
            </IonButton>
          </div>
        )}
      </div>
    </IonModal>
  );
}

/** A share icon that opens the share window; `label` is its accessible name, shown beside the icon
 *  with `showLabel` (a quiet text button, for places where a lone icon could be mistaken for another control). */
export function ShareButton({ content, heading, testId, label, className, showLabel }: {
  content: ShareContent; heading: string; testId: string; label: string; className?: string; showLabel?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {showLabel ? (
        <IonButton fill="clear" className={`${css.quietShare} ${className ?? ''}`} onClick={() => setOpen(true)}
          data-testid={`${testId}-button`}>
          <IonIcon slot="start" icon={shareSocialOutline} aria-hidden="true" />
          {label}
        </IonButton>
      ) : (
        <IonButton fill="clear" className={`${css.iconButton} ${className ?? ''}`} onClick={() => setOpen(true)}
          aria-label={label} title={label} data-testid={`${testId}-button`}>
          <IonIcon slot="icon-only" icon={shareSocialOutline} aria-hidden="true" />
        </IonButton>
      )}
      <ShareSheet open={open} onClose={() => setOpen(false)} heading={heading} content={content} testId={testId} />
    </>
  );
}
