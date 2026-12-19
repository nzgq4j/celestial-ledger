import { IonButton, IonContent, IonIcon, IonModal } from '@ionic/react';
import { close } from 'ionicons/icons';
import { useId, type ReactNode } from 'react';
import { useStrings } from '../i18n';
import css from './BottomSheet.module.css';

/**
 * A sheet that slides up from the bottom: half height first, drag up for the whole reading.
 * Forms open at full height (`full`). `closeIcon` shows an X in place of the word Close.
 */
export function BottomSheet({ open, onClose, kicker, title, children, full = false, closeIcon = false }: {
  open: boolean; onClose: () => void; kicker?: string; title: string; children: ReactNode; full?: boolean; closeIcon?: boolean;
}) {
  const s = useStrings();
  const id = useId();
  return (
    <IonModal isOpen={open} onDidDismiss={onClose} breakpoints={[0, 0.6, 1]} initialBreakpoint={full ? 1 : 0.6} handle
      className={`energy-sheet ${css.sheet}`} aria-labelledby={id}>
      <IonContent>
        <div className={css.body}>
          <div className={css.head}>
            <div>
              {kicker && <div className={css.kicker}>{kicker}</div>}
              <h2 id={id} className={css.title}>{title}</h2>
            </div>
            {closeIcon ? (
              <IonButton fill="clear" color="medium" className={css.closeIcon} onClick={onClose} aria-label={s.energy.close}>
                <IonIcon slot="icon-only" aria-hidden="true" icon={close} />
              </IonButton>
            ) : (
              <IonButton fill="clear" color="medium" size="small" onClick={onClose}>{s.energy.close}</IonButton>
            )}
          </div>
          {children}
        </div>
      </IonContent>
    </IonModal>
  );
}

/** One titled section inside a sheet. */
export function SheetSection({ label, title, children, accent }: { label: string; title?: string; children?: ReactNode; accent?: 'amber' | 'violet' | 'teal' }) {
  return (
    <section className={`${css.section} ${accent ? css[accent] : ''}`}>
      <div className={css.sectionLabel}>{label}</div>
      {title && <h3 className={css.sectionTitle}>{title}</h3>}
      {children}
    </section>
  );
}
