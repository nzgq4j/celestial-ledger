// Key-value storage through @capacitor/preferences (SharedPreferences on Android,
// localStorage in a browser during development). Values are JSON.
import { Preferences } from '@capacitor/preferences';

export const KEYS = {
  profile: 'atlas_profile',
  journal: 'atlas_journal',
  premium: 'atlas_premium',
  notif: 'atlas_notif',
  locale: 'atlas_locale',
  theme: 'atlas_theme',
  /** The account the device's chart and journal belong to (absent: made while signed out). */
  owner: 'atlas_owner',
  /** Device copy of the account's other charts (Atlas+). */
  charts: 'atlas_charts',
  /** Badges earned and the counters behind them. */
  badges: 'atlas_badges',
  moon: 'atlas_moon',
  /** Looking around without a chart: a setting, not personal data. */
  guest: 'atlas_guest',
  /** Device copy of the account's personal intentions. */
  intentions: 'atlas_intentions',
  /** Times of recent tarot draws on this device, for the draw limits (no cards). */
  tarotDraws: 'atlas_tarot_draws',
  /** Campaign years whose Personal Year card the person hid: a setting, not personal data. */
  campaignHidden: 'atlas_campaign_hidden',
  /** The city the Day Chart is drawn for. Kept on this device only. */
  dayPlace: 'atlas_day_place',
} as const;

export async function load<T>(key: string, fallback: T): Promise<T> {
  try {
    const { value } = await Preferences.get({ key });
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

export async function save(key: string, value: unknown): Promise<void> {
  try { await Preferences.set({ key, value: JSON.stringify(value) }); } catch { /* storage unavailable */ }
}

/** Keys holding a person's data (birth details, journal, charts, membership, badges, intentions). Settings are not among them. */
export const PERSONAL_KEYS = [KEYS.profile, KEYS.journal, KEYS.premium, KEYS.owner, KEYS.charts, KEYS.badges, KEYS.moon, KEYS.intentions, KEYS.dayPlace] as const;

/**
 * Whether personal data stored on this device may be shown. With accounts, only data saved under the account
 * that is signed in now; signed out, none. Builds without accounts (previews) keep the device copy.
 */
export function deviceDataAllowed(accounts: boolean, userId: string | null, owner: string | null): boolean {
  if (!accounts) return true;
  return userId !== null && owner === userId;
}

/** Delete the personal data stored on this device; settings stay. */
export async function removePersonal(): Promise<void> {
  await Promise.all(PERSONAL_KEYS.map(key => Preferences.remove({ key }).catch(() => undefined)));
}

export async function removeAll(): Promise<void> {
  await Promise.all(Object.values(KEYS).map(key => Preferences.remove({ key }).catch(() => undefined)));
}
