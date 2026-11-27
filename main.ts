// Dana Rumah — program entri (Node 22, pustaka standar saja).
// Menyalin app/ dan screenshots/ dari repo ke direktori keluaran, lalu
// menulis dossier.json lewat buildDossier dari vendor/makefun-frontend.ts
// (salinan kit, tidak diubah).
//
// PENTING: jangan pernah menghapus direktori keluaran itu sendiri. Di grader,
// /output dipasang milik pengguna lain, jadi rmSync atas direktorinya gagal
// EPERM dan program keluar dengan kode 1. Yang dibersihkan hanya ISI
// direktorinya, satu anak per satu anak.
//
// Di luar grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const dest = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function emptyDir(dir) {
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function copySite() {
  emptyDir(dest);
  cpSync(join(root, 'app'), join(dest, 'app'), { recursive: true });
  mkdirSync(join(dest, 'screenshots'), { recursive: true });
  if (existsSync(join(root, 'screenshots'))) {
    cpSync(join(root, 'screenshots'), join(dest, 'screenshots'), { recursive: true });
  }
}

function writeDossier() {
  const dossier = buildDossier(dest, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  writeFileSync(join(dest, 'dossier.json'), dossier);
}

copySite();
writeDossier();
