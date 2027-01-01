import fs from "node:fs";
import { describe, expect, it, vi } from "vitest";

const { askCardContent } = await import("@/lib/ask-card");
const { GET: page } = await import("@/app/ask/route");
const { GET: image } = await import("@/app/api/og/ask/route");
const { askShareUrl } = await import("@/celestial-atlas/src/ui/sharePageUrl");

const SITE = "https://www.celestialatlas.app";
const png = async (res: Response) => {
  const b = Buffer.from(await res.arrayBuffer());
  return {
    magic: b.toString("ascii", 1, 4),
    w: b.readUInt32BE(16),
    h: b.readUInt32BE(20),
  };
};

describe("Ask the Atlas share links", () => {
  it("names the answer in the link's language", () => {
    expect(askShareUrl(0, "en")).toBe(`${SITE}/ask?a=1&lang=en`);
    expect(askCardContent({ a: "1", lang: "en" })?.answer).toBe(
      "The sky looks bright",
    );
    expect(askCardContent({ a: "20", lang: "de" })?.answer).toBe(
      "Sprich mit Freunden darüber",
    );
  });

  it("sets every answer on the die at a readable size", () => {
    for (const lang of ["en", "es", "fr", "de"])
      for (let a = 1; a <= 20; a++) {
        const c = askCardContent({ a: String(a), lang });
        expect(c?.lettering.size, c?.answer).toBeGreaterThan(75);
      }
  });

  it("refuses anything but an answer's number", () => {
    for (const a of [null, "", "0", "21", "1.5", "x", "-1", "001"])
      expect(askCardContent({ a })).toBeNull();
  });

  it("serves a page whose preview is the answer, not indexed", async () => {
    const res = await page(new Request(`${SITE}/ask?a=8&lang=en`));
    const html = await res.text();
    expect(html).toContain("The Atlas says: A door is opening");
    expect(html).toContain(`${SITE}/api/og/ask?a=8&amp;lang=en`);
    expect(html).toContain('name="robots" content="noindex"');
    expect(html).toContain('href="/m/ask?lang=en"');
    const bare = await page(new Request(`${SITE}/ask`));
    expect(bare.headers.get("location")).toBe(`${SITE}/m/ask`);
  });

  it("renders the landscape and portrait cards", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const wide = await png(
      await image(new Request("https://x/api/og/ask?a=4&lang=en")),
    );
    const tall = await png(
      await image(
        new Request("https://x/api/og/ask?a=4&lang=fr&format=portrait"),
      ),
    );
    vi.unstubAllGlobals();
    expect(wide).toEqual({ magic: "PNG", w: 1200, h: 630 });
    expect(tall).toEqual({ magic: "PNG", w: 1000, h: 1500 });
    expect((await image(new Request("https://x/api/og/ask?a=99"))).status).toBe(
      404,
    );
  });

  it("is claimed by the Android app and carried into the server build", async () => {
    const manifest = fs.readFileSync(
      "celestial-atlas/android/app/src/main/AndroidManifest.xml",
      "utf8",
    );
    expect(manifest).toContain('android:path="/ask"');
    const { default: config } = await import("@/next.config");
    expect(config.outputFileTracingIncludes?.["/api/og/ask"]).toEqual([
      "./celestial-atlas/share-art/ask/*.png",
    ]);
  });
});
