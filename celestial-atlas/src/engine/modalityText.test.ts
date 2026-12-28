import { describe, expect, it } from 'vitest';
import { EN, SIGNS, type Modality } from './atlas';
import { DE } from '../i18n/content/de';
import { ES } from '../i18n/content/es';
import { FR } from '../i18n/content/fr';

const MODALITIES: Modality[] = ['Cardinal', 'Fixed', 'Mutable'];

describe('modality descriptions', () => {
  it('has a line for each sign of a modality, and no text used twice', () => {
    for (const pack of [EN, ES, FR, DE]) {
      const all = MODALITIES.flatMap(m => {
        const { signs, ...rest } = pack.modalityText[m];
        expect(signs).toHaveLength(SIGNS.filter(s => s.modality === m).length);
        return [...signs, ...Object.values(rest)];
      });
      expect(new Set(all).size).toBe(all.length);
    }
  });
});
