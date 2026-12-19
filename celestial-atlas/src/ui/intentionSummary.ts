// One-line summaries of what a member added to an intention, for the timeline. Rebuilt from the
// saved reference with the app's own reading content.
import { horoscope } from '../engine/atlas';
import type { Content } from '../engine/content';
import { cardsIn, spreadsIn } from '../engine/localize';
import { fill, type Strings } from '../i18n';
import { parseJournal } from '../state/journalFormat';
import type { JournalEntry } from '../state/journal';
import type { IntentionLink, ReadingRef } from '../state/intentions';

const SUMMARY_MAX = 160;
export const PERSONAL = ['personalDay', 'personalMonth', 'personalYear'] as const;
type Personal = typeof PERSONAL[number];
export const isPersonal = (n: string): n is Personal => (PERSONAL as readonly string[]).includes(n);

/** The first sentence of a passage, shortened to fit one timeline line. */
export function firstSentence(text: string, max = SUMMARY_MAX): string {
  const t = text.trim();
  const m = /^.+?[.!?](?=\s|$)/s.exec(t);
  const s = (m ? m[0] : t).trim();
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s;
}

/** A reading's date as a local calendar day at noon, so day-keyed content matches what was shown. */
export const localDay = (iso: string): Date => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1, 12);
};

export const card = (c: Content, id: string) => cardsIn(c).find(x => x.id === id);
export const orientation = (reversed: boolean, strings: Strings) => (reversed ? strings.common.reversed : strings.common.upright);

export function numberText(r: Extract<ReadingRef, { kind: 'numerology' }>, c: Content, strings: Strings): string {
  if (r.number === 'personalDay') return c.personalDay[r.value] ?? '';
  if (r.number === 'personalMonth') return fill(strings.numbers.monthTheme, { text: c.personalDay[r.value] ?? '' });
  if (r.number === 'personalYear') return c.personalYear[r.value] ?? '';
  return c.num[r.value]?.core ?? '';
}

/** One line that says what the addition is about. Journal links use the entry itself. */
export function linkSummary(link: IntentionLink, c: Content, strings: Strings, entry?: JournalEntry): string {
  const r = link.ref;
  switch (r.kind) {
    case 'horoscope': return firstSentence(horoscope(r.sign, r.period, localDay(r.date), null, c).overview);
    case 'numerology': {
      const nm = c.num[r.value];
      return isPersonal(r.number) ? firstSentence(numberText(r, c, strings)) : nm ? `${nm.title} · ${nm.keywords}` : '';
    }
    case 'card_of_day': {
      const cd = card(c, r.card);
      return cd ? `${orientation(r.reversed, strings)} · ${firstSentence(r.reversed ? cd.reversed : cd.upright)}` : '';
    }
    case 'tarot': {
      const sp = spreadsIn(c).find(x => x.id === r.spread);
      const names = r.cards.map((x, n) => {
        const cd = card(c, x.id);
        return sp?.positions[n] && cd ? `${sp.positions[n]}: ${cd.name}` : cd?.name ?? x.id;
      });
      return firstSentence([sp?.name, names.join(', ')].filter(Boolean).join(' · '));
    }
    case 'lunation': return firstSentence(c.phases[r.phase]?.[1] ?? '');
    case 'transit':
    case 'chart': {
      const b = c.bodies[r.body], sg = c.signs[r.sign];
      return b && sg ? fill(strings.stars.expressed, { governs: b.governs, style: sg.style }) : '';
    }
    case 'journal': {
      const body = entry?.body.trim();
      if (!body) return entry ? '' : strings.intentions.deletedEntry;
      const text = parseJournal(body).find(b => b.text)?.text ?? body;
      return firstSentence(text, SUMMARY_MAX);
    }
  }
}

