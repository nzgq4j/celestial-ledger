import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { PRIVATE_PATHS } from "@/lib/private-paths";

describe("sitemap", () => {
  it("lists no admin, BlueDeck, API or member addresses", () => {
    const paths = sitemap().map((e) => new URL(e.url).pathname);
    for (const path of paths)
      for (const p of PRIVATE_PATHS) {
        expect(path === p || path.startsWith(`${p}/`)).toBe(false);
      }
    expect(paths).not.toContain("/deck");
    expect(paths).not.toContain("/m/bluesky");
    expect(paths).toContain("/reading-room");
  });

  it("asks crawlers to keep out of the admin screens", () => {
    const rules = robots().rules;
    const disallow = (Array.isArray(rules) ? rules[0] : rules).disallow;
    expect(disallow).toEqual(
      expect.arrayContaining(["/deck", "/m/bluesky", "/api/"]),
    );
  });
});
