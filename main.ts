// DOUBLETAKE competition entry packager (Node 22, standard library only).
// Copies game/ and screenshots/ to the output directory and writes dossier.json via vendor/makefun-game.ts.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const entryRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function packageEntry(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(entryRoot, 'game'), join(outputDir, 'game'), { recursive: true });

  const srcShots = join(entryRoot, 'screenshots');
  const dstShots = join(outputDir, 'screenshots');
  mkdirSync(dstShots, { recursive: true });
  if (existsSync(srcShots)) {
    cpSync(srcShots, dstShots, { recursive: true });
  }

  try {
    const dossierJson = buildDossier(outputDir, CAPS);
    writeFileSync(join(outputDir, 'dossier.json'), dossierJson);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`DOUBLETAKE hand-in failed dossier check: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

packageEntry();
