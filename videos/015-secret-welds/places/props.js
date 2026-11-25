// 015: helpers and textures shared by the places, and the cast (built once).
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, plasterTex,
  Batch, boxMesh, building, canopyTree, stoneTex, edgeLines,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';

export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const lerp = (a, b, u) => a + (b - a) * u;
export const pop = (x) => { x = clamp01(x); return x <= 0 ? 0.0001 : smooth(x) * (1 + 0.3 * Math.sin(Math.PI * x)); };
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const show = (o, t, at, d = 0.25) => { const u = pop((t - at) / d); o.visible = u > 0.01; o.scale.setScalar(u); };

export function TM(x, y, z, o = {}) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0));
  const s = o.s || 1;
  return new THREE.Matrix4().compose(V3(x, y, z), q, V3(s, s, s));
}
export const _tc = new Map();
export const once = (k, f) => { if (!_tc.has(k)) _tc.set(k, f()); return _tc.get(k); };
// Batch merges by material, and three.js cannot merge indexed with non-indexed geometry (extrusions have no index)
export function indexed(geo) {
  if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i));
  return geo;
}

// ---- labels -------------------------------------------------------------------
export const basicLabel = (lines, o = {}) => new THREE.MeshBasicMaterial({ map: signTex(lines, { worn: false, ...o }) });
export const paintLabel = (lines, o = {}) => toonMap(signTex(lines, { worn: false, ...o }));
// a callout plate with an ink back; origin at its centre
export function makeTag(lines, w, h, o = {}) {
  const { bg = '#f5be32', fg = INK, k = 1, paint = false } = o;
  const g = new THREE.Group(), b = new Batch();
  const lo = { w: 900, h: Math.max(140, Math.round((900 * h) / w)), bg, fg, pad: o.pad ?? 0.13 };
  b.box(flat(INK), w + 0.09 * k, h + 0.09 * k, 0.05 * k, 0, 0, 0, { noEdge: true });
  b.plane(paint ? paintLabel(lines, lo) : basicLabel(lines, lo), w, h, 0, 0, 0.032 * k);
  g.add(b.build({ cast: false }));
  return g;
}

// ---- textures -----------------------------------------------------------------
export function speckTex(base, seed, repeat, n = 700) {
  return tex(256, 256, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) { c.fillStyle = shade(base, (r() - 0.5) * 0.12); c.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 3); }
    for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,0.07)' : 'rgba(20,20,40,0.07)'; c.beginPath(); c.ellipse(r() * w, r() * h, 20 + r() * 50, 6 + r() * 14, 0, 0, TAU); c.fill(); }
  }, repeat);
}
export function paveTex(base, repeat) {
  return tex(256, 256, (c, w, h) => {
    const r = rng(5);
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = shade(base, (r() - 0.5) * 0.06); c.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); }
    c.strokeStyle = 'rgba(60,56,70,0.4)'; c.lineWidth = 2;
    for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); }
    for (let i = 0; i < 300; i++) { c.fillStyle = shade(base, (r() - 0.5) * 0.1); c.fillRect(r() * w, r() * h, 3, 2); }
  }, repeat);
}
// silver cladding with dark ribbon windows; n floors up the face
export function towerTex(n) {
  return once('tower' + n, () => tex(128, 128, (c, w, h) => {
    c.fillStyle = '#eef1f4'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d3dae2'; c.fillRect(0, h * 0.38, w, h * 0.06);
    c.fillStyle = '#3d5f86'; c.fillRect(0, h * 0.44, w, h * 0.56);
    c.fillStyle = '#5f88b4'; c.fillRect(0, h * 0.44, w, h * 0.16);
    c.fillStyle = '#2b3f5c'; for (let i = 0; i < 4; i++) c.fillRect((i * w) / 4, h * 0.44, 4, h * 0.56);
  }, [n > 20 ? 8 : 3, n]));
}
export function windowTex(base, seed, repeat) {
  return tex(128, 128, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = r() < 0.3 ? '#bfdcec' : r() < 0.5 ? '#4d6788' : '#5f7fa4'; c.fillRect(i * 32 + 7, j * 32 + 7, 18, 20); }
  }, repeat);
}
export function skyTex(night) {
  return once('sky' + night, () => tex(768, 512, (c, w, h) => {
    const r = rng(night ? 19 : 23);
    const g = c.createLinearGradient(0, 0, 0, h);
    if (night) { g.addColorStop(0, '#111c48'); g.addColorStop(0.6, '#2f4a94'); g.addColorStop(1, '#5673c0'); } else { g.addColorStop(0, '#4f9be0'); g.addColorStop(0.6, '#bfe4fb'); g.addColorStop(1, '#f3fbff'); }
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (night) for (let i = 0; i < 70; i++) { c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(r() * w, r() * h * 0.5, 2, 2); }
    const layers = night ? [['#22347a', 0.42, 12], ['#182660', 0.58, 10], ['#101a48', 0.74, 8]] : [['#a9c2de', 0.42, 12], ['#7f9dc4', 0.58, 10], ['#5c7aa8', 0.74, 8]];
    for (const [col, base, n] of layers) {
      let x = -20;
      for (let i = 0; i < n; i++) {
        const bw = 46 + r() * 60, bh = h * (1 - base) * (0.55 + r() * 0.75), top = h - bh;
        c.fillStyle = col; c.fillRect(x, top, bw, bh);
        c.fillStyle = night ? 'rgba(255,214,120,0.9)' : 'rgba(235,246,255,0.75)';
        for (let yy = top + 14; yy < h - 10; yy += 22) for (let xx = x + 8; xx < x + bw - 10; xx += 16) if (r() < (night ? 0.38 : 0.5)) c.fillRect(xx, yy, 7, 11);
        x += bw + 4 + r() * 10;
      }
    }
  }));
}
export function clockTex() {
  return once('clock', () => tex(256, 256, (c) => {
    c.fillStyle = '#f6efdc'; c.fillRect(0, 0, 256, 256);
    c.strokeStyle = INK; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; c.lineWidth = i % 3 ? 5 : 10; c.beginPath(); c.moveTo(128 + 96 * Math.sin(a), 128 - 96 * Math.cos(a)); c.lineTo(128 + 112 * Math.sin(a), 128 - 112 * Math.cos(a)); c.stroke(); }
    const hand = (a, len, lw) => { c.lineWidth = lw; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + len * Math.sin(a), 128 - len * Math.cos(a)); c.stroke(); };
    hand((8 / 12) * TAU, 62, 13); hand(0, 92, 8);
    c.fillStyle = '#e8392c'; c.beginPath(); c.arc(128, 128, 9, 0, TAU); c.fill();
  }));
}
export function glowTex() {
  return once('glow', () => tex(128, 128, (c) => {
    c.clearRect(0, 0, 128, 128);
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  }));
}
export const addMat = (color, opacity = 1) => new THREE.MeshBasicMaterial({ map: glowTex(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });
export function maskTex() {
  return once('mask', () => tex(256, 280, (c) => {
    c.clearRect(0, 0, 256, 280);
    c.fillStyle = '#46505e'; c.strokeStyle = INK; c.lineWidth = 12; c.lineJoin = 'round';
    c.beginPath(); c.roundRect(22, 14, 212, 252, 58); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.14)'; c.beginPath(); c.roundRect(40, 28, 60, 220, 30); c.fill();
    c.fillStyle = '#8fdcff'; c.lineWidth = 9; c.beginPath(); c.roundRect(60, 86, 136, 62, 10); c.fill(); c.stroke();
    c.fillStyle = '#ffffff'; c.fillRect(74, 96, 46, 12);
  }));
}
export function spiralTex() {
  return once('spiral', () => tex(256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.fillStyle = '#e8392c'; c.strokeStyle = INK; c.lineWidth = 10;
    c.beginPath(); c.arc(128, 128, 118, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = '#fff6e6'; c.lineWidth = 20; c.lineCap = 'round';
    for (const off of [0, Math.PI]) { c.beginPath(); for (let a = 0.4; a < 4.6; a += 0.1) { const rr = 14 + a * 19; const x = 128 + rr * Math.cos(a + off), y = 128 + rr * Math.sin(a + off); a === 0.4 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
    c.fillStyle = '#fff6e6'; c.beginPath(); c.arc(128, 128, 17, 0, TAU); c.fill();
  }));
}
// the coast: land to the west, sea to the east. u -1.5..1.5, v 0..4.2 (v up)
export const COAST = [[-0.1, 0], [-0.45, 0.5], [-0.6, 1.0], [-0.15, 1.5], [-0.05, 1.9], [-0.25, 2.4], [0.02, 2.9], [0.3, 3.25], [0.75, 3.4], [1.05, 3.75], [0.9, 4.0], [1.3, 4.2]];
export function mapTex() {
  return once('map', () => tex(600, 840, (c, w, h) => {
    const r = rng(41), P = (u, v) => [((u + 1.5) / 3) * w, (1 - v / 4.2) * h];
    c.fillStyle = '#4fa9d8'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { c.fillStyle = i % 2 ? 'rgba(235,250,255,0.35)' : 'rgba(20,90,150,0.18)'; c.beginPath(); c.roundRect(r() * w, r() * h, 30 + r() * 60, 5, 3); c.fill(); }
    c.beginPath(); c.moveTo(...P(-1.5, 0));
    for (const [u, v] of COAST) c.lineTo(...P(u, v));
    c.lineTo(...P(-1.5, 4.2)); c.closePath();
    c.fillStyle = '#cfe2a0'; c.fill();
    c.save(); c.clip();
    for (let i = 0; i < 40; i++) { c.fillStyle = ['rgba(150,190,110,0.5)', 'rgba(236,224,170,0.6)', 'rgba(120,170,100,0.35)'][i % 3]; c.beginPath(); c.ellipse(r() * w * 0.7, r() * h, 20 + r() * 70, 10 + r() * 30, r(), 0, TAU); c.fill(); }
    c.restore();
    c.strokeStyle = INK; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); c.moveTo(...P(-0.1, 0)); for (const [u, v] of COAST) c.lineTo(...P(u, v)); c.stroke();
    c.strokeStyle = 'rgba(43,35,44,0.22)'; c.lineWidth = 2;
    for (let x = 60; x < w; x += 120) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 60; y < h; y += 120) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    // compass
    c.fillStyle = INK; c.beginPath(); c.moveTo(70, 780); c.lineTo(84, 720); c.lineTo(98, 780); c.closePath(); c.fill();
    c.lineWidth = 14; c.strokeStyle = INK; c.strokeRect(7, 7, w - 14, h - 14);
  }));
}
export function cityMapTex() {
  return once('citymap', () => tex(512, 340, (c, w, h) => {
    const r = rng(8);
    c.fillStyle = '#f1e8cf'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { c.fillStyle = r() < 0.12 ? '#a9cf8a' : shade('#b9c6d6', (r() - 0.5) * 0.1); c.fillRect(i * 57 + 8, j * 57 + 8, 44, 44); }
    c.strokeStyle = INK; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8);
  }));
}
export function calendarTex() {
  return once('cal', () => tex(400, 460, (c, w, h) => {
    c.fillStyle = '#fbf6e6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d8402f'; c.fillRect(0, 0, w, 130);
    c.fillStyle = '#fff6e6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 60px Georgia'; c.fillText('SEPTEMBER', w / 2, 70);
    c.fillStyle = '#c9c2b0';
    for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) c.fillRect(22 + i * 52, 160 + j * 70, 40, 52);
    c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
  }));
}
// two drawings of the same steel joint: his (welded seams) and the builder's (four bolts)
export function sheetTex(kind) {
  return once('sheet' + kind, () => tex(420, 480, (c, w, h) => {
    const blue = kind === 'welded';
    c.fillStyle = blue ? '#2f62a8' : '#f6eed8'; c.fillRect(0, 0, w, h);
    const line = blue ? '#f4f8ff' : INK;
    c.strokeStyle = blue ? 'rgba(255,255,255,0.16)' : 'rgba(43,35,44,0.12)'; c.lineWidth = 1.5;
    for (let x = 30; x < w; x += 30) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 30; y < h; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.strokeStyle = line; c.lineWidth = 7; c.lineJoin = 'round';
    c.save(); c.translate(210, 300); c.rotate(-0.5);
    c.strokeRect(-190, -34, 170, 68); c.strokeRect(20, -34, 170, 68); // two lengths of brace
    c.fillStyle = blue ? '#4f86d0' : '#e6d9b4'; c.fillRect(-92, -62, 184, 124); c.strokeRect(-92, -62, 184, 124); // splice plate
    if (blue) {
      c.lineWidth = 6; c.beginPath();
      for (let i = 0; i <= 22; i++) { const x = -92 + (184 * i) / 22; c.lineTo(x, -62 + (i % 2 ? -9 : 9)); }
      c.stroke(); c.beginPath();
      for (let i = 0; i <= 22; i++) { const x = -92 + (184 * i) / 22; c.lineTo(x, 62 + (i % 2 ? -9 : 9)); }
      c.stroke();
    } else {
      for (const [bx, by] of [[-52, -28], [52, -28], [-52, 28], [52, 28]]) {
        c.fillStyle = '#f5be32'; c.beginPath();
        for (let k = 0; k < 6; k++) c.lineTo(bx + 21 * Math.cos((k * TAU) / 6), by + 21 * Math.sin((k * TAU) / 6));
        c.closePath(); c.fill(); c.stroke();
        c.fillStyle = INK; c.beginPath(); c.arc(bx, by, 6, 0, TAU); c.fill();
      }
    }
    c.restore();
    c.lineWidth = 10; c.strokeStyle = blue ? '#f4f8ff' : INK; c.strokeRect(6, 6, w - 12, h - 12);
  }));
}
// the student's sketch: a tower on four stilts under the middle of its sides, and a question mark
export function sketchTex() {
  return once('sketch', () => tex(380, 480, (c, w, h) => {
    c.fillStyle = '#fbf6e6'; c.fillRect(0, 0, w, h);
    c.strokeStyle = INK; c.lineWidth = 8; c.lineJoin = 'round'; c.fillStyle = '#dfe8f2';
    c.beginPath(); c.moveTo(70, 330); c.lineTo(70, 130); c.lineTo(230, 60); c.lineTo(230, 330); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#b9c9da';
    for (const x of [96, 138, 180]) { c.fillRect(x, 330, 26, 90); c.strokeRect(x, 330, 26, 90); }
    c.beginPath(); c.moveTo(30, 422); c.lineTo(290, 422); c.stroke();
    c.fillStyle = '#e8392c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 170px Georgia'; c.fillText('?', 305, 250);
    c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
  }));
}
export function padTex() {
  return once('pad', () => tex(256, 340, (c, w, h) => {
    const r = rng(3);
    c.fillStyle = '#fbe9a0'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c9a23a'; c.fillRect(0, 0, w, 34);
    c.strokeStyle = 'rgba(70,110,170,0.4)'; c.lineWidth = 2;
    for (let y = 64; y < h; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.strokeStyle = INK; c.lineWidth = 4; c.lineCap = 'round';
    for (let y = 58; y < h - 20; y += 30) { c.beginPath(); let x = 24; c.moveTo(x, y); while (x < 60 + r() * 170) { x += 9 + r() * 10; c.lineTo(x, y - 8 + r() * 12); } c.stroke(); }
  }));
}
export function shutterTex() {
  return once('shutter', () => tex(128, 128, (c, w, h) => {
    c.fillStyle = '#b9c2cc'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) { c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(0, y, w, 5); c.fillStyle = 'rgba(40,50,70,0.3)'; c.fillRect(0, y + 12, w, 4); }
  }));
}

// ---- the tower on stilts ---------------------------------------------------------
// Local units: 16 wide, stilts 12 high under the middle of each side, body to 48, slanted top to 64. Origin at the base centre.
export function wedgeGeo(w, h, d) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(-w / 2, h); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  geo.translate(0, 0, -d / 2);
  return indexed(geo);
}
export function addTower(B, M, o = {}) {
  const { hull = 0.1, n = 30, braces = false, skip = null } = o;
  const X = (e = {}) => ({ ...e, M });
  const body = toonMap(towerTex(n)), silver = toon('#eef1f4'), stilt = toon('#dfe4ea');
  for (const [sx, sz] of [[0, 6.4], [0, -6.4], [6.4, 0], [-6.4, 0]]) B.box(stilt, 3.2, 12, 3.2, sx, 6, sz, X({ hull }));
  B.box(toon('#6f819c'), 5.5, 12, 5.5, 0, 6, 0, X({ hull }));
  B.box(body, 16, 36, 16, 0, 30, 0, X({ hull }));
  B.box(silver, 16.3, 0.9, 16.3, 0, 12.45, 0, X({ noEdge: true }));
  const Mw = M.clone().multiply(TM(0, 48, 0));
  B.edge(wedgeGeo(16, 16, 16), Mw, 20);
  B.add(wedgeGeo(16, 16, 16), silver, Mw);
  const k = 1 + (2.4 * hull) / 16, cx = -2.67, cy = 5.33;
  B.add(wedgeGeo(16, 16, 16), hullMat, Mw.clone().multiply(new THREE.Matrix4().makeTranslation(cx, cy, 0)).multiply(new THREE.Matrix4().makeScale(k, k, k)).multiply(new THREE.Matrix4().makeTranslation(-cx, -cy, 0)));
  if (braces) for (let i = 0; i < 4; i++) for (const sg of [-1, 1]) {
    if (skip && skip[0] === i && skip[1] === sg) continue;
    B.box(toon('#3b4a63'), Math.hypot(8, 9), 0.9, 0.4, sg * 4, 12 + i * 9 + 4.5, 8.25, X({ rz: Math.atan2(9, sg * 8), noEdge: true }));
  }
}

// ---- sparks ---------------------------------------------------------------------
export const sparkA = new THREE.MeshBasicMaterial({ color: '#fff6c4', fog: false, side: THREE.DoubleSide });
export const sparkB = new THREE.MeshBasicMaterial({ color: '#ffb347', fog: false, side: THREE.DoubleSide });
export function makeSparks(parent, n, seed, size = 0.035) {
  const r = rng(seed), geo = new THREE.PlaneGeometry(size, size), out = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, i % 3 ? sparkA : sparkB);
    m.visible = false;
    parent.add(m);
    out.push({ m, per: 0.4 + r() * 0.5, ph: r(), a: r() - 0.5, b: r(), c: r(), d: r() - 0.5 });
  }
  return out;
}
// o: origin [x,y,z], spread along x, v: [vx spread, vy, vz], floor y
export function runSparks(S, t, on, o, spread, v, floor = 0.02) {
  for (const s of S) {
    if (!on) { s.m.visible = false; continue; }
    const life = (((t / s.per + s.ph) % 1) + 1) % 1 * s.per;
    let y = o[1] + (0.2 + s.b) * v[1] * life - 4.5 * life * life;
    if (y < floor) y = floor + Math.abs(y - floor) * 0.3;
    s.m.visible = true;
    s.m.position.set(o[0] + s.a * 2 * spread + s.d * v[0] * life, y, o[2] + (0.35 + s.c) * v[2] * life);
    s.m.rotation.z = life * 9 + s.ph * 6;
    s.m.scale.setScalar(1.3 - life / s.per);
  }
}

// ---- small props ------------------------------------------------------------------
export function officeDesk(B, x, z, seed) {
  const r = rng(seed), top = toonMap(woodTex('#c9b08a', 3, 1)), steel = toon('#6f84ad');
  B.box(top, 1.5, 0.05, 0.75, x, 0.74, z, { hull: 0.015 });
  for (const dx of [-0.52, 0.52]) B.box(steel, 0.42, 0.7, 0.68, x + dx, 0.36, z, { hull: 0.012 });
  B.box('#2f7a78', 0.42, 0.13, 0.34, x - 0.32, 0.83, z + 0.02, { hull: 0.012 }); // typewriter
  B.box('#fbf6e6', 0.26, 0.2, 0.012, x - 0.32, 0.98, z - 0.12, { rx: -0.25, noEdge: true });
  B.box(r() < 0.5 ? '#b5452f' : '#2b2a30', 0.2, 0.07, 0.16, x + 0.2, 0.8, z - 0.18, { hull: 0.01 }); // phone
  B.box('#d9c9a0', 0.3, 0.05, 0.24, x + 0.5, 0.79, z + 0.15, { hull: 0.01 });
  B.box('#fbf6e6', 0.26, 0.03, 0.2, x + 0.5, 0.825, z + 0.15, { ry: 0.1, noEdge: true });
  B.box('#b5452f', 0.46, 0.07, 0.44, x, 0.47, z - 0.62, { hull: 0.012 }); // chair
  B.box('#b5452f', 0.46, 0.5, 0.07, x, 0.86, z - 0.85, { hull: 0.012 });
  B.cyl('#39445c', 0.03, 0.03, 0.44, x, 0.22, z - 0.62, { seg: 6, noEdge: true });
  B.cyl('#39445c', 0.22, 0.24, 0.04, x, 0.02, z - 0.62, { seg: 10, noEdge: true });
}
export function pendant(B, x, y, z, color = '#2f6f6a', top = 4) {
  B.cyl('#2b2a30', 0.012, 0.012, top - y - 0.1, x, (top + y + 0.1) / 2, z, { seg: 5, noEdge: true });
  B.cyl(color, 0.1, 0.36, 0.22, x, y, z, { seg: 14, hull: 0.012 });
  B.sph(flat('#fff0b8'), 0.11, x, y - 0.09, z);
}
export function addMask(c, up) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.64), new THREE.MeshBasicMaterial({ map: maskTex(), alphaTest: 0.5, side: THREE.DoubleSide }));
  m.position.set(0, up ? 0.6 : 0.25, 0.012);
  if (up) m.scale.set(0.9, 0.5, 1);
  c.neck.add(m);
}
export function handItem(c, side, mat, w, h, dy = -0.02) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), typeof mat === 'string' ? flat(mat) : mat);
  m.position.set(0, dy, 0.012);
  c.arms[side].hand.add(m);
  return m;
}
// ---- people (built once, shared by the places) ----
let _people = null;
export function people() {
  if (_people) return _people;
  const engO = { hair: '#f3f1ea', jacket: '#5d6f93', trousers: '#39445c', tie: '#b5452f', glasses: true, look: 0.5, seed: 11 };
  const engHappy = makeSet({ ...engO, eye: 'happy' }), engCalm = makeSet({ ...engO, eye: 'calm' }), engWide = makeSet({ ...engO, eye: 'wide' });
  const engStern = makeSet({ ...engO, eye: 'stern', look: 0.9 });
  const welderA = makeSet({ hair: '#3a2c24', jacket: '#b98a4a', trousers: '#6a5236', tie: '#8a6a3c', hat: 'cap', hatColor: '#f5be32', eye: 'calm', look: 0.8, seed: 21 });
  const welderB = makeSet({ hair: '#6a4a30', jacket: '#3f6f93', trousers: '#2f4a66', tie: '#2f5677', hat: 'cap', hatColor: '#f5be32', eye: 'stern', look: 0.8, seed: 22 });
  const pedSets = [
    makeSet({ hair: '#4a2f22', jacket: '#b5452f', tie: '#f5be32', eye: 'wide', look: -0.4, seed: 31 }),
    makeSet({ hair: '#2b2a30', jacket: '#2f8a66', tie: '#f3e6c2', eye: 'happy', hat: 'bowler', hatColor: '#3b3440', look: 0.5, seed: 32 }),
    makeSet({ hair: '#8a5a34', jacket: '#3f5f96', tie: '#e0a52e', eye: 'calm', glasses: true, look: -0.8, seed: 33 }),
    makeSet({ hair: '#3a2c24', jacket: '#8a4a7a', tie: '#f3e6c2', eye: 'happy', look: -0.8, seed: 34 }),
    makeSet({ hair: '#5a3c28', jacket: '#c98a2e', tie: '#3f5f96', eye: 'happy', look: -0.8, seed: 35 }),
    makeSet({ hair: '#2b2a30', jacket: '#4a7a8a', tie: '#b5452f', eye: 'calm', hat: 'cap', hatColor: '#39445c', look: -0.8, seed: 36 }),
  ];
  const studentSet = makeSet({ hair: '#6a4226', jacket: '#3f9a6a', trousers: '#39445c', tie: '#f5be32', pattern: 'stripes', eye: 'wide', look: 0.8, seed: 41 });
  const bankerSets = [
    makeSet({ hair: '#2b2a30', jacket: '#2f3a55', tie: '#b5452f', eye: 'stern', look: -0.8, seed: 51 }),
    makeSet({ hair: '#8a8a8a', jacket: '#3b3440', tie: '#3f5f96', eye: 'calm', glasses: true, look: -0.8, seed: 52 }),
    makeSet({ hair: '#5a3c28', jacket: '#4a5568', tie: '#e0a52e', eye: 'wide', look: -0.8, seed: 53 }),
  ];
  const fcO = [{ hair: '#4a2f22', jacket: '#e6ecf2', trousers: '#39445c', tie: '#3f5f96', look: 0.7, seed: 61 }, { hair: '#2b2a30', jacket: '#d8c9a0', trousers: '#4a3d36', tie: '#b5452f', glasses: true, look: -0.7, seed: 62 }];
  const fcWide = fcO.map((o) => makeSet({ ...o, eye: 'wide' })), fcHappy = fcO.map((o) => makeSet({ ...o, eye: 'happy' }));
  _people = { engHappy, engCalm, engWide, engStern, welderA, welderB, pedSets, studentSet, bankerSets, fcWide, fcHappy };
  return _people;
}
