import { describe, expect, it } from "vitest";
import { motifSvg, personalYearCardRequest } from "@/lib/personal-year-card";

const req = (q: string) =>
  personalYearCardRequest(
    new URL(`https://www.celestialatlas.app/api/og/personal-year?${q}`),
  );

describe("Personal Year share card requests", () => {
  it("accepts a campaign year, a number from 1 to 9 and a known format", () => {
    for (const f of ["square", "portrait", "story", "pinterest", "landscape"])
      expect(req(`year=2027&n=7&format=${f}`)).toMatchObject({
        n: 7,
        format: f,
        card: { title: "Reflection & Discovery" },
      });
    expect(req("year=2027&n=1")?.format).toBe("landscape");
  });

  it("gives the general card when no number is asked for", () => {
    expect(req("year=2027&format=square")).toMatchObject({
      n: null,
      card: { title: "Discover Your 2027 Personal Year" },
    });
  });

  it("refuses master numbers, other years, other formats and anything else", () => {
    for (const q of [
      "year=2027&n=11",
      "year=2027&n=22",
      "year=2027&n=0",
      "year=2027&n=7.5",
      "year=2027&n=abc",
      "year=2030&n=7",
      "year=2027&n=7&format=huge",
      "n=7",
    ])
      expect(req(q)).toBeNull();
  });

  it("draws nine distinct motifs as self-contained SVG", () => {
    const all = ([1, 2, 3, 4, 5, 6, 7, 8, 9] as const).map(motifSvg);
    expect(new Set(all).size).toBe(9);
    for (const s of all) {
      expect(s.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(
        true,
      );
      expect(s).not.toMatch(/href|<image|<script|NaN/);
    }
  });
});
