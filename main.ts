// Lunaria — Moonlit Rooftop Garden: the entry program (Node 22, stdlib only).
// It hands the game in: copies game/ and screenshots/ from beside this file
// into the output dir (MAKEFUN_OUTPUT_DIR outside the grader, /output inside
// it) and writes dossier.json there with the vendored make.fun library.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally: node serve.ts, then open http://localhost:8080
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps for a game entry: keep the dossier small, at most 4
// screenshots of 256 KiB each, and the game tree under the file/byte caps.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  // Short handover summary so a local run shows what was actually handed in.
  const gameFiles = readdirSync(join(out, 'game'));
  const shotNames = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
  const shotSizes = shotNames.map((n) => `${n} ${fmtBytes(statSync(join(out, 'screenshots', n)).size)}`).join(', ');
  console.log(`dossier.json written to ${join(out, 'dossier.json')} (${fmtBytes(statSync(join(out, 'dossier.json')).size)})`);
  console.log(`handed in: game/ [${gameFiles.join(', ')}], ${shotNames.length} screenshots (${shotSizes}), cover ${shotNames[0] ?? 'none'}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written — buildDossier refused the entry:\n${refusalLines(out, caps).join('\n')}\n(buildDossier stopped at: ${err.message})`);
  process.exitCode = 1;
}

// Human-readable byte counts for the handover summary above.
function fmtBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1048576) return `${(n / 1024).toFixed(1)} KiB`;
  return `${(n / 1048576).toFixed(2)} MiB`;
}

// A plain-English list of every refusal buildDossier would make, so a local
// run shows all of them at once instead of one at a time. Walks game/ and
// screenshots/ and checks the same caps buildDossier enforces.
function refusalLines(dir: string, caps: DossierCaps): string[] {
  const lines: string[] = [];
  const fmt = (n: number) => n.toLocaleString('en-US');
  let files = 0, bytes = 0, indexBytes = -1;
  const walk = (rel: string) => {
    for (const entry of readdirSync(join(dir, 'game', rel), { withFileTypes: true })) {
      const p = rel === '' ? entry.name : `${rel}/${entry.name}`;
      files++;
      if (Buffer.byteLength(p) > GAME_PATH_MAX_BYTES) lines.push(`  dossier cap: game/${p} path is ${fmt(Buffer.byteLength(p))} bytes (max ${fmt(GAME_PATH_MAX_BYTES)})`);
      if (entry.isDirectory()) walk(p);
      else if (entry.isFile()) {
        const size = statSync(join(dir, 'game', p)).size;
        bytes += size;
        if (p === 'index.html') indexBytes = size;
      } else lines.push(`  dossier: game/${p} is not a plain file`);
    }
  };
  try { walk(''); } catch { lines.push('  dossier: game/ cannot be read'); }
  if (files > caps.game_max_files) lines.push(`  dossier cap: game/ has ${fmt(files)} files (max ${fmt(caps.game_max_files)})`);
  if (bytes > caps.game_max_bytes) lines.push(`  dossier cap: game/ files total ${fmt(bytes)} bytes (max ${fmt(caps.game_max_bytes)})`);
  if (indexBytes === -1) lines.push('  dossier: game/index.html is missing');
  else if (indexBytes > INDEX_HTML_MAX_BYTES) lines.push(`  dossier cap: game/index.html is ${fmt(indexBytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);

  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShot = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  let shots: string[] = [];
  try {
    shots = readdirSync(join(dir, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
  } catch { lines.push('  dossier: screenshots/ cannot be read'); }
  if (shots.length === 0) lines.push('  dossier: screenshots/ holds no image');
  if (shots.length > maxShots) lines.push(`  dossier cap: screenshots/ has ${fmt(shots.length)} files (max ${fmt(maxShots)})`);
  for (const name of shots) {
    const size = statSync(join(dir, 'screenshots', name)).size;
    if (size > maxShot) lines.push(`  dossier cap: screenshots/${name} is ${fmt(size)} bytes (max ${fmt(maxShot)})`);
  }
  if (lines.length === 0) lines.push('  (no further refusal found by the local scan)');
  return lines;
}
