// Draws the Factwist brand assets (Painted Cel 2.5D Diorama v2) in code. No image generation, no network.
// Run from the workspace root:  node brand/build.mjs
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const skill = join(root, '.claude/skills/directing-stickman-videos');
const require = createRequire(join(skill, 'package.json'));
const { createCanvas, GlobalFonts, loadImage } = require('@napi-rs/canvas');
GlobalFonts.registerFromPath(join(skill, 'assets/fonts/ArchivoBlack.ttf'), 'Archivo Black');
GlobalFonts.registerFromPath(join(skill, 'assets/fonts/Nunito.ttf'), 'Nunito');

export const C = {
  ink: '#2b232c',
  ivory: '#faf8f5',
  headShadow: '#d4dbe8',
  blush: 'rgba(244,132,148,0.42)',
  cream: '#f6efe0',
  skyTop: '#2f96e8',
  skyMid: '#8bd6f8',
  skyHorizon: '#e8f7ff',
  sea: '#1db5d4',
  seaDeep: '#1588b8',
  canopyDark: '#1d5434',
  canopyMid: '#3a8b45',
  canopyLit: '#94cc44',
  sand: '#ebd08c',
  sandDark: '#c9a964',
  bark: '#a68262',
  barkLit: '#d8be9e',
  barkDark: '#694d3b',
  teal: '#1f8a88',
  tealDark: '#156366',
  tangerine: '#e87a38',
  tangerineDark: '#b85324',
  flame: '#f5be32',
  flameHot: '#fff3ba',
  navy: '#182b46',
  cyanGlow: '#68d8ff',
};

const out = (name, canvas) => {
  writeFileSync(join(here, name), canvas.toBuffer('image/png'));
  console.log('wrote', name, canvas.width + 'x' + canvas.height);
};
const poly = (g, pts, fill, lw) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  if (lw) {
    g.lineWidth = lw;
    g.strokeStyle = C.ink;
    g.lineJoin = 'round';
    g.stroke();
  }
};
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Sunlit rim-lit angular stick limb helper
function rimLimb(g, pts, lw) {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  // outer ink contour
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.strokeStyle = C.ink;
  g.lineWidth = lw * 1.35;
  g.stroke();
  // cool charcoal core
  g.strokeStyle = '#534c56';
  g.lineWidth = lw * 0.62;
  g.stroke();
  // thin warm sunlit rim highlight shifted slightly upper-left
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x - lw * 0.22, y - lw * 0.16) : g.moveTo(x - lw * 0.22, y - lw * 0.16)));
  g.strokeStyle = 'rgba(255,250,238,0.68)';
  g.lineWidth = lw * 0.2;
  g.stroke();
}

// ---- outline strokes ------------------------------------------------------------
// House style (user's choice 2026-11-24): '00_clean_base' — a crisp, thin, even ink line all round.
// The alternative '01_exact_beach_taper' (razor-thin sunlit upper-left, bold 1:5 lower-right sweep) is one switch away.
const STROKE = 'clean';
const SH = (() => { const l = Math.hypot(0.62, 0.7); return [0.62 / l, 0.7 / l]; })();
const taperW = (nx, ny, base) => STROKE === 'clean' ? base * 0.9
  : base * (0.36 + 1.85 * Math.pow(Math.max(0, nx * SH[0] + ny * SH[1]), 1.35));
function ellipsePts(cx, cy, rx, ry, n = 120) {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return p;
}
// chained cubic beziers: start, then [c1, c2, end] per segment
function bezPts(start, segs, n = 22) {
  const p = [start];
  let a = start;
  for (const [c1, c2, b] of segs) {
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([
        u * u * u * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * b[0],
        u * u * u * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * b[1],
      ]);
    }
    a = b;
  }
  return p;
}
const mapPts = (pts, cx, cy, r) => pts.map(([x, y]) => [cx + x * r, cy + y * r]);
function fillPts(g, pts, fill) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}
// closed tapered ink outline around a filled shape
function taperRing(g, pts, base) {
  const n = pts.length;
  let area = 0;
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const sgn = area > 0 ? 1 : -1;
  const outer = [], inner = [];
  for (let i = 0; i < n; i++) {
    const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    let tx = b[0] - a[0], ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const nx = ty * sgn, ny = -tx * sgn;
    const w = taperW(nx, ny, base);
    outer.push([pts[i][0] + nx * w * 0.72, pts[i][1] + ny * w * 0.72]);
    inner.push([pts[i][0] - nx * w * 0.28, pts[i][1] - ny * w * 0.28]);
  }
  g.beginPath();
  outer.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  for (let i = n - 1; i >= 0; i--) {
    if (i === n - 1) g.moveTo(inner[i][0], inner[i][1]);
    else g.lineTo(inner[i][0], inner[i][1]);
  }
  g.closePath();
  g.fillStyle = C.ink;
  g.fill('evenodd');
}
// open tapered brush line: pointed ends, heavier where it faces the shadow side
function taperLine(g, pts, base, color = C.ink) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const nx = -ty, ny = tx;
    const taper = Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * i / (n - 1))), 0.6);
    const w = base * taper * (STROKE === 'clean' ? 0.9 : 0.75 + 0.5 * Math.abs(nx * SH[0] + ny * SH[1]));
    L.push([pts[i][0] + nx * w * 0.5, pts[i][1] + ny * w * 0.5]);
    R.push([pts[i][0] - nx * w * 0.5, pts[i][1] - ny * w * 0.5]);
  }
  fillPts(g, [...L, ...R.reverse()], color);
}
const curve3 = (p, n = 18) => bezPts(p[0], [[p[1], p[1], p[2]]], n);

// Twist head: ivory sphere, cool crescent shadow, swept espresso pompadour + golden curl lock,
// minimalist half-lidded eyes, bold arched brows (left one raised), knowing smirk.
function twistHead(g, cx, cy, r, expr = 'calm') {
  const base = r * 0.05;
  const head = ellipsePts(cx, cy, r, r * 0.98, 160);
  fillPts(g, head, C.ivory);
  g.save();
  g.beginPath(); g.ellipse(cx, cy, r, r * 0.98, 0, 0, Math.PI * 2); g.clip();
  g.fillStyle = C.headShadow;
  g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  g.beginPath(); g.ellipse(cx - r * 0.11, cy - r * 0.1, r * 0.95, r * 0.93, 0, 0, Math.PI * 2);
  g.fillStyle = C.ivory; g.fill();
  g.beginPath(); g.ellipse(cx, cy, r * 0.93, r * 0.91, 0, Math.PI * 1.02, Math.PI * 1.45);
  g.strokeStyle = 'rgba(255,240,206,0.85)'; g.lineWidth = r * 0.03; g.stroke();
  g.restore();
  taperRing(g, head, base);

  const hair = mapPts(bezPts([-0.84, -0.42], [
    [[-1.0, -0.98], [-0.62, -1.42], [-0.16, -1.5]],
    [[0.12, -1.55], [0.6, -1.36], [0.9, -0.98]],
    [[0.78, -0.86], [0.62, -0.8], [0.5, -0.82]],
    [[0.22, -0.98], [-0.3, -0.92], [-0.52, -0.62]],
    [[-0.62, -0.5], [-0.74, -0.44], [-0.84, -0.42]],
  ]), cx, cy, r);
  fillPts(g, hair, '#33251f');
  for (const s of [[[-0.62, -0.95], [-0.3, -1.3], [0.2, -1.35]], [[-0.2, -1.05], [0.15, -1.25], [0.55, -1.15]]]) {
    taperLine(g, mapPts(curve3(s), cx, cy, r), r * 0.05, 'rgba(150,120,98,0.75)');
  }
  taperRing(g, hair, base * 0.9);
  g.lineCap = 'round';
  g.beginPath();
  g.arc(cx - r * 0.4, cy - r * 0.6, r * 0.13, Math.PI * 0.25, Math.PI * 1.85);
  g.strokeStyle = C.ink; g.lineWidth = r * 0.085; g.stroke();
  g.strokeStyle = C.flame; g.lineWidth = r * 0.05; g.stroke();

  taperLine(g, mapPts(curve3([[-0.58, -0.26], [-0.38, -0.46], [-0.14, -0.34]]), cx, cy, r), r * 0.085);
  taperLine(g, mapPts(curve3([[0.16, -0.3], [0.38, -0.38], [0.6, -0.27]]), cx, cy, r), r * 0.085);
  for (const sx of [-1, 1]) {
    const ex = cx + sx * r * 0.36, ey = cy - r * 0.05;
    if (expr === 'happy') {
      taperLine(g, curve3([[ex - r * 0.14, ey + r * 0.04], [ex, ey - r * 0.12], [ex + r * 0.14, ey + r * 0.04]]), r * 0.07);
      continue;
    }
    g.save();
    g.beginPath(); g.rect(ex - r * 0.2, ey - r * 0.01, r * 0.4, r * 0.3); g.clip();
    g.beginPath(); g.ellipse(ex + sx * r * 0.01, ey + r * 0.02, r * 0.1, r * 0.11, 0, 0, Math.PI * 2);
    g.fillStyle = C.ink; g.fill();
    g.restore();
    taperLine(g, curve3([[ex - r * 0.17, ey + r * 0.01], [ex, ey - r * 0.04], [ex + r * 0.17, ey]]), r * 0.06);
    g.beginPath(); g.arc(ex - r * 0.03, ey + r * 0.05, r * 0.022, 0, Math.PI * 2);
    g.fillStyle = '#ffffff'; g.fill();
  }
  for (const sx of [-1, 1]) {
    g.beginPath(); g.ellipse(cx + sx * r * 0.52, cy + r * 0.18, r * 0.13, r * 0.075, 0, 0, Math.PI * 2);
    g.fillStyle = C.blush; g.fill();
  }
  if (expr === 'happy') {
    const m = mapPts(bezPts([-0.22, 0.27], [[[-0.12, 0.48], [0.14, 0.48], [0.24, 0.26]], [[0.08, 0.31], [-0.08, 0.31], [-0.22, 0.27]]]), cx, cy, r);
    fillPts(g, m, '#7a3038');
    taperRing(g, m, base * 0.55);
  } else {
    taperLine(g, mapPts(curve3([[-0.26, 0.3], [0.02, 0.42], [0.3, 0.24]]), cx, cy, r), r * 0.06);
  }
}

// Twist body: teal storyteller jacket with lapels, cream shirt, golden-orange tie, gear pin,
// navy trousers, rim-lit stick limbs; 'stand' holds up a glowing lightbulb-key.
function twistBody(g, cx, top, r, pose = 'stand') {
  const base = r * 0.05, lw = r * 0.085;
  const P = (x, y) => [cx + x * r, top + y * r];
  if (pose === 'sit') {
    rimLimb(g, [P(-0.25, 1.22), P(0.45, 1.42), P(1.15, 1.5)], lw);
    rimLimb(g, [P(0.2, 1.24), P(0.85, 1.36), P(1.45, 1.42)], lw);
    rimLimb(g, [P(-0.5, 0.35), P(-0.95, 0.85), P(-1.1, 1.35)], lw * 0.95);
    rimLimb(g, [P(0.5, 0.35), P(0.95, 0.85), P(1.1, 1.3)], lw * 0.95);
  } else {
    rimLimb(g, [P(-0.2, 1.2), P(-0.24, 1.75)], lw);
    rimLimb(g, [P(0.2, 1.2), P(0.24, 1.75)], lw);
    rimLimb(g, [P(0.5, 0.35), P(0.72, 0.8), P(0.62, 1.2)], lw * 0.95);
  }
  const torso = mapPts(bezPts([0, 0], [
    [[0.42, 0], [0.62, 0.55], [0.58, 1.0]], [[0.56, 1.25], [0.3, 1.32], [0, 1.32]],
    [[-0.3, 1.32], [-0.56, 1.25], [-0.58, 1.0]], [[-0.62, 0.55], [-0.42, 0], [0, 0]],
  ]), cx, top, r);
  fillPts(g, torso, C.teal);
  g.save();
  g.beginPath(); torso.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
  g.fillStyle = C.tealDark; g.fillRect(cx + r * 0.18, top, r, r * 1.4);
  g.fillStyle = C.navy; g.fillRect(cx - r, top + r * 1.02, 2 * r, r * 0.4);
  g.restore();
  fillPts(g, [P(-0.22, 0.0), P(0.22, 0.0), P(0, 0.62)], C.cream);
  const tie = [P(-0.06, 0.06), P(0.06, 0.06), P(0.09, 0.5), P(0, 0.6), P(-0.09, 0.5)];
  fillPts(g, tie, '#f59e2d');
  taperRing(g, tie, base * 0.45);
  for (const sx of [-1, 1]) {
    const lap = [P(sx * 0.22, 0.0), P(sx * 0.02, 0.64), P(sx * 0.3, 0.42), P(sx * 0.38, 0.12)];
    fillPts(g, lap, sx < 0 ? '#2aa3a0' : '#12585a');
    taperRing(g, lap, base * 0.45);
  }
  const [gx, gy] = P(0.3, 0.36), gr = r * 0.06;
  g.fillStyle = C.flame;
  for (let k = 0; k < 8; k++) { g.save(); g.translate(gx, gy); g.rotate((k * Math.PI) / 4); g.fillRect(-gr * 0.25, -gr * 1.35, gr * 0.5, gr * 0.6); g.restore(); }
  g.beginPath(); g.arc(gx, gy, gr, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(gx, gy, gr * 0.4, 0, Math.PI * 2); g.fillStyle = C.tealDark; g.fill();
  taperRing(g, torso, base);
  if (pose !== 'sit') {
    rimLimb(g, [P(-0.5, 0.32), P(-1.15, 0.38), P(-1.32, -0.38)], lw * 0.95);
    const [bx, by] = P(-1.34, -0.6);
    const glow = g.createRadialGradient(bx, by, 0, bx, by, r * 0.5);
    glow.addColorStop(0, 'rgba(255,236,150,0.85)'); glow.addColorStop(1, 'rgba(255,236,150,0)');
    g.fillStyle = glow; g.fillRect(bx - r * 0.5, by - r * 0.5, r, r);
    g.fillStyle = '#c9973c';
    g.fillRect(bx - r * 0.035, by + r * 0.1, r * 0.07, r * 0.26);
    g.fillRect(bx, by + r * 0.26, r * 0.1, r * 0.045);
    const bulb = ellipsePts(bx, by, r * 0.12, r * 0.14, 60);
    fillPts(g, bulb, C.flameHot);
    taperRing(g, bulb, base * 0.5);
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI * (0.15 + k * 0.17);
      const pt = (d) => [bx + Math.cos(a) * r * d, by + Math.sin(a) * r * d];
      taperLine(g, [pt(0.2), pt(0.26), pt(0.32)], r * 0.035, C.flame);
    }
  }
}

// Hand-painted cel-shaded leaf cluster (lush 3-tone Ghibli/anime foliage)
function drawLeafCluster(g, cx, cy, count, radius, seed) {
  const r = rng(seed);
  // lush shadowed foliage mass behind the individual leaves so canopy reads dense, not sparse
  for (let b = 0; b < 7; b++) {
    const ba = (b / 7) * Math.PI * 2 + r() * 0.5;
    const bd = radius * (0.18 + r() * 0.34);
    g.beginPath();
    g.ellipse(cx + Math.cos(ba) * bd * 1.15, cy + Math.sin(ba) * bd * 0.65, radius * 0.44, radius * 0.3, 0, 0, Math.PI * 2);
    g.fillStyle = b < 4 ? C.canopyDark : C.canopyMid;
    g.fill();
  }
  const leaves = [];
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.pow(r(), 0.65) * radius;
    const lx = cx + Math.cos(a) * d * 1.18;
    const ly = cy + Math.sin(a) * d * 0.72;
    const ang = -1.1 + r() * 2.2 + (lx - cx) * 0.0018;
    const len = 46 + r() * 44;
    const shadeIdx = ly < cy - radius * 0.06 && lx < cx + radius * 0.32 ? 2 : ly > cy + radius * 0.14 ? 0 : 1;
    leaves.push({ lx, ly, ang, len, shadeIdx });
  }
  leaves.sort((a, b) => a.shadeIdx - b.shadeIdx);
  const cols = [C.canopyDark, C.canopyMid, C.canopyLit];
  for (const lf of leaves) {
    g.save();
    g.translate(lf.lx, lf.ly);
    g.rotate(lf.ang);
    g.beginPath();
    g.moveTo(-lf.len * 0.55, 0);
    g.quadraticCurveTo(0, -lf.len * 0.4, lf.len * 0.58, 0);
    g.quadraticCurveTo(0, lf.len * 0.4, -lf.len * 0.55, 0);
    g.closePath();
    g.fillStyle = cols[lf.shadeIdx];
    g.fill();
    g.lineWidth = 3.0;
    g.strokeStyle = C.ink;
    g.stroke();
    // center vein
    g.beginPath();
    g.moveTo(-lf.len * 0.35, 0);
    g.lineTo(lf.len * 0.32, 0);
    g.lineWidth = 1.5;
    g.strokeStyle = 'rgba(43,35,44,0.42)';
    g.stroke();
    g.restore();
  }
}

// Luminous azure anime sky + soft horizontal painted cumulus clouds
function animeSky(g, W, H, horizonY) {
  const gr = g.createLinearGradient(0, 0, 0, horizonY);
  gr.addColorStop(0, C.skyTop);
  gr.addColorStop(0.55, C.skyMid);
  gr.addColorStop(1, C.skyHorizon);
  g.fillStyle = gr;
  g.fillRect(0, 0, W, horizonY);

  // soft wispy painterly cloud streaks near the horizon
  const r = rng(42);
  for (let i = 0; i < 14; i++) {
    const x = r() * W, y = horizonY * (0.42 + r() * 0.5);
    const rw = 110 + r() * 210, rh = 10 + r() * 18;
    for (let k = -2; k <= 2; k++) {
      const puff = 1 - Math.abs(k) * 0.22;
      g.fillStyle = 'rgba(255,255,255,0.45)';
      g.beginPath();
      g.ellipse(x + k * rw * 0.28, y + (Math.abs(k) % 2) * 4, rw * 0.36 * puff, rh * puff, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,0.72)';
    g.beginPath();
    g.ellipse(x, y - rh * 0.2, rw * 0.55, rh * 0.55, 0, 0, Math.PI * 2);
    g.fill();
  }
}

function vignette(g, W, H, a = 0.24) {
  const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.38, W / 2, H / 2, Math.max(W, H) * 0.76);
  v.addColorStop(0, 'rgba(43,35,44,0)');
  v.addColorStop(1, `rgba(43,35,44,${a})`);
  g.fillStyle = v;
  g.fillRect(0, 0, W, H);
}

// Bold wordmark or caption with thick #2b232c outline + crisp drop shadow
function wordmark(g, text, cx, y, size, fill = C.cream, hinge = -1, strokeRatio = 0.22) {
  g.font = `${size}px "Archivo Black"`;
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  g.lineJoin = 'round';
  const ws = [...text].map((ch) => g.measureText(ch).width);
  const total = ws.reduce((a, b) => a + b, 0);
  const draw = (pass) => {
    let x = cx - total / 2;
    [...text].forEach((ch, i) => {
      g.save();
      g.translate(x + ws[i] / 2, y - size * 0.36);
      if (i === hinge) g.rotate(-0.16);
      g.translate(-ws[i] / 2, size * 0.36);
      if (pass === 0) {
        g.strokeStyle = 'rgba(43,35,44,0.45)';
        g.lineWidth = size * (strokeRatio + 0.04);
        g.strokeText(ch, 0, size * 0.08);
        g.strokeStyle = C.ink;
        g.lineWidth = size * strokeRatio;
        g.strokeText(ch, 0, 0);
      } else {
        g.fillStyle = i === hinge ? C.flame : fill;
        g.fillText(ch, 0, 0);
      }
      g.restore();
      x += ws[i];
    });
  };
  draw(0);
  draw(1);
}

mkdirSync(here, { recursive: true });

// 1-2. Avatar 800x800 (00_clean_base) and watermark 150x150 (that avatar in an even ink ring) are LOCKED, user-approved.
// They are loaded, never redrawn, so running this script cannot overwrite them.
const avatarImg = await loadImage(join(here, 'avatar-800.png'));
console.log('kept avatar-800.png and watermark-150.png (locked)');
// circular avatar emblem with a tapered ink ring
function avatarBadge(g, cx, cy, rad) {
  g.save();
  g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.clip();
  g.drawImage(avatarImg, cx - rad, cy - rad, rad * 2, rad * 2);
  g.restore();
  taperRing(g, ellipsePts(cx, cy, rad, rad, 140), rad * 0.07);
}

// 3. Mascot, transparent, full body
{
  const c = createCanvas(900, 1400), g = c.getContext('2d');
  twistBody(g, 450, 800, 250, 'stand');
  twistHead(g, 450, 585, 250, 'calm');
  out('mascot-twist.png', c);
}

// 4. Banner 2560x1440 (safe center 1546x423: x 507..2053, y 508..931)
{
  const W = 2560, H = 1440, c = createCanvas(W, H), g = c.getContext('2d');
  animeSky(g, W, H, 960);
  // sparkling turquoise ocean strip
  const sea = g.createLinearGradient(0, 910, 0, 1020);
  sea.addColorStop(0, C.seaDeep);
  sea.addColorStop(0.55, C.sea);
  sea.addColorStop(1, '#9be8f2');
  g.fillStyle = sea;
  g.fillRect(0, 910, W, 110);
  // sunlit sand/meadow foreground
  const gnd = g.createLinearGradient(0, 1010, 0, H);
  gnd.addColorStop(0, C.sand);
  gnd.addColorStop(1, C.sandDark);
  g.fillStyle = gnd;
  g.fillRect(0, 1010, W, H - 1010);
  // framing painted cel leaf canopies on left and right edges
  drawLeafCluster(g, 190, 220, 75, 360, 11);
  drawLeafCluster(g, 2380, 220, 75, 360, 17);
  drawLeafCluster(g, 380, 80, 45, 240, 19);
  drawLeafCluster(g, 2180, 90, 45, 240, 23);
  vignette(g, W, H, 0.22);
  // safe area centerpiece
  avatarBadge(g, 690, 740, 150);
  wordmark(g, 'FACTWIST', 1440, 780, 192, C.ivory, 3, 0.2);
  g.font = 'bold 62px "Nunito"';
  g.textAlign = 'center';
  g.fillStyle = C.ink;
  g.fillText('True stories with a twist.', 1440, 882);
  out('banner-2560x1440.png', c);
}

// 5. Short frame reference 1080x1920 — Painted Cel 2.5D showcase (canopy + turquoise sea + sunlit sand + sitting Twist + lower-center caption)
{
  const W = 1080, H = 1920, c = createCanvas(W, H), g = c.getContext('2d');
  // Sky + clouds
  animeSky(g, W, H, 920);
  // Vivid turquoise ocean horizon band
  const sea = g.createLinearGradient(0, 880, 0, 1030);
  sea.addColorStop(0, C.seaDeep);
  sea.addColorStop(0.55, C.sea);
  sea.addColorStop(0.92, '#7ce4f0');
  sea.addColorStop(1, '#ffffff');
  g.fillStyle = sea;
  g.fillRect(0, 880, W, 150);

  // Soft painterly sunlit sand beach
  const sand = g.createLinearGradient(0, 1020, 0, H);
  sand.addColorStop(0, '#f3dfa4');
  sand.addColorStop(0.55, C.sand);
  sand.addColorStop(1, '#d8b772');
  g.fillStyle = sand;
  g.fillRect(0, 1020, W, H - 1020);
  // painterly sand brush strokes + dappled canopy shadow
  const rs = rng(77);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = i % 2 ? 'rgba(255,248,220,0.22)' : 'rgba(176,136,74,0.16)';
    g.beginPath();
    g.ellipse(rs() * W, 1040 + rs() * 860, 70 + rs() * 140, 10 + rs() * 24, 0, 0, Math.PI * 2);
    g.fill();
  }
  // dappled tree shadow on sand
  g.fillStyle = 'rgba(116,96,68,0.24)';
  g.beginPath();
  g.ellipse(380, 1490, 420, 115, -0.05, 0, Math.PI * 2);
  g.fill();

  // Curved organic cel-shaded tree trunk arching up left edge
  g.beginPath();
  g.moveTo(-20, 1280);
  g.quadraticCurveTo(95, 920, 110, 420);
  g.quadraticCurveTo(360, 220, 860, 40);
  g.lineTo(740, -40);
  g.quadraticCurveTo(280, 140, 215, 450);
  g.quadraticCurveTo(195, 960, 285, 1320);
  g.closePath();
  g.fillStyle = C.bark;
  g.fill();
  g.save();
  g.clip();
  // warm sunlit left edge
  g.fillStyle = C.barkLit;
  g.fillRect(-20, -40, 145, 1400);
  // shadow right edge
  g.fillStyle = C.barkDark;
  g.fillRect(190, 240, 140, 1120);
  g.restore();
  g.lineWidth = 10;
  g.strokeStyle = C.ink;
  g.stroke();

  // Lush layered 3-tone painted leaf canopy framing the top third + golden fruit accents
  drawLeafCluster(g, 240, 210, 85, 320, 301);
  drawLeafCluster(g, 620, 240, 95, 360, 302);
  drawLeafCluster(g, 920, 320, 65, 280, 303);
  for (const [fx, fy, fr] of [[240, 245, 24], [470, 330, 25], [720, 385, 26], [890, 145, 23], [140, 1400, 28]]) {
    g.beginPath(); g.arc(fx, fy, fr, 0, Math.PI * 2);
    g.fillStyle = '#e7e44c'; g.fill();
    g.beginPath(); g.arc(fx - fr * 0.25, fy - fr * 0.25, fr * 0.45, 0, Math.PI * 2);
    g.fillStyle = '#ffffb5'; g.fill();
    g.beginPath(); g.arc(fx, fy, fr, 0, Math.PI * 2);
    g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
  }

  // Scattered small fallen leaves on the sand
  for (const [lx, ly, ang] of [[620, 1280, 0.2], [930, 1340, -0.15], [305, 1245, 0.35], [880, 1520, -0.4]]) {
    g.save(); g.translate(lx, ly); g.rotate(ang);
    g.beginPath(); g.ellipse(0, 0, 22, 7, 0, 0, Math.PI * 2);
    g.fillStyle = C.canopyLit; g.fill();
    g.lineWidth = 3; g.strokeStyle = C.ink; g.stroke();
    g.restore();
  }

  // Ground contact shadow + sitting/lounging Twist in the crisp center
  g.beginPath();
  g.ellipse(520, 1455, 195, 42, 0, 0, Math.PI * 2);
  g.fillStyle = 'rgba(43,35,44,0.24)';
  g.fill();
  twistBody(g, 480, 1215, 140, 'sit');
  twistHead(g, 470, 1090, 140, 'happy');

  // Creamy soft foreground bokeh wash along bottom 18% (mimicking shallow DoF)
  const bokeh = g.createLinearGradient(0, H * 0.78, 0, H);
  bokeh.addColorStop(0, 'rgba(235,208,140,0)');
  bokeh.addColorStop(0.55, 'rgba(232,202,132,0.34)');
  bokeh.addColorStop(1, 'rgba(220,188,118,0.68)');
  g.fillStyle = bokeh;
  g.fillRect(0, H * 0.78, W, H * 0.22);

  vignette(g, W, H, 0.2);

  // Lower-center bold punchy caption (67% down from top, 1-3 words, white + heavy #2b232c outline + drop shadow)
  wordmark(g, 'turned it', W / 2, 1345, 122, '#ffffff', -1, 0.22);

  // Subtle corner brand mark
  avatarBadge(g, 92, 128, 44);
  g.font = '38px "Archivo Black"';
  g.textAlign = 'left';
  g.strokeStyle = C.ink;
  g.lineWidth = 9;
  g.strokeText('FACTWIST', 142, 142);
  g.fillStyle = C.ivory;
  g.fillText('FACTWIST', 142, 142);

  out('short-frame-1080x1920.png', c);
}

// 6. Palette card
{
  const sw = [
    ['Ink', C.ink], ['Ivory', C.ivory], ['Sky Azure', C.skyTop], ['Sky Cyan', C.skyMid],
    ['Canopy', C.canopyMid], ['Sunlit Sand', C.sand], ['Teal', C.teal], ['Tangerine', C.tangerine],
    ['Flame Gold', C.flame], ['Navy Cutaway', C.navy],
  ];
  const c = createCanvas(2000, 420), g = c.getContext('2d');
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, 2000, 420);
  sw.forEach(([n, hex], i) => {
    const x = 20 + i * 197;
    g.fillStyle = hex;
    g.fillRect(x, 20, 180, 260);
    g.strokeStyle = C.ink;
    g.lineWidth = 4;
    g.strokeRect(x, 20, 180, 260);
    g.fillStyle = C.ink;
    g.textAlign = 'left';
    g.font = '26px "Archivo Black"';
    g.fillText(n, x, 330);
    g.font = '25px "Nunito"';
    g.fillText(hex, x, 370);
  });
  out('palette.png', c);
}

writeFileSync(
  join(here, 'brand-tokens.json'),
  JSON.stringify(
    {
      name: 'Factwist',
      handle: '@Factwist',
      direction: 'Painted Cel 2.5D Diorama (v2)',
      tagline: 'True stories with a twist.',
      mascot: 'Twist',
      colors: C,
      lightingMoods: {
        DAY: { skyTop: C.skyTop, skyMid: C.skyMid, skyHorizon: C.skyHorizon, key: '#fff4d8', shadow: '#6892b8' },
        SUNSET: { skyTop: '#8f4f78', skyHorizon: '#ff9e4a', key: '#ffbe78', shadow: '#4a3154' },
        NIGHT: { skyTop: '#16203a', skyHorizon: '#2a3d66', key: '#ffbe55', shadow: '#182b46' },
        BLUEPRINT: { bg: C.navy, accent: C.cyanGlow, highlight: C.flame },
      },
      fonts: { display: 'Archivo Black', body: 'Nunito' },
      caption: {
        font: 'Archivo Black',
        fill: '#ffffff',
        stroke: C.ink,
        strokeWidthOfSize: 0.22,
        dropShadow: true,
        words: '1-3',
        case: 'sentence-or-lower',
        position: 'lower-center third (64-70% height)',
      },
      outline: C.ink,
      strokeStyle: '00_clean_base',
      stroke: { ink: C.ink, weight: 'thin, even all round', alternative: "01_exact_beach_taper (engine setStroke('taper'))" },
      thumbnail: { size: '1080x1920', tool: 'engine/tools/thumbnail.mjs', hook: 'Archivo Black, white, #2b232c outline, keyword in flame gold, 62-70% down', badge: 'avatar circle, top-left' },
      voice: { provider: 'elevenlabs', voiceId: 'yl2ZDV1MzN4HbQJbMihG', name: 'Alex - Upbeat, Energetic and Clear', url: 'https://elevenlabs.io/voices/yl2ZDV1MzN4HbQJbMihG', model: 'eleven_multilingual_v2' },
    },
    null,
    1
  ) + '\n'
);
console.log('wrote brand-tokens.json');
