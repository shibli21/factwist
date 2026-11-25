// 013: helpers, textures and props shared by the places, and the cast (built once).
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, plasterTex, brickTex, stoneTex, ironTex,
  Batch, barrel, crate, lampPost,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';

export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const lerp = (a, b, u) => a + (b - a) * u;
export const pop = (x) => { x = clamp01(x); return x <= 0 ? 0.0001 : smooth(x) * (1 + 0.3 * Math.sin(Math.PI * x)); };
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const blinkAt = (t, p = 2.9, o = 1.3) => Math.abs((t % p) - o) < 0.07;
export const _tc = new Map();
export const once = (k, f) => { if (!_tc.has(k)) _tc.set(k, f()); return _tc.get(k); };
export const label = (lines, o = {}) => toonMap(signTex(lines, { worn: false, ...o }));

// A box whose texture is laid out in metres (the kit's brick, plaster and my street textures repeat every 2 m)
export function wbox(B, mat, w, h, d, x, y, z, o = {}) {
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
export function settTex() {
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
export function flagTex() {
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
export function slateTex() {
  return once('slate', () => tex(256, 256, (c, w, h) => {
    const r = rng(12);
    c.fillStyle = '#4f5a6c'; c.fillRect(0, 0, w, h);
    for (let j = 0; j < 8; j++) for (let i = -1; i < 7; i++) {
      c.fillStyle = ['#5d6a80', '#566278', '#66728a'][Math.floor(r() * 3)];
      c.fillRect(i * 40 + (j % 2) * 20 + 2, j * 32 + 2, 36, 28);
    }
  }, [3, 4]));
}
export function shutterTex(col) {
  return once('sh' + col, () => tex(64, 128, (c, w, h) => {
    c.fillStyle = col; c.fillRect(0, 0, w, h);
    for (let y = 12; y < h - 8; y += 9) { c.fillStyle = shade(col, -0.1); c.fillRect(8, y, w - 16, 4); c.fillStyle = shade(col, 0.1); c.fillRect(8, y + 4, w - 16, 2); }
    c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(2, 2, w - 4, h - 4);
  }));
}
export function hazeWindowTex() {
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
export function portraitTex() {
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
export function pageTex(key, lines, o = {}) {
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
export function listTex() {
  return once('list', () => tex(128, 384, (c, w, h) => {
    c.fillStyle = '#fbf4dc'; c.fillRect(0, 0, w, h);
    c.strokeStyle = INK; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6);
    for (let y = 30; y < h - 16; y += 26) {
      c.lineWidth = 5; c.strokeStyle = 'rgba(43,35,44,0.75)'; c.beginPath(); c.moveTo(34, y); c.lineTo(w - 16, y); c.stroke();
      c.strokeStyle = '#c9412f'; c.lineWidth = 5; c.beginPath(); c.moveTo(10, y - 4); c.lineTo(16, y + 4); c.lineTo(26, y - 9); c.stroke();
    }
  }));
}
export function earthTex() {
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
export const STREETS = [
  [-9, 0, 9, 0], [-9, -4.6, 9, -4.6], [-9, 4.2, 9, 4.2], [-9, -9, 9, -9], [-9, 8.2, 9, 8.2],
  [-5.2, -12, -5.2, 10], [4.8, -12, 4.8, 10], [1.2, -12, 1.2, 0], [-0.9, 0, -0.9, 10],
];
export const BREW = [1.65, -4.15, 4.35, -0.45], WORK = [-4.75, -8.55, 0.75, -5.05]; // the two blocks with no bars: x0, z0, x1, z1
export function mapTex() {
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
export function distSeg(x, z, [x0, z0, x1, z1]) {
  const dx = x1 - x0, dz = z1 - z0, u = clamp01(((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz));
  return Math.hypot(x - x0 - u * dx, z - z0 - u * dz);
}
export function barPiles() {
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
export function makePump(o = {}) {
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
export function makeBucket(s = 1) {
  const b = new Batch();
  b.cyl('#b07a48', 0.17 * s, 0.13 * s, 0.28 * s, 0, -0.16 * s, 0, { hull: 0.014, seg: 12 });
  for (const y of [-0.07, -0.24]) b.cyl('#55606a', 0.165 * s, 0.155 * s, 0.035 * s, 0, y * s, 0, { seg: 12, noEdge: true });
  b.cyl(flat('#5fb6dc'), 0.15 * s, 0.15 * s, 0.01, 0, -0.03 * s, 0, { seg: 12, noEdge: true });
  return b.build();
}
export const BRICKS = ['#c2955f', '#b27d5a', '#cba36c', '#a8765a', '#bd8a5e'];
export const STUCCO = ['#efe5cf', '#e6dac0', '#f1e9d7'];
export const DOORS = ['#2f6f6a', '#8a3c34', '#34558a', '#5a4a8a', '#3f6a52'];
export const SHUT = ['#3f7a5c', '#3d6088', '#7a3f3a', '#56703c'];
export const brickM = (c, s) => once('bm' + c + s, () => toonMap(brickTex(c, s)));
export const stuccoM = (c, s) => once('sm' + c + s, () => toonMap(plasterTex(c, s)));

// One narrow London terrace house, 4 m wide, its front on the plane z = zf facing +z. Returns its windows (for shutters).
export function house(B, xc, zf, o = {}) {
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
export function staticShutters(B, h, zf, M, seed, closedP = 0.7) {
  const r = rng(seed * 13 + 1), mat = toonMap(shutterTex(h.shut)), X = (e = {}) => (M ? { ...e, M } : e);
  for (const q of h.wins) {
    const closed = r() < closedP;
    for (const sg of [-1, 1]) B.box(mat, q.w / 2 - 0.01, q.h, 0.05, q.x + sg * (closed ? q.w / 4 : q.w * 0.75), q.y + q.h / 2, zf + 0.07, X({ noEdge: true }));
  }
}
export function plaque(parent, lines, w, h, x, y, z, o = {}) {
  const p = new THREE.Group(), b = new Batch();
  b.box(flat(INK), w + 0.1, h + 0.1, 0.05, 0, 0, 0, { noEdge: true });
  b.plane(label(lines, { w: 800, h: Math.max(80, Math.round((800 * h) / w)), bg: o.bg || '#f5be32', fg: o.fg || INK, pad: o.pad ?? 0.13 }), w, h, 0, 0, 0.03);
  p.add(b.build({ cast: false }));
  p.position.set(x, y, z);
  p.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
  parent.add(p);
  return p;
}
export const showAt = (p, t, at, d = 0.25) => { const u = pop((t - at) / d); p.visible = u > 0.01; p.scale.setScalar(Math.max(u, 0.001)); };

// ---- the cast (built once, shared by the places) ----
let _sets = null;
export function castSets() {
  if (_sets) return _sets;
  _sets = {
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
  return _sets;
}
