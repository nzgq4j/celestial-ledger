package com.celestialatlas.app;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.android.billingclient.api.AccountIdentifiers;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Google Play Billing for Atlas+ (auto-renewing subscriptions only).
 *
 * The app never grants Atlas+ from this plugin. Every purchase token goes to
 * POST /api/google-play/verify, which checks it with Google, stores the
 * membership and acknowledges the purchase. JavaScript side:
 * src/platform/playBilling.ts.
 */
@CapacitorPlugin(name = "PlayBilling")
public class PlayBillingPlugin extends Plugin implements PurchasesUpdatedListener {

    private BillingClient client;
    /** The call waiting for the result of launchBillingFlow, if any. */
    @Nullable private PluginCall pendingPurchase;

    @Override
    public void load() {
        client = BillingClient.newBuilder(getContext())
            .setListener(this)
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection()
            .build();
    }

    @Override
    protected void handleOnDestroy() {
        if (client != null) client.endConnection();
    }

    private interface Ready { void run(); }

    /** Runs `next` once the client is connected; rejects the call otherwise. */
    private void whenReady(PluginCall call, Ready next) {
        if (client.isReady()) { next.run(); return; }
        client.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(@NonNull BillingResult result) {
                if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) next.run();
                else reject(call, result);
            }
            @Override
            public void onBillingServiceDisconnected() { /* auto-reconnection handles later calls */ }
        });
    }

    private static String codeName(int code) {
        switch (code) {
            case BillingClient.BillingResponseCode.USER_CANCELED: return "USER_CANCELED";
            case BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED: return "ITEM_ALREADY_OWNED";
            case BillingClient.BillingResponseCode.BILLING_UNAVAILABLE: return "BILLING_UNAVAILABLE";
            case BillingClient.BillingResponseCode.ITEM_UNAVAILABLE: return "ITEM_UNAVAILABLE";
            case BillingClient.BillingResponseCode.SERVICE_UNAVAILABLE: return "SERVICE_UNAVAILABLE";
            case BillingClient.BillingResponseCode.SERVICE_DISCONNECTED: return "SERVICE_DISCONNECTED";
            case BillingClient.BillingResponseCode.NETWORK_ERROR: return "NETWORK_ERROR";
            case BillingClient.BillingResponseCode.FEATURE_NOT_SUPPORTED: return "FEATURE_NOT_SUPPORTED";
            case BillingClient.BillingResponseCode.DEVELOPER_ERROR: return "DEVELOPER_ERROR";
            default: return "ERROR";
        }
    }

    private static void reject(PluginCall call, BillingResult result) {
        call.reject(result.getDebugMessage(), codeName(result.getResponseCode()));
    }

    private void queryProduct(PluginCall call, String productId, ProductReady next) {
        QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
            .setProductList(Collections.singletonList(
                QueryProductDetailsParams.Product.newBuilder()
                    .setProductId(productId)
                    .setProductType(BillingClient.ProductType.SUBS)
                    .build()))
            .build();
        client.queryProductDetailsAsync(params, (result, details) -> {
            if (result.getResponseCode() != BillingClient.BillingResponseCode.OK) { reject(call, result); return; }
            List<ProductDetails> list = details.getProductDetailsList();
            if (list.isEmpty()) { call.reject("Product not found", "ITEM_UNAVAILABLE"); return; }
            next.run(list.get(0));
        });
    }

    private interface ProductReady { void run(ProductDetails product); }

    /** Offers for one base plan: the base plan itself and any offers (such as the free trial). */
    @PluginMethod
    public void getProduct(PluginCall call) {
        String productId = call.getString("productId");
        String basePlanId = call.getString("basePlanId");
        if (productId == null || basePlanId == null) { call.reject("productId and basePlanId are required", "DEVELOPER_ERROR"); return; }
        whenReady(call, () -> queryProduct(call, productId, product -> {
            JSArray offers = new JSArray();
            List<ProductDetails.SubscriptionOfferDetails> all = product.getSubscriptionOfferDetails();
            if (all != null) {
                for (ProductDetails.SubscriptionOfferDetails offer : all) {
                    if (!basePlanId.equals(offer.getBasePlanId())) continue;
                    JSArray phases = new JSArray();
                    for (ProductDetails.PricingPhase phase : offer.getPricingPhases().getPricingPhaseList()) {
                        JSObject p = new JSObject();
                        p.put("formattedPrice", phase.getFormattedPrice());
                        p.put("priceMicros", phase.getPriceAmountMicros());
                        p.put("currency", phase.getPriceCurrencyCode());
                        p.put("billingPeriod", phase.getBillingPeriod());
                        p.put("cycles", phase.getBillingCycleCount());
                        phases.put(p);
                    }
                    JSObject o = new JSObject();
                    o.put("offerId", offer.getOfferId());
                    o.put("offerToken", offer.getOfferToken());
                    o.put("phases", phases);
                    offers.put(o);
                }
            }
            JSObject ret = new JSObject();
            ret.put("offers", offers);
            call.resolve(ret);
        }));
    }

    /** Opens Google Play's purchase sheet. Resolves with the purchase once Play reports it. */
    @PluginMethod
    public void purchase(PluginCall call) {
        String productId = call.getString("productId");
        String offerToken = call.getString("offerToken");
        String accountId = call.getString("obfuscatedAccountId");
        if (productId == null || offerToken == null || accountId == null) {
            call.reject("productId, offerToken and obfuscatedAccountId are required", "DEVELOPER_ERROR");
            return;
        }
        if (pendingPurchase != null) { call.reject("A purchase is already in progress", "DEVELOPER_ERROR"); return; }
        whenReady(call, () -> queryProduct(call, productId, product -> getActivity().runOnUiThread(() -> {
            BillingFlowParams params = BillingFlowParams.newBuilder()
                .setProductDetailsParamsList(Collections.singletonList(
                    BillingFlowParams.ProductDetailsParams.newBuilder()
                        .setProductDetails(product)
                        .setOfferToken(offerToken)
                        .build()))
                .setObfuscatedAccountId(accountId)
                .build();
            call.setKeepAlive(true);
            pendingPurchase = call;
            BillingResult launched = client.launchBillingFlow(getActivity(), params);
            if (launched.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                pendingPurchase = null;
                call.setKeepAlive(false);
                reject(call, launched);
            }
        })));
    }

    @Override
    public void onPurchasesUpdated(@NonNull BillingResult result, @Nullable List<Purchase> purchases) {
        PluginCall call = pendingPurchase;
        pendingPurchase = null;
        JSArray list = toJs(purchases);
        if (call != null) {
            call.setKeepAlive(false);
            if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                JSObject ret = new JSObject();
                ret.put("purchases", list);
                call.resolve(ret);
            } else {
                reject(call, result);
            }
            getBridge().releaseCall(call);
            return;
        }
        // Purchases that complete later (pending payment methods) or outside a
        // purchase call still reach the app, which sends them for verification.
        if (result.getResponseCode() == BillingClient.BillingResponseCode.OK && list.length() > 0) {
            JSObject event = new JSObject();
            event.put("purchases", list);
            notifyListeners("purchasesUpdated", event, true);
        }
    }

    /** Current subscription purchases on this Google account, for restore and catch-up. */
    @PluginMethod
    public void queryPurchases(PluginCall call) {
        whenReady(call, () -> client.queryPurchasesAsync(
            QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.SUBS).build(),
            (result, purchases) -> {
                if (result.getResponseCode() != BillingClient.BillingResponseCode.OK) { reject(call, result); return; }
                JSObject ret = new JSObject();
                ret.put("purchases", toJs(purchases));
                call.resolve(ret);
            }));
    }

    private static JSArray toJs(@Nullable List<Purchase> purchases) {
        JSArray out = new JSArray();
        if (purchases == null) return out;
        for (Purchase purchase : purchases) {
            JSObject p = new JSObject();
            p.put("purchaseToken", purchase.getPurchaseToken());
            p.put("products", new JSArray(new ArrayList<>(purchase.getProducts())));
            p.put("state", purchase.getPurchaseState() == Purchase.PurchaseState.PURCHASED ? "purchased"
                : purchase.getPurchaseState() == Purchase.PurchaseState.PENDING ? "pending" : "unknown");
            p.put("acknowledged", purchase.isAcknowledged());
            AccountIdentifiers ids = purchase.getAccountIdentifiers();
            p.put("obfuscatedAccountId", ids == null ? null : ids.getObfuscatedAccountId());
            out.put(p);
        }
        return out;
    }
}
