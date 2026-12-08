#!/usr/bin/env node
// Runs before `npm run android:sync`. The Android app always registers for push,
// which needs Firebase's google-services.json for this app on the build machine.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PACKAGE = 'com.celestialatlas.app';
const PROJECT = 'com-celestialatlas-app';
const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'android', 'app', 'google-services.json');

const fail = msg => {
  console.error(`\nAndroid build stopped: ${msg}\n`);
  console.error(`Download google-services.json from the Firebase console (project ${PROJECT},`);
  console.error(`Project settings > Your apps > ${PACKAGE}) and save it as:\n  ${file}\n`);
  process.exit(1);
};

if (!existsSync(file)) fail('google-services.json is missing.');
let config;
try { config = JSON.parse(readFileSync(file, 'utf8')); } catch { fail('google-services.json is not valid JSON.'); }
const project = config?.project_info?.project_id;
const packages = (config?.client ?? []).map(c => c?.client_info?.android_client_info?.package_name);
if (project !== PROJECT || !packages.includes(PACKAGE)) {
  fail(`google-services.json belongs to project "${project ?? 'unknown'}" (${packages.filter(Boolean).join(', ') || 'no apps'}), not ${PROJECT} / ${PACKAGE}.`);
}
console.log(`google-services.json OK (${PROJECT}, ${PACKAGE}).`);
