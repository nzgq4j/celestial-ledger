// The pop-up card for what a member added to an intention, with the full details. Everything is
// rebuilt from the saved reference with the app's own reading content, so the card shows the same
// words the member saw when they added it.
import { IonButton, IonIcon } from '@ionic/react';
import { chevronForward } from 'ionicons/icons';
import { Fragment, type ReactNode } from 'react';
import { horoscope } from '../engine/atlas';
import type { Content } from '../engine/content';
import { decksIn, spreadsIn } from '../engine/localize';
import { fill, useContent, useStrings } from '../i18n';
import { parseJournal } from '../state/journalFormat';
import type { JournalEntry } from '../state/journal';
import type { IntentionLink, ReadingRef } from '../state/intentions';
import { card, isPersonal, localDay, numberText, orientation } from './intentionSummary';
import { BottomSheet, SheetSection } from './BottomSheet';
import { readable } from './color';
import { CardFace, deckArt } from './components';
import { refLabel } from './intentionLabels';
import css from './Intentions.module.css';

function Block({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <div className={css.detailBlock}>
      {label && <div className={css.detailLabel}>{label}</div>}
      {children}
    </div>
  );
}

function Keywords({ text }: { text: string }) {
  const words = text.split(/\s*[·,]\s*/).map(w => w.trim()).filter(Boolean);
  if (!words.length) return null;
  return (
    <ul className={css.detailChips}>
      {words.map(w => <li key={w}>{w.charAt(0).toUpperCase() + w.slice(1)}</li>)}
    </ul>
  );
}

function RefDetails({ r }: { r: ReadingRef }) {
  const strings = useStrings();
  const c = useContent();
  switch (r.kind) {
    case 'horoscope': {
      const h = horoscope(r.sign, r.period, localDay(r.date), null, c);
      const st = strings.stars;
      return (
        <>
          <Block label={h.label}><p className="body">{h.overview}</p>{h.extra && <p className="body">{h.extra}</p>}</Block>
          <Block label={st.love}><p className="body">{h.love}</p></Block>
          <Block label={st.workMoney}><p className="body">{h.work}</p></Block>
          <Block label={st.wellbeing}><p className="body">{h.well}</p></Block>
        </>
      );
    }
    case 'numerology': {
      const nm = c.num[r.value];
      const n = strings.numbers;
      const frame = isPersonal(r.number) ? null : c.numTypes[r.number as keyof Content['numTypes']]?.frame;
      return (
        <>
          <div className={css.detailHero}>
            <div className={css.detailNumber}>{r.value}</div>
            {nm && <div><div className={css.detailTitle}>{nm.title}</div><Keywords text={nm.keywords} /></div>}
          </div>
          {frame && <p className="small" style={{ margin: 0 }}>{frame}</p>}
          <Block><p className="body">{numberText(r, c, strings)}</p></Block>
          {!isPersonal(r.number) && nm && [{ label: n.love, text: nm.love }, { label: n.work, text: nm.work }, { label: n.challenge, text: nm.challenge }].map(a => (
            <Block key={a.label} label={a.label}><p className="body">{a.text}</p></Block>
          ))}
        </>
      );
    }
    case 'card_of_day': {
      const cd = card(c, r.card);
      if (!cd) return null;
      return (
        <div className={css.detailCard}>
          <CardFace card={cd} accent="#c9a35a" panel="var(--bg-chip)" art={deckArt('traditional', cd)} reversed={r.reversed} width={88} compact />
          <div>
            <div className={css.detailTitle}>{cd.name}</div>
            <div className={css.detailLabel}>{orientation(r.reversed, strings)}</div>
            <p className="body">{r.reversed ? cd.reversed : cd.upright}</p>
          </div>
        </div>
      );
    }
    case 'tarot': {
      const sp = spreadsIn(c).find(x => x.id === r.spread);
      const deck = decksIn(c).find(d => d.id === r.deck);
      return (
        <>
          {sp && <p className="small" style={{ margin: 0 }}>{sp.name}</p>}
          {r.cards.map((x, n) => {
            const cd = card(c, x.id);
            if (!cd) return null;
            return (
              <div key={`${x.id}-${n}`} className={css.detailCard}>
                <CardFace card={cd} accent={deck?.accent ?? '#c9a35a'} accentText={deck ? readable(deck.accent, deck.panel) : undefined}
                  panel={deck?.panel ?? 'var(--bg-chip)'} art={deckArt(deck?.id ?? 'traditional', cd)} reversed={x.reversed} width={72} compact />
                <div>
                  {sp?.positions[n] && <div className={css.detailLabel}>{sp.positions[n]}</div>}
                  <div className={css.detailTitle}>{cd.name} <span className={css.detailMuted}>· {orientation(x.reversed, strings)}</span></div>
                  <p className="body">{x.reversed ? cd.reversed : cd.upright}</p>
                </div>
              </div>
            );
          })}
        </>
      );
    }
    case 'lunation': {
      const [name, guidance] = c.phases[r.phase] ?? ['', ''];
      const sg = c.signs[r.sign];
      return (
        <>
          <Block label={name}><p className="body">{guidance}</p></Block>
          {sg && (
            <Block label={fill(strings.stars.placementIn, { body: c.bodies.moon.name, sign: sg.name })}>
              <p className="body">{sg.style.charAt(0).toUpperCase() + sg.style.slice(1)}.</p>
              <Keywords text={sg.keywords} />
            </Block>
          )}
        </>
      );
    }
    case 'transit':
    case 'chart': {
      const b = c.bodies[r.body], sg = c.signs[r.sign];
      if (!b || !sg) return null;
      const retro = r.kind === 'transit' && r.retro;
      return (
        <Block label={`${fill(strings.stars.placementIn, { body: b.name, sign: sg.name })}${retro ? ` · ℞ ${strings.stars.retrograde}` : ''}`}>
          <p className="body">{fill(strings.stars.expressed, { governs: b.governs, style: sg.style })}</p>
          <p className="body">{b.practical}</p>
          <Keywords text={sg.keywords} />
        </Block>
      );
    }
    case 'journal': return null;
  }
}

/** The pop-up card for one addition to an intention. */
export function LinkDetailSheet({ link, entry, open, onClose, dateLabel, themes, onOpenJournal }: {
  link: IntentionLink | null; entry?: JournalEntry; open: boolean; onClose: () => void;
  dateLabel: string; themes: string; onOpenJournal?: () => void;
}) {
  const strings = useStrings();
  const c = useContent();
  const s = strings.intentions;
  if (!link) return null;
  const kind = s.linkKinds[link.kind];
  const label = link.kind === 'journal' ? (entry?.title || kind) : refLabel(link.ref, c, strings);
  // The kicker already names the kind of reading, so the title leaves it out.
  const title = label.startsWith(`${kind} · `) ? label.slice(kind.length + 3) : label;
  return (
    <BottomSheet full open={open} onClose={onClose} kicker={kind} title={title}>
      <div data-link-detail={link.kind}>
        <SheetSection label={fill(s.addedOn, { date: dateLabel })}>
          {themes && <p className="small" style={{ margin: 0 }}>{s.themes}: {themes}</p>}
        </SheetSection>
        <SheetSection label={s.details}>
          <div className={css.detailStack}>
            {link.kind === 'journal' ? (
              entry ? (
                <>
                  {parseJournal(entry.body).map((b, n) => (
                    <Fragment key={n}>
                      <Block label={b.heading}>{b.text && <p className="body">{b.text}</p>}</Block>
                    </Fragment>
                  ))}
                  {entry.note && <Block label={strings.journal.note}><p className="body" style={{ whiteSpace: 'pre-wrap' }}>{entry.note}</p></Block>}
                </>
              ) : <p className="body">{s.deletedEntry}</p>
            ) : <RefDetails r={link.ref} />}
          </div>
        </SheetSection>
        {onOpenJournal && (
          <IonButton expand="block" fill="outline" className="journal-button" onClick={onOpenJournal}>
            {s.openJournal}<IonIcon slot="end" icon={chevronForward} aria-hidden="true" />
          </IonButton>
        )}
      </div>
    </BottomSheet>
  );
}
