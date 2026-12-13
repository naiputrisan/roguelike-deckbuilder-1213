// Hand-in program: copies game/ and screenshots/ to the output directory and
// writes dossier.json with the kit's buildDossier, byte for byte reproducible.
import { cpSync, mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
for (const part of ['game', 'screenshots']) {
  const dest = join(outDir, part);
  if (existsSync(dest)) rmSync(dest, { recursive: true, force: true });
  cpSync(join(here, part), dest, { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`Lantern of the Sunken Stars: dossier.json written (${dossier.length} bytes) to ${outDir}`);
