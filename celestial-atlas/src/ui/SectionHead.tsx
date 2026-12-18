import { IonIcon } from '@ionic/react';
import { useId, type ReactNode } from 'react';
import css from './SectionHead.module.css';

export type Tone = 'amber' | 'violet' | 'teal';

/**
 * A section heading in the style of the energy calendar: a bright icon tile beside a bold
 * gradient title. Pass `icon` (an Ionicons icon) or `glyph` (a symbol such as ☉ or 馬).
 */
export function SectionHead({ title, icon, glyph, tone = 'amber', level = 2, id, action }: {
  title: ReactNode; icon?: string; glyph?: string; tone?: Tone; level?: 2 | 3; id?: string; action?: ReactNode;
}) {
  const H = level === 2 ? 'h2' : 'h3';
  return (
    <div className={css.head}>
      <span className={`${css.icon} ${css[tone]}`} aria-hidden="true">
        {icon ? <IonIcon icon={icon} /> : <span className={css.glyph}>{glyph}</span>}
      </span>
      <H id={id} className={css.title}>{title}</H>
      {action && <div className={css.action}>{action}</div>}
    </div>
  );
}

/** A titled section: a SectionHead followed by its content, usually one card. */
export function Section({ children, className, ...head }: Parameters<typeof SectionHead>[0] & { children: ReactNode; className?: string }) {
  const id = useId();
  return (
    <section className={`${css.section}${className ? ` ${className}` : ''}`} aria-labelledby={id}>
      <SectionHead {...head} id={id} />
      {children}
    </section>
  );
}

/**
 * A page title in the section-heading style: a larger icon tile beside a bold gradient h1.
 * `center` stacks the tile above the title, for centred page heads such as the Atlas Report.
 */
export function PageTitle({ title, icon, glyph, tone = 'amber', center = false, id }: {
  title: ReactNode; icon?: string; glyph?: string; tone?: Tone; center?: boolean; id?: string;
}) {
  return (
    <div className={`${css.pageTitle}${center ? ` ${css.pageTitleCenter}` : ''}`}>
      <span className={`${css.icon} ${css.pageIcon} ${css[tone]}`} aria-hidden="true">
        {icon ? <IonIcon icon={icon} /> : <span className={css.glyph}>{glyph}</span>}
      </span>
      <h1 id={id} className={`${css.title} ${css.pageH1}`}>{title}</h1>
    </div>
  );
}
