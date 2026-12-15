import { afterEach, describe, expect, it, vi } from "vitest";

const maybeSingle = vi.fn();
const select = vi.fn();
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: (table: string) => {
      expect(table).toBe("atlas_badge_events");
      return {
        select: (cols: string) => {
          select(cols);
          return { eq: () => ({ maybeSingle }) };
        },
      };
    },
  }),
}));

const { GET } = await import("@/app/api/app/badge-event/route");
const get = (id: string) =>
  GET(
    new Request(
      `https://www.celestialatlas.app/api/app/badge-event?id=${encodeURIComponent(id)}`,
    ),
  );

afterEach(() => vi.clearAllMocks());

describe("GET /api/app/badge-event", () => {
  it("returns only what the share card shows", async () => {
    maybeSingle.mockResolvedValue({
      data: {
        id: "launch_night",
        names: { en: "Launch Night" },
        blurbs: { en: "You were there." },
        icon: "sparkles",
        color: "teal",
      },
      error: null,
    });
    const res = await get("launch_night");
    expect(res.status).toBe(200);
    expect(select).toHaveBeenCalledWith("id,names,blurbs,icon,color");
    expect((await res.json()).names.en).toBe("Launch Night");
  });

  it("refuses malformed ids and reports unknown events", async () => {
    expect((await get("Launch Night!")).status).toBe(400);
    expect(maybeSingle).not.toHaveBeenCalled();
    maybeSingle.mockResolvedValue({ data: null, error: null });
    expect((await get("nothing_here")).status).toBe(404);
  });
});
