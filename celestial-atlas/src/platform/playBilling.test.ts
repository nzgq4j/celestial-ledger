import { beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({ post: vi.fn(), get: vi.fn() }));
const browser = vi.hoisted(() => ({ open: vi.fn() }));
vi.mock('./api', async () => {
  const actual = await vi.importActual<typeof import('./api')>('./api');
  return { ...actual, postJson: api.post, getJson: api.get };
});
vi.mock('@capacitor/browser', () => ({ Browser: browser }));

const { ApiError } = await import('./api');
const { GooglePlayBillingService, PlayBillingError, chooseOffer, recurringPrice } = await import('./playBilling');
type Native = import('./playBilling').PlayBillingPlugin;
type Offer = import('./playBilling').PlayOffer;
type Purchase = import('./playBilling').PlayPurchase;

const yearly = { formattedPrice: '6,99 €', priceMicros: 6_990_000, currency: 'EUR', billingPeriod: 'P1Y', cycles: 0 };
const free = { formattedPrice: 'Free', priceMicros: 0, currency: 'EUR', billingPeriod: 'P3D', cycles: 1 };
const BASE: Offer = { offerId: null, offerToken: 'tok-base', phases: [yearly] };
const TRIAL: Offer = { offerId: 'free-trial', offerToken: 'tok-trial', phases: [free, yearly] };
const CATALOG = {
  products: [{ interval: 'year', productId: 'atlas', basePlanId: 'yearly', trialDays: 3 }],
  obfuscatedAccountId: 'acct-hash',
};
const bought = (over: Partial<Purchase> = {}): Purchase => ({
  purchaseToken: 'purchase-token-1', products: ['atlas'], state: 'purchased', acknowledged: false, obfuscatedAccountId: 'acct-hash', ...over,
});

function fakeNative(over: Partial<Native> = {}): Native {
  return {
    getProduct: vi.fn(async () => ({ offers: [BASE, TRIAL] })),
    purchase: vi.fn(async () => ({ purchases: [bought()] })),
    queryPurchases: vi.fn(async () => ({ purchases: [] })),
    addListener: vi.fn(async () => ({ remove: async () => undefined })),
    ...over,
  };
}

describe('offer choice', () => {
  it('prefers the free-trial offer, then the base plan', () => {
    expect(chooseOffer([BASE, TRIAL])).toBe(TRIAL);
    expect(chooseOffer([BASE])).toBe(BASE);
    expect(chooseOffer([])).toBeNull();
  });
  it('shows the recurring base-plan price', () => {
    expect(recurringPrice([TRIAL, BASE])).toBe('6,99 €');
  });
});

describe('Google Play billing', () => {
  beforeEach(() => { api.post.mockReset(); api.get.mockReset(); browser.open.mockReset(); api.get.mockResolvedValue(CATALOG); });

  it('requires an account and offers restore', () => {
    const svc = new GooglePlayBillingService(fakeNative());
    expect(svc.needsAccount).toBe(true);
    expect(svc.canRestore).toBe(true);
    expect(svc.isDemo).toBe(false);
  });

  it('uses the store price on the paywall', async () => {
    const [plan] = await new GooglePlayBillingService(fakeNative()).plans();
    expect(plan.price).toBe('6,99 €');
  });

  it('buys the trial offer for the signed-in account and lets the server grant Atlas+', async () => {
    const native = fakeNative();
    api.post.mockResolvedValue({ plan: 'premium', status: 'trialing', currentPeriodEnd: null });
    expect(await new GooglePlayBillingService(native).purchase('year')).toBe('active');
    expect(native.getProduct).toHaveBeenCalledWith({ productId: 'atlas', basePlanId: 'yearly' });
    expect(native.purchase).toHaveBeenCalledWith({ productId: 'atlas', offerToken: 'tok-trial', obfuscatedAccountId: 'acct-hash' });
    expect(api.post).toHaveBeenCalledWith('/api/google-play/verify', { purchaseToken: 'purchase-token-1' });
  });

  it('never grants Atlas+ without the server', async () => {
    api.post.mockResolvedValue({ plan: 'free', status: 'incomplete', currentPeriodEnd: null });
    expect(await new GooglePlayBillingService(fakeNative()).purchase('year')).toBe('inactive');
  });

  it('treats a cancelled purchase sheet as no change', async () => {
    const native = fakeNative({ purchase: vi.fn(async () => { throw Object.assign(new Error('x'), { code: 'USER_CANCELED' }); }) });
    expect(await new GooglePlayBillingService(native).purchase('year')).toBe('inactive');
    expect(api.post).not.toHaveBeenCalled();
  });

  it('reports a pending payment without verifying it', async () => {
    const native = fakeNative({ purchase: vi.fn(async () => ({ purchases: [bought({ state: 'pending' })] })) });
    await expect(new GooglePlayBillingService(native).purchase('year')).rejects.toMatchObject({ code: 'pending' });
    expect(api.post).not.toHaveBeenCalled();
  });

  it('refuses to buy while signed out', async () => {
    api.get.mockResolvedValue({ ...CATALOG, obfuscatedAccountId: null });
    const native = fakeNative();
    await expect(new GooglePlayBillingService(native).purchase('year')).rejects.toBeInstanceOf(ApiError);
    expect(native.purchase).not.toHaveBeenCalled();
  });

  it('passes server refusals on as codes the paywall explains', async () => {
    api.post.mockRejectedValue(new ApiError(409, 'REQUEST_FAILED', 'stripe_subscription_active'));
    const err = await new GooglePlayBillingService(fakeNative()).purchase('year').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(PlayBillingError);
    expect((err as InstanceType<typeof PlayBillingError>).code).toBe('stripe_subscription_active');
  });

  it('restores an already-owned subscription through the server', async () => {
    const native = fakeNative({
      purchase: vi.fn(async () => { throw Object.assign(new Error('x'), { code: 'ITEM_ALREADY_OWNED' }); }),
      queryPurchases: vi.fn(async () => ({ purchases: [bought({ acknowledged: true })] })),
    });
    api.post.mockResolvedValue({ plan: 'premium', status: 'active', currentPeriodEnd: null });
    expect(await new GooglePlayBillingService(native).purchase('year')).toBe('active');
  });

  it('restore reports nothing found as inactive', async () => {
    expect(await new GooglePlayBillingService(fakeNative()).restore()).toBe('inactive');
  });

  it('sync sends only unacknowledged purchases and never throws', async () => {
    const native = fakeNative({ queryPurchases: vi.fn(async () => ({ purchases: [bought({ acknowledged: true }), bought({ purchaseToken: 'purchase-token-2' })] })) });
    api.post.mockResolvedValue({ plan: 'premium', status: 'active', currentPeriodEnd: null });
    expect(await new GooglePlayBillingService(native).sync()).toBe('active');
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith('/api/google-play/verify', { purchaseToken: 'purchase-token-2' });
    api.post.mockRejectedValue(new Error('offline'));
    expect(await new GooglePlayBillingService(native).sync()).toBe('inactive');
  });

  it('opens the management page the server chooses', async () => {
    api.post.mockResolvedValue({ url: 'https://play.google.com/store/account/subscriptions', provider: 'google_play' });
    expect(await new GooglePlayBillingService(fakeNative()).manage()).toBe('redirect');
    expect(browser.open).toHaveBeenCalledWith({ url: 'https://play.google.com/store/account/subscriptions' });
  });
});
