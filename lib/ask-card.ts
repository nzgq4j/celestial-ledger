import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fill } from "@/celestial-atlas/src/i18n/strings";
import {
  setLettering,
  type Lettering,
} from "@/celestial-atlas/src/ask/lettering";
import { STRINGS, shareLocale, type ShareLocale } from "./app-content";

// A shared answer from Ask the Atlas (/ask?a=<1 to 20>&lang=…) turned into what its preview card
// shows. The link holds the answer's number and the language. The question is never typed in the
// app, so there is nothing of it here.

export interface AskQuery {
  a?: string | null;
  lang?: string | null;
}

export interface AskCardContent {
  locale: ShareLocale;
  name: string;
  answer: string;
  title: string;
  read: string;
  openApp: string;
  /** The answer as it is set on the die. */
  lettering: Lettering;
}

/** Widths of Cormorant Garamond 600 capitals in hundredths of the type size (scripts/ask-globe/build.mjs prints them). */
const WIDTHS: Record<string, number> = {
  A: 71,
  B: 58,
  C: 68,
  D: 70,
  E: 55,
  F: 52,
  G: 72,
  H: 76,
  I: 34,
  J: 33,
  K: 65,
  L: 54,
  M: 85,
  N: 73,
  O: 77,
  P: 55,
  Q: 77,
  R: 69,
  S: 51,
  T: 64,
  U: 70,
  V: 66,
  W: 92,
  X: 65,
  Y: 62,
  Z: 60,
  Œ: 93,
  "’": 19,
  "?": 34,
  "¿": 33,
  " ": 23,
  "\u00a0": 23,
};
const width = (line: string) =>
  [...line.normalize("NFD").replace(/\p{M}/gu, "")].reduce(
    (sum, c) => sum + (WIDTHS[c] ?? 90) / 100,
    0,
  );

export function askCardContent(q: AskQuery): AskCardContent | null {
  const locale = shareLocale(q.lang);
  const t = STRINGS[locale].ask;
  if (!/^[1-9]\d?$/.test(q.a ?? "")) return null;
  const answer = t.answers[Number(q.a) - 1];
  if (!answer) return null;
  return {
    locale,
    name: t.name,
    answer,
    title: fill(t.title, { answer }),
    read: t.read,
    openApp: t.openApp,
    lettering: setLettering(answer.toLocaleUpperCase(locale), width),
  };
}

export const askImagePath = (q: AskQuery): string =>
  `/api/og/ask?${new URLSearchParams({ a: q.a ?? "", lang: shareLocale(q.lang) }).toString()}`;

let globe: Promise<string> | null = null;
/** The globe with nothing on its die (celestial-atlas/scripts/ask-globe), as a data URL. */
export function globeArt(): Promise<string> {
  globe ??= readFile(
    path.join(
      process.cwd(),
      "celestial-atlas",
      "share-art",
      "ask",
      "globe.png",
    ),
  ).then((b) => `data:image/png;base64,${b.toString("base64")}`);
  globe.catch(() => {
    globe = null;
  });
  return globe;
}
