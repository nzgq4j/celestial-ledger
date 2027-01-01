import { describe, expect, it } from 'vitest';
import { BADGE_ICONS } from './badgeArt';
import { tintIcon } from './shareCard';
import { BOX_H, BOX_W, backRelief, edgeDistance, frontRelief, frontShows, insideDistance, normals, restingAngle, shieldOutline } from './badgeRelief';

const PX = 4, W = BOX_W * PX, H = BOX_H * PX;
const at = (x: number, y: number) => Math.floor(y * PX) * W + Math.floor(x * PX);

describe('badge relief', () => {
  it('keeps the shield outline inside its box and symmetrical', () => {
    const o = shieldOutline();
    for (const [x, y] of o) { expect(x).toBeGreaterThan(5); expect(x).toBeLessThan(59); expect(y).toBeGreaterThan(2.9); expect(y).toBeLessThan(69.1); }
    expect(Math.min(...o.map(p => p[0])) + Math.max(...o.map(p => p[0]))).toBeCloseTo(64, 1);
  });
  it('measures the distance in from an edge', () => {
    const d = insideDistance(new Uint8Array([0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0]), 5, 5);
    expect(d[12]).toBeCloseTo(2); expect(d[6]).toBeCloseTo(1); expect(d[0]).toBe(0);
    const edge = edgeDistance(W, H);
    expect(edge[at(1, 1)]).toBe(0);
    expect(edge[at(10, 25)] / PX).toBeCloseTo(4, 0);
  });
  it('raises the rim and the icon in metal above the enamel', () => {
    const icon = new Uint8Array(W * H);
    for (let y = 24; y < 31; y += 1 / PX) for (let x = 28; x < 36; x += 1 / PX) icon[at(x, y)] = 1;
    const r = frontRelief(edgeDistance(W, H), icon, W, H);
    const field = at(18, 30), mark = at(32, 27.5), rim = at(8.2, 25), band = at(32, 56);
    expect(r.height[rim]).toBeGreaterThan(1.5);
    expect(r.height[mark]).toBeGreaterThan(r.height[at(32, 38)]);
    expect([r.material[rim * 4], r.material[mark * 4], r.material[field * 4]]).toEqual([255, 255, 0]);
    expect([r.material[field * 4 + 1], r.material[band * 4 + 1]]).toEqual([0, 255]);
    const n = normals(r);
    expect(n[at(0.5, 0.5) * 4 + 2]).toBe(255); // flat ground faces the viewer
  });
  it('raises the lettering on the back', () => {
    const ink = new Uint8Array(W * H); ink.fill(255, at(28, 30), at(36, 30));
    const r = backRelief(edgeDistance(W, H), ink, W, H);
    expect(r.material[at(32, 30) * 4]).toBe(255);
    expect(r.material[at(32, 40) * 4]).toBe(0);
  });
  it('comes to rest on a face', () => {
    expect(restingAngle(0.4, 0)).toBe(0);
    expect(restingAngle(0.4, 6)).toBeCloseTo(Math.PI);
    expect(restingAngle(-0.4, -6)).toBeCloseTo(-Math.PI);
    expect(frontShows(0)).toBe(true); expect(frontShows(Math.PI)).toBe(false); expect(frontShows(-2 * Math.PI)).toBe(true);
  });
  it('tints every badge icon into a valid picture, with no attribute given twice', () => {
    for (const icon of Object.values(BADGE_ICONS)) {
      const svg = decodeURIComponent(tintIcon(icon, '#fff').split(',').slice(1).join(','));
      for (const tag of svg.match(/<[a-z][^<>]*>/g) ?? []) {
        const names = [...tag.matchAll(/\s([\w:-]+)=/g)].map(m => m[1]);
        expect(new Set(names).size, tag).toBe(names.length);
      }
    }
  });
});
