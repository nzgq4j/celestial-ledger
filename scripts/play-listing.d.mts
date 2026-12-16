// Types for scripts/play-listing.mjs, so its tests type-check.
export type ListingText = { title: string; short: string; full: string };
export type ImageType = "icon" | "featureGraphic" | "phoneScreenshots";
export type Store = {
  text: Record<string, ListingText>;
  images: Record<ImageType, Buffer[]>;
};
export type Remote = {
  defaultLanguage: string;
  listings: Record<
    string,
    { title?: string; shortDescription?: string; fullDescription?: string }
  >;
  images: Partial<Record<ImageType, { sha256?: string }[]>>;
};
export const PACKAGE: string;
export const STORE_DIR: string;
export const LIMITS: { title: number; short: number; full: number };
export const SCREENSHOTS: string[];
export function pngSize(buf: Buffer): { width: number; height: number } | null;
export function sha256(buf: Buffer): string;
export function loadStore(dir?: string): Store;
export function checkStore(store: Store): string[];
export function targetLanguage(source: string, defaultLanguage: string): string;
export function planChanges(
  store: Store,
  remote: Remote,
): {
  textChanges: { source: string; language: string; fields: string[] }[];
  imageChanges: { type: ImageType; count: number; before: number }[];
};
export function readServiceAccount(env?: Record<string, string | undefined>): {
  client_email: string;
  private_key: string;
  token_uri?: string;
};
