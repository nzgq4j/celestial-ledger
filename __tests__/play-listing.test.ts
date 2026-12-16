import { describe, expect, it } from "vitest";
import {
  checkStore,
  loadStore,
  planChanges,
  readServiceAccount,
  sha256,
  targetLanguage,
  type Remote,
  type Store,
} from "../scripts/play-listing.mjs";

/** A minimal PNG header with the given size (enough for the size check). */
function png(width: number, height: number) {
  const b = Buffer.alloc(24);
  Buffer.from("89504e470d0a1a0a", "hex").copy(b, 0);
  b.writeUInt32BE(width, 16);
  b.writeUInt32BE(height, 20);
  return b;
}

const text = { title: "Celestial Atlas", short: "Short", full: "Full" };
function store(over: Partial<Store> = {}): Store {
  return {
    text: { "en-US": text, "es-ES": { ...text, title: "Atlas" } },
    images: {
      icon: [png(512, 512)],
      featureGraphic: [png(1024, 500)],
      phoneScreenshots: [png(1080, 1920), png(1080, 1920)],
    },
    ...over,
  };
}

function matching(s: Store): Remote {
  return {
    defaultLanguage: "en-GB",
    listings: {
      "en-GB": {
        title: text.title,
        shortDescription: "Short",
        fullDescription: "Full",
      },
      "es-ES": {
        title: "Atlas",
        shortDescription: "Short",
        fullDescription: "Full",
      },
    },
    images: {
      icon: s.images.icon.map((b) => ({ sha256: sha256(b) })),
      featureGraphic: s.images.featureGraphic.map((b) => ({
        sha256: sha256(b),
      })),
      phoneScreenshots: s.images.phoneScreenshots.map((b) => ({
        sha256: sha256(b),
      })),
    },
  };
}

describe("play listing files", () => {
  it("the committed listing passes the checks", () => {
    expect(checkStore(loadStore())).toEqual([]);
  });

  it("reports text over Play's limits and wrong image sizes", () => {
    const problems = checkStore(
      store({
        text: { "en-US": { ...text, title: "x".repeat(31) } },
        images: {
          icon: [png(500, 500)],
          featureGraphic: [png(1024, 500)],
          phoneScreenshots: [png(1080, 1920)],
        },
      }),
    );
    expect(problems).toEqual([
      "en-US.title is 31 characters (limit 30)",
      "icon is 500x500 (needs 512x512)",
      "1 phone screenshots (needs 2 to 8)",
    ]);
  });
});

describe("play listing changes", () => {
  it("sends English text to the app's English default language", () => {
    expect(targetLanguage("en-US", "en-GB")).toBe("en-GB");
    expect(targetLanguage("es-ES", "en-GB")).toBe("es-ES");
    expect(targetLanguage("en-US", "fr-FR")).toBe("en-US");
  });

  it("changes nothing when Play already matches", () => {
    const s = store();
    expect(planChanges(s, matching(s))).toEqual({
      textChanges: [],
      imageChanges: [],
    });
  });

  it("lists only the fields and image types that differ", () => {
    const s = store();
    const remote = matching(s);
    remote.listings["es-ES"].fullDescription = "Old";
    remote.images.phoneScreenshots = [{ sha256: "old" }];
    expect(planChanges(s, remote)).toEqual({
      textChanges: [
        { source: "es-ES", language: "es-ES", fields: ["full description"] },
      ],
      imageChanges: [{ type: "phoneScreenshots", count: 2, before: 1 }],
    });
  });

  it("adds a language Play does not have yet", () => {
    const s = store();
    const remote = matching(s);
    delete remote.listings["es-ES"];
    expect(planChanges(s, remote).textChanges).toEqual([
      { source: "es-ES", language: "es-ES", fields: ["new language"] },
    ]);
  });
});

describe("service account key", () => {
  it("needs a key and never echoes it", () => {
    expect(() => readServiceAccount({})).toThrow(
      /GOOGLE_PLAY_SERVICE_ACCOUNT_JSON/,
    );
    expect(() =>
      readServiceAccount({
        GOOGLE_PLAY_SERVICE_ACCOUNT_JSON: "secret-not-json",
      }),
    ).toThrow("The service account key is not valid JSON.");
    expect(() =>
      readServiceAccount({
        GOOGLE_PLAY_SERVICE_ACCOUNT_JSON: '{"client_email":"a"}',
      }),
    ).toThrow("The service account key needs client_email and private_key.");
  });
});
