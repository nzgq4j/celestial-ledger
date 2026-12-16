import "server-only";
import { EN } from "@/celestial-atlas/src/engine/atlas";
import type { Content } from "@/celestial-atlas/src/engine/content";
import { DE } from "@/celestial-atlas/src/i18n/content/de";
import { ES } from "@/celestial-atlas/src/i18n/content/es";
import { FR } from "@/celestial-atlas/src/i18n/content/fr";
import { en } from "@/celestial-atlas/src/i18n/strings";
import { de } from "@/celestial-atlas/src/i18n/strings.de";
import { es } from "@/celestial-atlas/src/i18n/strings.es";
import { fr } from "@/celestial-atlas/src/i18n/strings.fr";

// The app's reading content and interface text in each language, so the cards rendered on the
// server for shared links show the same words as the cards the app draws on the device.

export const STRINGS = { en, es, fr, de } as const;
export type ShareLocale = keyof typeof STRINGS;
export const CONTENT: Record<ShareLocale, Content> = {
  en: EN,
  es: ES,
  fr: FR,
  de: DE,
};

export const shareLocale = (v: unknown): ShareLocale =>
  typeof v === "string" && v in STRINGS ? (v as ShareLocale) : "en";

/** A YYYY-MM-DD date as a local Date at noon, or null. */
export function noonOf(day: string | null | undefined): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day ?? "");
  if (!m) return null;
  const at = new Date(+m[1], +m[2] - 1, +m[3], 12);
  return at.getMonth() === +m[2] - 1 && at.getDate() === +m[3] ? at : null;
}
