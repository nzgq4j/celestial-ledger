import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { chart, numbers, sky, type Chart, type Numbers, type Period, type Profile, type Report, type Sky } from '../engine/atlas';
import type { EvidenceMap } from '../engine/records';
import * as account from '../platform/account';
import { billing, type PlanId } from '../platform/billing';
import { onBackButton, onResume, tap } from '../platform/native';
import { localizeChart, localizeSky } from '../engine/localize';
import { contentFor, detectLocale, fill, isLocale, localeFromSearch, stringsFor, type Locale } from '../i18n';
import type { Content } from '../engine/content';
import { DEFAULT_NOTIF, anyNotif, cancelInsights, normalizeNotif, syncInsights, type InsightExtras, type NotifSettings } from '../platform/notifications';
import { disablePush, onPushTap } from '../platform/push';
import { onAppLink } from '../platform/appLinks';
import { KEYS, deviceDataAllowed, load, removeAll, removePersonal, save } from '../platform/storage';
import { applyTheme, isThemePref, readThemePref, rememberThemePref, type ThemePref } from '../platform/theme';
import { supabase } from '../platform/supabase';
import { NOTE_MAX, type JournalEntry } from './journal';
import { energyMonthParam } from '../campaigns/promotion';
import { chooseProfile, mergeJournal } from './sync';
import * as intentionsApi from '../platform/intentions';
import {
  normalizeIntention, refKey, statusAfter, todayIso, type Action, type Intention, type IntentionDraft, type IntentionLink,
  type ReadingRef, type Theme,
} from './intentions';
import {
  EMPTY_BADGES, addEvent, checkIn, localDay, mergeBadges, normalizeBadges, recordArticle, recordCoreNumber, recordCycles, recordDraw, recordEntry,
  recordRevisit, recordStarsSection, recordWheel, BADGE_GROUPS, type BadgeId, type BadgeState, type BadgeUpdate, type CoreNumber, type EventBadge, type StarsSection,
} from './badges';
import {
  EMPTY_MOON, moonCheckIn, normalizeMoon, pickTask, recordTask, skyWindow, stageIndex, sunSignOn,
  type MoonState, type SkyTask, type SkyWindow,
} from './moon';

/** Something done in the app that counts toward a badge. */
export type BadgeActivity =
  | { kind: 'stars'; section: StarsSection }
  | { kind: 'number'; key: CoreNumber }
  | { kind: 'cycles' }
  | { kind: 'article'; pillar: number }
  | { kind: 'revisit'; savedAt: string };
import { canGoBack, initHistory, parsePath, pushRoute, replaceRoute, sameRoute, type Route, type TabId } from './router';
import { checkDraw, recentDraws, type DrawCheck } from './tarotLimit';

export type { TabId } from './router';
export type StarsTab = 'horoscope' | 'chart' | 'day' | 'transits' | 'compat';
export type NumTab = 'core' | 'cycles' | 'lucky' | 'compat';
const STARS_TABS: StarsTab[] = ['horoscope', 'chart', 'day', 'transits', 'compat'];
const NUM_TABS: NumTab[] = ['core', 'cycles', 'lucky', 'compat'];
/** Sections of the Account page: the journal (default), intentions, Reading Room, charts, badges and settings. */
export type AccountTab = 'journal' | 'intentions' | 'reading' | 'charts' | 'badges' | 'settings';
const ACCOUNT_SUBS: AccountTab[] = ['intentions', 'reading', 'charts', 'badges', 'settings'];

/** Per-screen choices that survive switching tabs, as in the prototype. */
export interface UiState {
  period: Period;
  horoSign: number | null;
  numSel: 'lifePath' | 'expression' | 'soulUrge' | 'personality' | 'birthday';
  partnerName: string;
  partnerDate: string;
  signA: number | null;
  signB: number;
  openEntry: number | null;
  todaySection: TodaySection;
  /** A month (YYYY-MM) the Energy Calendar should open at, from the campaign card or a ?energy= link; cleared once shown. */
  energyFocus: string | null;
}

export type TodaySection = 'all' | 'energy' | 'horoscope' | 'card';

const INITIAL_UI: UiState = {
  period: 'daily', horoSign: null, numSel: 'lifePath',
  partnerName: '', partnerDate: '', signA: null, signB: 4, openEntry: null, todaySection: 'all', energyFocus: null,
};

export interface Derived {
  chart: Chart;
  nums: Numbers;
  sky: Sky;
}

export interface AccountState {
  /** Accounts are configured in this build. */
  available: boolean;
  email: string | null;
  /** The signed-in account's display name (Google name, or the email's local part). */
  name: string | null;
  membership: account.Membership | null;
  syncing: boolean;
  /** An account is signed in. */
  signedIn: boolean;
  /** The signed-in account's data has been loaded at least once since sign-in. */
  ready: boolean;
}

interface AppValue {
  loaded: boolean;
  /** Reader's language, and the reading content in it. */
  locale: Locale;
  /** Appearance preference: system, light or dark. */
  theme: ThemePref;
  setTheme: (t: ThemePref) => void;
  content: Content;
  setLocale: (l: Locale) => void;
  /** True after a password-recovery link: ask for a new password. */
  passwordPrompt: boolean;
  closePasswordPrompt: () => void;
  profile: Profile | null;
  journal: JournalEntry[];
  premium: boolean;
  notif: NotifSettings;
  /** Why notifications are not working, if they are on. */
  notifIssue: 'blocked' | 'failed' | null;
  route: Route;
  tab: TabId;
  starsTab: StarsTab;
  numTab: NumTab;
  accountTab: AccountTab;
  paywall: boolean;
  signInOpen: boolean;
  toast: string | null;
  ui: UiState;
  report: Report | null;
  now: Date;
  /** Other people's charts on the account (Atlas+). */
  charts: account.SavedChart[];
  /** The chart Today, Stars, Numbers and reports show while viewing someone else's. */
  viewing: account.SavedChart | null;
  /** The chart the reading screens use: the viewed chart, else the member's own. */
  chartProfile: Profile | null;
  derived: Derived | null;
  derivedError: string | null;
  /** The sky now: needs no chart. */
  sky: Sky;
  /** The sun sign of the chart in use; without a chart, the sign the Sun is in today. */
  ownSign: number;
  /** Looking around without a chart (and, with accounts, without signing in). */
  guest: boolean;
  setGuest: (on: boolean) => void;
  account: AccountState;
  /** Badges earned and the progress behind them. */
  badges: BadgeState;
  /** Your Moon and the Zodiac Wheel. */
  moon: MoonState;
  /** What changed at today's check-in (nights lost, a sign lit, a Wheel completed), until dismissed. */
  moonNotice: MoonNotice | null;
  dismissMoonNotice: () => void;
  /** The current quarter of the real Moon and its Sky Task (null until Sky Tasks open). */
  skyTask: { window: SkyWindow; task: SkyTask; done: boolean } | null;
  /** The passage of the Moon's current stage has been read. */
  markStageShown: () => void;
  /** Personal intentions, newest first. */
  intentions: Intention[];
  /** The intention sheet: open to set one (optionally from a reading) or to look after one. */
  intentionSheet: IntentionSheet | null;

  go: (tab: TabId, sub?: string) => void;
  setStarsTab: (t: StarsTab) => void;
  setNumTab: (t: NumTab) => void;
  setAccountTab: (t: AccountTab) => void;
  back: () => boolean;
  setUi: (patch: Partial<UiState>) => void;
  setProfile: (p: Profile) => Promise<void>;
  addJournal: (type: string, title: string, body: string, refs?: { recordIds?: string[]; evidence?: EvidenceMap }) => void;
  deleteJournal: (id: number) => void;
  /** Sets the member's note on a journal entry; an empty note removes it. */
  setJournalNote: (id: number, note: string) => Promise<void>;
  showToast: (msg: string) => void;
  openPaywall: () => void;
  closePaywall: () => void;
  openSignIn: () => void;
  closeSignIn: () => void;
  startTrial: (plan: PlanId) => Promise<void>;
  manageMembership: () => Promise<void>;
  restorePurchases: () => Promise<void>;
  setNotif: (next: NotifSettings) => Promise<void>;
  openReport: (r: Report) => void;
  signOut: () => Promise<void>;
  resetAll: () => Promise<void>;
  viewChart: (id: string | null) => void;
  saveChart: (p: Profile, id?: string) => Promise<boolean>;
  deleteChart: (id: string) => Promise<void>;
  /** A tarot reading was drawn (card ids such as "major-0"), for the tarot badges. */
  recordTarotDraw: (cardIds: string[]) => void;
  /** Claim one tarot draw under the plan's limit (free: 1 in 12 hours; Atlas+: 10 in 24 hours). */
  claimTarotDraw: () => Promise<DrawCheck>;
  /** Something counted toward a badge: a Stars section, a core number, the cycles, an article read, a journal entry reopened. */
  noteActivity: (a: BadgeActivity) => void;
  /** Redeem a special-event code; the badge is added when the server accepts it. */
  redeemCode: (code: string) => Promise<RedeemResult>;
  /** Open the intention sheet (signed out with accounts: asks the person to sign in). */
  openIntention: (sheet: IntentionSheet) => void;
  closeIntention: () => void;
  createIntention: (draft: IntentionDraft) => Promise<Intention | null>;
  /** A change the member chose; `action` names it in the intention's history. */
  changeIntention: (id: string, patch: intentionsApi.IntentionPatch, action: Action) => Promise<boolean>;
  deleteIntention: (id: string) => Promise<boolean>;
  /** Connect a reading to an intention, or turn down the suggestion. */
  linkReading: (intentionId: string, ref: ReadingRef, themes: Theme[], state: 'saved' | 'dismissed') => Promise<boolean>;
  /** Remove a connection (or a dismissal). */
  unlinkReading: (intentionId: string, linkId: string) => Promise<boolean>;
  /** Save a reflection to the journal, connected to an intention. */
  addReflection: (intentionId: string, title: string, body: string) => Promise<boolean>;
}

export interface MoonNotice { lost: number; lit: number | null; wheel: boolean }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type IntentionSheet =
  | { mode: 'new'; origin: ReadingRef | null }
  | { mode: 'view'; id: string };

export type RedeemResult =
  | { status: 'earned' | 'already'; event: EventBadge }
  | { status: 'invalid' | 'expired' | 'used_up' | 'plus_required' | 'payment_pending' | 'too_many' | 'signed_out' | 'failed' };

const Ctx = createContext<AppValue | null>(null);

export function useApp(): AppValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside AppProvider');
  return v;
}

/** Chart, numbers and sky for the profile. The chart is recomputed when the profile changes,
 *  numbers once a day, and the sky once an hour. */
function useDerived(profile: Profile | null, now: Date, c: Content): { derived: Derived | null; error: string | null; sky: Sky } {
  const profileKey = profile ? JSON.stringify(profile) : '';
  const dayKey = now.toDateString();
  const hourKey = `${dayKey} ${now.getHours()}`;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const ch = useMemo(() => { try { return profile ? chart(profile) : null; } catch (e) { return e as Error; } }, [profileKey]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const nums = useMemo(() => (profile ? numbers(profile, now) : null), [profileKey, dayKey]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const sk = useMemo(() => sky(now), [hourKey]);
  const skyHere = localizeSky(sk, c);
  if (!profile || !ch || !nums) return { derived: null, error: null, sky: skyHere };
  if (ch instanceof Error) return { derived: null, error: ch.message, sky: skyHere };
  return { derived: { chart: localizeChart(ch, c), nums, sky: skyHere }, error: null, sky: skyHere };
}

/** Puts the shell's scrolling area, which every screen shares, back at its top. */
function scrollScreenToTop() {
  void document.querySelector<HTMLIonContentElement>('#atlas-shell > ion-content')?.scrollToTop(0);
}

const currentRoute = (): Route => parsePath(window.location.pathname);

/** The first UI state. A link such as /m/today?energy=2027-03 opens the Energy Calendar at that month; the query is then removed from the address. */
function initialUi(): UiState {
  if (typeof window === 'undefined') return INITIAL_UI;
  const month = energyMonthParam(window.location.search);
  if (!month) return INITIAL_UI;
  try {
    const url = new URL(window.location.href);
    url.searchParams.delete('energy');
    window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
  } catch { /* not in a browser */ }
  return { ...INITIAL_UI, todaySection: 'energy', energyFocus: month };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [profile, setProfileState] = useState<Profile | null>(null);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [localPremium, setLocalPremium] = useState(false);
  const [notif, setNotifState] = useState<NotifSettings>(DEFAULT_NOTIF);
  // A language picked on the home page (?lang=es) wins over the saved one and is saved.
  const [requestedLocale] = useState<Locale | null>(() => (typeof window === 'undefined' ? null : localeFromSearch(window.location.search)));
  const [locale, setLocaleState] = useState<Locale>(() => requestedLocale ?? detectLocale());
  const [theme, setThemeState] = useState<ThemePref>(() => readThemePref());
  useEffect(() => applyTheme(theme), [theme]);
  const [passwordPrompt, setPasswordPrompt] = useState(false);
  const content = contentFor(locale);
  const contentRef = useRef(content);
  const stringsRef = useRef(stringsFor(locale));
  stringsRef.current = stringsFor(locale);
  contentRef.current = content;
  const [notifIssue, setNotifIssue] = useState<'blocked' | 'failed' | null>(null);
  const [route, setRoute] = useState<Route>(() => { initHistory(); return currentRoute(); });
  const [paywall, setPaywall] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const [guest, setGuestState] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [ui, setUiState] = useState<UiState>(initialUi);
  const [report, setReport] = useState<Report | null>(null);
  const [charts, setCharts] = useState<account.SavedChart[]>([]);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [session, setSession] = useState<Session | null>(null);
  const [membership, setMembership] = useState<account.Membership | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [badges, setBadges] = useState<BadgeState>(EMPTY_BADGES);
  const badgesRef = useRef<BadgeState>(EMPTY_BADGES);
  const [moon, setMoonState] = useState<MoonState>(EMPTY_MOON);
  const moonRef = useRef<MoonState>(EMPTY_MOON);
  const [moonNotice, setMoonNotice] = useState<MoonNotice | null>(null);
  const [intentions, setIntentionsState] = useState<Intention[]>([]);
  const intentionsRef = useRef<Intention[]>([]);
  const [intentionSheet, setIntentionSheet] = useState<IntentionSheet | null>(null);
  /** Changes the intentions on screen and on this device. */
  const setIntentions = useCallback((f: (prev: Intention[]) => Intention[]) => {
    const next = f(intentionsRef.current);
    intentionsRef.current = next;
    setIntentionsState(next);
    void save(KEYS.intentions, next);
  }, []);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const showToast = useCallback((msg: string) => {
    clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  /* ---------- Local data ---------- */

  useEffect(() => {
    let alive = true;
    void (async () => {
      // Personal data on this device is shown only to the account it was saved under; signed out, it is deleted.
      const current = supabase ? (await supabase.auth.getSession().catch(() => null))?.data.session ?? null : null;
      const owner = await load<string | null>(KEYS.owner, null);
      if (!deviceDataAllowed(supabase !== null, current?.user.id ?? null, owner)) await removePersonal();
      if (alive) setSession(current);
      return Promise.all([
        load<Profile | null>(KEYS.profile, null),
        load<JournalEntry[]>(KEYS.journal, []),
        billing.isEntitled(),
        load<NotifSettings>(KEYS.notif, DEFAULT_NOTIF),
        load<string | null>(KEYS.locale, null),
        load<string | null>(KEYS.theme, null),
        load<account.SavedChart[]>(KEYS.charts, []),
        load<unknown>(KEYS.badges, null),
        load<boolean>(KEYS.guest, false),
        load<unknown>(KEYS.intentions, []),
        load<unknown>(KEYS.moon, null),
      ]);
    })().then(([p, j, pr, n, l, t, ch, b, g, it, mo]) => {
      if (alive && Array.isArray(ch)) setCharts(ch);
      if (alive && requestedLocale) void save(KEYS.locale, requestedLocale);
      else if (alive && isLocale(l)) setLocaleState(l);
      if (alive && isThemePref(t)) { setThemeState(t); rememberThemePref(t); }
      if (!alive) return;
      setProfileState(p && 'place' in p ? p : null);
      setGuestState(g === true);
      setJournal(Array.isArray(j) ? j : []);
      setLocalPremium(supabase ? false : pr);
      setNotifState(normalizeNotif(n));
      badgesRef.current = normalizeBadges(b);
      setBadges(badgesRef.current);
      moonRef.current = normalizeMoon(mo);
      setMoonState(moonRef.current);
      intentionsRef.current = Array.isArray(it) ? it.map(normalizeIntention).filter((x): x is Intention => x !== null) : [];
      setIntentionsState(intentionsRef.current);
      setLoaded(true);
    });
    return () => { alive = false; };
  }, [requestedLocale]);

  // Take ?lang= out of the address once read, so it does not stick to later links.
  useEffect(() => {
    if (!requestedLocale) return;
    const url = new URL(window.location.href);
    url.searchParams.delete('lang');
    window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
  }, [requestedLocale]);

  /* ---------- Routing ---------- */

  useEffect(() => {
    const onPop = () => { setRoute(currentRoute()); setPaywall(false); setSignInOpen(false); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const routeRef = useRef(route);
  routeRef.current = route;
  const go = useCallback((tab: TabId, sub?: string) => {
    const next: Route = sub ? { tab, sub } : { tab };
    // Tapping the button of the open screen returns to its top.
    if (sameRoute(routeRef.current, next)) { scrollScreenToTop(); return; }
    pushRoute(next);
    setRoute(next);
  }, []);
  // Every screen shares one scrolling area, so it would keep the last screen's position: start each at the top.
  useLayoutEffect(scrollScreenToTop, [route.tab, route.sub]);

  // A tapped push notification opens its page.
  useEffect(() => onPushTap(path => { const r = parsePath(path); go(r.tab, r.sub); }), [go]);
  // A shared link (badge, horoscope, tarot, numbers) that opened the Android app opens its screen.
  useEffect(() => onAppLink(({ route: r, ui: patch }) => {
    if (patch) setUiState(u => ({ ...u, ...patch }));
    go(r.tab, r.sub);
  }), [go]);

  const tab = route.tab;
  const starsTab: StarsTab = route.tab === 'stars' && STARS_TABS.includes(route.sub as StarsTab) ? route.sub as StarsTab : 'horoscope';
  const numTab: NumTab = route.tab === 'numbers' && NUM_TABS.includes(route.sub as NumTab) ? route.sub as NumTab : 'core';
  // Section changes replace the history entry so back leaves the tab, as in standard tab UIs.
  const setStarsTab = useCallback((t: StarsTab) => { const r = { tab: 'stars' as const, sub: t }; replaceRoute(r); setRoute(r); }, []);
  const setNumTab = useCallback((t: NumTab) => { const r = { tab: 'numbers' as const, sub: t }; replaceRoute(r); setRoute(r); }, []);
  // /m/journal and /m/profile both open the Account page; /m/profile/settings opens its settings.
  const accountTab: AccountTab = route.tab === 'profile' && ACCOUNT_SUBS.includes(route.sub as AccountTab) ? route.sub as AccountTab : 'journal';
  const setAccountTab = useCallback((t: AccountTab) => {
    const r: Route = t === 'journal' ? { tab: 'profile' } : { tab: 'profile', sub: t };
    replaceRoute(r); setRoute(r);
  }, []);

  const back = useCallback((): boolean => {
    const card = document.querySelector<HTMLIonModalElement>('ion-modal.card-zoom.show-modal');
    if (card) { void card.dismiss(); return true; }
    if (signInOpen) { setSignInOpen(false); return true; }
    if (paywall) { setPaywall(false); return true; }
    if (canGoBack()) { window.history.back(); return true; }
    return false;
  }, [paywall, signInOpen]);

  // Android back: close sheets, then step back through visited screens, then exit.
  const backRef = useRef(back);
  backRef.current = back;
  useEffect(() => onBackButton(() => backRef.current()), []);

  /* ---------- Clock and notifications ---------- */

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    const off = onResume(() => setNow(new Date()));
    return () => { clearInterval(id); off(); };
  }, []);

  const notifRef = useRef(notif);
  notifRef.current = notif;
  // Review dates of active intentions with reminders on, carried by the daily insight on those days.
  const reviewKey = intentions.filter(i => i.status === 'active' && i.notify).map(i => i.reviewOn ?? i.endsOn).filter((d): d is string => !!d).sort().join(',');
  const reviewLine = stringsFor(locale).intentions.notifReview;
  const extras = useMemo<InsightExtras>(() => ({ reviewDays: reviewKey ? reviewKey.split(',') : [], reviewLine }), [reviewKey, reviewLine]);
  useEffect(() => {
    if (!loaded || !profile) return;
    const n = notifRef.current;
    void syncInsights(profile, n, false, contentRef.current, extras).then(r => {
      setNotifIssue(anyNotif(n) && (r === 'blocked' || r === 'failed') ? r : null);
      // The browser has not granted permission (for example after reinstalling): show the switches off.
      if (r === 'needs-permission') { const off = { ...n, enabled: false, news: false }; setNotifState(off); void save(KEYS.notif, off); }
    });
  }, [loaded, profile, locale, extras]);

  /* ---------- Account and sync ---------- */

  useEffect(() => {
    if (!supabase) return;
    // A Google sign-in returns to /m/profile?code=… (see /auth/callback); the client
    // exchanges the code while it starts, then the code is removed from the address.
    const oauthReturn = new URLSearchParams(window.location.search).has('code');
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (!oauthReturn) return;
      window.history.replaceState(window.history.state, '', window.location.pathname);
      showToast(data.session ? stringsRef.current.signin.welcome : stringsRef.current.signin.googleFailed);
    });
    const offOAuth = account.onOAuthReturn(ok => {
      if (ok) { setSignInOpen(false); showToast(stringsRef.current.signin.welcome); }
      else showToast(stringsRef.current.signin.googleFailed);
    });
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === 'PASSWORD_RECOVERY') setPasswordPrompt(true);
      if (event === 'SIGNED_OUT') void clearPersonalRef.current();
    });
    // Email links arrive as #token_hash=…&type=… (see /auth/confirm on the server).
    const link = account.emailLinkFromHash(window.location.hash);
    if (link) {
      window.history.replaceState(window.history.state, '', window.location.pathname);
      void account.verifyEmailLink(link.tokenHash, link.type)
        .then(() => { if (link.type === 'recovery') setPasswordPrompt(true); else showToast(stringsRef.current.signin.welcome); })
        .catch(() => showToast(stringsRef.current.signin.linkFailed));
    }
    return () => { data.subscription.unsubscribe(); offOAuth(); };
  }, []);

  const journalRef = useRef(journal);
  journalRef.current = journal;
  const profileRef = useRef(profile);
  profileRef.current = profile;

  const userId = session?.user.id ?? null;
  // The account whose data has finished its first load since sign-in.
  const [readyFor, setReadyFor] = useState<string | null>(null);
  useEffect(() => {
    if (!loaded || !userId) { setMembership(null); return; }
    let alive = true;
    setSyncing(true);
    void (async () => {
      try {
        // Profile: the account's chart wins; otherwise upload the one made on this device,
        // unless that chart and journal belong to a different account.
        const owner = await load<string | null>(KEYS.owner, null);
        const foreign = !!owner && owner !== userId;
        const remote = await account.loadProfile();
        if (!alive) return;
        const choice = chooseProfile(remote, profileRef.current, foreign);
        if (choice.profile !== profileRef.current) {
          setProfileState(choice.profile);
          await save(KEYS.profile, choice.profile);
        }
        if (choice.upload && choice.profile) await account.saveProfile(choice.profile);
        // Journal: upload entries saved on this device; any that fail stay local and are retried next sign-in.
        const pending: JournalEntry[] = [];
        for (const e of foreign ? [] : journalRef.current.filter(x => !x.remoteId)) {
          try { await account.addJournalEntry(e); } catch { pending.push(e); }
        }
        await save(KEYS.owner, userId);
        const entries = mergeJournal(await account.loadJournal(), pending);
        if (!alive) return;
        setJournal(entries);
        await save(KEYS.journal, entries);
        setMembership(await account.loadMembership());
        // Google Play: purchases finished while signed out or interrupted.
        if (billing.sync && (await billing.sync()) === 'active' && alive) setMembership(await account.loadMembership());
        const others = await account.loadCharts();
        if (!alive) return;
        setCharts(others);
        await save(KEYS.charts, others);
        // Badges: the account's copy merged with this device's (unless the device's belongs to another account).
        // Kept apart so a failure here does not stop the rest of the sync; it is retried next sign-in.
        try {
          const remoteBadges = await account.loadBadges();
          if (!alive) return;
          const merged = foreign ? remoteBadges : mergeBadges(remoteBadges, badgesRef.current);
          badgesRef.current = merged;
          setBadges(merged);
          await save(KEYS.badges, merged);
          await account.saveBadges(merged);
        } catch { /* badges stay on this device until the next sign-in */ }
        // Intentions live in the account; the device keeps a copy for quick display.
        try {
          const remoteIntentions = await intentionsApi.loadIntentions();
          if (!alive) return;
          setIntentions(() => remoteIntentions);
        } catch { /* the device copy stays until the next sign-in */ }
      } catch (e) {
        if (alive) showToast(stringsRef.current.toasts.syncFailed);
      } finally {
        if (alive) { setSyncing(false); setReadyFor(userId); }
      }
    })();
    return () => { alive = false; };
  }, [loaded, userId, showToast, setIntentions]);

  // Refresh the membership when the app returns to the foreground (for example after checkout).
  useEffect(() => onResume(() => {
    if (userId) void account.loadMembership().then(setMembership).catch(() => undefined);
  }), [userId]);

  const premium = userId ? membership?.plan === 'premium' : localPremium;
  // Viewing someone else's chart needs Atlas+; otherwise the member's own chart is shown.
  const viewing = premium ? charts.find(c => c.id === viewingId) ?? null : null;
  const chartProfile = viewing?.profile ?? profile;

  const viewChart = useCallback((id: string | null) => {
    setViewingId(id); setReport(null);
    const home: Route = { tab: 'home' };
    pushRoute(home); setRoute(home);
  }, []);

  const saveChart = useCallback(async (p: Profile, id?: string): Promise<boolean> => {
    try {
      const saved = await account.saveChart(p, id);
      setCharts(prev => {
        const next = id ? prev.map(c => (c.id === id ? saved : c)) : [...prev, saved];
        void save(KEYS.charts, next);
        return next;
      });
      return true;
    } catch (e) {
      showToast(e instanceof account.AccountError && e.code === 'CHART_LIMIT' ? stringsRef.current.charts.limit : stringsRef.current.charts.saveFailed);
      return false;
    }
  }, [showToast]);

  const deleteChart = useCallback(async (id: string) => {
    try {
      await account.deleteChart(id);
      setCharts(prev => { const next = prev.filter(c => c.id !== id); void save(KEYS.charts, next); return next; });
      setViewingId(v => (v === id ? null : v));
    } catch {
      showToast(stringsRef.current.charts.deleteFailed);
    }
  }, [showToast]);

  /* ---------- Badges ---------- */

  const toastRef = useRef(toast);
  toastRef.current = toast;
  const badgeSyncRef = useRef(false);
  badgeSyncRef.current = userId !== null && readyFor === userId;
  const applyBadges = useCallback((update: (s: BadgeState) => BadgeUpdate) => {
    const { state, newly } = update(badgesRef.current);
    if (state === badgesRef.current) return;
    badgesRef.current = state;
    setBadges(state);
    void save(KEYS.badges, state);
    if (badgeSyncRef.current) void account.saveBadges(state).catch(() => undefined);
    if (newly.length) {
      const names = newly.map((id: BadgeId) => stringsRef.current.badges.items[id].name).join(', ');
      const msg = fill(stringsRef.current.badges.earned, { name: names });
      // Let a toast already on screen (such as "Saved to journal") be read first.
      if (toastRef.current) setTimeout(() => showToast(msg), 1800);
      else showToast(msg);
    }
  }, [showToast]);

  // One check-in per local day once the member's own data is in place (after the account's first load).
  const zone = useMemo(() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; } }, []);
  const today = localDay(now, zone);
  const birthDate = profile?.date ?? null;
  const badgesReady = loaded && profile !== null && (supabase === null || (userId !== null && readyFor === userId));
  useEffect(() => {
    if (!badgesReady) return;
    applyBadges(s => checkIn(s, new Date(), zone, birthDate));
  }, [badgesReady, today, zone, birthDate, applyBadges]);

  /* ---------- Your Moon ---------- */

  const setMoon = useCallback((next: MoonState) => {
    moonRef.current = next;
    setMoonState(next);
    void save(KEYS.moon, next);
  }, []);
  // A device-only field (which passages were read) survives the server's copy.
  const fromServer = useCallback((m: MoonState) => ({ ...m, shown: Math.min(moonRef.current.shown, stageIndex(m.nights)) }), []);
  const moonSignedIn = supabase !== null && userId !== null && readyFor === userId;
  useEffect(() => {
    if (!badgesReady) return;
    let alive = true;
    const after = (r: { state: MoonState; lost: number; lit: number | null; wheel: boolean }) => {
      if (!alive) return;
      setMoon(r.state);
      if (r.wheel) applyBadges(s => recordWheel(s, new Date()));
      if (r.lost > 0 || r.lit !== null || r.wheel) setMoonNotice({ lost: r.lost, lit: r.lit, wheel: r.wheel });
    };
    if (moonSignedIn) {
      // Signed in, the server credits the night by its own clock; on failure, it is tried again next time.
      void account.moonCheckIn(zone).then(r => after({ ...r, state: fromServer(r.state) })).catch(() => undefined);
    } else if (supabase === null || !userId) {
      after(moonCheckIn(moonRef.current, today, sunSignOn(today, zone)));
    }
    return () => { alive = false; };
  }, [badgesReady, moonSignedIn, today, zone, userId, applyBadges, setMoon, fromServer]);

  const hourKey = Math.floor(now.getTime() / 3_600_000);
  const skyWin = useMemo(() => skyWindow(new Date(hourKey * 3_600_000), zone), [hourKey, zone]);
  const unexplored = BADGE_GROUPS.filter(g => !(g.badges as readonly BadgeId[]).some(id => badges.earned[id])).map(g => g.id as string);
  const hasIntention = intentions.some(i => i.status === 'active');
  const skyTask = moon.tasksOpen
    ? { window: skyWin, task: pickTask(skyWin, moon, { unexplored, hasIntention, canSetIntention: premium || intentions.length === 0 }), done: moon.taskWindow === skyWin.key }
    : null;
  const skyTaskRef = useRef(skyTask);
  useEffect(() => { skyTaskRef.current = skyTask; });

  /** Something was done that may be the current Sky Task. */
  const noteTask = useCallback((task: SkyTask) => {
    const current = skyTaskRef.current;
    if (!current || current.done || current.task !== task) return;
    const lit = () => showToast(stringsRef.current.moon.starLit);
    if (moonSignedIn) {
      void account.moonTask(task, current.window.key, zone)
        .then(r => { setMoon(fromServer(r.state)); lit(); })
        .catch(() => undefined);
    } else {
      const next = recordTask(moonRef.current, task, current.window.key, sunSignOn(localDay(new Date(), zone), zone));
      if (next !== moonRef.current) { setMoon(next); lit(); }
    }
  }, [moonSignedIn, zone, setMoon, fromServer, showToast]);

  const markStageShown = useCallback(() => {
    const m = moonRef.current;
    const shown = stageIndex(m.nights);
    if (m.shown !== shown) setMoon({ ...m, shown });
  }, [setMoon]);

  // Tarot draw limits: the account's server count when signed in, this device's count otherwise
  // (and if the server cannot be reached). Only the times of draws are kept.
  const tarotTimes = useRef<number[]>([]);
  useEffect(() => {
    void load<unknown>(KEYS.tarotDraws, []).then(t => { tarotTimes.current = Array.isArray(t) ? recentDraws(t.filter((x): x is number => typeof x === 'number'), Date.now()) : []; });
  }, []);
  const claimTarotDraw = useCallback(async (): Promise<DrawCheck> => {
    const now = Date.now();
    let result: DrawCheck;
    if (userId) {
      try { result = await account.claimTarotDraw(); }
      catch { result = checkDraw(tarotTimes.current, now, premium); }
    } else result = checkDraw(tarotTimes.current, now, premium);
    if (result.ok) {
      tarotTimes.current = [...recentDraws(tarotTimes.current, now), now];
      void save(KEYS.tarotDraws, tarotTimes.current);
    }
    return result;
  }, [userId, premium]);

  const recordTarotDraw = useCallback((cardIds: string[]) => {
    applyBadges(s => recordDraw(s, cardIds, new Date()));
  }, [applyBadges]);

  const noteActivity = useCallback((a: BadgeActivity) => {
    const at = new Date();
    if (a.kind === 'article') noteTask('article');
    if (a.kind === 'stars' && a.section === 'transits') noteTask('transits');
    if (a.kind === 'cycles') noteTask('cycles');
    if (a.kind === 'revisit' && (at.getTime() - Date.parse(a.savedAt)) / 86_400_000 >= 7) noteTask('revisit');
    applyBadges(s => {
      switch (a.kind) {
        case 'stars': return recordStarsSection(s, a.section, at);
        case 'number': return recordCoreNumber(s, a.key, at);
        case 'cycles': return recordCycles(s, at);
        case 'article': return recordArticle(s, a.pillar, at);
        case 'revisit': return recordRevisit(s, a.savedAt, at);
      }
    });
  }, [applyBadges, noteTask]);

  const redeemCode = useCallback(async (code: string): Promise<RedeemResult> => {
    if (!supabase || !userId) return { status: 'signed_out' };
    try {
      const r = await account.redeemBadgeCode(code);
      if ((r.status === 'earned' || r.status === 'already') && r.event) {
        const event = r.event;
        const next = addEvent(badgesRef.current, event);
        if (next !== badgesRef.current) {
          badgesRef.current = next;
          setBadges(next);
          void save(KEYS.badges, next);
        }
        return { status: r.status, event };
      }
      if (r.status === 'earned' || r.status === 'already') return { status: 'failed' };
      return { status: r.status };
    } catch (e) {
      return { status: e instanceof account.AccountError && e.code === 'SIGNED_OUT' ? 'signed_out' : 'failed' };
    }
  }, [userId]);

  /* ---------- Actions ---------- */

  const setUi = useCallback((patch: Partial<UiState>) => setUiState(s => ({ ...s, ...patch })), []);

  const setProfile = useCallback(async (p: Profile) => {
    setProfileState(p);
    await save(KEYS.profile, p);
    // A chart saved while signed out belongs to this device until an account adopts it.
    if (!userId) await save(KEYS.owner, null);
    if (userId) {
      try { await account.saveProfile(p); }
      catch (e) { showToast(e instanceof account.AccountError && e.code === 'CHART_LIMIT' ? stringsRef.current.toasts.chartLimit : stringsRef.current.toasts.savedOffline); }
    }
  }, [userId, showToast]);

  const addJournal = useCallback<AppValue['addJournal']>((type, title, body, refs) => {
    // The journal is kept in an account: signed out, saving asks the person to sign in.
    if (supabase && !userId) { showToast(stringsRef.current.guest.signInToSave); setSignInOpen(true); return; }
    const entry: JournalEntry = { id: Date.now(), type, title, body, date: new Date().toISOString(), ...refs };
    setJournal(prev => { const next = [entry, ...prev]; void save(KEYS.journal, next); return next; });
    void tap();
    showToast(stringsRef.current.common.savedToJournal);
    const kind = account.entryKind(type);
    if (kind) applyBadges(s => recordEntry(s, kind, new Date()));
    if (kind === 'tarot') noteTask('tarot_journal');
    if (userId) {
      void account.addJournalEntry(entry).then(remote => {
        // A note written while the entry was being saved is kept and sent on.
        const local = journalRef.current.find(e => e.id === entry.id);
        const note = local?.note ?? null;
        setJournal(prev => { const next = prev.map(e => (e.id === entry.id ? { ...remote, id: entry.id, note } : e)); void save(KEYS.journal, next); return next; });
        if (remote.remoteId && note !== (remote.note ?? null)) void account.setJournalNote(remote.remoteId, note).catch(() => showToast(stringsRef.current.toasts.noteFailed));
      }).catch(() => undefined);
    }
  }, [showToast, userId, applyBadges, noteTask]);

  const setJournalNote = useCallback(async (id: number, raw: string) => {
    const note = raw.trim().slice(0, NOTE_MAX) || null;
    const target = journalRef.current.find(e => e.id === id);
    if (!target) return;
    setJournal(prev => { const next = prev.map(e => (e.id === id ? { ...e, note } : e)); void save(KEYS.journal, next); return next; });
    if (target.remoteId && userId) {
      try { await account.setJournalNote(target.remoteId, note); }
      catch { showToast(stringsRef.current.toasts.noteFailed); }
    }
  }, [userId, showToast]);

  const deleteJournal = useCallback((id: number) => {
    const target = journalRef.current.find(e => e.id === id);
    setJournal(prev => { const next = prev.filter(e => e.id !== id); void save(KEYS.journal, next); return next; });
    if (target?.remoteId && userId) void account.deleteJournalEntry(target.remoteId).catch(() => showToast(stringsRef.current.toasts.deleteFailed));
  }, [userId, showToast]);

  /* ---------- Intentions ---------- */

  // With accounts, intentions are kept in the member's account (signed out, the person is asked to
  // sign in). Builds without accounts keep them on the device, following the same rules.
  const needsSignIn = useCallback((): boolean => {
    if (supabase && !userId) { showToast(stringsRef.current.intentions.signIn); setSignInOpen(true); return true; }
    return false;
  }, [userId, showToast]);

  // A free account keeps one intention, of any status; Atlas+ keeps up to 200.
  const overFreeLimit = useCallback((): boolean => {
    if (premium || intentionsRef.current.length === 0) return false;
    showToast(stringsRef.current.intentions.freeLimit); setPaywall(true);
    return true;
  }, [premium, showToast]);

  const openIntention = useCallback((sheet: IntentionSheet) => {
    if (sheet.mode === 'new' && (needsSignIn() || overFreeLimit())) return;
    setIntentionSheet(sheet);
  }, [needsSignIn, overFreeLimit]);

  const failed = useCallback((e: unknown) => {
    const code = e instanceof account.AccountError ? e.code : '';
    if (code === 'INTENTION_FREE_LIMIT') { showToast(stringsRef.current.intentions.freeLimit); setPaywall(true); return false; }
    showToast(code === 'INTENTION_LIMIT' ? stringsRef.current.intentions.limit : stringsRef.current.intentions.saveFailed);
    return false;
  }, [showToast]);

  const createIntention = useCallback(async (d: IntentionDraft): Promise<Intention | null> => {
    if (needsSignIn() || overFreeLimit()) return null;
    const startsOn = todayIso(new Date());
    try {
      let created: Intention;
      if (userId) created = await intentionsApi.createIntention(d, startsOn);
      else {
        const at = new Date().toISOString();
        created = {
          id: crypto.randomUUID(), statement: d.statement.trim(), description: d.description.trim() || null, themes: d.themes.slice(0, 5),
          origin: d.origin, duration: d.duration, startsOn, endsOn: d.duration === 'open' ? null : d.endsOn, reviewOn: d.reviewOn,
          status: 'active', notify: d.notify, createdAt: at, updatedAt: at, closedAt: null,
          history: [{ action: 'created', at, detail: { duration: d.duration, ends_on: d.endsOn } }], links: [],
        };
      }
      // The reading it was set from is its first connection.
      if (d.origin) {
        const link: IntentionLink = userId
          ? await intentionsApi.addLink(created.id, d.origin, d.themes, 'saved').catch(() => null as unknown as IntentionLink)
          : { id: crypto.randomUUID(), kind: d.origin.kind, key: refKey(d.origin), ref: d.origin, journalEntryId: null, themes: d.themes.slice(0, 5), state: 'saved', createdAt: created.createdAt };
        if (link) created = { ...created, links: [link] };
      }
      setIntentions(prev => [created, ...prev]);
      void tap();
      showToast(stringsRef.current.intentions.saved);
      noteTask('intention_set');
      return created;
    } catch (e) { failed(e); return null; }
  }, [needsSignIn, overFreeLimit, userId, setIntentions, showToast, failed, noteTask]);

  const changeIntention = useCallback(async (id: string, patch: intentionsApi.IntentionPatch, action: Action): Promise<boolean> => {
    const current = intentionsRef.current.find(i => i.id === id);
    if (!current) return false;
    const status = patch.status ?? statusAfter(current.status, action);
    try {
      let at = new Date().toISOString();
      let saved: Partial<Intention> = {};
      if (userId) {
        const r = await intentionsApi.updateIntention(id, { ...patch, status: status !== current.status ? status : undefined }, action);
        at = r.at;
        const { history: _h, links: _l, ...fields } = r.intention;
        saved = fields;
      } else {
        saved = {
          ...(patch.statement !== undefined ? { statement: patch.statement.trim() } : {}),
          ...(patch.description !== undefined ? { description: patch.description?.trim() || null } : {}),
          ...(patch.themes ? { themes: patch.themes } : {}), ...(patch.endsOn !== undefined ? { endsOn: patch.endsOn } : {}),
          ...(patch.reviewOn !== undefined ? { reviewOn: patch.reviewOn } : {}), ...(patch.notify !== undefined ? { notify: patch.notify } : {}),
          status, updatedAt: at, closedAt: status === 'completed' || status === 'released' ? at : null,
        };
      }
      const quiet = action === 'edited' && Object.keys(patch).every(k => k === 'notify');
      setIntentions(prev => prev.map(i => (i.id === id ? {
        ...i, ...saved,
        history: quiet ? i.history : [...i.history, { action, at, detail: {} }],
      } : i)));
      if (action === 'reviewed') noteTask('intention_review');
      return true;
    } catch (e) { return failed(e); }
  }, [userId, setIntentions, failed, noteTask]);

  const deleteIntention = useCallback(async (id: string): Promise<boolean> => {
    try {
      if (userId) await intentionsApi.deleteIntention(id);
      setIntentions(prev => prev.filter(i => i.id !== id));
      setIntentionSheet(null);
      return true;
    } catch (e) { return failed(e); }
  }, [userId, setIntentions, failed]);

  const linkReading = useCallback(async (intentionId: string, ref: ReadingRef, themes: Theme[], state: 'saved' | 'dismissed'): Promise<boolean> => {
    if (needsSignIn()) return false;
    const target = intentionsRef.current.find(i => i.id === intentionId);
    if (!target) return false;
    const key = refKey(ref);
    const existing = target.links.find(l => l.key === key);
    try {
      let link: IntentionLink;
      if (existing) {
        if (existing.state === state) return true;
        if (userId) await intentionsApi.setLinkState(existing.id, state);
        link = { ...existing, state };
      } else {
        // A journal entry is linked by its account id, so the link follows the entry (and clears if it is deleted).
        const entryId = ref.kind === 'journal' && UUID.test(ref.entryId) ? ref.entryId : null;
        link = userId
          ? await intentionsApi.addLink(intentionId, ref, themes, state, entryId)
          : { id: crypto.randomUUID(), kind: ref.kind, key, ref, journalEntryId: ref.kind === 'journal' ? ref.entryId : null, themes: themes.slice(0, 5), state, createdAt: new Date().toISOString() };
      }
      setIntentions(prev => prev.map(i => (i.id === intentionId ? { ...i, links: [...i.links.filter(l => l.key !== key), link] } : i)));
      if (state === 'saved') { void tap(); showToast(stringsRef.current.intentions.linked); }
      return true;
    } catch (e) { return failed(e); }
  }, [needsSignIn, userId, setIntentions, showToast, failed]);

  const unlinkReading = useCallback(async (intentionId: string, linkId: string): Promise<boolean> => {
    try {
      if (userId) await intentionsApi.deleteLink(linkId);
      setIntentions(prev => prev.map(i => (i.id === intentionId ? { ...i, links: i.links.filter(l => l.id !== linkId) } : i)));
      return true;
    } catch (e) { return failed(e); }
  }, [userId, setIntentions, failed]);

  const addReflection = useCallback(async (intentionId: string, title: string, body: string): Promise<boolean> => {
    if (needsSignIn()) return false;
    const entry: JournalEntry = { id: Date.now(), type: 'Reflection', title: title.slice(0, 200), body: body.slice(0, 20000), date: new Date().toISOString() };
    try {
      // The entry is saved first, so the connection can point to it.
      const saved = userId ? { ...(await account.addJournalEntry(entry)), id: entry.id } : entry;
      setJournal(prev => { const next = [saved, ...prev]; void save(KEYS.journal, next); return next; });
      const ref: ReadingRef = { kind: 'journal', entryId: saved.remoteId ?? String(saved.id), type: 'reflection', date: todayIso(new Date()) };
      const link: IntentionLink = userId && saved.remoteId
        ? await intentionsApi.addLink(intentionId, ref, [], 'saved', saved.remoteId)
        : { id: crypto.randomUUID(), kind: 'journal', key: refKey(ref), ref, journalEntryId: saved.remoteId ?? String(saved.id), themes: [], state: 'saved', createdAt: saved.date };
      setIntentions(prev => prev.map(i => (i.id === intentionId ? { ...i, links: [...i.links, link] } : i)));
      void tap();
      showToast(stringsRef.current.intentions.reflectionSaved);
      noteTask('intention_review');
      return true;
    } catch (e) { return failed(e); }
  }, [needsSignIn, userId, setIntentions, showToast, failed, noteTask]);

  const refreshMembership = useCallback(async () => {
    if (userId) setMembership(await account.loadMembership().catch(() => null));
  }, [userId]);

  const startTrial = useCallback(async (plan: PlanId) => {
    // Atlas+ belongs to an account: signed out, sign in first.
    if (supabase && !userId) { setPaywall(false); showToast(stringsRef.current.guest.signInToUpgrade); setSignInOpen(true); return; }
    const outcome = await billing.purchase(plan);
    if (outcome === 'redirect') return; // continues in the store's checkout
    setPaywall(false);
    if (billing.needsAccount) await refreshMembership();
    else setLocalPremium(outcome === 'active');
    if (outcome === 'active') { void tap(); showToast(stringsRef.current.toasts.welcome); }
  }, [showToast, refreshMembership, userId]);

  const restorePurchases = useCallback(async () => {
    if (supabase && !userId) { setPaywall(false); showToast(stringsRef.current.guest.signInToUpgrade); setSignInOpen(true); return; }
    const outcome = await billing.restore();
    if (billing.needsAccount) await refreshMembership();
    else setLocalPremium(outcome === 'active');
    showToast(outcome === 'active' ? stringsRef.current.toasts.welcome : stringsRef.current.paywall.nothingToRestore);
  }, [showToast, refreshMembership, userId]);

  // Google Play purchases that complete later (for example a pending payment).
  useEffect(() => {
    if (userId) billing.listen?.(() => { void refreshMembership(); showToast(stringsRef.current.toasts.welcome); });
  }, [userId, refreshMembership, showToast]);

  const manageMembership = useCallback(async () => {
    if (!premium) { setPaywall(true); return; }
    let outcome;
    try { outcome = await billing.manage(); }
    catch (e) { showToast(e instanceof Error ? e.message : String(e)); return; }
    if (outcome === 'redirect') return;
    if (billing.needsAccount) await refreshMembership();
    else setLocalPremium(outcome === 'active');
  }, [premium, refreshMembership, showToast]);

  // Returning from Stripe Checkout: the webhook may take a moment, so check the membership a few times.
  useEffect(() => {
    if (!userId) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('checkout') !== 'complete') return;
    window.history.replaceState(window.history.state, '', window.location.pathname);
    showToast(stringsRef.current.toasts.confirming);
    let tries = 0;
    const id = setInterval(() => {
      tries += 1;
      void account.loadMembership().then(m => {
        setMembership(m);
        if (m.plan === 'premium' || tries >= 6) clearInterval(id);
      }).catch(() => { if (tries >= 6) clearInterval(id); });
    }, 2500);
    return () => clearInterval(id);
  }, [userId, showToast]);

  const setNotif = useCallback(async (next: NotifSettings) => {
    const prev = notifRef.current;
    setNotifState(next);
    await save(KEYS.notif, next);
    if (profile) {
      // Ask for permission only when a switch was just turned on.
      const turnedOn = (next.enabled && !prev.enabled) || (next.news && !prev.news);
      const r = await syncInsights(profile, next, turnedOn, contentRef.current, extras);
      const on = anyNotif(next);
      setNotifIssue(on && (r === 'blocked' || r === 'failed') ? r : r === 'needs-permission' && on ? 'blocked' : null);
    }
  }, [profile, extras]);

  const openReport = useCallback((r: Report) => { setReport(r); go('report'); }, [go]);

  // Signed out: nothing personal stays on the device or on screen.
  const clearPersonal = useCallback(async () => {
    await cancelInsights();
    await removePersonal();
    setProfileState(null); setJournal([]); setLocalPremium(false); setMembership(null);
    setCharts([]); setViewingId(null); setReport(null); setUiState(INITIAL_UI); setReadyFor(null);
    badgesRef.current = EMPTY_BADGES; setBadges(EMPTY_BADGES);
    moonRef.current = EMPTY_MOON; setMoonState(EMPTY_MOON); setMoonNotice(null);
    intentionsRef.current = []; setIntentionsState([]); setIntentionSheet(null);
    const home: Route = { tab: 'home' };
    replaceRoute(home); setRoute(home);
  }, []);
  const clearPersonalRef = useRef(clearPersonal);
  clearPersonalRef.current = clearPersonal;

  const signOut = useCallback(async () => {
    await disablePush().catch(() => undefined);
    await account.signOut().catch(() => undefined);
    await clearPersonal();
    setGuestState(false); void save(KEYS.guest, false);
    showToast(stringsRef.current.toasts.signedOut);
  }, [showToast, clearPersonal]);

  const resetAll = useCallback(async () => {
    await cancelInsights();
    await disablePush().catch(() => undefined);
    if (userId) await account.signOut().catch(() => undefined);
    await removeAll();
    setProfileState(null); setJournal([]); setLocalPremium(false); setNotifState(DEFAULT_NOTIF); setGuestState(false);
    setUiState(INITIAL_UI); setReport(null); setMembership(null); setCharts([]); setViewingId(null);
    badgesRef.current = EMPTY_BADGES; setBadges(EMPTY_BADGES);
    moonRef.current = EMPTY_MOON; setMoonState(EMPTY_MOON); setMoonNotice(null);
    intentionsRef.current = []; setIntentionsState([]); setIntentionSheet(null);
    const home: Route = { tab: 'home' };
    replaceRoute(home); setRoute(home);
  }, [userId]);

  const setGuest = useCallback((on: boolean) => { setGuestState(on); void save(KEYS.guest, on); }, []);

  const setLocale = useCallback((l: Locale) => { setLocaleState(l); void save(KEYS.locale, l); }, []);
  const setTheme = useCallback((t: ThemePref) => { setThemeState(t); rememberThemePref(t); void save(KEYS.theme, t); }, []);

  const { derived, error: derivedError, sky: skyNow } = useDerived(chartProfile, now, content);
  const value: AppValue = {
    loaded, locale, content, setLocale, theme, setTheme, passwordPrompt, closePasswordPrompt: () => setPasswordPrompt(false), profile, journal, premium, notif, notifIssue, route, tab, starsTab, numTab, accountTab, paywall, signInOpen, toast, ui, report, now, charts, viewing, chartProfile, derived, derivedError, sky: skyNow, ownSign: derived?.chart.sun.signIdx ?? skyNow.sun.signIdx, guest, setGuest,
    account: { available: supabase !== null, email: session?.user.email ?? null, name: account.displayName(session?.user ?? null), membership, syncing, signedIn: session !== null, ready: session !== null && readyFor === session.user.id },
    badges, moon, moonNotice, dismissMoonNotice: () => setMoonNotice(null), skyTask, markStageShown,
    go, setStarsTab, setNumTab, setAccountTab, back, setUi, setProfile, addJournal, deleteJournal, setJournalNote, showToast,
    openPaywall: () => setPaywall(true), closePaywall: () => setPaywall(false),
    openSignIn: () => setSignInOpen(true), closeSignIn: () => setSignInOpen(false),
    startTrial, manageMembership, restorePurchases, setNotif, openReport, signOut, resetAll, viewChart, saveChart, deleteChart, recordTarotDraw, claimTarotDraw, noteActivity, redeemCode,
    intentions, intentionSheet, openIntention, closeIntention: () => setIntentionSheet(null),
    createIntention, changeIntention, deleteIntention, linkReading, unlinkReading, addReflection,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
