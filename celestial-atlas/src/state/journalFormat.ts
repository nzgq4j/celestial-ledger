// Journal entry bodies are plain text (they sync to the account as text).
// Headings are marked the way Markdown marks them: "## " for a section and
// "### " for a sub-section, each on its own line above its paragraph.

export interface JournalBlock {
  /** Section heading (2) or sub-section heading (3). */
  heading?: string;
  level?: 2 | 3;
  text: string;
}

const clean = (s: string) => s.replace(/\r/g, '').replace(/\n{2,}/g, '\n').trim();

/** Builds an entry body from headed blocks. */
export function composeJournal(blocks: JournalBlock[]): string {
  return blocks
    .filter(b => b.heading || b.text.trim())
    .map(b => {
      const head = b.heading ? `${b.level === 3 ? '###' : '##'} ${b.heading.replace(/\s+/g, ' ').trim()}` : '';
      const text = clean(b.text);
      return head && text ? `${head}\n${text}` : head || text;
    })
    .join('\n\n');
}

// Entries saved before headings were stored: a short first line with no closing
// punctuation above more text was a section title (the Atlas Report).
const LEGACY_TITLE = /^[^.!?:;]{1,60}$/;
// …and lists of "Label: text" or "Position — Card (Upright): text" lines.
const LEGACY_LABEL = /^(.{1,80}?): (.+)$/;

function legacyBlocks(chunk: string): JournalBlock[] {
  const lines = chunk.split('\n');
  if (lines.length > 1 && LEGACY_TITLE.test(lines[0].trim())) {
    return [{ heading: lines[0].trim(), level: 2, text: lines.slice(1).join('\n').trim() }];
  }
  const labelled = lines.map(l => LEGACY_LABEL.exec(l.trim()));
  const isList = labelled.every(m => m && !m[1].includes('. ')) && (lines.length > 1 || lines[0].includes(' — '));
  if (isList) return labelled.map(m => ({ heading: m![1].trim(), level: 3 as const, text: m![2].trim() }));
  return [{ text: chunk.trim() }];
}

/** Splits an entry body into headed blocks, for display. */
export function parseJournal(body: string): JournalBlock[] {
  const chunks = body.replace(/\r/g, '').split(/\n{2,}/).map(c => c.trim()).filter(Boolean);
  const out: JournalBlock[] = [];
  for (const chunk of chunks) {
    const m = /^(#{2,3}) (.+)$/m.exec(chunk.split('\n')[0]);
    if (m) {
      out.push({ heading: m[2].trim(), level: m[1].length === 3 ? 3 : 2, text: chunk.split('\n').slice(1).join('\n').trim() });
    } else if (chunk.includes('\n## ') || chunk.includes('\n### ')) {
      out.push({ text: chunk });
    } else {
      out.push(...legacyBlocks(chunk));
    }
  }
  return out;
}
