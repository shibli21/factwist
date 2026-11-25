// The Factwist thumbnail: ONE template for every Short, so the channel grid looks uniform.
//   node tools/thumbnail.mjs 004-chat-moss --frame 470 --text "A RAILWAY ON|A *SWAMP*"      (run from engine/)
// Renders the hero frame from the 3D scene at 1080x1920 (no burned captions), then adds the fixed brand layer:
//   - hook: 1-2 lines (split with |), white with a heavy ink outline and drop shadow, the *word*
//     in flame gold, centred in the caption zone (62-70% down) so it matches the video's own captions
//   - badge: avatar circle + FACTWIST wordmark, top-left, same size and place on every thumbnail
//   - a soft vignette
// A `look: 'toy'` video gets the Glossy Toy type: Poppins ExtraBold with the near-black ink; older videos keep Archivo Black.
// Writes videos/<name>/out/thumbnail.jpg (1080x1920, under 2 MB: YouTube's Shorts thumbnail limit).
// Why this design: research/RicksClips3000 (their thumbnails are video frames: one round-head character, centre,
// one caption word) and YouTube Help (custom Shorts thumbnails: 9:16, uploaded in Studio on a computer).
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { ENGINE, ROOT, findVideo } from './common.mjs';

const args = process.argv.slice(2);
const name = args[0];
const opt = (k, d) => { const i = args.indexOf(k); return i > 0 ? args[i + 1] : d; };
const frame = Number(opt('--frame', 0));
const text = opt('--text', '');
if (!name || !text) throw new Error('Usage: node tools/thumbnail.mjs <video> --frame N --text "LINE ONE|LINE *TWO*"');
const { dir, id } = findVideo(name);

const skill = path.join(ROOT, '.claude/skills/directing-stickman-videos');
const require = createRequire(path.join(skill, 'package.json'));
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
GlobalFonts.registerFromPath(path.join(skill, 'assets/fonts/ArchivoBlack.ttf'), 'Archivo Black');
GlobalFonts.registerFromPath(path.join(ENGINE, 'public/fonts/Poppins-ExtraBold.ttf'), 'Poppins XB');
const toy = /look:\s*['"]toy['"]/.test(fs.readFileSync(path.join(dir, 'video.js'), 'utf8'));
const FACE = toy ? 'Poppins XB' : 'Archivo Black';

const INK = toy ? '#130c10' : '#2b232c', GOLD = '#f5be32', IVORY = '#faf8f5', W = 1080, H = 1920;
const raw = path.join(dir, 'out', 'thumb-frame.png');
execFileSync('bunx', ['remotion', 'still', 'src/index.jsx', id, raw, `--frame=${frame}`, `--scale=${toy ? 1 : 1.5}`, '--gl=angle', '--log=error'], { cwd: ENGINE, stdio: 'inherit', shell: true });

const c = createCanvas(W, H), g = c.getContext('2d');
g.drawImage(await loadImage(raw), 0, 0, W, H);

// soft vignette so the hook and badge always read
const v = g.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.75);
v.addColorStop(0, 'rgba(43,35,44,0)');
v.addColorStop(1, 'rgba(43,35,44,0.38)');
g.fillStyle = v;
g.fillRect(0, 0, W, H);

// hook text in the caption zone
const lines = text.split('|');
let size = 150;
g.font = `${size}px "${FACE}"`;
const plain = (l) => l.replace(/\*/g, '');
while (Math.max(...lines.map((l) => g.measureText(plain(l)).width)) > W * 0.88 && size > 70) {
  size -= 4;
  g.font = `${size}px "${FACE}"`;
}
const lh = size * 1.08, top = H * 0.66 - (lines.length * lh) / 2 + size * 0.8;
g.lineJoin = 'round';
g.textBaseline = 'alphabetic';
lines.forEach((line, li) => {
  const parts = line.split(/(\*[^*]+\*)/).filter(Boolean).map((p) => ({ t: p.replace(/\*/g, ''), hi: p.startsWith('*') }));
  const total = parts.reduce((a, p) => a + g.measureText(p.t).width, 0);
  let x = W / 2 - total / 2;
  const y = top + li * lh;
  for (const pass of ['shadow', 'stroke', 'fill']) {
    let px = x;
    for (const p of parts) {
      if (pass === 'shadow') { g.strokeStyle = 'rgba(43,35,44,0.55)'; g.lineWidth = size * 0.26; g.strokeText(p.t, px + size * 0.04, y + size * 0.07); }
      if (pass === 'stroke') { g.strokeStyle = INK; g.lineWidth = size * 0.22; g.strokeText(p.t, px, y); }
      if (pass === 'fill') { g.fillStyle = p.hi ? GOLD : '#ffffff'; g.fillText(p.t, px, y); }
      px += g.measureText(p.t).width;
    }
  }
});

// brand badge, top-left (same place on every thumbnail)
const av = await loadImage(path.join(ROOT, 'brand/avatar-800.png'));
const bx = 92, by = 120, br = 58;
g.save();
g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.clip();
g.drawImage(av, bx - br, by - br, br * 2, br * 2);
g.restore();
g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
g.font = `50px "${FACE}"`;
g.textAlign = 'left';
g.lineWidth = 12; g.strokeStyle = INK; g.strokeText('FACTWIST', bx + br + 18, by + 18);
g.fillStyle = IVORY; g.fillText('FACTWIST', bx + br + 18, by + 18);

const out = path.join(dir, 'out', 'thumbnail.jpg');
fs.writeFileSync(out, c.toBuffer('image/jpeg', 90));
fs.unlinkSync(raw);
console.log('wrote', out, (fs.statSync(out).size / 1e6).toFixed(2), 'MB');
