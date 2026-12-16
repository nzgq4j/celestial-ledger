#!/usr/bin/env node
// Syncs the Google Play main store listing with docs/store/google-play.
//
//   node scripts/play-listing.mjs --local     check the files only (no network)
//   node scripts/play-listing.mjs             dry run: compare with Play, stage
//                                             the changes in an edit, validate
//                                             it, then discard it
//   node scripts/play-listing.mjs --publish   the same, then commit the edit
//
// Credentials: GOOGLE_PLAY_SERVICE_ACCOUNT_JSON (the key JSON) or
// GOOGLE_PLAY_SERVICE_ACCOUNT_FILE (a path to it). Never printed.
// Only text and images that differ from Play are changed.
import { createHash, createSign } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

export const PACKAGE =
  process.env.GOOGLE_PLAY_PACKAGE_NAME || "com.celestialatlas.app";
export const STORE_DIR = fileURLToPath(
  new URL("../docs/store/google-play/", import.meta.url),
);
const API = "https://androidpublisher.googleapis.com/androidpublisher/v3";
const UPLOAD =
  "https://androidpublisher.googleapis.com/upload/androidpublisher/v3";
const SCOPE = "https://www.googleapis.com/auth/androidpublisher";

export const LIMITS = { title: 30, short: 80, full: 4000 };
export const SCREENSHOTS = [
  "phone-01-today.png",
  "phone-02-horoscope.png",
  "phone-03-chart.png",
  "phone-04-numbers.png",
  "phone-05-tarot.png",
  "phone-06-report.png",
  "phone-07-journal.png",
  "phone-08-today-light.png",
];

// ---------- local files ----------

export function pngSize(buf) {
  const sig = "89504e470d0a1a0a";
  if (buf.subarray(0, 8).toString("hex") !== sig) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

export const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

export function loadStore(dir = STORE_DIR) {
  const text = JSON.parse(readFileSync(join(dir, "listing.json"), "utf8"));
  const read = (...p) => readFileSync(join(dir, ...p));
  return {
    text,
    images: {
      icon: [read("graphics", "app-icon-512.png")],
      featureGraphic: [read("graphics", "feature-graphic-1024x500.png")],
      phoneScreenshots: SCREENSHOTS.map((f) => read("screenshots", f)),
    },
  };
}

/** Returns a list of problems with the local listing files (empty when valid). */
export function checkStore({ text, images }) {
  const problems = [];
  const langs = Object.keys(text);
  if (!langs.some((l) => l.startsWith("en")))
    problems.push("listing.json needs an English entry");
  for (const lang of langs) {
    const entry = text[lang];
    for (const [field, max] of Object.entries(LIMITS)) {
      const value = entry?.[field];
      if (typeof value !== "string" || !value.trim())
        problems.push(`${lang}.${field} is missing`);
      else if ([...value].length > max)
        problems.push(
          `${lang}.${field} is ${[...value].length} characters (limit ${max})`,
        );
    }
    for (const field of Object.keys(entry ?? {}))
      if (!(field in LIMITS))
        problems.push(`${lang}.${field} is not a listing field`);
  }
  const size = (buf, label) => {
    const s = pngSize(buf);
    if (!s) problems.push(`${label} is not a PNG`);
    return s;
  };
  const icon = size(images.icon[0], "icon");
  if (icon && (icon.width !== 512 || icon.height !== 512))
    problems.push(`icon is ${icon.width}x${icon.height} (needs 512x512)`);
  const fg = size(images.featureGraphic[0], "feature graphic");
  if (fg && (fg.width !== 1024 || fg.height !== 500))
    problems.push(
      `feature graphic is ${fg.width}x${fg.height} (needs 1024x500)`,
    );
  const shots = images.phoneScreenshots;
  if (shots.length < 2 || shots.length > 8)
    problems.push(`${shots.length} phone screenshots (needs 2 to 8)`);
  shots.forEach((buf, i) => {
    const s = size(buf, SCREENSHOTS[i]);
    if (!s) return;
    const long = Math.max(s.width, s.height);
    const short = Math.min(s.width, s.height);
    if (short < 320 || long > 3840 || long > 2 * short)
      problems.push(
        `${SCREENSHOTS[i]} is ${s.width}x${s.height} (320 to 3840 px, at most 2:1)`,
      );
  });
  return problems;
}

/** English source text goes to the app's default language when that is English. */
export function targetLanguage(source, defaultLanguage) {
  return source.startsWith("en") && defaultLanguage.startsWith("en")
    ? defaultLanguage
    : source;
}

/** Which text fields and image types differ from what Play holds. */
export function planChanges({ text, images }, remote) {
  const textChanges = [];
  for (const source of Object.keys(text)) {
    const language = targetLanguage(source, remote.defaultLanguage);
    const want = text[source];
    const have = remote.listings[language];
    const fields = [];
    if (!have) fields.push("new language");
    else {
      if (have.title !== want.title) fields.push("title");
      if ((have.shortDescription ?? "") !== want.short)
        fields.push("short description");
      if ((have.fullDescription ?? "") !== want.full)
        fields.push("full description");
    }
    if (fields.length) textChanges.push({ source, language, fields });
  }
  const imageChanges = [];
  for (const [type, bufs] of Object.entries(images)) {
    const want = bufs.map(sha256);
    const have = (remote.images[type] ?? []).map((i) => i.sha256);
    if (want.length !== have.length || want.some((h, i) => h !== have[i]))
      imageChanges.push({ type, count: bufs.length, before: have.length });
  }
  return { textChanges, imageChanges };
}

// ---------- Google auth ----------

const b64url = (v) =>
  Buffer.from(typeof v === "string" ? v : JSON.stringify(v)).toString(
    "base64url",
  );

export function readServiceAccount(env = process.env) {
  const raw = env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON?.trim()
    ? env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON
    : env.GOOGLE_PLAY_SERVICE_ACCOUNT_FILE
      ? readFileSync(env.GOOGLE_PLAY_SERVICE_ACCOUNT_FILE, "utf8")
      : null;
  if (!raw)
    throw new Error(
      "Set GOOGLE_PLAY_SERVICE_ACCOUNT_JSON or GOOGLE_PLAY_SERVICE_ACCOUNT_FILE.",
    );
  let key;
  try {
    key = JSON.parse(raw);
  } catch {
    throw new Error("The service account key is not valid JSON.");
  }
  if (!key.client_email || !key.private_key)
    throw new Error(
      "The service account key needs client_email and private_key.",
    );
  return key;
}

async function accessToken(key) {
  const now = Math.floor(Date.now() / 1000);
  const aud = key.token_uri || "https://oauth2.googleapis.com/token";
  const unsigned = `${b64url({ alg: "RS256", typ: "JWT" })}.${b64url({
    iss: key.client_email,
    scope: SCOPE,
    aud,
    iat: now,
    exp: now + 3600,
  })}`;
  const signature = createSign("RSA-SHA256")
    .update(unsigned)
    .sign(key.private_key);
  const res = await fetch(aud, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${unsigned}.${signature.toString("base64url")}`,
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.access_token)
    throw new Error(
      `Google sign-in failed (${res.status}): ${body.error_description ?? body.error ?? ""}`,
    );
  return body.access_token;
}

// ---------- Play Developer API ----------

class PlayError extends Error {
  constructor(step, status, detail) {
    super(`${step} failed (${status})${detail ? `: ${detail}` : ""}`);
    this.status = status;
    this.detail = detail;
  }
}

function client(token) {
  const app = `applications/${encodeURIComponent(PACKAGE)}`;
  async function send(step, url, { method = "GET", body, contentType } = {}) {
    const res = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body !== undefined
          ? { "Content-Type": contentType ?? "application/json" }
          : {}),
      },
      body,
    });
    const raw = await res.text();
    if (!res.ok) {
      let detail = "";
      try {
        detail = JSON.parse(raw).error?.message?.slice(0, 500) ?? "";
      } catch {}
      throw new PlayError(step, res.status, detail);
    }
    return raw.trim() ? JSON.parse(raw) : {};
  }
  const edit = (id) => `${app}/edits/${encodeURIComponent(id)}`;
  const listing = (id, lang) =>
    `${edit(id)}/listings/${encodeURIComponent(lang)}`;
  return {
    insertEdit: () =>
      send("open edit", `${API}/${app}/edits`, { method: "POST", body: "{}" }),
    deleteEdit: (id) =>
      send("discard edit", `${API}/${edit(id)}`, { method: "DELETE" }),
    details: (id) => send("read app details", `${API}/${edit(id)}/details`),
    listings: (id) => send("read listings", `${API}/${edit(id)}/listings`),
    images: (id, lang, type) =>
      send(`read ${type}`, `${API}/${listing(id, lang)}/${type}`),
    updateListing: (id, lang, t) =>
      send(`update ${lang} text`, `${API}/${listing(id, lang)}`, {
        method: "PUT",
        body: JSON.stringify({
          language: lang,
          title: t.title,
          shortDescription: t.short,
          fullDescription: t.full,
        }),
      }),
    clearImages: (id, lang, type) =>
      send(`clear ${type}`, `${API}/${listing(id, lang)}/${type}`, {
        method: "DELETE",
      }),
    uploadImage: (id, lang, type, png) =>
      send(
        `upload ${type}`,
        `${UPLOAD}/${listing(id, lang)}/${type}?uploadType=media`,
        {
          method: "POST",
          body: new Uint8Array(png),
          contentType: "image/png",
        },
      ),
    validate: (id) =>
      send("validate edit", `${API}/${edit(id)}:validate`, {
        method: "POST",
        body: "{}",
      }),
    commit: (id, notForReview) =>
      send(
        "commit edit",
        `${API}/${edit(id)}:commit${notForReview ? "?changesNotSentForReview=true" : ""}`,
        { method: "POST", body: "{}" },
      ),
  };
}

async function readRemote(play, id) {
  const { defaultLanguage = "en-US" } = await play.details(id);
  const { listings = [] } = await play.listings(id);
  const images = {};
  for (const type of ["icon", "featureGraphic", "phoneScreenshots"])
    images[type] = (await play.images(id, defaultLanguage, type)).images ?? [];
  return {
    defaultLanguage,
    listings: Object.fromEntries(listings.map((l) => [l.language, l])),
    images,
  };
}

// ---------- main ----------

async function main(argv) {
  const local = argv.includes("--local");
  const publish = argv.includes("--publish");
  const store = loadStore();
  const problems = checkStore(store);
  if (problems.length) {
    console.error(
      "Listing files have problems:\n" +
        problems.map((p) => `  - ${p}`).join("\n"),
    );
    return 1;
  }
  console.log(
    `Listing files are valid: ${Object.keys(store.text).join(", ")}; icon, feature graphic, ${store.images.phoneScreenshots.length} screenshots.`,
  );
  if (local) return 0;

  const play = client(await accessToken(readServiceAccount()));
  const { id } = await play.insertEdit();
  let committed = false;
  try {
    const remote = await readRemote(play, id);
    const { textChanges, imageChanges } = planChanges(store, remote);
    console.log(`Play default language: ${remote.defaultLanguage}`);
    if (!textChanges.length && !imageChanges.length) {
      console.log("Play already matches these files. Nothing to change.");
      return 0;
    }
    for (const c of textChanges)
      console.log(
        `  text ${c.language} (from ${c.source}): ${c.fields.join(", ")}`,
      );
    for (const c of imageChanges)
      console.log(`  ${c.type}: replace ${c.before} with ${c.count}`);

    for (const c of textChanges)
      await play.updateListing(id, c.language, store.text[c.source]);
    for (const c of imageChanges) {
      await play.clearImages(id, remote.defaultLanguage, c.type);
      for (const png of store.images[c.type])
        await play.uploadImage(id, remote.defaultLanguage, c.type, png);
    }
    await play.validate(id);
    console.log("Google Play accepted the staged changes (validated).");
    if (!publish) {
      console.log(
        "Dry run: nothing was published. Run with --publish to commit.",
      );
      return 0;
    }
    try {
      await play.commit(id, false);
      console.log("Published: committed and sent for review.");
    } catch (e) {
      if (!(
        e instanceof PlayError &&
        e.status === 400 &&
        /changesNotSentForReview/i.test(e.detail)
      ))
        throw e;
      await play.commit(id, true);
      console.log(
        "Committed without sending for review. Send it from Play Console › Publishing overview.",
      );
    }
    committed = true;
    return 0;
  } finally {
    if (!committed) await play.deleteEdit(id).catch(() => undefined);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (e) => {
      console.error(e instanceof Error ? e.message : String(e));
      process.exit(1);
    },
  );
}
