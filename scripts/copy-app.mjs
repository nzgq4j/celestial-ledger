// Copies the built app (celestial-atlas/dist) into public/, where Next.js serves it.
// The copied files are build output and are git-ignored.
import fs from "node:fs";
import path from "node:path";

const from = path.resolve("celestial-atlas/dist");
const to = path.resolve("public");
if (!fs.existsSync(path.join(from, "index.html")))
  throw new Error("celestial-atlas/dist is missing; run the app build first.");
fs.rmSync(path.join(to, "assets"), { recursive: true, force: true });
// The Reading Room is rebuilt in full each time, so unpublished or renamed files never linger.
fs.rmSync(path.join(to, "reading-room"), { recursive: true, force: true });
fs.rmSync(path.join(to, "reading-room.html"), { force: true });
// So are the campaign pages (celestial-atlas/personal-year-pages.ts).
fs.rmSync(path.join(to, "numerology"), { recursive: true, force: true });
fs.rmSync(path.join(to, "numerology.html"), { force: true });
fs.cpSync(from, to, { recursive: true });
// The app shell is served as /app.html (the fallback for app addresses), so
// that "/" can serve the static home page instead of the shell.
fs.renameSync(path.join(to, "index.html"), path.join(to, "app.html"));
console.log("Copied the app build into public/.");
