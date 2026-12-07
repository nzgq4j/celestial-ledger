// Google Play Billing for Atlas+ on Android.
//
// The native side (android/.../PlayBillingPlugin.java) only talks to Google
// Play. Atlas+ is granted by the server: every purchase token goes to
// POST /api/google-play/verify, which checks it with Google, links it to the
// signed-in account (obfuscatedAccountId) and acknowledges it.
import { registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { ApiError, getJson, postJson } from './api';
import { PLANS, type BillingOutcome, type BillingService, type Plan, type PlanId } from './billing';

export interface PlayPhase { formattedPrice: string; priceMicros: number; currency: string; billingPeriod: string; cycles: number }
export interface PlayOffer { offerId: string | null; offerToken: string; phases: PlayPhase[] }
export interface PlayPurchase {
  purchaseToken: string;
  products: string[];
  state: 'purchased' | 'pending' | 'unknown';
  acknowledged: boolean;
  obfuscatedAccountId: string | null;
}

export interface PlayBillingPlugin {
  getProduct(o: { productId: string; basePlanId: string }): Promise<{ offers: PlayOffer[] }>;
  purchase(o: { productId: string; offerToken: string; obfuscatedAccountId: string }): Promise<{ purchases: PlayPurchase[] }>;
  queryPurchases(): Promise<{ purchases: PlayPurchase[] }>;
  addListener(event: 'purchasesUpdated', fn: (e: { purchases: PlayPurchase[] }) => void): Promise<PluginListenerHandle>;
}

export interface PlayCatalog {
  products: { interval: 'month' | 'year'; productId: string; basePlanId: string; trialDays: number }[];
  obfuscatedAccountId: string | null;
}

interface VerifyReply { plan: string; status: string; currentPeriodEnd: string | null }

/** Server error codes from /api/google-play/verify that the paywall explains. */
export type PlayErrorCode = 'stripe_subscription_active' | 'already_subscribed' | 'account_mismatch' | 'unknown_product';

/** Thrown when Play or the server refuses; `code` picks the message. */
export class PlayBillingError extends Error {
  readonly code: string;
  constructor(code: string, message = code) { super(message); this.code = code; this.name = 'PlayBillingError'; }
}

/** The offer to buy: the base plan's free-trial offer when Play offers one to this user, otherwise the base plan. */
export function chooseOffer(offers: PlayOffer[]): PlayOffer | null {
  const trial = offers.find(o => o.offerId && o.phases.length > 1 && o.phases[0].priceMicros === 0);
  return trial ?? offers.find(o => !o.offerId) ?? offers[0] ?? null;
}

/** The recurring price shown on the paywall: the last pricing phase of the base plan. */
export function recurringPrice(offers: PlayOffer[]): string | null {
  const base = offers.find(o => !o.offerId) ?? offers[0];
  const phase = base?.phases[base.phases.length - 1];
  return phase?.formattedPrice ?? null;
}

const toPlanInterval = (plan: PlanId) => (plan === 'year' ? 'year' : 'month');

export class GooglePlayBillingService implements BillingService {
  readonly isDemo = false;
  readonly needsAccount = true;
  readonly canRestore = true;
  private readonly native: PlayBillingPlugin;
  private catalog: Promise<PlayCatalog> | null = null;
  private onVerified: (() => void) | null = null;
  private listening = false;
  private purchasing = false;

  constructor(native: PlayBillingPlugin = registerPlugin<PlayBillingPlugin>('PlayBilling')) {
    this.native = native;
  }

  /** Catalogue plus the account id; reloaded after sign-in changes. */
  private loadCatalog(fresh = false) {
    if (fresh || !this.catalog) this.catalog = getJson<PlayCatalog>('/api/google-play/catalog').catch(e => { this.catalog = null; throw e; });
    return this.catalog;
  }

  private async product(plan: PlanId) {
    const catalog = await this.loadCatalog();
    const product = catalog.products.find(p => p.interval === toPlanInterval(plan));
    if (!product) throw new PlayBillingError('unknown_product');
    const { offers } = await this.native.getProduct({ productId: product.productId, basePlanId: product.basePlanId });
    return { catalog, product, offers };
  }

  async plans(): Promise<Plan[]> {
    try {
      const { offers } = await this.product('year');
      const price = recurringPrice(offers);
      return PLANS.map(p => (p.id === 'year' && price ? { ...p, price } : p));
    } catch {
      return PLANS;
    }
  }

  async isEntitled() { return false; }

  /** Sends purchased tokens to the server. Returns 'active' when any grants Atlas+. */
  private async verify(purchases: PlayPurchase[]): Promise<BillingOutcome> {
    let outcome: BillingOutcome = 'inactive';
    for (const p of purchases) {
      if (p.state !== 'purchased') continue;
      try {
        const reply = await postJson<VerifyReply>('/api/google-play/verify', { purchaseToken: p.purchaseToken });
        if (reply.plan === 'premium') outcome = 'active';
      } catch (e) {
        if (e instanceof ApiError) throw new PlayBillingError(e.message, e.message);
        throw e;
      }
    }
    return outcome;
  }

  /**
   * Catch-up after sign-in: purchases Play reports as not yet acknowledged
   * (an interrupted purchase, or a pending payment that has cleared) go to
   * the server. Errors are ignored; the paywall's restore reports them.
   */
  async sync(): Promise<BillingOutcome> {
    try {
      const { purchases } = await this.native.queryPurchases();
      return await this.verify(purchases.filter(p => !p.acknowledged));
    } catch {
      return 'inactive';
    }
  }

  /** Purchases finished outside the purchase call (pending payments that clear later). */
  listen(onVerified: () => void) {
    this.onVerified = onVerified;
    if (this.listening) return;
    this.listening = true;
    void this.native.addListener('purchasesUpdated', e => {
      // Purchases made through purchase() are verified there; this catches the rest.
      if (this.purchasing) return;
      void this.verify(e.purchases).then(o => { if (o === 'active') this.onVerified?.(); }).catch(() => undefined);
    });
  }

  async purchase(plan: PlanId): Promise<BillingOutcome> {
    // Fresh catalogue so the account id matches whoever is signed in now.
    this.catalog = null;
    const { catalog, product, offers } = await this.product(plan);
    if (!catalog.obfuscatedAccountId) throw new ApiError(401, 'SIGNED_OUT', 'Sign in first.');
    const offer = chooseOffer(offers);
    if (!offer) throw new PlayBillingError('unknown_product');
    let purchases: PlayPurchase[];
    this.purchasing = true;
    try {
      ({ purchases } = await this.native.purchase({ productId: product.productId, offerToken: offer.offerToken, obfuscatedAccountId: catalog.obfuscatedAccountId }));
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code === 'USER_CANCELED') return 'inactive';
      if (code === 'ITEM_ALREADY_OWNED') return this.restore();
      throw new PlayBillingError(code ?? 'ERROR');
    } finally {
      this.purchasing = false;
    }
    if (purchases.some(p => p.state === 'pending')) throw new PlayBillingError('pending');
    return this.verify(purchases);
  }

  async restore(): Promise<BillingOutcome> {
    const { purchases } = await this.native.queryPurchases();
    return this.verify(purchases);
  }

  async manage(): Promise<BillingOutcome> {
    // The server returns the Play subscriptions page for Play members and the
    // Stripe portal for members who joined on the website.
    const { url } = await postJson<{ url: string }>('/api/app/portal', {});
    await Browser.open({ url });
    return 'redirect';
  }
}
