import { IonButton, IonIcon, IonModal } from '@ionic/react';
import { close } from 'ionicons/icons';
import { useRef, useState, type ReactNode } from 'react';
import type { TarotCard } from '../engine/tarotData';
import { fill, useStrings } from '../i18n';
import css from './CardZoom.module.css';
import { doubleTap } from './doubleTap';

/**
 * Makes a card face open as large as the screen allows, the same way up as it was drawn.
 * A double click or double tap closes it; so do the X button, Escape and the Android back button
 * (`back` in the store finds the open card by its card-zoom class).
 */
export function CardZoom({ card, art, reversed, children }: {
  card: TarotCard; art: string; reversed: boolean; children: ReactNode;
}) {
  const s = useStrings();
  const [open, setOpen] = useState(false);
  const tapped = useRef(doubleTap());
  const name = `${card.name} (${reversed ? s.common.reversed : s.common.upright})`;
  const show = () => { tapped.current = doubleTap(); setOpen(true); };
  return (
    <>
      <button type="button" className={css.open} aria-haspopup="dialog" aria-label={fill(s.tarot.enlarge, { name })} onClick={show}>
        {children}
      </button>
      <IonModal isOpen={open} onDidDismiss={() => setOpen(false)} className={`card-zoom ${css.modal}`} aria-label={name}>
        {/* The X button, Escape and the back button do the same without a double click. */}
        <div className={css.stage} data-testid="card-zoom" onClick={e => { if (tapped.current(e.timeStamp)) setOpen(false); }}>
          <IonButton fill="clear" className={css.close} onClick={() => setOpen(false)} aria-label={s.common.close}>
            <IonIcon slot="icon-only" aria-hidden="true" icon={close} />
          </IonButton>
          <img src={art} alt={name} draggable={false} className={reversed ? `${css.art} ${css.reversed}` : css.art} />
          <div className={css.caption}>
            <div className={css.name}>{name}</div>
            <div className={css.hint}>{s.tarot.enlargeHint}</div>
          </div>
        </div>
      </IonModal>
    </>
  );
}
