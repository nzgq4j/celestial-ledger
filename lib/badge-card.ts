import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { SupabaseClient } from "@supabase/supabase-js";
import { fill, en } from "@/celestial-atlas/src/i18n/strings";
import { es } from "@/celestial-atlas/src/i18n/strings.es";
import { fr } from "@/celestial-atlas/src/i18n/strings.fr";
import { de } from "@/celestial-atlas/src/i18n/strings.de";
import {
  EVENT_ICONS,
  SHIELD_COLORS,
  STARTER_COLORS,
  eventIcon,
  medalName,
  starterIcon,
  type EventIcon,
  type ShieldColor,
} from "@/celestial-atlas/src/ui/shieldArt";
import { createAdminClient } from "@/lib/supabase/admin";

// A shared badge link (/badge?b=…&d=…&lang=…) turned into what its card shows.
// The same text and art the app draws on the device; nothing personal.

const TABLES = { en, es, fr, de } as const;
export type CardLocale = keyof typeof TABLES;

export interface BadgeCardContent {
  locale: CardLocale;
  name: string;
  desc: string;
  /** "Earned December 15, 2026", in the card's language. */
  date: string;
  eyebrow: string;
  /** "First Light badge". */
  title: string;
  /** "I earned the First Light badge on Celestial Atlas." */
  text: string;
  openApp: string;
  /** An ionicons data URL. */
  icon: string;
  color: ShieldColor;
}

export interface BadgeCardQuery {
  b?: string | null;
  d?: string | null;
  lang?: string | null;
}

const isLocale = (v: unknown): v is CardLocale =>
  typeof v === "string" && v in TABLES;

/** Resolve a badge link to the card's content, or null when it names no badge. */
export async function badgeCardContent(
  q: BadgeCardQuery,
  loadEvent: (id: string) => Promise<EventRow | null> = loadEventFromDatabase,
): Promise<BadgeCardContent | null> {
  const locale: CardLocale = isLocale(q.lang) ? q.lang : "en";
  const s = TABLES[locale].badges;
  const ref = q.b ?? "";
  const day = q.d ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const at = new Date(`${day}T12:00:00Z`);
  if (Number.isNaN(at.getTime())) return null;
  const date = fill(s.earnedOn, {
    date: at.toLocaleDateString(locale, {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    }),
  });

  let name: string, desc: string, icon: string, color: ShieldColor;
  const event = /^event:([a-z][a-z0-9_]{1,39})$/.exec(ref);
  if (event) {
    const row = await loadEvent(event[1]);
    if (
      !row ||
      !(EVENT_ICONS as readonly string[]).includes(row.icon) ||
      !(SHIELD_COLORS as readonly string[]).includes(row.color)
    )
      return null;
    name = row.names[locale] ?? row.names.en;
    desc = row.blurbs[locale] ?? row.blurbs.en;
    if (!name || !desc) return null;
    icon = eventIcon(row.icon as EventIcon);
    color = row.color as ShieldColor;
  } else {
    const item = (s.items as Record<string, { name: string; desc: string }>)[
      ref
    ];
    const starter = starterIcon(ref);
    if (!item || !starter) return null;
    name = item.name;
    desc = item.desc;
    icon = starter;
    color = STARTER_COLORS[ref];
  }
  return {
    locale,
    name,
    desc,
    date,
    eyebrow: s.shareEyebrow,
    title: fill(s.shareTitle, { name }),
    text: fill(s.shareText, { name }),
    openApp: s.shareOpenApp,
    icon,
    color,
  };
}

export interface EventRow {
  names: Record<string, string>;
  blurbs: Record<string, string>;
  icon: string;
  color: string;
}

async function loadEventFromDatabase(id: string): Promise<EventRow | null> {
  // The generated database types predate the badge tables, so this query is untyped.
  const db = createAdminClient() as unknown as SupabaseClient;
  const { data, error } = await db
    .from("atlas_badge_events")
    .select("names,blurbs,icon,color")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("badge event lookup failed");
  return (data as EventRow | null) ?? null;
}

/** The badge as a metal medal (drawn ahead by scripts/badge-medals.mjs) as a data URL, or null when it cannot be read. */
export async function medalArt(
  icon: string,
  color: ShieldColor,
): Promise<string | null> {
  const name = medalName(icon, color);
  if (!name) return null;
  try {
    const file = await readFile(
      path.join(
        process.cwd(),
        "celestial-atlas",
        "share-art",
        "badges",
        `${name}.png`,
      ),
    );
    return `data:image/png;base64,${file.toString("base64")}`;
  } catch {
    return null;
  }
}

/** Query string of the card image for a badge link (same parameters). */
export function cardImagePath(q: BadgeCardQuery): string {
  const p = new URLSearchParams();
  if (q.b) p.set("b", q.b);
  if (q.d) p.set("d", q.d);
  if (q.lang) p.set("lang", q.lang);
  return `/api/og/badge?${p.toString()}`;
}
