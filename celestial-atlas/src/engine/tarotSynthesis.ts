// The combined reading: one reading of the whole spread, built from how the cards relate to each other
// (suit and element balance, Major Arcana share, repeated numbers, the story across positions and the
// elemental link between key positions). Deterministic templates only; no generated text.
import type { Suit } from './tarotData';
import type { DrawnCard } from './tarotDecks';

type Element = 'fire' | 'water' | 'air' | 'earth';
type Tone = 'open' | 'mixed' | 'inward';
type Link = 'same' | 'friendly' | 'opposed';

/** Wording for the combined reading; English in `EN_SYNTHESIS`, other languages in the content packs. */
export interface SynthesisText {
  /** Joins the last two items of a list. */
  and: string;
  /** {card} {reversed} {theme} */
  card: string;
  /** Added after a reversed card's name. */
  reversed: string;
  /** {theme}: a reversed card's theme */
  reversedTheme: string;
  /** {rank} {area}: a minor card's theme */
  minorTheme: string;
  /** Themes of the Major Arcana, 0 (The Fool) to 21 (The World). */
  majors: string[];
  /** Themes of the ranks, Ace to King. */
  ranks: string[];
  /** `domain` describes the suit's area of life; `area` is its short form inside a card's theme. */
  suits: Record<Suit, { name: string; domain: string; area: string }>;
  elements: Record<Element, string>;
  shape: {
    /** {n} {total} */
    majorsMany: string;
    /** {n} {total} */
    majorsSome: string;
    /** {total} */
    majorsOne: string;
    majorsNone: string;
    /** {suit} {n} {domain} */
    suitLead: string;
    /** {a} {b} {pair} */
    suitPair: string;
    pairs: Record<'wandsCups' | 'wandsSwords' | 'wandsPentacles' | 'cupsSwords' | 'cupsPentacles' | 'swordsPentacles', string>;
    /** {suit} {domain} */
    suitMissing: string;
    /** {n} */
    courts: string;
    /** {cards} {num} {theme} */
    repeat: string;
  };
  /** Each: {a} {b} {e1} {e2}. Pairs of elements with no strong relation (fire and earth, water and air) are not described. */
  links: Record<Link, string>;
  /** Per spread: paragraphs of sentences; {0}, {1}… are the cards in position order. */
  stories: Record<string, string[][]>;
  /** Headings for the paragraphs, used in saved journal entries. */
  heads: {
    shape: string;
    story: string;
    closing: string;
    /** Per spread, one heading per story paragraph (else `story`). */
    stories: Record<string, string[]>;
  };
  closing: Record<Tone, string> & {
    /** {card} */
    advice: string;
    reflect: string;
  };
}

export const EN_SYNTHESIS: SynthesisText = {
  and: 'and',
  card: '{card}{reversed} ({theme})',
  reversed: ' reversed',
  reversedTheme: '{theme}, still held back',
  minorTheme: '{rank} in {area}',
  majors: [
    'a fresh start and a leap of faith',
    'skill and the power to make things happen',
    'intuition and what is not yet said',
    'abundance, care and creativity',
    'structure and steady leadership',
    'tradition, learning and shared values',
    'a meaningful choice and close connection',
    'willpower and focused momentum',
    'quiet courage and patience',
    'reflection and looking inward',
    'turning cycles and changing circumstances',
    'fairness, truth and consequence',
    'a pause and a new angle',
    'an ending that makes room for something new',
    'balance and moderation',
    'attachments and patterns that bind',
    'sudden upheaval and revelation',
    'hope and renewal',
    'uncertainty and hidden feelings',
    'joy, clarity and vitality',
    'awakening and a call to take stock',
    'completion and wholeness',
  ],
  ranks: [
    'a new beginning', 'a choice or partnership', 'growth and early results', 'stability and rest',
    'friction and loss', 'give-and-take and recovery', 'testing and perseverance', 'movement and effort',
    'something nearly complete', 'a cycle at its peak', 'curiosity and news', 'action and pursuit',
    'inner mastery', 'outer command',
  ],
  suits: {
    wands: { name: 'Wands', domain: 'drive, work and passion', area: 'ambition' },
    cups: { name: 'Cups', domain: 'feelings and relationships', area: 'feelings' },
    swords: { name: 'Swords', domain: 'thought and decisions', area: 'thinking' },
    pentacles: { name: 'Pentacles', domain: 'money, work and daily life', area: 'material life' },
  },
  elements: { fire: 'fire', water: 'water', air: 'air', earth: 'earth' },
  shape: {
    majorsMany: '{n} of the {total} cards are Major Arcana, so this reading speaks to larger turning points, not only everyday matters.',
    majorsSome: '{n} Major Arcana among the {total} cards mark where bigger themes break through.',
    majorsOne: 'One Major Arcana card among the {total} marks where a bigger theme breaks through.',
    majorsNone: 'No Major Arcana appear, so the matters here are everyday ones and largely within your hands.',
    suitLead: '{suit} lead with {n} cards, putting {domain} at the centre.',
    suitPair: '{a} and {b} share the lead: {pair}',
    pairs: {
      wandsCups: 'passion and feeling run together, so follow what genuinely moves you.',
      wandsSwords: 'drive meets clear thinking, which favours decisive, well-planned action.',
      wandsPentacles: 'ambition meets practical effort, so ideas can become something lasting.',
      cupsSwords: 'heart and head are both in play, and the task is letting each inform the other.',
      cupsPentacles: 'emotional and material security are linked, so care for both.',
      swordsPentacles: 'planning meets practical work, which favours careful, steady progress.',
    },
    suitMissing: 'With no {suit} in the spread, the area of {domain} stays in the background for now.',
    courts: '{n} court cards suggest that other people, or different sides of you, play a strong part.',
    repeat: '{cards} share the number {num}, repeating the theme of {theme}.',
  },
  links: {
    same: '{a} and {b} share the element of {e1}, so they reinforce each other.',
    friendly: '{a} and {b} are elementally friendly ({e1} and {e2}), so they support each other.',
    opposed: '{a} and {b} pull in different directions ({e1} and {e2}); balancing the two is part of the work.',
  },
  heads: {
    shape: 'The shape of the spread',
    story: 'The story',
    closing: 'Bringing it together',
    stories: {
      celtic: ['The heart of the matter', 'Your path forward'],
      grand: ['Where you are now', 'Love', 'Work, money and home', 'Advice and outcome'],
    },
  },
  stories: {
    daily: [['{0} sets the tone for today.']],
    ppf: [['The story runs from {0} in the past, through {1} now, toward {2}.']],
    love5: [[
      '{0} on your side meets {1} on theirs, and together they shape the connection: {2}.',
      '{3} is what the two of you are asked to work through, and {4} shows where the connection can grow.',
    ]],
    celtic: [
      ['At the heart of the matter, {0} is crossed by {1}.', 'Beneath it lies {2}; {3} is passing behind you while {5} is coming in.'],
      ['Your own approach, {6}, meets {7} from the people and circumstances around you.', '{8} colours your hopes and fears, and the possible outcome, {4}, leads toward a final outcome of {9}.'],
    ],
    grand: [
      ['Where you are now, {0}, is driven by a core desire for {1} and shaped by {2} from the past.'],
      ['In love, {3} describes the current state; {4} is what you need, and {5} is what stands in the way.'],
      ['For work and security, {6} meets {7}, while {8} shows where you are growing.', 'At home, {9} sets the tone, with {10} working beneath the surface.'],
      ['The advice is {11}. In the near future {12} comes forward, and over the longer term the cards point toward {13}.'],
    ],
  },
  closing: {
    open: 'Taken together, the cards flow largely in the same direction, and the way forward looks open.',
    mixed: 'Taken together, the reading is mixed: some paths are open, while others ask for patience.',
    inward: 'Taken together, this is a reading about inner work before outer change.',
    advice: 'The thread to follow first is {card}.',
    reflect: 'Treat this as a reflection to think with, not a fixed forecast: what you choose next still shapes how things unfold.',
  },
};

/** Elements of the Major Arcana by their traditional astrological attributions. */
const MAJOR_ELEMENT: Element[] = [
  'air', 'air', 'water', 'earth', 'fire', 'earth', 'air', 'water', 'fire', 'earth', 'fire',
  'air', 'water', 'water', 'fire', 'earth', 'fire', 'air', 'water', 'fire', 'fire', 'earth',
];
const SUIT_ELEMENT: Record<Suit, Element> = { wands: 'fire', cups: 'water', swords: 'air', pentacles: 'earth' };
const SUITS: Suit[] = ['wands', 'cups', 'swords', 'pentacles'];
const FRIENDLY = new Set(['fire|air', 'air|fire', 'water|earth', 'earth|water']);
const OPPOSED = new Set(['fire|water', 'water|fire', 'air|earth', 'earth|air']);

/** Pairs of positions whose elemental link is described, per spread. */
const LINKS: Record<string, [number, number][]> = {
  ppf: [[1, 2]], love5: [[0, 1]], celtic: [[0, 1], [0, 9]], grand: [[3, 4], [0, 13]],
};
/** The position whose card is offered as the thread to follow, per spread. */
const ADVICE: Record<string, number> = { ppf: 2, love5: 4, celtic: 6, grand: 11 };

type Card = { id: string; name: string };
interface Parsed { major: number | null; suit: Suit | null; rank: number }

function parse(id: string): Parsed {
  const [kind, n] = id.split('-');
  const num = Number(n);
  return kind === 'major' ? { major: num, suit: null, rank: -1 } : { major: null, suit: kind as Suit, rank: num };
}

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in v ? String(v[k]) : m));
const elementOf = (p: Parsed): Element => (p.major !== null ? MAJOR_ELEMENT[p.major] : SUIT_ELEMENT[p.suit!]);

function theme(p: Parsed, t: SynthesisText): string {
  return p.major !== null ? t.majors[p.major] : fill(t.minorTheme, { rank: t.ranks[p.rank], area: t.suits[p.suit!].area });
}

function listJoin(items: string[], and: string): string {
  return items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ${and} ${items[items.length - 1]}`;
}

function shape(cards: Parsed[], drawn: DrawnCard<Card>[], t: SynthesisText, and: string): string[] {
  const total = cards.length;
  if (total < 3) return [];
  const out: string[] = [];
  const majors = cards.filter(c => c.major !== null).length;
  if (majors * 2 >= total) out.push(fill(t.shape.majorsMany, { n: majors, total }));
  else if (majors > 1) out.push(fill(t.shape.majorsSome, { n: majors, total }));
  else if (majors === 1) out.push(fill(t.shape.majorsOne, { total }));
  else if (total >= 5) out.push(t.shape.majorsNone);

  const counts = SUITS.map(s => ({ s, n: cards.filter(c => c.suit === s).length })).sort((a, b) => b.n - a.n);
  const [first, second] = counts;
  if (first.n >= 2 && first.n > second.n) {
    out.push(fill(t.shape.suitLead, { suit: t.suits[first.s].name, n: first.n, domain: t.suits[first.s].domain }));
  } else if (first.n >= 2 && first.n === second.n && counts[2].n < first.n) {
    const [a, b] = SUITS.filter(s => s === first.s || s === second.s);
    const key = `${a}${b.charAt(0).toUpperCase()}${b.slice(1)}` as keyof SynthesisText['shape']['pairs'];
    out.push(fill(t.shape.suitPair, { a: t.suits[a].name, b: t.suits[b].name, pair: t.shape.pairs[key] }));
  }
  if (total >= 7) {
    for (const { s, n } of counts) if (n === 0) out.push(fill(t.shape.suitMissing, { suit: t.suits[s].name, domain: t.suits[s].domain }));
  }
  const courts = cards.filter(c => c.rank >= 10).length;
  if (total >= 5 && courts >= 3) out.push(fill(t.shape.courts, { n: courts }));
  for (let rank = 0; rank < 10; rank++) {
    const same = drawn.filter((_, i) => cards[i].rank === rank);
    if (same.length >= 2) out.push(fill(t.shape.repeat, { cards: listJoin(same.map(d => d.card.name), and), num: rank + 1, theme: t.ranks[rank] }));
  }
  return out;
}

/** The combined reading of a spread as paragraphs; `spreadId` selects the story told across the positions. */
/** One paragraph of the combined reading with its heading. */
export interface ReadingSection { head: string; text: string }

/** The combined reading as headed paragraphs (shape, story, closing). */
export function synthesizeSections(drawn: DrawnCard<Card>[], spreadId: string, t: SynthesisText = EN_SYNTHESIS): ReadingSection[] {
  if (drawn.length === 0) return [];
  const cards = drawn.map(d => parse(d.card.id));
  const name = (i: number) => `${drawn[i].card.name}${drawn[i].reversed ? t.reversed : ''}`;
  const full = (i: number) => {
    const th = theme(cards[i], t);
    return fill(t.card, { card: drawn[i].card.name, reversed: drawn[i].reversed ? t.reversed : '', theme: drawn[i].reversed ? fill(t.reversedTheme, { theme: th }) : th });
  };
  const values = Object.fromEntries(drawn.map((_, i) => [String(i), full(i)]));
  const sections: ReadingSection[] = [];

  const sh = shape(cards, drawn, t, t.and);
  if (sh.length) sections.push({ head: t.heads.shape, text: sh.join(' ') });

  const story = t.stories[spreadId];
  if (story && story.flat().every(s => (s.match(/\{(\d+)\}/g) ?? []).every(m => Number(m.slice(1, -1)) < drawn.length))) {
    const heads = t.heads.stories[spreadId];
    story.forEach((para, i) => sections.push({ head: heads?.[i] ?? t.heads.story, text: para.map(s => fill(s, values)).join(' ') }));
  } else {
    sections.push({ head: t.heads.story, text: drawn.map((_, i) => full(i)).join('; ') + '.' });
  }

  const links = (LINKS[spreadId] ?? []).filter(([a, b]) => a < drawn.length && b < drawn.length).flatMap(([a, b]) => {
    const e1 = elementOf(cards[a]), e2 = elementOf(cards[b]);
    const kind: Link | null = e1 === e2 ? 'same' : FRIENDLY.has(`${e1}|${e2}`) ? 'friendly' : OPPOSED.has(`${e1}|${e2}`) ? 'opposed' : null;
    return kind ? [fill(t.links[kind], { a: name(a), b: name(b), e1: t.elements[e1], e2: t.elements[e2] })] : [];
  });

  const reversedShare = drawn.filter(d => d.reversed).length / drawn.length;
  const tone: Tone = reversedShare <= 0.3 ? 'open' : reversedShare >= 0.6 ? 'inward' : 'mixed';
  const advice = ADVICE[spreadId];
  // The tone sentence compares the cards with each other ("Taken together…"), so a single card
  // closes with the reflection alone.
  const closing = [
    ...(drawn.length > 1 ? [t.closing[tone]] : []),
    ...(advice !== undefined && advice < drawn.length ? [fill(t.closing.advice, { card: name(advice) })] : []),
    t.closing.reflect,
  ];
  sections.push({ head: t.heads.closing, text: [...links, ...closing].join(' ') });
  return sections;
}

export function synthesizeReading(drawn: DrawnCard<Card>[], spreadId: string, t: SynthesisText = EN_SYNTHESIS): string[] {
  return synthesizeSections(drawn, spreadId, t).map(x => x.text);
}
