// Celestial Atlas engine — astronomy (astronomy-engine), Pythagorean numerology, reading text.
// Ported from the prototype's atlas.js. Reading logic and copy are unchanged. Positions now
// come from astronomy-engine, birth times are resolved with IANA time zones, Uranus,
// Neptune and Pluto are included, and every calculated fact carries an evidence ID.
import { personalDay, personalMonth, personalYear, reduce } from './cycles';
import { PERSONAL_YEAR } from './cycleText';
import { DateTime } from 'luxon';
import citiesMeta from '../data/cities-meta.json';
import {
  ENGINE_NAME, ENGINE_VERSION, angles as calcAngles, longitude, moonElongation, normalize as norm, speed,
} from './ephemeris';
import type { Place } from './places';
import {
  CALCULATION_VERSION, collect, contentId, makeEvidence, sealRecord,
  type BirthChartRecord, type DayChartRecord, type CalcRecord, type CardDrawRecord, type Evidence, type EvidenceMap, type NumerologyRecord, type SkyRecord,
} from './records';
import { fillTemplate as fill, type Content } from './content';
import TAROT_CARDS from './tarotData';
import { DECKS, SPREADS } from './tarotDecks';
import { EN_SYNTHESIS } from './tarotSynthesis';
import { numCompatKind } from './numCompatKind';
import { resolveBirthTime, type Disambiguation } from './time';
import { EASTERN_EN, PERSONAL_MONTH_EN } from './easternText';
import { ELEMENT_EN } from './elementText';
import { MODALITY_EN } from './modalityText';

const VS = '︎';

/* ---------- Types ---------- */

export type Element = 'Fire' | 'Earth' | 'Air' | 'Water';
export type Modality = 'Cardinal' | 'Fixed' | 'Mutable';

export interface Sign {
  name: string;
  glyph: string;
  dates: string;
  element: Element;
  modality: Modality;
  ruler: string;
  keywords: string;
  style: string;
  core: string;
  love: string;
  work: string;
  shadow: string;
}

export type PlanetKey = 'mercury' | 'venus' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune' | 'pluto';
export type BodyKey = 'sun' | 'moon' | 'rising' | PlanetKey;

export interface PlanetInfo {
  name: string;
  glyph: string;
  governs: string;
  practical: string;
}

export interface Placement {
  lon: number;
  signIdx: number;
  sign: Sign;
  deg: number;
  min: number;
}

export interface Profile {
  name: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM, or empty when unknown */
  time: string;
  timeUnknown: boolean;
  place: Place;
  /** Needed only when the local time occurred twice (clocks went back). */
  disambiguation?: Disambiguation;
}

interface WithEvidence { evidenceId: string }
export type BodyPlacement = Placement & PlanetInfo & WithEvidence & { key: BodyKey };
export type PlanetPlacement = Placement & PlanetInfo & WithEvidence & { key: PlanetKey; retro: boolean };
export type MidheavenPlacement = Placement & WithEvidence & { key: 'mc'; name: string; glyph: string };

export type AspectKind = 'blend' | 'soft' | 'hard';
export interface AspectDef {
  name: string;
  angle: number;
  orb: number;
  glyph: string;
  kind: AspectKind;
  text: string;
}
export interface Aspect {
  a: BodyKey;
  b: BodyKey;
  aName: string;
  bName: string;
  def: AspectDef;
  /** Distance from the exact angle, degrees */
  orb: number;
  evidenceId: string;
  evidence: Evidence;
}

export interface Chart {
  sun: BodyPlacement;
  moon: BodyPlacement & {
    /** True when the birth time is unknown and the Moon may have changed sign that day. */
    uncertain: boolean;
    /** Every sign the Moon occupied on the birth date when the time is unknown. */
    possibleSigns: Sign[];
  };
  rising: BodyPlacement | null;
  mc: MidheavenPlacement | null;
  planets: PlanetPlacement[];
  /** Equal-house cusps from the Ascendant; empty when the time is unknown. */
  houses: { house: number; lon: number; evidenceId: string }[];
  record: BirthChartRecord;
  evidence: EvidenceMap;
}

export type HousedPlacement = (BodyPlacement | PlanetPlacement) & { house: number; houseEvidenceId: string };

/** The sky over a city at local noon. */
export interface DayChart {
  /** Sun, Moon, then Mercury to Pluto. */
  bodies: HousedPlacement[];
  rising: BodyPlacement;
  mc: MidheavenPlacement;
  houses: Chart['houses'];
  /** 0 = New Moon … 7 = Waning Crescent. */
  phaseIdx: number;
  phase: string;
  phaseText: string;
  illum: number;
  waxing: boolean;
  phaseEvidenceId: string;
  record: DayChartRecord;
  evidence: EvidenceMap;
}

export interface RetroNote {
  name: string;
  glyph: string;
  text: string;
}

export interface Sky {
  /** 0 = New Moon … 7 = Waning Crescent. */
  phaseIdx: number;
  phase: string;
  phaseText: string;
  /** Illuminated fraction, 0..1 */
  illum: number;
  waxing: boolean;
  /** Days since new moon */
  age: number;
  moon: Placement & PlanetInfo & WithEvidence;
  sun: Placement & PlanetInfo & WithEvidence;
  planets: PlanetPlacement[];
  retroNotes: RetroNote[];
  phaseEvidenceId: string;
  record: SkyRecord;
  evidence: EvidenceMap;
}

export interface NumbersCore {
  lifePath: number;
  expression: number;
  soulUrge: number;
  personality: number;
  birthday: number;
  personalYear: number;
  personalMonth: number;
  personalDay: number;
}
export type NumberKey = keyof NumbersCore;
export interface Numbers extends NumbersCore {
  evidenceIds: Record<NumberKey, string>;
  record: NumerologyRecord;
  evidence: EvidenceMap;
}

export type CoreNumberKey = 'lifePath' | 'expression' | 'soulUrge' | 'personality' | 'birthday';

export interface NumberMeaning {
  title: string;
  keywords: string;
  core: string;
  love: string;
  work: string;
  challenge: string;
}

export interface NumberType {
  key: CoreNumberKey;
  label: string;
  frame: string;
}

export type Period = 'daily' | 'weekly' | 'monthly';

export interface Rating {
  label: string;
  value: number;
}

export interface Horoscope {
  sign: Sign;
  period: Period;
  label: string;
  overview: string;
  love: string;
  work: string;
  well: string;
  /** Longer text for the full horoscope: the sign's own love, work and wellbeing notes, a focus and a question. */
  loveMore: string;
  workMore: string;
  wellMore: string;
  focus: string;
  reflect: string;
  ratings: Rating[];
  starNumber: number;
  extra: string | null;
}

export interface Compat {
  score: number;
  band: string;
  text: string;
}

export interface TarotCardLike {
  id: string;
  name: string;
  upright: string;
  reversed: string;
}

export interface Drawn<C> {
  card: C;
  reversed: boolean;
}

export interface ReportSection {
  h: string;
  body: string;
  /** Evidence behind every claim in this section. */
  evidenceIds: string[];
}

export interface ReportCard {
  position: string;
  /** The drawn card's id, for its face. */
  cardId: string;
  name: string;
  orientation: 'Upright' | 'Reversed';
  meaning: string;
  evidenceId: string;
}

export interface Report {
  sections: ReportSection[];
  cards: ReportCard[];
  /** IDs of every record the report draws on. */
  recordIds: string[];
  /** The records themselves. */
  records: CalcRecord[];
  /** All evidence referenced by the report. */
  evidence: EvidenceMap;
}

/* ---------- Reference data ---------- */

export const SIGNS: Sign[] = [
  { name:'Aries', glyph:'♈'+VS, dates:'Mar 21 – Apr 19', element:'Fire', modality:'Cardinal', ruler:'Mars', keywords:'Bold, direct, competitive', style:'direct, fast-moving, first-in energy',
    core:'You lead with action and figure out the details on the way. Your best asset is momentum; your lesson is follow-through.',
    love:'You want honesty and a bit of chase. Boredom ends things faster than conflict does.',
    work:'You thrive on starting things — launches, turnarounds, anything with a clear win.',
    shadow:'Impatience. Count to ten before sending the reply.' },
  { name:'Taurus', glyph:'♉'+VS, dates:'Apr 20 – May 20', element:'Earth', modality:'Fixed', ruler:'Venus', keywords:'Steady, sensual, loyal', style:'steady, sensual, value-driven energy',
    core:"You build slowly and keep what you build. People trust you because you don't change your story.",
    love:'Loyalty and physical presence matter more than grand gestures. Show up consistently.',
    work:'Excellent with money, craft, and anything that rewards patience.',
    shadow:'Stubbornness — holding a position past the point it serves you.' },
  { name:'Gemini', glyph:'♊'+VS, dates:'May 21 – Jun 20', element:'Air', modality:'Mutable', ruler:'Mercury', keywords:'Curious, quick, social', style:'curious, quick, conversational energy',
    core:'You process the world by talking, reading, and connecting dots. Variety keeps you sharp.',
    love:'You need a partner you can talk to for hours. Mental chemistry comes first.',
    work:'Strong in communication, sales, writing, teaching — anything with ideas in motion.',
    shadow:'Scattered focus. Finish one thing before opening three more.' },
  { name:'Cancer', glyph:'♋'+VS, dates:'Jun 21 – Jul 22', element:'Water', modality:'Cardinal', ruler:'Moon', keywords:'Protective, intuitive, caring', style:'protective, intuitive, home-centered energy',
    core:'You read the emotional temperature of a room instantly. Safety and belonging drive most of your choices.',
    love:'Deeply loyal once you feel secure. You show love by taking care of people.',
    work:'Natural in care, hospitality, real estate, and building teams that feel like family.',
    shadow:'Retreating instead of saying what hurt you.' },
  { name:'Leo', glyph:'♌'+VS, dates:'Jul 23 – Aug 22', element:'Fire', modality:'Fixed', ruler:'Sun', keywords:'Warm, expressive, generous', style:'warm, expressive, generous energy',
    core:"You bring energy into a room and people notice. You do your best work when it's seen and appreciated.",
    love:'Generous and affectionate; you need to feel chosen, not tolerated.',
    work:'Leadership, performance, creative direction — anywhere confidence is currency.',
    shadow:'Taking feedback as a personal attack.' },
  { name:'Virgo', glyph:'♍'+VS, dates:'Aug 23 – Sep 22', element:'Earth', modality:'Mutable', ruler:'Mercury', keywords:'Precise, practical, helpful', style:'precise, practical, improvement-minded energy',
    core:"You notice what's broken and quietly fix it. Usefulness is how you show you care.",
    love:'You show love through acts of service; you need a partner who notices the small things.',
    work:'Exceptional at analysis, editing, health, operations — anything where detail matters.',
    shadow:'Perfectionism that turns into self-criticism.' },
  { name:'Libra', glyph:'♎'+VS, dates:'Sep 23 – Oct 22', element:'Air', modality:'Cardinal', ruler:'Venus', keywords:'Diplomatic, fair, aesthetic', style:'diplomatic, aesthetic, partnership-oriented energy',
    core:"You see every side and look for the fair outcome. Beauty and balance aren't extras for you — they're necessities.",
    love:'Partnership is central. You thrive with someone who meets you halfway.',
    work:'Strong in negotiation, design, law, people roles — anywhere judgement and tact matter.',
    shadow:'Avoiding conflict until resentment builds.' },
  { name:'Scorpio', glyph:'♏'+VS, dates:'Oct 23 – Nov 21', element:'Water', modality:'Fixed', ruler:'Pluto & Mars', keywords:'Intense, perceptive, loyal', style:'intense, perceptive, all-or-nothing energy',
    core:"You go deep or not at all. You read motives easily and don't forget much.",
    love:"Trust is earned slowly, then given completely. Half-commitment doesn't work for you.",
    work:'Research, finance, psychology, crisis work — anything that requires seeing beneath the surface.',
    shadow:'Testing people instead of asking them directly.' },
  { name:'Sagittarius', glyph:'♐'+VS, dates:'Nov 22 – Dec 21', element:'Fire', modality:'Mutable', ruler:'Jupiter', keywords:'Adventurous, candid, optimistic', style:'adventurous, candid, big-picture energy',
    core:'You need room to explore — places, ideas, beliefs. Optimism is your engine.',
    love:'You want a partner who is also a travel companion, literal or not. Freedom and honesty matter most.',
    work:'Teaching, travel, publishing, strategy — work with a horizon.',
    shadow:'Overpromising, then needing an exit.' },
  { name:'Capricorn', glyph:'♑'+VS, dates:'Dec 22 – Jan 19', element:'Earth', modality:'Cardinal', ruler:'Saturn', keywords:'Disciplined, strategic, driven', style:'disciplined, strategic, long-game energy',
    core:'You play the long game and usually win it. Responsibility feels natural to you, sometimes too natural.',
    love:'Steady, committed, and quietly romantic. You show love by building a future.',
    work:'Management, finance, architecture, entrepreneurship — anything with structure and a ladder.',
    shadow:'Working through feelings instead of feeling them.' },
  { name:'Aquarius', glyph:'♒'+VS, dates:'Jan 20 – Feb 18', element:'Air', modality:'Fixed', ruler:'Uranus & Saturn', keywords:'Independent, inventive, principled', style:'independent, inventive, future-facing energy',
    core:"You think differently and you're comfortable with that. Causes and communities matter to you more than conventions.",
    love:'You need friendship at the core and space to stay yourself.',
    work:'Technology, science, activism, systems design — work that changes how things are done.',
    shadow:'Detaching when things get emotional.' },
  { name:'Pisces', glyph:'♓'+VS, dates:'Feb 19 – Mar 20', element:'Water', modality:'Mutable', ruler:'Neptune & Jupiter', keywords:'Imaginative, empathetic, fluid', style:'imaginative, empathetic, fluid energy',
    core:"You absorb what's around you — moods, music, other people's stories. Creativity and compassion come easily.",
    love:'Romantic and devoted; your work is choosing partners who give back as much as you give.',
    work:'Art, music, healing, nonprofit work — anything that connects people to meaning.',
    shadow:'Escaping instead of setting a boundary.' },
];

export const PLANETS: Record<BodyKey, PlanetInfo> = {
  sun:{ name:'Sun', glyph:'☉'+VS, governs:'Core identity — who you are at your center and what energizes you', practical:'Lean into this when choosing work and goals.' },
  moon:{ name:'Moon', glyph:'☽'+VS, governs:'Emotional needs — what makes you feel safe and how you react under stress', practical:"Honor this when you're tired or upset." },
  rising:{ name:'Rising', glyph:'AC', governs:'First impression — how you come across and approach new situations', practical:'This is the energy people meet first.' },
  mercury:{ name:'Mercury', glyph:'☿'+VS, governs:'Mind & communication — how you think, learn, and talk', practical:'Use it to choose how you study, write, and negotiate.' },
  venus:{ name:'Venus', glyph:'♀'+VS, governs:'Love & values — what you find beautiful and how you show affection', practical:'Use it to understand what you need in a partner.' },
  mars:{ name:'Mars', glyph:'♂'+VS, governs:'Drive & conflict — how you act, compete, and get angry', practical:'Work with this energy, not against it.' },
  jupiter:{ name:'Jupiter', glyph:'♃'+VS, governs:'Growth & luck — where opportunity and generosity flow', practical:'Say yes in this area.' },
  saturn:{ name:'Saturn', glyph:'♄'+VS, governs:'Discipline & lessons — where you face pressure and build mastery', practical:'Slow, steady effort here pays off most.' },
  // New copy (not in the prototype): outer planets added with the astronomy-engine switch.
  uranus:{ name:'Uranus', glyph:'♅'+VS, governs:'Change & independence — where you break patterns and want freedom', practical:'Experiment here; the usual rules fit you least.' },
  neptune:{ name:'Neptune', glyph:'♆'+VS, governs:'Imagination & ideals — where you dream, blur lines, and look for meaning', practical:'Let creativity lead here, and check the facts.' },
  pluto:{ name:'Pluto', glyph:'♇'+VS, governs:'Depth & transformation — where you go all the way down and rebuild', practical:'Change here is slow and lasting. Loosen your grip.' },
};

const RETRO: Record<PlanetKey, string> = {
  mercury:'Double-check messages, travel plans and contracts. Good for revisiting old work.',
  venus:'Revisit relationships and spending. Hold off on big aesthetic changes.',
  mars:'Energy turns inward. Rework strategy instead of forcing new fights.',
  jupiter:'Growth goes internal — review beliefs and long-term plans.',
  saturn:'Review commitments and structures. Fix foundations quietly.',
  // New copy (not in the prototype).
  uranus:'Change works on the inside first. Notice where you want more room.',
  neptune:'Illusions thin out. A good stretch for checking what is real.',
  pluto:'Old patterns come up for review. Let go of what you have outgrown.',
};

const PHASES: ReadonlyArray<readonly [string, string]> = [
  ['New Moon','Set intentions. A quiet start — plan rather than push.'],
  ['Waxing Crescent','Take the first small steps on what you set in motion.'],
  ['First Quarter','Decision point. Push through the first obstacle.'],
  ['Waxing Gibbous',"Refine and adjust. You're close."],
  ['Full Moon','Peak emotion and visibility. Things come to light — celebrate or release.'],
  ['Waning Gibbous',"Share what you've learned. Gratitude and generosity."],
  ['Last Quarter',"Let go of what didn't work. Clear space."],
  ['Waning Crescent','Rest and recharge before the next cycle.'],
];

export const ASPECTS: AspectDef[] = [
  { name:'Conjunction', angle:0, orb:8, glyph:'☌', kind:'blend', text:'blend and amplify each other — this energy is concentrated in you.' },
  { name:'Sextile', angle:60, orb:5, glyph:'⚹', kind:'soft', text:'cooperate easily — an opportunity, but one you have to act on.' },
  { name:'Square', angle:90, orb:7, glyph:'□', kind:'hard', text:'create friction that pushes you to grow. Tension here becomes drive.' },
  { name:'Trine', angle:120, orb:7, glyph:'△', kind:'soft', text:'flow naturally — a built-in talent you may take for granted.' },
  { name:'Opposition', angle:180, orb:8, glyph:'☍', kind:'hard', text:'pull in opposite directions. Your work is balancing both, not choosing one.' },
];

/* ---------- Positions ---------- */

export const PLANET_KEYS: PlanetKey[] = ['mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];
/** Planets in the prototype's free/premium split; outer planets follow them. */
export const CLASSIC_PLANETS: PlanetKey[] = ['mercury','venus','mars','jupiter','saturn'];

export const place = (lon: number): Placement => {
  const L = norm(lon), i = Math.floor(L / 30), within = L - i * 30, deg = Math.floor(within);
  return { lon: L, signIdx: i, sign: SIGNS[i], deg, min: Math.floor((within - deg) * 60 + 1e-8) };
};

export const formatPosition = (p: Placement): string =>
  `${p.sign.name} ${p.deg}°${String(p.min).padStart(2, '0')}′ (${p.lon.toFixed(2)}°)`;

const planetsAt = (date: Date, recordId: string): PlanetPlacement[] => PLANET_KEYS.map(k => {
  const p = place(longitude(k, date)), retro = speed(k, date) < 0;
  const evidenceId = makeEvidence(recordId, 'position', k, `${formatPosition(p)}${retro ? ' retrograde' : ''}`).id;
  return { key: k, ...PLANETS[k], ...p, retro, evidenceId };
});

/** Aspects between the given bodies, using the prototype's orbs (first matching aspect wins). */
export function findAspects(
  bodies: ReadonlyArray<Placement & { key: BodyKey; name: string }>,
  recordId: string,
): Aspect[] {
  const out: Aspect[] = [];
  for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
    let diff = Math.abs(bodies[i].lon - bodies[j].lon); if (diff > 180) diff = 360 - diff;
    const def = ASPECTS.find(a => Math.abs(diff - a.angle) <= a.orb);
    if (!def) continue;
    const orb = Math.abs(diff - def.angle);
    const evidence = makeEvidence(recordId, 'aspect', `${bodies[i].key}-${bodies[j].key}`, `${def.name}, ${orb.toFixed(2)}° orb`);
    out.push({ a: bodies[i].key, b: bodies[j].key, aName: bodies[i].name, bName: bodies[j].name, def, orb, evidenceId: evidence.id, evidence });
  }
  return out;
}

/** Positions, angles and equal houses at one instant and place, each with its evidence. Birth charts and day charts share it. */
function castChart(jsDate: Date, at: Pick<Place, 'lat' | 'lon'>, rid: string, timeKnown: boolean, moonUncertain: boolean) {
  const ev: Evidence[] = [];
  const body = (key: 'sun' | 'moon', lon: number): BodyPlacement => {
    const pl = place(lon);
    const e = makeEvidence(rid, 'position', key, formatPosition(pl) + (key === 'moon' && moonUncertain ? ' (time unknown; sign uncertain)' : ''));
    ev.push(e);
    return { key, ...PLANETS[key], ...pl, evidenceId: e.id };
  };
  const sun = body('sun', longitude('sun', jsDate));
  const moon = body('moon', longitude('moon', jsDate));
  const planets = planetsAt(jsDate, rid);
  for (const pl of planets) ev.push(makeEvidence(rid, 'position', pl.key, `${formatPosition(pl)}${pl.retro ? ' retrograde' : ''}`));

  let rising: BodyPlacement | null = null, mc: MidheavenPlacement | null = null;
  const houses: Chart['houses'] = [];
  if (timeKnown) {
    const ang = calcAngles(jsDate, at.lat, at.lon);
    const asc = place(ang.ascendant), mid = place(ang.midheaven);
    const eA = makeEvidence(rid, 'angle', 'ascendant', formatPosition(asc));
    const eM = makeEvidence(rid, 'angle', 'midheaven', formatPosition(mid));
    ev.push(eA, eM);
    rising = { key: 'rising', ...PLANETS.rising, ...asc, evidenceId: eA.id };
    mc = { key: 'mc', name: 'Midheaven', glyph: 'MC', ...mid, evidenceId: eM.id };
    for (let h = 0; h < 12; h++) {
      const lon = norm(ang.ascendant + h * 30);
      const e = makeEvidence(rid, 'house', `house-${h + 1}`, `Equal house ${h + 1} cusp ${formatPosition(place(lon))}`);
      ev.push(e);
      houses.push({ house: h + 1, lon, evidenceId: e.id });
    }
  }
  return { sun, moon, rising, mc, planets, houses, evidence: collect(...ev) };
}

export function chart(p: Profile): Chart {
  const zone = p.place.timeZone;
  const timeKnown = !(p.timeUnknown || !p.time);
  const t = resolveBirthTime(p, zone);
  const jsDate = t.utc;

  // Unknown time: check the Moon across the whole local birth date.
  const possibleSigns: Sign[] = [];
  if (!timeKnown) {
    const start = DateTime.fromISO(p.date, { zone }).startOf('day');
    const end = start.endOf('day');
    const a = Math.floor(longitude('moon', start.toJSDate()) / 30), b = Math.floor(longitude('moon', end.toJSDate()) / 30);
    for (let i = a; ; i = (i + 1) % 12) { possibleSigns.push(SIGNS[i]); if (i === b) break; }
  }
  const moonUncertain = possibleSigns.length > 1;

  const record = sealRecord<BirthChartRecord>({
    kind: 'birth-chart', calculationVersion: CALCULATION_VERSION, engine: ENGINE_NAME, engineVersion: ENGINE_VERSION,
    zodiac: 'tropical', coordinateFrame: 'geocentric apparent ecliptic of date', houseSystem: timeKnown ? 'equal' : 'none',
    nodeType: 'not calculated', placeData: `${citiesMeta.source} ${citiesMeta.generated}`, placeId: p.place.id,
    latitude: p.place.lat, longitude: p.place.lon, timeZone: zone, localDate: p.date, localTime: timeKnown ? p.time : null,
    timeResolution: t.resolution, utc: jsDate.toISOString(), utcOffsetMinutes: t.offsetMinutes, timeKnown, moonSignUncertain: moonUncertain,
  });
  const { moon, ...cast } = castChart(jsDate, p.place, record.id, timeKnown, moonUncertain);
  return { ...cast, moon: { ...moon, uncertain: moonUncertain, possibleSigns }, record };
}

/**
 * Aspects for a chart. Moon aspects are left out when the birth time is unknown,
 * because the Moon moves about 13° in a day and those aspects depend on the exact time.
 */
export function chartAspects(ch: Chart, bodies: ReadonlyArray<BodyPlacement | PlanetPlacement>): Aspect[] {
  const usable = ch.record.timeKnown ? bodies : bodies.filter(b => b.key !== 'moon');
  return findAspects(usable, ch.record.id);
}

const SYNODIC = 29.530588853;

/** Current sky. `at` defaults to now; tests pass a fixed date. */
export function sky(at: Date = new Date()): Sky {
  const record = sealRecord<SkyRecord>({
    kind: 'sky', calculationVersion: CALCULATION_VERSION, engine: ENGINE_NAME, engineVersion: ENGINE_VERSION,
    zodiac: 'tropical', coordinateFrame: 'geocentric apparent ecliptic of date', utc: at.toISOString(),
  });
  const rid = record.id;
  const elong = moonElongation(at);
  const age = elong / 360 * SYNODIC;
  const idx = Math.floor((age/SYNODIC)*8 + 0.5) % 8;
  const illum = (1 - Math.cos(elong * Math.PI / 180)) / 2;
  const planets = planetsAt(at, rid);
  const sunP = place(longitude('sun', at)), moonP = place(longitude('moon', at));
  const eSun = makeEvidence(rid, 'position', 'sun', formatPosition(sunP));
  const eMoon = makeEvidence(rid, 'position', 'moon', formatPosition(moonP));
  const ePhase = makeEvidence(rid, 'phase', 'moon-phase', `${PHASES[idx][0]}, ${Math.round(illum * 100)}% lit, elongation ${elong.toFixed(2)}°`);
  const ev = [eSun, eMoon, ePhase, ...planets.map(pl => makeEvidence(rid, 'position', pl.key, `${formatPosition(pl)}${pl.retro ? ' retrograde' : ''}`))];
  return {
    phaseIdx: idx, phase:PHASES[idx][0], phaseText:PHASES[idx][1], illum, waxing: elong < 180, age,
    moon:{ ...PLANETS.moon, ...moonP, evidenceId: eMoon.id }, sun:{ ...PLANETS.sun, ...sunP, evidenceId: eSun.id },
    planets, retroNotes: planets.filter(p => p.retro).map(p => ({ name:p.name, glyph:p.glyph, text:RETRO[p.key] })),
    phaseEvidenceId: ePhase.id, record, evidence: collect(...ev),
  };
}

/* ---------- Day chart ---------- */

/** The sky over a city at 12:00 local time on a date (YYYY-MM-DD). It needs no birth details. */
export function dayChart(date: string, at: Place): DayChart {
  const t = resolveBirthTime({ date, time: '12:00', timeUnknown: false, disambiguation: 'earlier' }, at.timeZone);
  const record = sealRecord<DayChartRecord>({
    kind: 'day-chart', calculationVersion: CALCULATION_VERSION, engine: ENGINE_NAME, engineVersion: ENGINE_VERSION,
    zodiac: 'tropical', coordinateFrame: 'geocentric apparent ecliptic of date', houseSystem: 'equal', nodeType: 'not calculated',
    placeData: `${citiesMeta.source} ${citiesMeta.generated}`, placeId: at.id, latitude: at.lat, longitude: at.lon,
    timeZone: at.timeZone, localDate: date, localTime: '12:00', utc: t.utc.toISOString(), utcOffsetMinutes: t.offsetMinutes,
  });
  const cast = castChart(t.utc, at, record.id, true, false);
  const rising = cast.rising!, mc = cast.mc!;
  const housed = <T extends BodyPlacement | PlanetPlacement>(b: T) => {
    const house = Math.floor(norm(b.lon - rising.lon) / 30) + 1;
    const e = makeEvidence(record.id, 'house', `${b.key}-house`, `Equal house ${house}`);
    return { placement: { ...b, house, houseEvidenceId: e.id }, evidence: e };
  };
  const bodies = [cast.sun, cast.moon, ...cast.planets].map(housed);
  const elong = moonElongation(t.utc), phaseIdx = Math.floor(elong / 45 + 0.5) % 8, illum = (1 - Math.cos(elong * Math.PI / 180)) / 2;
  const ePhase = makeEvidence(record.id, 'phase', 'moon-phase', `${PHASES[phaseIdx][0]}, ${Math.round(illum * 100)}% lit, elongation ${elong.toFixed(2)}°`);
  return {
    bodies: bodies.map(b => b.placement), rising, mc, houses: cast.houses,
    phaseIdx, phase: PHASES[phaseIdx][0], phaseText: PHASES[phaseIdx][1], illum, waxing: elong < 180, phaseEvidenceId: ePhase.id,
    record, evidence: { ...cast.evidence, ...collect(ePhase, ...bodies.map(b => b.evidence)) },
  };
}

/* ---------- Numerology ---------- */
// Reduction and the cycles live in engine/cycles.ts, shared with the public Personal Year calculator.
export { reduce };
const letterVal = (ch: string): number => ('abcdefghijklmnopqrstuvwxyz'.indexOf(ch) % 9) + 1;
const clean = (s: string | null | undefined): string => (s||'').toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
const sumLetters = (s: string, f: (ch: string) => boolean): number => clean(s).split('').filter(f).reduce((t,ch) => t + letterVal(ch), 0);
const isVowel = (ch: string): boolean => 'aeiou'.includes(ch);

export function lifePathOf(date: string): number {
  const [y,m,d] = date.split('-').map(Number);
  return reduce(reduce(m) + reduce(d) + reduce(y));
}

/** The prototype's numerology, without records. */
export function numbersCore(p: Pick<Profile, 'name' | 'date'>, today: Date = new Date()): NumbersCore {
  const [, m, d] = p.date.split('-').map(Number);
  const py = personalYear(m, d, today.getFullYear());
  const pm = personalMonth(py, today.getMonth() + 1);
  const pd = personalDay(pm, today.getDate());
  return {
    lifePath: lifePathOf(p.date),
    expression: reduce(sumLetters(p.name, () => true)),
    soulUrge: reduce(sumLetters(p.name, isVowel)),
    personality: reduce(sumLetters(p.name, ch => !isVowel(ch))),
    birthday: reduce(d),
    personalYear: py, personalMonth: pm, personalDay: pd,
  };
}

const localISODate = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function numbers(p: Pick<Profile, 'name' | 'date'>, today: Date = new Date()): Numbers {
  const core = numbersCore(p, today);
  const record = sealRecord<NumerologyRecord>({
    kind: 'numerology', calculationVersion: CALCULATION_VERSION, method: 'pythagorean', masterNumbers: [11, 22, 33],
    birthDate: p.date, referenceDate: localISODate(today), nameHash: contentId('name', clean(p.name)),
  });
  const keys = Object.keys(core) as NumberKey[];
  const ev = keys.map(k => makeEvidence(record.id, k.startsWith('personal') ? 'cycle' : 'number', k, String(core[k])));
  const evidenceIds = Object.fromEntries(keys.map((k, i) => [k, ev[i].id])) as Record<NumberKey, string>;
  return { ...core, evidenceIds, record, evidence: collect(...ev) };
}

export const NUM: Record<number, NumberMeaning> = {
  1:{ title:'The Initiator', keywords:'Independence · drive · originality', core:"You're built to start things and to do them your own way. Confidence grows every time you act without waiting for permission.", love:"You need a partner who respects your independence and doesn't compete for the wheel.", work:'Founder, lead, freelancer — roles where you set the direction.', challenge:'Asking for help without feeling it is a weakness.' },
  2:{ title:'The Diplomat', keywords:'Cooperation · sensitivity · partnership', core:"You're the one who makes partnerships work. You notice what others need and quietly bring people together.", love:'Deeply devoted; you thrive with steady reassurance and real teamwork.', work:'Mediator, counselor, partner, editor — roles that make the whole thing run.', challenge:"Saying what you want before you've checked what everyone else wants." },
  3:{ title:'The Communicator', keywords:'Expression · creativity · joy', core:"You're here to express — through words, art, humor, or style. Your energy lifts people.", love:'You need fun, conversation, and a partner who enjoys your spotlight.', work:'Writing, design, performance, marketing — anything creative and social.', challenge:'Finishing projects once the initial excitement fades.' },
  4:{ title:'The Builder', keywords:'Stability · discipline · reliability', core:'You build things that last. Systems, routines, and hard work are how you turn plans into reality.', love:'Loyal and dependable; you show love by creating security.', work:'Engineering, operations, finance, trades — work that rewards structure.', challenge:'Letting plans change without feeling like everything is failing.' },
  5:{ title:'The Explorer', keywords:'Freedom · change · curiosity', core:"You learn by doing and need variety to feel alive. Change doesn't scare you — standing still does.", love:"You need a partner who's up for adventure and doesn't mistake your need for space as distance.", work:'Travel, sales, media, entrepreneurship — anything fast and varied.', challenge:'Committing to the boring middle of a project or relationship.' },
  6:{ title:'The Nurturer', keywords:'Responsibility · care · home', core:'You take care of people and spaces. Others naturally come to you for support and advice.', love:'Devoted and family-oriented; you need appreciation for what you give.', work:"Teaching, healthcare, design, hospitality — work that improves people's lives.", challenge:'Over-giving and then resenting it.' },
  7:{ title:'The Seeker', keywords:'Analysis · introspection · wisdom', core:'You need to understand how things really work. Solitude and study recharge you.', love:'You open up slowly; a partner who respects your inner world earns your trust.', work:'Research, science, tech, writing — work that rewards depth.', challenge:'Trusting people before you have all the data.' },
  8:{ title:'The Executive', keywords:'Ambition · authority · results', core:"You're wired for achievement and material success. You understand money, leverage, and authority.", love:'You want a strong partner who respects your drive — and you need reminding to make time.', work:'Business, finance, law, leadership — roles with scale and stakes.', challenge:'Balancing ambition with rest and relationships.' },
  9:{ title:'The Humanitarian', keywords:'Compassion · completion · idealism', core:"You see the bigger picture and care about leaving things better. You've often lived several lives in one.", love:'Generous and romantic; you need a partner who shares your values.', work:'Nonprofit, arts, healing, teaching, global work — anything with purpose.', challenge:"Letting go of what's finished without lingering." },
  11:{ title:'The Intuitive · Master', keywords:'Insight · inspiration · sensitivity', core:'A master number: heightened intuition and the ability to inspire. You often know things before you can explain them.', love:'Highly sensitive; you need emotional depth and gentleness.', work:'Counseling, art, teaching, visionary work.', challenge:'Managing nervous energy and self-doubt.' },
  22:{ title:'The Master Builder', keywords:'Vision · execution · legacy', core:'A master number: big vision with the practical ability to make it real. You can build things that outlast you.', love:"You need a partner who supports the scale of what you're building.", work:'Large projects, institutions, architecture, systems.', challenge:'Pressure — the gap between your potential and today can feel heavy.' },
  33:{ title:'The Master Teacher', keywords:'Compassion · service · guidance', core:'A master number: rare and service-oriented. You lift others through care, teaching, and example.', love:'Unconditional and devoted; you need to receive care too.', work:'Teaching, healing, mentorship, community leadership.', challenge:"Carrying everyone else's weight." },
};
export const NUM_TYPES: NumberType[] = [
  { key:'lifePath', label:'Life Path', frame:'Your core direction — the lessons and strengths you keep returning to. Calculated from your full birth date.' },
  { key:'expression', label:'Expression', frame:'Your natural talents and how you come across. Calculated from every letter of your full birth name.' },
  { key:'soulUrge', label:'Soul Urge', frame:'What you want most, privately. Calculated from the vowels in your name.' },
  { key:'personality', label:'Personality', frame:'The first impression you give. Calculated from the consonants in your name.' },
  { key:'birthday', label:'Birthday', frame:'A specific gift that comes easily to you. Calculated from the day you were born.' },
];
export { PERSONAL_YEAR };
export const PERSONAL_DAY: Record<number, string> = {
  1:'Start something. Send the email, make the call, take the first step.',
  2:'Listen more than you talk. Small kindnesses go far.',
  3:'Socialize, create, share. Good day for a creative task.',
  4:'Get organized. Admin, budgets, and chores feel satisfying.',
  5:'Expect the unexpected. Change your routine a little.',
  6:'Focus on home and the people you care about.',
  7:'Slow down. Read, reflect, take a walk alone.',
  8:'Handle money and business. Make the confident ask.',
  9:'Wrap things up. Clear clutter and let go of one thing.',
};

/* ---------- Seeded text ---------- */
export function rng(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i=0;i<seed.length;i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const pick = <T,>(r: () => number, arr: readonly T[]): T => arr[Math.floor(r() * arr.length)];
/**
 * A line from a pool for one sign: the pool is turned by a random step for the period, then each sign takes
 * its own slot, so signs never share a line in the same period while the pool holds at least as many lines as slots.
 */
const rotated = <T,>(seed: string, pool: readonly T[], slot: number): T => pool[(Math.floor(rng(seed)() * pool.length) + slot) % pool.length];

const OPEN: Record<Element, string[]> = {
  Fire:['Your energy is high — channel it into one clear goal.','Confidence carries you; just watch the urge to rush.',"A bold move pays off if you've done the homework.","You're at your best when you take the lead."],
  Earth:['Steady progress beats dramatic gestures right now.','Practical choices set you up for real gains.','Your patience is an advantage while others rush.',"Focus on what's tangible: money, health, routine."],
  Air:['Conversations open doors — reach out.','Your ideas are sharp; write them down before they drift.','Networking and learning are favored.','A fresh perspective solves an old problem.'],
  Water:['Trust your read on people; your instincts are accurate.','Emotional honesty strengthens your closest bonds.',"Make space for rest — you're absorbing a lot.",'Creative work flows when you stop overthinking.'],
};
const LOVE = [
  "If something's been left unsaid, say it plainly — clarity beats guessing.",
  "Plan something simple with someone you care about. Presence matters more than the plan.",
  "Single? You're more noticeable than you think. Go where people are.",
  "Don't read too much into a slow reply. Ask directly if it matters.",
  "An old connection may resurface. Decide what you actually want before responding.",
  "Small gestures land well — a message, a coffee, remembering a detail.",
  "Tension at home eases if you lead with curiosity instead of being right.",
  "Give someone the benefit of the doubt; most friction is miscommunication.",
  "Make time for your own needs before showing up for everyone else's.",
  "Honesty about expectations saves weeks of confusion.",
  "Notice how you feel after time with someone; it says more than any analysis.",
  "Affection grows through attention. Ask a question and really listen to the answer.",
  "Ask a friend how they are really doing, then leave room for a longer answer than usual.",
  "Ask the people close to you what makes them feel appreciated, and note the answers.",
  "Ask for the kind of support you need instead of hoping someone guesses it.",
  "Ask a family member about a memory you have never heard them tell.",
  "Ask yourself whether a plan feels exciting or just expected before saying yes.",
  "Ask for a small favor today. Letting others help can bring you closer.",
  "Ask someone you admire out for coffee and see where the conversation goes.",
  "Try cooking or building something together. Working side by side invites easy talk.",
  "Try saying thank you for something specific that usually goes unmentioned.",
  "Try a new activity with someone close to you. Shared novelty can refresh a bond.",
  "Try replacing one complaint with a request. It often lands more gently.",
  "Try writing down three qualities you value in the people close to you, then notice who shows them.",
  "Try a slower pace in a new connection. Getting to know someone takes time.",
  "Try listening without planning your reply. People feel the difference.",
  "Notice who checks in on you without being asked. Those people deserve your thanks.",
  "Notice where you hold back affection out of habit, and consider loosening that grip a little.",
  "Notice the moments you laugh easily with someone. That ease is worth protecting.",
  "Notice whether you give more than you receive in a friendship, and adjust gently if needed.",
  "Notice which conversations leave you feeling lighter, and seek more of them.",
  "Notice how you speak about the people you love when they are not in the room.",
  "Notice your own patterns in disagreements. Awareness gives you room to choose differently.",
  "Consider reaching out to a relative you have drifted from with a short, friendly note.",
  "Consider what kindness looks like when you direct it toward yourself today.",
  "Consider whether a recurring argument is really about something else underneath.",
  "Consider planning a low-key evening where nobody has to perform or impress.",
  "Consider sharing a small hope with someone you trust. Being known builds closeness.",
  "Consider letting a minor disagreement go. Not every point needs to be won.",
  "Consider what a good week together would look like, then suggest one piece of it.",
  "Let someone surprise you. Loosen the script you carry for how things should go.",
  "Let a compliment land without deflecting it. A simple thank you is enough.",
  "Let yourself enjoy a good moment with someone without analyzing what it means.",
  "Let the people close to you see a little more of what you are working on.",
  "Let an apology be simple and sincere, without a long explanation attached.",
  "Let small acts of care count. They often say more than grand plans.",
  "Let a friend know they came to mind today. A two-line message is plenty.",
  "Share a meal with someone and keep the focus on each other rather than screens.",
  "Share something you are proud of. The right people will be glad to celebrate with you.",
  "Share a favorite song, book, or place with someone and see what it opens up.",
  "Share the load at home before resentment has a chance to build.",
  "Share your plans for the week with a partner or housemate so nobody feels left out.",
  "Share a quiet worry with someone who has earned your trust.",
  "Make a standing date with someone important, even if it is just a weekly call.",
  "Make room for silence in a conversation. Some thoughts need a pause to surface.",
  "Make your boundaries clear and kind. People can't respect what they don't know.",
  "Make a habit of greeting the people you live with warmly, even on busy days.",
  "Make plans that suit your actual mood, not the mood you think you should have.",
  "Make one small repair today with someone you have been short with.",
  "Offer help with something practical. Carrying a load together builds trust.",
  "Offer your full attention for ten minutes. It can matter more than an hour of half-listening.",
  "Offer a sincere compliment about someone's character, like their patience or humor.",
  "Offer a second chance where it feels safe and fair, and keep your expectations clear.",
  "Offer to host something simple. Bringing people together can be its own gift.",
  "Offer patience to someone who is learning how to show up for you.",
  "Remember that closeness is built in ordinary moments as much as special occasions.",
  "Remember a detail someone shared last week and ask how it turned out.",
  "Remember that you can enjoy someone's company without defining the connection yet.",
  "Remember to thank the friend who always organizes things. That role is often invisible.",
  "Remember that your worth isn't measured by anyone's response time.",
  "Remember a birthday or milestone coming up, and plan a small acknowledgment.",
  "Spend some time with people who knew you long ago. They can remind you who you are.",
  "Spend an evening on something that restores you, and come back to others refreshed.",
  "Spend a few minutes reflecting on what you want from your closest relationships this season.",
  "Spend time outdoors with someone. A walk can make hard conversations easier.",
  "Spend less effort impressing people and more effort connecting with them.",
  "Reach out first. Someone may be waiting for a sign that you still care.",
  "Reach for curiosity when a loved one surprises you with a new opinion.",
  "Reach out to a friend going through a change and simply ask what would help.",
  "Reach across a small distance today, whether a text, a call, or a knock on the door.",
  "Write a short note to someone who shaped you and tell them what it meant.",
  "Write down what you appreciate about a relationship before discussing what you'd change.",
  "Write a list of the qualities you bring to your relationships. You offer more than you realize.",
  "Write a message, then reread it for tone before sending something important.",
  "Plan a simple ritual with someone close, such as a Sunday walk or a monthly dinner.",
  "Plan something to look forward to together. Anticipation can be half the fun.",
  "Plan a gathering that includes someone new to your circle.",
  "Plan an evening for yourself with the same care you would give a date.",
  "Show interest in what excites the people around you, even if it isn't your thing.",
  "Show up on time for someone today. Reliability is a quiet form of affection.",
  "Show appreciation through action, like handling a chore before being asked.",
  "Show yourself the patience you so easily give to others.",
  "Give a friendship the same attention you would give a new romance.",
  "Give yourself credit for the ways you have grown in how you love others.",
  "Give a conversation a little more time before deciding how you feel about it.",
  "Give someone space if they ask for it, and trust that closeness can return.",
  "Keep promises small and doable. Follow-through builds more trust than big words.",
  "Keep an open mind about someone who doesn't fit your usual type.",
  "Keep a light touch with teasing today. Warmth travels better than wit.",
  "Keep a lighthearted plan on the calendar to balance a heavy week.",
  "Be the one who remembers to celebrate small wins with the people you love.",
  "Be clear about your availability. Honest limits keep connections healthy.",
  "Be gentle with first impressions. People often relax into themselves over time.",
  "Be open about what you are looking for when meeting someone new.",
  "Choose one relationship to invest in this week, and give it real attention.",
  "Choose your timing for a serious talk. A calm moment helps both sides listen.",
  "Choose kindness in how you disagree, even when you hold firm on the point.",
  "Choose company that lets you be fully yourself, without editing.",
  "Start a conversation with a question you genuinely want answered.",
  "Start the day with a warm word to someone you live with or text often.",
  "Start small if you want to rebuild trust. Consistency matters more than speed.",
  "Start a new tradition with friends or family, however simple it may be.",
  "When a loved one is stressed, ask whether they want advice or just a listening ear.",
  "When you feel unsure about someone's intentions, a calm direct question can clear the air.",
  "When plans fall through, see if there is a simpler way to still connect.",
  "When conversation stalls, a shared memory can bring the warmth back.",
  "When you feel misunderstood, try describing your experience instead of defending it.",
  "If you are dating, let curiosity lead more than a checklist does.",
  "If you share a home, a quick check-in about the week can prevent small frictions.",
  "If a friendship feels one-sided, an honest conversation may restore balance.",
  "If you feel drawn to someone, a simple and kind invitation is often enough.",
  "If you need time alone, say so warmly so others don't take it personally.",
  "If an old hurt resurfaces, give yourself permission to name it before deciding what to do.",
  "A shared laugh can repair more than a long debate. Look for the humor together.",
  "A thoughtful question about someone's day can open a deeper conversation.",
  "A slower week socially can be a chance to reconnect with your own preferences.",
  "A handwritten note may mean more than you expect to someone who rarely gets one.",
  "A small change in routine together, like a new walking route, can spark fresh conversation.",
  "A good friend may need encouragement today. Your words could make a difference.",
  "Your needs are valid even when they are inconvenient. State them with care.",
  "Your sense of humor is part of your charm. Let it show more freely.",
  "Your closest connections thrive on honesty, even when the truth feels awkward to say.",
  "Your attention is a gift. Spend it on the people who meet you halfway.",
  "Your standards are a form of self-respect. Hold them kindly and firmly.",
  "Your warmth can set the tone for a whole gathering today.",
  "Someone close may be hinting at a need. Gently ask what's on their mind.",
  "Someone new could become a friend if you follow up on a brief conversation.",
  "Someone in your family may appreciate an unhurried visit or call.",
  "Someone you value may be waiting to hear that you value them. Tell them.",
  "Someone's quiet mood may not be about you. Offer kindness without assuming.",
  "This is a good moment to revisit an agreement that no longer fits everyone involved.",
  "This could be a week for saying yes to an invitation you'd normally decline.",
  "This may be a good time to appreciate how far a relationship has come.",
  "This is a fine day to tidy a shared space together and talk while you work.",
  "This period invites gentle honesty over keeping the peace at any cost.",
  "Today, look for one chance to be generous with your time.",
  "Today invites a simple act of care toward someone who usually cares for you.",
  "Today could be a good day to forgive a small slight and move on lightly.",
  "Today, practice saying exactly what you mean, kindly and without hedging.",
  "Today might suit a long phone call with someone far away.",
  "Today is a chance to treat yourself as a good friend would.",
  "Small rituals, like a morning text or a shared coffee, keep a bond steady.",
  "Small disagreements can be useful. They show you what each person cares about.",
  "Small talk can grow into something meaningful if you follow the thread.",
  "Small kindnesses at home may ease a busy stretch for everyone.",
  "Healthy connection includes space. Enjoy time apart as much as time together.",
  "Healthy boundaries can feel awkward at first. Keep them anyway, with kindness.",
  "Healthy relationships have room for change. Talk about how you both are growing.",
  "Healthy flirting is playful and respectful. Read the room and enjoy the moment.",
  "Listen for what someone isn't saying. The pause can tell you more than the words.",
  "Listen to a loved one's story all the way through before offering your view.",
  "Listen to your instincts about who feels safe and easy to be around.",
  "Listen to an older relative's advice with fresh ears. Some of it may surprise you.",
  "Listen to how you talk to yourself after a social event, and soften it if needed.",
  "Celebrate an anniversary of any kind, even the day you met a close friend.",
  "Celebrate someone else's good news fully, without comparing it to your own.",
  "Celebrate the steady people in your life. Reliability deserves recognition.",
  "Celebrate a recent effort you made in a relationship, whatever the outcome.",
  "Check in with yourself before a social event about how much you want to give.",
  "Check whether your expectations were ever spoken aloud before feeling let down.",
  "Check on a friend who has been quiet lately. A short hello can mean a lot.",
  "Check that your schedule leaves space for the people who matter most.",
  "Put a little extra care into how you say goodbye and hello today.",
  "Put yourself in a room with new people, whether a class, a club, or an event.",
  "Put a pause between feeling hurt and replying. A calmer response often helps.",
  "Put the phone down for one conversation and notice how much more you catch.",
  "Invite a friend along to something you'd normally do alone.",
  "Invite a deeper conversation by sharing something real about yourself first.",
  "Invite feedback from someone close about how you can support them better.",
  "Invite more play into a long-standing relationship. Silliness keeps things fresh.",
  "Trust the connections that feel calm and steady, even if they lack drama.",
  "Trust yourself to know when to step closer and when to step back.",
  "Trust grows when words and actions match. Look for that match in others and yourself.",
  "Trust that you can handle an honest answer, and ask the question you've been avoiding.",
  "Speak well of the people you love to others. Loyalty has a way of being noticed.",
  "Speak up early about small annoyances before they grow larger.",
  "Speak to yourself with the warmth you'd offer someone you adore.",
  "Speak about the future with someone close in terms of shared hopes and gentle requests.",
  "Look for the effort behind a clumsy gesture. The intention may be generous.",
  "Look back at how a close friendship began. Retelling the story can renew it.",
  "Look for common ground first when a family conversation turns tense.",
  "Look at what you admire in your parents, siblings, or chosen family, and say it.",
  "Set aside an hour this week for someone who makes you feel at home.",
  "Set a gentle limit on how much you take on for others, and protect your rest.",
  "Set the tone for an easy evening by arriving relaxed and unhurried.",
  "Allow a relationship to be what it is right now, without forcing the next step.",
  "Allow yourself to miss someone without acting on it right away.",
  "Allow others to show care in their own way, even if it differs from yours.",
  "Focus on one meaningful conversation this week and give it your full presence.",
  "Focus on what is going well between you and someone close, and name it aloud.",
  "Focus on your own warmth and openness, and let others respond in their own time.",
  "Pay attention to the small ways people say they care. They are easy to miss.",
  "Pay a compliment to someone who works hard behind the scenes in your life.",
  "Pay forward a kindness someone recently showed you.",
  "Respect your own pace in getting close to someone. There is no deadline.",
  "Respect differences in how people recharge. Some need company, some need quiet.",
  "Respect the history in a long friendship by making time for it.",
  "Accept an invitation that stretches your usual circle a little.",
  "Accept that some connections change shape over time, and appreciate what they gave.",
  "Accept help graciously today. It lets others feel close to you.",
  "Balance time with your closest person and time with your wider circle this week.",
  "Balance honesty with timing. The right moment helps the message land.",
  "Balance giving and receiving. Let someone take care of you for a change.",
  "Kindness toward a former partner or friend can stay private. Wish them well and move on.",
  "Kindness at home often starts with assuming the best about a tired comment.",
  "Gratitude spoken aloud tends to multiply. Thank someone for something ordinary.",
  "Gratitude for the people who stayed through hard times is worth expressing today.",
  "Shared goals bring people together. Talk about one thing you'd like to build with someone.",
  "Shared meals are a simple way to rebuild closeness after a busy stretch.",
  "Each relationship needs different things. Ask what this one needs right now.",
  "Each person you meet carries a story. Ask one more question than usual.",
  "Friendships deserve maintenance too. Schedule the catch-up you keep postponing.",
  "Friendships can deepen through shared projects as much as through long talks.",
  "Friendships formed later in life can be just as meaningful. Stay open to them.",
  "Family dynamics can soften when you share a task side by side.",
  "Family conversations go better when you bring curiosity to old disagreements.",
  "Family of any shape can offer belonging. Lean toward the people who feel like home.",
  "Dating feels lighter when each meeting is a chance to learn about someone and yourself.",
  "Dating goes better with an honest introduction. Let people see who you are early on.",
  "Dating at your own pace is a form of self-respect. Move only as fast as feels right.",
  "Partners grow closer when they talk about dreams alongside the daily logistics.",
  "Partners and close friends alike appreciate being asked what would make their week easier.",
  "Quality time needs no budget. A walk and an honest talk can be enough.",
  "Quality matters more than quantity in your social calendar right now.",
  "Clear communication is generous. Say what you can offer and what you can't.",
  "Clear the air with a brief, honest message if something has felt off between you.",
  "Patience with a slow-building connection can reveal something lasting.",
  "Patience with yourself matters when you are learning to open up.",
  "Gentle humor can ease a tense moment at home. Use it with care.",
  "Gentle persistence in staying in touch shows someone they matter to you.",
];
const WORK = [
  "Pick the one task that moves the needle and do it first.",
  "A conversation with a manager or client goes better if you bring numbers.",
  "Update your résumé or portfolio — someone may be looking.",
  "Delegate the work that drains you; your time is better spent elsewhere.",
  "Double-check details before you hit send.",
  "An idea you've been sitting on is ready. Pitch it.",
  "Say no to one meeting and protect a block of focus time.",
  "Ask a colleague for a second opinion — collaboration beats solo effort.",
  "Review your budget or invoices; small leaks add up.",
  "Finish something you started. Momentum comes from completion.",
  "Write down what you finished this week; it makes the next step easier to see.",
  "A small improvement to a routine task will save you time for months.",
  "Block a short window on your calendar for the task you keep postponing.",
  "Block notifications for an hour and see how much quieter your focus feels.",
  "Block a few minutes at day's end to note where your time actually went.",
  "Choose one money habit to watch this week, such as how often you buy lunch out.",
  "Choose the hardest task while your attention is fresh, and save easy ones for later.",
  "Choose a single skill you would like to grow and find one small way to practice it.",
  "Choose a clear stopping time today so work does not quietly spill into your evening.",
  "Clear your desk or workspace before you begin; a tidy surface can steady your thinking.",
  "Clear out one old email folder or file pile that keeps catching your eye.",
  "Clear up a small misunderstanding early, before it grows into a bigger one.",
  "Name the one outcome that would make today feel productive, then aim for it.",
  "Name what is blocking you on a stuck project; seeing it clearly is half the work.",
  "Name your spending categories in plain words so your budget feels easier to read.",
  "List the recurring bills you pay each month and note when each one is due.",
  "List three things you learned recently at work, school or home; they all count.",
  "List the questions you need answered before a project can move forward.",
  "Check in with someone whose work depends on yours and ask what would help them.",
  "Check your subscriptions and notice any you no longer use or enjoy.",
  "Check that your goals for the week still match what actually matters to you.",
  "Check your calendar for the coming days and spot any crowded stretches early.",
  "Set a simple savings target, even a modest one, and watch it build at your own pace.",
  "Set a timer for focused work, then take a real break when it rings.",
  "Set aside a quiet moment to think about where you want your work to lead.",
  "Spend ten minutes sorting receipts or statements; clarity brings calm.",
  "Spend part of today on work that interests you, not only work that is urgent.",
  "Spend a little time with someone whose career path you admire and ask questions.",
  "Look back at last month's spending with curiosity rather than judgment.",
  "Look for one process you repeat often and ask whether it still serves you.",
  "Look at your to-do list and cross off anything that no longer needs doing.",
  "Notice which tasks leave you satisfied and which leave you drained.",
  "Notice when you tend to make impulse purchases, and plan a pause for those moments.",
  "Notice the hour of day when your focus is sharpest and guard it for deep work.",
  "Notice how you talk about money; a kinder inner voice can make planning easier.",
  "Try writing your plan for tomorrow before you finish today.",
  "Try a no-spend day and see what you learn about your everyday habits.",
  "Try explaining a tricky idea in plain words; it often shows what you still need to learn.",
  "Try grouping similar errands or calls together to save time and attention.",
  "Keep a running list of small wins; it helps when you review your progress later.",
  "Keep your messages short and specific today; clarity saves everyone time.",
  "Keep promises to yourself as seriously as promises to others, starting with a small one.",
  "Keep one evening free from work talk so your mind has room to rest.",
  "Give a colleague, classmate or helper specific credit for something they did well.",
  "Give yourself a realistic deadline instead of an ideal one.",
  "Give a lingering decision a firm date so it stops taking up space in your head.",
  "Make a short list of the people you could ask for advice about your next step.",
  "Make room in your budget for something you genuinely enjoy; plans last longer that way.",
  "Make your next meeting or call easier by writing down your main point first.",
  "Make one small adjustment to your workspace that helps you concentrate.",
  "Plan your week around two or three priorities rather than a long, scattered list.",
  "Plan meals or errands ahead to ease both your schedule and your spending.",
  "Plan a check-in date to review how your money goals are going.",
  "Track how long routine tasks take you; the answer may change how you schedule them.",
  "Track one expense category closely this month and see what patterns appear.",
  "Track your applications, pitches or inquiries in one place so nothing slips.",
  "Save a copy of important documents in one easy-to-find place.",
  "Save the hardest conversation for a time when you feel rested and prepared.",
  "Save a small amount on a regular schedule, so the habit runs quietly in the background.",
  "Ask for clarification on a vague request instead of guessing what is wanted.",
  "Ask yourself what a good enough result looks like before polishing further.",
  "Ask someone with more experience how they plan their week.",
  "Ask for the resources you need to do a task well; it is a reasonable request.",
  "Write a short note to your future self about what you want your work to mean.",
  "Write out the steps of a task you dread; smaller pieces feel more manageable.",
  "Write down a money question you have been avoiding and find a trusted person to ask.",
  "Read an email twice before replying when the topic feels sensitive.",
  "Read something in your field or area of interest for fifteen minutes today.",
  "Read through the fine print of a bill or agreement before you file it away.",
  "Learn one new shortcut or tool feature that could make a daily task smoother.",
  "Learn from a recent mistake by noting what you would do differently next time.",
  "Learn how your household money flows each month; understanding comes before change.",
  "Sort your tasks into must do, could do and can wait, then start at the top.",
  "Sort through unopened mail or messages; facing them often feels lighter than expected.",
  "Map out the next three steps toward a goal and take the first one today.",
  "Map where your money goes after payday to see your habits more clearly.",
  "Batch your replies into two set times instead of answering every ping.",
  "Batch small chores or admin tasks into a single session and enjoy the clear afternoon.",
  "Close extra browser tabs and windows; fewer distractions make room for focus.",
  "Close the loop on a request you received; a quick update builds trust.",
  "Start with the smallest version of a big task; progress tends to follow.",
  "Start a simple folder for ideas you want to explore someday.",
  "Start your day with a quick review of your priorities before opening messages.",
  "Return to a project you set aside and decide whether to finish, change or let it go.",
  "Return a call or message you have been meaning to answer.",
  "Reply to the message that has been waiting longest; it may be simpler than you think.",
  "Before you buy something nonessential, wait a day and see if you still want it.",
  "Before a big meeting, jot down what you hope to learn as well as what to share.",
  "Before saying yes to a new commitment, check what you would need to set aside.",
  "Before you start, decide what finished will look like for this task.",
  "When a task feels overwhelming, describe the very next action in one sentence.",
  "When plans change, pause to adjust your list rather than pushing through the old one.",
  "When money feels tight, a calm review of the numbers can bring perspective.",
  "When feedback stings, give it a day before deciding what to take from it.",
  "If you are between roles, a steady daily routine can support your search and your mood.",
  "If you are studying, review your notes briefly today instead of waiting for the exam.",
  "If you care for others, count that work too; it takes real skill and time.",
  "If a goal feels too large, shrink it until today's step feels easy to begin.",
  "If you run your own business, set aside time to review what customers keep asking.",
  "If you freelance, check that your recent work is logged and ready to invoice.",
  "A quick tidy of your digital files could make tomorrow's work run smoother.",
  "A short walk between tasks may help you return with sharper attention.",
  "A shared calendar or list can ease the planning for everyone in your household.",
  "A clear agenda can turn a long meeting into a short and useful one.",
  "A clear filing system for bills can make the end of the month much calmer.",
  "A friendly follow-up note can revive a conversation that went quiet.",
  "Your attention is a resource; decide in advance where you want it to go.",
  "Your best ideas may show up away from your desk, so keep a way to note them.",
  "Your budget can be a flexible guide that you adjust as life shifts.",
  "Your experience counts even when it was unpaid; note the skills it gave you.",
  "Your workload may need an honest conversation; describe it calmly and with examples.",
  "One focused hour may accomplish more than a scattered afternoon.",
  "One clear question to the right person can save hours of searching.",
  "One overdue chore, finished today, can lift a surprising amount of weight.",
  "Today suits a quiet review of your goals and whether they still fit.",
  "Today is a good day to tidy loose ends before starting anything new.",
  "Today, focus on doing one thing well instead of many things halfway.",
  "This week, try ending each day by choosing tomorrow's first task.",
  "This is a good moment to compare your plans against what your time allows.",
  "This could be a useful time to reconnect with a former colleague or classmate.",
  "Rather than multitasking, give each task a short stretch of full attention.",
  "Rather than tracking every cent, start by noticing your three biggest expenses.",
  "Take stock of the tools and supplies you already own before buying more.",
  "Take a few notes after every meeting or class while details are still fresh.",
  "Take a moment to thank someone who made your work easier recently.",
  "Take a real lunch break; stepping away often improves the afternoon.",
  "Turn a recurring frustration into a suggestion you could share with your team.",
  "Turn off nonessential alerts while you work on something that needs care.",
  "Turn your big goal into a weekly habit you can actually keep.",
  "Put important dates such as renewals and deadlines on your calendar now.",
  "Put your phone in another room for one work session and notice the difference.",
  "Put a name and a date on each open task so it is clear who does what.",
  "Draft the email you have been putting off; you can refine it later.",
  "Draft a simple monthly spending plan and revisit it after a few weeks.",
  "Draft a short summary of your strengths for the next time someone asks.",
  "Schedule a regular money date with yourself to review accounts and plans.",
  "Schedule your most demanding work for the hours when you feel most alert.",
  "Schedule time to learn, even twenty minutes, and treat it like any appointment.",
  "Revisit a goal you set months ago and update it to reflect who you are now.",
  "Revisit old notes or feedback; they may hold useful ideas for today.",
  "Compare what you planned to spend with what you actually spent, and adjust gently.",
  "Compare two ways of doing a regular task and keep the one that feels easier.",
  "Share your progress on a project, even if it is unfinished; updates prevent surprises.",
  "Share a useful tip or resource with someone who might benefit.",
  "Share the load on a household or team task that has fallen to one person.",
  "Rest is part of good work; plan a pause before you feel worn out.",
  "Gather the documents you need for an upcoming task so you are not hunting later.",
  "Gather feedback from one person you trust before finalizing a decision.",
  "Tidy your to-do list by merging duplicates and removing outdated items.",
  "Consider whether a task truly needs you or could be shared with someone else.",
  "Consider what kind of work makes you lose track of time; it may point to your direction.",
  "Consider a short spending pause for a category that has crept upward.",
  "Consider asking for a brief check-in to clarify expectations on a shared project.",
  "Let one less important task wait so you can do a key task properly.",
  "Let a draft be imperfect for now; finishing a first version is real progress.",
  "Mark the end of a project with a short note on what went well.",
  "Pause before agreeing to a deadline and check whether it is realistic.",
  "Pause before a purchase and ask whether it fits your current plan.",
  "Count the hours you spent in meetings this week and see if any could be shorter.",
  "Break a large report or assignment into sections and give each its own time slot.",
  "Treat your inbox as a to-do list only for items that truly need action.",
  "Treat a setback as information, then choose one practical next step.",
  "Swap one regular expense for a simpler option and see if you miss it.",
  "Swap a long message thread for a quick call when details keep getting lost.",
  "Protect the first hour of your day for something that matters to you.",
  "Offer to help with a task you are good at; it builds goodwill and confidence.",
  "Prepare for tomorrow by laying out what you need tonight.",
  "Prepare two or three questions before an interview, review or class discussion.",
  "Practice saying your main point in one sentence before a tough conversation.",
  "Practice a skill you want to build for a few minutes each day this week.",
  "Celebrate a finished task with a small pause before jumping to the next.",
  "Review your progress on a long project and adjust the timeline if needed.",
  "Review the recurring costs in your household and note which ones feel worthwhile.",
  "Update your contact list or professional profile so it reflects your current skills.",
  "Update your notes on a shared project so others can pick up where you left off.",
  "Simplify one routine so it takes fewer steps and less thought.",
  "Simplify your budget categories if tracking them feels like a chore.",
  "Focus on the next decision in front of you rather than every possible future one.",
  "Focus on progress you can measure, such as pages read or calls returned.",
  "Organize your files by project or date so finding them takes seconds.",
  "Explore a course, book or talk that could stretch your skills a little.",
  "Explore what a role or field involves by reading about a typical day in it.",
  "Find out what support or training is available to you before paying for it yourself.",
  "Find a quiet corner, a library table or a café seat that helps you work steadily.",
  "Find one recurring task you could turn into a reusable template or checklist.",
  "Note any money you are owed and follow up politely where it makes sense.",
  "Note your peak and slow hours this week; patterns help you plan better.",
  "Decide on one priority for the week and let it guide smaller choices.",
  "Decide in advance how much you are comfortable spending on a planned outing.",
  "Decide what you will not take on this month so you have room for what matters.",
  "Reach out to someone in a field you are curious about and ask how they got started.",
  "Fix one small annoyance in your workflow, like a slow login or a messy folder.",
  "Group similar purchases into one trip to save time and reduce impulse buys.",
  "Respond to criticism with a question first; it often clarifies what was meant.",
  "Estimate how long a task will take, then compare it with the real time afterward.",
  "Agree on next steps at the end of a conversation so everyone leaves clear.",
  "Clarify who owns each piece of a group task to avoid duplicated effort.",
  "Clarify your own goals before you compare yourself with anyone else.",
  "Bring a notebook to your next meeting or lecture and write questions as they arise.",
  "Bring curiosity to a dull task; there may be a smarter way to do it.",
  "Build a short buffer into your schedule for the things that always run long.",
  "Build a habit of reviewing your accounts at the same time each week.",
  "Collect examples of work you are proud of; they help in future conversations.",
  "Hold off on big purchases until you have reviewed your monthly plan.",
  "Hold a short planning session with your household about shared expenses.",
  "Prioritize the tasks with real deadlines, then fill the gaps with flexible ones.",
  "Reflect on which responsibilities feel meaningful and which feel like habit.",
  "Reflect on a recent success and what made it work; you may be able to repeat it.",
  "Speak up in a meeting or class with one thoughtful point.",
  "Show your work in progress to someone you trust and invite honest feedback.",
  "Allow extra time for travel or setup so you arrive calm and ready.",
  "Avoid checking messages first thing; begin with a task you chose yourself.",
  "Lighten your schedule where you can and leave space for unexpected requests.",
  "Shift a routine task to a time of day when it feels less like a burden.",
  "Fill in a simple weekly plan on whichever day starts your week.",
  "Observe how others in your field present their work and borrow what fits you.",
  "Picture where you want your skills to be in a year, then pick one step toward it.",
  "Settle one pending decision today; open loops can quietly drain focus.",
  "Store important receipts and warranties together so they are easy to find.",
  "Stay curious about feedback, even when it is not what you hoped to hear.",
  "Join a group, class or online community that shares your professional interests.",
  "Edit your to-do list down to what is realistic for the hours you have.",
  "Restart a stalled habit, like weekly budgeting, with a smaller first step.",
  "Credit yourself for unseen work, such as planning, caring and problem solving.",
  "Small, steady savings habits tend to feel easier than occasional big efforts.",
  "Small talk with a coworker or neighbor can spark unexpected ideas.",
  "Quiet focus may come easier today if you tell others when you are unavailable.",
  "Honest notes about where your time goes can guide better choices next week.",
  "Every task on your list deserves a reason; drop the ones that have lost theirs.",
  "Instead of a long to-do list, write a short done list at the end of the day.",
];
const WELL = [
  "Get outside for twenty minutes; it resets your mood.",
  "Sleep is your highest-return investment right now.",
  "Move your body in a way you actually enjoy.",
  "Cut back on screens tonight — your mind needs quiet.",
  "Drink more water and eat something real at lunch.",
  "Book the appointment you've been putting off.",
  "Journal for five minutes: what's actually bothering you?",
  "Say no to one obligation. Rest isn't optional.",
  "Stretch between tasks; tension builds quietly.",
  "Call a friend who makes you laugh.",
  "Eat a slow meal without your phone and notice the difference.",
  "For one minute, breathe out for longer than you breathe in; it calms the body quickly.",
  "A slow walk around the block can give your thoughts somewhere gentle to land.",
  "A tidy corner of one room may feel like a small exhale at the end of the day.",
  "A favorite song played on purpose can shift the tone of a long afternoon.",
  "A short pause by a window lets your eyes rest on something far away.",
  "A handwritten note to a friend could brighten two days at once.",
  "A warm shower before bed can mark the line between work and rest.",
  "A cozy blanket and an unhurried hour may be exactly enough tonight.",
  "A single houseplant watered with care can be a small daily ritual.",
  "Let your evening wind down with dimmer lights and a softer pace.",
  "Let one task stay unfinished today and notice that the world keeps turning.",
  "Let a hobby you set aside last year back into a free half hour.",
  "Let yourself linger over a cup of something warm without multitasking.",
  "Let the first ten minutes of your morning belong to you alone.",
  "Let a quiet weekend morning unfold without a plan.",
  "Let a friend know you were thinking of them; small contact counts.",
  "Let music fill the kitchen while you tidy up after dinner.",
  "Try leaving your phone in another room for the first hour of the evening.",
  "Try a five-minute tidy of your desk before you close the laptop.",
  "Try naming three things you can hear right now, then let them fade.",
  "Try sketching something on your desk, with no goal of making it good.",
  "Try a new route on a familiar walk and see what catches your eye.",
  "Try setting a gentle alarm that reminds you to start winding down.",
  "Try a slow stretch in whatever way feels comfortable for your body today.",
  "Try writing down tomorrow's top task so your mind can let it go tonight.",
  "Consider a screen-free lunch break, even a short one.",
  "Consider sitting outside with your morning drink if the weather allows.",
  "Consider which friend leaves you feeling lighter, and reach out to them.",
  "Consider a quiet hobby that keeps your hands busy and your mind at ease.",
  "Consider a boundary that would protect your free time this week.",
  "Consider one corner of your home that could feel calmer with ten minutes of care.",
  "Consider putting on a playlist that matches the mood you want, not the one you have.",
  "Consider what helps you feel rested, and give it a place in your week.",
  "Notice where your shoulders are sitting right now and let them soften.",
  "Notice which parts of your day feel lighter, and look for more of them.",
  "Notice how you feel after scrolling, and decide what you want next.",
  "Notice the light changing outside as afternoon turns to evening.",
  "Notice one feeling today without needing to fix or explain it.",
  "Notice the small comforts already around you: a soft chair, a warm mug.",
  "Notice what your body asks for, whether that is rest, movement or stillness.",
  "Notice which conversations leave you refreshed, and lean toward them.",
  "Give your eyes a break from screens every so often by looking at something distant.",
  "Give yourself permission to rest before everything is done.",
  "Give a creative idea twenty unhurried minutes, just for the pleasure of it.",
  "Give your bedroom a few minutes of tidying so it feels restful tonight.",
  "Give a neighbor or coworker a friendly word; connection can be simple.",
  "Give yourself a softer start tomorrow by laying out what you need tonight.",
  "Give your hands something to make, whether that is bread, a doodle or a knot.",
  "Give one evening this week to a hobby that makes time disappear.",
  "Take the long way home if you have a few spare minutes.",
  "Take a moment to open a window and let fresh air move through the room.",
  "Take a short break from notifications and see how the quiet feels.",
  "Take a few unhurried breaths before you answer the next message.",
  "Take your lunch outside, even if it is only to a nearby bench.",
  "Take five minutes to jot down what went well today.",
  "Take a pause between meetings to stand, shift or simply look away.",
  "Take inventory of your week and protect one empty evening.",
  "Make your bed this morning and enjoy one finished thing early.",
  "Make a short playlist for winding down and save it for tonight.",
  "Make room for a slow morning this weekend, with nowhere to rush.",
  "Make plans with someone whose company feels easy.",
  "Make your evening routine a little more predictable so rest comes easier.",
  "Make one small creative thing today, just for yourself.",
  "Make a cozy spot for reading and claim it for an hour.",
  "Make a note of what drained you today, without judgment, and see the pattern.",
  "Step outside between tasks and feel the air on your face.",
  "Step away from the screen for a few minutes and let your eyes wander.",
  "Step into the evening with one comforting ritual you look forward to.",
  "Step back from a busy schedule and see what could wait until next week.",
  "Step outdoors at dusk and watch the sky for a minute or two.",
  "Step lightly into the day by starting with something you enjoy.",
  "Spend a few minutes outside without headphones and listen to the day.",
  "Spend part of the evening on a hobby with no deadline attached.",
  "Spend time with a friend who never asks you to perform.",
  "Spend ten minutes clearing a surface that has been bothering you.",
  "Spend a quiet moment with a pet, a plant or a view you love.",
  "Spend your break doing something that is purely for fun.",
  "Write a few honest lines about how you actually feel today.",
  "Write down one boundary you want to keep this week and keep it gently.",
  "Write a short list of things that help you rest, and keep it nearby.",
  "Write a letter you may never send if something is sitting heavy.",
  "Write down a small joy from today before you go to sleep.",
  "Write three words that describe the week you would like to have.",
  "Put on a song you loved years ago and let it take you somewhere.",
  "Put away one thing that has been out of place all week.",
  "Put a short walk on your calendar as if it were a meeting.",
  "Put your phone on a shelf across the room an hour before bed.",
  "Put a little beauty in view: flowers, a photo, a candle you like.",
  "Put your feet up for ten minutes and let the day settle.",
  "Rest counts as productive time when it helps you return refreshed.",
  "Rest your eyes and your attention between long stretches of focus.",
  "Rest is easier when your room feels calm, so give it a little tidy.",
  "Rest with a book or an audiobook in place of one round of scrolling.",
  "Sleep may come easier with the same wind-down steps each night.",
  "Sleep-friendly evenings often start with dimmer lights and slower music.",
  "Sleep can feel more inviting with small habits, like a steady time to turn in.",
  "Quiet time on your own can be a gift rather than a gap.",
  "Quiet mornings may help you hear your own thoughts before the day begins.",
  "Quiet a busy evening with a puzzle, a crossword or a slow game.",
  "Your free time deserves protecting as much as your work time does.",
  "Your feelings today are information, so give them a moment of attention.",
  "Your favorite kind of movement counts, whether that is dancing, rolling or strolling.",
  "Your home can hold you better with one small change, like softer lighting.",
  "Your calendar may benefit from one block labeled simply as rest.",
  "Your attention is precious, so spend some of it on things you love.",
  "Your rest does not need to be earned; it is part of a well-lived week.",
  "Your evening could include one thing that is just for you.",
  "Small acts of tidying can make a space feel kinder to come home to.",
  "Small breaks spread through the day can feel better than one long push.",
  "Small rituals, like a warm drink at dusk, can anchor a busy day.",
  "Small moments outdoors add up, even just stepping onto a porch.",
  "Simple pleasures, like fresh sheets or clean socks, can lift your mood.",
  "Simple stretches at your desk may help you feel more at home in your body.",
  "Simple routines can make your evenings feel steadier.",
  "Gentle movement of any kind, in any amount, can be a kind gesture to yourself.",
  "Gentle music in the background may help a hectic hour feel softer.",
  "Gentle boundaries are still boundaries; it is fine to say not this week.",
  "Gentle mornings can begin the night before, with a little preparation.",
  "Open the curtains early and let some daylight into the room.",
  "Open a sketchbook or notebook and see what wants to appear.",
  "Open up to someone you trust about how your week is really going.",
  "Call or text someone you miss, with no need for a long catch-up.",
  "Choose one evening to keep completely unscheduled.",
  "Choose a comfortable outfit today; ease is a form of care.",
  "Choose one screen to switch off a little earlier tonight.",
  "Choose a hobby that lets you lose track of time in a good way.",
  "Choose a soft landing for today, like a bath, a book or a quiet walk.",
  "Set a gentle reminder to look up from your work once an hour.",
  "Set aside a few minutes for a hobby before checking your messages.",
  "Set your phone to quiet mode for part of the evening.",
  "Set a cozy scene for winding down: soft light, a blanket, a favorite song.",
  "Set an end time for work today and honor it as best you can.",
  "Protect a little quiet in your day, even if it is just in the car.",
  "Protect your weekend mornings from the pull of email.",
  "Protect one hour this week for something creative and unplanned.",
  "Listen to an album start to finish, the way it was meant to be heard.",
  "Listen to the quiet sounds around you for one unhurried minute.",
  "Listen for what you need today, and offer yourself a little of it.",
  "Listen to a podcast or story while you take a slow walk.",
  "Lean on a friend this week, even in a small way.",
  "Lean into a hobby that once made you lose track of time.",
  "Lean back, close your eyes and let a favorite song play through.",
  "Clear a small space on a shelf or table and enjoy the openness.",
  "Clear your inbox of one lingering task so it stops tugging at you.",
  "Clear the evening of one obligation if you can, and use it to rest.",
  "Fresh air and a change of scenery can reset a long afternoon.",
  "Fresh sheets on the bed may make tonight feel like a small treat.",
  "Fresh flowers or a sprig of green on the table can brighten a room.",
  "Creativity can be restful, so pick up a pen, a needle or a paintbrush.",
  "Creative play, like doodling or humming, can loosen a tense mood.",
  "Creative time without a purpose may be just what this week needs.",
  "Connection can be small: a wave to a neighbor, a shared joke, a kind reply.",
  "Connection with an old friend may remind you who you are.",
  "Boundaries around your evenings can make room for real rest.",
  "Boundaries with your phone, like no screens at the table, can feel freeing.",
  "Daylight in the morning can help your day feel like it has begun.",
  "Daydreaming for a few minutes is allowed, and can feel refreshing.",
  "Evening walks, even short ones, can help you leave the day behind.",
  "Evening reading in place of scrolling may help your mind slow down.",
  "Journaling before bed can help set the day down gently.",
  "Journaling about one good moment can shift how the whole day looks.",
  "Music while you cook or clean can turn a chore into a small pleasure.",
  "Music you loved as a teenager might feel like a warm visit today.",
  "Pause before saying yes to one more thing and check how you feel.",
  "Pause halfway through the afternoon for a stretch, a sip or a glance outside.",
  "Pause for a moment at the doorway when you get home and let the day go.",
  "Plan something small to look forward to later this week.",
  "Plan a lazy hour this weekend and guard it kindly.",
  "Read a few pages of something just for pleasure before bed.",
  "Read a poem slowly and let one line stay with you.",
  "Reach out to someone who has been on your mind lately.",
  "Reach for a comforting routine when the day feels scattered.",
  "Slow down one ordinary task today and notice how it feels.",
  "Slow mornings, when possible, can set a calmer tone for the day.",
  "Stretch in whatever way suits your body, seated or standing, for a minute.",
  "Stretching after a long sit can feel like waking up again.",
  "Tidy for just ten minutes with a timer, then let yourself stop.",
  "Tidying a drawer can bring a surprising sense of calm.",
  "Turn the lights down an hour before bed and let your body follow the cue.",
  "Turn a regular errand into a stroll if your schedule allows.",
  "Unplug from group chats for an evening and notice the quiet.",
  "Unwind with a craft, a puzzle or a slow game tonight.",
  "Wander somewhere new nearby, like a park, a library or a quiet street.",
  "Wind down with the same small steps each night so rest feels familiar.",
  "When you feel stretched thin, one short pause can help you regroup.",
  "When the day gets loud, find a corner for five quiet minutes.",
  "When evening comes, let the to-do list rest along with you.",
  "Allow yourself a slow start tomorrow if you can arrange it.",
  "Allow a feeling to be there for a moment without arguing with it.",
  "Ask a friend to join you for a walk or a coffee this week.",
  "Ask yourself what would make tonight feel restful, then do one piece of it.",
  "Balance busy days with a few minutes of doing absolutely nothing.",
  "Bring a little nature indoors, like a stone, a leaf or a plant.",
  "Bring a book along today in case a quiet moment appears.",
  "Celebrate one small thing you handled well this week.",
  "Check in with yourself at midday: how are you, really?",
  "Cook or bake something simple for the joy of the process.",
  "Dance around the kitchen to one song, in whatever way feels good.",
  "Doodle in the margins today and let your mind wander a little.",
  "Enjoy a quiet cup of tea or coffee with no screen in sight.",
  "Find a sunny spot, indoors or out, and sit with it for a while.",
  "Find a small patch of green and spend a few minutes there.",
  "Gather the things that make your space feel like home and put them in view.",
  "Hum along to something cheerful while you go about your morning.",
  "Invite a friend over for an easy evening with nothing planned.",
  "Keep a notebook by the bed for thoughts that want out before sleep.",
  "Keep your evening plans light so there is room to breathe.",
  "Laughter with friends can be one of the best parts of a week.",
  "Learn something just for fun, like a new card game or a few chords.",
  "Look up at the sky today, whether it is clear, cloudy or starry.",
  "Look around your space and put one thing back where it belongs.",
  "Mornings can feel gentler with a few minutes before the first screen.",
  "Nature sounds, a soft playlist or silence can help you settle tonight.",
  "Nap if your day allows, or simply close your eyes for a few minutes.",
  "Offer yourself the patience you easily offer others.",
  "Organize one small thing, like a bag or a drawer, and enjoy the order.",
  "Photograph something beautiful on your walk today.",
  "Playing, in any form you enjoy, is a good use of your time.",
  "Relax your jaw and your hands, then carry on with your day.",
  "Save a cozy evening for yourself this week and look forward to it.",
  "Share a meal or a conversation with someone you enjoy.",
  "Sit somewhere comfortable and let your thoughts drift for a few minutes.",
  "Soften your evening with a warm drink and a familiar show or book.",
  "Stay in tonight if that is what feels restful, and enjoy it fully.",
  "Sunlight on your face, even through a window, can lift a gray mood.",
  "Swap one round of scrolling for a few pages of a good book.",
  "Treat your bedtime like an appointment with yourself.",
  "Visit a favorite local spot and take your time there.",
  "Wear something soft and comfortable as you wind down tonight.",
];
const KEYNOTES = ['Good for money conversations','Social energy peaks','Rest and reset','Strong day to start something','Clear the backlog','Romance is favored','Ask for feedback','Plans and travel go smoothly'];
const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

type ElemRel = 'same' | 'support' | 'tense';
function elemRel(a: Element, b: Element): ElemRel {
  if (a === b) return 'same';
  const pair = [a,b].sort().join('-');
  return pair === 'Air-Fire' || pair === 'Earth-Water' ? 'support' : 'tense';
}
/** Sign with its reader-facing text in the given language; element and modality stay as keys. */
export const signIn = (i: number, c: Content = EN): Sign => (c === EN ? SIGNS[i] : { ...SIGNS[i], ...c.signs[i] });
const lowerFirstIn = (c: Content, t: string): string => (c.lowercaseInline ? t.charAt(0).toLowerCase() + t.slice(1) : t);
const lowerIn = (c: Content, t: string): string => (c.lowercaseInline ? t.toLowerCase() : t);
const keywordList = (c: Content, k: string): string => lowerIn(c, k).replace(/ · /g, ', ');

/** moonIdx is the Moon's sign when the reading is viewed; null leaves out the daily Moon sentence. */
export function horoscope(signIdx: number, period: Period, date: Date = new Date(), moonIdx: number | null = 0, c: Content = EN): Horoscope {
  const s = signIn(signIdx, c), h = c.horoscope;
  const startOfWeek = new Date(date); startOfWeek.setDate(date.getDate() - ((date.getDay()+6)%7));
  const key = period === 'daily' ? date.toDateString() : period === 'weekly' ? startOfWeek.toDateString() : `${date.getFullYear()}-${date.getMonth()}`;
  const r = rng(`${signIdx}|${period}|${key}`);
  const label = period === 'daily' ? date.toLocaleDateString(c.locale, { weekday:'long', month:'long', day:'numeric' })
    : period === 'weekly' ? fill(h.weekOf, { date: startOfWeek.toLocaleDateString(c.locale, { month:'long', day:'numeric' }) })
    : date.toLocaleDateString(c.locale, { month:'long', year:'numeric' });
  const turn = (part: string) => `${period}|${key}|${part}`;
  // Fire, Earth, Air and Water signs follow each other, so signIdx / 4 is the sign's place within its element.
  let overview = fill(h.overview, { open: rotated(turn(`open-${s.element}`), h.open[s.element], Math.floor(signIdx / 4)), sign: s.name, style: s.style });
  // The prototype drew the opening and the three area lines from r; they now come from the rotation above, but r
  // still advances the same way so the best day, key dates, ratings and Star Number are unchanged.
  r();
  if (period === 'daily' && moonIdx !== null) overview += ' ' + fill(h.moonRel[elemRel(s.element, SIGNS[moonIdx].element)], { moon: c.signs[moonIdx].name });
  if (period !== 'daily') overview += fill(h.trap, { shadow: lowerFirstIn(c, s.shadow) });
  let extra: string | null = null;
  if (period === 'weekly') extra = fill(h.bestDay, { day: pick(r, h.days) });
  if (period === 'monthly') {
    const dim = new Date(date.getFullYear(), date.getMonth()+1, 0).getDate();
    const ds = new Set<number>(); while (ds.size < 3) ds.add(1 + Math.floor(r()*dim));
    extra = fill(h.keyDates, { list: [...ds].sort((a,b)=>a-b).map(d => fill(h.keyDate, {
      date: new Date(date.getFullYear(), date.getMonth(), d).toLocaleDateString(c.locale, { month:'short', day:'numeric' }),
      note: lowerIn(c, pick(r, h.keynotes)),
    })).join(h.keyDateSeparator) });
  }
  r(); r(); r();
  const rate = (): number => 2 + Math.floor(r()*4);
  return {
    sign:s, period, label, overview,
    love: rotated(turn('love'), h.love, signIdx),
    work: rotated(turn('work'), h.work, signIdx),
    well: rotated(turn('well'), h.well, signIdx),
    loveMore: s.love,
    workMore: s.work,
    wellMore: h.wellElement[s.element],
    focus: fill(rotated(turn('focus'), h.focus, signIdx), { sign: s.name, keywords: keywordList(c, s.keywords) }),
    reflect: rotated(turn('reflect'), h.reflect, signIdx),
    ratings:[{ label:'Love', value:rate() }, { label:'Work', value:rate() }, { label:'Energy', value:rate() }],
    starNumber: 1 + Math.floor(r()*9), extra,
  };
}

const MODALITY_ORDER: Modality[] = ['Cardinal', 'Fixed', 'Mutable'];
const LIFE_PATHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33] as const;

/** Position of the unordered pair {a, b} among the pairs of `items` that share its kind, so each pairing of one kind reads its own text. */
function pairSlot(items: readonly number[], kindOf: (x: number, y: number) => string, a: number, b: number): number {
  const kind = kindOf(a, b), lo = Math.min(a, b), hi = Math.max(a, b);
  let n = 0;
  for (let i = 0; i < items.length; i++) for (let j = i; j < items.length; j++) {
    if (items[i] === lo && items[j] === hi) return n;
    if (kindOf(items[i], items[j]) === kind) n++;
  }
  return n;
}
const variant = <T,>(pool: readonly T[], slot: number): T => pool[slot % pool.length];

type SignKind = 'mirror' | 'opposite' | 'same' | 'support' | 'tense';
function signKind(a: number, b: number): SignKind {
  if (a === b) return 'mirror';
  if (Math.abs(a - b) === 6) return 'opposite';
  return elemRel(SIGNS[a].element, SIGNS[b].element);
}
function modalityKey(a: number, b: number): keyof Content['compat']['sign']['modality'] {
  const mods = [SIGNS[a].modality, SIGNS[b].modality].sort((x, y) => MODALITY_ORDER.indexOf(x) - MODALITY_ORDER.indexOf(y));
  return (mods[0] === mods[1] ? mods[0] : `${mods[0]}${mods[1]}`) as keyof Content['compat']['sign']['modality'];
}
const SIGN_SCORES: Record<SignKind, number> = { mirror: 80, opposite: 76, same: 90, support: 83, tense: 58 };
const SIGN_INDEXES = SIGNS.map((_, i) => i);

export function signCompat(a: number, b: number, c: Content = EN): Compat {
  const A = signIn(a, c), B = signIn(b, c), t = c.compat.sign;
  const ea = c.elements[A.element], eb = c.elements[B.element];
  const kind = signKind(a, b), mKey = modalityKey(a, b);
  const body = fill(variant(t[kind].body, pairSlot(SIGN_INDEXES, signKind, a, b)), { sa: A.name, sb: B.name, element: ea, a: ea, b: eb });
  const modality = variant(t.modality[mKey], pairSlot(SIGN_INDEXES, modalityKey, a, b));
  return { score: SIGN_SCORES[kind], band: t[kind].band, text: `${body} ${modality} ${fill(t.tail, { a: A.name, aKeywords: lowerIn(c, A.keywords), b: B.name, bKeywords: lowerIn(c, B.keywords), aLove: lowerFirstIn(c, A.love) })}` };
}

const numKind = (a: number, b: number): string => numCompatKind(a, b).kind;

export function numCompat(a: number, b: number, c: Content = EN): Compat {
  const t = c.compat.num;
  const { kind, score } = numCompatKind(a, b);
  const { band } = t[kind];
  const slot = (LIFE_PATHS as readonly number[]).includes(a) && (LIFE_PATHS as readonly number[]).includes(b) ? pairSlot(LIFE_PATHS, numKind, a, b) : a + b;
  const body = fill(variant(t[kind].body, slot), { a, b });
  return { score, band, text: `${body} ${fill(t.tail, { a, aTitle: c.num[a].title, aKeywords: keywordList(c, c.num[a].keywords), b, bTitle: c.num[b].title, bKeywords: keywordList(c, c.num[b].keywords) })}` };
}

export function drawCards<C>(cards: readonly C[], seed: string, n: number): Drawn<C>[] {
  const r = rng(seed), pool = [...cards], out: Drawn<C>[] = [];
  for (let i=0;i<n;i++) out.push({ card: pool.splice(Math.floor(r()*pool.length),1)[0], reversed: r() < 0.35 });
  return out;
}

/** A card draw with its record and one evidence entry per card. */
export function recordDraw<C extends { id: string }>(
  drawn: Drawn<C>[], deckSize: number, seed: string | null, positions?: readonly string[],
): { record: CardDrawRecord; evidenceIds: string[]; evidence: EvidenceMap } {
  const record = sealRecord<CardDrawRecord>({
    kind: 'card-draw', calculationVersion: CALCULATION_VERSION, method: seed === null ? 'random' : 'seeded',
    seedHash: seed === null ? null : contentId('seed', seed), deckSize, count: drawn.length,
  });
  const ev = drawn.map((d, i) => makeEvidence(record.id, 'card', positions?.[i] ?? `card-${i + 1}`, `${d.card.id} ${d.reversed ? 'reversed' : 'upright'}`));
  return { record, evidenceIds: ev.map(e => e.id), evidence: collect(...ev) };
}

export function report(p: Profile, ch: Chart, nums: Numbers, sk: Sky, cards: readonly TarotCardLike[], today: Date = new Date(), c: Content = EN): Report {
  const t = c.report;
  const lp = c.num[nums.lifePath], su = c.num[nums.soulUrge], pe = c.num[nums.personality];
  const sun = signIn(ch.sun.signIdx, c);
  const venus = ch.planets.find(x => x.key === 'venus')!, saturn = ch.planets.find(x => x.key === 'saturn')!;
  const venusSign = signIn(venus.signIdx, c), saturnSign = signIn(saturn.signIdx, c);
  const inSun = sk.planets.filter(x => x.signIdx === ch.sun.signIdx);
  const first = p.name.split(' ')[0];
  const n = nums.evidenceIds;
  const phaseIdx = sk.phaseIdx;
  // Without a birth time the Moon's sign is only stated when it could not have changed that day.
  const moonLine = ch.moon.uncertain
    ? fill(t.moonUncertain, { signs: ch.moon.possibleSigns.map(x => c.signs[SIGNS.indexOf(x)].name).join(t.or), soulUrge: nums.soulUrge, suTitle: su.title, suCore: lowerFirstIn(c, su.core) })
    : fill(t.moon, { moon: c.signs[ch.moon.signIdx].name, moonStyle: c.signs[ch.moon.signIdx].style, soulUrge: nums.soulUrge, suTitle: su.title, suCore: lowerFirstIn(c, su.core) });
  const transit = inSun.length
    ? fill(inSun.length > 1 ? t.transitMany : t.transitOne, { planets: inSun.map(x => c.bodies[x.key].name).join(t.and), sun: sun.name })
    : '';
  const sections: ReportSection[] = [
    { h:t.headings.core, body: fill(t.core, { first, sun: sun.name, lifePath: nums.lifePath, lpTitle: lp.title, sunCore: sun.core, lpCore: lp.core }),
      evidenceIds:[ch.sun.evidenceId, n.lifePath] },
    { h:t.headings.emotional, body: moonLine,
      evidenceIds:[ch.moon.evidenceId, n.soulUrge] },
    { h:t.headings.seen, body: (ch.rising ? fill(t.rising, { rising: c.signs[ch.rising.signIdx].name, risingStyle: c.signs[ch.rising.signIdx].style }) : t.noRising)
        + fill(t.personality, { personality: nums.personality, peTitle: pe.title, peKeywords: keywordList(c, pe.keywords) }),
      evidenceIds:[...(ch.rising ? [ch.rising.evidenceId] : []), n.personality] },
    { h:t.headings.love, body: fill(t.love, { venus: venusSign.name, venusStyle: venusSign.style, sunLove: sun.love, lpLove: lp.love }),
      evidenceIds:[venus.evidenceId, ch.sun.evidenceId, n.lifePath] },
    { h:t.headings.work, body: fill(t.work, { sunWork: sun.work, lpWork: lp.work, saturn: saturnSign.name, saturnStyle: saturnSign.style }),
      evidenceIds:[ch.sun.evidenceId, n.lifePath, saturn.evidenceId] },
    { h:t.headings.year, body: fill(t.year, { year: nums.personalYear, yearText: c.personalYear[nums.personalYear] }) + transit
        + fill(t.moonPhase, { phase: lowerIn(c, c.phases[phaseIdx][0]), phaseText: lowerFirstIn(c, c.phases[phaseIdx][1]) }),
      evidenceIds:[n.personalYear, ch.sun.evidenceId, ...inSun.map(x => x.evidenceId), sk.phaseEvidenceId] },
    { h:t.headings.growth, body: fill(t.growth, { challenge: lp.challenge, sun: sun.name, shadow: lowerFirstIn(c, sun.shadow) }),
      evidenceIds:[n.lifePath, ch.sun.evidenceId] },
  ];
  const seed = `${p.name}|${today.toDateString()}|report`;
  const drawn = drawCards(cards, seed, 3);
  // Evidence keeps the English positions so record IDs match in every language.
  const draw = recordDraw(drawn, cards.length, seed, EN.report.positions);
  const pos = t.positions;
  const evidence: EvidenceMap = { ...ch.evidence, ...nums.evidence, ...sk.evidence, ...draw.evidence };
  const used = new Set([...sections.flatMap(s => s.evidenceIds), ...draw.evidenceIds]);
  return {
    sections,
    cards: drawn.map((d,i) => ({ position:pos[i], cardId: d.card.id, name:c.tarot.cards[d.card.id]?.name ?? d.card.name, orientation: d.reversed ? 'Reversed' : 'Upright', meaning: (c.tarot.cards[d.card.id] ?? d.card)[d.reversed ? 'reversed' : 'upright'], evidenceId: draw.evidenceIds[i] })),
    recordIds: [ch.record.id, nums.record.id, sk.record.id, draw.record.id],
    records: [ch.record, nums.record, sk.record, draw.record],
    evidence: Object.fromEntries(Object.entries(evidence).filter(([id]) => used.has(id))),
  };
}

/* ---------- English reader text ---------- */

/** The English pack, built from the reference data above so English output is unchanged. */
export const EN: Content = {
  locale: 'en-US',
  lowercaseInline: true,
  signs: SIGNS.map(({ name, dates, ruler, keywords, style, core, love, work, shadow }) => ({ name, dates, ruler, keywords, style, core, love, work, shadow })),
  elements: { Fire: 'Fire', Earth: 'Earth', Air: 'Air', Water: 'Water' },
  modalities: { Cardinal: 'Cardinal', Fixed: 'Fixed', Mutable: 'Mutable' },
  modalityText: MODALITY_EN,
  elementText: ELEMENT_EN,
  bodies: Object.fromEntries(Object.entries(PLANETS).map(([k, v]) => [k, { name: v.name, governs: v.governs, practical: v.practical }])) as Content['bodies'],
  midheaven: 'Midheaven',
  retro: RETRO,
  phases: PHASES,
  aspects: Object.fromEntries(ASPECTS.map(a => [a.name, { name: a.name, text: a.text }])),
  num: NUM,
  numTypes: Object.fromEntries(NUM_TYPES.map(t => [t.key, { label: t.label, frame: t.frame }])) as Content['numTypes'],
  personalYear: PERSONAL_YEAR,
  personalDay: PERSONAL_DAY,
  personalMonth: PERSONAL_MONTH_EN,
  eastern: EASTERN_EN,
  horoscope: {
    open: OPEN, love: LOVE, work: WORK, well: WELL, keynotes: KEYNOTES, days: DAYS,
    moonRel: {
      same: 'The Moon in {moon} shares your element — your instincts and emotions line up. Trust your first read today.',
      support: "The Moon in {moon} supports your sign. Others are receptive; it's a good day to ask for something.",
      tense: "The Moon in {moon} rubs against your element. Expect small friction — don't make big calls while irritated.",
    },
    focus: ["Today favors finishing over starting. Your {keywords} side is most useful when it closes one open loop.", "Choose one priority and let the rest wait. {sign} does its best work with a clear target.", "Notice where you hold back out of habit. A small, honest step forward is enough for today.", "Listening is the theme. Let someone finish before you answer, and you may hear what they really mean.", "Order around you helps order within. Clear one desk, one inbox or one list before noon.", "Generosity carries further than usual. Offer help where it costs you little and means a lot to someone else.", "Follow your energy rather than the clock. Save demanding work for when your mind is clearest.", "A question you have been avoiding deserves a direct answer. {sign} handles it best by naming it plainly.", "Make room for play. A lighter hour restores the {keywords} energy you rely on.", "Review before you decide. Look at what worked last time and let that guide today's choice.", "Boundaries are a kindness today. Saying what you can and cannot do keeps every relationship clearer.", "Curiosity is your best tool. Ask one more question than you normally would and follow the answer."],
    reflect: ["What would you do today if you trusted your own judgment a little more?", "Which commitment asks more of you than it gives back?", "Who has supported you lately, and have you told them?", "What small habit would make next week easier?", "Where are you waiting for permission you do not need?", "What feeling keeps returning, and what might it be pointing to?", "What would rest look like if you took it seriously?", "Which conversation would clear the air if you started it?", "What are you proud of that nobody else has noticed?", "What can you let go of without losing anything that matters?", "Where do you want more honesty in your life, starting with yourself?", "What does a good day look like for you, and how close is today to it?"],
    wellElement: { Fire: "Fire signs often run hot: balance effort with a real pause so energy does not turn into restlessness.", Earth: "Earth signs often carry a lot quietly: a walk, a stretch or a proper meal helps you set some of it down.", Air: "Air signs often live in their heads: time away from screens and conversations lets your thoughts settle.", Water: "Water signs often absorb the moods around them: a little solitude helps you sort your feelings from everyone else's." },
    overview: '{open} {sign} works best with {style} — use it.',
    trap: ' Watch for your usual trap: {shadow}',
    weekOf: 'Week of {date}',
    bestDay: 'Best day this week: {day}.',
    keyDates: 'Key dates: {list}.',
    keyDate: '{date} — {note}',
    keyDateSeparator: '; ',
  },
  compat: {
    sign: {
      mirror: { band: 'Mirror match', body: [
          "Two {sa} signs understand each other instantly, and share the same blind spots. Make sure someone handles what neither of you likes doing.",
          "Sharing the {sa} sign means you often read each other's moods before a word is said. The risk is that you both avoid the same hard conversations.",
          "When two {sa} signs meet, familiar habits show up on both sides. That comfort is real, and it helps to invite outside views now and then.",
          "As a pair of {sa} signs, you tend to value the same things. Notice where that agreement makes it easy to skip questions worth asking.",
          "People born under {sa} can feel like old acquaintances from the start. Let your differences in background and taste have room too.",
          "A {sa} pairing reflects your strengths back at you, and your quirks as well. Kindness toward each other's flaws can become kindness toward your own.",
          "With {sa} on both sides, you rarely need to explain your reasons. It still helps to say plans aloud so nothing rests on assumption.",
          "Both of you carry {sa} as your Sun sign, so your instincts often point the same way. Check in when you both want the same spotlight.",
          "Meeting another {sa} can feel like looking in a mirror. What you admire in each other may be worth noticing in yourself.",
          "In a double {sa} match, shared temperament makes daily life feel easy. Variety can come from deliberately trying what neither of you would pick.",
          "Your shared {sa} Sun gives you a common language for what matters. Watch for moments when agreeing too quickly hides a quieter difference.",
          "A matching pace and similar tastes often come with two {sa} Suns. Taking turns at leading keeps that ease from turning into a stalemate.",
          "Because you are both {sa}, you may recognize each other's patterns quickly. Use that insight to support each other, and leave scorekeeping out of it.",
          "Twin {sa} signs often feel understood without effort. Consider who brings the counterweight when you both lean the same direction.",
          "The {sa} traits you each carry can make this bond feel instantly familiar. Shared strengths grow further when you also share the less favorite tasks.",
          "Having the {sa} sign in common, you often laugh at the same things and dislike the same chores. A simple plan for those chores keeps things light.",
          "Seeing your own {sa} tendencies in someone else can be both comforting and revealing. Treat it as a chance to reflect, gently and with humor.",
          "Same sign pairs like your two {sa} Suns tend to bond quickly over shared values. Friends with other outlooks can add helpful balance.",
          "For two {sa} people, mutual understanding is often the starting point. Growth tends to come from asking what each of you sees differently.",
          "One {sa} recognizes another easily, and trust can form fast. Leave space for each of you to surprise the other.",
        ] },
      opposite: { band: 'Magnetic opposites', body: [
          "{sa} and {sb} sit at opposite ends of the zodiac, which brings strong attraction. Each of you has what the other lacks; the work is respecting it instead of trying to change it.",
          "Two ends of one axis, {sa} and {sb} face each other across the zodiac. Together you can see a fuller picture than either sees alone.",
          "Across the zodiac wheel, {sa} and {sb} mirror each other's missing pieces. Curiosity about those differences tends to serve you better than debate.",
          "Opposite signs like {sa} and {sb} often feel a strong pull toward each other. Balance comes from valuing both ends of the scale.",
          "The {sa} and {sb} pairing links two signs that share an axis but approach it from opposite sides. Meeting in the middle can become a shared skill.",
          "What {sa} takes for granted, {sb} may question, and the reverse holds too. That contrast can keep you both thinking and learning.",
          "Sitting six signs apart, {sa} and {sb} often notice what the other overlooks. Naming those blind spots kindly can make you a strong team.",
          "Between {sa} and {sb}, attraction and friction can arrive together. Patience with each other's style turns that tension into perspective.",
          "In astrological tradition, {sa} and {sb} form a polarity, two sides of a shared theme. Each of you may hold a lesson the other is exploring.",
          "With {sa} on one side and {sb} on the other, you span the zodiac between you. Compromise feels less like loss when you see it as completing a circle.",
          "Often {sb} can show {sa} a different way of handling the same situation. Treating that difference as information keeps conflicts constructive.",
          "Opposites on the wheel, {sa} and {sb} tend to balance each other's extremes. Agreeing on shared goals helps that balance feel steady.",
          "A {sa} and {sb} connection often begins with fascination at how differently you work. Ease tends to grow from respect for those differences.",
          "Pairing {sa} with {sb} brings together traits that look contradictory on paper. In practice, they can fill gaps neither of you could cover alone.",
          "Sharing a zodiac axis, {sa} and {sb} tend to care about related things from opposite angles. Listening for the common thread helps.",
          "Because {sa} and {sb} sit directly opposite, you can act as each other's counterweight. Say when you need the other to lean in, or step back.",
          "The pull between {sa} and {sb} is the classic chemistry of opposite signs. Its gift is a wider view, and its challenge is letting each other be different.",
          "When {sa} meets {sb}, two halves of a single theme come together. You may find that your contrasts make shared decisions more complete.",
          "Few pairs differ as visibly as {sa} and {sb}, yet that difference is the point. Each of you can learn a skill the other finds natural.",
          "Facing each other across the sky, {sa} and {sb} make a natural mirror. Reflection works best when neither of you insists on being the original.",
        ] },
      same: { band: 'Natural match', body: [
          "{sa} and {sb} are both {element} signs, so you run on the same fuel. Easy rhythm, shared values, and fewer translation problems.",
          "Your instincts tend to agree, since {sa} and {sb} share the {element} element. Conversations flow because you start from similar assumptions.",
          "As fellow {element} signs, {sa} and {sb} tend to recognize each other's priorities quickly. Remember to bring in outside perspectives when choices get big.",
          "Being both {element} signs, {sa} and {sb} often move to a similar tempo. Shared rhythm makes cooperation feel natural.",
          "The {element} element links {sa} and {sb}, giving you a common way of meeting the world. That shared footing can make trust come easily.",
          "Drawing on the same {element} element, {sa} and {sb} each express it in their own way. Comparing those styles can be a quiet source of insight.",
          "With {element} in common, {sa} and {sb} tend to value similar things. Variety comes from noticing how differently each of you acts on those values.",
          "Kindred {element} signs, {sa} and {sb} often understand each other without translation. Keep an eye on habits you might both reinforce.",
          "Sharing the {element} element, {sa} and {sb} can fall into an easy partnership. A little contrast, invited on purpose, keeps things fresh.",
          "In {sa} and {sb}, two {element} signs meet and recognize a familiar temperament. Your agreement is a strength, especially when you also stay curious.",
          "Speaking the same elemental language, {sa} and {sb} are both {element} signs. Plans tend to come together with little friction.",
          "Both {element} signs, {sa} and {sb} tend to recharge in similar ways. Making room for those shared needs keeps your bond comfortable.",
          "Since {sa} and {sb} are both {element} signs, your reactions often line up. When they do not, that rare difference is worth exploring together.",
          "The bond between {sa} and {sb} rests on a shared {element} temperament. You can encourage each other's best qualities with very little effort.",
          "Members of the same {element} family of signs, {sa} and {sb} share familiar values. Your individual styles keep things interesting.",
          "Grouped together as {element} signs, {sa} and {sb} often approach problems from the same angle. Swapping roles now and then broadens what you see.",
          "There is an easy kinship between {sa} and {sb}, two {element} signs at heart. Tradition sees this as a pairing where cooperation feels natural.",
          "Meeting on shared {element} ground, {sa} and {sb} can find teamwork feels effortless. Check in so ease does not become autopilot.",
          "For {sa} and {sb}, the shared {element} element offers a ready sense of understanding. Celebrate that, and keep sharing what is new in each of your lives.",
          "Linked by {element}, {sa} and {sb} often want similar things from a day. Agreeing comes naturally, so save your effort for the decisions that matter most.",
        ] },
      support: { band: 'Complementary', body: [
          "{sa} brings {a} and {sb} brings {b}, and the two feed each other. You bring out each other's strengths when you keep talking.",
          "{sa} offers {a} and {sb} offers {b}, a combination tradition sees as mutually supportive. Each of you can help the other's best qualities show.",
          "Between {sa} and {sb}, the {a} and {b} elements tend to strengthen each other. Keep talking openly and that support stays easy to feel.",
          "Pairing {a} with {b}, {sa} and {sb} combine two elements that work well side by side. You may find that your strengths fill each other's gaps.",
          "The link between {sa} and {sb} draws on {a} and {b}, a classic supportive pairing. Encouragement tends to flow in both directions here.",
          "At the table, {sa} brings {a} and {sb} brings {b}, two different elements. Those differences usually cooperate well.",
          "With {sa} contributing {a} and {sb} contributing {b}, you complement each other naturally. Noticing what the other adds keeps appreciation alive.",
          "Room to grow is something {sb} can give {sa}, and {sa} returns the favor. In elemental terms, {a} and {b} are traditionally seen as good companions.",
          "Astrological tradition pairs {sa} and {sb} as supportive signs. Here {a} meets {b}, and each element tends to help the other thrive.",
          "{sa} and {sb} meet where {a} and {b} combine, a mix known for encouragement. Shared projects can bring out the most in both of you.",
          "In the {sa} and {sb} pairing, {a} and {b} work as allies. Your differences can feel like extra resources.",
          "For {sa} and {sb}, the meeting of {a} and {b} often feels lively and constructive. Regular check ins help that momentum stay balanced.",
          "Each of {sa} and {sb} brings something the other can use, as {a} and {b} traditionally do. Saying thanks for that help keeps the exchange warm.",
          "When {sa} connects with {sb}, {a} and {b} tend to feed each other. That support grows when you both stay curious about the other's view.",
          "A {sa} and {sb} pair links {a} with {b}, elements that tradition considers compatible. You can lift each other up on days when one of you is low.",
          "Blending {a} with {b}, {sa} and {sb} make a complementary pair. Each of you may find it easier to be yourself in the other's company.",
          "Different yet compatible, {sa} and {sb} combine {a} and {b} in a way that often feels encouraging. Honest feedback keeps that encouragement grounded.",
          "Working as a helpful partnership of elements, {sa} and {sb} join {a} with {b}. Divide tasks by what each of you enjoys and you cover a lot of ground.",
          "Strengths tend to surface when {sa} and {sb} get together, with {a} and {b} working in concert. Keep the conversation going and that balance stays fresh.",
          "Seen through the elements, {sa} and {sb} pair {a} with {b}, a mix that tends to cooperate. Small gestures of support often matter most here.",
        ] },
      tense: { band: 'Growth match', body: [
          "{sa} works through {a} and {sb} through {b}, so you work differently. It takes effort, but you'll learn the most from each other.",
          "{sa} leans on {a} while {sb} leans on {b}, so your approaches can differ widely. Naming those differences early saves a lot of guesswork.",
          "Pairing {a} from {sa} with {b} from {sb} brings together elements that move at different speeds. Patience with each other's pace can turn contrast into learning.",
          "Between {sa} and {sb}, the {a} and {b} elements ask for some translation. Clear words about what you each need go a long way.",
          "Coming at life from different angles, {sa} and {sb} draw on {a} and {b}. That contrast can widen both of your perspectives.",
          "The {sa} and {sb} pairing blends {a} and {b}, which tradition sees as a stretch. Stretches build flexibility when both of you lean in.",
          "Syncing may take a little more effort for {sa} and {sb}, since {a} and {b} move differently. The effort itself can build real understanding.",
          "With {sa} rooted in {a} and {sb} rooted in {b}, your instincts may not always match. Curiosity about why tends to work better than debate.",
          "Contrasting elements meet in {sa} and {sb}, with {a} on one side and {b} on the other. Each of you holds a skill the other might want to practice.",
          "When {sa} meets {sb}, {a} and {b} can feel like two different languages. Learning a few words of each other's language makes daily life smoother.",
          "Tradition calls {a} and {b} a challenging mix, and {sa} and {sb} carry one each. Challenge here means growth, and respect keeps it constructive.",
          "In a {sa} and {sb} connection, {a} and {b} invite you to slow down and explain yourselves. That habit can make you both better communicators.",
          "Processing things differently is common for {sa} and {sb}, as {a} and {b} tend to do. Giving each other time to respond helps both feel heard.",
          "For {sa} and {sb}, the mix of {a} and {b} can feel unfamiliar at first. Familiarity grows as you learn what each of you values.",
          "{sa} and {sb} work from different elements, {a} for one and {b} for the other. Agreeing on shared goals gives your different methods a common direction.",
          "The contrast between {sa} and {sb} shows up in how {a} and {b} handle the same moment. Comparing notes afterward can be surprisingly useful.",
          "Close contact between {sa} and {sb} brings {a} and {b} together, and friction can spark growth. Gentle honesty helps both of you stay open.",
          "Both {sa} and {sb} have habits the other may find unusual. As {a} meets {b}, there is room to learn from each other's methods.",
          "Drawing on {a} and {b}, {sa} and {sb} can pull in different directions. Finding the overlap between you is worth the extra conversation.",
          "Different elements shape {sa} and {sb}, with {a} guiding one and {b} the other. Respecting both styles turns this into a pairing that teaches.",
        ] },
      modality: {
          Cardinal: [
            "As two cardinal signs, you both like to start things, so agree on who leads which project.",
            "Two cardinal signs bring plenty of initiative, so take turns deciding which ideas get your shared attention first.",
            "With both of you eager to begin, a simple rule about who steers which effort keeps momentum friendly.",
            "Two starters in one pair means fresh plans arrive often, and finishing a few together can feel just as rewarding.",
            "Both cardinal, you tend to act quickly, so a short pause to align before launching can spare you crossed signals.",
            "A pair of cardinal signs thrives on new beginnings, and it helps to choose together which ones deserve follow through.",
            "You both like to take the first step, so dividing leadership by topic lets each of you shine.",
            "Cardinal on both sides means two natural initiators, which works well when you cheer each other's ideas on.",
            "When two cardinal signs team up, ambition runs high; agreeing on shared priorities channels it in one direction.",
            "Each of you tends to set the agenda, so naming whose turn it is to lead can keep things smooth.",
            "Two initiators can launch a lot together, especially when one of you also volunteers to track the details.",
            "Sharing a cardinal drive, you rarely lack ideas; deciding together which to pursue keeps you on the same page.",
            "Preferring to start early, you both benefit from regular check ins that keep your plans coordinated.",
            "As a cardinal pair, you motivate each other easily; just leave space for the other to take the lead sometimes.",
            "Cardinal signs share a love of fresh starts, and two of them together benefit from clear lines about who decides what.",
            "Double cardinal pairs often move fast, so occasional reflection on what is already underway keeps you grounded.",
            "Your shared cardinal quality makes you a decisive team when you agree on direction before you act.",
            "Two people who like to initiate can complement each other by taking charge of different areas of life.",
            "Both of you reach for the starting line, and celebrating finished projects together balances that eagerness.",
            "In a pairing of two cardinal signs, healthy leadership means trading the lead back and forth.",
          ],
          Fixed: [
            "As two fixed signs, you are loyal and steady, and equally stubborn; decide early how you settle a standoff.",
            "Remarkable steadiness is what two fixed signs offer each other, and talking through disagreements early keeps it flexible.",
            "Both of you value consistency, so shared routines come easily; agree on how to handle change when it arrives.",
            "As a fixed pair, you can build something durable together, especially when each of you is willing to bend a little.",
            "Your shared fixed nature brings loyalty and persistence, and a gentle way to break a deadlock is worth setting up early.",
            "Two steady signs tend to dig in on the same issues, so choosing your battles keeps the peace.",
            "Fixed signs on both sides make for reliable follow through on whatever you commit to together.",
            "Both fixed, you rarely give up on each other, and that commitment grows stronger with a willingness to compromise.",
            "With two sustainers in the pair, plans tend to stick; revisit them now and then to be sure they still fit.",
            "Each of you holds your ground well, so a shared way to step back from a standoff is a useful tool.",
            "A pair of fixed signs brings patience and staying power, qualities that shine when paired with open ears.",
            "Stability suits you both, so small experiments together can keep the relationship from feeling stuck.",
            "In hard times you can be a rock for each other, provided neither treats every opinion as a final verdict.",
            "Shared fixed qualities make you dependable partners in effort, and occasional flexibility makes you easier company too.",
            "When fixed meets fixed, determination doubles, so aim it at shared goals.",
            "You both tend to keep what works, which builds trust; leave room to try something new once in a while.",
            "As two sustainers, you excel at seeing things through and benefit from agreeing on when to let something go.",
            "Fixed on both sides means firm convictions, and listening fully before responding helps those convictions coexist.",
            "Two fixed signs often share a quiet loyalty that deepens over time, nurtured by patience with each other's opinions.",
            "Steadiness is your common ground as fixed signs, and a sense of humor helps when you both refuse to budge.",
          ],
          Mutable: [
            "As two mutable signs, you adapt easily to each other; make sure someone still commits to a plan.",
            "Flexing easily around each other, you benefit from writing down a few firm commitments so plans take shape.",
            "Both of you adapt quickly, which keeps things light; someone still needs to say yes to a final choice.",
            "As a mutable pair, you go with the flow well, and naming a deadline now and then keeps you moving.",
            "Your shared adaptability makes compromise easy, though it helps to state your own preferences clearly too.",
            "Two flexible signs can handle surprises gracefully, especially when one of you anchors the schedule.",
            "Mutable on both sides means plenty of curiosity and change, balanced well by a couple of shared routines.",
            "Each of you is happy to adjust, so make sure the decisions you postpone eventually get made.",
            "With two adapters together, variety comes naturally; agreeing on a few fixed points gives it a frame.",
            "Both mutable, you understand each other's need for change and can support it with simple shared plans.",
            "A pair of mutable signs can talk things through at length, so set a moment when the talking turns into doing.",
            "You both bend easily, which avoids many arguments; check that neither of you is bending more than you would like.",
            "Openness and versatility come with two mutable signs, and a shared calendar can turn them into steady progress.",
            "Flexible by nature, you adjust to each other with ease and benefit from someone taking charge of follow through.",
            "Your mutable qualities make you great at changing course together, as long as you choose a course first.",
            "Options appeal to you both, so narrowing choices together keeps decisions from drifting.",
            "As two adaptable signs, you keep things fresh, and a few reliable rituals give that freshness a home.",
            "Two mutable signs often mirror each other's moods, so pausing to ask what each of you really wants is helpful.",
            "Easygoing on both sides, you rarely clash, and gentle structure helps your shared ideas reach completion.",
            "Mutable pairs excel at adjusting, and agreeing on who commits to which promise keeps that skill grounded.",
          ],
          CardinalFixed: [
            "A cardinal sign that starts things meets a fixed sign that keeps them going, a useful split when both roles are respected.",
            "One of you tends to launch ideas and the other to see them through, a pairing that covers both ends of a project.",
            "The spark of beginning comes from the cardinal sign and persistence from the fixed sign, and each benefits from the other's pace.",
            "The cardinal sign likes to move and the fixed sign likes to stay the course, so agree when to push and when to hold.",
            "Initiative meets endurance here, and respecting both qualities turns them into a strong working balance.",
            "When a cardinal sign proposes a change, a fixed sign may need time to warm to it, and patience helps both sides.",
            "A fixed sign can ground a cardinal sign's ideas, while the cardinal sign keeps the fixed sign from standing still too long.",
            "Starting and sustaining are different talents, and this pairing has one of each when you value them equally.",
            "Cardinal drive and fixed steadiness can complement each other well, especially when plans are agreed before action.",
            "Quick to begin on one side and slow to let go on the other, you can build things with real staying power.",
            "Setting things in motion is the cardinal sign's gift and keeping them on track is the fixed sign's, if each trusts the other's timing.",
            "Expect an occasional tug of war between a fresh start and a steady course, and treat it as a chance to find balance.",
            "With one cardinal and one fixed sign, new plans gain staying power when the starter invites the sustainer in early.",
            "Long projects suit this pairing, since a cardinal urge to begin meets a fixed sign's patience.",
            "You divide effort naturally, with one of you opening doors and the other keeping them open.",
            "Cardinal and fixed together mix momentum with resolve, which suits shared goals that need both.",
            "The fixed sign may resist a sudden pivot that the cardinal sign loves, so explaining the reason helps a lot.",
            "This pairing joins a natural initiator with a natural keeper, a useful combination when each listens to the other.",
            "Fresh direction from the cardinal sign can enliven a fixed sign's routines, and the fixed sign can give that direction roots.",
            "Momentum from one side and consistency from the other can make a dependable team when roles are clear.",
          ],
          CardinalMutable: [
            "A cardinal sign sets direction and a mutable sign adjusts the details, which works best when plans are said out loud.",
            "Setting the course falls to the cardinal sign while the mutable sign adapts along the way, a flexible blend when both stay informed.",
            "One of you likes to begin and the other likes to adjust, so sharing plans early keeps you in step.",
            "Cardinal initiative and mutable flexibility combine well when the starter explains the goal and the adapter shapes the path.",
            "A mutable sign can refine a cardinal sign's ideas, turning a bold start into something workable.",
            "The cardinal sign leads with decisions and the mutable sign follows up with options, a mix that thrives on clear talk.",
            "With one initiator and one adapter, you can pivot quickly as a team when you agree on where you are heading.",
            "Action appeals to the cardinal sign and exploration to the mutable sign, and both instincts have value.",
            "This pairing blends drive with versatility, which works well when the mutable sign feels free to suggest changes.",
            "One sets direction and the other keeps it responsive, so check in often to keep plans current.",
            "Conversations tend to start with the cardinal sign and stay open with the mutable sign, a balance that benefits from patience.",
            "Cardinal and mutable together tend to move fast and change course easily, so a shared list of decisions helps.",
            "The mutable sign offers flexibility that eases the cardinal sign's urgency, and the cardinal sign offers focus in return.",
            "You complement each other when one names the destination and the other finds the most comfortable route.",
            "Initiative meets adaptability in this pairing, and saying plans aloud helps both of you stay aligned.",
            "Clear starting points come from the cardinal sign, while the mutable sign helps plans bend without breaking.",
            "When a cardinal sign launches and a mutable sign adjusts, the result can be lively and practical at once.",
            "Deciding comes easily to one of you and keeping options open to the other, so agree which choices are final.",
            "Momentum from the cardinal sign and range from the mutable sign make a pairing that rewards frequent updates.",
            "Leadership and adaptability sit side by side here, and mutual trust lets each quality do its best work.",
          ],
          FixedMutable: [
            "A fixed sign holds steady while a mutable sign adapts; one brings stability, the other keeps things moving.",
            "Steadiness from a fixed sign and flexibility from a mutable sign mean each can teach the other something useful.",
            "One of you prefers to hold course and the other to adjust, a balance that works when changes are discussed openly.",
            "A mutable sign can loosen a fixed sign's routines, while the fixed sign gives the mutable sign a dependable anchor.",
            "Consistency meets adaptability in this pairing, and patience with each other's pace keeps it comfortable.",
            "The fixed sign may want to stay put while the mutable sign wants variety, so plan some of both.",
            "Fixed and mutable together combine endurance with versatility, a helpful mix for long and changing projects.",
            "When a fixed sign commits and a mutable sign adapts, plans can be both reliable and responsive.",
            "Stable on one side and fresh on the other, you can appreciate those roles more by naming them.",
            "Options from the mutable sign can soften a fixed sign's commitments, which works well when they are offered gently.",
            "Continuity and adjustment combine here, a fixed and mutable mix that rewards honest check ins.",
            "Balance comes when neither tries to remake the other, with steadiness on one side and flexibility on the other.",
            "A fixed sign's loyalty and a mutable sign's openness can sit together comfortably with a bit of compromise.",
            "You balance each other when the fixed sign holds the long view and the mutable sign handles the surprises.",
            "Expect a gentle push and pull between routine and change, and use it to find a pace that suits you both.",
            "New approaches come easier to a fixed sign with mutable help, and the fixed sign can help the mutable sign follow through.",
            "Digging in meets drifting here, so agreeing on a few shared anchors keeps you connected.",
            "Fixed resolve and mutable curiosity can complement each other, especially when changes come with clear reasons.",
            "Depth from the fixed sign and range from the mutable sign make a useful blend when both are valued.",
            "Stability and flexibility share this pairing, and talking through changes early helps both of you feel at ease.",
          ],
        },
      tail: '{a} brings {aKeywords} energy; {b} brings {bKeywords}. In practice: {aLove}',
    },
    num: {
      mirror: { band: 'Mirror match', body: [
          "{a} and {b} share the same core number, so you instinctively get each other. Watch for competing over the same role.",
          "Reducing to the same core number, {a} and {b} often have instincts that run parallel. Share the spotlight so neither of you feels crowded out.",
          "With {a} and {b} sharing a core number, you tend to understand each other's motives quickly. Bring in fresh views to avoid shared blind spots.",
          "Your Life Paths of {a} and {b} meet at a common core. That familiarity is comforting, and it helps to divide the tasks you both find tedious.",
          "Life Paths {a} and {b} rest on one core number, which can make you feel like kindred spirits. Notice where you both avoid the same challenges.",
          "Because {a} and {b} share a core, you often want similar things from life. Agree on how to take turns when you both reach for the same role.",
          "A shared core number links {a} and {b}, giving you a ready sense of recognition. Celebrate it, and leave room for your individual styles.",
          "Coming from one numerological root, {a} and {b} may finish each other's thoughts. Speak plans aloud anyway, so nothing rests on assumption.",
          "In numerology, {a} and {b} share one core number, a pairing that feels familiar. Your similarities are strengths when you also cheer each other's differences.",
          "Linked through a common core, {a} and {b} tend to share values and pace. It helps to ask now and then what each of you needs that the other might miss.",
          "The pairing of {a} and {b} rests on one shared core number. You may see your own habits in each other, which can be both funny and useful.",
          "Sharing a root number, {a} and {b} often understand each other without explanation. A quick check in still keeps your assumptions honest.",
          "Here {a} meets {b} on the same core number, so harmony can come easily. Balance comes from giving each other space to lead in different areas.",
          "Numerology connects {a} and {b} through a shared core, often a sign of quick rapport. Watch that you do not double up on the same strengths and skip the rest.",
          "When {a} and {b} share a core number, cooperation can feel almost automatic. Use that ease to tackle the things neither of you enjoys.",
          "Your numbers, {a} and {b}, point to the same core theme. Recognizing yourselves in each other can be a gentle prompt for self reflection.",
          "Having {a} and {b} rooted in one core number gives you common ground. Variety tends to come from what each of you brings from outside.",
          "At their core, {a} and {b} carry the same numerological theme. You may reach for similar roles, so naming who handles what keeps things easy.",
          "Since {a} and {b} share a core number, you likely move at a similar rhythm. Look for ways to stretch each other gently beyond the familiar.",
          "A common core joins {a} and {b}, so mutual understanding can arrive early. Keep curiosity alive by asking how each of you sees things differently.",
        ] },
      natural: { band: 'Natural match', body: [
          "{a} and {b} share a core rhythm. Goals and pace tend to line up without much negotiation.",
          "Sitting in the same numerological family, {a} and {b} tend to match pace. Shared plans often come together with little debate.",
          "Life Paths {a} and {b} share a natural rhythm, which makes cooperation feel easy. Keep that ease fresh by trying new things together.",
          "With {a} and {b}, your priorities often line up on their own. That leaves more room for enjoying the time you spend together.",
          "Numerology groups {a} and {b} together, pointing to a shared tempo. You may find that decisions feel simpler when you make them side by side.",
          "Your numbers, {a} and {b}, tend to move in step. Agreement comes naturally, so save your discussions for the questions that matter most.",
          "Between {a} and {b} there is an easy rhythm of shared goals. Small rituals can help you notice and enjoy that harmony.",
          "Belonging to the same group of numbers, {a} and {b} often have instincts that agree. Outside perspectives can add useful contrast.",
          "The pairing of {a} and {b} suggests a common cadence in how you approach life. Teamwork tends to come without much negotiation.",
          "As {a} and {b}, you share an underlying rhythm that makes daily life smooth. Check in now and then so comfort does not become routine.",
          "Linked by a shared rhythm, {a} and {b} tend to want similar things at similar times. That alignment is worth appreciating out loud.",
          "In numerology, {a} and {b} keep a compatible tempo. Your plans can fit together like parts of the same song.",
          "Paired Life Paths {a} and {b} often see goals the same way. Let each of you still bring something personal to the shared picture.",
          "Number {a} works well beside {b} because your rhythms are naturally aligned. Cooperation tends to feel like second nature.",
          "When {a} and {b} meet, a shared sense of timing often appears. Use it to build habits you both enjoy.",
          "There is a natural fit between {a} and {b}, two numbers with a similar beat. You rarely need long negotiations to agree on a direction.",
          "Grouped in the same family, {a} and {b} often share values and pace. Variety can come from exploring each other's individual interests.",
          "For {a} and {b}, a shared rhythm tends to keep things steady. Gratitude for that steadiness helps it stay meaningful.",
          "The numbers {a} and {b} harmonize in numerological tradition. Your goals tend to line up, giving you a comfortable base to build from.",
          "Matching rhythms connect {a} and {b}, so you often move in the same direction. A little novelty keeps that shared path interesting.",
        ] },
      complementary: { band: 'Complementary', body: [
          "{a} and {b} bring different strengths that fit together well. Divide roles clearly and you cover each other.",
          "Distinct talents in {a} and {b} tend to fit well together. Recognizing who is strong where keeps your teamwork smooth.",
          "Life Paths {a} and {b} each cover ground the other may miss. Naming those strengths openly helps you rely on each other.",
          "Between {a} and {b}, different strengths interlock like puzzle pieces. Share the load according to what each of you does best.",
          "Numerology pairs {a} and {b} as a complementary match. What one finds hard, the other may find natural.",
          "With {a} and {b}, your differences tend to support each other. Clear roles let those differences work in your favor.",
          "Qualities in {b} can round out {a}, and the reverse is true as well. Appreciating that exchange keeps it balanced.",
          "The combination of {a} and {b} joins distinct gifts into a capable team. Talk about who takes the lead on which tasks.",
          "Your numbers, {a} and {b}, suggest strengths that complement each other. Together you can handle more than either of you alone.",
          "As {a} and {b}, you approach life differently in ways that tend to help. Curiosity about the other's methods adds to that fit.",
          "Pairing {a} with {b} blends contrasting skills that work well side by side. Credit each other often for what you contribute.",
          "In numerological tradition, {a} and {b} fill each other's gaps. Shared projects can show this balance clearly.",
          "Though {a} and {b} differ, those differences often mesh nicely. A simple division of roles lets each of you shine.",
          "Different but compatible, {a} and {b} tend to cover each other's blind spots. Saying what you need keeps that support flowing.",
          "When {a} works with {b}, distinct strengths combine into something fuller. Respect for each other's style is the key ingredient.",
          "Complementary numbers like {a} and {b} often make a practical team. One may plan while the other acts, or the reverse.",
          "There is a useful contrast between {a} and {b} that tends to work in your favor. Lean on each other where the other feels confident.",
          "The {a} and {b} pairing brings two toolkits to the same table. Sorting tasks by who enjoys them makes cooperation easier.",
          "Linking {a} and {b} combines strengths that rarely overlap, which can be an advantage. Clear communication helps you use it well.",
          "For {a} and {b}, unlike strengths often fit together well. Celebrate the ways the other makes your tasks easier.",
        ] },
      growth: { band: 'Growth match', body: [
          "{a} and {b} have different priorities. It works when you're explicit about needs instead of assuming.",
          "Values can differ quite a bit between {a} and {b}, which makes conversation important. Saying your needs plainly helps both of you feel understood.",
          "Life Paths {a} and {b} tend to set different priorities. Patience and curiosity can turn those differences into shared learning.",
          "Between {a} and {b}, goals may not line up on their own. Regular check ins help you find the overlap and build from there.",
          "Numerology pairs {a} and {b} as a growth match, one that asks for effort. That effort can teach you both a great deal.",
          "With {a} and {b}, your instincts may pull in different directions. Respecting each other's reasons keeps disagreements constructive.",
          "Seen from {b}, the world may look quite different than it does from {a}, and that is a resource. Asking questions before assuming answers helps.",
          "The pairing of {a} and {b} invites you to stretch beyond familiar habits. Small compromises add up to real understanding.",
          "Your numbers, {a} and {b}, suggest contrasting priorities. Clear agreements about the important things leave room for the rest.",
          "As {a} and {b}, you may need to explain yourselves more than other pairs do. That practice can make you both better listeners.",
          "Pairing {a} with {b} brings together different paces and values. Meeting halfway, step by step, can build deep respect.",
          "In numerological tradition, {a} and {b} grow through their differences. Kindness during misunderstandings keeps that growth gentle.",
          "Sometimes {a} and {b} want different things from the same situation. Talking it through openly often reveals a shared aim underneath.",
          "Different priorities shape {a} and {b}, so expectations are worth stating clearly. Clarity tends to ease most friction.",
          "When {a} and {b} meet, each may challenge the other's assumptions. Treat those challenges as invitations to see more.",
          "Growth pairs like {a} and {b} benefit from patience and plain speech. Over time, differences can become familiar and even welcome.",
          "There is a stretch between {a} and {b} that asks both of you to adapt. Celebrating small wins helps the effort feel worthwhile.",
          "The {a} and {b} combination brings contrasting goals together. Shared projects can help you discover where those goals overlap.",
          "Linking {a} and {b} means bridging different ways of deciding what matters. A bit of flexibility from both sides makes the bridge sturdy.",
          "For {a} and {b}, mutual understanding takes some intention. Asking what the other needs makes a real difference.",
        ] },
      tail: 'You ({a}, {aTitle}) bring {aKeywords}. They ({b}, {bTitle}) bring {bKeywords}.',
    },
  },
  report: {
    headings: { core: 'Your core blueprint', emotional: 'Your emotional landscape', seen: 'How others see you', love: 'Love', work: 'Work & money', year: 'This year', growth: 'Your growth edge' },
    positions: ['What supports you', 'What to work on', 'Where this is heading'],
    core: "{first}, you're a {sun} Sun with a Life Path {lifePath} — {lpTitle}. {sunCore} {lpCore}",
    moonUncertain: 'Without a birth time your Moon could be in {signs}, so it is left out here. Your Soul Urge {soulUrge} ({suTitle}) says this: {suCore}',
    or: ' or ',
    moon: 'Your Moon is in {moon}: you process feelings with {moonStyle}. Your Soul Urge {soulUrge} ({suTitle}) adds this: {suCore}',
    rising: 'With {rising} rising, people first meet your {risingStyle}. ',
    noRising: 'Add your birth time to unlock your rising sign. ',
    personality: 'Your Personality number {personality} ({peTitle}) reinforces it — {peKeywords}.',
    love: 'Venus in {venus} means you show affection with {venusStyle}. {sunLove} {lpLove}',
    work: '{sunWork} {lpWork} Saturn in {saturn} shows where discipline pays: bring {saturnStyle} to long-term goals.',
    year: "You're in a Personal Year {year}. {yearText}",
    transitOne: ' Right now {planets} is moving through {sun}, your Sun sign — expect that area of life to feel louder.',
    transitMany: ' Right now {planets} are moving through {sun}, your Sun sign — expect that area of life to feel louder.',
    and: ' and ',
    moonPhase: ' The Moon is {phase}: {phaseText}',
    growth: '{challenge} As a {sun}, also watch for: {shadow}',
  },
  tarot: {
    cards: Object.fromEntries(TAROT_CARDS.map(card => [card.id, { name: card.name, upright: card.upright, reversed: card.reversed }])),
    decks: Object.fromEntries(DECKS.map(d => [d.id, { name: d.name, tagline: d.tagline }])),
    spreads: Object.fromEntries(SPREADS.map(sp => [sp.id, { name: sp.name, time: sp.time, blurb: sp.blurb, positions: sp.positions }])),
    reversedSuffix: ' reversed',
    synthesis: EN_SYNTHESIS,
  },
  notification: { title: 'Personal Day {day} · Moon in {moon}' },
};
