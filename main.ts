// Hand-in program for NusaStat (Node 22, standard library only). app/ is the whole site: plain files a browser opens at
// app/index.html, ES modules and one stylesheet, its figures in its own data file, nothing fetched over the network.
// This program copies app/ and screenshots/ beside it to the output directory (/output, or MAKEFUN_OUTPUT_DIR) and
// writes the dossier the judge reads with the vendored make.fun library, which stays as the kit shipped it.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Serve app/ locally with `node tools/serve.ts` for development.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });

// Start clean, so a second run leaves the same tree as the first.
for (const dir of ['app', 'screenshots']) {
  rmSync(join(out, dir), { recursive: true, force: true });
  mkdirSync(join(out, dir), { recursive: true });
  if (existsSync(join(here, dir))) cpSync(join(here, dir), join(out, dir), { recursive: true });
}

// The scorer's own caps: the text cap shapes the dossier; the rest refuse what the scorer would refuse.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
