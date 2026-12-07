import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/google-play/service-account", () => ({
  parseServiceAccount: () => ({}),
  getGoogleAccessToken: async () => "token",
}));

const { playCatalogApi } = await import("@/lib/google-play/catalog");

afterEach(() => vi.unstubAllGlobals());

describe("playCatalogApi", () => {
  it("treats Google's empty body as an empty product list", async () => {
    const fetchMock = vi.fn(
      async (url: string) => new Response(url ? "" : "", { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    expect(await playCatalogApi.listProducts()).toEqual({
      subscriptions: [],
      oneTimeProducts: null,
    });
    expect(String(fetchMock.mock.calls[0][0])).toContain(
      "/applications/com.celestialatlas.app/subscriptions?pageSize=100",
    );
  });

  it("lists subscriptions with their base plans", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) =>
        Response.json(
          url.includes("/subscriptions?")
            ? {
                subscriptions: [
                  {
                    productId: "atlas_plus",
                    basePlans: [
                      {
                        basePlanId: "yearly",
                        state: "ACTIVE",
                        autoRenewingBasePlanType: {
                          billingPeriodDuration: "P1Y",
                        },
                        regionalConfigs: [
                          {
                            regionCode: "US",
                            price: {
                              currencyCode: "USD",
                              units: "6",
                              nanos: 990_000_000,
                            },
                          },
                        ],
                      },
                    ],
                  },
                ],
              }
            : { oneTimeProducts: [{ productId: "atlas" }] },
        ),
      ),
    );
    expect(await playCatalogApi.listProducts()).toEqual({
      subscriptions: [
        {
          productId: "atlas_plus",
          basePlans: [
            {
              basePlanId: "yearly",
              state: "ACTIVE",
              billingPeriod: "P1Y",
              usPrice: "USD 6.99",
            },
          ],
        },
      ],
      oneTimeProducts: ["atlas"],
    });
  });
});
