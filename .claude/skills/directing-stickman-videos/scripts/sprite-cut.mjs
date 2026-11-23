#!/usr/bin/env node
// Cuts a TRANSPARENT pose/prop sheet into trimmed sprites, one per grid cell
// (local addition to the Skill).
//
//   node scripts/sprite-cut.mjs --sheet PROJECT/raw/hero-poses.png \
//     --prefix hero- --out PROJECT/assets/sprites [--grid 3x2] [--pad 6]
//
// Writes <prefix>1.png ... <prefix>N.png in reading order (top row left to right).
// The sheet must already have real transparency (made by scripts/codex-image.mjs, which is
// transparent by default). There is no white keying: an opaque sheet is refused, so
// regenerate it with a transparent background instead of keying it.
import fs from 'node:fs';
import path from 'node:path';
import {inspectTransparency, sharp} from './transparency.mjs';

const args = process.argv.slice(2);
const flag = (f, d) => (args.includes(f) ? args[args.indexOf(f) + 1] : d);

const CLEAR = 8;     // alpha at or below -> fully transparent (removes faint generator haze)
const SOLID = 240;   // alpha at or above -> fully opaque (generator leaves fills at ~253)
const EDGE = 76;     // alpha above this counts as drawn content when trimming

async function main() {
  const sheet = flag('--sheet'), prefix = flag('--prefix'), out = flag('--out');
  if (!sheet || !prefix || !out) throw new Error('Usage: sprite-cut.mjs --sheet sheet.png --prefix name --out dir [--grid 3x2] [--pad 6]');
  const [cols, rows] = flag('--grid', '3x2').split('x').map(Number);
  const pad = Number(flag('--pad', 6));
  if (!(cols > 0 && rows > 0)) throw new Error('--grid must look like 3x2');

  const check = await inspectTransparency(sheet);
  if (!check.ok) throw new Error(`${sheet} is not a transparent sheet (${check.reason}). ` +
    'Regenerate it with scripts/codex-image.mjs (transparent by default); white keying is not supported.');

  const {width: W, height: H} = check;
  fs.mkdirSync(out, {recursive: true});
  let n = 0;
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    n++;
    const left = Math.round(col * W / cols), top = Math.round(row * H / rows);
    const w = Math.round((col + 1) * W / cols) - left, h = Math.round((row + 1) * H / rows) - top;
    const {data} = await sharp(sheet).extract({left, top, width: w, height: h}).ensureAlpha().raw().toBuffer({resolveWithObject: true});
    let minX = w, minY = h, maxX = -1, maxY = -1;
    for (let i = 3, p = 0; i < data.length; i += 4, p++) {
      const a = data[i];
      data[i] = a <= CLEAR ? 0 : a >= SOLID ? 255 : a;
      if (a > EDGE) {
        const x = p % w, y = (p - x) / w;
        if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
    const name = `${prefix}${n}.png`;
    if (maxX < 0) { console.warn(`${name}: cell is empty, skipped`); continue; }
    const ex = {left: Math.max(0, minX - pad), top: Math.max(0, minY - pad)};
    ex.width = Math.min(w, maxX + pad + 1) - ex.left; ex.height = Math.min(h, maxY + pad + 1) - ex.top;
    const dest = path.join(out, name);
    await sharp(data, {raw: {width: w, height: h, channels: 4}}).extract(ex).png().toFile(dest);
    console.log(name, ex.width, ex.height);
  }
}

main().catch(e => { console.error(e.message); process.exit(1); });
