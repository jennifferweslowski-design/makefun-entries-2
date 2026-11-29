// America by the Numbers — entry program (Node 22, standard library only).
//
// It hands the static site in: copy app/ and screenshots/ from beside this
// file into the output directory (MAKEFUN_OUTPUT_DIR, or /output in the
// grader) and write /output/dossier.json with the vendored make.fun
// library. vendor/makefun-frontend.ts is the kit's copy, unchanged.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-frontend.ts';
import type { DossierCaps } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function totalBytes(dir: string): number {
  let sum = 0;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const st = statSync(path);
    sum += st.isDirectory() ? totalBytes(path) : st.size;
  }
  return sum;
}

function main(): void {
  mkdirSync(outDir, { recursive: true });

  const appSrc = join(repoRoot, 'app');
  if (!existsSync(join(appSrc, 'index.html'))) {
    console.error('refused: app/index.html is missing');
    process.exitCode = 1;
    return;
  }
  const indexBytes = statSync(join(appSrc, 'index.html')).size;
  if (indexBytes > 1024 * 1024) {
    console.error('refused: app/index.html is ' + indexBytes + ' bytes, over the 1 MiB cap');
    process.exitCode = 1;
    return;
  }
  const appBytes = totalBytes(appSrc);
  if (appBytes > caps.app_max_bytes) {
    console.error('refused: app/ is ' + appBytes + ' bytes, over the 16 MiB cap');
    process.exitCode = 1;
    return;
  }

  cpSync(appSrc, join(outDir, 'app'), { recursive: true });

  const shotsSrc = join(repoRoot, 'screenshots');
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  if (existsSync(shotsSrc)) {
    const shots = readdirSync(shotsSrc).filter((n) => !n.startsWith('.'));
    if (shots.length < 3 || shots.length > 4) {
      console.error('refused: expected 3 or 4 screenshots, found ' + shots.length);
      process.exitCode = 1;
      return;
    }
    for (const name of shots) {
      const size = statSync(join(shotsSrc, name)).size;
      if (size > caps.screenshots.max_bytes) {
        console.error('refused: screenshot ' + name + ' is ' + size + ' bytes, over 256 KiB');
        process.exitCode = 1;
        return;
      }
    }
    cpSync(shotsSrc, join(outDir, 'screenshots'), { recursive: true });
  } else {
    console.error('refused: screenshots/ is missing');
    process.exitCode = 1;
    return;
  }

  try {
    writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  } catch (err) {
    if (err instanceof DossierError) {
      console.error('refused by buildDossier: ' + err.message);
      process.exitCode = 1;
      return;
    }
    throw err;
  }

  const dossierBytes = statSync(join(outDir, 'dossier.json')).size;
  console.log('ok: app ' + appBytes + ' bytes, dossier ' + dossierBytes + ' bytes');
}

main();
