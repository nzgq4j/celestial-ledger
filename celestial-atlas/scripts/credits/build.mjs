// Builds the data behind the in-app Credits page. Run from celestial-atlas/:
//   node scripts/credits/build.mjs
//
// Writes:
//   src/data/credits.json                  attributions and licence texts (loaded with the page)
//   public/licenses/android-notices.json   notices Google ships inside its Android
//                                          libraries (large; fetched only when opened)
//
// Inputs:
//   - node_modules: version, licence and copyright line of every package in the
//     app bundle (WEB below, found from a production build's source maps) and the
//     bundled fonts.
//   - scripts/credits/android-deps.txt: the release runtime classpath. Refresh it
//     after changing Android dependencies (needs android/app/google-services.json):
//       cd android && ./gradlew -q :app:dependencies --configuration releaseRuntimeClasspath
//     then keep the group:artifact:version lines (resolved versions, no "-bom").
//   - ~/.gradle caches: each Android library's POM licence and Google's
//     third_party_licenses files inside its AAR.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../..');
const nm = (...p) => path.join(root, 'node_modules', ...p);
const read = f => fs.readFileSync(f, 'utf8');

// Packages in the production web bundle (Vite source maps, with Supabase enabled).
const WEB = [
  'react', 'react-dom', 'scheduler',
  '@ionic/react', '@ionic/core', 'ionicons', '@stencil/core', '@stencil/react-output-target', '@lit/react',
  '@capacitor/core', '@capacitor/app', '@capacitor/browser', '@capacitor/haptics', '@capacitor/local-notifications',
  '@capacitor/preferences', '@capacitor/push-notifications', '@capacitor/splash-screen', '@capacitor/status-bar',
  '@capacitor/android',
  '@supabase/supabase-js', '@supabase/auth-js', '@supabase/functions-js', '@supabase/postgrest-js',
  '@supabase/realtime-js', '@supabase/storage-js', '@supabase/phoenix', 'iceberg-js',
  'luxon', 'tslib',
];
const FONTS = [
  ['Cormorant Garamond', '@fontsource/cormorant-garamond'],
  ['Work Sans', '@fontsource/work-sans'],
  ['Noto Sans Symbols', '@fontsource/noto-sans-symbols'],
  ['Noto Sans Symbols 2', '@fontsource/noto-sans-symbols-2'],
];
// Packages whose npm release has no licence file: the notice from their source repository.
const COPYRIGHT_FALLBACK = {
  'astronomy-engine': 'Copyright (c) 2019-2025 Don Cross',
  '@ionic/react': 'Copyright 2015-present Drifty Co.',
};
const SPDX = { MIT: 'mit', 'BSD-3-Clause': 'bsd3', '0BSD': '0bsd', 'Apache-2.0': 'apache2', 'OFL-1.1': 'ofl' };

function licenceFile(dir) {
  const f = fs.readdirSync(dir).find(n => /^licen[cs]e/i.test(n));
  return f ? path.join(dir, f) : null;
}
function copyrightLine(name, dir) {
  const f = licenceFile(dir);
  const line = f && read(f).split('\n').find(l => /copyright\s*(\(c\)|©|\d)/i.test(l));
  // Font licences repeat the line for each file: keep the first statement.
  const clean = line?.trim().replace(/\s+\S+\.ttf:.*$/, '');
  const out = clean || COPYRIGHT_FALLBACK[name];
  if (!out) throw new Error(`No copyright line for ${name}.`);
  return out;
}
function pkg(name) {
  const dir = nm(name);
  const j = JSON.parse(read(path.join(dir, 'package.json')));
  const licence = SPDX[j.license];
  if (!licence) throw new Error(`${name}: unexpected licence ${j.license}.`);
  return { name, version: j.version, licence, copyright: copyrightLine(name, dir) };
}

// Licence texts, taken from installed copies and stripped of their copyright line.
function body(file, from, to) {
  const lines = read(file).replace(/\r/g, '').split('\n');
  const start = from ? lines.findIndex(l => from.test(l)) : 0;
  const end = to ? lines.findIndex(l => to.test(l)) : lines.length - 1;
  if (start < 0 || end < 0) throw new Error(`Licence text markers not found in ${file}.`);
  return lines.slice(start, end + 1).join('\n').trim();
}
const LICENCES = {
  mit: { name: 'MIT License', text: body(nm('luxon', 'LICENSE.md'), /^Permission is hereby granted/) },
  bsd3: { name: 'BSD 3-Clause License', text: body(nm('@lit/react', 'LICENSE'), /^Redistribution and use/) },
  '0bsd': { name: 'BSD Zero Clause License', text: body(nm('tslib', 'LICENSE.txt'), /^Permission to use/) },
  ofl: { name: 'SIL Open Font License 1.1', text: body(nm('@fontsource', 'work-sans', 'LICENSE'), /^SIL OPEN FONT LICENSE/) },
  apache2: { name: 'Apache License 2.0', text: body(nm('aria-query', 'LICENSE'), /^Apache License/, /END OF TERMS AND CONDITIONS/) },
};

// Android: release runtime classpath, licence from each POM.
const cache = path.join(os.homedir(), '.gradle/caches/modules-2/files-2.1');
if (!fs.existsSync(cache)) throw new Error(`Gradle cache not found at ${cache}; build the Android app once first.`);
const deps = read(path.join(import.meta.dirname, 'android-deps.txt')).trim().split('\n').map(l => {
  const [group, artifact, version] = l.trim().split(':');
  return { group, artifact, version };
});
function artifactFile({ group, artifact, version }, ext) {
  const dir = path.join(cache, group, artifact, version);
  if (!fs.existsSync(dir)) throw new Error(`${group}:${artifact}:${version} is not in the Gradle cache.`);
  for (const h of fs.readdirSync(dir)) {
    const f = path.join(dir, h, `${artifact}-${version}.${ext}`);
    if (fs.existsSync(f)) return f;
  }
  return null;
}
function pomLicence(dep) {
  const pom = read(artifactFile(dep, 'pom'));
  const name = pom.replace(/\s+/g, ' ').match(/<licenses>.*?<name>([^<]+)<\/name>/)?.[1];
  if (name) return name;
  const parent = pom.replace(/\s+/g, ' ').match(/<parent>.*?<groupId>([^<]+)<\/groupId>.*?<artifactId>([^<]+)<\/artifactId>.*?<version>([^<]+)<\/version>/);
  if (parent) return pomLicence({ group: parent[1], artifact: parent[2], version: parent[3] });
  throw new Error(`No licence in the POM of ${dep.group}:${dep.artifact}.`);
}
function licenceId(name) {
  if (/apache/i.test(name)) return 'apache2';
  if (/BSD-3-Clause/i.test(name)) return 'bsd3';
  if (/Android Software Development Kit License/i.test(name)) return 'androidSdk';
  throw new Error(`Unknown Android licence: ${name}`);
}
// Display groups, in order. Each dependency must match exactly one. `by` names the
// publisher only where the POM or the project's group establishes it.
const ANDROID_GROUPS = [
  { name: 'AndroidX', by: 'The Android Open Source Project', match: d => d.group.startsWith('androidx.') && !/protobuf/.test(d.artifact) },
  { name: 'Protocol Buffers (in AndroidX DataStore)', by: 'Google Inc.', match: d => d.group.startsWith('androidx.') && /protobuf/.test(d.artifact) },
  { name: 'Apache Cordova', by: 'The Apache Software Foundation', match: d => d.group === 'org.apache.cordova' },
  { name: 'Firebase', by: 'Google LLC', match: d => d.group === 'com.google.firebase' },
  { name: 'Google Android Data Transport', by: 'Google LLC', match: d => d.group === 'com.google.android.datatransport' },
  { name: 'Google Play services', by: 'Google LLC', match: d => d.group === 'com.google.android.gms' },
  { name: 'Google Play Billing Library', by: 'Google LLC', match: d => d.group === 'com.android.billingclient' },
  { name: 'Sign in with Google', by: 'Google LLC', match: d => d.group === 'com.google.android.libraries.identity.googleid' },
  { name: 'Kotlin', by: 'JetBrains', match: d => d.group === 'org.jetbrains.kotlin' },
  { name: 'Kotlin coroutines', by: 'JetBrains', match: d => d.group === 'org.jetbrains.kotlinx' },
  { name: 'JetBrains annotations', by: 'JetBrains', match: d => d.group === 'org.jetbrains' },
  { name: 'Okio', by: 'Square, Inc.', match: d => d.group === 'com.squareup.okio' },
  { name: 'Guava ListenableFuture', by: 'Google', match: d => d.group === 'com.google.guava' },
  { name: 'Error Prone annotations', by: 'Google', match: d => d.group === 'com.google.errorprone' },
  { name: 'javax.inject', match: d => d.group === 'javax.inject' },
  { name: 'JSpecify', match: d => d.group === 'org.jspecify' },
];
const android = ANDROID_GROUPS.map(g => ({ name: g.name, by: g.by, libraries: [], licences: new Set() }));
for (const d of deps) {
  const hits = ANDROID_GROUPS.flatMap((g, i) => (g.match(d) ? [i] : []));
  if (hits.length !== 1) throw new Error(`${d.group}:${d.artifact} matches ${hits.length} display groups.`);
  const g = android[hits[0]];
  const licence = licenceId(pomLicence(d));
  g.libraries.push({ id: `${d.artifact} ${d.version}`, licence });
  g.licences.add(licence);
}
for (const g of android) {
  if (!g.libraries.length) throw new Error(`No Android libraries in ${g.name}; remove the group.`);
  g.licences = [...g.licences].sort();
  g.libraries.sort((a, b) => a.id.localeCompare(b.id));
}

// Notices Google ships inside its AARs (third_party_licenses.json gives byte ranges into the .txt).
const components = new Map();
const texts = [];
for (const d of deps) {
  const aar = artifactFile(d, 'aar');
  if (!aar) continue;
  const { execFileSync } = await import('node:child_process');
  let index;
  try {
    index = JSON.parse(execFileSync('unzip', ['-p', aar, 'third_party_licenses.json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
  } catch {
    continue;
  }
  const txt = execFileSync('unzip', ['-p', aar, 'third_party_licenses.txt'], { maxBuffer: 64 << 20 });
  for (const [name, { start, length }] of Object.entries(index)) {
    const text = txt.subarray(start, start + length).toString('utf8').trim();
    let t = texts.indexOf(text);
    if (t < 0) t = texts.push(text) - 1;
    const set = components.get(name) ?? new Set();
    set.add(t);
    components.set(name, set);
  }
}
const notices = {
  components: [...components].sort(([a], [b]) => a.localeCompare(b, 'en', { sensitivity: 'base' }))
    .map(([name, set]) => ({ name, texts: [...set] })),
  texts,
};

const credits = {
  data: { name: 'GeoNames', url: 'https://www.geonames.org', licence: 'ccby4', licenceUrl: 'https://creativecommons.org/licenses/by/4.0/' },
  astronomy: pkg('astronomy-engine'),
  fonts: FONTS.map(([name, p]) => ({ ...pkg(p), name })),
  web: WEB.map(pkg),
  android,
  androidSdkTermsUrl: 'https://developer.android.com/studio/terms',
  googleComponents: notices.components.length,
  licences: LICENCES,
};
fs.writeFileSync(path.join(root, 'src/data/credits.json'), JSON.stringify(credits, null, 1) + '\n');
fs.mkdirSync(path.join(root, 'public/licenses'), { recursive: true });
fs.writeFileSync(path.join(root, 'public/licenses/android-notices.json'), JSON.stringify(notices));
console.log(`Credits: ${credits.web.length} web packages, ${deps.length} Android libraries in ${android.length} groups, ${notices.components.length} Google components (${texts.length} texts).`);
