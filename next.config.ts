import type { NextConfig } from "next";

const policy = (img: string) =>
  [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://www.google.com https://www.gstatic.com`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: https://*.supabase.co https://*.google-analytics.com${img}`,
    "font-src 'self' data:",
    "connect-src 'self' https://*.supabase.co https://*.google-analytics.com https://www.google.com",
    "frame-src https://www.google.com https://recaptcha.google.com",
    "worker-src 'self' blob:",
    "upgrade-insecure-requests",
  ].join("; ");
const contentSecurityPolicy = policy("");
// BlueDeck (/deck, administrators only) shows Bluesky's images, avatars, video thumbnails and link
// card images; its own calls still go to this site only.
const deckSecurityPolicy = policy(
  " https://cdn.bsky.app https://video.bsky.app https://video.cdn.bsky.app https://cardyb.bsky.app",
);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The badge and tarot share cards read their art from the app's folder.
  outputFileTracingIncludes: {
    "/api/og/badge": ["./celestial-atlas/share-art/badges/*.png"],
    "/api/og/ask": ["./celestial-atlas/share-art/ask/*.png"],
    "/api/og/tarot": [
      "./celestial-atlas/src/assets/cards/**/*.svg",
      "./celestial-atlas/share-art/**/*.jpg",
    ],
  },
  // Normalize Vercel Marketplace and local Supabase public variable names into
  // application-owned browser-safe aliases. Never map a secret here.
  env: {
    NEXT_PUBLIC_CELESTIAL_SUPABASE_URL:
      process.env.NEXT_PUBLIC_STORAGE_SUPABASE_URL ??
      process.env.NEXT_PUBLIC_SUPABASE_URL ??
      process.env.SUPABASE_URL ??
      "",
    NEXT_PUBLIC_CELESTIAL_SUPABASE_KEY:
      process.env.NEXT_PUBLIC_STORAGE_SUPABASE_ANON_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      process.env.SUPABASE_PUBLISHABLE_KEY ??
      "",
  },
  // The website has two parts. The public pages (home, support, intentions,
  // privacy, terms and the Reading Room) are static HTML written by celestial-atlas/prerender.ts and load no
  // app code. The Celestial Atlas app (built from celestial-atlas/ into
  // public/ by `npm run build`) lives under /m and routes on the client.
  rewrites: async () => ({
    beforeFiles: [],
    afterFiles: [
      { source: "/", destination: "/home.html" },
      { source: "/support", destination: "/support.html" },
      { source: "/intentions", destination: "/intentions.html" },
      { source: "/privacy", destination: "/privacy.html" },
      { source: "/terms", destination: "/terms.html" },
      // The Personal Year campaign (celestial-atlas/personal-year-pages.ts).
      {
        source: "/personal-year-calculator",
        destination: "/personal-year-calculator.html",
      },
      { source: "/numerology", destination: "/numerology.html" },
      {
        source: "/numerology/:year(\\d{4})",
        destination: "/numerology/:year.html",
      },
      {
        source: "/numerology/:year(\\d{4})/:slug([a-z0-9-]+)",
        destination: "/numerology/:year/:slug.html",
      },
      { source: "/deck", destination: "/deck.html" },
      // The Reading Room: an index page and one static page per article. Its
      // JSON (read by the app) and images are served as files.
      { source: "/reading-room", destination: "/reading-room.html" },
      {
        source: "/reading-room/:slug([a-z0-9-]+)",
        destination: "/reading-room/:slug.html",
      },
      { source: "/m", destination: "/app.html" },
      { source: "/m/:path*", destination: "/app.html" },
    ],
    fallback: [],
  }),
  redirects: async () => [
    // Addresses from the retired website.
    ...[
      "/horoscopes",
      "/horoscopes/:sign",
      "/weekly-readings/:path*",
      "/clock",
    ].map((source) => ({ source, destination: "/m/stars", permanent: true })),
    ...[
      "/daily-readings/:path*",
      "/method",
      "/samples/:path*",
      "/blog/:path*",
      "/journal/:slug",
    ].map((source) => ({ source, destination: "/m/today", permanent: true })),
    { source: "/contact", destination: "/support#contact", permanent: true },
    // CA-001 was withdrawn on 2026-12-17 and replaced by this article.
    {
      source: "/reading-room/how-astrology-readings-work",
      destination: "/reading-room/sun-moon-rising-signs",
      permanent: true,
    },
    ...[
      "/account/:path*",
      "/membership",
      "/reports/:path*",
      "/auth/login",
      "/auth/create-account",
      "/auth/forgot-password",
      "/auth/update-password",
      "/auth/check-email",
      "/auth/claim-subscription",
    ].map((source) => ({
      source,
      destination: "/m/profile",
      permanent: false,
    })),
    // App addresses from before the app moved under /m: bookmarks, installed
    // home-screen apps and links in older notifications and emails. Query
    // strings (such as ?code= after sign-in) are passed on.
    ...[
      "today",
      "stars",
      "numbers",
      "tarot",
      "journal",
      "report",
      "profile",
    ].map((screen) => ({
      // "/tarot" and "/numbers" themselves are shared-reading pages (app/tarot/route.ts,
      // app/numbers/route.ts), which send any other such address to the app; only their
      // sub-paths redirect here.
      source:
        screen === "tarot" || screen === "numbers"
          ? `/${screen}/:path+`
          : `/${screen}/:path*`,
      destination: `/m/${screen}/:path*`,
      permanent: true,
    })),
  ],
  headers: async () => [
    {
      // The app shell is revalidated on every load so a release reaches readers at once.
      source: "/app.html",
      headers: [{ key: "Cache-Control", value: "no-cache" }],
    },
    {
      // The service worker must update promptly and only control this site.
      source: "/sw.js",
      headers: [
        { key: "Cache-Control", value: "no-cache" },
        { key: "Service-Worker-Allowed", value: "/" },
      ],
    },
    {
      source: "/assets/:path*",
      headers: [
        { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
      ],
    },
    {
      source: "/(.*)",
      headers: [
        {
          key: "Content-Security-Policy",
          value: contentSecurityPolicy,
        },
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
        { key: "X-DNS-Prefetch-Control", value: "off" },
        { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        {
          key: "Permissions-Policy",
          value: "camera=(), microphone=(), geolocation=()",
        },
      ],
    },
    // The Bluesky admin screen is private: never indexed.
    ...["/m/bluesky", "/m/bluesky/:path*"].map((source) => ({
      source,
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    })),
    ...["/deck", "/deck.html"].map((source) => ({
      source,
      headers: [
        { key: "Content-Security-Policy", value: deckSecurityPolicy },
        { key: "Cache-Control", value: "no-cache" },
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
        { key: "Referrer-Policy", value: "same-origin" },
      ],
    })),
  ],
};

export default nextConfig;
