import { describe, expect, it, vi } from "vitest";

const { tarotCardContent, tarotImagePath, cardArt } =
  await import("@/lib/tarot-card");
const { GET: page } = await import("@/app/tarot/route");
const { GET: image } = await import("@/app/api/og/tarot/route");

const png = async (res: Response) => {
  const b = Buffer.from(await res.arrayBuffer());
  return {
    magic: b.toString("ascii", 1, 4),
    w: b.readUInt32BE(16),
    h: b.readUInt32BE(20),
  };
};

describe("tarot share links", () => {
  it("names the spread, deck and each card in its position, in the link's language", () => {
    const c = tarotCardContent({
      spread: "ppf",
      deck: "cat",
      cards: "major-0,cups-3r,swords-10",
      lang: "es",
    });
    expect(c).toMatchObject({
      spread: "Pasado, presente y futuro",
      deck: "Gatos de Cuento",
    });
    expect(c?.cards.map((x) => [x.position, x.reversed])).toEqual([
      ["Pasado", false],
      ["Presente", true],
      ["Futuro", false],
    ]);
    expect(c?.cards[1].orientation).toBe("Invertida");
  });

  it("refuses links that do not match the spread", () => {
    expect(
      tarotCardContent({ spread: "ppf", deck: "cat", cards: "major-0,cups-3" }),
    ).toBeNull();
    expect(
      tarotCardContent({
        spread: "ppf",
        deck: "cat",
        cards: "major-0,major-0,cups-3",
      }),
    ).toBeNull();
    expect(
      tarotCardContent({
        spread: "ppf",
        deck: "nope",
        cards: "major-0,cups-3,cups-4",
      }),
    ).toBeNull();
    expect(
      tarotCardContent({ spread: "daily", deck: "cat", cards: "../etc" }),
    ).toBeNull();
    expect(
      tarotCardContent({ spread: "daily", deck: "cat", cards: "major-99" }),
    ).toBeNull();
  });

  it("reads the deck's art and nothing outside it", async () => {
    expect(await cardArt("comic", "major-0")).toMatch(
      /^data:image\/svg\+xml;base64,/,
    );
    for (const painted of ["traditional", "provencal", "techno", "cat"])
      expect(await cardArt(painted, "major-0")).toMatch(
        /^data:image\/jpeg;base64,/,
      );
    expect(await cardArt("..", "major-0")).toBeNull();
    expect(await cardArt("cat", "../x")).toBeNull();
  });

  it("serves a page whose preview is the reading card, not indexed", async () => {
    const q = {
      spread: "daily",
      deck: "traditional",
      cards: "major-17",
      lang: "en",
    };
    const res = await page(
      new Request(
        `https://www.celestialatlas.app/tarot?spread=daily&deck=traditional&cards=major-17&lang=en`,
      ),
    );
    const html = await res.text();
    expect(html).toContain(
      `https://www.celestialatlas.app${tarotImagePath(q).replaceAll("&", "&amp;")}`,
    );
    expect(html).toContain('name="robots" content="noindex"');
    expect(html).toContain("Daily Draw tarot reading");
    const bad = await page(
      new Request(
        "https://www.celestialatlas.app/tarot?spread=daily&deck=cat&cards=x",
      ),
    );
    expect(bad.status).toBe(308);
    expect(bad.headers.get("location")).toBe(
      "https://www.celestialatlas.app/m/tarot?spread=daily&deck=cat&cards=x",
    );
  });

  it("is not caught by the redirect for old app addresses", async () => {
    const { default: config } = await import("@/next.config");
    const rules = (await config.redirects?.()) ?? [];
    const sources = rules.map((r) => r.source);
    expect(sources).not.toContain("/tarot/:path*");
    expect(sources).toContain("/tarot/:path+");
    expect(sources).toContain("/stars/:path*");
  });

  it("renders the landscape and portrait cards", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const wide = await png(
      await image(
        new Request(
          "https://x/api/og/tarot?spread=ppf&deck=cat&cards=major-0,cups-3r,swords-10&lang=en",
        ),
      ),
    );
    const tall = await png(
      await image(
        new Request(
          "https://x/api/og/tarot?spread=daily&deck=comic&cards=major-13r&lang=de&format=portrait",
        ),
      ),
    );
    vi.unstubAllGlobals();
    expect(wide).toEqual({ magic: "PNG", w: 1200, h: 630 });
    expect(tall).toEqual({ magic: "PNG", w: 1000, h: 1500 });
  });
});
