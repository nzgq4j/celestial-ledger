/**
 * Private addresses: admin screens (BlueDeck at /deck, the Bluesky admin at
 * /m/bluesky), admin and auth APIs, and member pages. They never go in the
 * sitemap (app/sitemap.ts filters them out).
 */
export const PRIVATE_PATHS = [
  "/deck",
  "/api",
  "/auth",
  "/m/bluesky",
  "/m/profile",
  "/m/journal",
  "/m/report",
];
export const isPrivatePath = (path: string) =>
  PRIVATE_PATHS.some(
    (p) => path === p || path.startsWith(`${p}/`) || path.startsWith(`${p}.`),
  );
