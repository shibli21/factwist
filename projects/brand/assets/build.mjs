// Draws the Factwist brand assets (Storybook Diorama direction) in code. No image generation, no network.
// Run from the workspace root:  node projects/brand/assets/build.mjs
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../..');
const skill = join(root, '.claude/skills/directing-stickman-videos');
const require = createRequire(join(skill, 'package.json'));
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
GlobalFonts.registerFromPath(join(skill, 'assets/fonts/ArchivoBlack.ttf'), 'Archivo Black');
GlobalFonts.registerFromPath(join(skill, 'assets/fonts/Nunito.ttf'), 'Nunito');

export const C = {
  ink: '#351f22', bone: '#f6ead9', cream: '#f3e2c0', dusk: '#f6c98b', brick: '#cf7650', brickDark: '#9c4f38',
  roof: '#e2b48c', teal: '#2f7d74', tealDark: '#1f5a54', flame: '#f2b632', flameHot: '#fff1b8', window: '#f8e7a8', ground: '#a98a66', groundDark: '#8f7354',
};
const out = (name, canvas) => { writeFileSync(join(here, name), canvas.toBuffer('image/png')); console.log('wrote', name, canvas.width + 'x' + canvas.height); };
const poly = (g, pts, fill, lw) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = C.ink; g.lineJoin = 'round'; g.stroke(); } };

// Twist, the mascot: the house round-head character with one curl of hair that twists upward.
function wickHead(g, cx, cy, r) {
  const lw = r * 0.11;
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = C.ink;
  // the twist: one curl of hair that spirals up from the top of the head
  const sx = cx + r * 0.06, sy = cy - r * 1.36, R = r * 0.36, turns = 1.6, N = 60;
  const curl = () => { g.beginPath(); g.moveTo(cx - r * 0.04, cy - r * 0.9);
    for (let i = 0; i <= N; i++) { const t = i / N, a = Math.PI / 2 + t * turns * Math.PI * 2, rr = R * (1 - t * 0.8); g.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } };
  curl(); g.strokeStyle = C.ink; g.lineWidth = lw * 2.5; g.stroke();
  curl(); g.strokeStyle = C.flame; g.lineWidth = lw * 1.05; g.stroke(); g.strokeStyle = C.ink;
  // head
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = C.bone; g.fill(); g.lineWidth = lw; g.stroke();
  // fringe
  g.beginPath(); g.moveTo(cx - r * 0.93, cy - r * 0.36); g.quadraticCurveTo(cx - r * 0.2, cy - r * 1.02, cx + r * 0.93, cy - r * 0.36); g.quadraticCurveTo(cx + r * 0.2, cy - r * 0.62, cx - r * 0.12, cy - r * 0.46); g.quadraticCurveTo(cx - r * 0.5, cy - r * 0.5, cx - r * 0.93, cy - r * 0.36); g.closePath(); g.fillStyle = C.ink; g.fill();
  // calm half-lidded eyes
  for (const s of [-1, 1]) {
    const ex = cx + s * r * 0.36, ey = cy + r * 0.02, er = r * 0.13;
    g.beginPath(); g.arc(ex, ey, er, 0, Math.PI); g.closePath(); g.fillStyle = C.ink; g.fill();
    g.beginPath(); g.moveTo(ex - er * 1.5, ey); g.lineTo(ex + er * 1.5, ey); g.lineWidth = lw * 0.7; g.stroke();
  }
  // tiny smile, tilted like a quip
  g.beginPath(); g.moveTo(cx - r * 0.16, cy + r * 0.42); g.quadraticCurveTo(cx + r * 0.06, cy + r * 0.56, cx + r * 0.26, cy + r * 0.36); g.lineWidth = lw * 0.75; g.stroke();
}
function wickBody(g, cx, top, r) { // top = y of the neck; r = head radius
  const lw = r * 0.11; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = C.ink; g.lineWidth = lw;
  const w = r * 0.62, h = r * 1.25, y = top;
  // legs and arms
  const line = (a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
  line(cx - w * 0.45, y + h, cx - w * 0.6, y + h + r * 0.9); line(cx + w * 0.45, y + h, cx + w * 0.6, y + h + r * 0.9);
  line(cx - w * 0.9, y + h * 0.25, cx - w * 1.7, y + h * 0.85); line(cx + w * 0.9, y + h * 0.25, cx + w * 1.75, y - h * 0.2);
  for (const [hx, hy] of [[cx - w * 1.7, y + h * 0.85], [cx + w * 1.75, y - h * 0.2]]) { g.beginPath(); g.arc(hx, hy, r * 0.13, 0, Math.PI * 2); g.fillStyle = C.ink; g.fill(); }
  // pear torso, two-tone
  g.beginPath(); g.moveTo(cx - w * 0.75, y); g.quadraticCurveTo(cx, y - r * 0.2, cx + w * 0.75, y); g.quadraticCurveTo(cx + w * 1.25, y + h * 0.7, cx + w * 0.8, y + h); g.quadraticCurveTo(cx, y + h * 1.12, cx - w * 0.8, y + h); g.quadraticCurveTo(cx - w * 1.25, y + h * 0.7, cx - w * 0.75, y); g.closePath();
  g.fillStyle = C.teal; g.fill(); g.save(); g.clip(); g.fillStyle = C.tealDark; g.fillRect(cx - w * 2, y + h * 0.62, w * 4, h); g.restore(); g.stroke();
  // pocket patch, collar, tie
  g.fillStyle = C.cream; g.fillRect(cx + w * 0.25, y + h * 0.36, w * 0.4, h * 0.18);
  poly(g, [[cx - w * 0.5, y - r * 0.06], [cx, y + r * 0.26], [cx + w * 0.5, y - r * 0.06], [cx, y - r * 0.12]], '#ffffff', lw * 0.6);
  poly(g, [[cx - w * 0.14, y + r * 0.2], [cx + w * 0.14, y + r * 0.2], [cx + w * 0.2, y + h * 0.55], [cx, y + h * 0.68], [cx - w * 0.2, y + h * 0.55]], C.flame, lw * 0.6);
}
// A two-face toy building, lit from the upper left.
function building(g, x, base, w, h, d, s, tone = C.brick, side = C.brickDark, cols = 3) {
  const lw = 7 * s, sk = h * 0.05;
  poly(g, [[x, base - h], [x + w, base - h + sk], [x + w, base + sk * 0.4], [x, base]], tone, lw);
  poly(g, [[x + w, base - h + sk], [x + w + d, base - h - sk * 0.6], [x + w + d, base - sk * 0.6], [x + w, base + sk * 0.4]], side, lw);
  poly(g, [[x, base - h], [x + d, base - h - sk * 1.4], [x + w + d, base - h - sk * 0.6], [x + w, base - h + sk]], C.roof, lw);
  const rows = Math.max(2, Math.floor(h / (w / cols * 1.25))), cw = w / (cols * 2 + 1);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const wx = x + cw * (1 + c * 2), wy = base - h + (h / (rows + 0.6)) * (r + 0.55) + sk * (wx - x) / w;
    g.fillStyle = (r * 3 + c * 5 + Math.round(x)) % 4 === 0 ? side : C.window; g.fillRect(wx, wy, cw, cw * 1.35); g.lineWidth = lw * 0.6; g.strokeStyle = C.ink; g.strokeRect(wx, wy, cw, cw * 1.35);
  }
}
function dusk(g, W, H) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f2b27a'); gr.addColorStop(0.55, C.dusk); gr.addColorStop(1, C.cream); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
function vignette(g, W, H, a = 0.4) { const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.72); v.addColorStop(0, 'rgba(53,31,34,0)'); v.addColorStop(1, `rgba(53,31,34,${a})`); g.fillStyle = v; g.fillRect(0, 0, W, H); }
function wordmark(g, text, cx, y, size, fill = C.cream, hinge = -1) { // hinge = index of the letter drawn in flame and tilted
  g.font = `${size}px "Archivo Black"`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  const ws = [...text].map((ch) => g.measureText(ch).width), total = ws.reduce((a, b) => a + b, 0);
  const draw = (pass) => { let x = cx - total / 2; [...text].forEach((ch, i) => { g.save(); g.translate(x + ws[i] / 2, y - size * 0.36); if (i === hinge) g.rotate(-0.16); g.translate(-ws[i] / 2, size * 0.36);
    if (pass === 0) { g.strokeStyle = C.ink; g.lineWidth = size * 0.2; g.strokeText(ch, 0, size * 0.05); g.strokeText(ch, 0, 0); } else { g.fillStyle = i === hinge ? C.flame : fill; g.fillText(ch, 0, 0); }
    g.restore(); x += ws[i]; }); };
  draw(0); draw(1);
}

mkdirSync(here, { recursive: true });

// 1. Avatar 800x800 (YouTube crops it to a circle)
{ const c = createCanvas(800, 800), g = c.getContext('2d');
  const bg = g.createRadialGradient(400, 430, 60, 400, 400, 560); bg.addColorStop(0, '#b9634a'); bg.addColorStop(1, '#6f3527'); g.fillStyle = bg; g.fillRect(0, 0, 800, 800);
  const gl = g.createRadialGradient(400, 215, 10, 400, 215, 250); gl.addColorStop(0, 'rgba(242,182,50,.55)'); gl.addColorStop(1, 'rgba(242,182,50,0)'); g.fillStyle = gl; g.fillRect(0, 0, 800, 800);
  g.save(); g.translate(400, 792); wickBody(g, 0, -120, 205); g.restore();
  wickHead(g, 400, 500, 205); out('avatar-800.png', c); }

// 2. Watermark 150x150, transparent
{ const c = createCanvas(150, 150), g = c.getContext('2d'); wickHead(g, 75, 96, 46); out('watermark-150.png', c); }

// 3. Mascot, transparent, full body
{ const c = createCanvas(900, 1400), g = c.getContext('2d'); wickBody(g, 450, 800, 230); wickHead(g, 450, 590, 230); out('mascot-twist.png', c); }

// 4. Banner 2560x1440; text and logo stay inside the 1546x423 centre that every device shows
{ const W = 2560, H = 1440, c = createCanvas(W, H), g = c.getContext('2d'); dusk(g, W, H);
  g.globalAlpha = 0.55; for (const [x, w, h] of [[60, 260, 520], [420, 220, 400], [1880, 240, 470], [2230, 260, 560]]) building(g, x, 960, w, h, 90, 0.8, '#d9a27c', '#b9805f'); g.globalAlpha = 1;
  poly(g, [[-20, 960], [W + 20, 960], [W + 20, H], [-20, H]], C.ground); poly(g, [[-20, 960], [W + 20, 960], [W + 20, 1000], [-20, 1000]], C.groundDark);
  building(g, 150, 1010, 300, 560, 120, 1); building(g, 2010, 1010, 320, 620, 130, 1, C.brick, C.brickDark, 3); building(g, 2360, 1030, 260, 420, 110, 1, '#d98a5c', '#a85f42');
  building(g, -120, 1040, 230, 380, 100, 1, '#d98a5c', '#a85f42');
  vignette(g, W, H, 0.38);
  // safe area: x 507..2053, y 508..931
  wickHead(g, 650, 770, 108);
  wordmark(g, 'FACTWIST', 1440, 780, 190, C.cream, 3);
  g.font = '64px "Nunito"'; g.textAlign = 'center'; g.fillStyle = C.ink; g.fillText('True stories with a twist.', 1440, 880);
  out('banner-2560x1440.png', c); }

// 5. Short frame template 1080x1920: caption style and end card look
{ const W = 1080, H = 1920, c = createCanvas(W, H), g = c.getContext('2d'); dusk(g, W, H);
  g.globalAlpha = 0.6; building(g, -60, 1240, 300, 560, 110, 1, '#d9a27c', '#b9805f'); building(g, 820, 1240, 300, 640, 110, 1, '#d9a27c', '#b9805f'); g.globalAlpha = 1;
  poly(g, [[-20, 1240], [W + 20, 1240], [W + 220, H], [-220, H]], C.ground); poly(g, [[-20, 1240], [W + 20, 1240], [W + 26, 1290], [-26, 1290]], C.groundDark);
  building(g, 250, 1290, 440, 720, 170, 1.4);
  g.beginPath(); g.ellipse(790, 1790, 130, 28, 0, 0, Math.PI * 2); g.fillStyle = 'rgba(53,31,34,.25)'; g.fill();
  wickBody(g, 790, 1500, 130); wickHead(g, 790, 1380, 130);
  vignette(g, W, H, 0.42);
  wordmark(g, 'turned it', W / 2, 420, 124, '#ffffff'); // caption: 1 to 3 words, upper third, never over the face
  wickHead(g, 96, 150, 40); g.font = '44px "Archivo Black"'; g.textAlign = 'left'; g.fillStyle = C.ink; g.fillText('FACTWIST', 156, 166);
  out('short-frame-1080x1920.png', c); }

// 6. Palette card
{ const sw = [['Ink', C.ink], ['Bone', C.bone], ['Cream', C.cream], ['Dusk', C.dusk], ['Brick', C.brick], ['Deep brick', C.brickDark], ['Teal', C.teal], ['Flame', C.flame]];
  const c = createCanvas(1600, 420), g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1600, 420);
  sw.forEach(([n, hex], i) => { const x = 20 + i * 197; g.fillStyle = hex; g.fillRect(x, 20, 180, 260); g.strokeStyle = C.ink; g.lineWidth = 4; g.strokeRect(x, 20, 180, 260); g.fillStyle = C.ink; g.textAlign = 'left'; g.font = '30px "Archivo Black"'; g.fillText(n, x, 330); g.font = '28px "Nunito"'; g.fillText(hex, x, 372); });
  out('palette.png', c); }

writeFileSync(join(here, 'brand-tokens.json'), JSON.stringify({ name: 'Factwist', handle: '@Factwist', direction: 'Storybook Diorama', tagline: 'True stories with a twist.', mascot: 'Twist', colors: C, fonts: { display: 'Archivo Black', body: 'Nunito' }, caption: { font: 'Archivo Black', fill: '#ffffff', stroke: C.ink, strokeWidthOfSize: 0.2, words: '1-3', case: 'lower', position: 'upper third' }, outline: C.ink }, null, 1) + '\n');
console.log('wrote brand-tokens.json');
