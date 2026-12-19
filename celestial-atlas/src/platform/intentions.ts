// Personal intentions in the member's account. All calls run as the signed-in member under
// row-level security; the database checks statements, themes, dates and lifecycle changes and
// writes the history itself (see supabase/migrations/20261218165230_atlas_intentions.sql).
import { AccountError } from './account';
import { supabase } from './supabase';
import {
  isRef, isTheme, type Action, type Duration, type HistoryItem, type Intention, type IntentionDraft,
  type IntentionLink, type ReadingRef, type RefKind, type Status, type Theme, refKey,
} from '../state/intentions';

const client = () => {
  if (!supabase) throw new AccountError('UNAVAILABLE', 'Accounts are not available in this build.');
  return supabase;
};

const COLUMNS = 'id,statement,description,themes,origin,duration,starts_on,ends_on,review_on,status,notify,created_at,updated_at,closed_at';
const LINK_COLUMNS = 'id,intention_id,kind,ref_key,ref,journal_entry_id,themes,state,created_at';

interface IntentionRow {
  id: string; statement: string; description: string | null; themes: string[]; origin: unknown; duration: Duration;
  starts_on: string; ends_on: string | null; review_on: string | null; status: Status; notify: boolean;
  created_at: string; updated_at: string; closed_at: string | null;
}
interface LinkRow {
  id: string; intention_id: string; kind: RefKind; ref_key: string; ref: unknown; journal_entry_id: string | null;
  themes: string[]; state: 'saved' | 'dismissed'; created_at: string;
}
interface HistoryRow { intention_id: string; action: Action; detail: Record<string, unknown>; at: string }

const themesOf = (t: string[]): Theme[] => t.filter(isTheme);

export function rowToIntention(r: IntentionRow, history: HistoryItem[] = [], links: IntentionLink[] = []): Intention {
  return {
    id: r.id, statement: r.statement, description: r.description, themes: themesOf(r.themes),
    origin: isRef(r.origin) ? r.origin : null, duration: r.duration, startsOn: r.starts_on, endsOn: r.ends_on,
    reviewOn: r.review_on, status: r.status, notify: r.notify, createdAt: r.created_at, updatedAt: r.updated_at,
    closedAt: r.closed_at, history, links,
  };
}

export function rowToLink(r: LinkRow): IntentionLink | null {
  if (!isRef(r.ref)) return null;
  return { id: r.id, kind: r.kind, key: r.ref_key, ref: r.ref, journalEntryId: r.journal_entry_id, themes: themesOf(r.themes), state: r.state, createdAt: r.created_at };
}

const fail = (code: string) => (error: { message: string }) =>
  new AccountError(error.message.includes('INTENTION_FREE_LIMIT') ? 'INTENTION_FREE_LIMIT' : error.message.includes('LIMIT_REACHED') ? 'INTENTION_LIMIT' : error.message.includes('INTENTION_CLOSED') ? 'INTENTION_CLOSED' : code, error.message);

/** The member's intentions, newest first, each with its history and links. */
export async function loadIntentions(): Promise<Intention[]> {
  const c = client();
  const [rows, history, links] = await Promise.all([
    c.from('atlas_intentions').select(COLUMNS).order('created_at', { ascending: false }).limit(200),
    c.from('atlas_intention_history').select('intention_id,action,detail,at').order('at', { ascending: true }).limit(5000),
    c.from('atlas_intention_links').select(LINK_COLUMNS).order('created_at', { ascending: true }).limit(5000),
  ]);
  for (const r of [rows, history, links]) if (r.error) throw fail('INTENTIONS_LOAD_FAILED')(r.error);
  const byId = new Map<string, { history: HistoryItem[]; links: IntentionLink[] }>();
  const slot = (id: string) => { let s = byId.get(id); if (!s) { s = { history: [], links: [] }; byId.set(id, s); } return s; };
  for (const h of history.data as HistoryRow[]) slot(h.intention_id).history.push({ action: h.action, at: h.at, detail: h.detail ?? {} });
  for (const l of links.data as LinkRow[]) { const link = rowToLink(l); if (link) slot(l.intention_id).links.push(link); }
  return (rows.data as IntentionRow[]).map(r => rowToIntention(r, byId.get(r.id)?.history, byId.get(r.id)?.links));
}

export async function createIntention(d: IntentionDraft, startsOn: string): Promise<Intention> {
  const c = client();
  const { data: auth } = await c.auth.getUser();
  if (!auth.user) throw new AccountError('SIGNED_OUT', 'Sign in to set an intention.');
  const { data, error } = await c.from('atlas_intentions').insert({
    user_id: auth.user.id, statement: d.statement.trim().slice(0, 200), description: d.description.trim().slice(0, 2000) || null,
    themes: d.themes.slice(0, 5), origin: d.origin, duration: d.duration, starts_on: startsOn,
    ends_on: d.duration === 'open' ? null : d.endsOn, review_on: d.reviewOn, notify: d.notify,
  }).select(COLUMNS).single();
  if (error || !data) throw fail('INTENTION_SAVE_FAILED')(error ?? { message: 'No intention returned' });
  const row = data as IntentionRow;
  return rowToIntention(row, [{ action: 'created', at: row.created_at, detail: { duration: row.duration, ends_on: row.ends_on } }]);
}

export interface IntentionPatch {
  statement?: string; description?: string | null; themes?: Theme[]; endsOn?: string | null;
  reviewOn?: string | null; status?: Status; notify?: boolean;
}

/** Changes an intention; `action` names the change for its history (the database checks it). */
export async function updateIntention(id: string, patch: IntentionPatch, action: Action): Promise<IntentionRowResult> {
  const row: Record<string, unknown> = { last_action: action };
  if (patch.statement !== undefined) row.statement = patch.statement.trim().slice(0, 200);
  if (patch.description !== undefined) row.description = patch.description?.trim().slice(0, 2000) || null;
  if (patch.themes !== undefined) row.themes = patch.themes.slice(0, 5);
  if (patch.endsOn !== undefined) row.ends_on = patch.endsOn;
  if (patch.reviewOn !== undefined) row.review_on = patch.reviewOn;
  if (patch.status !== undefined) row.status = patch.status;
  if (patch.notify !== undefined) row.notify = patch.notify;
  const { data, error } = await client().from('atlas_intentions').update(row).eq('id', id).select(COLUMNS).single();
  if (error || !data) throw fail('INTENTION_SAVE_FAILED')(error ?? { message: 'No intention returned' });
  const r = data as IntentionRow;
  return { intention: rowToIntention(r), at: r.updated_at };
}
export interface IntentionRowResult { intention: Intention; at: string }

/** Deletes an intention; its history and links go with it. Linked journal entries stay in the journal. */
export async function deleteIntention(id: string): Promise<void> {
  const { error } = await client().from('atlas_intentions').delete().eq('id', id);
  if (error) throw fail('INTENTION_DELETE_FAILED')(error);
}

/** Connects a reading (saved) or turns down a suggestion (dismissed). */
export async function addLink(intentionId: string, ref: ReadingRef, themes: Theme[], state: 'saved' | 'dismissed', journalEntryId: string | null = null): Promise<IntentionLink> {
  const c = client();
  const { data: auth } = await c.auth.getUser();
  if (!auth.user) throw new AccountError('SIGNED_OUT', 'Sign in to connect readings.');
  const { data, error } = await c.from('atlas_intention_links').insert({
    intention_id: intentionId, user_id: auth.user.id, kind: ref.kind, ref_key: refKey(ref), ref,
    journal_entry_id: journalEntryId, themes: themes.slice(0, 5), state,
  }).select(LINK_COLUMNS).single();
  if (error || !data) throw fail('INTENTION_LINK_FAILED')(error ?? { message: 'No link returned' });
  const link = rowToLink(data as LinkRow);
  if (!link) throw new AccountError('INTENTION_LINK_FAILED', 'Unexpected reply.');
  return link;
}

export async function setLinkState(id: string, state: 'saved' | 'dismissed'): Promise<void> {
  const { error } = await client().from('atlas_intention_links').update({ state }).eq('id', id);
  if (error) throw fail('INTENTION_LINK_FAILED')(error);
}

export async function deleteLink(id: string): Promise<void> {
  const { error } = await client().from('atlas_intention_links').delete().eq('id', id);
  if (error) throw fail('INTENTION_LINK_FAILED')(error);
}
