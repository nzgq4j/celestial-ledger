import "server-only";
import { getGoogleAccessToken, parseServiceAccount } from "./service-account";
import { ANDROID_PUBLISHER_SCOPE, googlePlayPackageName } from "./config";

/**
 * Temporary owner tool: sets the Atlas+ Play catalogue through the Play
 * Developer API (monetization.subscriptions). Remove with its route once the
 * catalogue is set.
 */
export const TARGET = {
  productId: "atlas",
  basePlanId: "yearly",
  price: { currencyCode: "USD", units: "6", nanos: 990_000_000 },
  offerId: "free-trial",
  trialDuration: "P3D",
  retireBasePlans: ["monthly"],
} as const;

const API = "https://androidpublisher.googleapis.com/androidpublisher/v3";
const REGIONS_VERSION = "2022/02";

export type Money = { currencyCode: string; units?: string; nanos?: number };
type RegionalBasePlanConfig = {
  regionCode: string;
  price?: Money;
  newSubscriberAvailability?: boolean;
};
type OtherRegionsBasePlanConfig = {
  usdPrice?: Money;
  eurPrice?: Money;
  newSubscriberAvailability?: boolean;
};
export type BasePlan = {
  basePlanId: string;
  state?: string;
  autoRenewingBasePlanType?: {
    billingPeriodDuration?: string;
    legacyCompatible?: boolean;
  };
  regionalConfigs?: RegionalBasePlanConfig[];
  otherRegionsConfig?: OtherRegionsBasePlanConfig;
  [key: string]: unknown;
};
export type Subscription = {
  packageName: string;
  productId: string;
  basePlans?: BasePlan[];
  [key: string]: unknown;
};
type PhaseRegional = {
  regionCode: string;
  free?: object;
  [k: string]: unknown;
};
export type OfferPhase = {
  recurrenceCount?: number;
  duration?: string;
  regionalConfigs?: PhaseRegional[];
  otherRegionsConfig?: { free?: object; [k: string]: unknown };
};
export type Offer = {
  packageName: string;
  productId: string;
  basePlanId: string;
  offerId: string;
  state?: string;
  phases?: OfferPhase[];
  [key: string]: unknown;
};
export type ConvertedPrices = {
  convertedRegionPrices?: Record<string, { regionCode: string; price: Money }>;
  convertedOtherRegionsPrice?: { usdPrice?: Money; eurPrice?: Money };
};

export class PlayCatalogError extends Error {
  constructor(
    public readonly step: string,
    public readonly httpStatus: number,
    public readonly detail: string,
  ) {
    super(`${step} failed (${httpStatus})`);
  }
}

async function call<T>(step: string, path: string, init?: RequestInit) {
  const token = await getGoogleAccessToken(
    parseServiceAccount(process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON),
    ANDROID_PUBLISHER_SCOPE,
  );
  const app = `${API}/applications/${encodeURIComponent(googlePlayPackageName())}`;
  const response = await fetch(`${app}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });
  if (!response.ok) {
    // Google's error message names the failing field; it holds no secrets.
    let detail = "";
    try {
      const body = (await response.json()) as { error?: { message?: string } };
      detail = body.error?.message?.slice(0, 500) ?? "";
    } catch {}
    throw new PlayCatalogError(step, response.status, detail);
  }
  // Google answers an empty list with an empty body.
  const text = await response.text();
  return (text.trim() ? JSON.parse(text) : {}) as T;
}

const sub = (id: string) => `/subscriptions/${encodeURIComponent(id)}`;
const plan = (id: string, basePlanId: string) =>
  `${sub(id)}/basePlans/${encodeURIComponent(basePlanId)}`;
const offerPath = (id: string, basePlanId: string, offerId: string) =>
  `${plan(id, basePlanId)}/offers/${encodeURIComponent(offerId)}`;
const versioned = (mask: string) =>
  `?updateMask=${mask}&regionsVersion.version=${encodeURIComponent(REGIONS_VERSION)}`;

export const playCatalogApi = {
  /** Every subscription and one-time product in the app (IDs and states). */
  listProducts: async () => {
    const [subs, oneTime] = await Promise.all([
      call<{ subscriptions?: Subscription[] }>(
        "list subscriptions",
        "/subscriptions?pageSize=100",
      ),
      call<{ oneTimeProducts?: { productId: string }[] }>(
        "list one-time products",
        "/oneTimeProducts?pageSize=100",
      ).catch(() => ({ oneTimeProducts: undefined })),
    ]);
    return {
      subscriptions: (subs.subscriptions ?? []).map((s) => ({
        productId: s.productId,
        basePlans: (s.basePlans ?? []).map((b) => ({
          basePlanId: b.basePlanId,
          state: b.state ?? null,
          billingPeriod:
            b.autoRenewingBasePlanType?.billingPeriodDuration ?? null,
          usPrice: money(
            b.regionalConfigs?.find((r) => r.regionCode === "US")?.price,
          ),
        })),
      })),
      oneTimeProducts: oneTime.oneTimeProducts?.map((p) => p.productId) ?? null,
    };
  },
  createSubscription: (s: Subscription) =>
    call<Subscription>(
      "create subscription",
      `/subscriptions?productId=${encodeURIComponent(s.productId)}&regionsVersion.version=${encodeURIComponent(REGIONS_VERSION)}`,
      { method: "POST", body: JSON.stringify(s) },
    ),
  createOffer: (o: Offer) =>
    call<Offer>(
      "create offer",
      `${plan(o.productId, o.basePlanId)}/offers?offerId=${encodeURIComponent(o.offerId)}&regionsVersion.version=${encodeURIComponent(REGIONS_VERSION)}`,
      { method: "POST", body: JSON.stringify(o) },
    ),
  getSubscription: (productId: string) =>
    call<Subscription>("read subscription", sub(productId)),
  getOffer: async (productId: string, basePlanId: string, offerId: string) => {
    try {
      return await call<Offer>(
        "read offer",
        offerPath(productId, basePlanId, offerId),
      );
    } catch (e) {
      if (e instanceof PlayCatalogError && e.httpStatus === 404) return null;
      throw e;
    }
  },
  convertPrice: (price: Money) =>
    call<ConvertedPrices>("convert price", "/pricing:convertRegionPrices", {
      method: "POST",
      body: JSON.stringify({ price }),
    }),
  patchSubscription: (s: Subscription) =>
    call<Subscription>(
      "update base plan prices",
      `${sub(s.productId)}${versioned("basePlans")}`,
      { method: "PATCH", body: JSON.stringify(s) },
    ),
  patchOffer: (o: Offer) =>
    call<Offer>(
      "update offer phases",
      `${offerPath(o.productId, o.basePlanId, o.offerId)}${versioned("phases")}`,
      { method: "PATCH", body: JSON.stringify(o) },
    ),
  basePlanAction: (
    productId: string,
    basePlanId: string,
    action: "activate" | "deactivate",
  ) =>
    call<Subscription>(
      `${action} base plan ${basePlanId}`,
      `${plan(productId, basePlanId)}:${action}`,
      {
        method: "POST",
        body: "{}",
      },
    ),
  offerAction: (
    productId: string,
    basePlanId: string,
    offerId: string,
    action: "activate",
  ) =>
    call<Offer>(
      `${action} offer ${offerId}`,
      `${offerPath(productId, basePlanId, offerId)}:${action}`,
      { method: "POST", body: "{}" },
    ),
};

export const money = (m?: Money) =>
  m
    ? `${m.currencyCode} ${(Number(m.units ?? 0) + (m.nanos ?? 0) / 1e9).toFixed(2)}`
    : null;

const sameMoney = (a?: Money, b?: Money) =>
  !!a &&
  !!b &&
  a.currencyCode === b.currencyCode &&
  Number(a.units ?? 0) === Number(b.units ?? 0) &&
  (a.nanos ?? 0) === (b.nanos ?? 0);

const isFreePhase = (p: OfferPhase) =>
  !!p.otherRegionsConfig?.free ||
  (!!p.regionalConfigs?.length && p.regionalConfigs.every((r) => !!r.free));

/** A readable view of the current catalogue (prices in a few regions). */
export function describeCatalog(s: Subscription, offer: Offer | null) {
  const sample = ["US", "GB", "DE", "FR", "ES", "CA", "AU", "MX"];
  return {
    productId: s.productId,
    basePlans: (s.basePlans ?? []).map((b) => ({
      basePlanId: b.basePlanId,
      state: b.state ?? null,
      billingPeriod: b.autoRenewingBasePlanType?.billingPeriodDuration ?? null,
      regions: b.regionalConfigs?.length ?? 0,
      prices: Object.fromEntries(
        (b.regionalConfigs ?? [])
          .filter((r) => sample.includes(r.regionCode))
          .map((r) => [r.regionCode, money(r.price)]),
      ),
      otherRegions: b.otherRegionsConfig
        ? {
            usd: money(b.otherRegionsConfig.usdPrice),
            eur: money(b.otherRegionsConfig.eurPrice),
          }
        : null,
    })),
    offer: offer
      ? {
          offerId: offer.offerId,
          basePlanId: offer.basePlanId,
          state: offer.state ?? null,
          phases: (offer.phases ?? []).map((p) => ({
            duration: p.duration ?? null,
            recurrenceCount: p.recurrenceCount ?? null,
            free: isFreePhase(p),
          })),
        }
      : null,
  };
}

export type CatalogPlan = {
  changes: string[];
  problems: string[];
  subscription: Subscription | null;
  offer: Offer | null;
  activateBasePlan: boolean;
  activateOffer: boolean;
  deactivate: string[];
};

/** Works out the writes needed to reach TARGET; performs none of them. */
export function planCatalog(
  current: Subscription,
  currentOffer: Offer | null,
  converted: ConvertedPrices,
): CatalogPlan {
  const changes: string[] = [];
  const problems: string[] = [];
  const next: Subscription = structuredClone(current);
  const yearly = next.basePlans?.find(
    (b) => b.basePlanId === TARGET.basePlanId,
  );
  let priceChanged = false;

  if (!yearly) {
    problems.push(`Base plan ${TARGET.basePlanId} does not exist.`);
  } else {
    const prices = converted.convertedRegionPrices ?? {};
    for (const rc of yearly.regionalConfigs ?? []) {
      const target =
        rc.regionCode === "US" ? TARGET.price : prices[rc.regionCode]?.price;
      if (!target) {
        problems.push(`No converted price for region ${rc.regionCode}.`);
        continue;
      }
      if (!sameMoney(rc.price, target)) {
        changes.push(
          `${TARGET.basePlanId} ${rc.regionCode}: ${money(rc.price)} -> ${money(target)}`,
        );
        rc.price = target;
        priceChanged = true;
      }
    }
    const other = yearly.otherRegionsConfig;
    const otherTarget = converted.convertedOtherRegionsPrice;
    if (other && otherTarget) {
      for (const key of ["usdPrice", "eurPrice"] as const) {
        const target = otherTarget[key];
        if (target && !sameMoney(other[key], target)) {
          changes.push(
            `${TARGET.basePlanId} other regions ${key}: ${money(other[key])} -> ${money(target)}`,
          );
          other[key] = target;
          priceChanged = true;
        }
      }
    }
  }

  let offer: Offer | null = null;
  if (!currentOffer) {
    problems.push(
      `Offer ${TARGET.offerId} does not exist on base plan ${TARGET.basePlanId}.`,
    );
  } else {
    const nextOffer: Offer = structuredClone(currentOffer);
    const phases = nextOffer.phases ?? [];
    const free = phases.find(isFreePhase);
    if (!free) {
      problems.push(`Offer ${TARGET.offerId} has no free-trial phase.`);
    } else if (free.duration !== TARGET.trialDuration) {
      changes.push(
        `${TARGET.offerId} trial: ${free.duration ?? "unset"} -> ${TARGET.trialDuration}`,
      );
      free.duration = TARGET.trialDuration;
      offer = nextOffer;
    }
  }

  const activateBasePlan = !!yearly && yearly.state !== "ACTIVE";
  if (activateBasePlan)
    changes.push(
      `activate base plan ${TARGET.basePlanId} (now ${yearly?.state})`,
    );
  const activateOffer = !!currentOffer && currentOffer.state !== "ACTIVE";
  if (activateOffer)
    changes.push(
      `activate offer ${TARGET.offerId} (now ${currentOffer?.state})`,
    );

  const deactivate: string[] = [];
  for (const id of TARGET.retireBasePlans) {
    const b = current.basePlans?.find((p) => p.basePlanId === id);
    if (b?.state === "ACTIVE") {
      deactivate.push(id);
      changes.push(`deactivate base plan ${id}`);
    } else if (b) {
      changes.push(`base plan ${id} is ${b.state}; nothing to do`);
    }
  }

  return {
    changes,
    problems,
    subscription: priceChanged ? next : null,
    offer,
    activateBasePlan,
    activateOffer,
    deactivate,
  };
}

/** Applies a plan in a safe order and reports each step. */
export async function applyCatalog(plan: CatalogPlan) {
  const done: string[] = [];
  if (plan.subscription) {
    await playCatalogApi.patchSubscription(plan.subscription);
    done.push("base plan prices updated");
  }
  if (plan.activateBasePlan) {
    await playCatalogApi.basePlanAction(
      TARGET.productId,
      TARGET.basePlanId,
      "activate",
    );
    done.push(`base plan ${TARGET.basePlanId} activated`);
  }
  if (plan.offer) {
    await playCatalogApi.patchOffer(plan.offer);
    done.push("offer phases updated");
  }
  if (plan.activateOffer) {
    await playCatalogApi.offerAction(
      TARGET.productId,
      TARGET.basePlanId,
      TARGET.offerId,
      "activate",
    );
    done.push(`offer ${TARGET.offerId} activated`);
  }
  for (const id of plan.deactivate) {
    await playCatalogApi.basePlanAction(TARGET.productId, id, "deactivate");
    done.push(`base plan ${id} deactivated`);
  }
  return done;
}

/** The Atlas+ subscription, yearly base plan and 3-day free trial, new. */
export function buildNewCatalog(converted: ConvertedPrices) {
  const packageName = googlePlayPackageName();
  const regions = Object.values(converted.convertedRegionPrices ?? {}).map(
    (r) => ({
      regionCode: r.regionCode,
      newSubscriberAvailability: true,
      price: r.regionCode === "US" ? { ...TARGET.price } : r.price,
    }),
  );
  const other = converted.convertedOtherRegionsPrice;
  const subscription: Subscription = {
    packageName,
    productId: TARGET.productId,
    listings: [{ languageCode: "en-US", title: "Atlas+" }],
    basePlans: [
      {
        basePlanId: TARGET.basePlanId,
        autoRenewingBasePlanType: {
          billingPeriodDuration: "P1Y",
          legacyCompatible: true,
        },
        regionalConfigs: regions,
        ...(other?.usdPrice && other.eurPrice
          ? {
              otherRegionsConfig: {
                usdPrice: other.usdPrice,
                eurPrice: other.eurPrice,
                newSubscriberAvailability: true,
              },
            }
          : {}),
      },
    ],
  };
  const offer: Offer = {
    packageName,
    productId: TARGET.productId,
    basePlanId: TARGET.basePlanId,
    offerId: TARGET.offerId,
    phases: [
      {
        recurrenceCount: 1,
        duration: TARGET.trialDuration,
        regionalConfigs: regions.map((r) => ({
          regionCode: r.regionCode,
          free: {},
        })),
        ...(other ? { otherRegionsConfig: { free: {} } } : {}),
      },
    ],
    regionalConfigs: regions.map((r) => ({
      regionCode: r.regionCode,
      newSubscriberAvailability: true,
    })),
    ...(other
      ? { otherRegionsConfig: { otherRegionsNewSubscriberAvailability: true } }
      : {}),
    targeting: { acquisitionRule: { scope: { anySubscriptionInApp: {} } } },
  };
  return { subscription, offer };
}

/** Creates and activates the subscription, base plan and offer. */
export async function createCatalog(converted: ConvertedPrices) {
  const { subscription, offer } = buildNewCatalog(converted);
  const { repriced, omitted } = await createWithRegionCurrencies(
    subscription,
    converted,
  );
  const kept = new Set(
    subscription.basePlans?.[0].regionalConfigs?.map((r) => r.regionCode),
  );
  offer.regionalConfigs = (
    offer.regionalConfigs as { regionCode: string }[]
  ).filter((r) => kept.has(r.regionCode));
  for (const phase of offer.phases ?? [])
    phase.regionalConfigs = phase.regionalConfigs?.filter((r) =>
      kept.has(r.regionCode),
    );
  await playCatalogApi.basePlanAction(
    TARGET.productId,
    TARGET.basePlanId,
    "activate",
  );
  await playCatalogApi.createOffer(offer);
  await playCatalogApi.offerAction(
    TARGET.productId,
    TARGET.basePlanId,
    TARGET.offerId,
    "activate",
  );
  return [
    `subscription ${TARGET.productId} created`,
    `base plan ${TARGET.basePlanId} activated (${subscription.basePlans?.[0].regionalConfigs?.length} regions)`,
    `offer ${TARGET.offerId} created and activated`,
    ...(repriced.length
      ? [`priced in USD/EUR as Play requires: ${repriced.join(", ")}`]
      : []),
    ...(omitted.length ? [`left for Play Console: ${omitted.join(", ")}`] : []),
  ];
}

/** A refusal about one region, e.g. a currency mismatch or "not billable". */
const REGION_RULE =
  /[Rr]egion code ([A-Z]{2})\b[^.]*at the specified regions version[^.]*\.(?: Expected ([A-Z]{3}) but got [A-Z]{3})?/;

/**
 * Some regions must be billed in USD or EUR under the API's regions version,
 * although price conversion returns local currency. Google names one such
 * region per refusal; reprice it with the USD/EUR price and try again.
 */
export async function createWithRegionCurrencies(
  subscription: Subscription,
  converted: ConvertedPrices,
) {
  const repriced: string[] = [];
  const omitted: string[] = [];
  const fallback: Record<string, Money | undefined> = {
    USD: converted.convertedOtherRegionsPrice?.usdPrice ?? { ...TARGET.price },
    EUR: converted.convertedOtherRegionsPrice?.eurPrice,
  };
  const configs = subscription.basePlans?.[0].regionalConfigs ?? [];
  for (let attempt = 0; attempt < 80; attempt++) {
    try {
      await playCatalogApi.createSubscription(subscription);
      return { repriced, omitted };
    } catch (e) {
      const m =
        e instanceof PlayCatalogError && e.httpStatus === 400
          ? REGION_RULE.exec(e.detail)
          : null;
      const index = m ? configs.findIndex((r) => r.regionCode === m[1]) : -1;
      if (!m || index < 0 || repriced.includes(m[1])) throw e;
      const price = m[2] ? fallback[m[2]] : undefined;
      if (price) {
        configs[index].price = price;
        repriced.push(m[1]);
      } else {
        // Not billable at this API version, or a currency it still expects
        // but Play no longer converts to (e.g. BGN after the euro): leave
        // the region for Play Console, which uses current regions.
        configs.splice(index, 1);
        omitted.push(m[1]);
      }
    }
  }
  throw new PlayCatalogError(
    "create subscription",
    400,
    "Too many currency fixes.",
  );
}
