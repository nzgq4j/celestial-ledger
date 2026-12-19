import type { EvidenceMap } from '../engine/records';

export interface JournalEntry {
  id: number;
  /** Server ID once the entry is synced to the member's account. */
  remoteId?: string;
  type: string;
  title: string;
  body: string;
  /** ISO timestamp */
  date: string;
  /** Calculation records the entry was produced from. */
  recordIds?: string[];
  /** The evidence the entry's claims rest on. */
  evidence?: EvidenceMap;
  /** The member's own note on the entry (up to NOTE_MAX characters). */
  note?: string | null;
}

/** The longest note the account accepts on an entry. */
export const NOTE_MAX = 2000;

/** Above this many entries, consider moving the journal to @capacitor-community/sqlite. */
export const JOURNAL_SOFT_LIMIT = 500;

const calendarDay = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

/** The journal entry saved today with exactly this reading, if any. */
export function findSaved(journal: JournalEntry[], type: string, title: string, body: string, now: Date): JournalEntry | undefined {
  const today = calendarDay(now);
  return journal.find(e => e.type === type && e.title === title && e.body === body && calendarDay(new Date(e.date)) === today);
}
