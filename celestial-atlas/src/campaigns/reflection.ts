// The in-app annual reflection: the questions shown and the journal entry they become. The
// questions are the first prompt of each of the reflection page's eight areas plus the two prompts
// for the member's Personal Year (editorial/campaigns/personal-year-2027/reflection.md).
import { composeJournal, type JournalBlock } from '../state/journalFormat';
import { fill, type Strings } from '../i18n/strings';
import type { PersonalYearNumber } from './personalYear';

export interface ReflectionQuestion { id: string; area: string; question: string }

/** The answer a question accepts, in characters. Ten answers stay well under the journal's 20,000. */
export const ANSWER_MAX = 1500;

export function reflectionQuestions(t: Strings['campaign'], year: number, n: PersonalYearNumber): ReflectionQuestion[] {
  const areas = t.areas.map((area, i) => ({ id: `a${i}`, area, question: fill(t.prompts[i], { year }) }));
  const own = t.numbers[n - 1].map((question, i) => ({ id: `n${n}-${i}`, area: fill(t.forNumber, { n }), question }));
  return [...areas, ...own];
}

/** The journal entry body: each answered question under its area. Unanswered questions are left out; null if none is answered. */
export function reflectionBody(questions: ReflectionQuestion[], answers: Record<string, string>): string | null {
  const blocks: JournalBlock[] = [];
  let area = '';
  for (const q of questions) {
    const answer = (answers[q.id] ?? '').trim().slice(0, ANSWER_MAX);
    if (!answer) continue;
    if (q.area !== area) { blocks.push({ heading: q.area, level: 2, text: '' }); area = q.area; }
    blocks.push({ heading: q.question, level: 3, text: answer });
  }
  return blocks.length ? composeJournal(blocks) : null;
}
