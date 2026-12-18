// Short names for readings an intention refers to, in the member's language.
import type { Content } from '../engine/content';
import type { Strings } from '../i18n';
import type { ReadingRef } from '../state/intentions';
import { TAROT_CARD_NAMES, type TarotLocale } from './tarotNames';

const NUMBER_LABEL = { personalDay: 'personalDay', personalMonth: 'personalMonth', personalYear: 'personalYear' } as const;

/** A short name for a referenced reading, in the member's language. */
export function refLabel(r: ReadingRef, c: Content, strings: Strings): string {
  const s = strings.intentions;
  const lang = (c.locale.slice(0, 2) as TarotLocale);
  const card = (id: string) => TAROT_CARD_NAMES[lang]?.[id] ?? TAROT_CARD_NAMES.en[id] ?? id;
  switch (r.kind) {
    case 'horoscope': return `${s.linkKinds.horoscope} · ${c.signs[r.sign]?.name ?? ''}`;
    case 'numerology': {
      const label = r.number in NUMBER_LABEL ? strings.numbers[NUMBER_LABEL[r.number as keyof typeof NUMBER_LABEL]] : c.numTypes[r.number as keyof Content['numTypes']]?.label;
      return `${label ?? s.linkKinds.numerology} ${r.value}`;
    }
    case 'card_of_day': return `${s.linkKinds.card_of_day} · ${card(r.card)}`;
    case 'tarot': return `${s.linkKinds.tarot} · ${r.cards.map(x => card(x.id)).join(', ')}`;
    case 'lunation': return `${c.phases[r.phase]?.[0] ?? s.linkKinds.lunation} · ${c.signs[r.sign]?.name ?? ''}`;
    case 'transit': return `${s.linkKinds.transit} · ${c.bodies[r.body]?.name ?? r.body} · ${c.signs[r.sign]?.name ?? ''}`;
    case 'chart': return `${s.linkKinds.chart} · ${c.bodies[r.body]?.name ?? r.body} · ${c.signs[r.sign]?.name ?? ''}`;
    case 'journal': return s.linkKinds.journal;
  }
}
