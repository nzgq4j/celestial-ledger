// Reader text for the Eastern calendar and the monthly cycle (English). Every description is framed as a
// traditional association, for reflection; other languages are in src/i18n/content/eastern.ts.
import type { Animal, Element5, Relation } from './eastern';

export interface EasternText {
  animals: Record<Animal, { name: string; keywords: string; trait: string }>;
  elements: Record<Element5, { name: string; theme: string }>;
  /** How a day's or year's animal relates to the birth animal. */
  relations: Record<Relation, { label: string; text: string }>;
  yang: string;
  yin: string;
}

export const EASTERN_EN: EasternText = {
  animals: {
    rat: { name: 'Rat', keywords: 'Resourceful · quick · adaptable', trait: 'The Rat is traditionally linked with quick wits, thrift and spotting opportunities early.' },
    ox: { name: 'Ox', keywords: 'Steady · patient · dependable', trait: 'The Ox is traditionally linked with patience, hard work and reliability.' },
    tiger: { name: 'Tiger', keywords: 'Bold · spirited · protective', trait: 'The Tiger is traditionally linked with courage, independence and a protective streak.' },
    rabbit: { name: 'Rabbit', keywords: 'Gentle · tactful · refined', trait: 'The Rabbit is traditionally linked with diplomacy, kindness and a feel for beauty.' },
    dragon: { name: 'Dragon', keywords: 'Ambitious · vivid · confident', trait: 'The Dragon is traditionally linked with vitality, ambition and good fortune.' },
    snake: { name: 'Snake', keywords: 'Wise · discreet · intuitive', trait: 'The Snake is traditionally linked with insight, composure and quiet strategy.' },
    horse: { name: 'Horse', keywords: 'Free · energetic · warm', trait: 'The Horse is traditionally linked with energy, independence and a love of movement.' },
    goat: { name: 'Goat', keywords: 'Gentle · creative · caring', trait: 'The Goat is traditionally linked with creativity, kindness and a need for calm surroundings.' },
    monkey: { name: 'Monkey', keywords: 'Clever · playful · inventive', trait: 'The Monkey is traditionally linked with ingenuity, curiosity and humor.' },
    rooster: { name: 'Rooster', keywords: 'Precise · candid · diligent', trait: 'The Rooster is traditionally linked with keen observation, honesty and hard work.' },
    dog: { name: 'Dog', keywords: 'Loyal · fair · sincere', trait: 'The Dog is traditionally linked with loyalty, honesty and a strong sense of fairness.' },
    pig: { name: 'Pig', keywords: 'Generous · easygoing · warm', trait: 'The Pig is traditionally linked with generosity, sincerity and enjoyment of life.' },
  },
  elements: {
    wood: { name: 'Wood', theme: 'growth, planning and new shoots' },
    fire: { name: 'Fire', theme: 'warmth, visibility and expression' },
    earth: { name: 'Earth', theme: 'stability, care and steady ground' },
    metal: { name: 'Metal', theme: 'clarity, structure and resolve' },
    water: { name: 'Water', theme: 'reflection, flow and listening' },
  },
  relations: {
    same: { label: 'Your own animal', text: 'This shares your birth animal. Tradition treats a return of your own animal as a time for steadiness and extra care.' },
    secret: { label: 'Secret friends', text: 'Your animals form one of the six traditional pairs of allies, a pairing often associated with quiet support and cooperation.' },
    trine: { label: 'Natural allies', text: 'Your animals belong to the same traditional group of three, often associated with easy understanding.' },
    clash: { label: 'Opposite animals', text: 'Your animals sit opposite each other, a pairing tradition links with change and friction. A good moment to move carefully and stay flexible.' },
    neutral: { label: 'Neutral', text: 'Tradition sees no special bond or clash between these animals: an even, open backdrop.' },
  },
  yang: 'Yang',
  yin: 'Yin',
};

export const PERSONAL_MONTH_EN: Record<number, string> = {
  1: 'A month for beginnings: a good time to start what you have been planning.',
  2: 'A month for patience and partnership: let things develop at their own pace.',
  3: 'A month for expression: share ideas, connect and make something.',
  4: 'A month for structure: organize, plan and do the steady work.',
  5: 'A month for change: try something new and stay flexible.',
  6: 'A month for home and care: give time to the people close to you.',
  7: 'A month for reflection: study, rest and think things through.',
  8: 'A month for ambition: work, money and decisions come into focus.',
  9: 'A month for completion: finish, tidy up and let go of what is done.',
};
