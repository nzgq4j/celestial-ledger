import type { MetadataRoute } from "next";

const base = (
  process.env.NEXT_PUBLIC_APP_URL ?? "https://celestialatlas.app"
).replace(/\/$/, "");

/** Public pages and public app screens. Private screens (profile, journal, report) are left out. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { path: "/", priority: 1, changeFrequency: "daily" as const },
    { path: "/support", priority: 0.5, changeFrequency: "monthly" as const },
    { path: "/m/today", priority: 0.8, changeFrequency: "daily" as const },
    { path: "/m/stars", priority: 0.8, changeFrequency: "daily" as const },
    { path: "/m/numbers", priority: 0.7, changeFrequency: "weekly" as const },
    { path: "/m/tarot", priority: 0.7, changeFrequency: "weekly" as const },
    { path: "/privacy", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/terms", priority: 0.3, changeFrequency: "yearly" as const },
  ].map(({ path, priority, changeFrequency }) => ({
    url: `${base}${path}`,
    priority,
    changeFrequency,
  }));
}
