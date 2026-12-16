// The app's Reading Room data: the published list, read from the website, and the tag an
// article screen hands to the list when a reader taps one of its tags.
import { useCallback, useEffect, useState } from 'react';
import { READING_ROOM_INDEX, tagSlug, type ArticleCard, type ReadingIndex } from './catalog';

let wantedTag = '';
/** Remembers a tag to filter by the next time the Reading Room opens. */
export function openTag(tag: string): void {
  wantedTag = tagSlug(tag);
}
/** The remembered tag, once. */
export function takeTag(): string {
  const t = wantedTag;
  wantedTag = '';
  return t;
}

export type IndexLoad = { state: 'loading' } | { state: 'error' } | { state: 'ready'; articles: ArticleCard[] };

/** The published list (/reading-room/articles.json), with a retry. */
export function useReadingIndex(): [IndexLoad, () => void] {
  const [result, setResult] = useState<{ attempt: number; load: IndexLoad } | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    fetch(READING_ROOM_INDEX, { cache: 'no-cache' })
      .then(r => (r.ok ? (r.json() as Promise<ReadingIndex>) : Promise.reject(new Error(String(r.status)))))
      .then(d => { if (live) setResult({ attempt, load: { state: 'ready', articles: Array.isArray(d.articles) ? d.articles : [] } }); })
      .catch(() => { if (live) setResult({ attempt, load: { state: 'error' } }); });
    return () => { live = false; };
  }, [attempt]);
  const retry = useCallback(() => setAttempt(a => a + 1), []);
  return [result && result.attempt === attempt ? result.load : { state: 'loading' }, retry];
}
