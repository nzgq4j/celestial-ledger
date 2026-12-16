// Bluesky posting for administrators (server: /api/admin/bluesky, which checks the role on every
// request). Used by the Bluesky screen (Account > Settings > Bluesky), shown to administrators only.
import { postJson } from './api';

export type PostStatus = 'planned' | 'posting' | 'posted' | 'failed' | 'missed' | 'skipped';
export interface BlueskyPost {
  id: string; sign: string; period: 'daily' | 'weekly'; day: string; slot_at: string; manual: boolean;
  status: PostStatus; error: string | null; post_url: string | null; posted_at: string | null;
}
export interface BlueskyStatus {
  connected: boolean; handle: string | null; connectedAt: string | null; enabled: boolean; perDay: number;
  lastError: string | null; today: string; posts: BlueskyPost[];
}
export interface BlueskyPreview { text: string; alt: string; link: string; image: string }

const call = <T>(body: Record<string, unknown>) => postJson<T>('/api/admin/bluesky', body);

export const blueskyStatus = () => call<BlueskyStatus>({ action: 'status' });
export const blueskyConnect = (identifier: string, password: string) => call<{ handle: string }>({ action: 'connect', identifier, password });
export const blueskyDisconnect = () => call<{ ok: true }>({ action: 'disconnect' });
export const blueskyCheck = () => call<{ handle: string }>({ action: 'check' });
export const blueskySettings = (patch: { enabled?: boolean; perDay?: number }) => call<{ ok: true }>({ action: 'settings', ...patch });
export const blueskyPreview = (sign: string, period: 'daily' | 'weekly') => call<BlueskyPreview>({ action: 'preview', sign, period });
export const blueskyPost = (sign: string, period: 'daily' | 'weekly') => call<{ url: string }>({ action: 'post', sign, period });
export const blueskyRetry = (id: string) => call<{ url: string }>({ action: 'retry', id });
export const blueskySkip = (id: string) => call<{ ok: true }>({ action: 'skip', id });

/** True for administrators; false for everyone else (the server answers 403) or when offline. */
export async function isBlueskyAdmin(): Promise<boolean> {
  try { await blueskyStatus(); return true; } catch { return false; }
}
export const blueskyCalendar = (from: string, to: string) => call<{ posts: BlueskyPost[] }>({ action: 'calendar', from, to });
