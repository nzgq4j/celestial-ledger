import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  listProducts: vi.fn(),
  getSubscription: vi.fn(),
  createSubscription: vi.fn(async () => ({})),
  createOffer: vi.fn(async () => ({})),
  getOffer: vi.fn(),
  convertPrice: vi.fn(),
  patchSubscription: vi.fn(async () => ({})),
  patchOffer: vi.fn(async () => ({})),
  basePlanAction: vi.fn(async () => ({})),
  offerAction: vi.fn(async () => ({})),
}));

vi.mock("@/lib/google-play/catalog", async (original) => {
  const real = await original<typeof import("@/lib/google-play/catalog")>();
  Object.assign(real.playCatalogApi, mocks);
  return real;
});

const { POST, APPLY_CONFIRMATION } =
  await import("@/app/api/internal/play-catalog/route");
const { planCatalog, PlayCatalogError } =
  await import("@/lib/google-play/catalog");

const SECRET = "s".repeat(40);
const usd = (units: string, nanos = 0) => ({
  currencyCode: "USD",
  units,
  nanos,
});
const eur = (units: string, nanos = 0) => ({
  currencyCode: "EUR",
  units,
  nanos,
});

const subscription = () => ({
  packageName: "com.celestialatlas.app",
  productId: "atlas",
  basePlans: [
    {
      basePlanId: "yearly",
      state: "ACTIVE",
      autoRenewingBasePlanType: { billingPeriodDuration: "P1Y" },
      regionalConfigs: [
        {
          regionCode: "US",
          price: usd("29", 990_000_000),
          newSubscriberAvailability: true,
        },
        {
          regionCode: "DE",
          price: eur("29", 990_000_000),
          newSubscriberAvailability: true,
        },
      ],
      otherRegionsConfig: {
        usdPrice: usd("29", 990_000_000),
        eurPrice: eur("29", 990_000_000),
      },
    },
    { basePlanId: "monthly", state: "ACTIVE" },
  ],
});
const offer = (duration = "P7D") => ({
  packageName: "com.celestialatlas.app",
  productId: "atlas",
  basePlanId: "yearly",
  offerId: "free-trial",
  state: "ACTIVE",
  phases: [
    {
      recurrenceCount: 1,
      duration,
      regionalConfigs: [
        { regionCode: "US", free: {} },
        { regionCode: "DE", free: {} },
      ],
      otherRegionsConfig: { free: {} },
    },
  ],
});
const converted = {
  convertedRegionPrices: {
    US: { regionCode: "US", price: usd("6", 990_000_000) },
    DE: { regionCode: "DE", price: eur("6", 990_000_000) },
  },
  convertedOtherRegionsPrice: {
    usdPrice: usd("6", 990_000_000),
    eurPrice: eur("6", 990_000_000),
  },
};

const req = (body: unknown, secret = SECRET) =>
  new Request("https://www.celestialatlas.app/api/internal/play-catalog", {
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
  mocks.listProducts.mockResolvedValue({
    subscriptions: [{ productId: "atlas", basePlans: [] }],
    oneTimeProducts: [],
  });
  mocks.getSubscription.mockResolvedValue(subscription());
  mocks.getOffer.mockResolvedValue(offer());
  mocks.convertPrice.mockResolvedValue(converted);
});

describe("planCatalog", () => {
  it("plans the price, trial and retirement without touching the input", () => {
    const current = subscription();
    const plan = planCatalog(current, offer(), converted);
    expect(plan.problems).toEqual([]);
    expect(plan.changes).toEqual([
      "yearly US: USD 29.99 -> USD 6.99",
      "yearly DE: EUR 29.99 -> EUR 6.99",
      "yearly other regions usdPrice: USD 29.99 -> USD 6.99",
      "yearly other regions eurPrice: EUR 29.99 -> EUR 6.99",
      "free-trial trial: P7D -> P3D",
      "deactivate base plan monthly",
    ]);
    expect(
      plan.subscription?.basePlans?.[0].regionalConfigs?.[0].price,
    ).toEqual(usd("6", 990_000_000));
    expect(current.basePlans[0].regionalConfigs?.[0].price).toEqual(
      usd("29", 990_000_000),
    );
    expect(plan.offer?.phases?.[0].duration).toBe("P3D");
    expect(plan.deactivate).toEqual(["monthly"]);
  });

  it("plans nothing when the catalogue is already right", () => {
    const s = subscription();
    s.basePlans[0].regionalConfigs = [
      {
        regionCode: "US",
        price: usd("6", 990_000_000),
        newSubscriberAvailability: true,
      },
      {
        regionCode: "DE",
        price: eur("6", 990_000_000),
        newSubscriberAvailability: true,
      },
    ];
    s.basePlans[0].otherRegionsConfig = {
      usdPrice: usd("6", 990_000_000),
      eurPrice: eur("6", 990_000_000),
    };
    s.basePlans[1].state = "INACTIVE";
    const plan = planCatalog(s, offer("P3D"), converted);
    expect(plan.subscription).toBeNull();
    expect(plan.offer).toBeNull();
    expect(plan.deactivate).toEqual([]);
  });

  it("reports a missing offer and missing regional conversions", () => {
    const plan = planCatalog(subscription(), null, {
      convertedRegionPrices: {},
    });
    expect(plan.problems).toContain("No converted price for region DE.");
    expect(plan.problems).toContain(
      "Offer free-trial does not exist on base plan yearly.",
    );
  });
});

describe("POST /api/internal/play-catalog", () => {
  it("rejects a wrong secret", async () => {
    const res = await POST(req({ mode: "read" }, "x".repeat(40)));
    expect(res.status).toBe(401);
    expect(mocks.getSubscription).not.toHaveBeenCalled();
  });

  it("rejects everything when no secret is configured", async () => {
    delete process.env.PLAY_CATALOG_ADMIN_SECRET;
    expect((await POST(req({ mode: "read" }))).status).toBe(401);
  });

  it("read shows the plan and writes nothing", async () => {
    const res = await POST(req({ mode: "read" }));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("no-store");
    const body = await res.json();
    expect(body.current.basePlans[0].prices.US).toBe("USD 29.99");
    expect(body.changes).toContain("free-trial trial: P7D -> P3D");
    expect(mocks.patchSubscription).not.toHaveBeenCalled();
    expect(mocks.patchOffer).not.toHaveBeenCalled();
    expect(mocks.basePlanAction).not.toHaveBeenCalled();
  });

  it("read shows what it would create when the subscription is missing", async () => {
    mocks.listProducts.mockResolvedValue({
      subscriptions: [],
      oneTimeProducts: null,
    });
    const res = await POST(req({ mode: "read" }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.willCreate.basePlans[0]).toMatchObject({
      basePlanId: "yearly",
      billingPeriod: "P1Y",
      regions: 2,
      prices: { US: "USD 6.99", DE: "EUR 6.99" },
    });
    expect(mocks.createSubscription).not.toHaveBeenCalled();
  });

  it("apply creates and activates everything when the subscription is missing", async () => {
    mocks.listProducts.mockResolvedValue({
      subscriptions: [],
      oneTimeProducts: null,
    });
    const res = await POST(req({ mode: "apply", confirm: APPLY_CONFIRMATION }));
    expect(res.status).toBe(200);
    const sub = (mocks.createSubscription.mock.calls as unknown[][])[0][0] as {
      productId: string;
      basePlans: { regionalConfigs: { price: unknown }[] }[];
    };
    expect(sub.productId).toBe("atlas");
    expect(sub.basePlans[0].regionalConfigs).toHaveLength(2);
    const offer = (mocks.createOffer.mock.calls as unknown[][])[0][0] as {
      offerId: string;
      phases: { duration: string }[];
    };
    expect(offer.offerId).toBe("free-trial");
    expect(offer.phases[0].duration).toBe("P3D");
    expect(mocks.basePlanAction).toHaveBeenCalledWith(
      "atlas",
      "yearly",
      "activate",
    );
    expect(mocks.offerAction).toHaveBeenCalledWith(
      "atlas",
      "yearly",
      "free-trial",
      "activate",
    );
  });

  it("reprices regions that Play bills in USD and retries", async () => {
    mocks.listProducts.mockResolvedValue({
      subscriptions: [],
      oneTimeProducts: null,
    });
    mocks.createSubscription
      .mockRejectedValueOnce(
        new PlayCatalogError(
          "create subscription",
          400,
          "Invalid currency for region code DE at the specified regions version 2022/02. Expected USD but got EUR.",
        ),
      )
      .mockResolvedValueOnce({});
    const res = await POST(req({ mode: "apply", confirm: APPLY_CONFIRMATION }));
    expect(res.status).toBe(200);
    expect(mocks.createSubscription).toHaveBeenCalledTimes(2);
    const second = (
      mocks.createSubscription.mock.calls as unknown[][]
    )[1][0] as {
      basePlans: {
        regionalConfigs: { regionCode: string; price: unknown }[];
      }[];
    };
    expect(
      second.basePlans[0].regionalConfigs.find((r) => r.regionCode === "DE")
        ?.price,
    ).toEqual(usd("6", 990_000_000));
    expect((await res.json()).applied).toContain(
      "priced in USD/EUR as Play requires: DE",
    );
  });

  it("leaves out regions that expect a legacy currency", async () => {
    mocks.listProducts.mockResolvedValue({
      subscriptions: [],
      oneTimeProducts: null,
    });
    mocks.createSubscription
      .mockRejectedValueOnce(
        new PlayCatalogError(
          "create subscription",
          400,
          "Invalid currency for region code DE at the specified regions version 2022/02. Expected DEM but got EUR.",
        ),
      )
      .mockResolvedValueOnce({});
    const res = await POST(req({ mode: "apply", confirm: APPLY_CONFIRMATION }));
    expect(res.status).toBe(200);
    const second = (
      mocks.createSubscription.mock.calls as unknown[][]
    )[1][0] as {
      basePlans: { regionalConfigs: { regionCode: string }[] }[];
    };
    expect(
      second.basePlans[0].regionalConfigs.map((r) => r.regionCode),
    ).toEqual(["US"]);
    const offer = (mocks.createOffer.mock.calls as unknown[][])[0][0] as {
      regionalConfigs: { regionCode: string }[];
      phases: { regionalConfigs: { regionCode: string }[] }[];
    };
    expect(offer.regionalConfigs.map((r) => r.regionCode)).toEqual(["US"]);
    expect(offer.phases[0].regionalConfigs.map((r) => r.regionCode)).toEqual([
      "US",
    ]);
    expect((await res.json()).applied).toContain("left for Play Console: DE");
  });

  it("leaves out regions that are not billable at the regions version", async () => {
    mocks.listProducts.mockResolvedValue({
      subscriptions: [],
      oneTimeProducts: null,
    });
    mocks.createSubscription
      .mockRejectedValueOnce(
        new PlayCatalogError(
          "create subscription",
          400,
          "Region code DE is not billable at the specified regions version 2022/02.",
        ),
      )
      .mockResolvedValueOnce({});
    const res = await POST(req({ mode: "apply", confirm: APPLY_CONFIRMATION }));
    expect(res.status).toBe(200);
    expect((await res.json()).applied).toContain("left for Play Console: DE");
  });

  it("stops on other creation errors", async () => {
    mocks.listProducts.mockResolvedValue({
      subscriptions: [],
      oneTimeProducts: null,
    });
    mocks.createSubscription.mockRejectedValueOnce(
      new PlayCatalogError(
        "create subscription",
        400,
        "Listing title too long.",
      ),
    );
    const res = await POST(req({ mode: "apply", confirm: APPLY_CONFIRMATION }));
    expect(res.status).toBe(502);
    expect(mocks.createSubscription).toHaveBeenCalledTimes(1);
    expect(mocks.basePlanAction).not.toHaveBeenCalled();
  });

  it("apply requires the exact confirmation", async () => {
    const res = await POST(req({ mode: "apply", confirm: "yes" }));
    expect(res.status).toBe(422);
    expect(mocks.getSubscription).not.toHaveBeenCalled();
  });

  it("apply writes prices, trial and deactivation", async () => {
    const res = await POST(req({ mode: "apply", confirm: APPLY_CONFIRMATION }));
    expect(res.status).toBe(200);
    expect(mocks.patchSubscription).toHaveBeenCalledOnce();
    expect(mocks.patchOffer).toHaveBeenCalledOnce();
    expect(mocks.basePlanAction).toHaveBeenCalledWith(
      "atlas",
      "monthly",
      "deactivate",
    );
    expect(mocks.basePlanAction).not.toHaveBeenCalledWith(
      "atlas",
      "yearly",
      "activate",
    );
    const body = await res.json();
    expect(body.applied).toEqual([
      "base plan prices updated",
      "offer phases updated",
      "base plan monthly deactivated",
    ]);
  });

  it("apply refuses to write when the plan has problems", async () => {
    mocks.getOffer.mockResolvedValue(null);
    const res = await POST(req({ mode: "apply", confirm: APPLY_CONFIRMATION }));
    expect(res.status).toBe(409);
    expect(mocks.patchSubscription).not.toHaveBeenCalled();
  });

  it("reports Google's error for the failing step", async () => {
    mocks.getSubscription.mockRejectedValue(
      new PlayCatalogError(
        "read subscription",
        403,
        "The caller does not have permission",
      ),
    );
    const res = await POST(req({ mode: "read" }));
    expect(res.status).toBe(502);
    expect(await res.json()).toMatchObject({
      step: "read subscription",
      status: 403,
      detail: "The caller does not have permission",
    });
  });
});
