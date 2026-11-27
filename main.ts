// Gobble Dash — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ into /output and writes
// /output/dossier.json with the vendored make.fun library, exactly as the
// gate expects it. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for
// /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Serve the game locally first with `node serve.ts`, then open
// http://localhost:8080 and play it in a desktop browser.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (!existsSync(join(here, 'screenshots'))) {
  throw new Error('screenshots/ is missing: the gate needs 3 or 4 screenshots of the game');
}
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
const shotNames = readdirSync(join(out, 'screenshots')).filter((name) => !name.startsWith('.'));
if (shotNames.length < 3 || shotNames.length > 4) {
  throw new Error(`screenshots/ holds ${shotNames.length} images, the gate needs 3 or 4`);
}

// The gate's caps, from the kit: the dossier text is capped at 160 KiB, at
// most 4 screenshots of at most 256 KiB each, and game/ holds at most 993
// files and directories and 48 MiB in all.
const dossierPath = join(out, 'dossier.json');
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(dossierPath, dossier);
console.log(
  `wrote ${dossierPath} (${statSync(dossierPath).size} bytes) with ${shotNames.length} screenshots: ${shotNames.join(', ')}`,
);
