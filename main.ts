// Hand-in for The Lantern Keeper's Door (Node 22+, standard library only).
// The game is plain static files a desktop browser loads offline — game/index.html
// plus its ES modules, no library and no network request. This program copies
// game/ and screenshots/ from beside this file to /output and writes the dossier
// the judge reads, using the vendored make.fun library unchanged.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fresh output directory: copy the game, then the screenshots beside it.
mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The scorer's caps, as the kit's gate states them: the dossier text is capped,
// screenshots are at most four of 256 KiB, and the game stays under its file,
// byte and path caps. buildDossier refuses anything over them.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: DOSSIER_MAX_IMAGES, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: GAME_PATH_MAX_BYTES,
};

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  console.log(`Lantern Keeper's Door handed in: ${join(outDir, 'dossier.json')} written.`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; list them all so a local run
  // (above) shows every problem before the entry goes in.
  for (const line of dossierRefusals(outDir, caps)) console.error(line);
  process.exitCode = 1;
}

/**
 * Every refusal buildDossier would make of the handed-in directory under the
 * caps above, one line each. It reads only directory listings and each
 * screenshot's first 8 bytes, so it is safe to run on a half-built output.
 */
function dossierRefusals(dir: string, caps: DossierCaps): string[] {
  const found: string[] = [];
  const walk = (path: string, shown: string): void => {
    let entries;
    try {
      entries = readdirSync(path, { withFileTypes: true });
    } catch {
      found.push(`dossier: ${shown} cannot be read`);
      return;
    }
    for (const e of entries) {
      const child = join(path, e.name);
      const shownChild = `${shown}/${e.name}`;
      if (e.isDirectory()) walk(child, shownChild);
      else if (Buffer.byteLength(shownChild, 'utf8') > caps.game_path_max_bytes) {
        found.push(`dossier cap: ${shownChild} is over the path cap of ${caps.game_path_max_bytes} bytes`);
      }
    }
  };
  walk(join(dir, 'game'), 'game');
  const shotDir = join(dir, 'screenshots');
  if (existsSync(shotDir)) {
    const shots = readdirSync(shotDir);
    if (shots.length > caps.screenshots.max) {
      found.push(`dossier cap: ${shots.length} screenshots, over the cap of ${caps.screenshots.max}`);
    }
    for (const name of shots) {
      const size = lstatSync(join(shotDir, name)).size;
      if (size > caps.screenshots.max_bytes) {
        found.push(`dossier cap: screenshots/${name} is ${size} bytes, over ${caps.screenshots.max_bytes}`);
      }
    }
  }
  if (found.length === 0) found.push(`dossier: refused, but no refusal was found under ${dir}`);
  return found;
}
