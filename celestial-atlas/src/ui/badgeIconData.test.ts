import { describe, expect, it } from 'vitest';
import * as ionicons from 'ionicons/icons';
import { ICON_DATA } from './badgeIconData';

// Regenerate badgeIconData.ts if this fails after an ionicons update.
describe('badge icon data', () => {
  it('matches the ionicons package exactly', () => {
    for (const [name, data] of Object.entries(ICON_DATA)) expect(data, name).toBe((ionicons as Record<string, string>)[name]);
  });
});
