import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  insertEdit: vi.fn(async () => ({ id: "edit-1" })),
  deleteEdit: vi.fn(async () => ({})),
  details: vi.fn(async () => ({ defaultLanguage: "en-GB" })),
  listings: vi.fn(async () => ({ listings: [] })),
  images: vi.fn(async () => ({ images: [] })),
  updateListing: vi.fn(async () => ({})),
  deleteAllImages: vi.fn(async () => ({})),
  uploadImage: vi.fn(async () => ({})),
  commit: vi.fn(async () => ({ id: "edit-1" })),
}));

vi.mock("@/lib/google-play/listing", async (original) => {
  const real = await original<typeof import("@/lib/google-play/listing")>();
  Object.assign(real.playListingApi, mocks);
  return real;
});

const { POST, APPLY_CONFIRMATION } =
  await import("@/app/api/internal/play-listing/route");
const { PlayListingError, loadListingText, loadImages, targetLanguages } =
  await import("@/lib/google-play/listing");

const SECRET = "s".repeat(40);
const req = (body: unknown, secret = SECRET) =>
  new Request("https://www.celestialatlas.app/api/internal/play-listing", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${secret}`,
    },
    body: JSON.stringify(body),
  });

beforeEach(() => {
  vi.clearAllMocks();
  process.env.PLAY_CATALOG_ADMIN_SECRET = SECRET;
});

describe("store listing files", () => {
  it("fit Play's limits", async () => {
    const text = await loadListingText();
    expect(Object.keys(text).sort()).toEqual([
      "de-DE",
      "en-US",
      "es-ES",
      "fr-FR",
    ]);
    for (const t of Object.values(text)) {
      expect(t.title.length).toBeLessThanOrEqual(30);
      expect(t.short.length).toBeLessThanOrEqual(80);
      expect(t.full.length).toBeLessThanOrEqual(4000);
    }
  });

  it("include the icon, feature graphic and 8 PNG screenshots", async () => {
    const images = await loadImages();
    const png = (b: Buffer) => b.subarray(1, 4).toString() === "PNG";
    expect(png(images.icon)).toBe(true);
    expect(png(images.featureGraphic)).toBe(true);
    expect(images.phoneScreenshots).toHaveLength(8);
    expect(images.phoneScreenshots.every(png)).toBe(true);
  });

  it("sends the English text to the app's English default language", () => {
    expect(
      targetLanguages({ "en-US": {}, "es-ES": {} } as never, "en-GB"),
    ).toEqual([
      { source: "en-US", language: "en-GB" },
      { source: "es-ES", language: "es-ES" },
    ]);
  });
});

describe("POST /api/internal/play-listing", () => {
  it("rejects a wrong secret", async () => {
    expect((await POST(req({ mode: "read" }, "x".repeat(40)))).status).toBe(
      401,
    );
    expect(mocks.insertEdit).not.toHaveBeenCalled();
  });

  it("read discards its edit and writes nothing", async () => {
    const res = await POST(req({ mode: "read" }));
    expect(res.status).toBe(200);
    expect(mocks.deleteEdit).toHaveBeenCalledWith("edit-1");
    expect(mocks.updateListing).not.toHaveBeenCalled();
    expect(mocks.commit).not.toHaveBeenCalled();
  });

  it("apply requires the exact confirmation", async () => {
    const res = await POST(req({ mode: "apply", confirm: "yes" }));
    expect(res.status).toBe(422);
    expect(mocks.insertEdit).not.toHaveBeenCalled();
  });

  it("apply publishes text in four languages and images, then commits", async () => {
    const res = await POST(req({ mode: "apply", confirm: APPLY_CONFIRMATION }));
    expect(res.status).toBe(200);
    expect(
      (mocks.updateListing.mock.calls as unknown[][])
        .map((c) => c[1] as string)
        .sort(),
    ).toEqual(["de-DE", "en-GB", "es-ES", "fr-FR"]);
    const uploads = (mocks.uploadImage.mock.calls as unknown[][]).map(
      (c) => c[2],
    );
    expect(uploads.filter((t) => t === "phoneScreenshots")).toHaveLength(8);
    expect(uploads).toContain("icon");
    expect(uploads).toContain("featureGraphic");
    expect(mocks.commit).toHaveBeenCalledWith("edit-1", false);
  });

  it("commits without review when Play asks for it", async () => {
    mocks.commit.mockRejectedValueOnce(
      new PlayListingError(
        "commit edit",
        400,
        "Changes cannot be sent for review automatically. Please set the query parameter changesNotSentForReview to true.",
      ),
    );
    const res = await POST(req({ mode: "apply", confirm: APPLY_CONFIRMATION }));
    expect(res.status).toBe(200);
    expect(mocks.commit).toHaveBeenLastCalledWith("edit-1", true);
  });

  it("discards the edit and reports Google's error on failure", async () => {
    mocks.uploadImage.mockRejectedValueOnce(
      new PlayListingError("upload icon (en-GB)", 400, "Image too large"),
    );
    const res = await POST(req({ mode: "apply", confirm: APPLY_CONFIRMATION }));
    expect(res.status).toBe(502);
    expect(await res.json()).toMatchObject({ step: "upload icon (en-GB)" });
    expect(mocks.deleteEdit).toHaveBeenCalledWith("edit-1");
    expect(mocks.commit).not.toHaveBeenCalled();
  });
});
