// Checks the 2027 Personal Year marketing copy against platform limits and the house style.
// Usage: node docs/campaigns/personal-year/2027/tools/check-copy.mjs
// Exits 1 if any check fails. Reads files only; sends nothing.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(root, f), "utf8");
const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
const graphemes = (s) => [...segmenter.segment(s)].length;

const failures = [];
const report = [];
const limit = (label, text, max, count = graphemes) => {
  const n = count(text);
  report.push(
    `${n <= max ? "ok  " : "FAIL"} ${String(n).padStart(4)} / ${max}  ${label}`,
  );
  if (n > max) failures.push(`${label}: ${n} > ${max}`);
};

/** Splits a Markdown file into its ### sections: [{ heading, body }]. */
const sections = (md) =>
  md
    .split(/^### /m)
    .slice(1)
    .map((s) => ({
      heading: s.slice(0, s.indexOf("\n")).trim(),
      body: s.slice(s.indexOf("\n") + 1),
    }));
const fenced = (body) => body.match(/```text\n([\s\S]*?)\n```/)?.[1];
const field = (body, name) =>
  body.match(new RegExp(`\\*\\*${name}:\\*\\* (.+)`))?.[1]?.trim();

// Google Play custom store listing: name 30, short description 80, full description 4000 (characters).
for (const { heading, body } of sections(read("store-listing.md"))) {
  const name = field(body, "App name");
  if (!name) continue;
  limit(`Play ${heading}: app name`, name, 30);
  limit(
    `Play ${heading}: short description`,
    field(body, "Short description") ?? "",
    80,
  );
  limit(`Play ${heading}: full description`, fenced(body) ?? "", 4000);
}

// Social: the whole post as pasted, link included.
const social = read("social.md");
const parts = social.split(/^## /m);
const part = (title) => parts.find((p) => p.startsWith(title)) ?? "";
for (const { heading, body } of sections(part("Bluesky")))
  limit(heading, fenced(body) ?? "", 300);
for (const { heading, body } of sections(part("Threads")))
  limit(heading, fenced(body) ?? "", 500);
for (const { heading, body } of sections(part("Instagram")))
  limit(heading, fenced(body) ?? "", 2200);
for (const { heading, body } of sections(part("Pinterest"))) {
  limit(`${heading}: title`, body.match(/- Title: (.+)/)?.[1] ?? "", 100);
  limit(
    `${heading}: description`,
    body.match(/- Description: (.+)/)?.[1] ?? "",
    500,
  );
}
for (const { heading, body } of sections(part("Announcements")))
  limit(`Announcement ${heading}`, fenced(body) ?? "", 300);

// Counts of items the Stage 4 brief asks for.
const expect = (label, n, want) => {
  report.push(`${n === want ? "ok  " : "FAIL"} ${label}: ${n} (want ${want})`);
  if (n !== want) failures.push(`${label}: ${n}, want ${want}`);
};
expect("Bluesky posts", sections(part("Bluesky")).length, 9);
expect("Threads posts", sections(part("Threads")).length, 9);
expect("Instagram posts", sections(part("Instagram")).length, 9);
expect("Pinterest pins", sections(part("Pinterest")).length, 9);
expect("Announcements", sections(part("Announcements")).length, 5);
expect(
  "Video scripts",
  (read("videos.md").match(/^## Video \d/gm) ?? []).length,
  3,
);
expect("Emails", (read("emails.md").match(/^## Email \d/gm) ?? []).length, 3);

// House style, on every copy file. URLs and inline code are removed first, so a card format
// such as format=landscape is not read as prose.
const files = [
  "store-listing.md",
  "social.md",
  "emails.md",
  "videos.md",
  "reading-room-article/article.md",
  "measurement.md",
  "README.md",
];
const banned = [
  "delve",
  "tapestry",
  "landscape",
  "realm",
  "unlock",
  "harness",
  "journey",
  "embark",
  "navigate",
  "transformative",
  "powerful",
  "destiny",
  "destined",
  "manifest",
  "vibration",
  "cosmic",
  "paradox",
  "guaranteed",
  "don't miss",
  "last chance",
  "limited time",
  "hurry",
  "countdown",
];
for (const f of files) {
  const raw = read(f);
  const prose = raw.replace(/https?:\/\/\S+/g, " ").replace(/`[^`\n]*`/g, " ");
  if (/[\u2013\u2014]/.test(raw))
    failures.push(`${f}: contains an en or em dash`);
  // README.md states the rules, so it names the banned words; it is checked for dashes only.
  for (const w of f === "README.md" ? [] : banned) {
    const re = new RegExp(`\\b${w.replace(/'/g, "['’]")}`, "i");
    if (re.test(prose)) failures.push(`${f}: contains "${w}"`);
  }
  if (f !== "README.md" && /personal year (11|22)\b/i.test(prose))
    failures.push(`${f}: mentions Personal Year 11 or 22`);
  // Every campaign link carries the campaign tag.
  for (const url of raw.match(
    /https:\/\/www\.celestialatlas\.app[^\s`)]*utm_[^\s`)]*/g,
  ) ?? []) {
    if (!url.includes("utm_campaign=personal_year_2027"))
      failures.push(`${f}: link without the campaign tag: ${url}`);
  }
  report.push(`ok   style scanned  ${f}`);
}

console.log(report.join("\n"));
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n- ${failures.join("\n- ")}`);
  process.exit(1);
}
console.log("\nAll checks passed.");
