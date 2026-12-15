import { describe, expect, it } from 'vitest';
import { sparkles, gift } from 'ionicons/icons';
import { shieldSvg, tintIcon, wrapLines } from './shareCard';

const width = (s: string) => s.length * 10;

describe('badge share card', () => {
  it('wraps text into lines that fit, ending long text with an ellipsis', () => {
    expect(wrapLines('Open the app on seven different days', 150, width)).toEqual(['Open the app on', 'seven different', 'days']);
    const long = wrapLines('one two three four five six seven eight nine ten eleven twelve', 100, width, 2);
    expect(long).toHaveLength(2);
    expect(long[1].endsWith('…')).toBe(true);
    expect(long.every(l => width(l) <= 100)).toBe(true);
  });

  it('colours icons for drawing outside the page', () => {
    const svg = decodeURIComponent(tintIcon(sparkles, '#fffaf0').split(',')[1]);
    expect(svg).toContain("fill='#fffaf0'");
    expect(svg).not.toContain('ionicon');
    const giftSvg = decodeURIComponent(tintIcon(gift, '#fffaf0').split(',')[1]);
    expect(giftSvg).toContain("fill='none' stroke-width='32'");
  });

  it('draws the shield in the earned colours', () => {
    const svg = decodeURIComponent(shieldSvg('teal').split(',')[1]);
    expect(svg).toContain('#6fcfc2');
    expect(svg).toContain("viewBox='0 0 64 72'");
  });
});
