// Bertahan di Pulau — entrypoint make.fun (Node 22).
// Menyalin game/ dan screenshots/ dari repo ke direktori output, lalu
// menulis dossier.json dengan buildDossier dari vendor/makefun-game.ts.
//
// Direktori output diambil dari MAKEFUN_OUTPUT_DIR, atau ./out bila tidak
// disetel. Semua jalur diselesaikan dari import.meta.url — tidak pernah
// dari direktori kerja saat ini, supaya main.ts jalan dari mana saja.
import { cp, mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(repoRoot, 'out');

// Kosongkan ISI direktori output tanpa menghapus direktorinya sendiri:
// platform mungkin sudah membuat direktori itu, dan menghapusnya bisa
// merusak jalur yang sudah dipasang. Direktori yang hilang dibuat dulu.
async function emptyDir(dir: string): Promise<void> {
  await mkdir(dir, { recursive: true });
  const entries = await readdir(dir);
  for (const entry of entries) {
    await rm(join(dir, entry), { recursive: true, force: true });
  }
}

async function main(): Promise<void> {
  await emptyDir(outDir);
  await cp(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
  await cp(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  // Pastikan hasil salinan benar-benar ada sebelum dossier ditulis.
  const gameFiles = await readdir(join(outDir, 'game'));
  const shotFiles = await readdir(join(outDir, 'screenshots'));
  if (gameFiles.length === 0) throw new Error('game/ kosong setelah disalin');
  if (shotFiles.length === 0) throw new Error('screenshots/ kosong setelah disalin');
  console.log(`copied game/ (${gameFiles.length} entries) + screenshots/ (${shotFiles.length} files) -> ${outDir}`);
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  await writeFile(join(outDir, 'dossier.json'), dossier);
  console.log(`dossier.json written: ${dossier.length} bytes -> ${join(outDir, 'dossier.json')}`);
}

await main();
