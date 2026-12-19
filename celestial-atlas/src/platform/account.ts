// Account data: the member's birth profile, saved journal entries and Atlas+
// membership. All calls run as the signed-in member under row-level security.
import type { Profile } from '../engine/atlas';
import type { EvidenceMap } from '../engine/records';
import type { JournalEntry } from '../state/journal';
import { normalizeMoon, type MoonState, type SkyTask } from '../state/moon';
import { BADGE_IDS, normalizeBadges, normalizeEvent, type BadgeId, type BadgeState, type EventBadge } from '../state/badges';
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { API_BASE, postJson } from './api';
import { isNative } from './native';
import { supabase } from './supabase';

export interface Membership {
  plan: 'free' | 'premium';
  status?: string | null;
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd?: boolean;
  provider?: 'stripe' | 'google_play' | 'complimentary' | null;
}

export class AccountError extends Error {
  readonly code: string;
  constructor(code: string, message: string) { super(message); this.code = code; this.name = 'AccountError'; }
}

const client = () => {
  if (!supabase) throw new AccountError('UNAVAILABLE', 'Accounts are not available in this build.');
  return supabase;
};

/** A name for the signed-in account: the provider's full name (Google), else the email before the @. */
export function displayName(user: { email?: string | null; user_metadata?: Record<string, unknown> } | null): string | null {
  if (!user) return null;
  const meta = user.user_metadata ?? {};
  for (const key of ['full_name', 'name']) {
    const v = meta[key];
    if (typeof v === 'string' && v.trim()) return v.trim().slice(0, 80);
  }
  return user.email ? user.email.split('@')[0] : null;
}

/* ---------- Sign-in ---------- */

export async function signInWithPassword(email: string, password: string) {
  const { error } = await client().auth.signInWithPassword({ email, password });
  if (error) throw new AccountError(error.code ?? 'SIGN_IN_FAILED', error.message);
}

export async function signUp(email: string, password: string, redirectTo: string) {
  const { data, error } = await client().auth.signUp({ email, password, options: { emailRedirectTo: redirectTo } });
  if (error) throw new AccountError(error.code ?? 'SIGN_UP_FAILED', error.message);
  // Supabase answers a sign-up for a registered address with a user that has no
  // identities and sends no email (so addresses cannot be probed).
  const alreadyExists = !!data.user && !data.session && (data.user.identities?.length ?? 0) === 0;
  return { needsConfirmation: !data.session, alreadyExists };
}

/**
 * Android returns from Google through this app link (an intent filter in
 * AndroidManifest.xml); it is on the Supabase redirect allow list.
 */
export const OAUTH_APP_RETURN = 'com.celestialatlas.app://auth-callback';

/**
 * The Web OAuth client ID in Google Cloud (the first entry under Supabase ›
 * Auth › Providers › Google › Client IDs). It is public: Google puts it in
 * every ID token as the audience, and Supabase checks it there.
 */
export const GOOGLE_WEB_CLIENT_ID = '767501491656-3o0b5ad84nvmqsv083in2ig6opes6tu2.apps.googleusercontent.com';

interface GoogleSignInPlugin {
  signIn(o: { serverClientId: string; nonce: string }): Promise<{ idToken: string }>;
}
const GoogleSignIn = registerPlugin<GoogleSignInPlugin>('GoogleSignIn');

/** A random nonce and its SHA-256 hex digest: Google gets the digest, Supabase the nonce, and Supabase compares them. */
export async function makeNonce(): Promise<{ raw: string; hashed: string }> {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const raw = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw)));
  return { raw, hashed: Array.from(digest, b => b.toString(16).padStart(2, '0')).join('') };
}

/** How Continue with Google ended: signed in here, or continued with Google in a browser. */
export type GoogleOutcome = 'signed-in' | 'redirected';

/** What went wrong, as Google or Supabase reported it (no personal data). */
export interface GoogleProblem {
  stage: 'native' | 'supabase';
  code: string;
  type?: string;
  detail?: string;
}

export interface GoogleResult {
  outcome: GoogleOutcome;
  /** Set when the phone's account picker or Supabase refused; the browser route then took over. */
  problem: GoogleProblem | null;
}

const PROBLEM_CODES = ['CANCELED', 'NO_ACCOUNT', 'FAILED', 'INVALID_CREDENTIAL', 'INVALID_ARGUMENT', 'SUPABASE'];

/** Read a Capacitor plugin rejection: its code plus the Google error the plugin forwards (app version code 6 on). */
export function nativeProblem(e: unknown): GoogleProblem {
  const err = (e ?? {}) as { code?: unknown; message?: unknown; data?: { type?: unknown; detail?: unknown } };
  const str = (v: unknown) => (typeof v === 'string' && v ? v : undefined);
  return { stage: 'native', code: str(err.code) ?? 'UNKNOWN', type: str(err.data?.type), detail: str(err.data?.detail) ?? str(err.message) };
}

/** A short line for the sign-in screen, such as "NO_ACCOUNT · TYPE_NO_CREDENTIAL · No credentials available". */
export function describeProblem(p: GoogleProblem): string {
  const type = p.type?.split('.').pop();
  return [p.code, type, p.detail].filter(Boolean).join(' · ').slice(0, 300);
}

/** Send a sign-in problem to the server log (no account details), so it can be read without the phone. */
export function reportGoogleProblem(p: GoogleProblem, fallback: boolean): void {
  void (async () => {
    let nativeVersion: string | undefined;
    if (isNative()) {
      try { const info = await App.getInfo(); nativeVersion = `${info.version} (${info.build})`.slice(0, 20); } catch { /* unknown */ }
    }
    await fetch(`${API_BASE}/api/app/diagnostics`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'google_sign_in',
        stage: p.stage,
        code: PROBLEM_CODES.includes(p.code) ? p.code : 'UNKNOWN',
        type: p.type?.replace(/[^A-Za-z0-9_.$:-]/g, '').slice(0, 160) || undefined,
        detail: p.detail?.slice(0, 380),
        fallback,
        nativeVersion: nativeVersion?.replace(/[^0-9A-Za-z.() -]/g, ''),
      }),
      cache: 'no-store',
      keepalive: true,
    });
  })().catch(() => undefined);
}

/**
 * Continue with Google (signs in, or creates the account the first time).
 * - Android app with the GoogleSignIn plugin: the phone's own Google account
 *   picker (Credential Manager). Its ID token goes to Supabase; no browser.
 * - Android when the picker or Supabase refuses (no Google account on the
 *   phone, Google declining to issue a token, a cancelled picker), or an
 *   older app build without the plugin: Google in a Custom Tab, finished in
 *   onOAuthReturn.
 * - Web: the page leaves for Google and returns through /auth/callback with a
 *   PKCE code, which the Supabase client exchanges on load.
 * Every refusal is reported to the server log and returned for the screen to show.
 */
export async function signInWithGoogle(webReturn: string): Promise<GoogleResult> {
  const native = isNative();
  let problem: GoogleProblem | null = null;
  if (native && Capacitor.isPluginAvailable('GoogleSignIn')) {
    const nonce = await makeNonce();
    let idToken: string | null = null;
    try {
      idToken = (await GoogleSignIn.signIn({ serverClientId: GOOGLE_WEB_CLIENT_ID, nonce: nonce.hashed })).idToken;
    } catch (e) {
      // Any refusal by the phone's picker (including a "cancelled" Google returns after an account
      // was chosen) continues with Google in a Custom Tab, so the member can still sign in.
      problem = nativeProblem(e);
      reportGoogleProblem(problem, true);
    }
    if (idToken) {
      const { error } = await client().auth.signInWithIdToken({ provider: 'google', token: idToken, nonce: nonce.raw });
      if (!error) return { outcome: 'signed-in', problem: null };
      problem = { stage: 'supabase', code: 'SUPABASE', type: error.code ?? undefined, detail: error.message };
      reportGoogleProblem(problem, true);
    }
  }
  const { data, error } = await client().auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: native ? OAUTH_APP_RETURN : webReturn, skipBrowserRedirect: native },
  });
  if (error) throw new AccountError(error.code ?? 'OAUTH_FAILED', error.message);
  if (native && data.url) await Browser.open({ url: data.url });
  return { outcome: 'redirected', problem };
}

/** Android: completes Google sign-in when the app link opens the app. */
export function onOAuthReturn(handler: (ok: boolean) => void): () => void {
  if (!isNative() || !supabase) return () => undefined;
  const sub = App.addListener('appUrlOpen', ({ url }) => {
    if (!url.startsWith(OAUTH_APP_RETURN)) return;
    void Browser.close().catch(() => undefined);
    const code = new URL(url).searchParams.get('code');
    if (!code) { handler(false); return; }
    void client().auth.exchangeCodeForSession(code).then(({ error }) => handler(!error), () => handler(false));
  });
  return () => { void sub.then(h => h.remove()); };
}

/** Emails a password reset link. */
export async function sendPasswordReset(email: string, redirectTo: string) {
  const { error } = await client().auth.resetPasswordForEmail(email, { redirectTo });
  if (error) throw new AccountError(error.code ?? 'RESET_FAILED', error.message);
}

export type EmailLinkType = 'signup' | 'invite' | 'magiclink' | 'recovery' | 'email_change' | 'email';
const LINK_TYPES: readonly EmailLinkType[] = ['signup', 'invite', 'magiclink', 'recovery', 'email_change', 'email'];

/** Reads an email-link token from the URL fragment (#token_hash=…&type=…), if present. */
export function emailLinkFromHash(hash: string): { tokenHash: string; type: EmailLinkType } | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const tokenHash = params.get('token_hash'), type = params.get('type') as EmailLinkType | null;
  if (!tokenHash || !/^[A-Za-z0-9_-]{8,512}$/.test(tokenHash) || !type || !LINK_TYPES.includes(type)) return null;
  return { tokenHash, type };
}

/** Completes a link from a confirmation, sign-in or recovery email. */
export async function verifyEmailLink(tokenHash: string, type: EmailLinkType) {
  const { error } = await client().auth.verifyOtp({ token_hash: tokenHash, type });
  if (error) throw new AccountError(error.code ?? 'LINK_INVALID', error.message);
}

export async function updatePassword(password: string) {
  const { error } = await client().auth.updateUser({ password });
  if (error) throw new AccountError(error.code ?? 'PASSWORD_FAILED', error.message);
}

export async function signOut() {
  await client().auth.signOut();
}

/* ---------- Birth profile ---------- */

interface BirthProfileRow {
  id: string;
  full_name: string | null;
  label: string;
  birth_date: string;
  birth_time: string | null;
  time_unknown: boolean;
  disambiguation: 'earlier' | 'later' | null;
  city: string;
  region: string | null;
  country: string;
  latitude: number;
  longitude: number;
  time_zone: string;
  geoname_id: number | null;
  created_at: string;
}

const PROFILE_COLUMNS = 'id,full_name,label,birth_date,birth_time,time_unknown,disambiguation,city,region,country,latitude,longitude,time_zone,geoname_id,created_at';

export function rowToProfile(row: BirthProfileRow): Profile {
  return {
    name: row.full_name ?? '',
    date: row.birth_date,
    time: row.time_unknown || !row.birth_time ? '' : row.birth_time.slice(0, 5),
    timeUnknown: row.time_unknown,
    place: {
      id: row.geoname_id ?? 0,
      name: row.city,
      region: row.region ?? '',
      country: row.country,
      lat: row.latitude,
      lon: row.longitude,
      timeZone: row.time_zone,
    },
    ...(row.disambiguation ? { disambiguation: row.disambiguation } : {}),
  };
}

export function profileToRow(p: Profile) {
  const display = [p.place.name, p.place.region, p.place.country].filter(Boolean).join(', ').slice(0, 500);
  return {
    full_name: p.name.trim() || null,
    birth_date: p.date,
    birth_time: p.timeUnknown ? null : p.time,
    time_unknown: p.timeUnknown,
    disambiguation: p.disambiguation ?? null,
    city: p.place.name.slice(0, 160),
    region: p.place.region ? p.place.region.slice(0, 160) : null,
    country: p.place.country.slice(0, 160),
    display_name: display || p.place.name,
    latitude: p.place.lat,
    longitude: p.place.lon,
    time_zone: p.place.timeZone,
    geoname_id: p.place.id > 0 ? p.place.id : null,
  };
}

/** The member's primary chart: their oldest active birth profile. */
async function primaryRow(): Promise<BirthProfileRow | null> {
  const { data, error } = await client().from('birth_profiles').select(PROFILE_COLUMNS)
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: true }).order('id', { ascending: true }).limit(1);
  if (error) throw new AccountError('PROFILE_LOAD_FAILED', error.message);
  return (data?.[0] as BirthProfileRow | undefined) ?? null;
}

export async function loadProfile(): Promise<Profile | null> {
  const row = await primaryRow();
  return row ? rowToProfile(row) : null;
}

/** Save the profile to the primary chart (created if missing), renewing its one-year expiry. */
export async function saveProfile(p: Profile): Promise<void> {
  const c = client();
  const { data: auth } = await c.auth.getUser();
  if (!auth.user) throw new AccountError('SIGNED_OUT', 'Sign in to save your profile.');
  const expires = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString();
  const row = profileToRow(p);
  const existing = await primaryRow();
  const { error } = existing
    ? await c.from('birth_profiles').update({ ...row, expires_at: expires }).eq('id', existing.id)
    : await c.from('birth_profiles').insert({ ...row, user_id: auth.user.id, label: 'Me', expires_at: expires });
  if (error) throw new AccountError(error.message.includes('ALLOWANCE') ? 'CHART_LIMIT' : 'PROFILE_SAVE_FAILED', error.message);
}

/* ---------- Other people's charts (Atlas+) ---------- */

/** Atlas+ keeps the member's own chart plus this many more (the server allows 8 in total). */
export const MAX_EXTRA_CHARTS = 7;

export interface SavedChart {
  id: string;
  profile: Profile;
}

const chartError = (error: { message: string }, fallback: string) =>
  new AccountError(error.message.includes('ALLOWANCE') ? 'CHART_LIMIT' : fallback, error.message);

/** Every active chart after the member's own (the oldest), oldest first. */
export async function loadCharts(): Promise<SavedChart[]> {
  const { data, error } = await client().from('birth_profiles').select(PROFILE_COLUMNS)
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: true }).order('id', { ascending: true });
  if (error) throw new AccountError('CHARTS_LOAD_FAILED', error.message);
  return ((data ?? []) as BirthProfileRow[]).slice(1).map(row => ({ id: row.id, profile: rowToProfile(row) }));
}

/** Adds a chart, or updates one by id; either renews its one-year expiry. Returns the chart. */
export async function saveChart(p: Profile, id?: string): Promise<SavedChart> {
  const c = client();
  const { data: auth } = await c.auth.getUser();
  if (!auth.user) throw new AccountError('SIGNED_OUT', 'Sign in to save charts.');
  const expires = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString();
  const row = { ...profileToRow(p), label: p.name.trim().slice(0, 80) || 'Chart', expires_at: expires };
  if (id) {
    const { error } = await c.from('birth_profiles').update(row).eq('id', id);
    if (error) throw chartError(error, 'CHART_SAVE_FAILED');
    return { id, profile: p };
  }
  const { data, error } = await c.from('birth_profiles').insert({ ...row, user_id: auth.user.id }).select('id').single();
  if (error || !data) throw chartError(error ?? { message: 'No chart returned' }, 'CHART_SAVE_FAILED');
  return { id: (data as { id: string }).id, profile: p };
}

export async function deleteChart(id: string): Promise<void> {
  const { error } = await client().from('birth_profiles').delete().eq('id', id);
  if (error) throw new AccountError('CHART_DELETE_FAILED', error.message);
}

/* ---------- Journal ---------- */

const ENTRY_TYPES: Record<string, string> = {
  'Card of the day': 'card_of_day', Horoscope: 'horoscope', Numerology: 'numerology',
  Compatibility: 'compatibility', Tarot: 'tarot', 'Atlas Report': 'atlas_report',
  // A reflection on a personal intention, written by the member.
  Reflection: 'reflection',
};
/** Entry types that count toward the journal badges (the account's badge progress accepts these six). */
const BADGE_KINDS = new Set(['card_of_day', 'horoscope', 'numerology', 'compatibility', 'tarot', 'atlas_report']);
const TYPE_LABELS = Object.fromEntries(Object.entries(ENTRY_TYPES).map(([k, v]) => [v, k]));

interface JournalRow {
  id: string; entry_type: string; title: string; body: string;
  record_ids: string[]; evidence: EvidenceMap; created_at: string; note?: string | null;
}

export function rowToEntry(row: JournalRow): JournalEntry {
  return {
    id: Date.parse(row.created_at), remoteId: row.id, type: TYPE_LABELS[row.entry_type] ?? row.entry_type,
    title: row.title, body: row.body, date: row.created_at,
    recordIds: row.record_ids, evidence: row.evidence, note: row.note ?? null,
  };
}

export async function loadJournal(): Promise<JournalEntry[]> {
  const { data, error } = await client().from('atlas_journal_entries')
    .select('id,entry_type,title,body,record_ids,evidence,created_at,note')
    .order('created_at', { ascending: false }).limit(2000);
  if (error) throw new AccountError('JOURNAL_LOAD_FAILED', error.message);
  return (data as JournalRow[]).map(rowToEntry);
}

export async function addJournalEntry(e: JournalEntry): Promise<JournalEntry> {
  const c = client();
  const { data: auth } = await c.auth.getUser();
  if (!auth.user) throw new AccountError('SIGNED_OUT', 'Sign in to sync your journal.');
  const { data, error } = await c.from('atlas_journal_entries').insert({
    user_id: auth.user.id,
    entry_type: ENTRY_TYPES[e.type] ?? 'horoscope',
    title: e.title.slice(0, 200),
    body: e.body.slice(0, 20000),
    record_ids: (e.recordIds ?? []).slice(0, 10),
    evidence: e.evidence ?? {},
    note: e.note ? e.note.slice(0, 2000) : null,
  }).select('id,entry_type,title,body,record_ids,evidence,created_at,note').single();
  if (error) throw new AccountError('JOURNAL_SAVE_FAILED', error.message);
  return rowToEntry(data as JournalRow);
}

/** Sets or clears the member's note on a synced entry. The saved reading itself cannot change. */
export async function setJournalNote(remoteId: string, note: string | null): Promise<void> {
  const { error } = await client().from('atlas_journal_entries').update({ note }).eq('id', remoteId);
  if (error) throw new AccountError('JOURNAL_NOTE_FAILED', error.message);
}

export async function deleteJournalEntry(remoteId: string): Promise<void> {
  const { error } = await client().from('atlas_journal_entries').delete().eq('id', remoteId);
  if (error) throw new AccountError('JOURNAL_DELETE_FAILED', error.message);
}

/* ---------- Badges ---------- */

/** The badge code of a journal entry type ("Tarot" → "tarot"), or null when it does not count toward the journal badges. */
export function entryKind(type: string): string | null {
  const kind = ENTRY_TYPES[type];
  return kind && BADGE_KINDS.has(kind) ? kind : null;
}

interface BadgeProgressRow {
  check_in_days: number; last_check_in: string | null; majors_drawn: number[]; journal_kinds: string[];
  sun_seasons: number[]; day_animals: number[]; cards_seen: string[]; stars_sections: string[]; core_numbers: string[]; pillars_read: number[];
}
const PROGRESS_COLUMNS = 'check_in_days,last_check_in,majors_drawn,journal_kinds,sun_seasons,day_animals,cards_seen,stars_sections,core_numbers,pillars_read';

export async function loadBadges(): Promise<BadgeState> {
  const c = client();
  const [badges, progress, awards] = await Promise.all([
    c.from('atlas_badges').select('badge_id,earned_at'),
    c.from('atlas_badge_progress').select(PROGRESS_COLUMNS).maybeSingle(),
    c.from('atlas_event_awards').select('earned_at,event:atlas_badge_events(id,names,blurbs,icon,color)'),
  ]);
  if (badges.error) throw new AccountError('BADGES_LOAD_FAILED', badges.error.message);
  if (progress.error) throw new AccountError('BADGES_LOAD_FAILED', progress.error.message);
  if (awards.error) throw new AccountError('BADGES_LOAD_FAILED', awards.error.message);
  const p = progress.data as BadgeProgressRow | null;
  const events = (awards.data as unknown as { earned_at: string; event: Record<string, unknown> | null }[])
    .map(a => a.event && { ...a.event, earned_at: a.earned_at });
  return normalizeBadges({
    earned: Object.fromEntries((badges.data as { badge_id: string; earned_at: string }[]).map(b => [b.badge_id, b.earned_at])),
    checkInDays: p?.check_in_days ?? 0,
    lastCheckIn: p?.last_check_in ?? null,
    majors: p?.majors_drawn ?? [],
    kinds: p?.journal_kinds ?? [],
    events,
    seasons: p?.sun_seasons ?? [],
    animals: p?.day_animals ?? [],
    cards: p?.cards_seen ?? [],
    sections: p?.stars_sections ?? [],
    numbers: p?.core_numbers ?? [],
    pillars: p?.pillars_read ?? [],
  });
}

export type RedeemStatus = 'earned' | 'already' | 'invalid' | 'expired' | 'used_up' | 'plus_required' | 'payment_pending' | 'too_many';
const REDEEM_STATUSES: RedeemStatus[] = ['earned', 'already', 'invalid', 'expired', 'used_up', 'plus_required', 'payment_pending', 'too_many'];

/** Redeem a special-event code. The server checks it; the app never holds the list of codes. */
export async function redeemBadgeCode(code: string): Promise<{ status: RedeemStatus; event: EventBadge | null }> {
  const c = client();
  const { data: auth } = await c.auth.getUser();
  if (!auth.user) throw new AccountError('SIGNED_OUT', 'Sign in to use a code.');
  const { data, error } = await c.rpc('redeem_badge_code', { p_code: code.slice(0, 64) });
  if (error) throw new AccountError('REDEEM_FAILED', error.message);
  const r = (data ?? {}) as { status?: unknown; event?: unknown };
  const status = REDEEM_STATUSES.find(s => s === r.status);
  if (!status) throw new AccountError('REDEEM_FAILED', 'Unexpected reply.');
  const event = r.event ? normalizeEvent(r.event) : null;
  if ((status === 'earned' || status === 'already') && !event) throw new AccountError('REDEEM_FAILED', 'Unexpected reply.');
  return { status, event };
}

/* ---------- Your Moon ---------- */

export interface MoonReply { state: MoonState; lost: number; lit: number | null; wheel: boolean }

function moonReply(data: unknown, code: string): MoonReply {
  const r = (data ?? {}) as Record<string, unknown>;
  if (typeof r.status === 'string') throw new AccountError(r.status === 'signed_out' ? 'SIGNED_OUT' : code, r.status);
  const lit = Number.isInteger(r.lit) && (r.lit as number) >= 0 && (r.lit as number) < 12 ? (r.lit as number) : null;
  return { state: normalizeMoon(r), lost: Number.isInteger(r.lost) ? Math.max(r.lost as number, 0) : 0, lit, wheel: r.wheel === true };
}

/** Credit tonight on the account's Moon. The server takes the date from its own clock in `zone`. */
export async function moonCheckIn(zone: string): Promise<MoonReply> {
  const { data, error } = await client().rpc('atlas_moon_checkin', { p_zone: zone.slice(0, 64) });
  if (error) throw new AccountError('MOON_FAILED', error.message);
  return moonReply(data, 'MOON_FAILED');
}

/** Record a Sky Task done in `window` ("YYYY-MM-DD:q"). */
export async function moonTask(task: SkyTask, window: string, zone: string): Promise<MoonReply> {
  const { data, error } = await client().rpc('atlas_moon_task', { p_task: task, p_window: window, p_zone: zone.slice(0, 64) });
  if (error) throw new AccountError('MOON_FAILED', error.message);
  return moonReply(data, 'MOON_TASK_REFUSED');
}

export interface TarotClaim { ok: boolean; remaining: number; nextAt: number | null }

/** Claim one tarot draw: the server records it, or says when the next one is available. */
export async function claimTarotDraw(): Promise<TarotClaim> {
  const { data, error } = await client().rpc('atlas_claim_tarot_draw');
  if (error) throw new AccountError('TAROT_FAILED', error.message);
  const r = (data ?? {}) as Record<string, unknown>;
  if (typeof r.ok !== 'boolean') throw new AccountError('TAROT_FAILED', 'Unexpected reply');
  const next = typeof r.nextAt === 'string' ? Date.parse(r.nextAt) : NaN;
  return { ok: r.ok, remaining: Number.isInteger(r.remaining) ? Math.max(r.remaining as number, 0) : 0, nextAt: Number.isFinite(next) ? next : null };
}

const VALID_KINDS = BADGE_KINDS;

/** Save the counters and every earned badge; badges already saved are left as they are. */
export async function saveBadges(state: BadgeState): Promise<void> {
  const c = client();
  const { data: auth } = await c.auth.getUser();
  if (!auth.user) throw new AccountError('SIGNED_OUT', 'Sign in to save badges.');
  const userId = auth.user.id;
  const progress = await c.from('atlas_badge_progress').upsert({
    user_id: userId,
    check_in_days: Math.min(state.checkInDays, 100000),
    last_check_in: state.lastCheckIn,
    majors_drawn: state.majors,
    journal_kinds: state.kinds.filter(k => VALID_KINDS.has(k)),
    sun_seasons: state.seasons,
    day_animals: state.animals,
    cards_seen: state.cards,
    stars_sections: state.sections,
    core_numbers: state.numbers,
    pillars_read: state.pillars,
  }, { onConflict: 'user_id' });
  if (progress.error) throw new AccountError('BADGES_SAVE_FAILED', progress.error.message);
  const earned = BADGE_IDS.filter((id: BadgeId) => state.earned[id]);
  if (!earned.length) return;
  const badges = await c.from('atlas_badges')
    .upsert(earned.map(badge_id => ({ user_id: userId, badge_id })), { onConflict: 'user_id,badge_id', ignoreDuplicates: true });
  if (badges.error) throw new AccountError('BADGES_SAVE_FAILED', badges.error.message);
}

/* ---------- Membership ---------- */

export async function loadMembership(): Promise<Membership> {
  const { data, error } = await client().rpc('atlas_membership');
  if (error) throw new AccountError('MEMBERSHIP_FAILED', error.message);
  const m = (data ?? {}) as Membership;
  return { ...m, plan: m.plan === 'premium' ? 'premium' : 'free' };
}

/* ---------- Deletion ---------- */

/** Permanently deletes the account and everything stored with it. */
export async function deleteAccount(): Promise<void> {
  await postJson<{ ok: true }>('/api/account/delete', { confirmation: 'DELETE' });
  await client().auth.signOut().catch(() => undefined);
}
