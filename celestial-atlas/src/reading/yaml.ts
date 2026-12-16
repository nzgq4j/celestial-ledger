// A small, strict reader for the YAML the Reading Room's metadata.yaml files use (the manifest
// format in editorial/roadmap.md, section 10): nested maps by two-space indentation, lists of
// scalars, quoted and plain strings, null, true and false, and the empty flow forms [] and {}.
// Anything else (anchors, block scalars, lists of maps, flow lists with items) is refused with
// its line number, so a manifest cannot be read differently from how it looks.

export type YamlValue = string | boolean | null | YamlValue[] | { [key: string]: YamlValue };

export class YamlError extends Error {}

interface Line {
  n: number;
  indent: number;
  text: string;
}

function scalar(raw: string, n: number): YamlValue {
  const s = raw.trim();
  if (s.startsWith('"')) {
    const m = /^"((?:[^"\\]|\\.)*)"\s*(#.*)?$/.exec(s);
    if (!m) throw new YamlError(`line ${n}: unclosed double-quoted string`);
    return m[1].replace(/\\(["\\nt])/g, (_, c: string) => (c === 'n' ? '\n' : c === 't' ? '\t' : c));
  }
  if (s.startsWith("'")) {
    const m = /^'((?:[^']|'')*)'\s*(#.*)?$/.exec(s);
    if (!m) throw new YamlError(`line ${n}: unclosed single-quoted string`);
    return m[1].replace(/''/g, "'");
  }
  const plain = s.replace(/\s+#.*$/, '');
  if (plain === '' || plain === 'null' || plain === '~') return null;
  if (plain === 'true') return true;
  if (plain === 'false') return false;
  if (plain === '[]') return [];
  if (plain === '{}') return {};
  if (/^[[{&*!|>%@`]/.test(plain)) throw new YamlError(`line ${n}: unsupported YAML "${plain}"; use a quoted string`);
  if (/:\s/.test(plain)) throw new YamlError(`line ${n}: a plain value cannot contain ": "; quote it`);
  return plain;
}

function block(lines: Line[], at: number, indent: number): [YamlValue, number] {
  if (lines[at].text.startsWith('- ') || lines[at].text === '-') {
    const list: YamlValue[] = [];
    let i = at;
    while (i < lines.length && lines[i].indent === indent && (lines[i].text.startsWith('- ') || lines[i].text === '-')) {
      const item = lines[i].text.slice(1).trim();
      if (/^[^"'][^:]*:(\s|$)/.test(item)) throw new YamlError(`line ${lines[i].n}: lists of maps are not supported`);
      list.push(scalar(item, lines[i].n));
      i++;
    }
    if (i < lines.length && lines[i].indent > indent) throw new YamlError(`line ${lines[i].n}: unexpected indentation`);
    return [list, i];
  }
  const map: { [key: string]: YamlValue } = {};
  let i = at;
  while (i < lines.length && lines[i].indent === indent) {
    const { n, text } = lines[i];
    const m = /^([A-Za-z_][\w-]*):(?:\s+(.*))?$/.exec(text);
    if (!m) throw new YamlError(`line ${n}: expected "key: value"`);
    const [, key, rest] = m;
    if (key in map) throw new YamlError(`line ${n}: "${key}" appears twice`);
    i++;
    if (rest !== undefined && rest.replace(/^#.*$/, '').trim() !== '') {
      map[key] = scalar(rest, n);
    } else if (i < lines.length && lines[i].indent > indent) {
      [map[key], i] = block(lines, i, lines[i].indent);
    } else if (i < lines.length && lines[i].indent === indent && lines[i].text.startsWith('-')) {
      // A list may sit at its key's own indentation.
      [map[key], i] = block(lines, i, indent);
    } else {
      map[key] = null;
    }
  }
  if (i < lines.length && lines[i].indent > indent) throw new YamlError(`line ${lines[i].n}: unexpected indentation`);
  return [map, i];
}

/** Reads a YAML document made of maps and scalar lists. Throws YamlError on anything else. */
export function parseYaml(source: string): { [key: string]: YamlValue } {
  const lines: Line[] = [];
  source.split(/\r?\n/).forEach((raw, k) => {
    if (/^\s*(#.*)?$/.test(raw) || raw === '---') return;
    if (/^\s*\t/.test(raw)) throw new YamlError(`line ${k + 1}: tabs cannot indent YAML`);
    const indent = raw.length - raw.trimStart().length;
    lines.push({ n: k + 1, indent, text: raw.trim() });
  });
  if (!lines.length) return {};
  if (lines[0].indent !== 0) throw new YamlError(`line ${lines[0].n}: the document must start at the left margin`);
  const [value, end] = block(lines, 0, 0);
  if (end < lines.length) throw new YamlError(`line ${lines[end].n}: unexpected indentation`);
  if (Array.isArray(value) || value === null || typeof value !== 'object') throw new YamlError('the document must be a map');
  return value;
}
