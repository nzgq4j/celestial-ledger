import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { PRIVATE_RESPONSE_HEADERS, readLimitedJson } from "@/lib/api-security";
import {
  TARGET,
  PlayCatalogError,
  applyCatalog,
  buildNewCatalog,
  createCatalog,
  describeCatalog,
  planCatalog,
  playCatalogApi,
} from "@/lib/google-play/catalog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** "apply" must name the exact target so a stray call cannot write. */
export const APPLY_CONFIRMATION = "atlas yearly USD 6.99 P3D";

const schema = z
  .object({
    mode: z.enum(["read", "apply"]),
    confirm: z.string().max(100).optional(),
  })
  .strict();

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: PRIVATE_RESPONSE_HEADERS });

function authorized(request: Request) {
  const expected = process.env.PLAY_CATALOG_ADMIN_SECRET;
  const given = request.headers.get("authorization") ?? "";
  if (!expected || expected.length < 32) return false;
  const a = Buffer.from(given),
    b = Buffer.from(`Bearer ${expected}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function load() {
  const [subscription, offer, converted] = await Promise.all([
    playCatalogApi.getSubscription(TARGET.productId),
    playCatalogApi.getOffer(
      TARGET.productId,
      TARGET.basePlanId,
      TARGET.offerId,
    ),
    playCatalogApi.convertPrice(TARGET.price),
  ]);
  return { subscription, offer, converted };
}

/**
 * Temporary owner tool (PLAY_CATALOG_ADMIN_SECRET bearer). "read" shows the
 * current Atlas+ catalogue and the planned changes without writing; "apply"
 * sets yearly to US$6.99 (Play converts other regions), the free trial to
 * 3 days, and deactivates monthly. Delete once the catalogue is set.
 */
export async function POST(request: Request) {
  if (!authorized(request)) return json({ error: "Unauthorized." }, 401);
  let body: unknown;
  try {
    body = await readLimitedJson(request, 1_024);
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return json({ error: "Invalid request." }, 422);
  const { mode, confirm } = parsed.data;
  if (mode === "apply" && confirm !== APPLY_CONFIRMATION)
    return json({ error: "Confirmation does not match." }, 422);

  try {
    if (mode === "read") {
      const products = await playCatalogApi.listProducts();
      if (
        !products.subscriptions.some((s) => s.productId === TARGET.productId)
      ) {
        const { subscription } = buildNewCatalog(
          await playCatalogApi.convertPrice(TARGET.price),
        );
        return json({
          mode,
          products,
          willCreate: describeCatalog(subscription, null),
        });
      }
      const before = await load();
      const plan = planCatalog(
        before.subscription,
        before.offer,
        before.converted,
      );
      return json({
        mode,
        products,
        current: describeCatalog(before.subscription, before.offer),
        changes: plan.changes,
        problems: plan.problems,
      });
    }
    const products = await playCatalogApi.listProducts();
    if (!products.subscriptions.some((s) => s.productId === TARGET.productId)) {
      const applied = await createCatalog(
        await playCatalogApi.convertPrice(TARGET.price),
      );
      const after = await load();
      return json({
        mode,
        applied,
        after: describeCatalog(after.subscription, after.offer),
      });
    }
    const before = await load();
    const plan = planCatalog(
      before.subscription,
      before.offer,
      before.converted,
    );
    const current = describeCatalog(before.subscription, before.offer);
    if (plan.problems.length)
      return json({ mode, current, problems: plan.problems, applied: [] }, 409);

    const applied = await applyCatalog(plan);
    const after = await load();
    return json({
      mode,
      applied,
      after: describeCatalog(after.subscription, after.offer),
      remaining: planCatalog(after.subscription, after.offer, after.converted)
        .changes,
    });
  } catch (e) {
    if (e instanceof PlayCatalogError)
      return json(
        {
          error: e.message,
          step: e.step,
          status: e.httpStatus,
          detail: e.detail,
        },
        502,
      );
    return json(
      {
        error:
          e instanceof Error ? e.message : "Play catalogue request failed.",
      },
      502,
    );
  }
}
