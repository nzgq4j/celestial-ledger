import { describe, expect, it, vi } from "vitest";

const { horoscopeCardContent, horoscopeImagePath, constellationSvg } =
  await import("@/lib/horoscope-card");
const { GET: page } = await import("@/app/horoscope/route");
const { GET: image } = await import("@/app/api/og/horoscope/route");

const png = async (res: Response) => {
  const b = Buffer.from(await res.arrayBuffer());
  return {
    magic: b.toString("ascii", 1, 4),
    w: b.readUInt32BE(16),
    h: b.readUInt32BE(20),
  };
};

describe("horoscope share links", () => {
  it("names the sign, period and date in the link's language", () => {
    expect(
      horoscopeCardContent({
        sign: "leo",
        period: "daily",
        d: "2026-12-15",
        lang: "fr",
      }),
    ).toMatchObject({
      name: "Lion",
      kind: "Horoscope du jour",
      date: "mardi 15 décembre",
      title: "Horoscope Lion",
    });
    expect(
      horoscopeCardContent({
        sign: "pisces",
        period: "weekly",
        d: "2026-12-14",
        lang: "en",
      }),
    ).toMatchObject({
      name: "Pisces",
      date: "Week of December 14",
      kind: "Weekly horoscope",
    });
  });

  it("refuses monthly, unknown signs and bad dates", () => {
    expect(
      horoscopeCardContent({ sign: "leo", period: "monthly", d: "2026-12-15" }),
    ).toBeNull();
    expect(
      horoscopeCardContent({
        sign: "ophiuchus",
        period: "daily",
        d: "2026-12-15",
      }),
    ).toBeNull();
    expect(
      horoscopeCardContent({ sign: "leo", period: "daily", d: "soon" }),
    ).toBeNull();
  });

  it("draws the constellation as SVG", () => {
    const svg = constellationSvg("leo", 430, 358);
    expect(svg).toContain("<line");
    expect(svg).toContain("<circle");
  });

  it("serves a page whose link preview is the card, not indexed", async () => {
    const res = await page(
      new Request(
        "https://www.celestialatlas.app/horoscope?sign=leo&period=daily&d=2026-12-15&lang=en",
      ),
    );
    const html = await res.text();
    expect(html).toContain(
      `content="https://www.celestialatlas.app${horoscopeImagePath({ sign: "leo", period: "daily", d: "2026-12-15", lang: "en" }).replaceAll("&", "&amp;")}"`,
    );
    expect(html).toContain('name="robots" content="noindex"');
    expect(html).toContain("Leo horoscope");
    const bad = await page(
      new Request(
        "https://www.celestialatlas.app/horoscope?sign=leo&period=monthly&d=2026-12-15",
      ),
    );
    expect(bad.status).toBe(302);
  });

  it("renders the landscape and portrait cards", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const wide = await png(
      await image(
        new Request(
          "https://x/api/og/horoscope?sign=leo&period=daily&d=2026-12-15&lang=en",
        ),
      ),
    );
    const tall = await png(
      await image(
        new Request(
          "https://x/api/og/horoscope?sign=leo&period=weekly&d=2026-12-14&lang=de&format=portrait",
        ),
      ),
    );
    vi.unstubAllGlobals();
    expect(wide).toEqual({ magic: "PNG", w: 1200, h: 630 });
    expect(tall).toEqual({ magic: "PNG", w: 1000, h: 1500 });
    expect(
      (
        await image(
          new Request(
            "https://x/api/og/horoscope?sign=leo&period=monthly&d=2026-12-15",
          ),
        )
      ).status,
    ).toBe(404);
  });
});
