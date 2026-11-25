// World for 015-secret-welds: "Why Welders Fixed a Skyscraper at Night".
// Six places, each a group at its own x offset (built round its own origin), shown only when the camera is there:
//   x = 0   : night office floor — the plywood box round a steel joint, the 8 PM clock
//   x = 100 : the street — the tower on four stilts, the church under its corner; later the news-stand at dawn
//   x = 200 : the engineer's office — the inset stage with the student, the desk model, fan, WELDED / BOLTED sheets
//   x = 300 : the bank's boardroom — CITICORP
//   x = 400 : the weather room — wall map with HURRICANE ELLA, the EVACUATION PLAN table
//   x = 500 : the cutaway — braces, wind on a corner, +40%, +160%, 2 INCH PLATE, 200+ JOINTS
// The desk model is the only tower that tips. The real tower never falls.
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, plasterTex,
  Batch, boxMesh, building, canopyTree, stoneTex, edgeLines,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { W } from './camera.js';

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, u) => a + (b - a) * u;
const pop = (x) => { x = clamp01(x); return x <= 0 ? 0.0001 : smooth(x) * (1 + 0.3 * Math.sin(Math.PI * x)); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const show = (o, t, at, d = 0.25) => { const u = pop((t - at) / d); o.visible = u > 0.01; o.scale.setScalar(u); };

function TM(x, y, z, o = {}) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0));
  const s = o.s || 1;
  return new THREE.Matrix4().compose(V3(x, y, z), q, V3(s, s, s));
}
const _tc = new Map();
const once = (k, f) => { if (!_tc.has(k)) _tc.set(k, f()); return _tc.get(k); };
// Batch merges by material, and three.js cannot merge indexed with non-indexed geometry (extrusions have no index)
function indexed(geo) {
  if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i));
  return geo;
}

// ---- labels -------------------------------------------------------------------
const basicLabel = (lines, o = {}) => new THREE.MeshBasicMaterial({ map: signTex(lines, { worn: false, ...o }) });
const paintLabel = (lines, o = {}) => toonMap(signTex(lines, { worn: false, ...o }));
// a callout plate with an ink back; origin at its centre
function makeTag(lines, w, h, o = {}) {
  const { bg = '#f5be32', fg = INK, k = 1, paint = false } = o;
  const g = new THREE.Group(), b = new Batch();
  const lo = { w: 900, h: Math.max(140, Math.round((900 * h) / w)), bg, fg, pad: o.pad ?? 0.13 };
  b.box(flat(INK), w + 0.09 * k, h + 0.09 * k, 0.05 * k, 0, 0, 0, { noEdge: true });
  b.plane(paint ? paintLabel(lines, lo) : basicLabel(lines, lo), w, h, 0, 0, 0.032 * k);
  g.add(b.build({ cast: false }));
  return g;
}

// ---- textures -----------------------------------------------------------------
function speckTex(base, seed, repeat, n = 700) {
  return tex(256, 256, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) { c.fillStyle = shade(base, (r() - 0.5) * 0.12); c.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 3); }
    for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,0.07)' : 'rgba(20,20,40,0.07)'; c.beginPath(); c.ellipse(r() * w, r() * h, 20 + r() * 50, 6 + r() * 14, 0, 0, TAU); c.fill(); }
  }, repeat);
}
function paveTex(base, repeat) {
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
function towerTex(n) {
  return once('tower' + n, () => tex(128, 128, (c, w, h) => {
    c.fillStyle = '#eef1f4'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d3dae2'; c.fillRect(0, h * 0.38, w, h * 0.06);
    c.fillStyle = '#3d5f86'; c.fillRect(0, h * 0.44, w, h * 0.56);
    c.fillStyle = '#5f88b4'; c.fillRect(0, h * 0.44, w, h * 0.16);
    c.fillStyle = '#2b3f5c'; for (let i = 0; i < 4; i++) c.fillRect((i * w) / 4, h * 0.44, 4, h * 0.56);
  }, [n > 20 ? 8 : 3, n]));
}
function windowTex(base, seed, repeat) {
  return tex(128, 128, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = r() < 0.3 ? '#bfdcec' : r() < 0.5 ? '#4d6788' : '#5f7fa4'; c.fillRect(i * 32 + 7, j * 32 + 7, 18, 20); }
  }, repeat);
}
function skyTex(night) {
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
function clockTex() {
  return once('clock', () => tex(256, 256, (c) => {
    c.fillStyle = '#f6efdc'; c.fillRect(0, 0, 256, 256);
    c.strokeStyle = INK; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; c.lineWidth = i % 3 ? 5 : 10; c.beginPath(); c.moveTo(128 + 96 * Math.sin(a), 128 - 96 * Math.cos(a)); c.lineTo(128 + 112 * Math.sin(a), 128 - 112 * Math.cos(a)); c.stroke(); }
    const hand = (a, len, lw) => { c.lineWidth = lw; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + len * Math.sin(a), 128 - len * Math.cos(a)); c.stroke(); };
    hand((8 / 12) * TAU, 62, 13); hand(0, 92, 8);
    c.fillStyle = '#e8392c'; c.beginPath(); c.arc(128, 128, 9, 0, TAU); c.fill();
  }));
}
function glowTex() {
  return once('glow', () => tex(128, 128, (c) => {
    c.clearRect(0, 0, 128, 128);
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  }));
}
const addMat = (color, opacity = 1) => new THREE.MeshBasicMaterial({ map: glowTex(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });
function maskTex() {
  return once('mask', () => tex(256, 280, (c) => {
    c.clearRect(0, 0, 256, 280);
    c.fillStyle = '#46505e'; c.strokeStyle = INK; c.lineWidth = 12; c.lineJoin = 'round';
    c.beginPath(); c.roundRect(22, 14, 212, 252, 58); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.14)'; c.beginPath(); c.roundRect(40, 28, 60, 220, 30); c.fill();
    c.fillStyle = '#8fdcff'; c.lineWidth = 9; c.beginPath(); c.roundRect(60, 86, 136, 62, 10); c.fill(); c.stroke();
    c.fillStyle = '#ffffff'; c.fillRect(74, 96, 46, 12);
  }));
}
function spiralTex() {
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
const COAST = [[-0.1, 0], [-0.45, 0.5], [-0.6, 1.0], [-0.15, 1.5], [-0.05, 1.9], [-0.25, 2.4], [0.02, 2.9], [0.3, 3.25], [0.75, 3.4], [1.05, 3.75], [0.9, 4.0], [1.3, 4.2]];
function mapTex() {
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
function cityMapTex() {
  return once('citymap', () => tex(512, 340, (c, w, h) => {
    const r = rng(8);
    c.fillStyle = '#f1e8cf'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { c.fillStyle = r() < 0.12 ? '#a9cf8a' : shade('#b9c6d6', (r() - 0.5) * 0.1); c.fillRect(i * 57 + 8, j * 57 + 8, 44, 44); }
    c.strokeStyle = INK; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8);
  }));
}
function calendarTex() {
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
function sheetTex(kind) {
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
function sketchTex() {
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
function padTex() {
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
function shutterTex() {
  return once('shutter', () => tex(128, 128, (c, w, h) => {
    c.fillStyle = '#b9c2cc'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) { c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(0, y, w, 5); c.fillStyle = 'rgba(40,50,70,0.3)'; c.fillRect(0, y + 12, w, 4); }
  }));
}

// ---- the tower on stilts ---------------------------------------------------------
// Local units: 16 wide, stilts 12 high under the middle of each side, body to 48, slanted top to 64. Origin at the base centre.
function wedgeGeo(w, h, d) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(-w / 2, h); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  geo.translate(0, 0, -d / 2);
  return indexed(geo);
}
function addTower(B, M, o = {}) {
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
const sparkA = new THREE.MeshBasicMaterial({ color: '#fff6c4', fog: false, side: THREE.DoubleSide });
const sparkB = new THREE.MeshBasicMaterial({ color: '#ffb347', fog: false, side: THREE.DoubleSide });
function makeSparks(parent, n, seed, size = 0.035) {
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
function runSparks(S, t, on, o, spread, v, floor = 0.02) {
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
function officeDesk(B, x, z, seed) {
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
function pendant(B, x, y, z, color = '#2f6f6a', top = 4) {
  B.cyl('#2b2a30', 0.012, 0.012, top - y - 0.1, x, (top + y + 0.1) / 2, z, { seg: 5, noEdge: true });
  B.cyl(color, 0.1, 0.36, 0.22, x, y, z, { seg: 14, hull: 0.012 });
  B.sph(flat('#fff0b8'), 0.11, x, y - 0.09, z);
}
function addMask(c, up) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.64), new THREE.MeshBasicMaterial({ map: maskTex(), alphaTest: 0.5, side: THREE.DoubleSide }));
  m.position.set(0, up ? 0.6 : 0.25, 0.012);
  if (up) m.scale.set(0.9, 0.5, 1);
  c.neck.add(m);
}
function handItem(c, side, mat, w, h, dy = -0.02) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), typeof mat === 'string' ? flat(mat) : mat);
  m.position.set(0, dy, 0.012);
  c.arms[side].hand.add(m);
  return m;
}

// ---- main world builder ---------------------------------------------------------
export function buildWorld() {
  const g = new THREE.Group();
  const chars = [], anims = [];
  const place = (name, x) => { const p = new THREE.Group(); p.name = name; p.position.x = x; g.add(p); return p; };
  const regChar = (pl, c, x, y, z, baseYaw = 0, fn = null, holder = null) => {
    c.g.position.set(x, y, z);
    (holder || pl).add(c.g);
    chars.push({ c, baseYaw, fn, parent: pl });
    return c;
  };
  const camV = new THREE.Vector3();

  // people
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

  // =============================================================================
  // 1. NIGHT OFFICE FLOOR (x = 0)
  // =============================================================================
  const NF = place('nightfloor', 0);
  const boxGlow = new THREE.MeshBasicMaterial({ color: '#cfe6ff' });
  const halos = [];
  {
    const S = new Batch(); // the room shell casts no shadow, so the key light reaches inside
    S.box(toonMap(speckTex('#45609c', 3, [7, 5])), 14.6, 0.2, 10.6, 0, -0.1, 0, { noEdge: true });
    S.box(toon('#b4c2e0'), 14.6, 0.2, 10.6, 0, 3.55, 0, { noEdge: true });
    const wallM = toon('#93a8d6');
    for (const sx of [-7.15, 7.15]) S.box(wallM, 0.3, 3.7, 10.6, sx, 1.75, 0, { noEdge: true });
    S.box(wallM, 14.6, 1.0, 0.3, 0, 0.5, -5.15, { noEdge: true });
    S.box(wallM, 14.6, 0.8, 0.3, 0, 3.1, -5.15, { noEdge: true });
    for (let x = -7; x <= 7.01; x += 2.33) S.box(toon('#7f92c4'), 0.22, 1.8, 0.36, x, 1.85, -5.13, { noEdge: true });
    S.plane(new THREE.MeshBasicMaterial({ map: skyTex(true) }), 18, 5.6, 0, 2.3, -6.6);
    for (const x of [-5, -2.5, 0, 2.5, 5]) for (const z of [-3.2, -0.6, 2]) S.box(flat('#7f93c8'), 1.3, 0.04, 0.5, x, 3.43, z, { noEdge: true });
    NF.add(S.build({ cast: false }));

    const B = new Batch();
    const pier = toon('#7f8fb8'), ply = toonMap(woodTex('#dcb878', 7, 2)), batten = toonMap(woodTex('#c79a58', 9, 1));
    // pier with the clock
    B.box(pier, 1.2, 3.45, 0.5, -3.2, 1.725, -3.6, { hull: 0.02 });
    B.cyl('#2f3a52', 0.46, 0.46, 0.07, -3.2, 2.45, -3.32, { rx: Math.PI / 2, seg: 26, hull: 0.015, noEdge: true });
    B.add(new THREE.CircleGeometry(0.41, 30), new THREE.MeshBasicMaterial({ map: clockTex() }), TM(-3.2, 2.45, -3.275));
    B.box(flat(INK), 0.8, 0.31, 0.03, -3.2, 1.76, -3.335, { noEdge: true });
    B.plane(basicLabel(['8 PM'], { w: 600, h: 220, bg: '#f5be32' }), 0.74, 0.25, -3.2, 1.76, -3.31);
    // empty desks
    let sd = 1;
    for (const [x, z] of [[-5.3, -1.5], [-3.3, -1.5], [-5.3, 0.7], [-3.3, 0.7], [4.9, 0.4], [5.3, -2.0], [-6.0, -3.6]]) officeDesk(B, x, z, sd++);
    // the plywood box round the steel joint (door in its left side)
    const BXc = 2.0, BZc = -2.9;
    B.box(toon('#8f9fc4'), 0.5, 3.45, 0.5, BXc, 1.725, BZc, { noEdge: true }); // the steel column it hides, seen above the box
    for (const [x0, x1] of [[0.8, 1.985], [2.015, 3.2]]) B.box(ply, x1 - x0, 2.62, 0.05, (x0 + x1) / 2, 1.39, -1.8, { hull: 0.012 });
    B.box(ply, 0.05, 2.62, 2.2, 3.2, 1.39, BZc, { hull: 0.012 });
    B.box(ply, 2.4, 2.62, 0.05, BXc, 1.39, -4.0, { hull: 0.012 });
    B.box(ply, 0.05, 2.62, 0.6, 0.8, 1.39, -3.7, { hull: 0.012 });
    B.box(ply, 0.05, 2.62, 0.6, 0.8, 1.39, -2.1, { hull: 0.012 });
    B.box(ply, 0.05, 0.62, 1.0, 0.8, 2.39, BZc, { hull: 0.012 });
    B.box(ply, 2.5, 0.05, 2.3, BXc, 2.72, BZc, { hull: 0.012 });
    for (const y of [0.45, 1.4, 2.4]) B.box(batten, 2.42, 0.1, 0.05, BXc, y, -1.75, { hull: 0.008 });
    for (const x of [0.85, 3.15]) B.box(batten, 0.1, 2.62, 0.05, x, 1.39, -1.75, { hull: 0.008 });
    for (const [x, z] of [[0.85, -1.85], [3.15, -1.85], [0.85, -3.95], [3.15, -3.95], [2.0, -1.85]]) B.box('#8a6a48', 0.16, 0.08, 0.16, x, 0.04, z, { noEdge: true });
    // gas bottles on a trolley and the welding cable
    B.cyl('#2f7a78', 0.13, 0.13, 1.3, -0.2, 0.7, -4.2, { seg: 12, hull: 0.015 });
    B.cyl('#b5452f', 0.13, 0.13, 1.3, 0.12, 0.7, -4.25, { seg: 12, hull: 0.015 });
    B.box('#39445c', 0.8, 0.06, 0.4, -0.05, 0.04, -4.2, { hull: 0.01 });
    for (let i = 0; i < 9; i++) B.cyl('#20242e', 0.03, 0.03, 0.42, -0.1 + i * 0.12, 0.035, -3.9 + 0.11 * i + 0.1 * Math.sin(i * 1.3), { rz: Math.PI / 2, ry: -0.7 + 0.3 * Math.sin(i), seg: 6, noEdge: true });
    // foreground: a coat stand and a plant, soft in the bokeh
    B.cyl('#39445c', 0.03, 0.04, 1.8, 3.9, 0.9, 1.0, { seg: 8, hull: 0.012 });
    B.box('#b5452f', 0.4, 0.8, 0.12, 3.95, 1.3, 1.0, { rz: 0.05, hull: 0.015, noEdge: true });
    NF.add(B.build());

    const inner = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.62, 2.1), boxGlow);
    inner.position.set(BXc, 1.31, BZc);
    NF.add(inner);
    for (const [w, h, x, y, z, rx, ry, col, op] of [
      [4.6, 3.0, 2.0, 0.02, -0.8, -Math.PI / 2, 0, '#9fd0ff', 0.75], [3.4, 1.2, 2.0, 0.25, -1.72, 0, 0, '#cfe8ff', 0.8],
      [2.6, 2.6, -0.2, 0.02, -2.9, -Math.PI / 2, 0, '#9fd0ff', 0.6], [0.5, 3.0, 2.0, 1.4, -1.74, 0, 0, '#e8f4ff', 0.7],
    ]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), addMat(col, op));
      m.position.set(x, y, z); m.rotation.set(rx, ry, 0);
      m.userData.op = op;
      NF.add(m); halos.push(m);
    }
  }
  const sparks1 = makeSparks(NF, 40, 7);
  const walkTo = (c, t, t0, t1, x0, x1, extra = {}) => {
    const u = clamp01((t - t0) / (t1 - t0)), x = lerp(x0, x1, u);
    c.g.position.x = x;
    c.pose({ ...walkPose(x * 1.0), mouth: 'smile', blink: false, ...extra });
  };
  const weld1 = regChar(NF, makeCharacter(welderA), -3.6, 0, -2.9, 0.5, (t) => walkTo(weld1, t, 0.2, 3.3, -3.6, 1.9));
  addMask(weld1, false);
  const weld2 = regChar(NF, makeCharacter(welderB), -5.0, 0, -2.9, 0.5, (t) => walkTo(weld2, t, 1.6, 4.8, -4.0, 1.6, { armR: { hang: 0.08 } }));
  addMask(weld2, true);
  handItem(weld2, 1, '#b5452f', 0.3, 0.2, -0.12);
  anims.push((t) => {
    const arc = smooth((t - 3.2) / 0.4);
    const fl = 0.5 + 0.5 * Math.sin(t * 47) * Math.sin(t * 31 + 1) + 0.25 * Math.sin(t * 113);
    boxGlow.color.set('#9fc4f0').lerp(new THREE.Color('#ffffff'), arc * clamp01(0.55 + 0.45 * fl));
    for (const m of halos) m.material.opacity = m.userData.op * (0.25 + 0.75 * arc * clamp01(0.6 + 0.4 * fl));
    runSparks(sparks1, t, t > 3.4, [2.0, 0.07, -1.8], 0.55, [1.0, 1.3, 1.9]);
  });

  // =============================================================================
  // 2. THE STREET (x = 100): the tower on stilts, the church under its corner; the news-stand at dawn
  // =============================================================================
  const ST = place('street', 100);
  const banner = new THREE.Group(), poles = new THREE.Group(), churchSign = makeTag(["ST PETER'S CHURCH"], 3.9, 0.74, { bg: '#f3e6c2', paint: true, k: 1.6 });
  const strikeSign = makeTag(['ON STRIKE'], 1.75, 0.56, { bg: '#fff6e6', fg: '#c8321f', paint: true });
  const tag1995 = makeTag(['1995'], 2.9, 1.3, { bg: '#f5be32', k: 2 });
  const KX = 7.0, KZ = 13.0;
  {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(420, 320), toonMap(speckTex('#6f7482', 2, [60, 46])));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    ST.add(ground);
    const G = new Batch();
    G.box(toonMap(paveTex('#d6cfbf', [22, 20])), 62, 0.12, 54, 0, 0.06, 0, { noEdge: true });
    for (let x = -70; x <= 70; x += 8) G.box(flat('#f3ecd8'), 3.4, 0.02, 0.26, x, 0.02, 36, { noEdge: true });
    addTower(G, TM(0, 0.12, 0), { hull: 0.1, n: 30 });
    G.box(flat('#2b3f5c'), 3.8, 3.0, 0.1, 0, 1.62, 2.8, { noEdge: true }); // lobby doors in the core
    for (const dx of [-1.25, 0, 1.25]) G.box('#dfe4ea', 0.1, 3.0, 0.14, dx, 1.62, 2.82, { noEdge: true });
    // the church under the front-left corner
    const CXc = -6.6, CZc = 6.4, stone = toonMap(stoneTex('#c4b59c', 4, [3, 2]));
    G.box(stone, 6.4, 4.6, 8.0, CXc, 2.42, CZc, { hull: 0.06 });
    {
      const s = new THREE.Shape(); s.moveTo(-3.6, 0); s.lineTo(3.6, 0); s.lineTo(0, 3.1); s.closePath();
      const rg = new THREE.ExtrudeGeometry(s, { depth: 8.5, bevelEnabled: false }); rg.translate(0, 0, -4.25);
      const Mr = TM(CXc, 4.72, CZc);
      G.edge(rg, Mr, 20);
      G.add(indexed(rg), toon('#8a4a3c'), Mr);
      const fg = new THREE.ShapeGeometry(s);
      G.add(fg, stone, TM(CXc, 4.72, CZc + 4.01));
    }
    G.box(toonMap(woodTex('#6a4a34', 12, 2)), 1.4, 2.3, 0.12, CXc, 1.27, CZc + 4.02, { hull: 0.02 });
    G.add(new THREE.CircleGeometry(0.7, 20, 0, Math.PI), toonMap(woodTex('#6a4a34', 12, 2)), TM(CXc, 2.42, CZc + 4.09));
    G.add(new THREE.CircleGeometry(0.62, 20), flat('#3f6fb4'), TM(CXc, 6.05, CZc + 4.04));
    G.add(new THREE.TorusGeometry(0.62, 0.07, 6, 22), toon('#f5be32'), TM(CXc, 6.05, CZc + 4.05));
    G.box('#f5be32', 0.14, 1.3, 0.14, CXc, 8.45, CZc + 3.8, { hull: 0.02 });
    G.box('#f5be32', 0.7, 0.14, 0.14, CXc, 8.65, CZc + 3.8, { hull: 0.02 });
    for (const dz of [-2.4, 0, 2.4]) G.box(flat('#3f6fb4'), 0.06, 2.0, 0.7, CXc - 3.22, 2.7, CZc + dz, { noEdge: true });
    for (const dx of [-2.3, 2.3]) G.box(flat('#3f6fb4'), 0.7, 2.0, 0.06, CXc + dx, 2.4, CZc + 4.02, { noEdge: true });
    G.box(stone, 2.4, 0.2, 0.9, CXc, 0.22, CZc + 4.5, { hull: 0.02 });
    // banner poles
    { const pb = new Batch(); for (const x of [-0.3, 3.5]) pb.cyl('#39445c', 0.06, 0.08, 4.4, x, 2.3, 10.0, { seg: 8, hull: 0.015 }); poles.add(pb.build()); ST.add(poles); }
    // the news-stand
    G.box('#2f7a66', 2.6, 2.4, 1.6, KX, 1.32, KZ, { hull: 0.04 });
    G.box('#245c4e', 3.1, 0.16, 2.1, KX, 2.6, KZ, { hull: 0.03 });
    G.box(toonMap(shutterTex()), 2.2, 1.3, 0.06, KX, 1.45, KZ + 0.82, { hull: 0.015 });
    G.box('#245c4e', 2.4, 0.07, 0.34, KX, 0.76, KZ + 0.95, { hull: 0.012 });
    G.box(flat(INK), 2.28, 0.34, 0.04, KX, 2.3, KZ + 0.81, { noEdge: true });
    G.plane(paintLabel(['NEWSPAPERS'], { w: 900, h: 130, bg: '#f3e6c2', pad: 0.1 }), 2.2, 0.28, KX, 2.3, KZ + 0.84);
    for (const y of [0.55, 1.0, 1.45]) G.box('#8a8f92', 0.9, 0.04, 0.3, KX + 2.0, y, KZ + 0.5, { noEdge: true }); // empty paper rack
    for (const dx of [-0.45, 0.45]) G.box('#8a8f92', 0.04, 1.6, 0.04, KX + 2.0 + dx, 0.9, KZ + 0.5, { noEdge: true });
    // a taxi, street lights
    {
      const tx = 17, tz = 31;
      G.box('#f5be32', 4.4, 0.75, 1.8, tx, 0.72, tz, { hull: 0.04 });
      G.box('#f5be32', 2.3, 0.62, 1.66, tx - 0.2, 1.38, tz, { hull: 0.04 });
      G.box(flat('#3d5f86'), 2.1, 0.44, 1.7, tx - 0.2, 1.38, tz, { noEdge: true });
      G.box('#2b2a30', 0.5, 0.16, 0.3, tx - 0.2, 1.78, tz, { noEdge: true });
      for (const dx of [-1.4, 1.4]) for (const dz of [-0.9, 0.9]) G.cyl('#2b2a30', 0.36, 0.36, 0.24, tx + dx, 0.36, tz + dz, { rx: Math.PI / 2, seg: 14, hull: 0.02, noEdge: true });
    }
    for (const [x, z] of [[14, 24], [-22, 24], [24, -6]]) {
      G.cyl('#55606a', 0.09, 0.13, 7, x, 3.5, z, { seg: 8, hull: 0.02 });
      G.box('#55606a', 1.6, 0.1, 0.16, x - 0.7, 7.0, z, { hull: 0.015 });
      G.box(flat('#fff0b8'), 0.6, 0.08, 0.26, x - 1.3, 6.92, z, { noEdge: true });
    }
    // the city round it
    let sd = 1;
    for (const [x, z, w, d, h, col] of [
      [-30, -38, 14, 14, 46, '#9fb4cc'], [-12, -44, 16, 14, 72, '#d2bf9c'], [8, -40, 13, 13, 54, '#8a9cc0'], [27, -42, 15, 14, 64, '#c4957a'],
      [46, -32, 14, 14, 42, '#a8bcd0'], [-50, -28, 14, 16, 52, '#c2b094'], [50, 6, 14, 18, 38, '#98accc'], [-52, 4, 14, 18, 34, '#c8a898'],
      [66, -14, 16, 16, 58, '#b4a0c0'], [-70, -12, 16, 16, 50, '#9cc0b8'], [-30, -70, 20, 16, 84, '#a8b4d0'], [20, -74, 20, 16, 90, '#d0b8a0'],
    ]) G.box(toonMap(windowTex(col, sd++, [w / 5, h / 5])), w, h, d, x, h / 2, z, { hull: 0.12, noEdge: true });
    canopyTree(ST, G, 13, 0.12, 15, { h: 4.6, seed: 5, canopyScale: 3.4, leanX: 0.4 });
    canopyTree(ST, G, 21, 0.12, 4, { h: 5.0, seed: 6, canopyScale: 3.6, leanX: -0.3 });
    canopyTree(ST, G, -22, 0.12, -4, { h: 5.0, seed: 8, canopyScale: 3.6, leanX: 0.3 });
    ST.add(G.build());
    for (const [x, z, ry, seed, brick] of [[-36, 8, Math.PI / 2, 3, '#a9573f'], [36, 16, -Math.PI / 2, 5, '#b9744f'], [-36, 24, Math.PI / 2, 7, '#8f5a4a']]) {
      const b = building({ W: 11, D: 10, floors: 5, seed, brick, awning: true });
      b.position.set(x, 0, z); b.rotation.y = ry;
      ST.add(b);
    }
    // banner NEW YORK 1978 (hangs from its top edge so it can unroll)
    const bb = new Batch();
    bb.box(flat(INK), 3.72, 0.94, 0.03, 0, -0.45, 0, { noEdge: true });
    bb.plane(paintLabel(['NEW YORK 1978'], { w: 1000, h: 240, bg: '#b5452f', fg: '#fff6e6' }), 3.6, 0.84, 0, -0.45, 0.025);
    banner.add(bb.build({ cast: false }));
    banner.position.set(1.6, 4.3, 10.0);
    ST.add(banner);
    churchSign.position.set(CXc, 4.05, CZc + 4.12);
    ST.add(churchSign);
    strikeSign.position.set(KX, 1.62, KZ + 0.9); strikeSign.rotation.z = -0.05;
    ST.add(strikeSign);
    tag1995.position.set(0, 3.9, 8.08);
    ST.add(tag1995);
  }
  // shot 2: two people under the banner, one walking by; a churchgoer at the door
  const ped1 = regChar(ST, makeCharacter(pedSets[0]), 0.8, 0.12, 11.0, 0, (t) => {
    ped1.pose({ hip: 0.008 * Math.sin(t * 2.4), head: -0.12, lean: -0.03, armR: { x: 0.3, y: 1.72 + 0.02 * Math.sin(t * 4), bend: 1 }, armL: { hang: -0.1 }, mouth: 'o', blink: false });
  });
  const ped2 = regChar(ST, makeCharacter(pedSets[1]), 2.3, 0.12, 10.8, 0, (t) => {
    ped2.pose({ hip: 0.008 * Math.sin(t * 2.1 + 1), head: 0.1, armL: { x: -0.32, y: 1.3, bend: -1 }, armR: { hang: 0.12 }, mouth: 'grin', blink: Math.abs((t % 2.7) - 1.1) < 0.07 });
  });
  const ped3 = regChar(ST, makeCharacter(pedSets[2]), -8.6, 0.12, 11.6, 0, (t) => {
    ped3.pose({ hip: 0.008 * Math.sin(t * 2.2), head: 0.12, armR: { x: 0.34, y: 1.5, bend: 1 }, armL: { hang: -0.12 }, mouth: 'smile', blink: Math.abs((t % 3.1) - 1.3) < 0.07 });
  });
  // shot 12b: office workers walk in under the tower
  const workers = [[7.5, 9.6, 2, 1.35], [8.6, 10.5, 3, 1.3], [14.5, 9.9, 4, 1.3], [17.0, 10.8, 5, 1.2]].map(([x0, z, si, sp]) => {
    const c = regChar(ST, makeCharacter(pedSets[si]), x0, 0.12, z, -0.5, (t) => {
      const x = x0 - sp * (t - 60.3);
      c.g.position.x = x;
      c.pose({ ...walkPose(-x), mouth: 'smile', blink: false });
    });
    return c;
  });
  anims.push((t) => {
    const late = t > 40;
    banner.visible = poles.visible = !late;
    banner.scale.set(1, lerp(0.04, 1, smooth((t - W.y1978 + 0.25) / 0.35)), 1);
    ped1.g.visible = ped2.g.visible = ped3.g.visible = !late;
    for (const w of workers) w.g.visible = late;
    show(churchSign, t, W.church - 0.05);
    strikeSign.visible = late;
    strikeSign.rotation.z = -0.05 + 0.02 * Math.sin(t * 1.7);
    show(tag1995, t, W.y1995 - 0.02, 0.3);
    if (!late) tag1995.visible = false;
  });

  // =============================================================================
  // 3. THE ENGINEER'S OFFICE (x = 200)
  // =============================================================================
  const OF = place('office', 200);
  const DT = 0.82; // desk top
  const MS = 0.014, MW = 16 * MS; // desk model scale and width
  const MPX = 0.9, MZ = -1.0; // the model's left base edge: it tips about this line
  const deskModel = new THREE.Group(), fanBlades = new THREE.Group(), lampCone = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.9, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff0b8' }));
  const tagWelded = makeTag(['WELDED'], 0.42, 0.13, { bg: '#f5be32', k: 0.25 }), tagBolted = makeTag(['BOLTED'], 0.42, 0.13, { bg: '#e8392c', fg: '#fff6e6', k: 0.25 });
  const restHandset = boxMesh(toon('#b5452f'), 0.24, 0.05, 0.06, 0.008);
  {
    const S = new Batch();
    const wall = toonMap(plasterTex('#dccba6', 5)), wood = toonMap(woodTex('#7a5234', 4, 3)), woodL = toonMap(woodTex('#a9794d', 6, 2));
    S.box(toonMap(woodTex('#a9794d', 8, 6, [5, 5])), 9.2, 0.2, 8.6, 0, -0.1, 1.2, { noEdge: true });
    S.box(wall, 9.2, 3.8, 0.3, 0, 1.9, -3.15, { noEdge: true });
    for (const sx of [-4.55, 4.55]) S.box(wall, 0.3, 3.8, 8.6, sx, 1.9, 1.2, { noEdge: true });
    S.box(toon('#efe6d0'), 9.2, 0.2, 8.6, 0, 3.8, 1.2, { noEdge: true });
    S.box(wood, 9.0, 0.24, 0.1, 0, 0.12, -2.96, { noEdge: true });
    for (const z of [-1.4, 1.2]) S.box(wood, 9.2, 0.24, 0.3, 0, 3.6, z, { noEdge: true });
    OF.add(S.build({ cast: false }));

    const B = new Batch();
    B.box(toon('#8a3c34'), 4.8, 0.02, 3.0, 0.4, 0.012, 0.2, { noEdge: true }); // rug
    B.box(toon('#e0b354'), 4.4, 0.022, 2.6, 0.4, 0.014, 0.2, { noEdge: true });
    // window (a framed view of the city)
    B.plane(new THREE.MeshBasicMaterial({ map: skyTex(false) }), 1.5, 1.8, -0.35, 2.05, -2.97);
    for (const dx of [-0.78, 0, 0.78]) B.box(wood, 0.09, 1.9, 0.12, -0.35 + dx, 2.05, -2.95, { hull: 0.01 });
    for (const y of [1.1, 2.05, 3.0]) B.box(wood, 1.66, 0.09, 0.14, -0.35, y, -2.95, { hull: 0.01 });
    // door with its plate
    B.box(toonMap(woodTex('#6a4a34', 12, 2)), 1.1, 2.2, 0.1, 1.5, 1.1, -2.96, { hull: 0.02 });
    B.sph('#e0b354', 0.06, 1.1, 1.05, -2.87, { hull: 0.01 });
    B.box(flat(INK), 2.3, 0.5, 0.04, 1.5, 2.66, -2.97, { noEdge: true });
    B.plane(paintLabel(['W. LEMESSURIER, ENGINEER'], { w: 1100, h: 210, bg: '#e9d49a', pad: 0.12 }), 2.22, 0.42, 1.5, 2.66, -2.94);
    // the inset stage: a little theatre box on the wall with the student in it
    const SX = -2.4;
    B.box('#2f8a88', 2.0, 1.9, 0.06, SX, 2.2, -2.96, { noEdge: true });
    B.box(woodL, 2.2, 0.12, 0.6, SX, 1.22, -2.72, { hull: 0.015 });
    B.box(woodL, 2.2, 0.14, 0.6, SX, 3.2, -2.72, { hull: 0.015 });
    for (const dx of [-1.05, 1.05]) B.box(woodL, 0.12, 2.0, 0.6, SX + dx, 2.2, -2.72, { hull: 0.015 });
    for (const dx of [-0.86, 0.86]) B.box('#b5452f', 0.22, 1.78, 0.08, SX + dx, 2.2, -2.5, { noEdge: true }); // curtains
    B.box('#b5452f', 1.96, 0.2, 0.08, SX, 3.02, -2.5, { noEdge: true });
    B.box(toonMap(woodTex('#8a6440', 6, 1)), 0.62, 0.36, 0.3, SX - 0.42, 1.46, -2.62, { hull: 0.01 }); // the student's desk
    B.box(flat(INK), 0.66, 0.82, 0.02, SX + 0.42, 2.28, -2.92, { noEdge: true });
    B.plane(new THREE.MeshBasicMaterial({ map: sketchTex() }), 0.62, 0.78, SX + 0.42, 2.28, -2.9);
    // desk
    B.box(woodL, 3.0, 0.08, 1.05, 0.475, DT - 0.04, -1.0, { hull: 0.02 });
    B.box(wood, 2.8, 0.74, 0.06, 0.475, 0.39, -0.55, { hull: 0.015 });
    for (const dx of [-1.38, 1.38]) B.box(wood, 0.1, 0.76, 0.9, 0.475 + dx, 0.38, -1.0, { hull: 0.015 });
    for (const dx of [-0.9, 0, 0.9]) { B.box(wood, 0.7, 0.3, 0.02, 0.475 + dx, 0.5, -0.515, { noEdge: true }); B.sph('#e0b354', 0.03, 0.475 + dx, 0.5, -0.49); }
    // slanted board with the two sheets (30 degrees)
    const Mb = TM(-0.25, DT, -0.6, { rx: -Math.PI / 3 });
    B.box(toonMap(woodTex('#b98a54', 3, 1)), 1.2, 0.68, 0.03, 0, 0.34, -0.015, { M: Mb, hull: 0.012 });
    B.plane(new THREE.MeshBasicMaterial({ map: sheetTex('welded') }), 0.5, 0.57, -0.29, 0.335, 0.008, { M: Mb });
    B.plane(new THREE.MeshBasicMaterial({ map: sheetTex('bolted') }), 0.5, 0.57, 0.29, 0.335, 0.008, { M: Mb });
    B.box(wood, 1.1, 0.3, 0.06, -0.25, DT + 0.14, -1.12, { noEdge: true });
    // phone, pad, books, pencil pot
    B.box('#b5452f', 0.26, 0.08, 0.2, 0.55, DT + 0.04, -1.32, { hull: 0.012 });
    B.box(flat(INK), 0.1, 0.012, 0.1, 0.55, DT + 0.086, -1.32, { noEdge: true });
    B.box('#8a6a3c', 0.3, 0.02, 0.4, 0.62, DT + 0.01, -0.74, { ry: 0.1, noEdge: true });
    B.plane(new THREE.MeshBasicMaterial({ map: padTex() }), 0.28, 0.38, 0.62, DT + 0.022, -0.74, { rx: -Math.PI / 2, rz: 0.1, order: 'YXZ' });
    for (let i = 0; i < 3; i++) B.box(['#8a3c34', '#3f5f86', '#e0b354'][i], 0.36, 0.07, 0.26, 1.72, DT + 0.035 + i * 0.07, -1.34, { ry: (i - 1) * 0.14, hull: 0.008, noEdge: true });
    B.cyl('#2f6f6a', 0.05, 0.045, 0.12, -0.95, DT + 0.06, -0.78, { seg: 10, hull: 0.008 });
    // toy fan, aimed at the model
    const FXp = 1.5;
    B.cyl('#2f7a78', 0.1, 0.12, 0.04, FXp, DT + 0.02, MZ, { seg: 12, hull: 0.01 });
    B.cyl('#2f7a78', 0.02, 0.02, 0.26, FXp, DT + 0.15, MZ, { seg: 6, noEdge: true });
    B.add(new THREE.TorusGeometry(0.17, 0.014, 6, 22), toon('#2b2a30'), TM(FXp - 0.04, DT + 0.3, MZ, { ry: Math.PI / 2 }));
    B.cyl('#2f7a78', 0.06, 0.06, 0.1, FXp + 0.02, DT + 0.3, MZ, { rz: Math.PI / 2, seg: 10, hull: 0.008 });
    // shelves on the right wall, pendant lamp over the desk
    B.box(wood, 0.5, 3.0, 2.4, 4.1, 1.5, 0.3, { hull: 0.02 });
    const r = rng(5);
    for (let s = 0; s < 4; s++) for (let i = 0; i < 8; i++) B.box(['#8a3c34', '#3f5f86', '#e0b354', '#2f6f6a', '#b5452f'][Math.floor(r() * 5)], 0.3, 0.42 + r() * 0.12, 0.2, 3.82, 0.52 + s * 0.7, -0.65 + i * 0.26, { noEdge: true });
    B.cyl('#2b2a30', 0.012, 0.012, 0.75, 0.7, 3.32, -0.9, { seg: 5, noEdge: true });
    B.cyl('#2f6f6a', 0.1, 0.38, 0.24, 0.7, 2.86, -0.9, { seg: 14, hull: 0.012 });
    // foreground: a globe and a rolled-drawing bin, soft in the bokeh
    B.sph('#3f8fb4', 0.3, -3.3, 1.15, 1.9, { hull: 0.02, ws: 12, hs: 9 });
    B.cyl(wood, 0.04, 0.2, 0.8, -3.3, 0.45, 1.9, { seg: 8 });
    B.cyl('#8a6440', 0.24, 0.2, 0.7, 2.9, 0.35, 1.7, { seg: 12, hull: 0.015 });
    for (const [dx, dz, rz] of [[0, 0, 0.1], [0.08, 0.05, -0.12], [-0.07, 0.04, 0.2]]) B.cyl('#fbf6e6', 0.05, 0.05, 1.0, 2.9 + dx, 0.8, 1.7 + dz, { rz, seg: 8, hull: 0.008 });
    OF.add(B.build());

    lampBulb.position.set(0.7, 2.76, -0.9); OF.add(lampBulb);
    lampCone.position.set(0.7, 1.86, -0.9); OF.add(lampCone);
    // tags at the head of each sheet
    for (const [tg, dx] of [[tagWelded, -0.29], [tagBolted, 0.29]]) {
      const h = new THREE.Group();
      h.applyMatrix4(Mb.clone().multiply(TM(dx, 0.55, 0.03)));
      h.add(tg); OF.add(h);
    }
    restHandset.position.set(0.55, DT + 0.115, -1.32); OF.add(restHandset);
    // the desk model: stands on its left base edge so it can tip toward the engineer
    const mb = new Batch();
    addTower(mb, TM(MW / 2, 0, 0, { s: MS }), { hull: 0.25, n: 10, braces: true, skip: [1, 1] });
    mb.box(toonMap(woodTex('#7a5234', 4, 1)), MW + 0.08, 0.02, MW + 0.08, MW / 2, -0.01, 0, { hull: 0.006 });
    deskModel.add(mb.build());
    deskModel.position.set(MPX, DT + 0.022, MZ);
    OF.add(deskModel);
    for (let i = 0; i < 3; i++) { const b = boxMesh(toon('#33313a'), 0.03, 0.13, 0.05, 0.004); const a = new THREE.Group(); b.position.y = 0.075; a.add(b); a.rotation.x = (i * TAU) / 3; fanBlades.add(a); }
    fanBlades.position.set(FXp - 0.05, DT + 0.3, MZ);
    OF.add(fanBlades);
  }
  // the brace that drops and the bolt that pops (shot 7), wind streaks from the fan
  const looseBrace = boxMesh(toon('#3b4a63'), Math.hypot(8, 9) * MS, 0.9 * MS, 0.4 * MS, 0.003);
  const bolt = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), flat('#f5be32'));
  const boltFlash = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), addMat('#fff0a0', 1));
  OF.add(looseBrace, bolt, boltFlash);
  const streaks = Array.from({ length: 7 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.008, 0.008), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 }));
    OF.add(m);
    return { m, y: DT + 0.14 + (i % 4) * 0.1, z: MZ + ((i * 37) % 7 - 3) * 0.035, ph: i / 7 };
  });
  const modelTilt = (t) => {
    const lean = 0.045 * smooth((t - 24.0) / 0.6) + 0.05 * smooth((t - W.storm) / 0.6);
    const shake = 0.012 * Math.sin(t * 23) * smooth((t - W.storm) / 0.5) * (1 - smooth((t - W.bring) / 0.3)) + 0.006 * Math.sin(t * 9) * smooth((t - 24.0) / 0.6);
    const tip = t < W.bring ? 0 : 0.2 * (1 - Math.pow(1 - clamp01((t - W.bring) / 0.5), 2)) + 0.012 * Math.exp(-(t - W.bring - 0.5) * 5) * Math.sin((t - W.bring) * 18) * (t > W.bring + 0.5 ? 1 : 0);
    return lean + shake + tip;
  };
  const ENGX = 0.15;
  const engPose = (c, t) => {
    if (t < 23.25) { // on the phone, sure of his tower
      const pat = t > W.sure - 0.3 ? Math.max(0, Math.sin((t - W.sure) * 12)) * 0.05 : 0;
      c.pose({ hip: 0.008 * Math.sin(t * 2.3), lean: -0.07, head: 0.1 + 0.03 * Math.sin(t * 1.6),
        armL: { x: -0.34, y: 1.36, bend: -1 }, armR: { x: 0.6 + pat, y: 1.3 - pat * 0.3, bend: 1 }, mouth: t > W.engineer ? 'grin' : 'smile', blink: false });
    } else if (t < 28.6) { // the sums; then he sees the builder's sheet
      const stop = smooth((t - W.joints) / 0.4), wr = Math.sin(t * 13) * 0.03 * (1 - stop);
      c.pose({ hip: -0.02 + 0.006 * Math.sin(t * 2.2), lean: lerp(-0.07, 0.05, stop), head: lerp(-0.12, 0.16, stop),
        armR: { x: 0.47 + wr, y: 0.9 + Math.abs(wr) * 0.4, bend: 1 }, armL: { x: -0.3, y: lerp(0.95, 1.12, stop), bend: -1 }, mouth: t > W.bolted ? 'o' : 'smile', blink: Math.abs((t % 2.8) - 1.3) < 0.07 });
    } else { // the model tips against his hand
      const reach = smooth((t - W.tear) / 0.5), hit = smooth((t - W.bring) / 0.5);
      c.pose({ hip: 0.006 * Math.sin(t * 2.5), lean: lerp(-0.02, -0.1, reach), head: lerp(0.08, -0.08, reach),
        armR: { x: lerp(0.45, 0.56, reach) - 0.05 * hit, y: lerp(0.95, 1.42, reach) + 0.03 * hit, bend: 1 }, armL: { x: -0.36, y: lerp(0.95, 1.3, hit), bend: -1 }, mouth: t > W.tear ? 'open' : 'o', blink: false });
    }
  };
  const eng3 = [engHappy, engCalm, engWide].map((set, i) => {
    const c = regChar(OF, makeCharacter(set), ENGX, 0, -1.7, 0, (t) => engPose(c, t));
    if (i === 0) handItem(c, -1, toon('#b5452f'), 0.07, 0.24, 0.02); else handItem(c, 1, '#f5be32', 0.022, 0.17, -0.07);
    return c;
  });
  const stuHold = new THREE.Group();
  stuHold.position.set(-2.82, 1.28, -2.74); stuHold.scale.setScalar(0.72);
  OF.add(stuHold);
  const student = regChar(OF, makeCharacter(studentSet, { blob: false }), 0, 0, 0, 0, (t) => {
    const ask = smooth((t - W.student) / 0.4);
    student.pose({ hip: 0.008 * Math.sin(t * 2.6), lean: -0.04 * ask, head: 0.1, armL: { x: -0.34, y: 1.36, bend: -1 }, armR: { x: lerp(0.3, 0.52, ask), y: lerp(1.0, 1.38, ask) + 0.02 * Math.sin(t * 6), bend: 1 }, mouth: ask > 0.5 ? 'open' : 'smile', blink: Math.abs((t % 2.6) - 1.2) < 0.07 });
  }, stuHold);
  handItem(student, -1, toon('#2b2a30'), 0.07, 0.24, 0.02);
  anims.push((t) => {
    eng3[0].g.visible = t < 23.25;
    eng3[1].g.visible = t >= 23.25 && t < W.bolted + 0.15;
    eng3[2].g.visible = t >= W.bolted + 0.15;
    restHandset.visible = t >= 23.25;
    const lit = t > 23.3;
    lampBulb.material.color.set(lit ? '#fff6c8' : '#b9b09a');
    lampCone.visible = lit;
    show(tagBolted, t, W.bolted); show(tagWelded, t, W.welded);
    // fan and wind
    const fan = smooth((t - 23.9) / 0.4), gust = smooth((t - W.storm) / 0.5);
    fanBlades.rotation.x = t * (2 + 16 * fan + 22 * gust);
    for (const s of streaks) {
      const k = ((t * (1.6 + 2.2 * gust) + s.ph) % 1);
      s.m.visible = fan > 0.5 && t < 33.5;
      s.m.position.set(lerp(1.4, MPX + MW + 0.04, k), s.y, s.z);
      s.m.material.opacity = 0.85 * Math.sin(Math.PI * k);
    }
    deskModel.rotation.z = modelTilt(t);
    // the bolt pops on "tear", the brace drops on "apart"
    const bx = MPX + MW / 2 + 4 * MS, by = DT + 0.022 + (12 + 9 + 4.5) * MS, bz = MZ + 8.3 * MS;
    const dt = t - W.apart, fall = Math.max(0, dt);
    const yb = Math.max(DT + 0.012, by - 3.2 * fall * fall), landed = yb <= DT + 0.0121;
    const tl = Math.sqrt((by - DT - 0.012) / 3.2);
    looseBrace.position.set(bx - 0.02 * Math.min(fall, tl), yb, bz + 0.22 * Math.min(fall, tl) / tl * (fall > 0 ? 1 : 0));
    looseBrace.rotation.z = landed ? 0.08 : Math.atan2(9, 8) + 2.6 * fall;
    if (t < W.apart) looseBrace.rotation.z = Math.atan2(9, 8) + 0.05 * Math.sin(t * 40) * smooth((t - W.tear) / 0.2) + modelTilt(t);
    const pt = t - W.tear;
    bolt.visible = pt > 0 && pt < 0.9;
    bolt.position.set(bx + 0.05 - 0.25 * pt, by + 0.06 + 1.5 * pt - 3.6 * pt * pt, bz + 0.02 + 0.9 * pt);
    boltFlash.visible = pt > -0.02 && pt < 0.3;
    boltFlash.position.set(bx + 0.05, by + 0.06, bz + 0.03);
    boltFlash.material.opacity = 1 - clamp01(pt / 0.3);
    boltFlash.scale.setScalar(0.6 + 2 * clamp01(pt / 0.3));
  });

  // =============================================================================
  // 4. THE BOARDROOM (x = 300)
  // =============================================================================
  const BR = place('boardroom', 300);
  const brPad = new THREE.Group();
  {
    const S = new Batch();
    const panel = toonMap(woodTex('#7a5a44', 4, 1, [4, 1])), upper = toon('#cdd9ec');
    S.box(toonMap(speckTex('#4a5f8a', 9, [5, 5])), 8.6, 0.2, 8.6, 0, -0.1, 0.4, { noEdge: true });
    S.box(upper, 8.6, 4.4, 0.3, 0, 2.2, -3.75, { noEdge: true });
    S.box(panel, 8.6, 1.3, 0.08, 0, 0.65, -3.57, { noEdge: true });
    for (const sx of [-4.25, 4.25]) { S.box(upper, 0.3, 4.4, 8.6, sx, 2.2, 0.4, { noEdge: true }); S.box(panel, 0.08, 1.3, 8.6, sx * 0.975, 0.65, 0.4, { noEdge: true }); }
    S.box(toon('#eef2f8'), 8.6, 0.2, 8.6, 0, 4.4, 0.4, { noEdge: true });
    for (const z of [-1.6, 1.0]) S.box(toon('#b9c6dc'), 8.6, 0.24, 0.3, 0, 4.2, z, { noEdge: true });
    BR.add(S.build({ cast: false }));
    const B = new Batch();
    const tableW = toonMap(woodTex('#8a5a3c', 5, 2));
    B.box(tableW, 2.9, 0.08, 1.0, 1.15, 0.78, -2.0, { hull: 0.02 });
    B.box(toonMap(woodTex('#6a4630', 4, 1)), 2.6, 0.72, 0.06, 1.15, 0.38, -1.58, { hull: 0.015 });
    for (const dx of [-1.35, 1.35]) B.box(toonMap(woodTex('#6a4630', 4, 1)), 0.1, 0.74, 0.86, 1.15 + dx, 0.37, -2.0, { hull: 0.015 });
    for (const x of [0.4, 1.15, 1.9]) { B.box('#8a3c34', 0.6, 1.5, 0.1, x, 0.85, -3.1, { hull: 0.015 }); B.box('#fbf6e6', 0.26, 0.012, 0.34, x, 0.826, -2.2, { ry: (x - 1) * 0.2, noEdge: true }); }
    B.cyl('#a8dcec', 0.07, 0.09, 0.24, 2.3, 0.94, -1.85, { seg: 10, hull: 0.008 });
    // the sign
    B.box(flat(INK), 3.0, 0.78, 0.06, 1.15, 3.1, -3.56, { noEdge: true });
    B.plane(paintLabel(['CITICORP'], { w: 1000, h: 250, bg: '#274a8a', fg: '#fff6e6' }), 2.88, 0.66, 1.15, 3.1, -3.52);
    // framed picture, tall window with curtains, pendants
    B.box(flat(INK), 1.1, 1.4, 0.05, -2.2, 2.4, -3.56, { noEdge: true });
    B.plane(new THREE.MeshBasicMaterial({ map: skyTex(false) }), 1.0, 1.3, -2.2, 2.4, -3.52);
    for (const dx of [-0.75, 0.75]) B.box('#274a8a', 0.4, 3.2, 0.12, -2.2 + dx, 2.3, -3.45, { hull: 0.015, noEdge: true });
    pendant(B, 0.5, 3.3, -2.0, '#274a8a', 4.3); pendant(B, 1.8, 3.3, -2.0, '#274a8a', 4.3);
    B.cyl('#8a5a3c', 0.3, 0.26, 0.5, -3.2, 0.25, -2.9, { seg: 12, hull: 0.015 });
    BR.add(B.build());
    canopyTree(BR, new Batch(), 0, 0, 0, {}); // (unused crown guard removed below)
    BR.remove(BR.children[BR.children.length - 1]);
    const pb = new Batch();
    pb.box('#8a6a3c', 0.3, 0.02, 0.4, 0, 0, 0, { noEdge: true });
    pb.plane(new THREE.MeshBasicMaterial({ map: padTex() }), 0.28, 0.38, 0, 0.012, 0, { rx: -Math.PI / 2 });
    brPad.add(pb.build());
    BR.add(brPad);
  }
  const engB = regChar(BR, makeCharacter(engStern), -1.0, 0, -1.5, 0.9, (t) => {
    const give = smooth((t - W.told + 0.35) / 0.35), back = smooth((t - W.told - 0.25) / 0.4);
    engB.pose({ hip: 0.008 * Math.sin(t * 2.3), lean: -0.1 * give * (1 - back), head: lerp(0.1, -0.06, give),
      armR: { x: lerp(0.3, 0.6, give * (1 - back)), y: lerp(1.05, 0.95, give), bend: 1 }, armL: { hang: -0.1 }, mouth: t > W.instead ? 'open' : 'o', blink: Math.abs((t % 2.4) - 0.8) < 0.07 });
  });
  const bankers = [0.4, 1.15, 1.9].map((x, i) => {
    const c = regChar(BR, makeCharacter(bankerSets[i]), x, 0, -2.75, -0.9, (t) => {
      const inn = smooth((t - W.bank + 0.2 - i * 0.08) / 0.4);
      c.pose({ hip: 0.006 * Math.sin(t * 2.1 + i), lean: 0.14 * inn, head: 0.1 * inn + 0.03 * Math.sin(t * 1.5 + i), armR: { x: 0.25, y: lerp(0.95, 1.0, inn), bend: 1 }, armL: { x: -0.3, y: 0.95, bend: -1 }, mouth: inn > 0.5 ? 'o' : 'smile', blink: Math.abs((t % 2.9) - 1.0 - i * 0.4) < 0.07 });
    });
    return c;
  });
  anims.push((t) => {
    const u = smooth((t - W.told + 0.3) / 0.3);
    // from his hand to the table, landing on "told"
    brPad.position.set(lerp(-0.68, 0.1, u), lerp(1.08, 0.835, u * u), lerp(-1.45, -1.9, u));
    brPad.rotation.set(lerp(1.2, 0, u), 0.3, 0);
  });

  // =============================================================================
  // 5. THE WEATHER ROOM (x = 400)
  // =============================================================================
  const WR = place('weather', 400);
  const mapG = new THREE.Group(), marker = new THREE.Group(), ellaTag = makeTag(['HURRICANE ELLA'], 1.3, 0.3, { bg: '#e8392c', fg: '#fff6e6', k: 0.6 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.028, 6, 40), flat('#e8392c')), evacTag = makeTag(['EVACUATION PLAN'], 1.5, 0.34, { bg: '#f5be32', k: 0.6 });
  const trackDots = [], pawns = [];
  const TY = 0.86, TZ = -0.5; // table top, table centre
  const track = (t) => {
    if (t < W.turned) { const a = smooth((t - W.hurricane + 0.5) / (W.unfinished - W.hurricane + 0.5)), b = smooth((t - 40.7) / 3.9); return [0.85 + 0.07 * a, 1.3 + 1.15 * a + 0.2 * b]; }
    const k = smooth((t - W.turned) / 1.0);
    return [0.92 + 0.5 * k, 2.65 + 0.1 * k]; // veers east, away from the coast
  };
  {
    const S = new Batch();
    const wall = toon('#a9bdd6');
    S.box(toonMap(speckTex('#5a7494', 12, [5, 5])), 7.0, 0.2, 8.0, 0, -0.1, 0.6, { noEdge: true });
    S.box(wall, 7.0, 6.0, 0.3, 0, 3.0, -3.15, { noEdge: true });
    for (const sx of [-3.45, 3.45]) S.box(wall, 0.3, 6.0, 8.0, sx, 3.0, 0.6, { noEdge: true });
    S.box(toon('#dfe8f2'), 7.0, 0.2, 8.0, 0, 6.0, 0.6, { noEdge: true });
    S.box(toon('#6f88a8'), 7.0, 1.0, 0.08, 0, 0.5, -2.97, { noEdge: true });
    for (const z of [-1.2, 1.4]) S.box(toon('#8fa6c2'), 7.0, 0.26, 0.3, 0, 5.8, z, { noEdge: true });
    WR.add(S.build({ cast: false }));
    const B = new Batch();
    const wood = toonMap(woodTex('#7a5a44', 4, 1));
    // wall map in its frame
    B.box(wood, 3.2, 4.4, 0.08, 0, 3.3, -2.96, { hull: 0.02 });
    B.plane(new THREE.MeshBasicMaterial({ map: mapTex() }), 3.0, 4.2, 0, 3.3, -2.91);
    // dials to the left, chart rolls and a clock-less shelf to the right
    for (const [y, col] of [[4.6, '#f5be32'], [3.5, '#2f8a88'], [2.4, '#e8392c']]) {
      B.cyl('#39445c', 0.42, 0.42, 0.1, -2.45, y, -2.92, { rx: Math.PI / 2, seg: 22, hull: 0.015, noEdge: true });
      B.add(new THREE.CircleGeometry(0.36, 24), flat('#f6efdc'), TM(-2.45, y, -2.86));
      B.box(flat(col), 0.05, 0.3, 0.01, -2.45 + 0.08, y + 0.1, -2.85, { rz: -0.6 + y * 0.3, noEdge: true });
    }
    for (const y of [2.2, 3.4, 4.6]) { B.box(wood, 1.1, 0.07, 0.4, 2.55, y, -2.75, { hull: 0.012 }); for (let i = 0; i < 4; i++) B.cyl(['#fbf6e6', '#d8e8f2', '#f3e6c2'][i % 3], 0.07, 0.07, 0.36, 2.2 + i * 0.22, y + 0.11, -2.75, { rx: Math.PI / 2, seg: 8, hull: 0.008 }); }
    // the plan table
    B.box(wood, 2.3, 0.08, 1.5, 0, TY - 0.04, TZ, { hull: 0.02 });
    for (const [dx, dz] of [[-1.0, -0.6], [1.0, -0.6], [-1.0, 0.6], [1.0, 0.6]]) B.box(wood, 0.1, TY - 0.08, 0.1, dx, (TY - 0.08) / 2, TZ + dz, { hull: 0.012 });
    B.plane(new THREE.MeshBasicMaterial({ map: cityMapTex() }), 2.14, 1.36, 0, TY + 0.004, TZ, { rx: -Math.PI / 2 });
    const r = rng(14);
    for (let i = -4; i <= 4; i++) for (let j = -2; j <= 2; j++) {
      const x = i * 0.238, z = j * 0.238;
      if (Math.hypot(x, z) < 0.32 || r() < 0.3) continue;
      const hgt = 0.05 + r() * 0.13;
      B.box(['#b9c6d6', '#d2bf9c', '#9fb4cc', '#c4957a'][Math.floor(r() * 4)], 0.14, hgt, 0.14, x, TY + 0.005 + hgt / 2, TZ + z, { hull: 0.006, noEdge: true });
    }
    addTower(B, TM(0, TY + 0.005, TZ, { s: 0.0068 }), { hull: 0.5, n: 10 });
    for (const dx of [-0.6, 0.6]) B.box(wood, 0.04, 0.36, 0.04, dx, TY + 0.18, TZ - 0.68, { noEdge: true });
    // pendant lamps and a teletype in the foreground corner
    pendant(B, -1.0, 4.9, 0.4, '#2f6f6a', 5.9); pendant(B, 1.1, 4.9, 0.2, '#2f6f6a', 5.9);
    B.box('#3f7a78', 0.9, 0.5, 0.6, -2.6, 1.05, 1.2, { hull: 0.02 });
    B.box(wood, 1.2, 0.8, 0.8, -2.6, 0.4, 1.2, { hull: 0.02 });
    WR.add(B.build());

    mapG.position.set(-1.5, 1.2, -2.9); // map origin: u = x + 1.5, v = y
    WR.add(mapG);
    const U = (u, v, z = 0.02) => V3(u + 1.5, v, z);
    // New York pin and plate
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), flat('#e8392c')), pinInk = new THREE.Mesh(new THREE.CircleGeometry(0.1, 14), flat(INK));
    pin.position.copy(U(0.3, 3.25, 0.06)); pinInk.position.copy(U(0.3, 3.25, 0.012));
    const ny = makeTag(['NEW YORK'], 0.92, 0.26, { bg: '#fff6e6', k: 0.5 });
    ny.position.copy(U(-0.34, 3.28, 0.04));
    mapG.add(pin, pinInk, ny);
    // calendar page
    const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.04), new THREE.MeshBasicMaterial({ map: calendarTex() }));
    cal.position.copy(U(-1.03, 3.65, 0.03)); cal.rotation.z = 0.04;
    mapG.add(cal);
    // storm marker with its tag, and the dots it leaves behind
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.3, 28), new THREE.MeshBasicMaterial({ map: spiralTex(), transparent: true, alphaTest: 0.5 }));
    marker.add(disc); marker.userData.disc = disc;
    mapG.add(marker, ellaTag);
    for (let i = 0; i < 12; i++) {
      const tt = lerp(W.hurricane - 0.3, W.sea + 0.1, i / 11), d = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), flat('#e8392c'));
      const [u, v] = track(tt);
      d.position.copy(U(u, v, 0.015));
      mapG.add(d); trackDots.push({ d, tt });
    }
    ring.rotation.x = Math.PI / 2; ring.position.set(0, TY + 0.03, TZ);
    WR.add(ring);
    evacTag.position.set(0, TY + 0.46, TZ - 0.68); evacTag.rotation.x = -0.2;
    WR.add(evacTag);
    const pg = new THREE.CylinderGeometry(0.022, 0.032, 0.085, 8), hg = new THREE.SphereGeometry(0.032, 8, 6);
    for (let i = 0; i < 16; i++) {
      const row = i < 8 ? 0 : 1, k = i % 8, a = Math.PI * (0.18 + 0.64 * (k + 0.5 * row) / 8), rad = 0.6 + 0.085 * row;
      const p = new THREE.Group(), col = toon(['#f5be32', '#2f8a88', '#e8392c', '#3f5f96'][i % 4]);
      const b = new THREE.Mesh(pg, col), hd = new THREE.Mesh(hg, col);
      b.position.y = 0.043; hd.position.y = 0.105;
      p.add(b, hd);
      p.position.set(rad * Math.cos(a), TY + 0.006, TZ + rad * Math.sin(a) * 0.9);
      WR.add(p); pawns.push(p);
    }
  }
  // two forecasters; each has a worried and a relieved version
  const fcs = [[-1.1, 0.3], [1.2, -0.3]].map(([x, yaw], i) => [fcWide[i], fcHappy[i]].map((set, k) => {
    const c = regChar(WR, makeCharacter(set), x, 0, -2.25, yaw, (t) => {
      const rel = smooth((t - W.turned - 0.25) / 0.6);
      if (i === 0) c.pose({ hip: -0.05 * rel + 0.008 * Math.sin(t * 2.4), lean: lerp(-0.05, 0.06, rel), head: lerp(-0.12, 0.1, rel),
        armR: rel > 0.5 ? { hang: 0.16 } : { x: 0.5, y: 1.55 + 0.03 * Math.sin(t * 5), bend: 1 }, armL: { hang: -0.12 }, mouth: rel > 0.5 ? 'grin' : 'o', blink: false });
      else c.pose({ hip: -0.05 * rel + 0.008 * Math.sin(t * 2.2 + 1), lean: lerp(0.04, -0.06, rel), head: lerp(0.14, -0.08, rel),
        armL: rel > 0.5 ? { hang: -0.18 } : { x: -0.3, y: 1.3, bend: -1 }, armR: rel > 0.5 ? { hang: 0.14 } : { x: 0.28, y: 1.28, bend: 1 }, mouth: rel > 0.5 ? 'grin' : 'open', blink: false });
    });
    return c;
  }));
  anims.push((t) => {
    const happy = t > W.turned + 0.45;
    for (const [a, b] of fcs) { a.g.visible = !happy; b.g.visible = happy; }
    const [u, v] = track(t);
    marker.position.set(u + 1.5, v, 0.03);
    marker.userData.disc.rotation.z = t * 2.6;
    marker.scale.setScalar(1 + 0.05 * Math.sin(t * 6));
    ellaTag.position.set(0.72 + 1.5, v - 0.52, 0.05); // under the marker, clear of the NEW YORK plate
    show(ellaTag, t, W.hurricane - 0.05);
    for (const { d, tt } of trackDots) d.visible = t > tt + 0.25;
    show(ring, t, W.plan - 0.05);
    show(evacTag, t, W.plan + 0.12);
    if (t > 44.2) { const k = 1 - smooth((t - 44.2) / 0.3); evacTag.visible = k > 0.01; evacTag.scale.setScalar(Math.max(0.001, k)); } // folded away before the camera rises to the wall map
    pawns.forEach((p, i) => show(p, t, lerp(W.empty, W.streets, i / 15), 0.18));
  });

  // =============================================================================
  // 6. THE CUTAWAY (x = 500)
  // =============================================================================
  const CW = place('cutaway', 500);
  const HW = 4, STH = 6, TIER = 5, TOPY = 26, WPITCH = 0.6;
  const glassMat = new THREE.MeshBasicMaterial({ color: '#e6edf4', transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide });
  const hotMat = new THREE.MeshBasicMaterial({ color: '#ff4a2e', transparent: true, opacity: 0 });
  const faces = [], dots = [];
  const JX = 2.0, JY = 8.5, JA = Math.atan2(5, 4); // the bolted joint: middle of the lowest right brace on the front face
  const joint = new THREE.Group(), bolts = [], seam = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, 0.02), flat(INK));
  const plate = new THREE.Group(), weldSeams = [];
  const tag40 = makeTag(['+40%'], 6.4, 2.7, { bg: '#e8392c', fg: '#fff6e6', k: 3 }), tag160 = makeTag(['+160%'], 1.9, 0.78, { bg: '#e8392c', fg: '#fff6e6', k: 1.2 });
  const tagPlate = makeTag(['2 INCH PLATE'], 2.2, 0.56, { bg: '#f5be32', k: 1.2 }), tag200 = makeTag(['200+ JOINTS'], 7.2, 1.9, { bg: '#f5be32', k: 3 });
  const cradle = new THREE.Group();
  const windArrows = [], splitArrows = [];
  {
    const B = new Batch();
    B.box(toon('#1d3a5e'), 160, 0.2, 160, 0, -0.1, 0, { noEdge: true });
    for (let i = -10; i <= 10; i++) { B.box(flat('#2f5684'), 0.07, 0.02, 120, i * 4, 0.012, 0, { noEdge: true }); B.box(flat('#2f5684'), 120, 0.02, 0.07, 0, 0.012, i * 4, { noEdge: true }); }
    B.box('#2a4c78', 13, 0.3, 13, 0, 0.15, 0, { hull: 0.04 });
    for (const [x, z, w, h] of [[-20, -16, 9, 22], [-9, -24, 8, 30], [4, -22, 9, 18], [-24, -2, 8, 16], [-30, -26, 10, 36], [16, -28, 9, 26], [-28, 12, 8, 14], [-14, -40, 12, 44], [8, -40, 10, 34]]) B.box('#27496f', w, h, w, x, h / 2, z, { hull: 0.06 });
    const steel = toon('#c6d6e6');
    for (const [sx, sz] of [[0, 3.2], [0, -3.2], [3.2, 0], [-3.2, 0]]) B.box(steel, 1.6, STH, 1.6, sx, STH / 2 + 0.3, sz, { hull: 0.05 });
    B.box(toon('#7f9cc0'), 2.6, TOPY - 0.3, 2.6, 0, (TOPY + 0.3) / 2, 0, { hull: 0.04 });
    for (let y = STH + 0.3; y <= TOPY + 0.01; y += 1.25) B.box('#a9c6e4', 7.8, 0.1, 7.8, 0, y, 0, { noEdge: true });
    const clad = toonMap(towerTex(16));
    B.box(clad, 0.2, 20, 8.2, -HW, 16.3, 0, { hull: 0.04 });
    B.box(clad, 8.2, 20, 0.2, 0, 16.3, -HW, { hull: 0.04 });
    for (const [x, z] of [[HW, HW], [HW, -HW], [-HW, HW]]) B.box('#dfe8f2', 0.16, 20, 0.16, x, 16.3, z, { noEdge: true });
    const Mw = TM(0, TOPY + 0.3, 0);
    B.edge(wedgeGeo(8.2, 8.2, 8.2), Mw, 20);
    B.add(wedgeGeo(8.2, 8.2, 8.2), toon('#eef1f4'), Mw);
    B.add(wedgeGeo(8.5, 8.5, 8.5), hullMat, TM(0.02, TOPY + 0.2, 0));
    CW.add(B.build());
    // the two open faces: front (z = +4) and right (x = +4), each with its V braces
    const braceGeo = new THREE.BoxGeometry(Math.hypot(4, 5), 0.5, 0.36), hotGeo = new THREE.BoxGeometry(Math.hypot(4, 5) + 0.06, 0.66, 0.5), tieGeo = new THREE.BoxGeometry(8.1, 0.36, 0.3);
    const brMat = toon('#f1f4f8'), brHull = new THREE.BoxGeometry(Math.hypot(4, 5) + 0.08, 0.58, 0.44);
    for (let f = 0; f < 2; f++) {
      const fg = new THREE.Group();
      fg.position.y = 0.3;
      if (f === 1) fg.rotation.y = Math.PI / 2;
      CW.add(fg); faces.push(fg);
      for (let i = 0; i < 4; i++) {
        const y0 = STH + i * TIER;
        for (const sg of [-1, 1]) {
          const h = new THREE.Group();
          h.position.set(sg * 2, y0 + 2.5, HW + 0.05); h.rotation.z = Math.atan2(5, sg * 4);
          const m = new THREE.Mesh(braceGeo, brMat); m.castShadow = true;
          h.add(m, new THREE.Mesh(brHull, hullMat));
          if (i % 2 === 0) h.add(new THREE.Mesh(hotGeo, hotMat));
          fg.add(h);
          for (const k of [0.25, 0.5, 0.75]) {
            const d = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe066', fog: false }));
            d.position.set(sg * 4 * k, y0 + 5 * k, HW + 0.4);
            fg.add(d);
            dots.push({ d, dist: Math.hypot(d.position.x - JX, d.position.y - JY) + f * 6 });
          }
        }
      }
      for (let i = 0; i <= 4; i++) { const m = new THREE.Mesh(tieGeo, brMat); m.position.set(0, STH + i * TIER, HW + 0.05); fg.add(m); }
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(8, 20), glassMat);
      gl.position.set(0, 16, HW + 0.32);
      fg.add(gl);
    }
    const front = faces[0], right = faces[1];
    // the joint: a splice plate held by four bolts
    joint.position.set(JX, JY, HW + 0.26); joint.rotation.z = JA;
    const jp = boxMesh(toon('#8fa6c2'), 1.3, 0.72, 0.1, 0.02);
    joint.add(jp, seam);
    seam.position.z = 0.062;
    for (const [bx, by] of [[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]]) {
      const b = new THREE.Group(), hd = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 6), toon('#f5be32')), hh = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.09, 6), hullMat);
      hd.rotation.x = Math.PI / 2; hh.rotation.x = Math.PI / 2;
      b.add(hd, hh); b.position.set(bx, by, 0.1);
      b.userData.home = [bx, by];
      joint.add(b); bolts.push(b);
    }
    front.add(joint);
    // the two-inch plate and its weld seams
    plate.add(boxMesh(toon('#f6f8fb'), 1.75, 1.05, 0.22, 0.025));
    for (const [w, h, x, y] of [[1.75, 0.07, 0, 0.525], [1.75, 0.07, 0, -0.525], [0.07, 1.05, 0.875, 0], [0.07, 1.05, -0.875, 0]]) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.24), new THREE.MeshBasicMaterial({ color: '#ff9a3c' }));
      s.position.set(x, y, 0.005);
      plate.add(s); weldSeams.push(s);
    }
    front.add(plate);
    tag160.position.set(JX + 0.15, JY + 1.45, HW + 0.7); front.add(tag160);
    tagPlate.position.set(JX + 0.3, JY + 1.5, HW + 1.35); // in front of the cradle cables front.add(tagPlate);
    // big callouts near the open corner, turned to the diagonal
    for (const tg of [tag40, tag200]) { tg.position.set(HW + 1.0, 24.0, HW + 1.0); tg.rotation.y = Math.PI / 4; CW.add(tg); }
    // wind: three arrows fly at the corner, then two sweep along each open wall
    const wm = flat('#7fe0ff');
    // (flat ribbon arrows that dive at the corner: round ones flying straight down the diagonal are seen end-on and read as balls)
    const ws = new THREE.Shape();
    for (const [i, [x, y]] of [[-7, -0.6], [-2.6, -0.6], [-2.6, -1.5], [0, 0], [-2.6, 1.5], [-2.6, 0.6], [-7, 0.6]].entries()) i ? ws.lineTo(x, y) : ws.moveTo(x, y);
    ws.closePath();
    const wg = new THREE.ExtrudeGeometry(ws, { depth: 0.2, bevelEnabled: false });
    wg.translate(0, 0, -0.1);
    for (const y of [9, 14.5, 20]) {
      const a = new THREE.Group(), p = new THREE.Group(), fl = new THREE.Group();
      fl.add(new THREE.Mesh(wg, wm), edgeLines(wg, 30)); // tip at the origin, pointing +x
      fl.rotation.x = -Math.PI / 2; // lying flat
      p.rotation.z = -WPITCH; // diving
      p.add(fl); a.add(p);
      a.rotation.y = (3 * Math.PI) / 4; // +x -> (-1, 0, -1): toward the corner from outside
      a.userData.y = y;
      CW.add(a); windArrows.push(a);
    }
    const as = new THREE.Shape();
    for (const [i, [x, y]] of [[0, -0.32], [3.0, -0.32], [3.0, -0.85], [4.6, 0], [3.0, 0.85], [3.0, 0.32], [0, 0.32]].entries()) i ? as.lineTo(x, y) : as.moveTo(x, y);
    as.closePath();
    const ag = new THREE.ExtrudeGeometry(as, { depth: 0.14, bevelEnabled: false });
    for (let f = 0; f < 2; f++) for (const y of [13.5, 23.5]) {
      const a = new THREE.Group();
      a.add(new THREE.Mesh(ag, wm), edgeLines(ag, 30));
      a.position.set(f === 0 ? HW - 0.3 : -HW + 0.3, y, HW + 0.5);
      if (f === 0) a.rotation.z = Math.PI;
      faces[f].add(a); splitArrows.push(a);
    }
    // the welder's cradle
    const cb = new Batch(), cs = toon('#f5be32');
    cb.box(cs, 1.9, 0.08, 0.9, 0, -0.04, 0, { hull: 0.015 });
    for (const [dx, dz] of [[-0.9, -0.4], [0.9, -0.4], [-0.9, 0.4], [0.9, 0.4]]) cb.box(cs, 0.06, 1.0, 0.06, dx, 0.5, dz, { noEdge: true });
    cb.box(cs, 1.9, 0.06, 0.06, 0, 1.0, -0.4, { noEdge: true });
    for (const dx of [-0.9, 0.9]) { cb.box(cs, 0.06, 0.06, 0.86, dx, 1.0, 0, { noEdge: true }); cb.cyl('#dfe8f2', 0.025, 0.025, 22, dx, 12, 0, { seg: 5, noEdge: true }); }
    cradle.add(cb.build());
    front.add(cradle);
  }
  const sparks2 = makeSparks(faces[0], 26, 17, 0.07);
  const weld3 = regChar(CW, makeCharacter(welderA), 0, 0, 0, 0, (t) => {
    const on = t > W.weldedOver - 0.15 && t < W.twoHundred;
    weld3.pose({ hip: 0.006 * Math.sin(t * 2.4), lean: 0.06, head: 0.1, armL: { x: -0.5, y: on ? 1.25 + 0.03 * Math.sin(t * 17) : 1.1, bend: -1 }, armR: { hang: 0.14 }, mouth: 'smile', blink: false });
  }, cradle);
  addMask(weld3, false);
  handItem(weld3, -1, '#39445c', 0.05, 0.2, -0.08);
  dots.sort((a, b) => a.dist - b.dist);
  const corner = V3(HW + 0.5, 0, HW + 0.5), wdir = V3(-Math.cos(WPITCH), -Math.SQRT2 * Math.sin(WPITCH), -Math.cos(WPITCH)).normalize();
  anims.push((t) => {
    glassMat.opacity = lerp(0.95, 0.1, smooth((t - W.flaw + 0.55) / 0.7));
    // wind arrows
    windArrows.forEach((a, i) => {
      const u = smooth((t - W.wind + 0.35 - i * 0.07) / 0.7), gone = smooth((t - 50.9) / 0.45); // gone before +40% appears
      const s = lerp(10, 0.4, u) + 0.35 * Math.sin(t * 7 + i * 2) * u;
      a.position.copy(corner).setY(a.userData.y).addScaledVector(wdir, -s);
      a.visible = u > 0.02 && gone < 1;
      a.scale.setScalar(Math.max(0.001, Math.min(1, u * 3) * (1 - gone)));
    });
    splitArrows.forEach((a, i) => {
      const u = pop((t - W.twoWalls + 0.05 - (i % 2) * 0.08) / 0.3), gone = smooth((t - 53.2) / 0.6);
      a.visible = u > 0.01 && gone < 1;
      a.scale.set(Math.max(0.001, u * (1 + 0.04 * Math.sin(t * 8 + i)) * (1 - gone)), 1, 1);
    });
    // red braces, +40%
    const hot = smooth((t - W.forty + 0.3) / 0.4) * (1 - smooth((t - W.twoInch) / 0.8));
    hotMat.opacity = hot * (0.72 + 0.28 * Math.sin(t * 8));
    show(tag40, t, W.forty);
    if (t > 55.0) tag40.visible = false;
    // the joint strains, +160%
    const strain = smooth((t - W.oneSixty + 0.2) / 0.5) * (t < W.plates ? 1 : 0);
    bolts.forEach((b, i) => {
      const [hx, hy] = b.userData.home;
      b.position.set(hx + 0.035 * strain * Math.sin(t * 31 + i * 2), hy + 0.035 * strain * Math.sin(t * 27 + i), 0.1 + 0.03 * strain * (1 + Math.sin(t * 19 + i * 3)));
    });
    seam.scale.x = 1 + 3.5 * strain * (0.6 + 0.4 * Math.sin(t * 13));
    joint.position.z = HW + 0.26 + 0.02 * strain * Math.sin(t * 40);
    show(tag160, t, W.oneSixty);
    if (t > W.twoInch - 0.25) { const u = 1 - smooth((t - W.twoInch + 0.25) / 0.2); tag160.visible = u > 0.01; tag160.scale.setScalar(Math.max(0.001, u)); }
    show(tagPlate, t, W.twoInch);
    if (t > 59.0) tagPlate.visible = false;
    // the cradle rises with the welder; the plate swings in and lands on "plates"; sparks on "welded"
    const rise = smooth((t - 56.25) / 0.85);
    cradle.visible = t > 56.2;
    cradle.position.set(JX + 1.55, lerp(1.0, JY - 1.3, rise), HW + 1.05);
    const sw = clamp01((t - W.twoInch - 0.1) / (W.plates + 0.1 - W.twoInch - 0.1)), e = 1 - Math.pow(1 - sw, 2.4);
    const ang = (1 - e) * -1.15 + (sw >= 1 ? 0.04 * Math.exp(-(t - W.plates - 0.1) * 7) * Math.sin((t - W.plates - 0.1) * 30) : 0);
    plate.visible = t > W.twoInch + 0.1;
    plate.position.set(JX + 9 * Math.sin(ang), JY + 9 - 9 * Math.cos(ang), HW + 0.5 + 0.8 * (1 - e));
    plate.rotation.z = JA + ang;
    const welding = t > W.weldedOver - 0.1 && t < W.twoHundred + 0.1;
    weldSeams.forEach((s, i) => {
      const u = clamp01((t - W.weldedOver + 0.1 - i * 0.2) / 0.25);
      s.visible = u > 0;
      s.scale.set(i < 2 ? Math.max(0.01, u) : 1, i < 2 ? 1 : Math.max(0.01, u), 1);
      s.material.color.set('#fff2b0').lerp(new THREE.Color('#ff8a2a'), clamp01((t - W.weldedOver - i * 0.2) / 0.6));
    });
    runSparks(sparks2, t, welding, [JX + 0.75, JY + 0.35 - 0.5 * ((t * 1.3) % 1), HW + 0.75], 0.1, [2.4, 2.2, 1.6], JY - 3);
    // lights spread to every joint, 200+ JOINTS
    dots.forEach(({ d }, i) => {
      const u = pop((t - (W.twoHundred - 0.25) - i * 0.016) / 0.22);
      d.visible = u > 0.01;
      d.scale.setScalar(u * (1 + 0.15 * Math.sin(t * 6 + i)));
    });
    show(tag200, t, W.joints2 - 0.1, 0.3); // on "joints", once the camera has pulled back to it
  });

  // ---- update ---------------------------------------------------------------------
  const places = [NF, ST, OF, BR, WR, CW];
  function update(t, camPos) {
    camV.copy(camPos);
    for (const p of places) p.visible = Math.abs(camPos.x - p.position.x) < 50;
    for (const f of anims) f(t);
    for (const { c, baseYaw, fn, parent } of chars) {
      if (!parent.visible) continue;
      if (fn) fn(t);
      if (c.g.visible) c.face(camV, baseYaw);
    }
    if (NF.visible) for (const s of sparks1) if (s.m.visible) s.m.lookAt(camV);
    if (CW.visible) for (const s of sparks2) if (s.m.visible) s.m.lookAt(camV);
  }
  return { g, update };
}
