// Bluesky posting for administrators (server: /api/admin/bluesky, which checks the role on every
// request). Used by the Bluesky screen (Account > Settings > Bluesky), shown to administrators only.
import { postJson } from './api';

export type PostStatus = 'planned' | 'posting' | 'posted' | 'failed' | 'missed' | 'skipped';
export type PostKind = 'horoscope' | 'tarot' | 'numerology';
export interface BlueskyPost {
  id: string; kind: PostKind; sign: string | null; subject: string | null; period: 'daily' | 'weekly'; day: string;
  slot_at: string; manual: boolean; status: PostStatus; error: string | null; post_url: string | null; posted_at: string | null;
}
export interface KindSettings { on: boolean; perDay: number }
export interface BlueskyStatus {
  connected: boolean; handle: string | null; connectedAt: string | null; enabled: boolean; perDay: number;
  kinds: Record<PostKind, KindSettings>;
  lastError: string | null; today: string; posts: BlueskyPost[];
}
/** What to preview or post: a horoscope by sign and period; tarot ('deck:card') or numerology ('type:number') by subject, or a random one. */
export interface PostSpec { kind: PostKind; sign?: string; period?: 'daily' | 'weekly'; subject?: string }
export interface BlueskyPreview { kind: PostKind; subject: string | null; text: string; alt: string; link: string; image: string }

const call = <T>(body: Record<string, unknown>) => postJson<T>('/api/admin/bluesky', body);

export const blueskyStatus = () => call<BlueskyStatus>({ action: 'status' });
export const blueskyConnect = (identifier: string, password: string) => call<{ handle: string }>({ action: 'connect', identifier, password });
export const blueskyDisconnect = () => call<{ ok: true }>({ action: 'disconnect' });
export const blueskyCheck = () => call<{ handle: string }>({ action: 'check' });
export const blueskySettings = (patch: { enabled?: boolean; kinds?: Partial<Record<PostKind, Partial<KindSettings>>> }) =>
  call<{ ok: true }>({ action: 'settings', ...patch });
export const blueskyPreview = (spec: PostSpec) => call<BlueskyPreview>({ action: 'preview', ...spec });
export const blueskyPost = (spec: PostSpec) => call<{ url: string }>({ action: 'post', ...spec });
export const blueskyRetry = (id: string) => call<{ url: string }>({ action: 'retry', id });
/** Publishes a planned post now instead of at its time; a post planned for a later day moves to today. */
export const blueskyPublish = (id: string) => call<{ url: string }>({ action: 'publish', id });
export const blueskySkip = (id: string) => call<{ ok: true }>({ action: 'skip', id });

/** True for administrators; false for everyone else (the server answers 403) or when offline. */
export async function isBlueskyAdmin(): Promise<boolean> {
  try { await blueskyStatus(); return true; } catch { return false; }
}
export const blueskyCalendar = (from: string, to: string) => call<{ posts: BlueskyPost[] }>({ action: 'calendar', from, to });
