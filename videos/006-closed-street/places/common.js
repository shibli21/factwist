// 006: what the places share: textures, small builders, the street canyon, the lights and the people.
// (Moved unchanged from the old scene.js.)
import * as THREE from 'three';
import {
  INK, rng, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, plasterTex,
  Batch, boxMesh, building, lampPost, canopyTree, foregroundCanopy, stoneTex, ironTex, meadowTex, waterTex,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';

export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const lerp = (a, b, u) => a + (b - a) * u;
export const pop = (x) => { x = clamp01(x); return x <= 0 ? 0.0001 : smooth(x) * (1 + 0.3 * Math.sin(Math.PI * x)); };
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function TM(x, y, z, o = {}) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0));
  const s = o.s || 1;
  return new THREE.Matrix4().compose(V3(x, y, z), q, V3(s, s, s));
}
export const _tc = new Map();
export const once = (k, f) => { if (!_tc.has(k)) _tc.set(k, f()); return _tc.get(k); };
export const label = (lines, o = {}) => toonMap(signTex(lines, { worn: false, ...o }));

// ---- textures -------------------------------------------------------------------
export function asphaltTex(seed, repeat) {
  return tex(512, 512, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#6f7480'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { c.fillStyle = ['rgba(150,156,168,0.35)', 'rgba(60,62,72,0.3)', 'rgba(120,124,136,0.35)'][i % 3]; c.beginPath(); c.ellipse(r() * w, r() * h, 30 + r() * 90, 8 + r() * 22, 0, 0, TAU); c.fill(); }
    wear(c, w, h, r, { stains: 6, chips: 6, scratches: 8 });
  }, repeat);
}
export function pavingTex(seed, repeat) {
  return tex(512, 512, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#cfc8b8'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(90,84,80,0.5)'; c.lineWidth = 4;
    for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 128); c.lineTo(w, i * 128); c.stroke(); }
    wear(c, w, h, r, { stains: 5, chips: 5, scratches: 5 });
  }, repeat);
}
export function stripeTex() {
  return once('stripe', () => tex(512, 64, (c, w, h) => {
    c.fillStyle = '#fbf6e6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#f0782a';
    for (let x = -64; x < w; x += 128) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 64, h); c.lineTo(x + 128, 0); c.lineTo(x + 64, 0); c.closePath(); c.fill(); }
  }));
}
export function boardTex() {
  return once('board', () => tex(512, 512, (c, w, h) => {
    const r = rng(31);
    c.fillStyle = '#24483f'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { c.fillStyle = i % 2 ? 'rgba(220,240,230,0.06)' : 'rgba(10,25,20,0.12)'; c.beginPath(); c.ellipse(r() * w, r() * h, 40 + r() * 120, 10 + r() * 30, (r() - 0.5) * 0.6, 0, TAU); c.fill(); }
  }));
}
// Braess's network as a chalk drawing
export function diagramTex() {
  return once('diagram', () => tex(900, 600, (c, w, h) => {
    c.drawImage(boardTex().image, 0, 0, w, h);
    c.lineCap = 'round'; c.strokeStyle = '#f6efdc'; c.fillStyle = '#f6efdc';
    const S = [130, 300], E = [770, 300], A = [450, 120], B = [450, 480];
    const line = (p, q, lw, col = '#f6efdc') => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); };
    line(S, A, 8); line(B, E, 8); line(A, E, 20); line(S, B, 20);
    c.setLineDash([18, 16]); line(A, B, 9, '#f5be32'); c.setLineDash([]);
    for (const p of [S, E, A, B]) { c.fillStyle = '#f6efdc'; c.beginPath(); c.arc(p[0], p[1], 26, 0, TAU); c.fill(); }
    c.fillStyle = '#24483f'; c.font = 'bold 34px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('S', S[0], S[1] + 2); c.fillText('E', E[0], E[1] + 2); c.fillText('A', A[0], A[1] + 2); c.fillText('B', B[0], B[1] + 2);
    c.fillStyle = '#f5be32'; c.font = 'bold 54px Georgia'; c.fillText('?', 505, 300);
  }));
}
export function dialTex() {
  return once('dial', () => tex(512, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#f4ecd6'; c.beginPath(); c.arc(256, 256, 250, 0, TAU); c.fill();
    c.lineWidth = 40;
    c.strokeStyle = '#62a35a'; c.beginPath(); c.arc(256, 256, 195, Math.PI * 0.85, Math.PI * 1.5); c.stroke();
    c.strokeStyle = '#d8402f'; c.beginPath(); c.arc(256, 256, 195, Math.PI * 1.5, Math.PI * 2.15); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 16; c.beginPath(); c.arc(256, 256, 244, 0, TAU); c.stroke();
    c.fillStyle = INK; c.textAlign = 'center'; c.font = 'bold 56px Georgia'; c.fillText('TRIP TIME', 256, 400);
  }));
}

// ---- cars -----------------------------------------------------------------------
// local frame: front at +z, wheels on y = 0
export function carGroup(color, taxi = false) {
  const B = new Batch(), h = 0.03;
  B.box(color, 1.75, 0.55, 4.1, 0, 0.62, 0, { hull: h });
  B.box('#a8dcec', 1.5, 0.5, 2.0, 0, 1.12, -0.15, { hull: h, noEdge: true });
  B.box(color, 1.58, 0.07, 2.08, 0, 1.4, -0.15, { hull: h * 0.6, noEdge: true });
  for (const sx of [-0.77, 0.77]) for (const z of [-1.05, 0.72]) B.box(color, 0.06, 0.5, 0.1, sx, 1.12, z - 0.15 + (z > 0 ? 0.13 : -0.0), { noEdge: true });
  for (const sx of [-0.9, 0.9]) for (const z of [-1.3, 1.3]) {
    B.cyl('#2f2b33', 0.34, 0.34, 0.26, sx, 0.34, z, { rz: Math.PI / 2, hull: h * 0.7, seg: 14, noEdge: true });
    B.cyl('#b9bdc0', 0.15, 0.15, 0.28, sx, 0.34, z, { rz: Math.PI / 2, seg: 8, noEdge: true });
  }
  B.box('#8a8f92', 1.8, 0.14, 0.12, 0, 0.42, 2.08, { noEdge: true });
  B.box('#8a8f92', 1.8, 0.14, 0.12, 0, 0.42, -2.08, { noEdge: true });
  for (const sx of [-0.6, 0.6]) { B.box(flat('#fff0b8'), 0.3, 0.16, 0.04, sx, 0.72, 2.06, { noEdge: true }); B.box(flat('#d8402f'), 0.3, 0.14, 0.04, sx, 0.72, -2.06, { noEdge: true }); }
  if (taxi) {
    B.box(flat('#fff6e6'), 0.6, 0.2, 0.24, 0, 1.54, -0.1, { hull: 0.015, noEdge: true });
    for (let i = 0; i < 9; i++) B.box(flat(i % 2 ? INK : '#fff6e6'), 0.02, 0.1, 0.2, 0.885, 0.78, -0.8 + i * 0.2, { noEdge: true });
    for (let i = 0; i < 9; i++) B.box(flat(i % 2 ? '#fff6e6' : INK), 0.02, 0.1, 0.2, -0.885, 0.78, -0.8 + i * 0.2, { noEdge: true });
  }
  return B.build();
}
export const CAR_COLORS = ['#f5c518', '#d8402f', '#3f7fb5', '#5aa66a', '#f5c518', '#e9e2d0', '#8a5aa8', '#f08a2e'];

// polyline with arc-length lookup (model roads and car routes)
export function polyline(pts) {
  const p = pts.map(([x, z]) => new THREE.Vector2(x, z)), cum = [0];
  for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + p[i].distanceTo(p[i - 1]));
  const L = cum[cum.length - 1];
  return {
    pts: p, L,
    at(u) {
      const d = clamp01(u) * L;
      let i = 1;
      while (i < p.length - 1 && cum[i] < d) i++;
      const k = (d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
      return { x: lerp(p[i - 1].x, p[i].x, k), z: lerp(p[i - 1].y, p[i].y, k), ry: Math.atan2(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y) };
    },
  };
}
export function curvePts(ctrl, n = 28) {
  const c = new THREE.CatmullRomCurve3(ctrl.map(([x, z]) => V3(x, 0, z)));
  return c.getPoints(n).map((v) => [v.x, v.z]);
}
export function roadStrip(B, mat, pts, w, y, M) {
  for (let i = 1; i < pts.length; i++) {
    const [x0, z0] = pts[i - 1], [x1, z1] = pts[i], len = Math.hypot(x1 - x0, z1 - z0);
    B.box(mat, w, 0.05, len + w * 0.5, (x0 + x1) / 2, y, (z0 + z1) / 2, { ry: Math.atan2(x1 - x0, z1 - z0), noEdge: true, M });
  }
}

// ---- main world builder -----------------------------------------------------------

// street canyon: road along z, kerbs, buildings both sides
export function canyon(P, cx, roadW, seed, zFar = -52) {
  const B = new Batch(), half = roadW / 2, r = rng(seed);
  B.box(toonMap(asphaltTex(seed, [2, 10])), roadW, 0.06, 80, cx, 0.03, -26, { noEdge: true });
  for (const s of [-1, 1]) B.box(toonMap(pavingTex(seed + 1, [1, 30])), 2.4, 0.2, 80, cx + s * (half + 1.2), 0.1, -26, { noEdge: true });
  for (let z = 8; z > zFar; z -= 4) B.box(flat('#f3ecd8'), 0.14, 0.02, 1.8, cx, 0.075, z, { noEdge: true });
  P.add(B.build());
  const bricks = ['#a9573f', '#c9a070', '#8f6a5a', '#b7754a', '#9a8a7a', '#b0604a'];
  for (const s of [-1, 1]) {
    let z = 10;
    for (let i = 0; i < 7; i++) {
      const D = 8 + Math.floor(r() * 3), floors = 5 + Math.floor(r() * 5);
      const b = building({ W: 9, D, floors, seed: seed * 10 + i + (s > 0 ? 50 : 0), brick: bricks[Math.floor(r() * bricks.length)], awning: r() < 0.5 });
      b.position.set(cx + s * (half + 2.4 + 4.5), 0, z - D / 2);
      P.add(b);
      z -= D + 0.6;
    }
  }
}

// The lights the shots use (from the old camera.js).
export const CITY = { key: '#fff2d6', keyI: 2.15, sky: '#c2e2ff', gnd: '#b9a58a', hemiI: 1.55, fog: '#d6ebfa', dome: '#ffffff' };
export const ROOM = { key: '#ffdca6', keyI: 1.9, sky: '#ffeccc', gnd: '#8a6a52', hemiI: 1.45, fog: '#e8d4b0', dome: '#ffe9c8' };
export const MODEL = { key: '#fff4dc', keyI: 2.0, sky: '#bfe0f5', gnd: '#3a4f6a', hemiI: 1.5, fog: '#1d3350', dome: '#2a456c' };

// The character art sets, made once.
let _sets = null;
export function charSets() {
  if (_sets) return _sets;
  const workerA = makeSet({ skin: '#f0d0ae', hair: '#4a3020', jacket: '#f0782a', tie: '#f5e04a', hat: 'cap', hatColor: '#f5c518', eye: 'calm', look: 0.6, seed: 11 });
  const workerB = makeSet({ skin: '#c99872', hair: '#2e2622', jacket: '#f0782a', tie: '#f5e04a', hat: 'cap', hatColor: '#f5c518', eye: 'happy', look: -0.6, seed: 12 });
  const cabbieO = { skin: '#f3d6b8', hair: '#5a3c28', jacket: '#3f6f93', tie: '#e0a52e', hat: 'cap', hatColor: '#3a3440', pattern: 'stripes', look: 0.7, seed: 21 };
  const cabbieStern = makeSet({ ...cabbieO, eye: 'stern' }), cabbieWide = makeSet({ ...cabbieO, eye: 'wide' });
  const braessSet = makeSet({ skin: '#f6dfc6', hair: '#8a8580', jacket: '#6b5a48', tie: '#8c3b30', glasses: true, eye: 'smug', look: -0.5, seed: 31 });
  const strollA = makeSet({ skin: '#f5dcc0', hair: '#2a2226', jacket: '#d8607a', tie: '#fbf6e6', eye: 'happy', pattern: 'floral', look: 0.6, seed: 41 });
  const strollB = makeSet({ skin: '#f2d4b6', hair: '#2a2226', jacket: '#3f8f8a', tie: '#f5be32', eye: 'happy', look: -0.6, seed: 42 });
  _sets = { workerA, workerB, cabbieStern, cabbieWide, braessSet, strollA, strollB };
  return _sets;
}
