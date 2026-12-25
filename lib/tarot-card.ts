import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fill, en } from "@/celestial-atlas/src/i18n/strings";
import { es } from "@/celestial-atlas/src/i18n/strings.es";
import { fr } from "@/celestial-atlas/src/i18n/strings.fr";
import { de } from "@/celestial-atlas/src/i18n/strings.de";
import {
  cardsIn,
  spreadsIn,
  synthesisIn,
} from "@/celestial-atlas/src/engine/localize";
import { synthesizeReading } from "@/celestial-atlas/src/engine/tarotSynthesis";
import { CONTENT } from "./app-content";
import {
  TAROT_CARD_NAMES,
  TAROT_DECK_NAMES,
  TAROT_ORIENTATION,
  TAROT_SPREADS,
  type TarotLocale,
} from "@/celestial-atlas/src/ui/tarotNames";

// A shared tarot link (/tarot?spread=…&deck=…&cards=…&lang=…) turned into what its preview card
// shows: the spread, the deck, each drawn card with its position, and "Reading it together",
// made by the app's own synthesis so it matches the card drawn on the device. The link holds
// only the spread, deck, card ids (with "r" for reversed) and language; nothing personal.

const TABLES = { en, es, fr, de } as const;
const isLocale = (v: unknown): v is TarotLocale =>
  typeof v === "string" && v in TABLES;

export interface TarotCardQuery {
  spread?: string | null;
  deck?: string | null;
  cards?: string | null;
  lang?: string | null;
}

export interface TarotDrawn {
  id: string;
  reversed: boolean;
  position: string;
  name: string;
  orientation: string;
}

export interface TarotCardContent {
  locale: TarotLocale;
  spreadId: string;
  deckId: string;
  spread: string;
  deck: string;
  cards: TarotDrawn[];
  eyebrow: string;
  title: string;
  text: string;
  read: string;
  openApp: string;
  cardsHeading: string;
  togetherHeading: string;
  /** "Reading it together", as paragraphs. */
  together: string[];
}

export function tarotCardContent(q: TarotCardQuery): TarotCardContent | null {
  const locale: TarotLocale = isLocale(q.lang) ? q.lang : "en";
  const spread = TAROT_SPREADS[locale][q.spread ?? ""];
  const deck = TAROT_DECK_NAMES[locale][q.deck ?? ""];
  if (!spread || !deck || !q.cards || q.cards.length > 400) return null;
  const parts = q.cards.split(",");
  if (parts.length !== spread.positions.length) return null;
  const seen = new Set<string>();
  const names = TAROT_CARD_NAMES[locale];
  const o = TAROT_ORIENTATION[locale];
  const cards: TarotDrawn[] = [];
  for (const [i, part] of parts.entries()) {
    const m = /^([a-z]+-\d{1,2})(r?)$/.exec(part);
    if (!m || !names[m[1]] || seen.has(m[1])) return null;
    seen.add(m[1]);
    cards.push({
      id: m[1],
      reversed: m[2] === "r",
      position: spread.positions[i],
      name: names[m[1]],
      orientation: m[2] === "r" ? o.reversed : o.upright,
    });
  }
  const t = TABLES[locale].shareTarot;
  const content = CONTENT[locale];
  const byId = new Map(cardsIn(content).map((c) => [c.id, c]));
  const positions = spreadsIn(content).find(
    (x) => x.id === q.spread,
  )!.positions;
  const together = synthesizeReading(
    cards.map((c, i) => ({
      card: byId.get(c.id)!,
      reversed: c.reversed,
      position: positions[i],
    })),
    q.spread!,
    synthesisIn(content),
  );
  return {
    locale,
    spreadId: q.spread!,
    deckId: q.deck!,
    spread: spread.name,
    deck,
    cards,
    eyebrow: t.eyebrow,
    title: fill(t.title, { spread: spread.name }),
    text: fill(t.text, { spread: spread.name }),
    read: t.read,
    openApp: t.openApp,
    cardsHeading: t.cards,
    togetherHeading: TABLES[locale].tarot.together,
    together,
  };
}

/**
 * Where a deck's art can be: drawn decks are the app's own SVG files, painted decks have small
 * JPEG copies, because next/og cannot draw the WebP files the app shows.
 */
const ART_FILES = [
  ["src/assets/cards", "svg", "image/svg+xml"],
  ["share-art", "jpg", "image/jpeg"],
] as const;

/** The deck's art for a card (a file from the app) as a data URL, or null when it cannot be read. */
export async function cardArt(
  deckId: string,
  cardId: string,
): Promise<string | null> {
  if (!/^[a-z]+$/.test(deckId) || !/^[a-z]+-\d{1,2}$/.test(cardId)) return null;
  for (const [dir, ext, type] of ART_FILES) {
    try {
      const file = await readFile(
        path.join(
          process.cwd(),
          "celestial-atlas",
          dir,
          deckId,
          `${cardId}.${ext}`,
        ),
      );
      return `data:${type};base64,${file.toString("base64")}`;
    } catch {
      // Not there: try the next place.
    }
  }
  return null;
}

export function tarotImagePath(q: TarotCardQuery, format?: "portrait"): string {
  const p = new URLSearchParams();
  for (const k of ["spread", "deck", "cards", "lang"] as const)
    if (q[k]) p.set(k, q[k]!);
  if (format) p.set("format", format);
  return `/api/og/tarot?${p.toString()}`;
}
