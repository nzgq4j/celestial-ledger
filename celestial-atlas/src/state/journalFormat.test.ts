import { describe, expect, it } from 'vitest';
import { composeJournal, parseJournal } from './journalFormat';

describe('journal headings', () => {
  it('round-trips sections and sub-sections', () => {
    const blocks = [
      { heading: 'What it means', level: 2 as const, text: '' },
      { heading: 'Today — The Star (Upright)', level: 3 as const, text: 'Hope returns.' },
      { heading: 'Reading it together', level: 2 as const, text: '' },
      { heading: 'The story', level: 3 as const, text: 'The Star sets the tone for today.' },
    ];
    const body = composeJournal(blocks);
    expect(body).toBe('## What it means\n\n### Today — The Star (Upright)\nHope returns.\n\n## Reading it together\n\n### The story\nThe Star sets the tone for today.');
    expect(parseJournal(body)).toEqual(blocks);
  });

  it('keeps a paragraph with no heading as text', () => {
    expect(parseJournal(composeJournal([{ text: 'Just a note.' }]))).toEqual([{ text: 'Just a note.' }]);
  });

  it('finds the section titles in an Atlas Report saved before headings', () => {
    const body = 'Your emotional landscape\nYour Moon is in Cancer: you process feelings.\n\nLove\nVenus in Leo means warmth.';
    expect(parseJournal(body)).toEqual([
      { heading: 'Your emotional landscape', level: 2, text: 'Your Moon is in Cancer: you process feelings.' },
      { heading: 'Love', level: 2, text: 'Venus in Leo means warmth.' },
    ]);
  });

  it('turns an old "Label: text" list into sub-headings', () => {
    const body = 'A bright day.\n\nLove: Be open.\nWork & money: Plan ahead.\nWellbeing: Rest.';
    expect(parseJournal(body)).toEqual([
      { text: 'A bright day.' },
      { heading: 'Love', level: 3, text: 'Be open.' },
      { heading: 'Work & money', level: 3, text: 'Plan ahead.' },
      { heading: 'Wellbeing', level: 3, text: 'Rest.' },
    ]);
  });

  it('reads an old one-card tarot line as a sub-heading', () => {
    expect(parseJournal('Today — The Star (Upright): Hope returns.')).toEqual([
      { heading: 'Today — The Star (Upright)', level: 3, text: 'Hope returns.' },
    ]);
  });

  it('leaves ordinary prose with a colon alone', () => {
    expect(parseJournal('Take it as a reflection: what you choose shapes what follows.')).toEqual([
      { text: 'Take it as a reflection: what you choose shapes what follows.' },
    ]);
  });
});
