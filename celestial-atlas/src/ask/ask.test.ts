import { describe, expect, it } from 'vitest';
import { AVAILABLE_LOCALES, stringsFor } from '../i18n';
import { answerBag } from './bag';
import { FACE, TRACKING, setLettering } from './lettering';
import { CORNERS, FACES, REVEAL, SIZE, pose, question } from './motion';
import { shakeDetector } from './shake';

describe('the bag of answers', () => {
  it('gives every answer once before any comes back, and never one twice running', () => {
    const draw = answerBag(20);
    let before = -1;
    for (let round = 0; round < 200; round++) {
      const seen = new Set<number>();
      for (let i = 0; i < 20; i++) { const a = draw(); expect(a).not.toBe(before); before = a; seen.add(a); }
      expect(seen.size).toBe(20);
    }
  });
});

describe('the answers', () => {
  it('are twenty different ones in every language, with no flat yes or no', () => {
    for (const l of AVAILABLE_LOCALES) {
      const a = stringsFor(l).ask.answers;
      expect(new Set(a).size, l).toBe(20);
      for (const x of a) expect(x, x).not.toMatch(/^(yes|no|sí|si|oui|non|ja|nein)\b|\b(never|nunca|jamais|niemals)\b|\b8\b/i);
    }
  });
  it('fit inside the triangle at a readable size', () => {
    const measure = (s: string) => s.length * 0.68; // wider than the face's average capital
    for (const l of AVAILABLE_LOCALES) for (const a of stringsFor(l).ask.answers) {
      const set = setLettering(a.toLocaleUpperCase(l), measure);
      expect(set.size, a).toBeGreaterThan(75);
      expect(set.lines.map(x => x.text).join(' ')).toBe(a.toLocaleUpperCase(l));
      for (const { text, y } of set.lines) {
        const half = (measure(text) + TRACKING * text.length) * set.size / 2, top = y - set.size * 0.63;
        expect(half, text).toBeLessThanOrEqual(top / Math.sqrt(3));
        expect(y).toBeLessThan(FACE * 0.75);
      }
    }
  });
});

describe('the die', () => {
  it('has twenty faces and looks out of the window with one of them, point up', () => {
    expect(FACES).toHaveLength(10);
    expect(CORNERS).toHaveLength(12);
    expect(FACES[0][2]).toBeCloseTo(1);
    const front = CORNERS.slice().sort((a, b) => b[2] - a[2]).slice(0, 3);
    expect(front.filter(c => c[1] > 0)).toHaveLength(1);
  });
  it('never passes through the glass and ends square to the window', () => {
    for (let n = 0; n < 40; n++) {
      const q = question(0, 0);
      for (let t = 0; t < 8; t += 0.05) {
        const p = pose(q, t, t, n % 2 === 0, false);
        const nearest = Math.max(...CORNERS.map(c => p.turn[2][0] * c[0] + p.turn[2][1] * c[1] + p.turn[2][2] * c[2])) * SIZE + p.pos[2];
        expect(nearest).toBeLessThanOrEqual(0);
      }
      expect(pose(q, REVEAL + 3, 0, false, false).turn[2][2]).toBeGreaterThan(0.99);
      expect(pose(q, REVEAL, 5, false, true)).toMatchObject({ stir: 0, flow: 0, twist: 0 });
    }
  });
});

describe('the shake', () => {
  const run = (pull: (i: number) => number, count: number, step = 50) => {
    const shaken = shakeDetector();
    let n = 0;
    for (let i = 0; i < count; i++) if (shaken({ x: pull(i), y: 0, z: 9.8, at: i * step })) n++;
    return n;
  };
  it('is a few quick, strong turns', () => { expect(run(i => (i % 4 < 2 ? 14 : -14), 12)).toBe(1); });
  it('is not walking, one knock, or a phone lying still', () => {
    expect(run(i => Math.sin(i / 2) * 4, 200)).toBe(0);
    expect(run(i => (i === 5 ? 30 : 0), 60)).toBe(0);
    expect(run(() => 0, 60)).toBe(0);
  });
});
