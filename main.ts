// Entry point: copies the static game and screenshots to the output directory
// and writes dossier.json built by the vendored make.fun helper.
import { cpSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(out, { recursive: true });
for (const dir of ['game', 'screenshots']) {
  const src = join(root, dir);
  if (!existsSync(src)) throw new Error('missing required directory: ' + dir);
  cpSync(src, join(out, dir), { recursive: true });
}
if (!existsSync(join(root, 'game', 'index.html'))) {
  throw new Error('game/index.html is required');
}
const dossier = buildDossier(root, {
  text_max_bytes: 1024 * 1024,
  screenshots: { max: 8, max_bytes: 256 * 1024 },
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log('Chart of the Drowned Sun: game, screenshots and dossier.json written to ' + out);
