import { describe, expect, it } from 'vitest';
import { layoutSummary } from './horoscopeCard';

const measure = (font: string, s: string) => s.length * (Number(/(\d+)px/.exec(font)![1]) * 0.5);

describe('horoscope card summary', () => {
  const blocks = [
    { kind: 'text' as const, text: 'Confidence carries you; just watch the urge to rush. Leo works best with warm, expressive, generous energy — use it.' },
    { kind: 'gold' as const, text: 'Best day this week: Wednesday.' },
    { kind: 'label' as const, text: 'Love' },
    { kind: 'text' as const, text: 'Tension at home eases if you lead with curiosity instead of being right.' },
  ];

  it('keeps every word: nothing is cut off with an ellipsis', () => {
    const { lines } = layoutSummary(blocks, 30, 400, measure);
    const words = lines.map(l => l.text).join(' ').split(/\s+/);
    expect(words.join(' ')).not.toContain('…');
    for (const w of blocks.flatMap(b => b.text.split(/\s+/))) expect(words.join(' ').toLowerCase()).toContain(w.toLowerCase());
  });

  it('needs less height at a smaller size, so the card can step down until it fits', () => {
    expect(layoutSummary(blocks, 22, 400, measure).height).toBeLessThan(layoutSummary(blocks, 30, 400, measure).height);
  });
});
