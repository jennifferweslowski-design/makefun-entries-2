// Hearth & Ledger — entry program (Node 22, standard library only).
//
// Copies app/ and screenshots/ from this repository into the output
// directory (MAKEFUN_OUTPUT_DIR, default /output) and writes
// /output/dossier.json with buildDossier from vendor/makefun-frontend.ts.

import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

const appSource = join(repoRoot, 'app');
const shotsSource = join(repoRoot, 'screenshots');

if (!existsSync(appSource)) {
  throw new Error('app/ is missing from the repository at ' + appSource);
}
if (!existsSync(shotsSource)) {
  throw new Error('screenshots/ is missing from the repository at ' + shotsSource);
}

// Start from a clean output directory so a second run writes the same bytes.
rmSync(outputDir, { recursive: true, force: true });
mkdirSync(outputDir, { recursive: true });

cpSync(appSource, join(outputDir, 'app'), { recursive: true });
cpSync(shotsSource, join(outputDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16 * 1024 * 1024,
  app_path_max_bytes: 1000
});

// The gate refuses a dossier over 1.5 MiB, so fail loudly here instead of
// handing in an entry that cannot pass.
if (dossier.length > 1536 * 1024) {
  throw new Error('dossier.json is ' + dossier.length + ' bytes, over the 1.5 MiB gate cap');
}
if (!existsSync(join(outputDir, 'app', 'index.html'))) {
  throw new Error('app/index.html did not reach the output directory');
}

const dossierPath = join(outputDir, 'dossier.json');
writeFileSync(dossierPath, dossier);

// Sanity check: the dossier must be valid JSON carrying the v1 schema.
const parsed = JSON.parse(readFileSync(dossierPath, 'utf8'));
if (parsed.schema !== 'makefun/dossier/v1') {
  throw new Error('dossier.json has an unexpected schema: ' + String(parsed.schema));
}
console.log('wrote ' + dossierPath + ' (' + dossier.length + ' bytes)');
