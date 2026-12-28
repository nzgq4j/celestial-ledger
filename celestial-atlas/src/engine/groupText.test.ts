import { describe, expect, it } from 'vitest';
import { EN, SIGNS, type Element, type Modality } from './atlas';
import { DE } from '../i18n/content/de';
import { ES } from '../i18n/content/es';
import { FR } from '../i18n/content/fr';

const ELEMENTS: Element[] = ['Fire', 'Earth', 'Air', 'Water'];
const MODALITIES: Modality[] = ['Cardinal', 'Fixed', 'Mutable'];

describe('element and modality descriptions', () => {
  it('have a line for each of their signs, and no text used twice', () => {
    for (const pack of [EN, ES, FR, DE]) {
      const groups = [
        ...ELEMENTS.map(e => ({ text: pack.elementText[e], count: SIGNS.filter(s => s.element === e).length })),
        ...MODALITIES.map(m => ({ text: pack.modalityText[m], count: SIGNS.filter(s => s.modality === m).length })),
      ];
      const all = groups.flatMap(({ text: { signs, ...rest }, count }) => {
        expect(signs).toHaveLength(count);
        return [...signs, ...Object.values(rest)];
      });
      expect(new Set(all).size).toBe(all.length);
    }
  });
});
