// Dawn Runner entrypoint: hand the game and its screenshots to the grader
// as a dossier built by the kit's vendored library. The entry root comes
// from this file's own location — the grader runs us from / on a read-only
// copy of the repo, so the process cwd must never be trusted.
import { cpSync, mkdirSync, writeFileSync, chmodSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The output root belongs to the grader: create it if missing, copy our
// payload in, and only ever chmod files we wrote ourselves.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const dossier = buildDossier(out, { text_max_bytes: 163840 });
const dossierPath = join(out, 'dossier.json');
writeFileSync(dossierPath, dossier);
try {
  chmodSync(dossierPath, 0o644);
} catch {
  // a read-only output mount is the grader's business, not a failure
}
console.log(`dossier.json written (${dossier.length} bytes)`);
