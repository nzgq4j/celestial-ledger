import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getGoogleAccessToken, parseServiceAccount } from "./service-account";
import { ANDROID_PUBLISHER_SCOPE, googlePlayPackageName } from "./config";

/**
 * Temporary owner tool: publishes the store listing text and images in
 * docs/store/google-play to Play through an edit (Play Developer API).
 * Remove with its route once the listing is published.
 */
const API = "https://androidpublisher.googleapis.com/androidpublisher/v3";
const UPLOAD =
  "https://androidpublisher.googleapis.com/upload/androidpublisher/v3";
export const STORE_DIR = join(process.cwd(), "docs", "store", "google-play");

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

export type ListingText = { title: string; short: string; full: string };

export class PlayListingError extends Error {
  constructor(
    public readonly step: string,
    public readonly httpStatus: number,
    public readonly detail: string,
  ) {
    super(`${step} failed (${httpStatus})`);
  }
}

async function token() {
  return getGoogleAccessToken(
    parseServiceAccount(process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON),
    ANDROID_PUBLISHER_SCOPE,
  );
}

async function send<T>(
  step: string,
  url: string,
  init: RequestInit & { contentType?: string } = {},
): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${await token()}`,
      "Content-Type": init.contentType ?? "application/json",
    },
    cache: "no-store",
  });
  if (!response.ok) {
    let detail = "";
    try {
      const body = (await response.json()) as { error?: { message?: string } };
      detail = body.error?.message?.slice(0, 500) ?? "";
    } catch {}
    throw new PlayListingError(step, response.status, detail);
  }
  const text = await response.text();
  return (text.trim() ? JSON.parse(text) : {}) as T;
}

const app = () => `applications/${encodeURIComponent(googlePlayPackageName())}`;
const edit = (id: string) => `${app()}/edits/${encodeURIComponent(id)}`;

export const playListingApi = {
  insertEdit: () =>
    send<{ id: string }>("open edit", `${API}/${app()}/edits`, {
      method: "POST",
      body: "{}",
    }),
  deleteEdit: (id: string) =>
    send("discard edit", `${API}/${edit(id)}`, { method: "DELETE" }),
  details: (id: string) =>
    send<{ defaultLanguage?: string; contactEmail?: string }>(
      "read app details",
      `${API}/${edit(id)}/details`,
    ),
  listings: (id: string) =>
    send<{
      listings?: {
        language: string;
        title?: string;
        shortDescription?: string;
      }[];
    }>("read listings", `${API}/${edit(id)}/listings`),
  images: (id: string, language: string, type: string) =>
    send<{ images?: { id: string }[] }>(
      `read ${type} (${language})`,
      `${API}/${edit(id)}/listings/${encodeURIComponent(language)}/${type}`,
    ),
  updateListing: (id: string, language: string, text: ListingText) =>
    send(
      `update listing ${language}`,
      `${API}/${edit(id)}/listings/${encodeURIComponent(language)}`,
      {
        method: "PUT",
        body: JSON.stringify({
          language,
          title: text.title,
          shortDescription: text.short,
          fullDescription: text.full,
        }),
      },
    ),
  deleteAllImages: (id: string, language: string, type: string) =>
    send(
      `clear ${type} (${language})`,
      `${API}/${edit(id)}/listings/${encodeURIComponent(language)}/${type}`,
      { method: "DELETE" },
    ),
  uploadImage: (id: string, language: string, type: string, png: Buffer) =>
    send(
      `upload ${type} (${language})`,
      `${UPLOAD}/${edit(id)}/listings/${encodeURIComponent(language)}/${type}?uploadType=media`,
      { method: "POST", body: new Uint8Array(png), contentType: "image/png" },
    ),
  commit: (id: string, notForReview: boolean) =>
    send<{ id: string }>(
      "commit edit",
      `${API}/${edit(id)}:commit${notForReview ? "?changesNotSentForReview=true" : ""}`,
      { method: "POST", body: "{}" },
    ),
};

export async function loadListingText(): Promise<Record<string, ListingText>> {
  return JSON.parse(await readFile(join(STORE_DIR, "listing.json"), "utf8"));
}

export async function loadImages() {
  const read = (...p: string[]) => readFile(join(STORE_DIR, ...p));
  return {
    icon: await read("graphics", "app-icon-512.png"),
    featureGraphic: await read("graphics", "feature-graphic-1024x500.png"),
    phoneScreenshots: await Promise.all(
      SCREENSHOTS.map((f) => read("screenshots", f)),
    ),
  };
}

/**
 * The English text goes to the app's default language when that is English
 * (the listing file says en-US; the app was created as en-GB).
 */
export function targetLanguages(
  text: Record<string, ListingText>,
  defaultLanguage: string,
) {
  return Object.keys(text).map((source) => ({
    source,
    language:
      source.startsWith("en") && defaultLanguage.startsWith("en")
        ? defaultLanguage
        : source,
  }));
}

/** Publishes text for every language and images for the default language. */
export async function publishListing() {
  const text = await loadListingText();
  const images = await loadImages();
  const { id } = await playListingApi.insertEdit();
  const done: string[] = [];
  try {
    const { defaultLanguage = "en-US" } = await playListingApi.details(id);
    for (const { source, language } of targetLanguages(text, defaultLanguage)) {
      await playListingApi.updateListing(id, language, text[source]);
      done.push(`text ${language}`);
    }
    const lang = defaultLanguage;
    for (const type of ["icon", "featureGraphic"] as const) {
      await playListingApi.deleteAllImages(id, lang, type);
      await playListingApi.uploadImage(id, lang, type, images[type]);
      done.push(`${type} ${lang}`);
    }
    await playListingApi.deleteAllImages(id, lang, "phoneScreenshots");
    for (const png of images.phoneScreenshots)
      await playListingApi.uploadImage(id, lang, "phoneScreenshots", png);
    done.push(`${images.phoneScreenshots.length} phone screenshots ${lang}`);
    try {
      await playListingApi.commit(id, false);
      done.push("committed");
    } catch (e) {
      if (
        e instanceof PlayListingError &&
        e.httpStatus === 400 &&
        /changesNotSentForReview/i.test(e.detail)
      ) {
        await playListingApi.commit(id, true);
        done.push(
          "committed without sending for review (send it from Play Console › Publishing overview)",
        );
      } else throw e;
    }
    return { defaultLanguage, done };
  } catch (e) {
    await playListingApi.deleteEdit(id).catch(() => undefined);
    throw e;
  }
}

/** The current listing, read through a throwaway edit. */
export async function readListing() {
  const { id } = await playListingApi.insertEdit();
  try {
    const { defaultLanguage = null } = await playListingApi.details(id);
    const { listings = [] } = await playListingApi.listings(id);
    const lang = defaultLanguage ?? "en-US";
    const count = async (type: string) =>
      (await playListingApi.images(id, lang, type)).images?.length ?? 0;
    return {
      defaultLanguage,
      listings: listings.map((l) => ({
        language: l.language,
        title: l.title ?? null,
        shortDescription: l.shortDescription ?? null,
      })),
      images: {
        language: lang,
        icon: await count("icon"),
        featureGraphic: await count("featureGraphic"),
        phoneScreenshots: await count("phoneScreenshots"),
      },
    };
  } finally {
    await playListingApi.deleteEdit(id).catch(() => undefined);
  }
}
