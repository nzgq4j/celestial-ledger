import { afterEach, describe, expect, it, vi } from "vitest";
import {
  EVENT_ICONS,
  SHIELD_COLORS,
  STARTER_COLORS,
  eventIcon,
  starterIcon,
} from "@/celestial-atlas/src/ui/shieldArt";

const event = {
  names: {
    en: "Launch Night",
    es: "Noche de lanzamiento",
    fr: "Soirée de lancement",
    de: "Startnacht",
  },
  blurbs: {
    en: "You were there.",
    es: "Estuviste allí.",
    fr: "Vous y étiez.",
    de: "Du warst dabei.",
  },
  icon: "sparkles",
  color: "teal",
};
const maybeSingle = vi.fn();
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle }) }) }),
  }),
}));

const { badgeCardContent, cardImagePath, medalArt } =
  await import("@/lib/badge-card");
const { GET: page } = await import("@/app/badge/route");
const { GET: image } = await import("@/app/api/og/badge/route");

afterEach(() => vi.clearAllMocks());

describe("badge share links", () => {
  it("turns a starter badge link into the card's text, in the link's language", async () => {
    const c = await badgeCardContent({
      b: "first_light",
      d: "2026-12-15",
      lang: "es",
    });
    expect(c?.name).toBe("Primera Luz");
    expect(c?.date).toContain("15");
    expect(c?.color).toBe("gold");
    expect(c?.icon.startsWith("data:image/svg+xml")).toBe(true);
    expect(
      await badgeCardContent({ b: "first_light", d: "2026-12-15", lang: "xx" }),
    ).toMatchObject({ locale: "en", name: "First Light" });
  });

  it("looks up event badges and refuses links that name no badge", async () => {
    const c = await badgeCardContent(
      { b: "event:launch_night", d: "2026-12-15", lang: "de" },
      async () => event,
    );
    expect(c).toMatchObject({ name: "Startnacht", color: "teal" });
    expect(
      await badgeCardContent(
        { b: "event:nope", d: "2026-12-15" },
        async () => null,
      ),
    ).toBeNull();
    expect(
      await badgeCardContent({ b: "event:x", d: "2026-12-15" }, async () => ({
        ...event,
        icon: "skull",
      })),
    ).toBeNull();
    expect(
      await badgeCardContent({ b: "not_a_badge", d: "2026-12-15" }),
    ).toBeNull();
    expect(
      await badgeCardContent({ b: "first_light", d: "yesterday" }),
    ).toBeNull();
    expect(
      cardImagePath({ b: "first_light", d: "2026-12-15", lang: "en" }),
    ).toBe("/api/og/badge?b=first_light&d=2026-12-15&lang=en");
  });

  it("serves a page whose link preview is the card, with nothing personal and no indexing", async () => {
    const res = await page(
      new Request(
        "https://www.celestialatlas.app/badge?b=first_light&d=2026-12-15&lang=en",
      ),
    );
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain(
      '<meta property="og:image" content="https://www.celestialatlas.app/api/og/badge?b=first_light&amp;d=2026-12-15&amp;lang=en">',
    );
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    expect(html).toContain('name="robots" content="noindex"');
    expect(html).toContain("First Light badge");
    const bad = await page(
      new Request(
        "https://www.celestialatlas.app/badge?b=%3Cscript%3E&d=2026-12-15",
      ),
    );
    expect(bad.status).toBe(302);
  });

  it("has a drawn medal for every starter badge and every event icon and colour", async () => {
    for (const [id, color] of Object.entries(STARTER_COLORS))
      expect(await medalArt(starterIcon(id)!, color), id).toMatch(
        /^data:image\/png;base64,/,
      );
    for (const icon of EVENT_ICONS)
      for (const color of SHIELD_COLORS)
        expect(
          await medalArt(eventIcon(icon), color),
          `${icon} ${color}`,
        ).not.toBeNull();
    expect(await medalArt("unknown", "gold")).toBeNull();
  });

  it("renders the event card image from the database row", async () => {
    maybeSingle.mockResolvedValue({ data: event, error: null });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const res = await image(
      new Request(
        "https://www.celestialatlas.app/api/og/badge?b=event:launch_night&d=2026-12-15&lang=en",
      ),
    );
    vi.unstubAllGlobals();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/png");
    const png = Buffer.from(await res.arrayBuffer());
    expect(png.toString("ascii", 1, 4)).toBe("PNG");
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
    const missing = await image(
      new Request(
        "https://www.celestialatlas.app/api/og/badge?b=nope&d=2026-12-15",
      ),
    );
    expect(missing.status).toBe(404);
  });
});

describe("every badge has a share card", () => {
  it("resolves each badge in each language, with its icon and colour", async () => {
    const { BADGE_IDS } = await import("@/celestial-atlas/src/state/badges");
    for (const lang of ["en", "es", "fr", "de"])
      for (const b of BADGE_IDS) {
        const c = await badgeCardContent({ b, d: "2026-12-18", lang });
        expect(c, `${b} ${lang}`).not.toBeNull();
        expect(c!.icon.startsWith("data:image/svg+xml")).toBe(true);
        expect(c!.name.length).toBeGreaterThan(0);
      }
  });
});
