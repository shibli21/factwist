// 008-rat-tails: what the places share (helpers, rats, textures, the label board, light moods, people).
// Every place is built in world coordinates (origin [0, 0, 0]):
//   x = 0   : the bounty office — counter, jar of tails, 1 CENT PER TAIL (shots 1, 5-6, 10-11)
//   x = 100 : Hanoi's French quarter as a cut block — villas above, the sewer below, a bathroom, the manhole (shots 2-4, 7)
//   x = 200 : a back alley — snip, release, the nest (shot 8)
//   x = 300 : the city limit and the rat farm (shot 9)
import * as THREE from 'three';
import { INK, rng, toon, toonMap, flat, tex, wear, signTex, Batch } from '@kit/kit.js';
import { makeSet } from '@kit/char.js';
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
// Batch merges by material, and three.js cannot merge indexed with non-indexed geometry
export function indexed(geo) {
  if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i));
  return geo;
}

// ---- rats ---------------------------------------------------------------------
// A rat faces +x, feet at y = 0, about 0.42 long before its tail. The tail is a separate mesh so it can be removed.
export const TAIL_PINK = '#e9a3a0';
export function tailGeo(len = 1) {
  const c = new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(-0.13 * len, -0.03, 0.04), V3(-0.26 * len, 0.02, -0.03), V3(-0.37 * len, 0.09, 0.01)]);
  return new THREE.TubeGeometry(c, 10, 0.016, 6, false);
}
export const tailMat = () => toon(TAIL_PINK);
export function ratMaster(color) {
  return once('rat' + color, () => {
    const B = new Batch();
    B.sph(color, 0.11, 0, 0.1, 0, { sx: 1.55, sy: 0.82, sz: 0.9, ws: 12, hs: 9, hull: 0.012 });
    B.sph(color, 0.075, 0.17, 0.115, 0, { sx: 1.25, sy: 0.9, sz: 0.9, ws: 10, hs: 8, hull: 0.012 });
    B.sph('#f0b0ac', 0.022, 0.265, 0.105, 0, { ws: 6, hs: 5 });
    for (const s of [-1, 1]) {
      B.sph('#f0b0ac', 0.042, 0.13, 0.19, s * 0.055, { sx: 0.5, sy: 1, sz: 1, ws: 8, hs: 6, hull: 0.008 });
      B.sph(flat(INK), 0.013, 0.215, 0.135, s * 0.045, { ws: 6, hs: 5 });
      B.sph('#f0b0ac', 0.022, 0.09, 0.02, s * 0.07, { ws: 6, hs: 5 });
      B.sph('#f0b0ac', 0.022, -0.09, 0.02, s * 0.07, { ws: 6, hs: 5 });
    }
    return B.build();
  });
}
export const RAT_COLS = ['#8d8794', '#7a7480', '#9a8f86', '#6e6a76'];
export function makeRat(parent, o = {}) {
  const { s = 1, tail = true, col = 0 } = o;
  const g = new THREE.Group(), inner = new THREE.Group();
  inner.add(ratMaster(RAT_COLS[col % RAT_COLS.length]).clone());
  const tm = new THREE.Mesh(once('tailgeo', () => tailGeo()), tailMat());
  tm.position.set(-0.15, 0.09, 0);
  tm.visible = tail;
  inner.add(tm);
  inner.scale.setScalar(s);
  g.add(inner);
  parent.add(g);
  return { g, inner, tail: tm, s };
}
// run along x at ground height y; dir +1 runs to +x
export function scurry(r, t, x, y, z, dir, ph = 0) {
  r.g.position.set(x, y + Math.abs(Math.sin(t * 17 + ph)) * 0.025 * r.s, z);
  r.g.rotation.set(0, dir > 0 ? 0 : Math.PI, 0);
  r.inner.rotation.z = Math.sin(t * 17 + ph) * 0.08;
  r.tail.rotation.y = Math.sin(t * 13 + ph) * 0.35;
}
export function looseTail(parent, s = 1) {
  const m = new THREE.Mesh(once('tailgeo', () => tailGeo()), tailMat());
  m.scale.setScalar(s);
  parent.add(m);
  return m;
}

// ---- textures -------------------------------------------------------------------
export function soilTex() {
  return once('soil', () => tex(512, 512, (c, w, h) => {
    const r = rng(12);
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#9a6e46'); g.addColorStop(0.5, '#7d5536'); g.addColorStop(1, '#5e3f2a');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      c.fillStyle = ['rgba(60,40,26,0.35)', 'rgba(170,130,90,0.3)', 'rgba(120,120,116,0.5)'][i % 3];
      c.beginPath(); c.ellipse(r() * w, r() * h, 6 + r() * 26, 4 + r() * 12, r() * 3, 0, TAU); c.fill();
    }
    wear(c, w, h, r, { stains: 6, chips: 6, scratches: 4 });
  }, [8, 1]));
}
export function cobbleTex() {
  return once('cobble', () => tex(512, 512, (c, w, h) => {
    const r = rng(4);
    c.fillStyle = '#8f8a80'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      c.fillStyle = ['#b9b2a2', '#a9a294', '#c4bcaa', '#9f988a'][Math.floor(r() * 4)];
      c.beginPath(); c.roundRect(x * 64 + (y % 2 ? 32 : 0) - 28 + r() * 4, y * 64 + 5, 54, 52, 14); c.fill();
    }
    wear(c, w, h, r, { stains: 5, chips: 4, scratches: 3 });
  }, [14, 3]));
}
export function tileTex(a, b, n = 6, repeat) {
  return tex(256, 256, (c, w, h) => {
    const s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { c.fillStyle = (x + y) % 2 ? a : b; c.fillRect(x * s, y * s, s, s); }
    c.strokeStyle = 'rgba(43,35,44,0.35)'; c.lineWidth = 2;
    for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.stroke(); c.beginPath(); c.moveTo(0, i * s); c.lineTo(w, i * s); c.stroke(); }
  }, repeat);
}
export function chartTex() {
  return once('chart', () => tex(512, 420, (c, w, h) => {
    c.fillStyle = '#fbf6e6'; c.fillRect(0, 0, w, h);
    c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = INK; c.font = 'bold 50px Georgia'; c.textAlign = 'center'; c.fillText('TAILS PER DAY', w / 2, 66);
    c.lineWidth = 6; c.beginPath(); c.moveTo(60, 100); c.lineTo(60, 370); c.lineTo(470, 370); c.stroke();
  }));
}


// a framed label board on a parent
export const tagMesh = (parent, lines, w, h, x, y, z, bg = '#f5be32', fg = INK, o = {}) => {
  const p = new THREE.Group(), b = new Batch();
  b.box(flat(INK), w + 0.08, h + 0.08, 0.05, 0, 0, 0, { noEdge: true });
  b.plane(label(lines, { w: 900, h: Math.round(900 * h / w), bg, fg, ...o }), w, h, 0, 0, 0.03);
  p.add(b.build({ cast: false }));
  p.position.set(x, y, z);
  parent.add(p);
  return p;
};

// light moods (Painted Cel light)
export const HANOI = { key: '#fff0cc', keyI: 2.15, sky: '#c2e6ff', gnd: '#c4a878', hemiI: 1.55, fog: '#d6eef8', dome: '#ffffff' };
export const ROOM = { key: '#ffdca6', keyI: 1.9, sky: '#ffeccc', gnd: '#8a6a52', hemiI: 1.45, fog: '#e8d4b0', dome: '#ffe9c8' };
export const ALLEY = { key: '#ffe2b4', keyI: 1.85, sky: '#bcd8f0', gnd: '#8a7a66', hemiI: 1.5, fog: '#cfe0e8', dome: '#eef6ff' };

// people
export function people() {
  const suit = { skin: '#f6dfc6', jacket: '#f1ead8', tie: '#b5452f', hat: 'bowler', hatColor: '#efe6cf', limb: '#3a3540' };
  const officialHappy = makeSet({ ...suit, hair: '#6a4a30', eye: 'happy', look: -0.5, seed: 11 });
  const officialSmug = makeSet({ ...suit, hair: '#6a4a30', eye: 'smug', look: -0.5, seed: 11 });
  const officialWide = makeSet({ ...suit, hair: '#6a4a30', eye: 'wide', look: -0.5, seed: 11 });
  const clerkSet = makeSet({ skin: '#f4dcc0', hair: '#3a2c24', jacket: '#e9e0c8', tie: '#2f6f6a', glasses: true, eye: 'calm', look: -0.6, seed: 21 });
  const inspectorSet = makeSet({ ...suit, hair: '#3f3028', tie: '#2f5677', eye: 'wide', glasses: true, look: 0.6, seed: 31 });
  const ladySet = makeSet({ skin: '#f8e2cc', hair: '#8a5a34', jacket: '#d98aa0', tie: '#f1ead8', eye: 'wide', look: -0.6, seed: 41 });
  const townA = makeSet({ skin: '#ecc9a0', hair: '#2b2428', jacket: '#7a5a3c', tie: '#7a5a3c', eye: 'happy', look: 0.6, seed: 51 });
  const townB = makeSet({ skin: '#eccba4', hair: '#2b2428', jacket: '#3f5f86', tie: '#3f5f86', eye: 'smug', look: 0.6, seed: 52 });
  const townC = makeSet({ skin: '#e8c59c', hair: '#2b2428', jacket: '#5c7a4c', tie: '#5c7a4c', hat: 'cap', hatColor: '#4a4036', eye: 'calm', look: -0.6, seed: 53 });
  const catcherSet = makeSet({ skin: '#ecc9a0', hair: '#2b2428', jacket: '#4a5560', tie: '#4a5560', hat: 'cap', hatColor: '#3a424c', eye: 'stern', look: 0.6, seed: 61 });
  const catcherSet2 = makeSet({ skin: '#e8c59c', hair: '#2b2428', jacket: '#56503e', tie: '#56503e', hat: 'cap', hatColor: '#3f3a2c', eye: 'calm', look: -0.6, seed: 62 });
  return { officialHappy, officialSmug, officialWide, clerkSet, inspectorSet, ladySet, townA, townB, townC, catcherSet, catcherSet2 };
}

// one place's group, its characters and its update: the old buildWorld's loop, for one place
export function placeKit(name) {
  const g = new THREE.Group();
  g.name = name;
  const chars = [], anims = [];
  const regChar = (parent, c, x, y, z, baseYaw = 0, fn = null) => {
    c.g.position.set(x, y, z);
    parent.add(c.g);
    chars.push({ c, baseYaw, fn, parent });
    return c;
  };
  const camV = new THREE.Vector3();
  function update(t) {
    for (const f of anims) f(t);
    for (const { c, baseYaw, fn, parent } of chars) {
      if (!parent.visible) continue;
      if (fn) fn(t);
      c.face(camV, baseYaw);
    }
  }
  return { g, regChar, anims, update: (t, camPos) => { camV.copy(camPos); update(t); } };
}
