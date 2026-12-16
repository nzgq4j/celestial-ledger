// What BlueDeck keeps on this device only: each column's reading position and cleared-before time,
// and the unsent text of a new post per account. Decks themselves are kept on the server.

const get = (k: string): string => { try { return localStorage.getItem(k) ?? ''; } catch { return ''; } };
const set = (k: string, v: string) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch { /* storage unavailable */ } };

export const readAt = (column: string) => get(`bluedeck.read.${column}`);
export const setReadAt = (column: string, iso: string) => set(`bluedeck.read.${column}`, iso);
export const clearedAt = (column: string) => get(`bluedeck.cleared.${column}`);
export const setClearedAt = (column: string, iso: string) => set(`bluedeck.cleared.${column}`, iso);
export const draftText = (account: string) => get(`bluedeck.draft.${account}`);
export const setDraftText = (account: string, text: string) => set(`bluedeck.draft.${account}`, text);
export const lastDeck = () => get('bluedeck.deck');
export const setLastDeck = (id: string) => set('bluedeck.deck', id);
