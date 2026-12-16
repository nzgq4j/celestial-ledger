// What every part of BlueDeck can reach: the accounts, opening the side panel and composer, actions and notices.
import { createContext, useContext } from 'react';
import type { ActKind } from './api';
import type { Account, ColumnDef, DeckPost, OutboxPost } from './types';

export interface ComposeOptions { account?: string | null; reply?: DeckPost; quote?: DeckPost; edit?: OutboxPost }
export interface DeckApi {
  accounts: Account[];
  account: (id: string | null) => Account | undefined;
  writesPaused: boolean;
  openThread: (account: string, uri: string, from: HTMLElement | null) => void;
  openProfile: (account: string, actor: string, from: HTMLElement | null) => void;
  compose: (o: ComposeOptions) => void;
  addColumn: (c: ColumnDef) => void;
  notify: (text: string, undo?: () => void) => void;
  /** Runs an action as an account and reports failures; resolves to the new record or null. */
  run: (account: string, kind: ActKind, o: Parameters<typeof import('./api').act>[2]) => Promise<string | null | undefined>;
  /** Posts deleted from this deck since it opened; columns and the panel stop showing them at once. */
  deleted: ReadonlySet<string>;
  outboxVersion: number;
  bumpOutbox: () => void;
}
export const DeckContext = createContext<DeckApi | null>(null);
export function useDeck(): DeckApi {
  const d = useContext(DeckContext);
  if (!d) throw new Error('BlueDeck context missing');
  return d;
}
