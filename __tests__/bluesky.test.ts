import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MAX_ALT,
  MAX_GRAPHEMES,
  byteLength,
  detectFacets,
  fitText,
  graphemes,
  jwtExpiry,
  publishPost,
  serviceUrl,
  textProblem,
  type Db,
} from "@/lib/bluesky";
import {
  GAP_MS,
  NUMBER_SUBJECTS,
  POOLS,
  SIGNS,
  PLAN_DAYS,
  TAROT_CARDS,
  TAROT_DECKS,
  currentRound,
  draftFor,
  draftHoroscope,
  draftNumerology,
  draftTarot,
  planDays,
  pickFrom,
  pickSigns,
  planSlots,
  rotationKey,
  settingsOf,
  subjectFor,
} from "@/lib/bluesky-plan";

const seq = (...xs: number[]) => {
  let i = 0;
  return () => xs[i++ % xs.length];
};

describe("Bluesky text", () => {
  it("counts graphemes and checks limits", () => {
    expect(graphemes("♈ Aries")).toBe(7);
    expect(textProblem(" ")).toBe("empty");
    expect(textProblem("a".repeat(MAX_GRAPHEMES))).toBeNull();
    expect(textProblem("a".repeat(MAX_GRAPHEMES + 1))).toBe("too_long");
  });

  it("finds links, labelled links and tags with byte offsets", () => {
    const text =
      "♈ Aries\n\nFull reading: celestialatlas.app\n\n#Aries #astrology #2026";
    const facets = detectFacets(text, [
      {
        label: "celestialatlas.app",
        uri: "https://www.celestialatlas.app/horoscope?sign=aries",
      },
    ]);
    expect(facets).toHaveLength(3);
    const [link, aries, astrology] = facets;
    const enc = Buffer.from(text, "utf8");
    expect(
      enc.subarray(link.index.byteStart, link.index.byteEnd).toString(),
    ).toBe("celestialatlas.app");
    expect(link.features[0]).toEqual({
      $type: "app.bsky.richtext.facet#link",
      uri: "https://www.celestialatlas.app/horoscope?sign=aries",
    });
    expect(
      enc.subarray(aries.index.byteStart, aries.index.byteEnd).toString(),
    ).toBe("#Aries");
    expect(astrology.features[0]).toEqual({
      $type: "app.bsky.richtext.facet#tag",
      tag: "astrology",
    });
  });

  it("finds plain addresses without trailing punctuation", () => {
    const [f] = detectFacets("See https://www.celestialatlas.app/support.");
    expect(f.features[0]).toMatchObject({
      uri: "https://www.celestialatlas.app/support",
    });
  });

  it("fits text by sentences, then words", () => {
    const t =
      "First sentence here. Second sentence is longer than the first. Third.";
    expect(fitText(t, 200)).toBe(t);
    expect(fitText(t, 30)).toBe("First sentence here.");
    expect(
      fitText("one two three four five six seven eight nine ten", 30),
    ).toBe("one two three four five six…");
    expect(fitText("short words only", 0)).toBe("");
  });
});

describe("Bluesky sessions", () => {
  it("reads a JWT expiry", () => {
    const jwt = `x.${Buffer.from(JSON.stringify({ exp: 1_800_000_000 })).toString("base64url")}.y`;
    expect(jwtExpiry(jwt)).toBe(1_800_000_000_000);
    expect(jwtExpiry("not a jwt")).toBe(0);
  });

  it("accepts only plain https server origins", () => {
    expect(serviceUrl(undefined)).toBe("https://bsky.social");
    expect(serviceUrl("https://pds.example.com/")).toBe(
      "https://pds.example.com",
    );
    expect(serviceUrl("http://pds.example.com")).toBeNull();
    expect(serviceUrl("https://user:pw@pds.example.com")).toBeNull();
    expect(serviceUrl("https://pds.example.com/xrpc")).toBeNull();
  });
});

describe("Bluesky publishing", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("uploads the card and creates a post record with facets, alt text and aspect ratio", async () => {
    const exp = Math.floor(Date.now() / 1000) + 3600;
    const session = {
      service: "https://bsky.social",
      did: "did:plc:test",
      handle: "celestialatlas.app",
      accessJwt: `x.${Buffer.from(JSON.stringify({ exp })).toString("base64url")}.y`,
      refreshJwt: "refresh",
    };
    const db = {
      rpc: async () => ({ data: session, error: null }),
    } as unknown as Db;
    const calls: { url: string; init: RequestInit }[] = [];
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      const body = url.endsWith("uploadBlob")
        ? {
            blob: {
              $type: "blob",
              ref: { $link: "bafy" },
              mimeType: "image/png",
              size: 3,
            },
          }
        : { uri: "at://did:plc:test/app.bsky.feed.post/3abc" };
      return new Response(JSON.stringify(body), { status: 200 });
    });
    const res = await publishPost(
      db,
      {
        text: "Hello #astrology",
        facets: detectFacets("Hello #astrology"),
        alt: "A card.",
        langs: ["en"],
      },
      {
        data: new Uint8Array([1, 2, 3]),
        mime: "image/png",
        width: 1000,
        height: 1500,
      },
    );
    expect(res.url).toBe(
      "https://bsky.app/profile/celestialatlas.app/post/3abc",
    );
    expect(calls.map((c) => c.url)).toEqual([
      "https://bsky.social/xrpc/com.atproto.repo.uploadBlob",
      "https://bsky.social/xrpc/com.atproto.repo.createRecord",
    ]);
    const sent = JSON.parse(String(calls[1].init.body));
    expect(sent.repo).toBe("did:plc:test");
    expect(sent.record.$type).toBe("app.bsky.feed.post");
    expect(sent.record.langs).toEqual(["en"]);
    expect(sent.record.embed.images[0]).toMatchObject({
      alt: "A card.",
      aspectRatio: { width: 1000, height: 1500 },
    });
    expect(sent.record.facets[0].features[0].tag).toBe("astrology");
  });
});

describe("Bluesky rotation", () => {
  it("tracks the current round of twelve signs", () => {
    expect(currentRound([])).toEqual(new Set());
    expect(currentRound(["aries", "leo"])).toEqual(new Set(["aries", "leo"]));
    expect(currentRound([...SIGNS, "virgo"])).toEqual(new Set(["virgo"]));
    expect(currentRound([...SIGNS])).toEqual(new Set());
  });

  it("picks different signs not yet posted this round, then starts a new round", () => {
    const used = new Set(SIGNS.slice(0, 10));
    const picked = pickSigns(used, 3, seq(0.3, 0.7, 0.1, 0.9));
    expect(new Set(picked).size).toBe(3);
    expect(picked).toEqual(expect.arrayContaining(["aquarius", "pisces"]));
    for (let i = 0; i < 50; i++) {
      const p = pickSigns(new Set(["aries"]), 4);
      expect(p).not.toContain("aries");
      expect(new Set(p).size).toBe(4);
    }
  });

  it("plans posts spread across the rest of the UTC day", () => {
    const midnight = Date.UTC(2026, 11, 16);
    const slots = planSlots(midnight, 3, () => 0.5);
    expect(slots).toHaveLength(3);
    for (let i = 1; i < slots.length; i++)
      expect(slots[i] - slots[i - 1]).toBeGreaterThanOrEqual(2 * 3600_000);
    expect(slots.every((t) => t > midnight && t < midnight + 86_400_000)).toBe(
      true,
    );
    expect(slots.every((t) => t % 60_000 === 0)).toBe(true);
    // Late in the day: fewer posts; under an hour left: none.
    expect(planSlots(midnight + 20 * 3600_000, 6, Math.random)).toHaveLength(1);
    expect(planSlots(midnight + 23.5 * 3600_000, 3)).toEqual([]);
  });
});

describe("Bluesky planning ahead", () => {
  const noon = Date.UTC(2026, 11, 16, 12);
  it("plans the next seven UTC days, today only for the rest of the day", () => {
    const rows = planDays(noon, 3, new Set(), new Set());
    const days = [...new Set(rows.map((r) => r.day))];
    expect(days).toEqual([
      "2026-12-16",
      "2026-12-17",
      "2026-12-18",
      "2026-12-19",
      "2026-12-20",
      "2026-12-21",
      "2026-12-22",
    ]);
    expect(days).toHaveLength(PLAN_DAYS);
    expect(rows.filter((r) => r.day === "2026-12-16")).toHaveLength(3);
    expect(rows.filter((r) => r.day === "2026-12-17")).toHaveLength(3);
    for (const r of rows) {
      expect(r.slot_at.slice(0, 10)).toBe(r.day);
      if (r.day === "2026-12-16")
        expect(Date.parse(r.slot_at)).toBeGreaterThan(noon);
    }
  });

  it("skips days already planned and continues the round across days", () => {
    const rows = planDays(
      noon,
      3,
      new Set(["2026-12-16", "2026-12-17"]),
      new Set(["aries", "taurus", "gemini"]),
      seq(0.1, 0.5, 0.9, 0.3, 0.7),
    );
    expect(rows.some((r) => r.day <= "2026-12-17")).toBe(false);
    // Five days of three posts: the first three days use the nine signs left in this round
    // before any sign repeats.
    const firstNine = rows.slice(0, 9).map((r) => r.key);
    expect(new Set(firstNine).size).toBe(9);
    expect(firstNine).not.toContain("aries");
    expect(rows).toHaveLength(15);
  });
});

describe("Bluesky horoscope posts", () => {
  it("drafts every sign's daily post within Bluesky's limits", () => {
    for (const sign of SIGNS) {
      const d = draftHoroscope(sign, "daily", "2026-12-16");
      expect(d).not.toBeNull();
      expect(textProblem(d!.text)).toBeNull();
      expect(byteLength(d!.text)).toBeLessThanOrEqual(3000);
      expect(graphemes(d!.alt)).toBeLessThanOrEqual(MAX_ALT);
      expect(d!.text).toContain("#astrology #horoscope #dailyhoroscope");
      expect(d!.link).toBe(
        `https://www.celestialatlas.app/horoscope?sign=${sign}&period=daily&d=2026-12-16&lang=en`,
      );
      expect(d!.image).toBe(
        `/api/og/horoscope?sign=${sign}&period=daily&d=2026-12-16&lang=en&format=portrait`,
      );
      const link = d!.facets.find(
        (f) => f.features[0].$type === "app.bsky.richtext.facet#link",
      );
      expect(link?.features[0]).toMatchObject({ uri: d!.link });
    }
  });

  it("drafts weekly posts and refuses unknown signs and dates", () => {
    expect(draftHoroscope("leo", "weekly", "2026-12-16")!.text).toContain(
      "#weeklyhoroscope",
    );
    expect(draftHoroscope("ophiuchus", "daily", "2026-12-16")).toBeNull();
    expect(draftHoroscope("leo", "daily", "16/12/2026")).toBeNull();
  });
});

describe("Bluesky tarot and numerology rotations", () => {
  it("rotates through all 78 cards and every core number meaning", () => {
    expect(TAROT_CARDS).toHaveLength(78);
    expect(TAROT_DECKS).toEqual(
      expect.arrayContaining([
        "traditional",
        "cat",
        "comic",
        "techno",
        "provencal",
      ]),
    );
    // Five types of twelve numbers, less Birthday 33.
    expect(NUMBER_SUBJECTS).toHaveLength(59);
    expect(NUMBER_SUBJECTS).not.toContain("birthday:33");
    const used = new Set(TAROT_CARDS.slice(0, 76));
    const two = pickFrom(TAROT_CARDS, used, 2);
    expect(new Set(two)).toEqual(new Set(TAROT_CARDS.slice(76)));
    expect(currentRound([...TAROT_CARDS, "major-0"], TAROT_CARDS)).toEqual(
      new Set(["major-0"]),
    );
  });

  it("keys tarot posts by card whatever the deck, and gives each card a deck", () => {
    const s = subjectFor("tarot", "cups-3", () => 0);
    expect(s).toEqual({ sign: null, subject: `${TAROT_DECKS[0]}:cups-3` });
    expect(rotationKey({ kind: "tarot", sign: null, subject: s.subject })).toBe(
      "cups-3",
    );
    expect(
      rotationKey({ kind: "numerology", sign: null, subject: "lifePath:7" }),
    ).toBe("lifePath:7");
    expect(rotationKey({ kind: "horoscope", sign: "leo", subject: null })).toBe(
      "leo",
    );
  });

  it("reads settings with horoscopes on and the new kinds off by default", () => {
    expect(settingsOf(null)).toEqual({
      enabled: false,
      horoscope: { on: true, perDay: 3 },
      tarot: { on: false, perDay: 1 },
      numerology: { on: false, perDay: 1 },
    });
  });
});

describe("Bluesky 15-minute spacing", () => {
  const midnight = Date.UTC(2026, 11, 17);
  it("keeps planned times 15 minutes from posts already on the calendar", () => {
    for (let run = 0; run < 200; run++) {
      const taken = Array.from(
        { length: 6 },
        () => midnight + Math.floor(Math.random() * 1440) * 60_000,
      );
      const slots = planSlots(midnight, 4, Math.random, taken);
      const all = [...taken, ...slots];
      for (const t of slots)
        for (const x of all)
          if (x !== t) expect(Math.abs(x - t)).toBeGreaterThanOrEqual(GAP_MS);
    }
  });

  it("moves a time that would land on another post to the nearest free minute", () => {
    // With rand 0.5 one post a day lands at the middle of the day; a post is already there.
    const at = planSlots(midnight, 1, () => 0.5)[0];
    const moved = planSlots(midnight, 1, () => 0.5, [at]);
    expect(moved).toHaveLength(1);
    expect(Math.abs(moved[0] - at)).toBe(GAP_MS);
  });

  it("plans each kind's week clear of the others", () => {
    const noon = Date.UTC(2026, 11, 16, 12);
    const h = planDays(noon, 4, new Set(), new Set(), Math.random, SIGNS);
    const taken = h.map((r) => Date.parse(r.slot_at));
    const t = planDays(
      noon,
      3,
      new Set(),
      new Set(),
      Math.random,
      POOLS.tarot,
      taken,
    );
    taken.push(...t.map((r) => Date.parse(r.slot_at)));
    const n = planDays(
      noon,
      2,
      new Set(),
      new Set(),
      Math.random,
      POOLS.numerology,
      taken,
    );
    taken.push(...n.map((r) => Date.parse(r.slot_at)));
    expect(t.every((r) => TAROT_CARDS.includes(r.key))).toBe(true);
    expect(n.every((r) => NUMBER_SUBJECTS.includes(r.key))).toBe(true);
    expect(t.filter((r) => r.day === "2026-12-17")).toHaveLength(3);
    const sorted = [...taken].sort((a, b) => a - b);
    for (let i = 1; i < sorted.length; i++)
      expect(sorted[i] - sorted[i - 1]).toBeGreaterThanOrEqual(GAP_MS);
  });
});

describe("Bluesky tarot and numerology posts", () => {
  const ok = (d: ReturnType<typeof draftTarot>) => {
    expect(d).not.toBeNull();
    expect(textProblem(d!.text)).toBeNull();
    expect(graphemes(d!.alt)).toBeLessThanOrEqual(MAX_ALT);
    const link = d!.facets.find(
      (f) => f.features[0].$type === "app.bsky.richtext.facet#link",
    );
    expect(link?.features[0]).toMatchObject({ uri: d!.link });
  };

  it("drafts a card of the day for every card and deck", () => {
    for (const deck of TAROT_DECKS)
      for (const card of TAROT_CARDS)
        ok(draftTarot(`${deck}:${card}`, "2026-12-16"));
    const d = draftTarot("traditional:major-0", "2026-12-16")!;
    expect(d.text).toContain("Tarot card of the day · The Fool");
    expect(d.text).toContain("Wednesday, December 16, 2026");
    expect(d.text).toContain("#tarot #tarotcard #cardoftheday #TheFool");
    expect(d.link).toBe(
      "https://www.celestialatlas.app/tarot?spread=daily&deck=traditional&cards=major-0&lang=en",
    );
    expect(d.image).toBe(
      "/api/og/tarot?spread=daily&deck=traditional&cards=major-0&lang=en&format=portrait",
    );
    expect(d.alt).toContain("from the Traditional deck");
    expect(d.text).toContain("New beginnings, spontaneity");
    expect(draftTarot("cat:major-0", "2026-12-16")!.alt).toContain(
      "from The Whimsical Cats deck",
    );
  });

  it("drafts every core number meaning", () => {
    for (const subject of NUMBER_SUBJECTS) ok(draftNumerology(subject));
    const d = draftNumerology("lifePath:7")!;
    expect(d.text).toMatch(/^Life Path 7 · /);
    expect(d.text).toContain("#numerology #lifepath #lifepath7");
    expect(d.link).toBe(
      "https://www.celestialatlas.app/numbers?type=lifePath&n=7&lang=en",
    );
    expect(d.image).toBe(
      "/api/og/numbers?type=lifePath&n=7&lang=en&format=portrait",
    );
  });

  it("refuses unknown subjects and drafts any row by kind", () => {
    expect(draftTarot("traditional:major-99", "2026-12-16")).toBeNull();
    expect(draftTarot("nodeck:major-0", "2026-12-16")).toBeNull();
    expect(draftNumerology("birthday:33")).toBeNull();
    expect(draftNumerology("lifePath:10")).toBeNull();
    const base = { period: "daily", day: "2026-12-16" };
    expect(
      draftFor({ ...base, kind: "tarot", sign: null, subject: "cat:cups-3" })
        ?.link,
    ).toContain("/tarot?");
    expect(
      draftFor({
        ...base,
        kind: "numerology",
        sign: null,
        subject: "soulUrge:11",
      })?.link,
    ).toContain("/numbers?");
    expect(
      draftFor({ ...base, kind: "horoscope", sign: "leo", subject: null })
        ?.link,
    ).toContain("/horoscope?");
  });
});
