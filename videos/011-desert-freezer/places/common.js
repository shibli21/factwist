// 011-desert-freezer: what the places share (helpers, dressing, the ice house parts, light moods, people).
// Every place is built in world coordinates (origin [0, 0, 0]):
//   x = 0   : the pit site — pit (0, 6.5), shading wall along z = 0 (east-west), ponds on its north side (z < 0),
//             tunnel mouth at the west end; later the stepped dome over the pit. North is -z, the sun is to the south (+z).
//   x = 200 : the edge of Isfahan — mud wall, thermometer, blue dome, Chardin on his bench
//   x = 400 : the cutaway diagram — pond, wall and cut-open dome in section
//   x = 600 : the finished ice house at golden hour; x = 640 : the fridge in the sand
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, woodTex, mudTex, signTex, sandTex, Batch, boxMesh,
} from '@kit/kit.js';
import { makeSet, makeCharacter } from '@kit/char.js';
export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const lerp = (a, b, u) => a + (b - a) * u;
export const pop = (x) => { x = clamp01(x); return x <= 0 ? 0.0001 : smooth(x) * (1 + 0.3 * Math.sin(Math.PI * x)); };
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const V2 = (x, y) => new THREE.Vector2(x, y);
export function TM(x, y, z, o = {}) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0));
  return new THREE.Matrix4().compose(V3(x, y, z), q, V3(o.sx || 1, o.sy || 1, o.sz || 1));
}
export const _tc = new Map();
export const once = (k, f) => { if (!_tc.has(k)) _tc.set(k, f()); return _tc.get(k); };
export const blinkAt = (t, p = 2.9) => Math.abs((t % p) - p / 2) < 0.07;
export const keyed = (K, t) => { // piecewise linear [[t, v], ...]
  if (t <= K[0][0]) return K[0][1];
  for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], (t - K[i][0]) / (K[i + 1][0] - K[i][0]));
  return K[K.length - 1][1];
};

// shot times (s), as in camera.js CUTS / PATHS
export const T1 = 4.2, T3 = 15.16, T5 = 21.25, T6 = 26.1, T7 = 31.85, T8 = 36.59, T9 = 41.06, T10 = 45.81, T11 = 53.5, T12 = 62.13, T12B = 65.2;
export const TX = 200, DX = 400, IX = 600, FX = 640;
export const PZ = 6.5, PR = 3; // the pit

// ---- labels ---------------------------------------------------------------------
export const label = (lines, o = {}) => toonMap(signTex(lines, { worn: false, ...o }));
export function plaque(parent, lines, w, h, x, y, z, o = {}) {
  const p = new THREE.Group(), b = new Batch();
  b.box(flat(INK), w + 0.1, h + 0.1, 0.05, 0, 0, 0, { noEdge: true });
  b.plane(label(lines, { w: 800, h: Math.round((800 * h) / w), bg: o.bg || '#f5be32', fg: o.fg || INK }), w, h, 0, 0, 0.03);
  p.add(b.build({ cast: false }));
  p.position.set(x, y, z);
  p.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
  parent.add(p);
  return p;
}
export const show = (p, t, at, d = 0.25) => { const u = pop((t - at) / d); p.visible = u > 0.01; p.scale.setScalar(Math.max(u, 0.0001)); };
// an arrow-shaped board with one letter (the compass points on the scaffold)
export function arrowBoard(parent, letter, dir, x, y, z, w = 1.0) {
  const t = tex(512, 256, (c) => {
    c.clearRect(0, 0, 512, 256);
    c.fillStyle = '#f5be32'; c.strokeStyle = INK; c.lineWidth = 18; c.lineJoin = 'round';
    const P = dir > 0 ? [[16, 44], [350, 44], [350, 14], [496, 128], [350, 242], [350, 212], [16, 212]] : [[496, 44], [162, 44], [162, 14], [16, 128], [162, 242], [162, 212], [496, 212]];
    c.beginPath(); P.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 150px Georgia';
    c.fillText(letter, dir > 0 ? 180 : 332, 136);
  });
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide })));
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

// ---- desert dressing ------------------------------------------------------------
export function horizon(B, cx, cz, seed, cols = ['#cfae8c', '#bfa3a6', '#d8b98e']) {
  const r = rng(seed);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU + r() * 0.2, d = 105 + r() * 28, h = 16 + r() * 26, rb = 24 + r() * 20;
    B.add(new THREE.ConeGeometry(rb, h, 7, 1), toon(cols[i % cols.length]), TM(cx + Math.cos(a) * d, h / 2 - 1.5, cz + Math.sin(a) * d, { ry: r() * 3 }));
  }
  for (let i = 0; i < 12; i++) {
    const a = r() * TAU, d = 40 + r() * 40, rr = 10 + r() * 12;
    B.sph('#dfc48e', rr, cx + Math.cos(a) * d, -rr * 0.82, cz + Math.sin(a) * d, { ws: 14, hs: 8 });
  }
}
export function sandGround(P, cx, cz, base = '#e6cc92', seed = 3) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), toonMap(sandTex(base, seed, [24, 24])));
  m.rotation.x = -Math.PI / 2; m.position.set(cx, 0, cz); m.receiveShadow = true;
  P.add(m);
}
export function frondMat() {
  return once('frond', () => new THREE.MeshBasicMaterial({
    map: tex(128, 512, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      const cols = ['#2f6b3a', '#4f9a45', '#9ac74e'];
      for (let i = 0; i < 26; i++) {
        const y = h - 22 - i * 18, len = 12 + 46 * Math.pow(Math.sin(((i + 2) / 29) * Math.PI), 0.6);
        for (const s of [-1, 1]) {
          c.fillStyle = cols[(i + (s > 0 ? 1 : 0)) % 3]; c.strokeStyle = INK; c.lineWidth = 2;
          c.beginPath(); c.moveTo(w / 2, y + 7); c.lineTo(w / 2 + s * len, y - 30); c.lineTo(w / 2, y - 7); c.closePath(); c.fill(); c.stroke();
        }
      }
      c.strokeStyle = '#6b5a2c'; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath(); c.moveTo(w / 2, h - 4); c.lineTo(w / 2, 24); c.stroke();
    }),
    alphaTest: 0.4, side: THREE.DoubleSide,
  }));
}
// a date palm: ringed leaning trunk, crown of drooping fronds (two crossed cards each, so none is ever edge-on)
export function palm(P, x, z, o = {}) {
  const { h = 6, lean = 0.5, seed = 1, ry = 0, y = 0 } = o;
  const g = new THREE.Group(), B = new Batch(), r = rng(seed), n = 9;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, rad = 0.24 - 0.08 * u;
    B.cyl(i % 2 ? '#a07a52' : '#8a6642', rad, rad + 0.03, h / n + 0.05, lean * 1.6 * u * u, u * h, 0, { rz: -lean * u * 0.55, hull: 0.02, seg: 9, noEdge: true });
  }
  const tx = lean * 1.6;
  B.sph('#7a5a34', 0.36, tx, h, 0, { hull: 0.02 });
  for (let i = 0; i < 5; i++) B.sph('#e08a2e', 0.13, tx + Math.cos(i * 1.3) * 0.34, h - 0.32 - (i % 2) * 0.14, Math.sin(i * 1.3) * 0.34, { hull: 0.012 });
  g.add(B.build());
  const crown = new THREE.Group();
  crown.position.set(tx, h + 0.1, 0);
  const geo = new THREE.PlaneGeometry(0.75, 3.0);
  geo.translate(0, 1.5, 0);
  for (let i = 0; i < 11; i++) {
    const piv = new THREE.Group(), inner = new THREE.Group();
    piv.rotation.y = (i / 11) * TAU + r() * 0.3;
    inner.rotation.x = 0.75 + r() * 1.05;
    const a = new THREE.Mesh(geo, frondMat()), b = new THREE.Mesh(geo, frondMat());
    b.rotation.y = Math.PI / 2;
    inner.add(a, b); piv.add(inner); crown.add(piv);
  }
  g.add(crown);
  g.position.set(x, y, z); g.rotation.y = ry;
  P.add(g);
  return crown;
}
export function donkey() {
  const B = new Batch(), grey = '#9c918a', dark = '#6f6560', pale = '#eadfca';
  B.sph(grey, 0.42, 0, 0.86, 0, { sx: 1.6, sy: 0.92, sz: 0.95, ws: 14, hs: 10, hull: 0.025 });
  B.cyl(grey, 0.15, 0.2, 0.6, 0.66, 1.13, 0, { rz: -0.75, hull: 0.02, seg: 10, noEdge: true });
  B.sph(grey, 0.2, 0.98, 1.34, 0, { sx: 1.5, sy: 0.92, sz: 0.9, ws: 12, hs: 8, hull: 0.02 });
  B.sph(pale, 0.13, 1.24, 1.26, 0, { sx: 1.1, sy: 0.95, sz: 0.95, ws: 10, hs: 8, hull: 0.018 });
  for (const s of [-1, 1]) {
    B.add(new THREE.ConeGeometry(0.07, 0.42, 6), toon(grey), TM(0.84, 1.66, s * 0.1, { rz: 0.25, rx: s * 0.25 }));
    B.sph(INK, 0.03, 1.08, 1.4, s * 0.15);
    for (const x of [-0.42, 0.42]) B.cyl(dark, 0.06, 0.05, 0.62, x, 0.31, s * 0.2, { hull: 0.018, seg: 8, noEdge: true });
    B.sph(s > 0 ? '#b5452f' : '#2f7d9a', 0.3, -0.02, 0.98, s * 0.44, { sx: 1.1, sy: 1.25, sz: 0.6, ws: 10, hs: 8, hull: 0.02 }); // sacks
  }
  B.box('#c9903a', 0.9, 0.08, 0.86, -0.02, 1.27, 0, { hull: 0.015 }); // blanket
  B.cyl('#7b4fa0', 0.14, 0.14, 0.95, -0.05, 1.45, 0, { rx: Math.PI / 2, hull: 0.02, seg: 10 }); // rolled carpet
  B.cyl(dark, 0.03, 0.02, 0.5, -0.74, 0.74, 0, { rz: 0.5, seg: 6, noEdge: true });
  return B.build();
}
export function makePuffs(parent, n, color, size, opacity = 0) {
  const geo = new THREE.SphereGeometry(size, 8, 6), out = [];
  const mat = opacity ? new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }) : toon(color);
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, mat); m.visible = false; parent.add(m); out.push(m); }
  return out;
}
// flat headgear painted on a card, added to a character's neck (the kit has no turban or wide hat)
export function headCard(c, kind, col, col2) {
  const t = tex(320, 200, (g) => {
    g.clearRect(0, 0, 320, 200);
    g.strokeStyle = INK; g.lineJoin = 'round';
    if (kind === 'turban') {
      g.fillStyle = col; g.lineWidth = 11;
      g.beginPath(); g.ellipse(160, 118, 116, 66, 0, 0, TAU); g.fill(); g.stroke();
      g.lineWidth = 6; g.strokeStyle = shade(col, -0.16);
      for (const k of [-1, 0, 1]) { g.beginPath(); g.ellipse(160 + k * 14, 150 + Math.abs(k) * 6, 96 - Math.abs(k) * 10, 60, k * 0.25, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); }
      g.strokeStyle = INK; g.lineWidth = 8; g.fillStyle = col2;
      g.beginPath(); g.ellipse(160, 66, 24, 20, 0, 0, TAU); g.fill(); g.stroke();
    } else { // wide-brimmed traveller's hat with a feather
      g.fillStyle = col; g.lineWidth = 11;
      g.beginPath(); g.roundRect(104, 44, 112, 104, 26); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(160, 150, 150, 26, 0, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = col2; g.fillRect(110, 112, 100, 18);
      g.lineWidth = 7; g.fillStyle = '#f3ead6';
      g.beginPath(); g.ellipse(232, 78, 16, 44, 0.6, 0, TAU); g.fill(); g.stroke();
    }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.5375), new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide }));
  m.position.set(0, kind === 'turban' ? 0.6 : 0.61, 0.008);
  c.neck.add(m);
  return m;
}

// ---- the ice house: wall courses, stepped dome, door porch ------------------------
export function wallCourses(parent, cx, cz) {
  const mats = [toonMap(mudTex('#cda970', 31, [6, 1])), toonMap(mudTex('#c29c64', 32, [6, 1]))], out = [];
  for (let i = 0; i < 18; i++) {
    const th = lerp(1.5, 0.8, i / 17);
    for (const [x, len] of i < 6 ? [[-5.25, 7.5], [5.25, 7.5]] : [[0, 18]]) {
      const m = boxMesh(mats[i % 2], len, 0.5, th, 0.02);
      m.position.set(cx + x, i * 0.5 + 0.25, cz);
      parent.add(m);
      out.push({ m, i });
    }
  }
  const lintel = boxMesh(toonMap(woodTex('#7a5636', 5, 2)), 3.7, 0.2, 1.6, 0.02);
  lintel.position.set(cx, 2.9, cz);
  parent.add(lintel);
  out.push({ m: lintel, i: 5, fixed: true });
  return out;
}
export const DOME_N = 11, DOME_H = 8.4;
export const domeR = (k) => 0.45 + 3.95 * Math.pow(1 - k / DOME_N, 0.85);
export function addDome(B, cx, cz) {
  const mats = [toonMap(mudTex('#d2ab74', 21, [8, 1])), toonMap(mudTex('#c69e68', 22, [8, 1]))], h = DOME_H / DOME_N;
  for (let k = 0; k < DOME_N; k++) B.cyl(mats[k % 2], domeR(k) - 0.1, domeR(k), h, cx, (k + 0.5) * h, cz, { seg: 28, hull: 0.03 });
  B.sph(mats[0], 0.5, cx, DOME_H, cz, { hull: 0.03, ws: 12, hs: 8 });
}
// the small south door: a mud porch standing out of the dome, dark inside, stacked ice just behind the door
export function addPorch(B, cx, zf) {
  const mud = toonMap(mudTex('#c9a26c', 23, [1, 1])), mud2 = toonMap(mudTex('#d6b07a', 24, [1, 1]));
  for (const s of [-1, 1]) B.box(mud, 0.34, 2.3, 1.4, cx + s * 0.73, 1.15, zf - 0.7, { hull: 0.025 });
  B.box(mud, 1.8, 0.46, 1.4, cx, 2.2, zf - 0.7, { hull: 0.025 });
  B.box(mud2, 1.36, 0.24, 1.2, cx, 2.55, zf - 0.75, { hull: 0.025 });
  B.plane(flat('#1d3350'), 1.14, 2.0, cx, 1.0, zf - 1.25);
  const r = rng(5);
  for (let row = 0; row < 4; row++) for (let col = 0; col < 3; col++) {
    B.box((row + col) % 2 ? '#d5efff' : '#eefaff', 0.35, 0.4, 0.4, cx - 0.36 + col * 0.36 + (r() - 0.5) * 0.03, 0.2 + row * 0.41, zf - 0.72 - (row % 2) * 0.05, { hull: 0.012 });
  }
}


// light moods of the story (Painted Cel light), and a shift along x for the shots of the places at x = 200 and beyond
export const NOON = { key: '#fff3d6', keyI: 2.3, sky: '#cfe8ff', gnd: '#d9bd86', hemiI: 1.6, fog: '#e6ecea', dome: '#ffffff' };
export const AFTERNOON = { key: '#ffdca0', keyI: 2.2, sky: '#d9e6ff', gnd: '#c9a070', hemiI: 1.5, fog: '#f0dfc6', dome: '#fff0dc' };
export const NIGHT = { key: '#b8ccff', keyI: 1.5, sky: '#7f9fe0', gnd: '#2a3558', hemiI: 1.35, fog: '#16213f', dome: '#2c3f70' };
export const DAWN = { key: '#ffc6a8', keyI: 1.9, sky: '#f6bfd0', gnd: '#9a7a86', hemiI: 1.5, fog: '#f3c8c4', dome: '#ffc9c4' };
export const SUMMER = { key: '#fffaf0', keyI: 2.5, sky: '#e4f2ff', gnd: '#ead2a0', hemiI: 1.7, fog: '#f2f0e4', dome: '#ffffff' };
export const GOLD = { key: '#ffcf8a', keyI: 2.2, sky: '#ffe2c0', gnd: '#b98a5a', hemiI: 1.45, fog: '#f6cf9c', dome: '#ffd9a8' };
export const at = (ox, a) => a.map(([x, y, z]) => [x + ox, y, z]);

// people: the builder (blue tunic, white turban), the merchant (plum robe, gold turban), workers, townsfolk, Chardin
export function people() {
  const bldO = { hair: '#2e2622', jacket: '#2f7d9a', tie: '#2f7d9a', look: 0.5, seed: 11 };
  const bldSet = makeSet({ ...bldO, eye: 'calm' }), bldSmug = makeSet({ ...bldO, eye: 'smug' });
  const merO = { hair: '#3a2c24', jacket: '#8a3f7a', tie: '#f5be32', pattern: 'stripes', look: 0.6, seed: 21 };
  const merSet = makeSet({ ...merO, eye: 'happy' }), merWide = makeSet({ ...merO, eye: 'wide' });
  const wkSets = [makeSet({ hair: '#3a2c24', jacket: '#c9803a', tie: '#c9803a', eye: 'calm', look: -0.6, seed: 31 }), makeSet({ hair: '#4a3a30', jacket: '#6f8a4a', tie: '#6f8a4a', eye: 'happy', look: -0.5, seed: 32 }), makeSet({ hair: '#2e2622', jacket: '#b5452f', tie: '#b5452f', eye: 'calm', look: 0.5, seed: 33 })];
  const slSets = [makeSet({ hair: '#3a2c24', jacket: '#3f8f6a', tie: '#3f8f6a', eye: 'calm', look: 0.6, seed: 41 }), makeSet({ hair: '#5a3c28', jacket: '#c9803a', tie: '#c9803a', eye: 'calm', look: -0.5, seed: 42 })];
  const chSet = makeSet({ hair: '#8a5a34', jacket: '#7a3f2e', tie: '#f3ead6', eye: 'calm', look: 0.7, seed: 51 });
  return { bldSet, bldSmug, merSet, merWide, wkSets, slSets, chSet };
}
export const turban = (c, col = '#f4efe2', knot = '#d8402f') => headCard(c, 'turban', col, knot);

// one place's group, its actors and its update: the old buildWorld's loop, for one place
export function placeKit(name) {
  const g = new THREE.Group();
  g.name = name;
  const anims = [], late = [], actors = [];
  const actor = (parent, set, fn, o = {}) => {
    const c = makeCharacter(set);
    if (o.wide) c.root.scale.set(o.wide, 1, 1);
    parent.add(c.g);
    actors.push({ c, fn, parent });
    return c;
  };
  const camV = new THREE.Vector3();
  function update(t, camPos) {
    camV.copy(camPos);
    for (const f of anims) f(t);
    for (const { c, fn, parent } of actors) {
      if (!parent.visible) continue;
      const yaw = fn(t, c);
      if (c.g.visible) c.face(camV, yaw || 0);
    }
    for (const f of late) f(t);
  }
  return { g, actor, anims, late, update };
}
