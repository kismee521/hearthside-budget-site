// A working best-site-01 entry (Node 22, standard library only): the site is this directory's app/ folder, plain
// static files a browser opens at app/index.html (ES modules, CSS, no build step), its content held in its own files:
// nothing it runs, styles or shows loads over the network. The program hands it in: it copies app/ and screenshots/
// from beside this file to /output and writes /output/dossier.json, the summary the judge reads (your screenshots, the
// first load's files and bytes, and your source), with the vendored make.fun library. Leave vendor/makefun-frontend.ts
// as it is: the scorer requires dossier.json to be byte for byte what its own copy writes.
//
// A starting point, not a winner: a plain recipe collection, a list of recipes and a page for each. Build the site the
// brief asks for in app/ (its content, ease of use, a phone layout, its look), put 3 or 4 PNG or JPEG screenshots of
// it running in screenshots/ (the first by name is the cover; one may be a 390 x 844 phone view; shots.json says which
// views this starter's were taken of), and run it.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// --- Hearthside entry checks, added by the entrant ---------------------------
// The brief's promises, verified before anything is handed in: the site loads
// nothing over the network, and the screenshots are real renders that sit
// inside the scorer's size caps. Failing loudly here beats a refused entry.

function listFiles(dir: string, base: string, acc: string[]): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) listFiles(path, base, acc);
    else acc.push(path.slice(base.length + 1));
  }
  return acc;
}

function jpegSize(buf: Buffer): { w: number; h: number } | null {
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) { i += 1; continue; }
    const marker = buf[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { w: buf.readUInt16BE(i + 7), h: buf.readUInt16BE(i + 5) };
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}

function pngSize(buf: Buffer): { w: number; h: number } | null {
  if (buf.length < 24 || buf.toString('ascii', 1, 4) !== 'PNG') return null;
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

const problems: string[] = [];
const appDir = join(here, 'app');
if (!existsSync(join(appDir, 'index.html'))) problems.push('app/index.html is missing');
const networkPattern = /(src|href)\s*=\s*"https?:|url\(\s*https?:|@import|fetch\(|XMLHttpRequest/;
for (const rel of listFiles(appDir, appDir, [])) {
  if (!/\.(html|css|js)$/.test(rel)) continue;
  if (networkPattern.test(readFileSync(join(appDir, rel), 'utf8'))) {
    problems.push(`app/${rel} reaches the network, which the brief forbids`);
  }
}
const shots = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8')) as { file: string }[];
if (shots.length < 3 || shots.length > 4) {
  problems.push(`shots.json lists ${shots.length} screenshots; 3 or 4 are required`);
}
for (const shot of shots) {
  const path = join(here, 'screenshots', shot.file);
  if (!existsSync(path)) { problems.push(`screenshots/${shot.file} is missing`); continue; }
  const buf = readFileSync(path);
  if (buf.length > 262144) problems.push(`screenshots/${shot.file} is ${buf.length} bytes, over the 256 KiB cap`);
  const size = jpegSize(buf) ?? pngSize(buf);
  if (!size) { problems.push(`screenshots/${shot.file} is not a readable JPEG or PNG`); continue; }
  if (Math.max(size.w, size.h) > 1280 || Math.min(size.w, size.h) < 360) {
    problems.push(`screenshots/${shot.file} is ${size.w}x${size.h}, outside the allowed frame`);
  }
}
if (problems.length > 0) throw new Error(`Hearthside entry checks failed:\n - ${problems.join('\n - ')}`);

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

// --- Build report --------------------------------------------------------------
// A one-line summary of what was just handed in, so the entrant can see the
// entry's shape at a glance: app files and bytes, screenshots, dossier size.
const dossier = JSON.parse(readFileSync(join(out, 'dossier.json'), 'utf8')) as { images?: unknown[] };
const builtAppFiles = listFiles(join(out, 'app'), join(out, 'app'), []);
const builtAppBytes = builtAppFiles.reduce((sum, rel) => sum + statSync(join(out, 'app', rel)).size, 0);
console.log(
  `Hearthside entry built: ${builtAppFiles.length} app files, ${builtAppBytes} app bytes, ` +
  `${dossier.images?.length ?? 0} screenshots, dossier ${statSync(join(out, 'dossier.json')).size} bytes.`,
);
