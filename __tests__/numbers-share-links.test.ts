import { describe, expect, it, vi } from "vitest";

const { numbersCardContent, numbersImagePath } =
  await import("@/lib/numbers-card");
const { GET: page } = await import("@/app/numbers/route");
const { GET: image } = await import("@/app/api/og/numbers/route");

const png = async (res: Response) => {
  const b = Buffer.from(await res.arrayBuffer());
  return {
    magic: b.toString("ascii", 1, 4),
    w: b.readUInt32BE(16),
    h: b.readUInt32BE(20),
  };
};

describe("numbers share links", () => {
  it("reads a core number with its title, keywords and whole reading", () => {
    const c = numbersCardContent({ type: "lifePath", n: "1", lang: "en" });
    expect(c).toMatchObject({
      eyebrow: "Numerology · Life Path",
      figures: [{ value: 1 }],
      title: "The Initiator",
      pageTitle: "Life Path 1: The Initiator",
    });
    expect(c?.blocks.map((b) => b.kind)).toEqual([
      "text",
      "text",
      "label",
      "text",
      "label",
      "text",
      "label",
      "text",
    ]);
    expect(
      numbersCardContent({ type: "expression", n: "33", lang: "de" })?.locale,
    ).toBe("de");
  });

  it("reads today's cycles only when the numbers follow from the date", () => {
    // 16 December 2026, Personal Year 9: month 9 + 12 → 3, day 3 + 16 → 1.
    const c = numbersCardContent({
      type: "cycles",
      y: "9",
      m: "3",
      d: "1",
      date: "2026-12-16",
      lang: "en",
    });
    expect(c?.figures.map((f) => f.value)).toEqual([9, 3, 1]);
    expect(c?.title).toBe("December 16, 2026");
    expect(
      numbersCardContent({
        type: "cycles",
        y: "9",
        m: "4",
        d: "1",
        date: "2026-12-16",
      }),
    ).toBeNull();
    expect(
      numbersCardContent({
        type: "cycles",
        y: "9",
        m: "3",
        d: "2",
        date: "2026-12-16",
      }),
    ).toBeNull();
    expect(
      numbersCardContent({
        type: "cycles",
        y: "9",
        m: "3",
        d: "1",
        date: "2026-02-30",
      }),
    ).toBeNull();
  });

  it("reads two Life Paths as the app's compatibility", () => {
    const c = numbersCardContent({
      type: "compat",
      a: "1",
      b: "7",
      lang: "en",
    });
    expect(c).toMatchObject({
      figures: [{ value: 1 }, { value: 7 }],
      joiner: "&",
      title: "Natural match",
      subtitle: "90/100",
    });
  });

  it("reads a day's lucky numbers", () => {
    const q = { type: "lucky", v: "9-14-18-23-32-36", date: "2027-01-07" };
    const c = numbersCardContent({ ...q, lang: "en" });
    expect(c).toMatchObject({
      eyebrow: "Numerology · Lucky numbers",
      title: "January 7, 2027",
      pageTitle: "My lucky numbers: 9 · 14 · 18 · 23 · 32 · 36",
    });
    expect(c?.figures.map((f) => f.value)).toEqual([9, 14, 18, 23, 32, 36]);
    expect(numbersImagePath({ ...q, lang: "en" })).toBe(
      "/api/og/numbers?type=lucky&date=2027-01-07&v=9-14-18-23-32-36&lang=en",
    );
    for (const v of [
      "9-14-18-23-32",
      "9-14-18-23-32-36-40",
      "9-14-18-23-32-50",
      "0-14-18-23-32-36",
      "9-9-18-23-32-36",
      "14-9-18-23-32-36",
      "9-14-18-23-32-x",
      "",
    ])
      expect(numbersCardContent({ ...q, v })).toBeNull();
    expect(numbersCardContent({ ...q, date: "2027-02-30" })).toBeNull();
  });

  it("refuses numbers the app cannot produce", () => {
    for (const q of [
      { type: "lifePath", n: "10" },
      { type: "lifePath", n: "0" },
      { type: "birthday", n: "33" },
      { type: "lifePath", n: "1x" },
      { type: "compat", a: "1", b: "12" },
      { type: "cycles", y: "11", m: "2", d: "9", date: "2026-12-16" },
      { type: "nope", n: "1" },
    ])
      expect(numbersCardContent(q)).toBeNull();
  });

  it("serves a page whose preview is the numbers card, not indexed", async () => {
    const q = { type: "compat", a: "1", b: "7", lang: "en" };
    const res = await page(
      new Request(
        "https://www.celestialatlas.app/numbers?type=compat&a=1&b=7&lang=en",
      ),
    );
    const html = await res.text();
    expect(html).toContain(
      `https://www.celestialatlas.app${numbersImagePath(q).replaceAll("&", "&amp;")}`,
    );
    expect(html).toContain('name="robots" content="noindex"');
    expect(html).toContain("Life Paths 1 &amp; 7: Natural match");
    const bad = await page(
      new Request("https://www.celestialatlas.app/numbers?tab=cycles"),
    );
    expect(bad.status).toBe(308);
    expect(bad.headers.get("location")).toBe(
      "https://www.celestialatlas.app/m/numbers?tab=cycles",
    );
  });

  it("is not caught by the redirect for old app addresses", async () => {
    const { default: config } = await import("@/next.config");
    const sources = ((await config.redirects?.()) ?? []).map((r) => r.source);
    expect(sources).not.toContain("/numbers/:path*");
    expect(sources).toContain("/numbers/:path+");
  });

  it("renders the landscape and portrait cards", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const wide = await png(
      await image(
        new Request("https://x/api/og/numbers?type=lifePath&n=11&lang=fr"),
      ),
    );
    const tall = await png(
      await image(
        new Request(
          "https://x/api/og/numbers?type=cycles&y=9&m=3&d=1&date=2026-12-16&lang=es&format=portrait",
        ),
      ),
    );
    const lucky = "type=lucky&v=9-14-18-23-32-36&date=2027-01-07&lang=fr";
    const six = await png(
      await image(new Request(`https://x/api/og/numbers?${lucky}`)),
    );
    const missing = await image(
      new Request("https://x/api/og/numbers?type=lifePath&n=10"),
    );
    vi.unstubAllGlobals();
    expect(wide).toEqual({ magic: "PNG", w: 1200, h: 630 });
    expect(six).toEqual({ magic: "PNG", w: 1200, h: 630 });
    expect(tall).toEqual({ magic: "PNG", w: 1000, h: 1500 });
    expect(missing.status).toBe(404);
  });
});
