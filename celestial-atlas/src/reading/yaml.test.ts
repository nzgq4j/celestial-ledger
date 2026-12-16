import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseYaml, YamlError } from './yaml';

describe('Reading Room metadata YAML', () => {
  it("reads the roadmap's own example manifest for CA-001", () => {
    const roadmap = fs.readFileSync(path.resolve(__dirname, '../../../editorial/roadmap.md'), 'utf8');
    const example = /### Example metadata manifest for CA-001[\s\S]*?```yaml\n([\s\S]*?)```/.exec(roadmap)?.[1];
    expect(example).toBeTruthy();
    const m = parseYaml(example!);
    expect(m.id).toBe('CA-001');
    expect(m.pillar).toBe('Methodology and interpretive literacy');
    expect(m.author).toEqual({ name: null, url: null });
    expect((m.seo as Record<string, unknown>).supporting_search_phrases).toEqual([
      'how natal charts are interpreted',
      'personalized astrology reading',
      'astrology and numerology interpretation',
    ]);
    expect(m.topics).toEqual(['Astrology', 'Numerology', 'Birth Charts', 'Self Reflection', 'Celestial Atlas']);
    expect((m.image as Record<string, unknown>).structured_data_images).toEqual([]);
    expect((m.engagement as Record<string, unknown>).related_article_ids).toEqual(['CA-006', 'CA-002', 'CA-005']);
  });

  it('reads quoting, comments and empty values', () => {
    expect(parseYaml(`a: "say \\"hi\\"" # note\nb: 'it''s'\nc:\nd: ~\ne: true\nf: plain text # comment\n`)).toEqual({
      a: 'say "hi"', b: "it's", c: null, d: null, e: true, f: 'plain text',
    });
  });

  it('refuses what it does not read, with the line', () => {
    expect(() => parseYaml('a: &x 1')).toThrow(YamlError);
    expect(() => parseYaml('a: |\n  text')).toThrow(/line 1/);
    expect(() => parseYaml('a: [x, y]')).toThrow(/line 1/);
    expect(() => parseYaml('a:\n  - b: 1')).toThrow(/lists of maps/);
    expect(() => parseYaml('a: 1\na: 2')).toThrow(/twice/);
    expect(() => parseYaml('a: x: y')).toThrow(/quote it/);
    expect(() => parseYaml('a: 1\n   b: 2')).toThrow(/indentation/);
  });
});
