import fs from 'node:fs';
import path from 'node:path';
import { checkSvg } from '../deck-kit/core.ts';
const which = process.argv[2];
const mod = which === 'majors' ? (await import('./majors.ts')).majors() : (await import('./minors.ts')).minors();
const out = process.argv[3];
fs.mkdirSync(out, { recursive: true });
for (const [id, svg] of Object.entries(mod)) { checkSvg(id, svg); fs.writeFileSync(path.join(out, id + '.svg'), svg); }
console.log(Object.keys(mod).length, Math.max(...Object.values(mod).map((s) => s.length)));
