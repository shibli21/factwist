// World for 013-pump-handle: "The Doctor Who Blamed a Water Pump".
// Four places laid out along x, each in its own group and shown only when the camera is there:
//   x = 0   : the Broad Street corner, Soho — the pump, two terraces, the side street (shots 1-4, 7, 12)
//   x = 100 : the vestry hall of St James's parish (shots 5-6)
//   x = 200 : the giant paper map with a black bar for each death (shots 8-10)
//   x = 300 : the cutaway under number 40 — cesspool, leak and well (shot 11)
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, plasterTex, brickTex, stoneTex, ironTex,
  Batch, barrel, crate, lampPost,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { W } from './camera.js';

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, u) => a + (b - a) * u;
const pop = (x) => { x = clamp01(x); return x <= 0 ? 0.0001 : smooth(x) * (1 + 0.3 * Math.sin(Math.PI * x)); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const blinkAt = (t, p = 2.9, o = 1.3) => Math.abs((t % p) - o) < 0.07;
const _tc = new Map();
const once = (k, f) => { if (!_tc.has(k)) _tc.set(k, f()); return _tc.get(k); };
const label = (lines, o = {}) => toonMap(signTex(lines, { worn: false, ...o }));

// A box whose texture is laid out in metres (the kit's brick, plaster and my street textures repeat every 2 m)
function wbox(B, mat, w, h, d, x, y, z, o = {}) {
  const g = new THREE.BoxGeometry(w, h, d);
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const px = p.getX(i) + x, py = p.getY(i) + y, pz = p.getZ(i) + z;
    if (Math.abs(n.getX(i)) > 0.5) uv.setXY(i, pz, py);
    else if (Math.abs(n.getY(i)) > 0.5) uv.setXY(i, px, pz);
    else uv.setXY(i, px, py);
  }
  const m = new THREE.Matrix4().makeTranslation(x, y, z);
  if (o.M) m.premultiply(o.M);
  if (!o.noEdge) B.edge(g, m);
  B.add(g, mat, m);
  if (o.hull) B.add(new THREE.BoxGeometry(w + 2 * o.hull, h + 2 * o.hull, d + 2 * o.hull), hullMat, m);
}

// ---- textures -------------------------------------------------------------------
function settTex() {
  return once('sett', () => tex(512, 512, (c, w, h) => {
    const r = rng(5);
    c.fillStyle = '#5d5a66'; c.fillRect(0, 0, w, h);
    const rows = 10, cols = 6, rh = h / rows, cw = w / cols;
    for (let j = 0; j < rows; j++) {
      const off = (j % 2) * cw * 0.5;
      for (let i = -1; i <= cols; i++) {
        c.fillStyle = ['#a39a8c', '#8e8c9c', '#b0a591', '#8494a0', '#9c9088'][Math.floor(r() * 5)];
        c.beginPath(); c.roundRect(i * cw + off + 3, j * rh + 3, cw - 6, rh - 6, 9); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.14)';
        c.beginPath(); c.roundRect(i * cw + off + 7, j * rh + 6, cw - 20, rh * 0.28, 6); c.fill();
      }
    }
  }, [0.5, 0.5]));
}
function flagTex() {
  return once('flag', () => tex(512, 512, (c, w, h) => {
    const r = rng(8);
    c.fillStyle = '#6f6a72'; c.fillRect(0, 0, w, h);
    const rows = 3, cols = 2, rh = h / rows, cw = w / cols;
    for (let j = 0; j < rows; j++) {
      const off = (j % 2) * cw * 0.5;
      for (let i = -1; i <= cols; i++) {
        c.fillStyle = ['#c9c0ac', '#bdb6a8', '#d2c8b0', '#b8b4ae'][Math.floor(r() * 4)];
        c.fillRect(i * cw + off + 3, j * rh + 3, cw - 6, rh - 6);
      }
    }
    wear(c, w, h, r, { stains: 6, chips: 6, scratches: 5 });
  }, [0.5, 0.5]));
}
function slateTex() {
  return once('slate', () => tex(256, 256, (c, w, h) => {
    const r = rng(12);
    c.fillStyle = '#4f5a6c'; c.fillRect(0, 0, w, h);
    for (let j = 0; j < 8; j++) for (let i = -1; i < 7; i++) {
      c.fillStyle = ['#5d6a80', '#566278', '#66728a'][Math.floor(r() * 3)];
      c.fillRect(i * 40 + (j % 2) * 20 + 2, j * 32 + 2, 36, 28);
    }
  }, [3, 4]));
}
function shutterTex(col) {
  return once('sh' + col, () => tex(64, 128, (c, w, h) => {
    c.fillStyle = col; c.fillRect(0, 0, w, h);
    for (let y = 12; y < h - 8; y += 9) { c.fillStyle = shade(col, -0.1); c.fillRect(8, y, w - 16, 4); c.fillStyle = shade(col, 0.1); c.fillRect(8, y + 4, w - 16, 2); }
    c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(2, 2, w - 4, h - 4);
  }));
}
function hazeWindowTex() {
  return once('hazewin', () => tex(512, 600, (c, w, h) => {
    const r = rng(4);
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#e6dd62'); g.addColorStop(0.6, '#c9cf5a'); g.addColorStop(1, '#a9b85a');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(240,236,150,0.5)'; c.beginPath(); c.ellipse(r() * w, r() * h * 0.6, 90 + r() * 80, 26 + r() * 20, 0, 0, TAU); c.fill(); }
    c.fillStyle = '#5f6a52';
    let x = -10;
    while (x < w) { const bw = 60 + r() * 70, bh = 120 + r() * 110; c.fillRect(x, h - bh, bw, bh); c.fillRect(x + bw * 0.6, h - bh - 46, 22, 46); c.fillRect(x + bw * 0.6 + 3, h - bh - 62, 7, 16); x += bw + 4; }
  }));
}
function portraitTex() {
  return once('portrait', () => tex(256, 320, (c, w, h) => {
    c.fillStyle = '#2f4a4a'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#7a2f3a'; c.beginPath(); c.ellipse(128, 300, 80, 110, 0, 0, TAU); c.fill();
    c.fillStyle = '#f4ecd8'; c.beginPath(); c.arc(128, 130, 58, 0, TAU); c.fill();
    c.fillStyle = '#d9d0c0'; c.beginPath(); c.ellipse(128, 86, 60, 26, 0, Math.PI, TAU); c.fill();
    c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(128, 130, 58, 0, TAU); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.arc(108, 128, 6, 0, TAU); c.arc(148, 128, 6, 0, TAU); c.fill();
    c.lineWidth = 4; c.beginPath(); c.moveTo(108, 158); c.lineTo(148, 158); c.stroke();
  }));
}
// text set at one size, for the open report and the list
function pageTex(key, lines, o = {}) {
  const { w = 600, h = 800, bg = '#fbf4dc', fg = INK, size = 60, font = 'Georgia', rule = false, top = 0.5 } = o;
  return once('page' + key, () => tex(w, h, (c) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(43,35,44,0.55)'; c.lineWidth = 5; c.strokeRect(22, 22, w - 44, h - 44);
    c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
    const lh = size * 1.28, y0 = h * top - ((lines.length - 1) * lh) / 2;
    lines.forEach((s, i) => {
      const big = s.startsWith('*'), txt = big ? s.slice(1) : s;
      let fs = big ? size * 1.5 : size;
      c.font = `bold ${fs}px ${font}`;
      const mw = c.measureText(txt).width;
      if (mw > w - 90) { fs *= (w - 90) / mw; c.font = `bold ${fs}px ${font}`; }
      c.fillText(txt, w / 2, y0 + i * lh);
    });
    if (rule) { c.fillRect(w * 0.3, h * 0.2, w * 0.4, 5); c.fillRect(w * 0.3, h * 0.8, w * 0.4, 5); }
  }));
}
function listTex() {
  return once('list', () => tex(128, 384, (c, w, h) => {
    c.fillStyle = '#fbf4dc'; c.fillRect(0, 0, w, h);
    c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6);
    for (let y = 30; y < h - 16; y += 26) {
      c.lineWidth = 5; c.strokeStyle = 'rgba(43,35,44,0.75)'; c.beginPath(); c.moveTo(34, y); c.lineTo(w - 16, y); c.stroke();
      c.strokeStyle = '#c9412f'; c.lineWidth = 5; c.beginPath(); c.moveTo(10, y - 4); c.lineTo(16, y + 4); c.lineTo(26, y - 9); c.stroke();
    }
  }));
}
function earthTex() {
  return once('earth', () => tex(1024, 512, (c, w, h) => {
    const r = rng(41);
    c.fillStyle = '#3d5682'; c.fillRect(0, 0, w, h);
    const bands = ['#46608e', '#3a527c', '#4d6896', '#35496f', '#405a86'];
    for (let j = 0; j < 9; j++) {
      c.fillStyle = bands[j % 5];
      c.beginPath(); c.moveTo(0, j * 60 + 20);
      for (let x = 0; x <= w; x += 64) c.lineTo(x, j * 60 + 20 + Math.sin(x * 0.012 + j * 1.7) * 12 + (r() - 0.5) * 8);
      c.lineTo(w, j * 60 + 70); c.lineTo(0, j * 60 + 70); c.closePath(); c.fill();
    }
    for (let i = 0; i < 160; i++) { c.fillStyle = i % 2 ? 'rgba(180,205,235,0.22)' : 'rgba(20,30,60,0.22)'; c.beginPath(); c.ellipse(r() * w, r() * h, 3 + r() * 9, 2 + r() * 5, r() * 3, 0, TAU); c.fill(); }
  }));
}

// ---- the map ----------------------------------------------------------------------
// Map coordinates are metres from the toy pump: x right, z toward the camera. The sheet spans x -9..9, z -12..10.
const STREETS = [
  [-9, 0, 9, 0], [-9, -4.6, 9, -4.6], [-9, 4.2, 9, 4.2], [-9, -9, 9, -9], [-9, 8.2, 9, 8.2],
  [-5.2, -12, -5.2, 10], [4.8, -12, 4.8, 10], [1.2, -12, 1.2, 0], [-0.9, 0, -0.9, 10],
];
const BREW = [1.65, -4.15, 4.35, -0.45], WORK = [-4.75, -8.55, 0.75, -5.05]; // the two blocks with no bars: x0, z0, x1, z1
function mapTex() {
  return once('map', () => tex(1024, 1252, (c, w, h) => {
    const S = w / 18, r = rng(3), P = (x, z) => [(x + 9) * S, (z + 12) * S];
    c.fillStyle = '#ead9b0'; c.fillRect(0, 0, w, h);
    // blocks: faint building plots
    c.strokeStyle = 'rgba(120,90,60,0.28)'; c.lineWidth = 2;
    for (let i = 0; i < 170; i++) { const x = r() * w, y = r() * h, a = 20 + r() * 40, b = 20 + r() * 40; c.strokeRect(x, y, a, b); }
    c.lineCap = 'butt';
    for (const pass of [0, 1]) for (const [x0, z0, x1, z1] of STREETS) {
      c.strokeStyle = pass ? '#fdf8ea' : INK; c.lineWidth = 0.9 * S + (pass ? 0 : 7);
      c.beginPath(); c.moveTo(...P(x0, z0)); c.lineTo(...P(x1, z1)); c.stroke();
    }
    c.fillStyle = 'rgba(43,35,44,0.8)'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${0.42 * S}px Georgia`;
    c.fillText('B R O A D   S T R E E T', ...P(-3.1, 0.02));
    c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(12, 12, w - 24, h - 24);
    c.lineWidth = 3; c.strokeRect(26, 26, w - 52, h - 52);
    wear(c, w, h, r, { stains: 5, chips: 0, scratches: 0, light: '253,248,234' });
  }));
}
function distSeg(x, z, [x0, z0, x1, z1]) {
  const dx = x1 - x0, dz = z1 - z0, u = clamp01(((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz));
  return Math.hypot(x - x0 - u * dx, z - z0 - u * dz);
}
function barPiles() {
  const r = rng(54), piles = [];
  const inside = (x, z, R, m = 0) => x > R[0] - m && x < R[2] + m && z > R[1] - m && z < R[3] + m;
  for (const S of STREETS) {
    const [x0, z0, x1, z1] = S, len = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / len, dz = (z1 - z0) / len;
    for (let s = 0.7; s < len - 0.4; s += 0.86) for (const side of [-1, 1]) {
      const x = x0 + dx * s - dz * side * 0.8, z = z0 + dz * s + dx * side * 0.8;
      if (Math.abs(x) > 8.5 || z < -11.4 || z > 9.4) continue;
      if (STREETS.some((q) => q !== S && distSeg(x, z, q) < 0.75)) continue;
      const d = Math.hypot(x, z);
      if (d < 1.0 || inside(x, z, BREW, 0.06) || inside(x, z, WORK, 0.06)) continue;
      let n = Math.round(11 * Math.exp(-d / 2.7) + (r() - 0.35) * 1.6);
      if (inside(x, z, WORK, 1.9)) n = Math.max(n, 2 + Math.floor(r() * 3)); // the ring round the workhouse
      if (n < 1) continue;
      piles.push({ x, z, n: Math.min(n, 11), ry: dz === 0 ? Math.PI / 2 : 0 });
    }
  }
  return piles;
}

// ---- props ------------------------------------------------------------------------
// The cast-iron street pump. Origin at the foot of the column; spout toward +z, handle on the +x side.
function makePump(o = {}) {
  const g = new THREE.Group(), B = new Batch();
  const iron = toonMap(ironTex('#3f7566', 3)), ironD = '#2c5248', stone = toonMap(stoneTex('#bdb5a3', 4, [1, 1]));
  if (o.base !== false) {
    B.box(stone, 1.6, 0.16, 1.6, 0, 0.08, 0.2, { hull: 0.02 });
    B.box(stone, 0.72, 0.3, 0.46, 0, 0.31, 0.62, { hull: 0.02 });
    B.box(flat('#5fb6dc'), 0.58, 0.02, 0.32, 0, 0.47, 0.62, { noEdge: true });
  }
  B.cyl(ironD, 0.3, 0.35, 0.34, 0, 0.33, 0, { hull: 0.025, seg: 16 });
  B.cyl(iron, 0.2, 0.24, 1.5, 0, 1.2, 0, { hull: 0.025, seg: 16 });
  for (const y of [0.64, 1.5, 1.92]) B.cyl(ironD, 0.27, 0.27, 0.08, 0, y, 0, { seg: 16, hull: 0.015 });
  B.sph(iron, 0.27, 0, 2.0, 0, { sx: 1, sy: 0.8, sz: 1, hull: 0.025, ws: 14, hs: 9 });
  B.cyl(ironD, 0.04, 0.07, 0.22, 0, 2.28, 0, { seg: 8, hull: 0.012 });
  B.sph('#e2b852', 0.075, 0, 2.43, 0, { hull: 0.012 });
  B.cyl(ironD, 0.07, 0.09, 0.52, 0, 1.12, 0.38, { rx: Math.PI / 2 + 0.25, seg: 10, hull: 0.018 }); // spout
  B.box(ironD, 0.2, 0.24, 0.18, 0.27, 1.72, 0, { hull: 0.015 }); // handle bracket
  B.cyl('#c9ced2', 0.04, 0.04, 0.24, 0.31, 1.72, 0, { rx: Math.PI / 2, seg: 8 }); // pivot bolt
  g.add(B.build());
  const handle = new THREE.Group(), H = new Batch();
  H.box(ironD, 0.5, 0.08, 0.08, 0.23, -0.06, 0, { rz: -0.26, hull: 0.014 });
  H.box(ironD, 0.8, 0.075, 0.075, 0.67, -0.47, 0, { rz: -1.05, hull: 0.014 });
  H.sph(ironD, 0.075, 0.87, -0.82, 0, { hull: 0.012 });
  handle.add(H.build());
  handle.position.set(0.33, 1.72, 0.13);
  g.add(handle);
  return { g, handle };
}
function makeBucket(s = 1) {
  const b = new Batch();
  b.cyl('#b07a48', 0.17 * s, 0.13 * s, 0.28 * s, 0, -0.16 * s, 0, { hull: 0.014, seg: 12 });
  for (const y of [-0.07, -0.24]) b.cyl('#55606a', 0.165 * s, 0.155 * s, 0.035 * s, 0, y * s, 0, { seg: 12, noEdge: true });
  b.cyl(flat('#5fb6dc'), 0.15 * s, 0.15 * s, 0.01, 0, -0.03 * s, 0, { seg: 12, noEdge: true });
  return b.build();
}
const BRICKS = ['#c2955f', '#b27d5a', '#cba36c', '#a8765a', '#bd8a5e'];
const STUCCO = ['#efe5cf', '#e6dac0', '#f1e9d7'];
const DOORS = ['#2f6f6a', '#8a3c34', '#34558a', '#5a4a8a', '#3f6a52'];
const SHUT = ['#3f7a5c', '#3d6088', '#7a3f3a', '#56703c'];
const brickM = (c, s) => once('bm' + c + s, () => toonMap(brickTex(c, s)));
const stuccoM = (c, s) => once('sm' + c + s, () => toonMap(plasterTex(c, s)));

// One narrow London terrace house, 4 m wide, its front on the plane z = zf facing +z. Returns its windows (for shutters).
function house(B, xc, zf, o = {}) {
  const { M = null, seed = 1, dh = 0, depth = 7, lit = 0.3, chim = 1.6 } = o;
  const r = rng(seed * 7 + 3);
  const brick = BRICKS[seed % BRICKS.length], doorC = DOORS[seed % DOORS.length];
  const X = (e = {}) => (M ? { ...e, M } : e);
  const top = 8.8 + dh, trim = '#f1e8d4', bm = brickM(brick, (seed % 4) + 1);
  wbox(B, bm, 4, top - 3.4, depth, xc, (top + 2.8) / 2, zf - depth / 2, X({ hull: 0.05 }));
  wbox(B, stuccoM(STUCCO[seed % 3], (seed % 5) + 1), 4, 3.1, depth, xc, 1.55, zf - depth / 2, X({ hull: 0.05 }));
  B.box(trim, 4.06, 0.2, 0.2, xc, 3.1, zf + 0.06, X());
  B.box(trim, 4.1, 0.24, 0.3, xc, top - 0.62, zf + 0.1, X({ hull: 0.02 }));
  wbox(B, bm, 4, 0.3, 0.3, xc, top - 0.15, zf - 0.15, X({ noEdge: true }));
  B.box(trim, 4.06, 0.1, 0.4, xc, top + 0.03, zf - 0.15, X());
  B.box(toonMap(slateTex()), 3.9, 0.08, depth - 0.3, xc, top - 0.28, zf - depth / 2 - 0.1, X({ noEdge: true }));
  wbox(B, brickM('#9a6a52', 2), 1.3, 1.5, 0.6, xc + chim, top + 0.45, zf - 2.6, X({ hull: 0.04 }));
  B.box(trim, 1.42, 0.12, 0.72, xc + chim, top + 1.24, zf - 2.6, X());
  for (const dx of [-0.4, 0, 0.4]) B.cyl('#cf6f44', 0.1, 0.13, 0.4, xc + chim + dx, top + 1.5, zf - 2.6, X({ seg: 8, hull: 0.015 }));
  const wins = [];
  const win = (wx, y, w, h) => {
    const x = xc + wx, k = r();
    B.plane(flat(INK), w + 0.14, h + 0.14, x, y + h / 2, zf + 0.012, X());
    B.plane(flat(k < lit ? '#f7d27e' : k < 0.7 ? '#6a7c92' : '#48546a'), w, h, x, y + h / 2, zf + 0.022, X());
    B.box(trim, 0.05, h, 0.03, x, y + h / 2, zf + 0.03, X({ noEdge: true }));
    B.box(trim, w, 0.05, 0.03, x, y + h / 2, zf + 0.03, X({ noEdge: true }));
    B.box(trim, w + 0.3, 0.1, 0.22, x, y - 0.05, zf + 0.08, X());
    B.box(trim, w + 0.24, 0.16, 0.06, x, y + h + 0.1, zf + 0.02, X({ noEdge: true }));
    wins.push({ x, y, w, h });
  };
  win(-0.95, 4.0, 0.9, 1.5); win(0.95, 4.0, 0.9, 1.5); win(-0.95, 6.5, 0.9, 1.2); win(0.95, 6.5, 0.9, 1.2); win(0.85, 0.95, 1.2, 1.6);
  const dx = xc - 1.1;
  B.box(doorC, 1.0, 2.25, 0.08, dx, 1.125, zf + 0.03, X({ hull: 0.012 }));
  for (const [px, py, ph] of [[-0.24, 1.6, 0.9], [0.24, 1.6, 0.9], [-0.24, 0.6, 0.7], [0.24, 0.6, 0.7]]) B.box(shade(doorC, 0.09), 0.36, ph, 0.03, dx + px, py, zf + 0.08, X({ noEdge: true }));
  B.sph('#e2b852', 0.05, dx + 0.38, 1.1, zf + 0.13, X());
  B.plane(flat('#f7d27e'), 1.0, 0.36, dx, 2.46, zf + 0.022, X());
  for (const sg of [-1, 1]) B.box(trim, 0.14, 2.7, 0.12, dx + sg * 0.6, 1.35, zf + 0.05, X());
  B.box(trim, 1.5, 0.16, 0.2, dx, 2.76, zf + 0.07, X({ hull: 0.012 }));
  B.box(toonMap(stoneTex('#bdb5a3', 4, [1, 1])), 1.4, 0.14, 0.5, dx, 0.07, zf + 0.25, X());
  return { wins, shut: SHUT[seed % SHUT.length], top };
}
function staticShutters(B, h, zf, M, seed, closedP = 0.7) {
  const r = rng(seed * 13 + 1), mat = toonMap(shutterTex(h.shut)), X = (e = {}) => (M ? { ...e, M } : e);
  for (const q of h.wins) {
    const closed = r() < closedP;
    for (const sg of [-1, 1]) B.box(mat, q.w / 2 - 0.01, q.h, 0.05, q.x + sg * (closed ? q.w / 4 : q.w * 0.75), q.y + q.h / 2, zf + 0.07, X({ noEdge: true }));
  }
}
function plaque(parent, lines, w, h, x, y, z, o = {}) {
  const p = new THREE.Group(), b = new Batch();
  b.box(flat(INK), w + 0.1, h + 0.1, 0.05, 0, 0, 0, { noEdge: true });
  b.plane(label(lines, { w: 800, h: Math.max(80, Math.round((800 * h) / w)), bg: o.bg || '#f5be32', fg: o.fg || INK, pad: o.pad ?? 0.13 }), w, h, 0, 0, 0.03);
  p.add(b.build({ cast: false }));
  p.position.set(x, y, z);
  p.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
  parent.add(p);
  return p;
}
const showAt = (p, t, at, d = 0.25) => { const u = pop((t - at) / d); p.visible = u > 0.01; p.scale.setScalar(Math.max(u, 0.001)); };

// ---- main world builder -----------------------------------------------------------
export function buildWorld() {
  const g = new THREE.Group();
  const chars = [], anims = [];
  const place = (name) => { const p = new THREE.Group(); p.name = name; g.add(p); return p; };
  const regChar = (parent, set, x, y, z, baseYaw, fn, scale = 1) => {
    const c = makeCharacter(set);
    c.g.position.set(x, y, z);
    c.g.scale.setScalar(scale);
    parent.add(c.g);
    chars.push({ c, baseYaw, fn, parent });
    return c;
  };
  // keep a held thing upright whatever the arm does; a walker's legs must step the way he travels on screen
  const upright = (c, s, prop, tilt = 0) => { prop.rotation.z = -(c.arms[s].sh.rotation.z + c.arms[s].el.rotation.z) + tilt; };
  const stepDir = (c, dirX) => { c.body.scale.x = dirX * Math.cos(c.root.rotation.y) < 0 ? -1 : 1; };

  const sets = {
    snow: makeSet({ hair: '#3a2c26', jacket: '#34466e', tie: '#c9412f', hat: 'top', hatColor: '#2b2630', eye: 'calm', look: 0.5, seed: 11 }),
    snowIn: makeSet({ hair: '#3a2c26', jacket: '#34466e', tie: '#c9412f', eye: 'calm', look: 0.5, seed: 11 }),
    beadle: makeSet({ hair: '#6a4a30', jacket: '#9a2f3a', tie: '#e2b852', hat: 'bicorne', hatColor: '#2b2630', eye: 'wide', look: 0.7, seed: 21 }),
    pumper: makeSet({ hair: '#5a3c28', jacket: '#6f8a4a', tie: '#6f8a4a', hat: 'cap', hatColor: '#4a5a3c', eye: 'calm', look: -0.6, seed: 31 }),
    q2: makeSet({ hair: '#5a3424', jacket: '#c9703f', pattern: 'floral', eye: 'calm', look: -0.5, seed: 32 }),
    q3: makeSet({ hair: '#2f2420', jacket: '#4f8ab0', pattern: 'stripes', eye: 'happy', look: -0.4, seed: 33 }),
    q4: makeSet({ hair: '#8a5a34', jacket: '#8a5a8a', tie: '#e0b354', hat: 'bowler', hatColor: '#5a4636', eye: 'calm', look: -0.6, seed: 34 }),
    doc1: makeSet({ hair: '#d9d4c8', jacket: '#3a3848', tie: '#e9e2d0', hat: 'top', hatColor: '#2b2630', glasses: true, eye: 'stern', look: -0.4, seed: 41 }),
    doc2: makeSet({ hair: '#4a3a30', jacket: '#5a4a6a', tie: '#8a3c34', hat: 'bowler', hatColor: '#3a3440', eye: 'smug', look: 0.5, seed: 42 }),
    m1: makeSet({ hair: '#d9d4c8', jacket: '#7a2f3a', tie: '#e0b354', eye: 'happy', look: -0.4, seed: 51 }),
    m2: makeSet({ hair: '#5a3c28', jacket: '#2f6f5a', tie: '#e9e2d0', glasses: true, eye: 'smug', look: 0.3, seed: 52 }),
    m3: makeSet({ hair: '#2f2420', jacket: '#c08a2e', tie: '#7a2f3a', eye: 'happy', look: 0.4, seed: 53 }),
    m4: makeSet({ hair: '#8a5a34', jacket: '#34558a', tie: '#e0b354', eye: 'smug', look: -0.5, seed: 54 }),
    workman: makeSet({ hair: '#5a3c28', jacket: '#a8784a', tie: '#a8784a', hat: 'cap', hatColor: '#5a4a3a', eye: 'calm', look: -0.5, seed: 61 }),
    woman: makeSet({ hair: '#4a2f22', jacket: '#3f8a9a', pattern: 'floral', eye: 'wide', look: 0.6, seed: 62 }),
    pusher: makeSet({ hair: '#3a2c26', jacket: '#6a7a8a', tie: '#6a7a8a', hat: 'bowler', hatColor: '#4a4036', eye: 'calm', look: 0.5, seed: 63 }),
    brewer: makeSet({ hair: '#5a3c28', jacket: '#d9b06b', tie: '#d9b06b', hat: 'cap', hatColor: '#8a6a48', eye: 'happy', look: -0.3, seed: 71 }),
    digA: makeSet({ hair: '#5a3c28', jacket: '#5f8aa0', tie: '#5f8aa0', hat: 'cap', hatColor: '#3f5a6a', eye: 'wide', look: 0.6, seed: 81 }),
    digB: makeSet({ hair: '#2f2420', jacket: '#a8784a', tie: '#a8784a', hat: 'cap', hatColor: '#6a4a3a', eye: 'wide', look: 0.6, seed: 82 }),
    mum: makeSet({ hair: '#5a3424', jacket: '#c0566a', pattern: 'floral', eye: 'calm', look: 0.6, seed: 83 }),
  };

  // =============================================================================
  // THE CORNER (x = 0): Broad Street runs along x, the side street runs away to -z, the pump stands at the origin
  // =============================================================================
  const ST = place('street');
  const ZF = -2.4; // front of the far terrace
  const LEFT = [-2.9, -6.9, -10.9, -14.9, -18.9, -22.9], RIGHT = [7.1, 11.1, 15.1, 19.1, 23.1];
  const shutters = [];
  {
    const B = new Batch();
    wbox(B, toonMap(settTex()), 76, 0.3, 66, 0, -0.17, -4, { noEdge: true });
    const flag = toonMap(flagTex());
    for (const [x0, x1, z0, z1] of [[-32, 0.9, ZF, 1.3], [3.5, 32, ZF, 1.3], [-0.9, 0.9, -30, ZF], [3.5, 5.1, -30, ZF], [-32, 32, 9.0, 10.5]]) {
      wbox(B, flag, x1 - x0, 0.14, z1 - z0, (x0 + x1) / 2, -0.07, (z0 + z1) / 2, { hull: 0.012 });
    }
    // the far terrace, either side of the side street
    const Rm = (a) => new THREE.Matrix4().makeRotationY(a);
    [...LEFT, ...RIGHT].forEach((xc, i) => {
      const seed = i + 2, h = house(B, xc, ZF, { seed, dh: xc === 11.1 || xc === -2.9 ? 0 : [0, 0.4, -0.3][i % 3], chim: xc === 11.1 ? -1.6 : 1.6 });
      h.wins.forEach((q, k) => shutters.push({ ...q, col: h.shut, zf: ZF, fixed: xc === 7.1 && k >= 2, seed: seed * 10 + k }));
    });
    // the near terrace across Broad Street (seen in shot 7), the side street and the street ends
    const near = Rm(Math.PI);
    for (let i = -6; i <= 6; i++) { const h = house(B, i * 4, -10.5, { M: near, seed: i + 20, dh: [0.3, 0, -0.2][(i + 6) % 3] }); staticShutters(B, h, -10.5, near, i + 20, 0.72); }
    const lft = Rm(Math.PI / 2), rgt = Rm(-Math.PI / 2);
    for (let i = 0; i < 4; i++) {
      const a = house(B, 11.4 + i * 4, -0.9, { M: lft, seed: i + 40, dh: [0.2, -0.3, 0.4, 0][i] }); staticShutters(B, a, -0.9, lft, i + 40, 0.6);
      const b = house(B, -11.4 - i * 4, -5.1, { M: rgt, seed: i + 50, dh: [-0.2, 0.3, 0, 0.5][i] }); staticShutters(B, b, -5.1, rgt, i + 50, 0.6);
    }
    for (const xc of [1.1, 5.1]) { const h = house(B, xc, -25.5, { seed: 60 + Math.round(xc), dh: 0.8 }); staticShutters(B, h, -25.5, null, 61 + Math.round(xc), 0.5); }
    for (const zc of [0, 4, 8]) {
      const a = house(B, -zc, -25.0, { M: lft, seed: 70 + zc, dh: 0.6 }); staticShutters(B, a, -25.0, lft, 70 + zc, 0.6);
      const b = house(B, zc, -25.2, { M: rgt, seed: 80 + zc, dh: 0.5 }); staticShutters(B, b, -25.2, rgt, 80 + zc, 0.6);
    }
    // back rows of roofs, and a church spire
    const r = rng(77), slate = toonMap(slateTex());
    for (const sx of [-1, 1]) for (const gx of [14.1, 18.2, 22.3, 26.4]) for (const gz of [-13, -19.6, -26.2]) {
      const hh = 7.4 + r() * 2.4, x = sx * gx + (sx > 0 ? 0 : -2.0);
      wbox(B, brickM(BRICKS[Math.floor(r() * 5)], 2), 4, hh, 6.4, x, hh / 2, gz, { hull: 0.05 });
      B.box(slate, 4.1, 0.14, 6.5, x, hh + 0.07, gz, { noEdge: true });
      wbox(B, brickM('#9a6a52', 2), 1.2, 1.4, 0.6, x + 1.2, hh + 0.7, gz + 1.0, { hull: 0.04 });
      for (const d of [-0.3, 0.3]) B.cyl('#cf6f44', 0.1, 0.13, 0.4, x + 1.2 + d, hh + 1.6, gz + 1.0, { seg: 8 });
    }
    B.box(toonMap(stoneTex('#c9c0aa', 6)), 3.4, 15, 3.4, 17, 7.5, -34, { hull: 0.06 });
    B.cyl('#5d6a80', 0, 2.5, 9, 17, 19.5, -34, { seg: 4, ry: Math.PI / 4, hull: 0.06 });
    // street furniture
    lampPost(B, 4.1, 0, 0.7, 3.6); lampPost(B, -9.6, 0, 0.8, 3.6); lampPost(B, 15.5, 0, 0.8, 3.6); lampPost(B, -4, 0, 9.4, 3.6); lampPost(B, 8, 0, 9.4, 3.6); lampPost(B, 0.3, 0, -14, 3.6);
    for (const [x, z] of [[-6.2, -1.9], [8.9, -1.95], [9.5, -1.85], [4.6, -7.5], [-5.6, 9.9], [2.2, 9.9], [16.6, -1.9]]) barrel(B, x, 0, z, 1.0);
    for (const [x, z, s, ry] of [[9.2, -1.2, 0.6, 0.3], [-10.2, -1.9, 0.7, 0.1], [4.5, -8.4, 0.7, 0.5], [-0.2, -8.2, 0.6, 0.2], [-9.5, 9.8, 0.7, 0.2], [13.2, -1.8, 0.65, -0.2]]) crate(B, x, 0, z, s, ry);
    // a drain grating by the kerb
    B.box(flat('#3b414d'), 0.7, 0.02, 0.4, 2.2, -0.01, 1.7, { noEdge: true });
    for (let i = 0; i < 5; i++) B.box('#55606a', 0.05, 0.03, 0.4, 1.94 + i * 0.13, 0, 1.7, { noEdge: true });
    ST.add(B.build());
  }
  // shutters on the far terrace: open at first, closing one after another along the row
  for (const q of shutters) {
    const mat = once('shm' + q.col, () => toonMap(shutterTex(q.col))), r = rng(q.seed);
    const never = q.fixed || r() < 0.14, cx = q.x;
    q.at = never ? 1e9 : (cx > 5 ? lerp(W.around + 0.1, W.tenDays + 0.2, clamp01((cx - 5.8) / 12)) + (q.y < 3 ? 0.5 : q.y > 6 ? -0.15 : 0) : W.around + r() * 3.2);
    q.piv = [1, -1].map((side) => {
      const piv = new THREE.Group();
      piv.position.set(cx - side * q.w / 2, q.y + q.h / 2, q.zf + 0.075);
      const m = new THREE.Mesh(new THREE.BoxGeometry(q.w / 2 - 0.01, q.h, 0.05), mat);
      m.position.x = side * (q.w / 4);
      m.castShadow = true;
      piv.add(m);
      ST.add(piv);
      return { piv, side };
    });
  }
  anims.push((t) => {
    for (const q of shutters) {
      const dt = t - q.at, u = dt < 0 ? 0 : dt > 0.3 ? 1 : smooth(dt / 0.22) - 0.07 * Math.sin(Math.PI * clamp01((dt - 0.18) / 0.12));
      for (const { piv, side } of q.piv) piv.rotation.y = -side * (Math.PI - 0.14) * (1 - u);
    }
  });

  // the pump, its handle and the trickle from the spout
  const pump = makePump();
  ST.add(pump.g);
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.62, 6), flat('#9fdcf2'));
  stream.position.set(0, 0.77, 0.62);
  ST.add(stream);
  const PIV = V3(0.33, 1.72, 0.13);
  plaque(ST, ['BROAD STREET'], 2.6, 0.56, -2.3, 3.52, ZF + 0.07, { bg: '#f8f2e0', pad: 0.16 });

  // SOHO, LONDON 1854: a cloth banner let down from the parapet on its word
  const banner = new THREE.Group();
  {
    const b = new Batch();
    b.box(toonMap(woodTex('#7a5636', 5, 1)), 3.9, 0.09, 0.09, 0, 0, 0, { hull: 0.012 });
    b.box(flat(INK), 3.7, 2.0, 0.03, 0, -1.02, 0, { noEdge: true });
    b.plane(label(['SOHO, LONDON', '1854'], { w: 900, h: 480, bg: '#f6e9bf', pad: 0.12 }), 3.6, 1.9, 0, -1.02, 0.02);
    banner.add(b.build({ cast: false }));
    banner.position.set(7.1, 8.12, ZF + 0.3);
    ST.add(banner);
  }
  // BAD AIR: a placard on a pole on the roof, and the yellow-green haze
  const badAir = new THREE.Group();
  {
    const b = new Batch();
    b.box(toonMap(woodTex('#7a5636', 5, 1)), 0.09, 2.6, 0.09, 0, -1.25, -0.04, { hull: 0.012 });
    badAir.add(b.build());
    plaque(badAir, ['BAD AIR'], 1.75, 0.66, 0, 0.1, 0, { bg: '#e2dc5e' });
    badAir.position.set(12.25, 11.05, -4.6);
    ST.add(badAir);
  }
  const hazeMat = new THREE.MeshBasicMaterial({ color: '#cdd24e', transparent: true, opacity: 0.3, depthWrite: false });
  const hazeGeo = new THREE.SphereGeometry(1, 14, 10);
  const hazeBank = [], hazePuff = [];
  {
    const r = rng(91);
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(hazeGeo, hazeMat);
      m.userData = { x: -26 + r() * 52, y: 11.5 + r() * 4, z: -8 - r() * 20, sx: 6 + r() * 7, sy: 1.1 + r() * 1.3, sz: 4 + r() * 4, ph: r() * TAU };
      m.renderOrder = 5;
      ST.add(m);
      hazeBank.push(m);
    }
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(hazeGeo, hazeMat);
      m.userData = { x: [9.5, 12.9, 14.2, 11.0, 15.6, 8.6, 13.4][i % 7] + (r() - 0.5) * 0.6, z: [-5.0, -6.4, -5.2, -8.6, -7.4, -9.8, -10.5][i % 7], ph: r(), sp: 0.3 + r() * 0.2 };
      m.renderOrder = 5;
      ST.add(m);
      hazePuff.push(m);
    }
  }
  anims.push((t) => {
    for (const m of hazeBank) { const u = m.userData; m.position.set(u.x + 1.2 * Math.sin(t * 0.25 + u.ph), u.y + 0.3 * Math.sin(t * 0.4 + u.ph * 2), u.z); m.scale.set(u.sx, u.sy, u.sz); }
    for (const m of hazePuff) {
      const u = m.userData, k = (t * u.sp + u.ph) % 1;
      m.visible = t < 15.5;
      m.position.set(u.x + 0.5 * Math.sin(k * 5 + u.ph * 9), 10.2 + k * 4.2, u.z);
      m.scale.setScalar(0.3 + 1.3 * Math.sin(Math.PI * Math.min(1, k * 1.15)));
    }
  });

  // chalk lines from the doors to the pump (a picture of what Snow found, shot 4 only)
  const chalk = [];
  {
    const mat = new THREE.MeshBasicMaterial({ color: '#fbf8ec', polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    const srcs = [[-8.0, -2.0, W.water + 0.3], [-4.0, -2.0, W.door2 + 0.4], [-12.0, -2.0, 20.3], [6.0, -2.0, 20.42], [10.0, -2.0, 20.54], [7.1, 10.0, 20.66], [3.1, 10.0, 20.78],
      [-0.9, 10.0, 20.9], [-4.9, 10.0, 21.02], [-8.9, 10.0, 21.14], [-0.3, -10.3, 21.26], [4.4, -12.5, 21.38]];
    for (const [sx, sz, at] of srcs) {
      const dx = -sx, dz = 0.3 - sz, len = Math.hypot(dx, dz) - 1.15;
      const grp = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.1), mat);
      m.rotation.x = -Math.PI / 2; m.position.x = len / 2;
      grp.add(m);
      grp.position.set(sx, 0.016, sz);
      grp.rotation.y = Math.atan2(-dz, dx);
      ST.add(grp);
      chalk.push({ grp, at });
    }
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.22, 40), mat);
    ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.018, 0.3);
    ST.add(ring);
    anims.push((t) => {
      const on = t > 14.7 && t < 23;
      for (const { grp, at } of chalk) { const u = smooth((t - at) / 0.55); grp.visible = on && u > 0.001; grp.scale.set(Math.max(u, 0.001), 1, 1); }
      const u = pop((t - W.bsPump + 0.1) / 0.3);
      ring.visible = on && u > 0.01; ring.scale.setScalar(u);
    });
  }

  // ---- people at the corner ----
  const listProp = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.6), new THREE.MeshBasicMaterial({ map: listTex(), side: THREE.DoubleSide })); m.geometry.translate(0, -0.26, 0); const h = new THREE.Group(); h.add(m); h.position.z = 0.02; return h; };
  const snowList = listProp();
  const XA = -7.0, XB = -3.0;
  const snow = regChar(ST, sets.snow, -1.2, 0, 0.45, (t) => (t > 31 && t < 40 ? Math.PI : 0), (t) => { // shot 7 is seen from the side street, so he turns round
    const c = snow;
    c.body.scale.x = 1;
    c.g.visible = t < 13 || (t > 14.6 && t < 22.7) || (t > 31.3 && t < 39.4);
    snowList.visible = t > 14;
    if (t < 13) { // shot 1: he points at the pump handle
      c.g.position.set(-1.2, 0, 0.45);
      const jab = 1 - clamp01(Math.abs(t - W.handle - 0.1) / 0.4);
      c.pose({ hip: 0.008 * Math.sin(t * 2.4), lean: 0.04 + 0.05 * jab, head: 0.06, armR: { x: 0.52 + 0.06 * jab, y: 1.4 + 0.08 * jab, bend: 1 }, armL: { hang: -0.12 },
        mouth: t < 4.5 && (t * 4.5) % 1 < 0.5 ? 'open' : 'smile', blink: blinkAt(t) });
    } else if (t < 23) { // shot 4: door to door
      const w1 = clamp01((t - 17.3) / 1.75), w2 = clamp01((t - 20.0) / 1.35);
      const x = w2 > 0 ? lerp(XB, -1.25, w2) : lerp(XA, XB, w1), z = w2 > 0 ? lerp(-1.5, 0.35, smooth(w2)) : -1.5;
      c.g.position.set(x, 0, z);
      if ((w1 > 0 && w1 < 1) || (w2 > 0 && w2 < 1)) { stepDir(c, 1); c.pose({ ...walkPose(t * 2.3), armR: { x: 0.3, y: 1.0, bend: 1 }, mouth: 'smile', blink: false }); }
      else {
        const knock = (t > 15.5 && t < 16.3) || (t > 19.05 && t < 19.75) ? Math.max(0, Math.sin(t * 28)) : 0;
        const point = w2 >= 1 ? smooth((t - W.bsPump + 0.35) / 0.3) : t < 17.3 ? smooth((t - W.water + 0.3) / 0.3) : 0;
        c.pose({ hip: 0.008 * Math.sin(t * 2.4), lean: 0.03 * point - 0.04 * knock, head: w2 >= 1 ? 0.08 : -0.06,
          armL: knock > 0 || (t > 15.3 && t < 16.4) || (t > 18.95 && t < 19.8) ? { x: -0.44 - 0.07 * knock, y: 1.34, bend: -1 } : { hang: -0.12 },
          armR: point > 0.3 ? { x: 0.55, y: lerp(1.0, 1.25, point), bend: 1 } : { x: 0.3, y: 1.02, bend: 1 },
          mouth: (t > W.snow - 0.3 && t < W.water + 0.3 && (t * 4.5) % 1 < 0.5) ? 'open' : 'smile', blink: blinkAt(t) });
      }
    } else { // shot 7: he watches the handle go
      c.g.position.set(-1.5, 0, -0.4);
      const say = t > W.snowSaid - 0.1 && t < W.snowSaid + 1.0;
      c.pose({ hip: 0.008 * Math.sin(t * 2.4), head: say ? 0.1 * Math.sin((t - W.snowSaid) * 9) : -0.05, armR: say ? { x: 0.42, y: 1.05, bend: 1 } : { x: 0.3, y: 1.0, bend: 1 }, armL: { hang: -0.12 },
        mouth: say && (t * 4.5) % 1 < 0.5 ? 'open' : 'smile', blink: blinkAt(t) });
    }
    upright(c, 1, snowList);
  });
  snow.arms[1].hand.add(snowList);

  const beadle = regChar(ST, sets.beadle, -2.1, 0, 0.3, 0.1, (t) => {
    beadle.g.visible = t < 13;
    const st = smooth((t - W.handle - 0.2) / 0.4);
    beadle.pose({ hip: 0.008 * Math.sin(t * 2.1 + 1), lean: -0.05 * st, head: lerp(0.04, -0.1, st), armL: t > 2.6 ? { x: -0.14, y: 1.55 + 0.02 * Math.sin(t * 6), bend: -1 } : { hang: -0.1 }, armR: { hang: 0.14 },
      mouth: st > 0.5 ? 'o' : 'smile', blink: false });
  });
  const pumper = regChar(ST, sets.pumper, 1.62, 0, 0.2, -0.1, (t) => {
    pumper.g.visible = t < 14.7;
    const s = Math.sin(t * 4.2);
    pumper.pose({ hip: -0.03 - 0.03 * s, lean: 0.05 + 0.03 * s, head: 0.05, armL: { x: -0.42, y: 0.92 + 0.15 * s, bend: -1 }, armR: { hang: 0.12 }, mouth: 'smile', blink: blinkAt(t, 3.3, 1.1) });
  });
  const queue = [[sets.q2, 2.55, 0.5, 9.9], [sets.q3, 3.45, 0.4, 9.2], [sets.q4, 4.35, 0.55, 8.9]].map(([set, x, z, leave], i) => {
    const bucket = makeBucket();
    const c = regChar(ST, set, x, 0, z, -0.1, (t) => {
      const go = Math.max(0, t - leave);
      c.g.visible = t < 14.7 && x + go * 1.7 < 22;
      c.g.position.x = x + go * 1.7;
      if (go > 0) { stepDir(c, 1); c.pose({ ...walkPose(t * 1.9 + i * 0.3), armR: { hang: 0.1 }, mouth: 'smile', blink: false }); }
      else { c.body.scale.x = 1; c.pose({ hip: 0.01 * Math.sin(t * 2 + i * 2), lean: 0.03 * Math.sin(t * 0.9 + i), head: 0.06 * Math.sin(t * 1.1 + i * 1.7), armR: { hang: 0.1 }, armL: i === 1 ? { x: -0.2, y: 0.95, bend: -1 } : { hang: -0.1 }, mouth: 'smile', blink: blinkAt(t, 2.6 + i * 0.4, 1.0) }); }
      upright(c, 1, bucket);
    });
    c.arms[1].hand.add(bucket);
    return c;
  });
  const trough = makeBucket(1.1);
  trough.position.set(0.0, 0.83, 0.62);
  ST.add(trough);

  // shot 3: two doctors on the roof, handkerchiefs to their faces
  const hankie = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide })); m.position.z = 0.03; return m; };
  const ROOF = 8.52;
  const doc1 = regChar(ST, sets.doc1, 11.62, ROOF, -3.6, 0, (t) => {
    doc1.g.visible = t > 10.5 && t < 15.2;
    const up = smooth((t - W.doctors + 0.5) / 0.4);
    doc1.pose({ hip: 0.006 * Math.sin(t * 2.2), lean: -0.03, head: -0.08, armL: { x: -0.36, y: lerp(1.2, 1.72, up) + 0.02 * Math.sin(t * 7), bend: -1 }, armR: { x: 0.08, y: 1.2, bend: 1 }, mouth: 'smile', blink: false });
  });
  doc1.arms[1].hand.add(hankie());
  const doc2 = regChar(ST, sets.doc2, 12.88, ROOF, -3.5, 0, (t) => {
    doc2.g.visible = t > 10.5 && t < 15.2;
    const up = smooth((t - W.bad + 0.3) / 0.3);
    doc2.pose({ hip: 0.006 * Math.sin(t * 2.5 + 1), lean: 0.03, head: 0.08, armR: { x: 0.34, y: lerp(1.15, 1.7, up) + 0.02 * Math.sin(t * 8), bend: 1 }, armL: { x: -0.06, y: 1.2, bend: -1 }, mouth: 'smile', blink: false });
  });
  doc2.arms[-1].hand.add(hankie());

  // shot 7: the workman takes the handle off, a woman finds the pump dead, a loaded cart leaves
  const tag = new THREE.Group();
  {
    const b = new Batch();
    b.box('#2c5248', 0.05, 0.3, 0.05, 0, 2.6, 0, { noEdge: true });
    tag.add(b.build());
    plaque(tag, ['8 SEPTEMBER'], 1.5, 0.64, 0, 3.02, 0, { bg: '#fbf6e6', ry: Math.PI, pad: 0.16 });
    ST.add(tag);
  }
  const workman = regChar(ST, sets.workman, 1.3, 0, -0.6, Math.PI, (t) => {
    const c = workman;
    c.g.visible = t > 31.3 && t < 39.4;
    const go = Math.max(0, t - 34.0), off = t > W.off;
    c.g.position.set(1.3 + go * 1.5, 0, -0.6 - Math.min(go, 2) * 0.2);
    if (go > 0) { stepDir(c, 1); c.pose({ ...walkPose(t * 1.8), armL: { x: -0.3, y: 1.0, bend: -1 }, armR: { x: 0.3, y: 1.0, bend: 1 }, mouth: 'smile', blink: false }); return; }
    c.body.scale.x = 1;
    const turn = Math.sin(t * 13) * 0.05;
    c.pose({ hip: 0.008 * Math.sin(t * 2.3), lean: off ? -0.04 : 0.06, head: 0.06, armR: off ? { x: 0.3, y: 1.0, bend: 1 } : { x: 0.5, y: 1.55 + turn, bend: 1 }, armL: off ? { x: -0.3, y: 1.0, bend: -1 } : { x: 0.2, y: 1.3 - turn, bend: -1 }, mouth: off ? 'grin' : 'smile', blink: blinkAt(t) });
  });
  const wBucket = makeBucket();
  const woman = regChar(ST, sets.woman, -4.6, 0, 0.75, Math.PI, (t) => {
    const c = woman;
    c.g.visible = t > 33.6 && t < 39.4;
    const a = clamp01((t - 34.0) / 1.4), b = 0, sad = smooth((t - 36.6) / 0.6); // she stays by the dead pump and her head drops
    c.g.position.set(lerp(-4.8, -0.75, a) - b * 1.5, 0, lerp(-0.6, -0.5, a));
    if (a < 1) { stepDir(c, 1); c.pose({ ...walkPose(t * 1.9), armR: { hang: 0.1 }, mouth: 'smile', blink: false }); }
    else if (b > 0) { stepDir(c, -1); c.pose({ ...walkPose(t * 1.7), armR: { hang: 0.1 }, mouth: 'o', blink: false }); }
    else { c.body.scale.x = 1; c.pose({ hip: 0.006 * Math.sin(t * 2.3), lean: -0.05, head: -0.12 + 0.08 * Math.sin((t - 35.4) * 5) * (1 - sad) - 0.1 * sad, armL: sad > 0.5 ? { hang: -0.1 } : { x: -0.4, y: 1.25, bend: -1 }, armR: { hang: 0.1 }, mouth: 'o', blink: false }); }
    upright(c, 1, wBucket);
  });
  woman.arms[1].hand.add(wBucket);
  const cart = new THREE.Group(), wheels = [];
  {
    const b = new Batch(), wood = toonMap(woodTex('#a9794d', 6, 3)), woodD = toonMap(woodTex('#7a5636', 5, 2));
    b.box(wood, 2.3, 0.1, 1.2, 0, 0.82, 0, { hull: 0.02 });
    for (const z of [-0.62, 0.62]) { b.box(woodD, 2.3, 0.3, 0.06, 0, 1.0, z, { hull: 0.012 }); b.box(woodD, 1.5, 0.07, 0.07, 1.8, 0.95, z * 0.8, { rz: 0.08, hull: 0.012 }); }
    b.box(woodD, 0.08, 0.8, 0.08, -0.9, 0.4, 0, { hull: 0.012 });
    // the load: a chest, a table on its side, a chair, a rolled mattress, bundles
    b.box(toonMap(woodTex('#8a5a3a', 9, 2)), 0.9, 0.6, 0.8, -0.55, 1.2, 0.05, { hull: 0.02 });
    b.box('#c9a66b', 1.0, 0.07, 0.95, 0.45, 1.5, 0, { rz: 1.2, hull: 0.015 });
    for (const z of [-0.4, 0.4]) b.box('#c9a66b', 0.07, 0.7, 0.07, 0.75, 1.75, z, { rz: 1.2, hull: 0.012 });
    b.cyl('#d9cdb4', 0.24, 0.24, 1.1, -0.5, 1.72, 0, { rx: Math.PI / 2, hull: 0.02, seg: 12 });
    b.box('#8a3c34', 0.5, 0.75, 0.06, -0.05, 1.5, -0.3, { rz: 0.1, hull: 0.012 });
    b.sph('#4f8ab0', 0.3, 0.1, 1.15, 0.3, { hull: 0.02 });
    b.sph('#c9703f', 0.26, 0.9, 1.1, -0.2, { hull: 0.02 });
    cart.add(b.build());
    for (const z of [-0.7, 0.7]) {
      const w = new THREE.Group(), wb = new Batch();
      wb.cyl(woodD, 0.56, 0.56, 0.09, 0, 0, 0, { rx: Math.PI / 2, seg: 18, hull: 0.02, noEdge: true });
      wb.cyl('#d9b06b', 0.44, 0.44, 0.1, 0, 0, 0, { rx: Math.PI / 2, seg: 18, noEdge: true });
      for (let i = 0; i < 4; i++) wb.box(woodD, 0.9, 0.07, 0.11, 0, 0, 0, { rz: (i * Math.PI) / 4, noEdge: true });
      w.add(wb.build());
      w.position.set(0, 0.56, z);
      cart.add(w);
      wheels.push(w);
    }
    ST.add(cart);
  }
  const CARTZ = 5.4, cartX = (t) => 6.5 - (t - 32.3) * 2.0;
  const pusher = regChar(ST, sets.pusher, 0, 0, CARTZ, Math.PI, (t) => {
    pusher.g.visible = t > 31.3 && t < 39.4;
    pusher.g.position.set(cartX(t) + 2.75, 0, CARTZ);
    stepDir(pusher, -1);
    pusher.pose({ ...walkPose(t * 1.9), lean: -0.1, armL: { x: -0.42, y: 0.98, bend: -1 }, armR: { x: -0.3, y: 0.98, bend: 1 }, mouth: 'smile', blink: false });
  });
  // shot 12: the Board of Health report, open on the stone step
  const report = new THREE.Group();
  {
    const b = new Batch();
    b.box('#7a2f3a', 1.36, 0.9, 0.06, 0, 0, -0.04, { hull: 0.015 });
    b.box('#f1e6c8', 1.3, 0.85, 0.05, 0, 0, 0, { noEdge: true });
    const mk = (m) => new THREE.MeshBasicMaterial({ map: m });
    b.plane(mk(pageTex('cover', ['GENERAL', 'BOARD OF', 'HEALTH', '*1855'], { w: 600, h: 800, size: 74, rule: true })), 0.63, 0.83, -0.325, 0, 0.03);
    b.plane(mk(pageTex('quote', ['AFTER CAREFUL', 'INQUIRY, WE SEE', 'NO REASON', 'TO ADOPT', 'THIS BELIEF.'], { w: 600, h: 800, size: 62 })), 0.63, 0.83, 0.325, 0, 0.03);
    b.box(flat(INK), 0.012, 0.85, 0.01, 0, 0, 0.03, { noEdge: true });
    report.add(b.build({ cast: false }));
    report.position.set(0, 0.33, 1.03);
    report.rotation.set(-0.77, 0, 0, 'YXZ');
    ST.add(report);
  }
  anims.push((t) => {
    const s1 = t < 14.76, s7 = t > 31.3 && t < 39.4;
    // the handle: pumped in shot 1, unbolted on "off" in shot 7 and carried away, gone at dusk
    const h = pump.handle;
    h.visible = t < 39.4;
    stream.visible = s1; stream.scale.set(1 + 0.3 * Math.sin(t * 8.4), 1, 1 + 0.3 * Math.sin(t * 8.4));
    trough.visible = s1;
    if (s7 && t > W.off) {
      const u = smooth((t - W.off) / 0.4), wx = workman.g.position.x, wz = workman.g.position.z;
      h.position.set(lerp(PIV.x, wx - 0.35, u), lerp(PIV.y, 1.25, u), lerp(PIV.z, wz - 0.15, u)); // it swings down to hang from his hand, on the camera side
      h.rotation.z = lerp(0, -0.75, smooth(u * 2));
    } else {
      h.position.copy(PIV);
      h.rotation.z = s1 ? 0.17 * Math.sin(t * 4.2) : s7 ? 0.03 * Math.sin(t * 26) * clamp01((W.off - t) * 2) : 0;
    }
    const b = pop((t - W.y1854) / 0.5);
    banner.visible = t > W.y1854 - 0.05 && t < 40; banner.scale.set(1, Math.max(b, 0.01), 1);
    badAir.visible = t > 10.5 && t < 15.2; badAir.scale.setScalar(Math.max(pop((t - W.bad + 0.05) / 0.25), 0.001));
    tag.visible = s7; tag.scale.setScalar(Math.max(pop((t - W.nextDay) / 0.3), 0.001));
    tag.rotation.z = 0;
    cart.visible = s7; cart.position.set(cartX(t), 0, CARTZ);
    for (const w of wheels) w.rotation.z = (t * 2.0) / 0.56;
    report.visible = t > 64;
  });

  // =============================================================================
  // THE VESTRY HALL (x = 100)
  // =============================================================================
  const HL = place('hall');
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.78), new THREE.MeshBasicMaterial({ map: listTex(), side: THREE.DoubleSide }));
  const MX = [99.3, 100.5, 101.7, 102.9];
  {
    const B = new Batch();
    const wall = toonMap(plasterTex('#c7a56a', 5)), wood = toonMap(woodTex('#7a5234', 4, 3)), woodD = toonMap(woodTex('#5a3a26', 7, 2)), woodL = toonMap(woodTex('#a9794d', 6, 2));
    B.box(toonMap(woodTex('#a9794d', 8, 6, [6, 5])), 12.4, 0.2, 10.4, 100.5, -0.1, 1, { noEdge: true });
    B.box(toon('#8a3c34'), 7.4, 0.02, 3.6, 100.6, 0.012, -0.9, { noEdge: true });
    B.box(toon('#e0b354'), 7.0, 0.022, 3.2, 100.6, 0.014, -0.9, { noEdge: true });
    B.box(toon('#8a3c34'), 6.7, 0.024, 2.9, 100.6, 0.016, -0.9, { noEdge: true });
    wbox(B, wall, 12.4, 5.4, 0.3, 100.5, 2.7, -4.15, { noEdge: true });
    wbox(B, wall, 0.3, 5.4, 10.4, 94.35, 2.7, 1, { noEdge: true });
    wbox(B, wall, 0.3, 5.4, 10.4, 106.65, 2.7, 1, { noEdge: true });
    B.box(toon('#efe2c4'), 12.4, 0.2, 10.4, 100.5, 5.4, 1, { noEdge: true });
    for (const z of [-2.4, 0.6]) B.box(woodD, 12.4, 0.3, 0.34, 100.5, 5.15, z, { noEdge: true });
    // panelling
    B.box(wood, 12.1, 1.5, 0.08, 100.5, 0.75, -3.97, { noEdge: true });
    B.box(woodD, 12.1, 0.12, 0.14, 100.5, 1.54, -3.94, { noEdge: true });
    B.box(woodD, 12.1, 0.2, 0.12, 100.5, 0.1, -3.94, { noEdge: true });
    for (let x = 94.9; x < 106.3; x += 0.95) B.box(woodD, 0.08, 1.3, 0.1, x, 0.8, -3.94, { noEdge: true });
    for (const sx of [94.52, 106.48]) B.box(wood, 0.08, 1.5, 10, sx, 0.75, 1, { noEdge: true });
    // the door and its plate
    B.box(toonMap(woodTex('#6a4630', 12, 2)), 1.3, 2.4, 0.1, 96.3, 1.2, -3.92, { hull: 0.02 });
    for (const [px, py, ph] of [[-0.31, 1.7, 1.0], [0.31, 1.7, 1.0], [-0.31, 0.6, 0.8], [0.31, 0.6, 0.8]]) B.box(woodD, 0.46, ph, 0.03, 96.3 + px, py, -3.86, { noEdge: true });
    B.sph('#e2b852', 0.06, 96.78, 1.15, -3.82, { hull: 0.01 });
    B.box(woodD, 1.6, 0.14, 0.16, 96.3, 2.47, -3.9, { noEdge: true });
    B.box(flat(INK), 2.72, 0.84, 0.05, 96.3, 3.0, -3.93, { noEdge: true });
    B.plane(label(["ST JAMES'S PARISH", 'BOARD OF GUARDIANS'], { w: 1000, h: 300, bg: '#2f5a5a', fg: '#f3e6c2', pad: 0.14 }), 2.62, 0.76, 96.3, 3.0, -3.9);
    // the window on the yellow haze
    B.plane(new THREE.MeshBasicMaterial({ map: hazeWindowTex() }), 2.0, 2.5, 103.3, 2.85, -3.985);
    for (const dx of [-1.02, 0, 1.02]) B.box(woodD, dx ? 0.12 : 0.07, 2.6, 0.12, 103.3 + dx, 2.85, -3.93, { hull: dx ? 0.012 : 0 });
    for (const y of [1.6, 2.85, 4.1]) B.box(woodD, 2.16, y === 2.85 ? 0.07 : 0.12, 0.12, 103.3, y, -3.93, { hull: y === 2.85 ? 0 : 0.012 });
    B.box(woodD, 2.4, 0.08, 0.3, 103.3, 1.52, -3.86, { hull: 0.012 });
    for (const dx of [-1.32, 1.32]) B.box('#8a2f3a', 0.4, 3.0, 0.14, 103.3 + dx, 2.9, -3.86, { hull: 0.02, noEdge: true });
    B.box('#7a2a34', 3.2, 0.3, 0.2, 103.3, 4.42, -3.84, { hull: 0.02 });
    // portrait and sconces
    B.box('#d9a93c', 1.5, 1.9, 0.08, 99.9, 3.35, -3.93, { hull: 0.02 });
    B.plane(new THREE.MeshBasicMaterial({ map: portraitTex() }), 1.26, 1.66, 99.9, 3.35, -3.88);
    for (const x of [98.2, 101.6]) {
      B.box('#d9a93c', 0.16, 0.3, 0.1, x, 2.5, -3.9, { hull: 0.012 });
      B.cyl('#f4ecd8', 0.035, 0.035, 0.3, x, 2.72, -3.78, { seg: 8, hull: 0.01 });
      B.sph(flat('#ffe9a8'), 0.06, x, 2.93, -3.78, { sx: 0.8, sy: 1.4, sz: 0.8 });
    }
    // the long table
    B.box(woodL, 5.1, 0.1, 1.2, 100.9, 0.79, -1.3, { hull: 0.02 });
    B.box(toon('#3f7a5c'), 4.8, 0.02, 0.92, 100.9, 0.85, -1.3, { noEdge: true });
    B.box(wood, 4.8, 0.3, 0.06, 100.9, 0.6, -0.78, { noEdge: true });
    for (const dx of [-2.4, 2.4]) for (const dz of [-0.48, 0.48]) B.box(wood, 0.12, 0.76, 0.12, 100.9 + dx, 0.38, -1.3 + dz, { hull: 0.012 });
    for (const x of [99.9, 101.1]) { // candelabra
      B.cyl('#d9a93c', 0.1, 0.14, 0.05, x, 0.885, -1.3, { seg: 10, hull: 0.01 });
      B.cyl('#d9a93c', 0.025, 0.03, 0.3, x, 1.03, -1.3, { seg: 6 });
      B.box('#d9a93c', 0.46, 0.03, 0.03, x, 1.16, -1.3, { noEdge: true });
      for (const d of [-0.22, 0, 0.22]) { B.cyl('#f4ecd8', 0.03, 0.03, 0.2, x + d, 1.28, -1.3, { seg: 8, hull: 0.008 }); B.sph(flat('#ffe9a8'), 0.045, x + d, 1.43, -1.3, { sx: 0.8, sy: 1.5, sz: 0.8 }); }
    }
    for (const [x, z, ry] of [[99.3, -1.15, 0.2], [101.3, -1.2, -0.15], [102.7, -1.1, 0.3]]) B.box('#fbf6e6', 0.3, 0.012, 0.4, x, 0.868, z, { ry, noEdge: true });
    B.cyl('#2b2a30', 0.05, 0.06, 0.08, 101.0, 0.9, -1.55, { seg: 8, hull: 0.01 });
    B.cyl('#9fdcf2', 0.09, 0.11, 0.3, 100.9, 1.01, -1.25, { seg: 10, hull: 0.012 }); // water jug
    for (const x of MX) { B.box(woodD, 0.62, 1.6, 0.08, x, 0.95, -2.85, { hull: 0.02 }); B.box('#8a2f3a', 0.46, 0.5, 0.03, x, 1.35, -2.8, { noEdge: true }); }
    // chandelier
    B.cyl(flat(INK), 0.012, 0.012, 1.6, 100.9, 4.5, -1.7, { seg: 5, noEdge: true });
    B.add(new THREE.TorusGeometry(0.8, 0.035, 6, 24), toon('#d9a93c'), new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(100.9, 3.6, -1.7));
    for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6; B.cyl('#f4ecd8', 0.03, 0.03, 0.22, 100.9 + 0.8 * Math.cos(a), 3.74, -1.7 + 0.8 * Math.sin(a), { seg: 8 }); B.sph(flat('#ffe9a8'), 0.05, 100.9 + 0.8 * Math.cos(a), 3.9, -1.7 + 0.8 * Math.sin(a), { sx: 0.8, sy: 1.5, sz: 0.8 }); }
    for (let i = 0; i < 3; i++) B.box('#d9a93c', 1.6, 0.03, 0.03, 100.9, 3.6, -1.7, { ry: (i * Math.PI) / 3, noEdge: true });
    HL.add(B.build({ cast: false }));
    HL.add(paper);
  }
  const SNX = 97.9;
  const snowIn = regChar(HL, sets.snowIn, SNX, 0, -1.2, 0, (t) => {
    const lay = smooth((t - W.shut + 0.3) / 0.3), sad = smooth((t - W.nobody) / 0.5), hit = t > W.picture;
    snowIn.pose({ hip: 0.006 * Math.sin(t * 2.3) - 0.02 * sad, lean: 0.04 * lay - 0.05 * sad, head: lerp(0.05, -0.14, sad), armR: { x: lerp(0.3, 0.55, lay), y: lerp(1.1, 0.95, lay), bend: 1 }, armL: { hang: -0.12 },
      mouth: sad > 0.4 ? 'o' : t < W.shut + 0.3 && (t * 4.5) % 1 < 0.5 ? 'open' : hit ? 'o' : 'smile', blink: blinkAt(t) });
  });
  const glass = new THREE.Group();
  { const b = new Batch(); b.cyl('#bfe9f7', 0.045, 0.035, 0.13, 0, 0.02, 0, { seg: 10, hull: 0.008 }); b.cyl(flat('#7fd0ee'), 0.04, 0.034, 0.09, 0, 0.005, 0.001, { seg: 10, noEdge: true }); glass.add(b.build()); glass.scale.setScalar(1.5); }
  const members = MX.map((x, i) => {
    const c = regChar(HL, [sets.m1, sets.m2, sets.m3, sets.m4][i], x, 0, -2.25, 0, (t) => {
      const lf = smooth((t - W.picture + 0.3 - i * 0.12) / 0.35), ha = lf * Math.abs(Math.sin(t * 9 + i * 1.3));
      const p = { hip: 0.03 * ha, lean: 0.06 * lf * Math.sin(t * 3.1 + i * 2), head: 0.13 * lf * Math.sin(t * 6.5 + i * 1.9), armL: { hang: -0.1 }, armR: { hang: 0.1 },
        mouth: lf > 0.5 ? (Math.sin(t * 9 + i * 1.3) > 0 ? 'open' : 'grin') : 'smile', blink: lf < 0.5 && blinkAt(t, 2.6 + i * 0.3, 1.0) };
      if (i === 0) p.armL = { x: -0.2, y: 0.92 + 0.03 * ha, bend: -1 };
      if (i === 1) { const up = smooth((t - W.theWater + 0.35) / 0.35); p.armR = { x: lerp(0.3, 0.42, up), y: lerp(0.95, 1.62, up) + 0.02 * Math.sin(t * 8) * up, bend: 1 }; }
      if (i === 2) p.armR = { x: 0.16, y: 0.95 + 0.04 * ha, bend: 1 };
      if (i === 3) { const up = smooth((t - W.everyone) / 0.4); p.armR = up > 0.02 ? { x: lerp(0.3, 0.56, up), y: lerp(1.0, 1.52, up) + 0.03 * Math.sin(t * 7) * up, bend: 1 } : { hang: 0.1 }; }
      c.pose(p);
      if (i === 1) upright(c, 1, glass);
    });
    return c;
  });
  members[1].arms[1].hand.add(glass);
  anims.push((t) => {
    const u = smooth((t - W.shut + 0.25) / 0.3);
    paper.position.set(lerp(SNX + 0.36, 98.85, u), lerp(1.05, 0.875, u) + 0.1 * Math.sin(Math.PI * u), lerp(-1.17, -1.2, u));
    paper.rotation.set(lerp(0, -Math.PI / 2, u), 0, lerp(0.1, 0.25, u), 'YXZ');
  });

  // =============================================================================
  // THE MAP (x = 200)
  // =============================================================================
  const MP = place('map');
  const MPX = 200;
  const bars = [];
  let barMesh;
  {
    const B = new Batch();
    B.box(toon('#1b3350'), 90, 0.2, 80, MPX, -0.16, -6, { noEdge: true });
    B.box(toon('#1f3a5c'), 90, 40, 0.4, MPX, 20, -30, { noEdge: true });
    B.box('#e2d2a8', 18.3, 0.06, 22.3, MPX, 0, -1, { hull: 0.02, noEdge: true });
    B.plane(toonMap(mapTex()), 18, 22, MPX, 0.034, -1, { rx: -Math.PI / 2 });
    // giant desk things round the sheet
    B.cyl('#2b4a7a', 1.5, 1.7, 2.6, MPX + 6.5, 1.3, -15.5, { seg: 18, hull: 0.05 });
    B.cyl('#2b4a7a', 0.6, 0.9, 0.8, MPX + 6.5, 3.0, -15.5, { seg: 14, hull: 0.05 });
    B.cyl('#b98a54', 0.5, 0.56, 0.5, MPX + 6.5, 3.6, -15.5, { seg: 12, hull: 0.04 });
    B.cyl('#f1e6c8', 0.9, 0.9, 13, MPX - 3, 0.9, -15.2, { rz: Math.PI / 2, seg: 16, hull: 0.05 });
    B.cyl('#d9c9a0', 0.7, 0.7, 10, MPX - 1.5, 2.3, -15.6, { rz: Math.PI / 2, ry: 0.06, seg: 16, hull: 0.05 });
    for (let i = 0; i < 3; i++) B.box(['#8a3c34', '#2f6f6a', '#c08a2e'][i], 6 - i * 0.3, 1.1, 8, MPX + 13.5, 0.55 + i * 1.12, -9 + i * 0.3, { ry: 0.15 * (i - 1), hull: 0.05 });
    B.cyl('#d9a93c', 1.6, 1.9, 0.5, MPX - 12.5, 0.25, -11, { seg: 18, hull: 0.05 });
    B.cyl('#f4ecd8', 0.8, 0.8, 5.5, MPX - 12.5, 3.2, -11, { seg: 14, hull: 0.05 });
    B.sph(flat('#ffe9a8'), 0.5, MPX - 12.5, 6.6, -11, { sx: 0.8, sy: 1.7, sz: 0.8 });
    B.cyl('#e0b354', 0.26, 0.26, 10, MPX + 11.2, 0.3, 3.5, { rx: Math.PI / 2, ry: 0.2, seg: 8, hull: 0.03 });
    B.cyl('#f1e6c8', 0.9, 0.9, 12, MPX - 12, 0.9, 4, { rx: Math.PI / 2, ry: -0.12, seg: 16, hull: 0.05 });
    // the brewery: a toy block with no bars on it
    const bx = MPX + 3.0, bz = -2.3;
    wbox(B, brickM('#c2714a', 3), 2.3, 1.3, 1.9, bx, 0.68, bz, { hull: 0.03 });
    B.cyl('#5d6a80', 0, 1.72, 0.8, bx, 1.72, bz, { seg: 4, ry: Math.PI / 4, hull: 0.03 });
    B.cyl('#a8563e', 0.16, 0.2, 1.9, bx + 0.85, 1.6, bz - 0.6, { seg: 10, hull: 0.02 });
    for (const dx of [-0.7, 0, 0.7]) { B.plane(flat(INK), 0.4, 0.5, bx + dx, 0.8, bz + 0.962); B.plane(flat('#f7d27e'), 0.32, 0.42, bx + dx, 0.8, bz + 0.97); }
    for (const [dx, dz] of [[-1.05, 1.25], [-0.68, 1.3], [1.0, 1.3]]) barrel(B, bx + dx, 0.035, bz + dz, 0.62);
    // the workhouse: a big block round a yard, with its own pump
    const wx = MPX - 2.0, st = toonMap(stoneTex('#cdbb92', 7, [2, 1]));
    B.box(st, 4.6, 1.7, 1.1, wx, 0.88, -7.9, { hull: 0.03 });
    for (const dx of [-1.85, 1.85]) B.box(st, 0.9, 1.5, 1.9, wx + dx, 0.78, -6.4, { hull: 0.03 });
    B.box('#5d6a80', 4.7, 0.1, 1.2, wx, 1.78, -7.9, { noEdge: true });
    for (const dx of [-1.85, 1.85]) B.box('#5d6a80', 1.0, 0.1, 2.0, wx + dx, 1.58, -6.4, { noEdge: true });
    for (let i = 0; i < 7; i++) { B.plane(flat(INK), 0.3, 0.42, wx - 1.8 + i * 0.6, 1.1, -7.342); B.plane(flat('#8fa9c4'), 0.24, 0.36, wx - 1.8 + i * 0.6, 1.1, -7.335); }
    for (const dx of [-1.85, 1.85]) for (const y of [0.5, 1.05]) { B.plane(flat(INK), 0.3, 0.36, wx + dx, y, -5.442); B.plane(flat('#8fa9c4'), 0.24, 0.3, wx + dx, y, -5.435); }
    MP.add(B.build());
    const tp = makePump({ base: false });
    tp.g.scale.setScalar(0.62); tp.g.position.set(MPX, 0.035, 0);
    MP.add(tp.g);
    const yp = makePump({ base: false });
    yp.g.scale.setScalar(0.42); yp.g.position.set(wx, 0.035, -6.75);
    MP.add(yp.g);
    // the bars
    const r = rng(8);
    for (const p of barPiles()) for (let k = 0; k < p.n; k++) {
      bars.push({ x: MPX + p.x, y: 0.092 + k * 0.118, z: p.z, ry: p.ry + (r() - 0.5) * 0.14, at: k === 0 ? W.blackBar + r() * 0.9 : W.pileUp - 0.25 + k * 0.13 + r() * 0.1 });
    }
    for (let i = 0; i < 5; i++) bars.push({ x: wx - 0.84 + i * 0.42, y: 0.092, z: -5.75, ry: 0, at: W.blackBar + 0.4 + i * 0.1, five: i });
    barMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.17, 0.11, 0.5), toon('#3a3442'), bars.length);
    barMesh.castShadow = true; barMesh.receiveShadow = true; barMesh.frustumCulled = false;
    MP.add(barMesh);
  }
  const lblPump = plaque(MP, ['PUMP'], 1.25, 0.5, MPX, 2.05, 0, { rx: -0.25 });
  const lblBrew = plaque(MP, ['BREWERY'], 2.1, 0.5, MPX + 3.0, 1.6, -1.28, { bg: '#f8f2e0', rx: -0.2 });
  const lbl70 = plaque(MP, ['70 MEN'], 1.7, 0.62, MPX + 2.25, 3.05, -2.3, { rx: -0.2 });
  const lbl0 = plaque(MP, ['0'], 0.85, 0.85, MPX + 4.0, 3.05, -2.3, { bg: '#3a3442', fg: '#fbf6e6', rx: -0.2, pad: 0.1 });
  const lblWork = plaque(MP, ['WORKHOUSE'], 2.7, 0.52, MPX - 2.0, 2.2, -7.9, { bg: '#f8f2e0', rx: -0.3 });
  const lblWell = plaque(MP, ['OWN WELL'], 1.5, 0.44, MPX - 2.0, 1.32, -6.7, { bg: '#8fd4ee', rx: -0.3 });
  const lbl535 = plaque(MP, ['535'], 1.4, 0.8, MPX - 3.1, 3.3, -7.9, { rx: -0.3 });
  const lbl5 = plaque(MP, ['5'], 0.85, 0.85, MPX - 0.9, 3.3, -7.9, { bg: '#3a3442', fg: '#fbf6e6', rx: -0.3, pad: 0.1 });
  const fiveRing = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.26, 40), flat('#f5be32'));
  fiveRing.rotation.x = -Math.PI / 2; fiveRing.position.set(MPX - 2.0, 0.05, -5.75); fiveRing.scale.set(1, 0.42, 1);
  MP.add(fiveRing);
  const mug = () => { const b = new Batch(); b.cyl('#e0a52e', 0.07, 0.06, 0.15, 0, 0.02, 0, { seg: 10, hull: 0.01 }); b.cyl('#fff6e6', 0.078, 0.07, 0.05, 0, 0.11, 0, { seg: 10, noEdge: true }); const m = b.build(); m.scale.setScalar(1.3); return m; };
  [[4.55, -2.75], [4.65, -1.95], [4.5, -1.15]].forEach(([x, z], i) => {
    const mg = mug();
    const c = regChar(MP, sets.brewer, MPX + x, 0.035, z, 0, (t) => {
      const up = smooth((t - W.beer + 0.35 - i * 0.08) / 0.3), cheer = up * Math.abs(Math.sin(t * 6 + i));
      c.pose({ hip: 0.03 * cheer, lean: 0.04 * Math.sin(t * 2 + i), head: 0.06 * Math.sin(t * 1.6 + i * 2), armR: { x: 0.32, y: lerp(1.0, 1.62, up) + 0.04 * cheer, bend: 1 }, armL: { hang: -0.12 }, mouth: up > 0.5 ? 'grin' : 'smile', blink: blinkAt(t, 2.7 + i * 0.3, 1.1) });
      upright(c, 1, mg);
    }, 0.72);
    c.arms[1].hand.add(mg);
  });
  const _o = new THREE.Object3D();
  anims.push((t) => {
    if (!MP.visible) return;
    bars.forEach((b, i) => {
      const u = pop((t - b.at) / 0.16), hop = b.five !== undefined ? 0.1 * Math.max(0, Math.sin((t - W.five - b.five * 0.07) * 9)) * (t > W.five && t < W.five + 0.9 ? 1 : 0) : 0;
      _o.position.set(b.x, b.y + hop, b.z); _o.rotation.set(0, b.ry, 0); _o.scale.setScalar(Math.max(u, 0.0001)); _o.updateMatrix();
      barMesh.setMatrixAt(i, _o.matrix);
    });
    barMesh.instanceMatrix.needsUpdate = true;
    showAt(lblPump, t, W.onePump - 0.15); showAt(lblBrew, t, W.brewery); showAt(lbl70, t, W.seventy); showAt(lbl0, t, W.notOne + 0.15);
    showAt(lblWork, t, W.workhouse); showAt(lblWell, t, W.ownWell); showAt(lbl535, t, W.n535); showAt(lbl5, t, W.five);
    if (t > 51.5) for (const l of [lblPump, lblBrew, lbl70, lbl0]) { const k = 1 - smooth((t - 51.5) / 0.25); l.visible = k > 0.01; l.scale.setScalar(Math.max(k, 0.001)); } // cleared before the flight to the workhouse
    const u = pop((t - W.five) / 0.3); fiveRing.visible = u > 0.01; fiveRing.scale.set(u, 0.42 * u, 1);
  });

  // =============================================================================
  // UNDER THE STREET (x = 300): a clean cutaway. The cut face is the plane z = 0; local x is metres from x = 300.
  // =============================================================================
  const DG = place('cutaway');
  const DX = 300, FLOOR = -5.6;
  const seep = new THREE.Group(), cover = new THREE.Group(), drops = [], pourG = new THREE.Group();
  let plume, pipeBlob;
  {
    const B = new Batch();
    const brick = brickM('#c8704a', 3), brickD = brickM('#a85a40', 2), stone = toonMap(stoneTex('#bdb5a3', 4, [1, 1]));
    B.plane(toonMap(earthTex()), 26, 9, DX, -4.5, 0);
    B.box(toon('#2c426a'), 26, 0.6, 12, DX, FLOOR - 0.3, 6, { noEdge: true });
    B.box(toon('#1f3a5c'), 60, 40, 0.4, DX, 8, -9, { noEdge: true });
    wbox(B, toonMap(flagTex()), 26, 0.22, 3.4, DX, -0.11, -1.4, { hull: 0.02 });
    // number 40 and its neighbours
    wbox(B, brickM('#c2955f', 2), 4.0, 5.2, 0.5, DX - 1.3, 2.6, -1.15, { hull: 0.04 });
    B.box('#f1e8d4', 4.06, 0.2, 0.2, DX - 1.3, 3.0, -0.86);
    B.box('#8a3c34', 1.0, 2.2, 0.08, DX - 2.5, 1.1, -0.88, { hull: 0.012 });
    for (const sg of [-1, 1]) B.box('#f1e8d4', 0.14, 2.5, 0.12, DX - 2.5 + sg * 0.6, 1.25, -0.86);
    B.box('#f1e8d4', 1.5, 0.16, 0.2, DX - 2.5, 2.55, -0.84);
    for (const [x, y, w, h] of [[-0.35, 1.0, 1.1, 1.4], [-2.3, 3.5, 0.9, 1.3], [-0.4, 3.5, 0.9, 1.3]]) {
      B.plane(flat(INK), w + 0.14, h + 0.14, DX + x, y + h / 2, -0.89); B.plane(flat('#f7d27e'), w, h, DX + x, y + h / 2, -0.88);
      B.box('#f1e8d4', 0.05, h, 0.03, DX + x, y + h / 2, -0.87, { noEdge: true }); B.box('#f1e8d4', w + 0.3, 0.1, 0.2, DX + x, y - 0.05, -0.82);
    }
    B.box(flat(INK), 0.74, 0.6, 0.04, DX - 1.38, 2.38, -0.88, { noEdge: true });
    B.plane(label(['40'], { w: 400, h: 320, bg: '#f3e6c2', pad: 0.12 }), 0.66, 0.52, DX - 1.38, 2.38, -0.855);
    for (const [x, w, h] of [[-6.0, 5.2, 4.6], [3.8, 5.6, 5.0], [9.6, 5.4, 4.2], [-11.6, 5.6, 5.2]]) {
      B.box(toon('#2f4f7c'), w, h, 0.5, DX + x, h / 2, -1.5, { hull: 0.03 });
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) B.plane(flat('#5f86b4'), 0.8, 1.0, DX + x - 1.1 + i * 2.2, 1.4 + j * 1.9, -1.24);
    }
    // the cesspool: brick box, x -1.5..0.1, y -1.4..-3.4, its well-side wall crumbling
    B.plane(flat('#1b2b48'), 1.3, 1.9, DX - 0.7, -2.4, 0.02);
    B.plane(flat('#7a5a30'), 1.22, 1.22, DX - 0.7, -2.58, 0.03);
    B.plane(flat('#9a7440'), 1.22, 0.07, DX - 0.7, -1.97, 0.035);
    wbox(B, brick, 0.22, 2.0, 0.34, DX - 1.39, -2.4, 0.17, { hull: 0.02 });
    wbox(B, brick, 1.6, 0.22, 0.34, DX - 0.7, -3.29, 0.17, { hull: 0.02 });
    wbox(B, brick, 0.62, 0.2, 0.34, DX - 1.19, -1.3, 0.17, { hull: 0.02 });
    wbox(B, brick, 0.5, 0.2, 0.34, DX - 0.15, -1.3, 0.17, { hull: 0.02 });
    wbox(B, brick, 0.22, 1.2, 0.34, DX - 0.01, -2.0, 0.17, { hull: 0.02 });
    const rr = rng(6);
    for (let i = 0; i < 4; i++) B.box(i % 2 ? '#c8704a' : '#b5654a', 0.24, 0.13, 0.3, DX + 0.02 + rr() * 0.1, -2.68 - i * 0.165, 0.17, { rz: (rr() - 0.5) * 0.5, hull: 0.014 });
    // the house drain down into it
    B.box('#d9a07a', 0.2, 1.24, 0.24, DX - 0.62, -0.68, 0.12, { hull: 0.016 });
    B.box(stone, 0.5, 0.12, 0.4, DX - 0.62, 0.06, -0.25, { hull: 0.012 });
    B.box(flat('#1b2b48'), 0.26, 0.02, 0.2, DX - 0.62, 0.125, -0.25, { noEdge: true });
    // the well: brick shaft under the pump, x 1.0..2.5
    B.plane(flat('#1b2b48'), 1.02, 5.5, DX + 1.75, -2.8, 0.02);
    B.plane(flat('#3fb6e0'), 1.02, 1.2, DX + 1.75, -5.0, 0.03);
    B.plane(flat('#a8e4f6'), 1.02, 0.06, DX + 1.75, -4.4, 0.035);
    wbox(B, brickD, 0.25, 3.3, 0.34, DX + 1.125, -1.87, 0.17, { hull: 0.02 });
    wbox(B, brickD, 0.25, 1.75, 0.34, DX + 1.125, -4.73, 0.17, { hull: 0.02 });
    wbox(B, brickD, 0.25, 5.4, 0.34, DX + 2.375, -2.92, 0.17, { hull: 0.02 });
    B.box(flat('#6b4a2a'), 0.25, 0.34, 0.3, DX + 1.125, -3.69, 0.15, { noEdge: true });
    // spoil on the trench floor, a lantern
    for (const [x, z, s] of [[-2.6, 1.6, 0.9], [2.9, 1.9, 0.8], [-1.9, 2.6, 0.6], [1.6, 2.8, 0.5]]) B.sph('#46608e', s, DX + x, FLOOR - s * 0.35, z, { sx: 1.3, sy: 0.8, sz: 1, hull: 0.03 });
    B.box('#d9a93c', 0.2, 0.3, 0.2, DX + 2.5, FLOOR + 0.35, 1.2, { hull: 0.014 }); B.sph(flat('#ffe9a8'), 0.08, DX + 2.5, FLOOR + 0.36, 1.31);
    DG.add(B.build({ cast: false }));
    const dp = makePump({ base: false });
    dp.g.position.set(DX + 1.75, 0, -0.45);
    DG.add(dp.g);
    // the seep: a brown stain from the crumbling wall to the well, then drips
    const stain = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.3), flat('#6b4a2a'));
    stain.position.x = 0.54;
    seep.add(stain);
    seep.position.set(DX + 0.08, -2.95, 0.045);
    seep.rotation.z = Math.atan2(-0.72, 0.95);
    DG.add(seep);
    for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), flat('#8a6234')); DG.add(m); drops.push(m); }
    plume = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), new THREE.MeshBasicMaterial({ color: '#7a5a30', transparent: true, opacity: 0.8 }));
    plume.position.set(DX + 1.62, -4.78, 0.04);
    DG.add(plume);
    // the earth still covering the spot, until the diggers clear it
    const cb = new Batch();
    cb.box(toon('#46608e'), 1.5, 1.5, 0.2, 0, 0, 0, { hull: 0.03 });
    cb.sph('#4d6896', 0.5, -0.4, 0.5, 0.1, { hull: 0.03 }); cb.sph('#3a527c', 0.45, 0.4, -0.3, 0.12, { hull: 0.03 });
    cover.add(cb.build({ cast: false }));
    DG.add(cover);
    // the bucket's water and the blob going down the drain
    const pour = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1, 0.07), flat('#b9a888'));
    pour.position.y = -0.5;
    pourG.add(pour);
    DG.add(pourG);
    pipeBlob = new THREE.Mesh(new THREE.CircleGeometry(0.085, 12), flat('#8a6234'));
    DG.add(pipeBlob);
  }
  const lblCess = plaque(DG, ['CESSPOOL'], 1.2, 0.36, DX - 0.72, -1.66, 0.42, {});
  const lblWellD = plaque(DG, ['WELL'], 0.95, 0.38, DX + 1.75, -1.95, 0.42, { bg: '#8fd4ee' });
  const lbl3ft = new THREE.Group();
  {
    const b = new Batch(), red = flat('#e8392c');
    b.box(red, 0.86, 0.06, 0.03, 0, 0, 0, { noEdge: true });
    for (const sg of [-1, 1]) { b.box(red, 0.06, 0.34, 0.03, sg * 0.43, 0, 0, { noEdge: true }); }
    lbl3ft.add(b.build({ cast: false }));
    plaque(lbl3ft, ['UNDER 3 FEET'], 1.9, 0.42, 0, 0.72, 0.05, { bg: '#e8392c', fg: '#fff6e6' });
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.5, 0.02), flat('#e8392c'));
    stem.position.y = 0.26;
    lbl3ft.add(stem);
    lbl3ft.position.set(DX + 0.55, -1.72, 0.45);
    DG.add(lbl3ft);
  }
  const spade = new THREE.Group();
  { const b = new Batch(); b.cyl(toonMap(woodTex('#a9794d', 6, 1)), 0.03, 0.03, 1.1, 0, 0.15, 0, { seg: 8, hull: 0.01 }); b.box('#9aa4ac', 0.26, 0.34, 0.03, 0, -0.56, 0, { hull: 0.012 }); b.box(toonMap(woodTex('#a9794d', 6, 1)), 0.2, 0.05, 0.05, 0, 0.7, 0, { hull: 0.01 }); spade.add(b.build()); DG.add(spade); }
  const spade2 = spade.clone();
  spade2.position.set(DX + 0.72, FLOOR + 0.62, 0.45); spade2.rotation.z = -0.12;
  DG.add(spade2);
  const digA = regChar(DG, sets.digA, DX - 0.85, FLOOR, 0.6, 0, (t) => {
    const found = smooth((t - W.found + 0.2) / 0.3), dig = Math.sin(t * 7.5) * (1 - found);
    digA.pose({ hip: -0.04 * Math.abs(dig), lean: 0.1 * dig - 0.05 * found, head: lerp(-0.1, 0.18, found), armR: { x: 0.36 + 0.06 * dig, y: 1.05 + 0.12 * dig, bend: 1 }, armL: { x: 0.14 + 0.06 * dig, y: 0.82 + 0.12 * dig, bend: -1 },
      mouth: found > 0.5 ? 'o' : 'smile', blink: false });
    spade.position.set(DX - 0.85 + 0.34 + 0.08 * dig, FLOOR + 0.78 + 0.12 * dig, 0.66);
    spade.rotation.z = -0.5 - 0.25 * dig;
  });
  const digB = regChar(DG, sets.digB, DX + 0.12, FLOOR, 0.65, 0, (t) => {
    const found = smooth((t - W.found + 0.1) / 0.3);
    digB.pose({ hip: 0.006 * Math.sin(t * 2.4), lean: -0.06 * found, head: 0.16 * found, armR: found > 0.3 ? { x: 0.4, y: lerp(1.1, 1.66, found) + 0.02 * Math.sin(t * 7), bend: 1 } : { x: 0.3, y: 1.0, bend: 1 }, armL: { hang: -0.12 },
      mouth: found > 0.5 ? 'open' : 'smile', blink: false });
  });
  const mBucket = makeBucket();
  const mum = regChar(DG, sets.mum, DX - 1.32, 0, -0.42, 0, (t) => {
    const tip = smooth((t - W.tipped + 0.3) / 0.35), wk = clamp01((t - 62.45) / 0.75);
    mum.g.visible = t > 62.4;
    mum.g.position.x = lerp(DX - 2.45, DX - 1.32, wk);
    if (wk < 1) { stepDir(mum, 1); mum.pose({ ...walkPose(t * 1.9), armR: { x: 0.3, y: 0.95, bend: 1 }, mouth: 'smile', blink: false }); upright(mum, 1, mBucket); return; }
    mum.body.scale.x = 1;
    mum.pose({ hip: 0.006 * Math.sin(t * 2.3), lean: 0.08 * tip, head: 0.08, armR: { x: lerp(0.3, 0.5, tip), y: lerp(0.95, 1.12, tip), bend: 1 }, armL: { x: lerp(-0.12, 0.3, tip), y: lerp(0.9, 0.98, tip), bend: -1 }, mouth: 'smile', blink: blinkAt(t) });
    upright(mum, 1, mBucket, -1.9 * tip);
  });
  mum.arms[1].hand.add(mBucket);
  anims.push((t) => {
    if (!DG.visible) return;
    const u = smooth((t - W.found + 0.25) / 0.45);
    cover.position.set(DX + 0.55, -3.3 - 2.6 * u * u, 0.3); cover.rotation.z = -0.5 * u; cover.visible = false;
    const s = smooth((t - W.found) / 0.9);
    seep.visible = s > 0.001; seep.scale.set(Math.max(s, 0.001), 1, 1);
    drops.forEach((m, i) => {
      const k = ((t - W.leak) * 0.7 + i / drops.length) % 1, on = t > W.leak + i * 0.12;
      m.visible = on;
      if (k < 0.55) { const a = k / 0.55; m.position.set(DX + lerp(0.1, 1.2, a), lerp(-2.95, -3.72, a) + 0.03 * Math.sin(a * 20 + i), 0.06); }
      else { const a = (k - 0.55) / 0.45; m.position.set(DX + 1.32 + 0.04 * i * a, lerp(-3.75, -4.42, a * a), 0.06); }
    });
    const pl = smooth((t - W.leak - 0.6) / 2.5);
    plume.visible = pl > 0.01; plume.scale.set(0.3 + 0.9 * pl, 0.25 + 0.75 * pl, 1);
    showAt(lblCess, t, W.cesspool); showAt(lbl3ft, t, W.three - 0.1); showAt(lblWellD, t, W.well - 0.1);
    if (t > 61.95) for (const l of [lblCess, lbl3ft, lblWellD]) { const k = 1 - smooth((t - 61.95) / 0.25); l.visible = k > 0.01; l.scale.setScalar(Math.max(k, 0.001)); } // gone before the camera climbs to the street
    const pr = clamp01((t - W.tipped) / 0.25), end = clamp01((t - W.tipped - 0.75) / 0.2);
    pourG.visible = pr > 0 && end < 1;
    pourG.position.set(DX - 0.66, 1.0 - 0.9 * end, -0.3); pourG.scale.set(1, Math.max(0.01, (pr - end) * 0.9), 1);
    const pb = clamp01((t - W.tipped - 0.3) / 0.7);
    pipeBlob.visible = pb > 0 && pb < 1; pipeBlob.position.set(DX - 0.62, lerp(-0.1, -1.9, pb), 0.26);
  });

  // ---- update -----------------------------------------------------------------------
  const camV = new THREE.Vector3();
  const ranges = [[ST, -100, 50], [HL, 50, 150], [MP, 150, 250], [DG, 250, 350]];
  function update(t, camPos) {
    camV.copy(camPos);
    for (const [p, a, b] of ranges) p.visible = camPos.x > a && camPos.x < b;
    for (const f of anims) f(t);
    for (const { c, baseYaw, fn, parent } of chars) {
      if (!parent.visible) continue;
      const by = typeof baseYaw === 'function' ? baseYaw(t) : baseYaw;
      c.face(camV, by);
      if (fn) fn(t);
      c.face(camV, by);
    }
  }
  return { g, update };
}
