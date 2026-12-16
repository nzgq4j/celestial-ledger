// BlueDeck's calls to the server (/api/admin/deck), as the signed-in administrator.
import { postJson } from '../platform/api';
import type {
  Account, ColumnDef, Deck, DeckImage, Item, LinkCard, OutboxPost, ProfileView, Ref, ThreadView,
} from './types';

const call = <T>(body: Record<string, unknown>) => postJson<T>('/api/admin/deck', body);

export interface Bootstrap {
  accounts: Account[]; decks: (Deck & { id: string })[]; writesPaused: boolean; dispatchPaused: boolean; postingDid: string | null;
}
export interface PostFields {
  account: string; text: string; langs: string[]; images: DeckImage[];
  reply: { root: Ref; parent: Ref } | null; quote: Ref | null; linkCard: LinkCard | null;
}
export type ActKind = 'like' | 'unlike' | 'repost' | 'unrepost' | 'follow' | 'unfollow' | 'mute' | 'unmute' | 'block' | 'unblock' | 'delete' | 'report';
export type ReportReason = 'spam' | 'violation' | 'misleading' | 'sexual' | 'rude' | 'other';

export const deckBootstrap = () => call<Bootstrap>({ action: 'bootstrap' });
export const addAccount = (identifier: string, password: string, service?: string) =>
  call<{ account: Account }>({ action: 'addAccount', identifier, password, ...(service ? { service } : {}) });
export const removeAccount = (account: string) => call<{ ok: true }>({ action: 'removeAccount', account });
export const saveDeck = (d: Deck) =>
  call<{ id: string }>({ action: 'saveDeck', ...(d.id ? { id: d.id } : {}), name: d.name, position: d.position, columns: d.columns });
export const deleteDeck = (id: string) => call<{ ok: true }>({ action: 'deleteDeck', id });
export const readColumn = (column: ColumnDef, cursor?: string) =>
  call<{ items: Item[]; cursor: string | null }>({ action: 'read', column, ...(cursor ? { cursor } : {}) });
export const readThread = (account: string, uri: string) => call<ThreadView>({ action: 'thread', account, uri });
export const readProfile = (account: string, actor: string) => call<ProfileView>({ action: 'profile', account, actor });
export const resolveSource = (account: string, link: string) =>
  call<{ type: 'feed' | 'list'; uri: string; name: string }>({ action: 'resolve', account, link });
export const typeahead = (account: string, q: string) =>
  call<{ actors: { did: string; handle: string; displayName: string; avatar: string | null }[] }>({ action: 'typeahead', account, q });
export const linkCard = (url: string) => call<LinkCard>({ action: 'card', url });
export const act = (account: string, kind: ActKind, o: { uri?: string; cid?: string; did?: string; record?: string; reason?: ReportReason; details?: string }) =>
  call<{ record: string | null }>({ action: 'act', account, kind, ...o });
export const uploadImage = (data: string, mime: 'image/jpeg' | 'image/png', width: number, height: number) =>
  call<DeckImage>({ action: 'upload', data, mime, width, height });
export const sendPost = (p: PostFields) => call<{ id: string; url: string }>({ action: 'send', ...p });
export const saveDraft = (p: PostFields, id?: string) => call<{ post: OutboxPost }>({ action: 'saveDraft', ...(id ? { id } : {}), ...p });
export const schedulePost = (p: PostFields, scheduledAt: string, timeZone: string, id?: string) =>
  call<{ post: OutboxPost }>({ action: 'schedule', ...(id ? { id } : {}), ...p, scheduledAt, timeZone });
export const sendNow = (id: string) => call<{ id: string; url: string }>({ action: 'sendNow', id });
export const resend = (id: string) => call<{ id: string; url: string }>({ action: 'resend', id });
export const unschedule = (id: string) => call<{ ok: true }>({ action: 'unschedule', id });
export const removePost = (id: string) => call<{ ok: true }>({ action: 'remove', id });
export const outbox = (account?: string | null) =>
  call<{ posts: OutboxPost[]; imageUrls: Record<string, string> }>({ action: 'outbox', ...(account ? { account } : {}) });
export const deckSettings = (patch: { writesPaused?: boolean; dispatchPaused?: boolean }) => call<{ ok: true }>({ action: 'settings', ...patch });
