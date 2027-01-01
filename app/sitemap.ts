import fs from "node:fs";
import path from "node:path";
import type { MetadataRoute } from "next";
import { isPrivatePath } from "@/lib/private-paths";

const base = (
  process.env.NEXT_PUBLIC_APP_URL ?? "https://celestialatlas.app"
).replace(/\/$/, "");

interface ReadingRoomCard {
  slug: string;
  datePublished: string;
  dateModified: string | null;
}

/** Published Reading Room articles, from the list the app build writes into public/. */
function readingRoom(): ReadingRoomCard[] {
  try {
    const file = path.join(
      process.cwd(),
      "public",
      "reading-room",
      "articles.json",
    );
    const data = JSON.parse(fs.readFileSync(file, "utf8")) as {
      articles?: ReadingRoomCard[];
    };
    return (data.articles ?? []).filter((a) =>
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a.slug),
    );
  } catch {
    return [];
  }
}

interface CampaignPage {
  path: string;
  lastModified: string | null;
}

/** Published campaign pages (Personal Year), from the list the app build writes into public/. */
function campaignPages(): CampaignPage[] {
  try {
    const file = path.join(process.cwd(), "public", "campaign-pages.json");
    const data = JSON.parse(fs.readFileSync(file, "utf8")) as {
      pages?: CampaignPage[];
    };
    return (data.pages ?? []).filter((p) =>
      /^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(p.path),
    );
  } catch {
    return [];
  }
}

/** Public pages and public app screens. Private screens (profile, journal, report) are left out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "/", priority: 1, changeFrequency: "daily" as const },
    { path: "/support", priority: 0.5, changeFrequency: "monthly" as const },
    {
      path: "/intentions",
      priority: 0.6,
      changeFrequency: "monthly" as const,
    },
    { path: "/m/today", priority: 0.8, changeFrequency: "daily" as const },
    { path: "/m/stars", priority: 0.8, changeFrequency: "daily" as const },
    { path: "/m/numbers", priority: 0.7, changeFrequency: "weekly" as const },
    { path: "/m/tarot", priority: 0.7, changeFrequency: "weekly" as const },
    { path: "/m/ask", priority: 0.6, changeFrequency: "monthly" as const },
    {
      path: "/reading-room",
      priority: 0.7,
      changeFrequency: "weekly" as const,
    },
    { path: "/privacy", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/terms", priority: 0.3, changeFrequency: "yearly" as const },
  ]
    .filter(({ path }) => !isPrivatePath(path))
    .map(({ path, priority, changeFrequency }) => ({
      url: `${base}${path}`,
      priority,
      changeFrequency,
    }));
  const articles = readingRoom().map((a) => ({
    url: `${base}/reading-room/${a.slug}`,
    lastModified: (a.dateModified ?? a.datePublished).slice(0, 10),
    priority: 0.6,
    changeFrequency: "monthly" as const,
  }));
  const campaign = campaignPages().map((p) => ({
    url: `${base}${p.path}`,
    ...(p.lastModified ? { lastModified: p.lastModified } : {}),
    priority: 0.6,
    changeFrequency: "monthly" as const,
  }));
  return [...pages, ...articles, ...campaign];
}
