// World for 011-desert-freezer: "The Freezer Built in a Desert".
// Four places laid out along x:
//   x = 0   : the pit site — pit (0, 6.5), shading wall along z = 0 (east-west), ponds on its north side (z < 0),
//             tunnel mouth at the west end; later the stepped dome over the pit. North is -z, the sun is to the south (+z).
//   x = 200 : the edge of Isfahan — mud wall, thermometer, blue dome, Chardin on his bench
//   x = 400 : the cutaway diagram — pond, wall and cut-open dome in section
//   x = 600 : the finished ice house at golden hour; x = 640 : the fridge in the sand
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, woodTex, mudTex, signTex, stoneTex, sandTex, waterTex,
  Batch, boxMesh, crate, canopyTree, foregroundCanopy,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose, sitPose } from '@kit/char.js';
import { W } from './camera.js';

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, u) => a + (b - a) * u;
const pop = (x) => { x = clamp01(x); return x <= 0 ? 0.0001 : smooth(x) * (1 + 0.3 * Math.sin(Math.PI * x)); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const V2 = (x, y) => new THREE.Vector2(x, y);
function TM(x, y, z, o = {}) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0));
  return new THREE.Matrix4().compose(V3(x, y, z), q, V3(o.sx || 1, o.sy || 1, o.sz || 1));
}
const _tc = new Map();
const once = (k, f) => { if (!_tc.has(k)) _tc.set(k, f()); return _tc.get(k); };
const blinkAt = (t, p = 2.9) => Math.abs((t % p) - p / 2) < 0.07;
const keyed = (K, t) => { // piecewise linear [[t, v], ...]
  if (t <= K[0][0]) return K[0][1];
  for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], (t - K[i][0]) / (K[i + 1][0] - K[i][0]));
  return K[K.length - 1][1];
};

// shot times (s), as in camera.js CUTS / PATHS
const T1 = 4.2, T3 = 15.16, T5 = 21.25, T6 = 26.1, T7 = 31.85, T8 = 36.59, T9 = 41.06, T10 = 45.81, T11 = 53.5, T12 = 62.13, T12B = 65.2;
const TX = 200, DX = 400, IX = 600, FX = 640;
const PZ = 6.5, PR = 3; // the pit

// ---- labels ---------------------------------------------------------------------
const label = (lines, o = {}) => toonMap(signTex(lines, { worn: false, ...o }));
function plaque(parent, lines, w, h, x, y, z, o = {}) {
  const p = new THREE.Group(), b = new Batch();
  b.box(flat(INK), w + 0.1, h + 0.1, 0.05, 0, 0, 0, { noEdge: true });
  b.plane(label(lines, { w: 800, h: Math.round((800 * h) / w), bg: o.bg || '#f5be32', fg: o.fg || INK }), w, h, 0, 0, 0.03);
  p.add(b.build({ cast: false }));
  p.position.set(x, y, z);
  p.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
  parent.add(p);
  return p;
}
const show = (p, t, at, d = 0.25) => { const u = pop((t - at) / d); p.visible = u > 0.01; p.scale.setScalar(Math.max(u, 0.0001)); };
// an arrow-shaped board with one letter (the compass points on the scaffold)
function arrowBoard(parent, letter, dir, x, y, z, w = 1.0) {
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
function horizon(B, cx, cz, seed, cols = ['#cfae8c', '#bfa3a6', '#d8b98e']) {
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
function sandGround(P, cx, cz, base = '#e6cc92', seed = 3) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), toonMap(sandTex(base, seed, [24, 24])));
  m.rotation.x = -Math.PI / 2; m.position.set(cx, 0, cz); m.receiveShadow = true;
  P.add(m);
}
function frondMat() {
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
function palm(P, x, z, o = {}) {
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
function donkey() {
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
function makePuffs(parent, n, color, size, opacity = 0) {
  const geo = new THREE.SphereGeometry(size, 8, 6), out = [];
  const mat = opacity ? new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }) : toon(color);
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, mat); m.visible = false; parent.add(m); out.push(m); }
  return out;
}
// flat headgear painted on a card, added to a character's neck (the kit has no turban or wide hat)
function headCard(c, kind, col, col2) {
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
function wallCourses(parent, cx, cz) {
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
const DOME_N = 11, DOME_H = 8.4;
const domeR = (k) => 0.45 + 3.95 * Math.pow(1 - k / DOME_N, 0.85);
function addDome(B, cx, cz) {
  const mats = [toonMap(mudTex('#d2ab74', 21, [8, 1])), toonMap(mudTex('#c69e68', 22, [8, 1]))], h = DOME_H / DOME_N;
  for (let k = 0; k < DOME_N; k++) B.cyl(mats[k % 2], domeR(k) - 0.1, domeR(k), h, cx, (k + 0.5) * h, cz, { seg: 28, hull: 0.03 });
  B.sph(mats[0], 0.5, cx, DOME_H, cz, { hull: 0.03, ws: 12, hs: 8 });
}
// the small south door: a mud porch standing out of the dome, dark inside, stacked ice just behind the door
function addPorch(B, cx, zf) {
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

// =================================================================================
export function buildWorld() {
  const g = new THREE.Group();
  const anims = [], late = [], actors = [];
  const place = (name) => { const p = new THREE.Group(); p.name = name; g.add(p); return p; };
  const actor = (parent, set, fn, o = {}) => {
    const c = makeCharacter(set);
    if (o.wide) c.root.scale.set(o.wide, 1, 1);
    parent.add(c.g);
    actors.push({ c, fn, parent });
    return c;
  };

  // people: the builder (blue tunic, white turban), the merchant (plum robe, gold turban), workers, townsfolk, Chardin
  const bldO = { hair: '#2e2622', jacket: '#2f7d9a', tie: '#2f7d9a', look: 0.5, seed: 11 };
  const bldSet = makeSet({ ...bldO, eye: 'calm' }), bldSmug = makeSet({ ...bldO, eye: 'smug' });
  const merO = { hair: '#3a2c24', jacket: '#8a3f7a', tie: '#f5be32', pattern: 'stripes', look: 0.6, seed: 21 };
  const merSet = makeSet({ ...merO, eye: 'happy' }), merWide = makeSet({ ...merO, eye: 'wide' });
  const wkSets = [makeSet({ hair: '#3a2c24', jacket: '#c9803a', tie: '#c9803a', eye: 'calm', look: -0.6, seed: 31 }), makeSet({ hair: '#4a3a30', jacket: '#6f8a4a', tie: '#6f8a4a', eye: 'happy', look: -0.5, seed: 32 }), makeSet({ hair: '#2e2622', jacket: '#b5452f', tie: '#b5452f', eye: 'calm', look: 0.5, seed: 33 })];
  const slSets = [makeSet({ hair: '#3a2c24', jacket: '#3f8f6a', tie: '#3f8f6a', eye: 'calm', look: 0.6, seed: 41 }), makeSet({ hair: '#5a3c28', jacket: '#c9803a', tie: '#c9803a', eye: 'calm', look: -0.5, seed: 42 })];
  const chSet = makeSet({ hair: '#8a5a34', jacket: '#7a3f2e', tie: '#f3ead6', eye: 'calm', look: 0.7, seed: 51 });
  const turban = (c, col = '#f4efe2', knot = '#d8402f') => headCard(c, 'turban', col, knot);

  // =============================================================================
  // THE PIT SITE (x = 0)
  // =============================================================================
  const PS = place('pit');
  const COMB = [[-9, -1.3], [8, -1.3], [8, -2.5], [-8.2, -2.5], [-8.2, -2.9], [8, -2.9], [8, -4.1], [-8.2, -4.1], [-8.2, -4.5], [8, -4.5], [8, -5.7], [-9, -5.7], [-9, -3.9], [-10.8, -3.9], [-10.8, -3.1], [-9, -3.1]];
  // x0, x1, z0, z1
  const RECT = { stubW: [-10.8, -9.6, -3.9, -3.1], stubE: [-9.6, -9, -3.9, -3.1], header: [-9, -8.2, -5.7, -1.3], p1: [-8.2, 8, -2.5, -1.3], p2: [-8.2, 8, -4.1, -2.9], p3: [-8.2, 8, -5.7, -4.5] };
  const sandMat = toonMap(sandTex('#e6cc92', 3, [0.09, 0.09]));
  const rectGeo = ([x0, x1, z0, z1], y) => {
    const geo = new THREE.ShapeGeometry(new THREE.Shape([V2(x0, -z0), V2(x1, -z0), V2(x1, -z1), V2(x0, -z1)]));
    geo.rotateX(-Math.PI / 2); geo.translate(0, y, 0);
    return geo;
  };
  const lids = {}, waters = {}, ices = {};
  {
    // ground with the pit and the ponds cut out of it
    const gs = new THREE.Shape([V2(-130, -130), V2(130, -130), V2(130, 130), V2(-130, 130)]);
    const hp = new THREE.Path(); hp.absarc(0, -PZ, PR, 0, TAU, false); gs.holes.push(hp);
    gs.holes.push(new THREE.Path(COMB.map(([x, z]) => V2(x, -z))));
    const gg = new THREE.ShapeGeometry(gs, 40); gg.rotateX(-Math.PI / 2);
    const ground = new THREE.Mesh(gg, sandMat); ground.receiveShadow = true;
    PS.add(ground);
    // the dug basin of the ponds (seen from inside)
    const bg = new THREE.ExtrudeGeometry(new THREE.Shape(COMB.map(([x, z]) => V2(x, -z))), { depth: 0.3, bevelEnabled: false });
    bg.rotateX(-Math.PI / 2); bg.translate(0, -0.3, 0);
    const basin = new THREE.Mesh(bg, toonMap(mudTex('#6f5238', 5, [0.3, 0.3]), { side: THREE.BackSide })); basin.receiveShadow = true;
    PS.add(basin);
    const waterMat = toonMap(waterTex('#3f9fd8', 2, [0.25, 0.25]));
    const iceMat = toonMap(tex(512, 512, (c, w, h) => {
      const r = rng(8);
      c.fillStyle = '#eaf6ff'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,0.7)' : 'rgba(150,205,240,0.35)'; c.beginPath(); c.ellipse(r() * w, r() * h, 30 + r() * 90, 6 + r() * 16, (r() - 0.5) * 0.5, 0, TAU); c.fill(); }
      c.strokeStyle = 'rgba(90,150,200,0.6)'; c.lineWidth = 3;
      for (let i = 0; i < 9; i++) { c.beginPath(); let x = r() * w, y = r() * h; c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 160; y += (r() - 0.5) * 90; c.lineTo(x, y); } c.stroke(); }
    }, [0.3, 0.3]), { emissive: new THREE.Color('#7f98b4') });
    for (const k of Object.keys(RECT)) {
      lids[k] = new THREE.Mesh(rectGeo(RECT[k], 0.004), sandMat); lids[k].receiveShadow = true;
      waters[k] = new THREE.Mesh(rectGeo(RECT[k], -0.1), waterMat); waters[k].receiveShadow = true;
      ices[k] = new THREE.Mesh(rectGeo(RECT[k], -0.05), iceMat); ices[k].receiveShadow = true;
      PS.add(lids[k], waters[k], ices[k]);
    }
    // the pit: round wall and rim
    const pw = new THREE.Mesh(new THREE.CylinderGeometry(PR, PR, 3.4, 32, 1, true), toonMap(mudTex('#a8794e', 3, [6, 1]), { side: THREE.BackSide }));
    pw.position.set(0, -1.7, PZ); pw.receiveShadow = true;
    PS.add(pw);
    const B = new Batch();
    B.add(new THREE.TorusGeometry(PR + 0.06, 0.13, 6, 32), toon('#d2b47c'), TM(0, 0.02, PZ, { rx: Math.PI / 2 }));
    horizon(B, 0, 0, 7);
    // scattered stones
    const r = rng(4);
    for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 40, z = 2 + r() * 18; if (Math.hypot(x, z - PZ) < 5.2) continue; B.sph(i % 2 ? '#b9a688' : '#a8957a', 0.1 + r() * 0.14, x, 0.03, z, { sy: 0.6, sx: 1.2, sz: 1, hull: 0.012 }); }
    PS.add(B.build());
    palm(PS, -5.6, 8.4, { h: 5.6, lean: 0.55, seed: 2 });
    palm(PS, 5.8, 12.0, { h: 6.6, lean: -0.5, seed: 3 });
    palm(PS, -13.5, 1.5, { h: 6.2, lean: 0.4, seed: 4 });
    palm(PS, 13.0, -6.5, { h: 6.4, lean: -0.3, seed: 5 });
    palm(PS, -14.5, -9.5, { h: 5.8, lean: 0.5, seed: 6 });
    palm(PS, -7.5, 17.5, { h: 6.0, lean: 0.3, seed: 9 });
  }
  const pitFloor = new THREE.Mesh(new THREE.CircleGeometry(PR, 32), toonMap(sandTex('#c9a878', 6, [2, 2])));
  pitFloor.rotation.x = -Math.PI / 2; pitFloor.receiveShadow = true;
  PS.add(pitFloor);

  // spoil heap and the ICE flag
  const heap = new THREE.Group();
  {
    const B = new Batch();
    B.sph('#dcc088', 0.9, 2.3, 0, 9.5, { sy: 0.78, sx: 1, sz: 1, ws: 12, hs: 8, hull: 0.02 });
    B.sph('#d2b47c', 0.5, 3.0, 0, 9.9, { sy: 0.7, sx: 1, sz: 1, hull: 0.015 });
    B.cyl(toonMap(woodTex('#8a6440', 6, 1)), 0.035, 0.04, 1.5, 2.3, 1.2, 9.5, { hull: 0.012, seg: 8, noEdge: true });
    heap.add(B.build());
  }
  heap.position.set(-1.35, 0, 0.25);
  PS.add(heap);
  const flagIce = plaque(heap, ['ICE'], 0.8, 0.48, 2.74, 1.6, 9.5, { bg: '#fbf6e6' });

  // shading wall (rises course by course), scaffold, measuring pole
  const courses = wallCourses(PS, 0, 0);
  const wallH = (t) => (t < T5 ? 0 : t < 23.2 ? lerp(0, 2.6, smooth((t - W.raises + 0.2) / 1.5)) : t < 23.9 ? lerp(2.6, 3.0, (t - 23.2) / 0.7) : lerp(3.0, 9.0, smooth((t - 23.9) / 1.0)));
  const platY = (t) => Math.max(0, Math.min(7.9, wallH(t) - 1.0));
  const scaffold = new THREE.Group(), platform = new THREE.Group(), poles = [], braces = [];
  {
    const wood = toonMap(woodTex('#9a7448', 6, 2));
    for (const x of [1.9, 4.3]) for (const z of [0.95, 2.1]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 9.6, 8).translate(0, 4.8, 0), wood);
      p.castShadow = true; p.position.set(x, 0, z); scaffold.add(p); poles.push(p);
    }
    for (let l = 0; l < 4; l++) {
      const gL = new THREE.Group();
      for (const s of [-1, 1]) { const d = boxMesh(wood, 3.1, 0.07, 0.05, 0.012); d.rotation.z = s * 0.66; d.position.set(3.1, l * 2 + 1.0, 2.13 + s * 0.03); gL.add(d); }
      const led = boxMesh(wood, 2.6, 0.08, 0.06, 0.012); led.position.set(3.1, l * 2 + 2.0, 2.12); gL.add(led);
      scaffold.add(gL); braces.push({ g: gL, top: l * 2 + 2.0 });
    }
    const pb = new Batch();
    pb.box(wood, 2.8, 0.1, 1.35, 3.1, 0.05, 1.52, { hull: 0.015 });
    pb.box(wood, 2.6, 0.06, 0.05, 3.1, 0.95, 2.14, { hull: 0.012 });
    for (let i = 0; i < 4; i++) pb.box(i % 2 ? '#cda970' : '#c29c64', 0.34, 0.14, 0.2, 2.25 + (i % 2) * 0.36, 0.17 + Math.floor(i / 2) * 0.14, 1.15, { hull: 0.012 }); // bricks to hand
    platform.add(pb.build());
    scaffold.add(platform);
    const mp = new Batch();
    for (let i = 0; i < 18; i++) mp.cyl(i % 2 ? '#f4efe2' : '#d8402f', 0.06, 0.06, 0.5, 4.95, i * 0.5 + 0.25, 0.95, { seg: 8, noEdge: true, hull: i % 6 === 0 ? 0.012 : 0 });
    scaffold.add(mp.build());
  }
  PS.add(scaffold);
  const boardW = arrowBoard(scaffold, 'W', -1, 1.52, 2.55, 2.2, 1.0), boardE = arrowBoard(scaffold, 'E', 1, 4.68, 2.55, 2.2, 1.0);
  const tag30 = plaque(scaffold, ['30 FT'], 1.35, 0.6, 4.5, 9.55, 1.0);
  // the N marker on the pond side: an arrow on a post that points north, and the letter above it
  const nPost = new THREE.Group();
  {
    const B = new Batch();
    B.cyl(toonMap(woodTex('#8a6440', 6, 1)), 0.05, 0.06, 2.5, 0, 1.25, 0, { hull: 0.012, seg: 8, noEdge: true });
    B.box('#f5be32', 0.16, 0.12, 1.1, 0, 2.2, 0.1, { hull: 0.015 });
    B.add(new THREE.ConeGeometry(0.24, 0.5, 4), toon('#f5be32'), TM(0, 2.2, -0.68, { rx: -Math.PI / 2 }));
    nPost.add(B.build());
    plaque(nPost, ['N'], 0.7, 0.7, 0, 3.0, 0, { ry: 2.0 });
  }
  nPost.position.set(0.2, 0, -6.6);
  PS.add(nPost);

  // ramp into the pit, the stacked ice of several mornings
  const pitIce = new THREE.Group();
  const stackTop = [];
  {
    const B = new Batch(), r = rng(12);
    B.box(toonMap(mudTex('#b08a5c', 9, [1, 3])), 1.3, 0.2, 4.67, 0, -1.7, 5.2, { rx: 0.755, hull: 0.02 });
    for (const [x, z, n] of [[1.6, 6.3, 7], [1.5, 7.7, 10], [0.2, 8.6, 8], [-1.6, 8.3, 5], [-1.9, 6.1, 6], [-0.5, 8.9, 4]]) {
      for (let i = 0; i < n; i++) B.box(i % 2 ? '#d5efff' : '#eefaff', 0.86, 0.11, 0.56, x + (r() - 0.5) * 0.06, -3.2 + 0.06 + i * 0.118, z + (r() - 0.5) * 0.06, { ry: (r() - 0.5) * 0.5, hull: 0.012 });
      stackTop.push([x, -3.2 + n * 0.118, z]);
    }
    pitIce.add(B.build());
  }
  PS.add(pitIce);
  const iceSlab = () => boxMesh('#e6f6ff', 0.8, 0.1, 0.5, 0.012);

  // tunnel mouth (the underground channel) and the sluice
  const sluice = boxMesh(toonMap(woodTex('#7a5636', 4, 3)), 0.08, 0.72, 0.86, 0.015);
  {
    const B = new Batch(), stone = toonMap(stoneTex('#a59c8a', 3, [2, 2])), wood = toonMap(woodTex('#7a5636', 4, 1));
    B.sph('#d6b982', 2.4, -13.3, 0, -3.5, { sy: 0.62, sx: 1, sz: 1.15, ws: 14, hs: 9 });
    B.box(stone, 1.1, 1.8, 1.8, -11.4, 0.9, -3.5, { hull: 0.03 });
    B.box(stone, 0.5, 0.3, 2.1, -11.2, 1.92, -3.5, { hull: 0.025 });
    B.add(new THREE.PlaneGeometry(0.8, 0.72), flat('#17151f'), TM(-10.84, 0.36, -3.5, { ry: Math.PI / 2 }));
    B.add(new THREE.CircleGeometry(0.4, 14, 0, Math.PI), flat('#17151f'), TM(-10.84, 0.72, -3.5, { ry: Math.PI / 2 }));
    B.add(new THREE.TorusGeometry(0.46, 0.09, 6, 14, Math.PI), toon('#cfc6b2'), TM(-10.82, 0.72, -3.5, { ry: Math.PI / 2 }));
    for (const z of [-4.07, -2.93]) B.box(wood, 0.13, 1.7, 0.13, -9.6, 0.85, z, { hull: 0.015 });
    B.box(wood, 0.13, 0.13, 1.5, -9.6, 1.7, -3.5, { hull: 0.015 });
    for (const [x, z, s] of [[-10.4, -4.5, 0.3], [-10.0, -2.6, 0.24], [-11.6, -2.2, 0.34], [-12.2, -5.0, 0.3]]) B.sph('#a8a090', s, x, 0.05, z, { sy: 0.7, sx: 1.2, sz: 1, hull: 0.015 });
    PS.add(B.build());
  }
  PS.add(sluice);
  const breath = makePuffs(PS, 4, '#eef4ff', 0.09, 0.55);

  // night stars, afternoon sun
  const stars = new THREE.Group();
  {
    const B = new Batch(), sm = new THREE.MeshBasicMaterial({ color: '#f4f8ff', fog: false }), r = rng(77);
    for (let i = 0; i < 170; i++) {
      const a = r() * TAU, e = 0.06 + r() * 1.35, s = 0.5 + r() * r() * 1.5;
      B.add(new THREE.SphereGeometry(s, 5, 4), sm, TM(Math.cos(a) * Math.cos(e) * 320, Math.sin(e) * 320 - 4, Math.sin(a) * Math.cos(e) * 320));
    }
    stars.add(B.build({ cast: false, receive: false }));
  }
  PS.add(stars);
  const sunDisc = new THREE.Group();
  {
    const core = new THREE.Mesh(new THREE.CircleGeometry(15, 28), new THREE.MeshBasicMaterial({ color: '#fff3b8', fog: false, side: THREE.DoubleSide }));
    const halo = new THREE.Mesh(new THREE.CircleGeometry(27, 28), new THREE.MeshBasicMaterial({ color: '#fff8dc', fog: false, side: THREE.DoubleSide, transparent: true, opacity: 0.45, depthWrite: false }));
    halo.position.z = 1;
    sunDisc.add(halo, core);
    sunDisc.position.set(-90, 122, 260);
    sunDisc.lookAt(8, 6, -8);
  }
  PS.add(sunDisc);

  // the stepped dome over the pit and its south door (midsummer)
  const domeG = new THREE.Group();
  const DOOR_Z = PZ + 5.5;
  {
    const B = new Batch();
    addDome(B, 0, PZ);
    addPorch(B, 0, DOOR_Z);
    domeG.add(B.build());
  }
  PS.add(domeG);
  const doorPivot = new THREE.Group();
  {
    const leaf = boxMesh(toonMap(woodTex('#7a5636', 8, 4)), 1.1, 1.94, 0.07, 0.015);
    leaf.position.set(0.55, 0.98, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 12), toon('#3a3640'));
    ring.position.set(0.92, 1.0, 0.05);
    doorPivot.add(leaf, ring);
    doorPivot.position.set(-0.56, 0, DOOR_Z + 0.04);
  }
  domeG.add(doorPivot);
  const mist = makePuffs(domeG, 10, '#f2fbff', 0.3, 0.5);

  // animals and props that move
  const donk = donkey();
  PS.add(donk);
  const dust = makePuffs(PS, 5, '#e2c68c', 0.12);
  const sandRun = makePuffs(PS, 9, '#e2c68c', 0.035);
  const looseSlabs = [iceSlab(), iceSlab()];
  looseSlabs.forEach((s) => PS.add(s));
  const cracks = new THREE.Group();
  {
    const B = new Batch(), r = rng(3);
    for (let i = 0; i < 9; i++) B.box(flat('#6fa8d0'), 0.5 + r() * 0.7, 0.012, 0.035, 1.6 + r() * 2.6, -0.043, -5.55 + r() * 0.9, { ry: (r() - 0.5) * 2.4, noEdge: true });
    cracks.add(B.build({ cast: false }));
  }
  PS.add(cracks);
  // slabs from earlier mornings, stacked beside the ponds waiting to go down
  const pondStack = new THREE.Group();
  {
    const B = new Batch(), r = rng(19);
    for (const [x, z, n] of [[2.0, -6.5, 6], [2.95, -6.75, 4]]) for (let i = 0; i < n; i++) B.box(i % 2 ? '#d5efff' : '#eefaff', 0.86, 0.11, 0.56, x + (r() - 0.5) * 0.06, 0.06 + i * 0.118, z + (r() - 0.5) * 0.06, { ry: (r() - 0.5) * 0.5, hull: 0.012 });
    pondStack.add(B.build());
  }
  PS.add(pondStack);

  anims.push((t) => {
    // the pit deepens between shot 1 and the later shots
    pitFloor.position.set(0, t < T5 ? -0.65 : -3.2, PZ);
    heap.visible = t < T9;
    show(flagIce, t, W.ice, 0.3); if (t >= T5) flagIce.visible = false;
    // wall
    const H = t >= T6 ? 9 : wallH(t);
    for (const { m, i, fixed } of courses) {
      const s = clamp01((H - i * 0.5) / 0.5);
      m.visible = s > 0.02;
      if (fixed) { m.visible = s > 0.9; continue; }
      m.scale.y = Math.max(0.02, s);
      m.position.y = i * 0.5 + 0.25 * s;
    }
    // scaffold
    scaffold.visible = t >= T5 && t < T9;
    const py = t >= T6 ? 7.9 : platY(t);
    platform.position.y = py;
    for (const p of poles) p.scale.y = Math.min(1, (py + 1.6) / 9.6);
    for (const b of braces) b.g.visible = py + 1.2 > b.top;
    show(boardE, t, W.east, 0.22); show(boardW, t, W.west, 0.22);
    show(tag30, t, W.thirty, 0.28);
    nPost.visible = t >= T6 && t < T9;
    if (nPost.visible) nPost.scale.setScalar(pop((t - W.north) / 0.3));
    // ponds: dug in shot 6, flooded at night, ice at dawn
    const dug = (k, at) => (t >= T7 ? 0 : 1 - smooth((t - at) / 0.5));
    const lidS = { stubW: dug('stubW', W.digs - 0.1), stubE: dug('stubE', W.digs - 0.1), header: dug('header', W.digs), p1: dug('p1', W.digs + 0.25), p2: dug('p2', W.digs + 0.6), p3: dug('p3', W.digs + 0.95) };
    for (const k of Object.keys(RECT)) {
      const s = lidS[k], x1 = RECT[k][1];
      lids[k].visible = s > 0.01;
      lids[k].scale.x = Math.max(0.001, s); lids[k].position.x = x1 * (1 - s);
    }
    const night = t >= T7 && t < T8, dawn = t >= T8 && t < T9;
    const lift = smooth((t - W.floods + 0.1) / 0.45);
    sluice.position.set(-9.6, lerp(0.06, 0.98, night ? lift : 1), -3.5);
    const fill = (at, d) => (night ? smooth((t - at) / d) : 0);
    const wS = { stubW: night ? 1 : 0, stubE: fill(W.floods + 0.1, 0.25), header: fill(W.floods + 0.3, 0.5), p1: fill(W.pondsFill - 0.1, 1.5), p2: fill(W.pondsFill - 0.25, 1.4), p3: fill(W.pondsFill - 0.1, 1.6) };
    for (const k of Object.keys(RECT)) {
      const s = wS[k], [x0, , z0, z1] = RECT[k];
      waters[k].visible = s > 0.01;
      if (k === 'header') { const zc = (z0 + z1) / 2; waters[k].scale.z = Math.max(0.001, s); waters[k].position.z = zc * (1 - s); } else { waters[k].scale.x = Math.max(0.001, s); waters[k].position.x = x0 * (1 - s); }
      ices[k].visible = dawn;
    }
    stars.visible = night;
    sunDisc.visible = t >= T5 && t < T7;
    breath.forEach((b, i) => {
      const u = ((t * 0.8 + i * 0.25) % 1);
      b.visible = night && i < 3;
      b.position.set(-9.05 + 0.3 * u + 0.08 * i, 1.28 + 0.3 * u, -4.75 - 0.25 * u);
      b.scale.setScalar(0.35 + 0.8 * u);
      b.material.opacity = 0.55;
    });
    // dawn: slabs levered up, stacks in the pit
    pitIce.visible = t >= T8 && t < T9;
    cracks.visible = dawn && t > W.dawn;
    pondStack.visible = dawn;
    const up = smooth((t - W.isIce + 0.25) / 0.4);
    looseSlabs.forEach((s, i) => {
      s.visible = dawn;
      s.position.set(3.05 - i * 1.4, -0.02 + 0.22 * up * (i ? 0.7 : 1), -5.15 - i * 0.1);
      s.rotation.set(0, 0.2 - i * 0.5, (i ? -0.32 : 0.42) * up);
    });
    // midsummer: the dome and the door
    domeG.visible = t >= T9;
    const open = smooth((t - W.opens) / 0.6);
    doorPivot.rotation.y = -1.9 * open - 0.03 * Math.sin((t - W.opens) * 9) * Math.exp(-Math.max(0, t - W.opens - 0.6) * 4) * (open >= 1 ? 1 : 0);
    mist.forEach((m, i) => {
      const dt = t - W.opens - 0.25 - i * 0.16, u = clamp01(dt / 2.6), on = dt > 0;
      m.visible = on;
      if (!on) return;
      const a = (i / 10) * 2.4 - 1.2;
      m.position.set(Math.sin(a) * (0.2 + 1.5 * u), 0.2 + 0.12 * Math.sin(i * 2.1) + 0.25 * u, DOOR_Z + 0.1 + (0.3 + 1.7 * u) * Math.cos(a * 0.6));
      m.scale.setScalar(0.7 + 2.0 * u);
    });
    // donkey: beside the merchant
    donk.visible = t >= T1 && t < T7;
    if (t < T5) { donk.position.set(-4.0, 0, 9.7); donk.rotation.y = -0.25; } else { donk.position.set(8.5, 0, -6.0); donk.rotation.y = Math.PI + 0.5; }
    donk.position.y = 0.012 * Math.sin(t * 2.2);
    // sand thrown out of the pit as he digs
    const digging = (t < W.said - 0.2) || (t > T3 && t < T5);
    dust.forEach((d, i) => {
      const u = ((t * 1.19 + i * 0.2) % 1);
      d.visible = digging && PS.visible;
      d.position.set(lerp(0.35, 1.0, u) + 0.12 * Math.sin(i * 3), lerp(0.1, 0.7, u) + 0.9 * Math.sin(Math.PI * u), lerp(9.0, 9.75, u));
      d.scale.setScalar(0.35 + 0.5 * Math.sin(Math.PI * u));
    });
  });

  // ---- pit site people ----
  const shovel = new THREE.Group();
  {
    const B = new Batch();
    B.box(toonMap(woodTex('#9a7448', 6, 1)), 0.04, 1.0, 0.03, 0, -0.05, 0, { hull: 0.01, noEdge: true });
    B.box('#8a9096', 0.2, 0.26, 0.025, 0, -0.66, 0, { hull: 0.012 });
    shovel.add(B.build({ cast: false }));
    shovel.position.z = 0.02;
  }
  const bld = actor(PS, bldSet, (t, c) => {
    c.g.visible = t < T9;
    shovel.visible = t < T5 || (t >= T6 && t < T7);
    if (t < T5) { // in the pit: digging, then pointing down into it; still digging in shot 4
      c.g.position.set(-0.15, -0.65, 9.2);
      const point = t < T3 ? smooth((t - W.said + 0.3) / 0.35) : 0, dig = Math.sin(t * 7.5);
      c.pose({ hip: 0.02 * dig * (1 - point), lean: lerp(-0.12 - 0.07 * dig, 0.04, point), head: lerp(0.06, -0.1, point),
        armR: { x: 0.36, y: lerp(0.8 + 0.13 * dig, 0.84, point), bend: 1 },
        armL: point > 0.5 ? { x: -0.36, y: 0.46, bend: -1 } : { x: 0.14, y: 0.98 + 0.1 * dig, bend: -1 },
        mouth: point > 0.5 ? 'grin' : 'smile', blink: blinkAt(t) });
      return 0;
    }
    if (t < T6) { // on the scaffold, laying mud brick as the platform climbs
      c.g.position.set(3.1, platY(t) + 0.1, 1.5);
      const lay = Math.sin(t * 10), done = smooth((t - W.thirty + 0.1) / 0.3);
      c.pose({ hip: 0.012 * lay, lean: 0.03 * lay * (1 - done), head: 0.05,
        armR: done > 0.5 ? { x: 0.42, y: 1.6 + 0.03 * Math.sin(t * 8), bend: 1 } : { x: 0.3, y: 0.98 + 0.13 * lay, bend: 1 },
        armL: done > 0.5 ? { hang: -0.3, bendHang: -0.9 } : { x: -0.3, y: 0.98 - 0.13 * lay, bend: -1 },
        mouth: done > 0.5 ? 'grin' : 'smile', blink: blinkAt(t) });
      return 0;
    }
    if (t < T7) { // digging the ponds on the north side
      c.g.position.set(3.4, 0, -6.5);
      const dig = Math.sin(t * 8);
      c.pose({ hip: 0.02 * dig, lean: -0.14 - 0.07 * dig, head: 0.06, armR: { x: 0.36, y: 0.8 + 0.13 * dig, bend: 1 }, armL: { x: 0.14, y: 0.98 + 0.1 * dig, bend: -1 }, mouth: 'smile', blink: blinkAt(t) });
      return Math.PI;
    }
    if (t < T8) { // night: hauling the sluice up
      c.g.position.set(-9.45, 0, -4.5);
      const lift = smooth((t - W.floods + 0.1) / 0.45), sh = 0.012 * Math.sin(t * 17);
      c.pose({ hip: sh + 0.03 * lift, lean: lerp(-0.12, 0.06, lift), head: -0.05,
        armR: { x: -0.36, y: lerp(0.8, 1.5, lift), bend: -1 }, armL: { x: -0.4, y: lerp(0.68, 1.36, lift), bend: -1 },
        mouth: lift > 0.5 ? 'grin' : 'smile', blink: blinkAt(t) });
      return Math.PI;
    }
    // dawn: stacking slabs in the pit
    c.g.position.set(-1.1, -3.2, 7.3);
    const put = Math.sin(t * 5);
    c.pose({ hip: 0.015 * put, lean: -0.08, head: 0.05, armR: { x: -0.34, y: 0.86 + 0.1 * put, bend: 1 }, armL: { x: -0.42, y: 0.74 + 0.1 * put, bend: -1 }, mouth: 'smile', blink: blinkAt(t) });
    return Math.PI;
  });
  turban(bld);
  bld.arms[1].hand.add(shovel);
  const bldSlab = iceSlab();
  bldSlab.scale.setScalar(0.9);
  PS.add(bldSlab);
  anims.push((t) => { bldSlab.visible = t >= T8 && t < T9; bldSlab.position.set(-1.6, -3.2 + 5 * 0.118 + 0.07 + 0.2 * Math.max(0, Math.sin(t * 5)), 8.3); bldSlab.rotation.y = 0.2; });

  const bld2 = actor(PS, bldSmug, (t, c) => {
    c.g.visible = t >= T9;
    c.g.position.set(-1.38, 0, DOOR_Z + 0.8);
    const open = smooth((t - W.opens) / 0.6);
    c.pose({ hip: 0.008 * Math.sin(t * 2.4), lean: lerp(0.03, -0.05, open), head: lerp(0.04, 0.1, open),
      armR: { x: lerp(0.45, 0.3, open), y: lerp(1.0, 1.08, open), bend: 1 }, armL: { hang: -0.35, bendHang: -1.0 },
      mouth: open > 0.5 ? 'grin' : 'smile', blink: blinkAt(t, 3.3) });
    return 0;
  });
  turban(bld2);

  const mer = actor(PS, merSet, (t, c) => {
    c.g.visible = (t >= T1 && t < T5) || (t >= T6 && t < T7);
    if (t < T5) {
      c.g.position.set(-2.3, 0, 10.0);
      const L = smooth((t - W.laughs + 0.35) / 0.3), ha = Math.abs(Math.sin(t * 12)) * L;
      const bend = smooth((t - W.iceNot - 0.05) / 0.35) * (1 - smooth((t - W.grow - 0.12) / 0.3)), raise = smooth((t - W.grow - 0.15) / 0.3);
      c.pose({ hip: 0.035 * ha * (1 - bend), lean: 0.07 * L * (1 - bend) - 0.5 * bend, head: -0.1 * L + 0.1 * bend,
        armR: bend > 0.3 ? { x: 0.5, y: 0.42, bend: 1 } : raise > 0 ? { x: 0.52, y: lerp(0.5, 1.28, raise), bend: 1 } : { x: 0.5, y: 1.05 + 0.04 * ha, bend: 1 },
        armL: { x: -0.14, y: 0.86, bend: -1 },
        mouth: raise > 0 || t > W.iceNot ? (Math.sin(t * 13) > 0 ? 'open' : 'grin') : L > 0.3 ? (ha > 0.5 ? 'open' : 'grin') : 'smile', blink: false });
      return 0;
    }
    c.g.position.set(6.2, 0, -7.4);
    const L2 = smooth((t - W.laughs2 + 0.3) / 0.3), ha = Math.abs(Math.sin(t * 13));
    c.pose({ hip: (0.02 + 0.04 * L2) * ha, lean: 0.12 + 0.3 * L2 + 0.05 * ha * L2, head: 0.1 + 0.22 * L2,
      armR: { x: 0.12, y: 0.82, bend: 1 }, armL: L2 > 0.5 ? { x: -0.12, y: 0.8, bend: -1 } : { x: -0.5, y: 1.1 + 0.05 * ha, bend: -1 },
      mouth: ha > 0.5 ? 'open' : 'grin', blink: false });
    return Math.PI;
  }, { wide: 1.16 });
  turban(mer, '#f0b63a', '#2f7d9a');
  late.push((t) => { // "ice does not grow in sand": sand runs out of his raised hand
    const on = t > W.grow + 0.3 && t < T5 && PS.visible;
    if (on) mer.arms[1].hand.getWorldPosition(_v);
    sandRun.forEach((s, i) => {
      const u = ((t * 1.7 + i / 9) % 1);
      s.visible = on;
      if (on) { s.position.set(_v.x + 0.02 * Math.sin(i * 5), _v.y - 0.05 - 1.2 * u * u, _v.z + 0.03); s.scale.setScalar(1.2 - 0.5 * u); }
    });
  });
  const _v = V3(0, 0, 0);

  const mer2 = actor(PS, merWide, (t, c) => {
    c.g.visible = t >= T9;
    c.g.position.set(1.08, 0, DOOR_Z + 0.9);
    const shock = smooth((t - W.door + 0.15) / 0.25), pay = smooth((t - W.holdsIce + 0.35) / 0.35);
    c.pose({ hip: 0.008 * Math.sin(t * 2.1) + 0.03 * shock * Math.exp(-Math.max(0, t - W.door) * 3), lean: -0.07 * shock * (1 - pay), head: 0.06 * shock,
      armR: shock > 0.5 && pay < 0.5 ? { x: 0.4, y: 1.45, bend: 1 } : { hang: 0.25, bendHang: 0.6 },
      armL: pay > 0 ? { x: lerp(-0.2, -0.54, pay), y: lerp(0.8, 1.06, pay), bend: -1 } : shock > 0.5 ? { x: -0.4, y: 1.45, bend: -1 } : { hang: -0.25, bendHang: -0.6 },
      mouth: shock > 0.5 ? 'o' : 'smile', blink: false });
    coin.visible = pay > 0.2;
    return 0;
  }, { wide: 1.16 });
  turban(mer2, '#f0b63a', '#2f7d9a');
  const coin = new THREE.Group();
  {
    const a = new THREE.Mesh(new THREE.CircleGeometry(0.085, 16), flat(INK)), b = new THREE.Mesh(new THREE.CircleGeometry(0.068, 16), flat('#f5be32'));
    b.position.z = 0.004; coin.add(a, b); coin.position.set(0, -0.09, 0.03);
  }
  mer2.arms[-1].hand.add(coin);

  // dawn workers: two lever the ice up with poles, one carries a slab through the wall door and down the ramp
  const pole = () => { const p = boxMesh(toonMap(woodTex('#9a7448', 6, 1)), 0.04, 1.9, 0.03, 0.01); p.position.set(0, -0.5, 0.02); return p; };
  const wkPos = [[2.35, -0.05, -5.0], [3.6, -0.05, -4.6]];
  wkPos.forEach(([x, y, z], i) => {
    const c = actor(PS, wkSets[i], (t) => {
      c.g.visible = t >= T8 && t < T9;
      c.g.position.set(x, y, z);
      const heave = Math.sin(t * 6 + i * 2), up = smooth((t - W.isIce + 0.25) / 0.4);
      c.pose({ hip: 0.015 * heave, lean: (i ? -1 : 1) * (0.1 + 0.05 * heave), head: 0.05,
        armR: { x: (i ? -0.2 : 0.34), y: 0.92 + 0.08 * heave + 0.1 * up, bend: 1 }, armL: { x: (i ? -0.36 : 0.16), y: 1.08 + 0.08 * heave + 0.1 * up, bend: -1 },
        mouth: up > 0.5 ? 'grin' : 'smile', blink: blinkAt(t + i) });
      return Math.PI;
    });
    turban(c, i ? '#e9e2d0' : '#d8402f', '#f4efe2');
    c.arms[i ? -1 : 1].hand.add(pole());
  });
  const carrierZ = [[36.5, -4.6], [38.6, -3.0], [39.4, -1.4], [40.0, 1.6], [40.5, 4.0], [41.1, 5.5]];
  const wk3 = actor(PS, wkSets[2], (t, c) => {
    c.g.visible = t >= T8 && t < T9;
    const z = keyed(carrierZ, t);
    c.g.position.set(0, z > 3.5 ? -(z - 3.5) * (3.2 / 3.4) + 0.1 : 0, z);
    const p = walkPose(z * 1.5, 0);
    c.pose({ ...p, armR: { x: 0.26, y: 1.3, bend: 1 }, armL: { x: -0.26, y: 1.3, bend: -1 }, mouth: 'smile', blink: false });
    return Math.PI;
  });
  turban(wk3, '#e9e2d0', '#2f7d9a');
  { const s = iceSlab(); s.position.set(0, 1.4, 0.04); s.rotation.x = 0.1; wk3.body.add(s); }

  // =============================================================================
  // THE EDGE OF ISFAHAN (x = 200)
  // =============================================================================
  const TW = place('town');
  const mercury = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1, 10), flat('#e0352b'));
  {
    sandGround(TW, TX, 0, '#e4c690', 4);
    const B = new Batch();
    horizon(B, TX, 0, 9);
    const mud = toonMap(mudTex('#d6ad78', 41, [5, 1])), mud2 = toonMap(mudTex('#c69a66', 42, [5, 1])), wood = toonMap(woodTex('#7a5636', 6, 2)), stone = toonMap(stoneTex('#b9ad98', 5, [2, 1]));
    B.box(mud, 22, 4.5, 0.6, TX + 2, 2.25, -0.3, { hull: 0.03 });
    B.box(mud2, 22.2, 0.24, 0.84, TX + 2, 4.62, -0.3, { hull: 0.03 });
    B.box(mud2, 22.1, 0.3, 0.7, TX + 2, 0.15, -0.28, { hull: 0.02 });
    for (let x = -8.2; x <= 12.4; x += 1.25) if (Math.abs(x - 0.2) > 1.7) B.cyl(wood, 0.07, 0.07, 0.5, TX + x, 4.12, 0.18, { rx: Math.PI / 2, seg: 8, hull: 0.012, noEdge: true });
    // arched door, lattice window
    B.box(wood, 1.15, 1.7, 0.08, TX - 3.7, 0.85, 0.04, { hull: 0.015 });
    B.add(new THREE.CircleGeometry(0.575, 16, 0, Math.PI), wood, TM(TX - 3.7, 1.7, 0.085));
    B.add(new THREE.TorusGeometry(0.64, 0.09, 6, 16, Math.PI), toon('#1fa3b5'), TM(TX - 3.7, 1.7, 0.06));
    B.box(flat('#3b3040'), 0.9, 1.1, 0.04, TX + 3.3, 2.75, 0.02, { noEdge: true });
    for (let i = 0; i < 4; i++) { B.box(wood, 0.05, 1.1, 0.05, TX + 2.97 + i * 0.22, 2.75, 0.05, { noEdge: true }); B.box(wood, 0.9, 0.05, 0.05, TX + 3.3, 2.33 + i * 0.28, 0.05, { noEdge: true }); }
    B.box(mud2, 1.1, 0.14, 0.2, TX + 3.3, 2.13, 0.08, { hull: 0.015 });
    // the blue-tiled dome and minarets on the skyline
    const tile = toonMap(tex(256, 256, (c, w, h) => {
      c.fillStyle = '#1fa8bd'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
        const cx = x * 64 + 32, cy = y * 64 + 32;
        c.fillStyle = '#0f6f96'; c.beginPath(); c.moveTo(cx, cy - 26); c.lineTo(cx + 22, cy); c.lineTo(cx, cy + 26); c.lineTo(cx - 22, cy); c.closePath(); c.fill();
        c.fillStyle = '#f5d76e'; c.beginPath(); c.arc(cx, cy, 6, 0, TAU); c.fill();
        c.fillStyle = '#eafcff'; c.beginPath(); c.arc(x * 64, y * 64, 5, 0, TAU); c.fill();
      }
    }, [10, 4]));
    const plaster = toonMap(mudTex('#ead9b4', 43, [4, 2]));
    const dx = TX + 2.2, dz = -11.5;
    B.cyl(plaster, 4.5, 4.7, 9.5, dx, 4.75, dz, { seg: 24, hull: 0.04 });
    B.cyl(tile, 4.6, 4.6, 1.3, dx, 8.9, dz, { seg: 24, hull: 0.04 });
    B.sph(tile, 4.7, dx, 9.4, dz, { sy: 1.18, sx: 1, sz: 1, ws: 22, hs: 14, hull: 0.04 });
    B.cyl('#f5be32', 0.06, 0.1, 1.5, dx, 15.5, dz, { seg: 8, hull: 0.015, noEdge: true });
    B.sph('#f5be32', 0.26, dx, 15.3, dz, { hull: 0.015 });
    for (const mx of [-5.6, 10.2]) {
      B.cyl(plaster, 0.62, 0.78, 14.5, TX + mx, 7.25, dz + 2, { seg: 14, hull: 0.03 });
      B.cyl(tile, 0.72, 0.72, 1.0, TX + mx, 11.6, dz + 2, { seg: 14, hull: 0.03 });
      B.cyl(plaster, 0.95, 0.72, 0.4, TX + mx, 14.2, dz + 2, { seg: 14, hull: 0.03 });
      B.sph(tile, 0.62, TX + mx, 14.9, dz + 2, { sy: 1.3, sx: 1, sz: 1, ws: 12, hs: 8, hull: 0.025 });
    }
    // flat-roofed houses and a wind tower behind the wall
    for (const [hx, hw, hh, hz] of [[-9.5, 6, 6.2, -6], [9.5, 5, 5.6, -5], [14.5, 5, 7.0, -8], [-15, 6, 5.4, -4]]) {
      B.box(mud2, hw, hh, 5, TX + hx, hh / 2, hz, { hull: 0.03 });
      B.box(mud, hw + 0.3, 0.3, 5.3, TX + hx, hh + 0.1, hz, { hull: 0.03 });
    }
    B.box(mud, 1.5, 10, 1.5, TX - 9.8, 5, -6.5, { hull: 0.03 });
    for (let i = 0; i < 3; i++) B.box(flat('#3b3040'), 0.22, 1.6, 0.04, TX - 10.2 + i * 0.4, 8.6, -5.73, { noEdge: true });
    // thermometer on the wall
    B.box(wood, 0.92, 2.4, 0.07, TX, 2.35, 0.04, { hull: 0.02 });
    B.plane(toonMap(tex(256, 700, (c, w, h) => {
      c.fillStyle = '#f6eed8'; c.fillRect(0, 0, w, h);
      c.fillStyle = INK;
      for (let i = 0; i < 13; i++) c.fillRect(132, 80 + i * 42, i % 2 ? 40 : 72, 7);
      c.fillStyle = '#ffffff'; c.strokeStyle = INK; c.lineWidth = 8;
      c.beginPath(); c.roundRect(62, 44, 46, 560, 22); c.fill(); c.stroke();
    })), 0.8, 2.2, TX, 2.37, 0.08);
    B.sph(flat('#e0352b'), 0.14, TX - 0.207, 1.52, 0.16, { hull: 0.018 });
    B.box(flat(INK), 0.5, 0.035, 0.02, TX + 0.2, 2.98, 0.11, { noEdge: true });
    // stone bench, Chardin's seat, crate and satchel, banner poles
    B.box(stone, 2.3, 0.4, 0.7, TX - 1.35, 0.2, 0.62, { hull: 0.02 });
    B.box(stone, 1.3, 0.45, 0.6, TX + 5.2, 0.225, 0.85, { hull: 0.02 });
    crate(B, TX + 6.45, 0, 0.95, 0.8, 0.1);
    B.box('#8a5a34', 0.56, 0.36, 0.2, TX + 6.45, 0.99, 0.95, { hull: 0.015 });
    B.box('#6f4424', 0.6, 0.17, 0.23, TX + 6.45, 1.1, 0.96, { hull: 0.012 });
    B.box('#f5be32', 0.07, 0.07, 0.03, TX + 6.45, 1.02, 1.09, { noEdge: true });
    for (const px of [4.55, 6.95]) B.cyl(wood, 0.05, 0.06, 3.2, TX + px, 1.6, 0.42, { hull: 0.012, seg: 8, noEdge: true });
    B.box(wood, 2.5, 0.05, 0.05, TX + 5.75, 3.08, 0.42, { noEdge: true });
    canopyTree(TW, B, TX - 5.6, 0, 1.8, { h: 5.2, seed: 5, leanX: 0.7, canopyScale: 3.2 });
    canopyTree(TW, B, TX + 9.0, 0, 1.6, { h: 4.8, seed: 8, leanX: -0.6, canopyScale: 3.0 });
    TW.add(B.build());
    foregroundCanopy(TW, TX - 1.3, 5.9, 1.2, { scale: 2.5, seed: 12 });
    mercury.position.set(TX - 0.207, 2, 0.15);
    TW.add(mercury);
  }
  const signIsf = plaque(TW, ['ISFAHAN'], 2.6, 0.62, TX + 0.2, 3.92, 0.12, { bg: '#1fa3b5', fg: '#fbf6e6' });
  const tag100 = plaque(TW, ['100°F'], 1.05, 0.46, TX + 1.02, 2.98, 0.16, { bg: '#e8392c', fg: '#fff6e6' });
  const tagCh = plaque(TW, ['J. CHARDIN'], 1.05, 0.34, TX + 6.5, 1.5, 1.02, { bg: '#fbf6e6', rz: -0.06 });
  const banner = plaque(TW, ['1600s'], 1.9, 0.62, TX + 5.75, 2.72, 0.46, { bg: '#b5452f', fg: '#fff6e6' });
  const sweat = makePuffs(TW, 4, '#7fd0f2', 0.035);
  anims.push((t) => {
    const top = lerp(2.05, 3.14, smooth((t - 4.4) / 3.2)), y0 = 1.55;
    mercury.scale.y = top - y0; mercury.position.y = (top + y0) / 2;
    show(tag100, t, W.hundred, 0.28);
    show(tagCh, t, W.chardin, 0.28);
    show(banner, t, W.y1600, 0.3);
    signIsf.scale.setScalar(1 + 0.04 * Math.sin(Math.PI * clamp01((t - W.isfahan) / 0.4)));
    sweat.forEach((s, i) => {
      const u = ((t * 0.9 + i * 0.37) % 1), who = i % 2;
      s.visible = true;
      s.position.set(who ? TX + 1.92 - 0.3 * (i > 1) : TX - 0.8 - 0.3 * (i > 1), (who ? 1.4 : 1.25) - 0.45 * u * u, 0.9);
    });
  });
  const sl1 = actor(TW, slSets[0], (t, c) => {
    c.g.position.set(TX - 1.15, 0.4, 0.66);
    c.pose({ ...sitPose({ t, dir: 1, lean: 0.2, head: 0.16, mouth: 'o' }), blink: (t % 3.1) < 1.2 });
    return 0;
  });
  turban(sl1, '#e9e2d0', '#3f8f6a');
  const sl2 = actor(TW, slSets[1], (t, c) => {
    c.g.position.set(TX + 1.7, 0, 0.8);
    const fan = Math.sin(t * 11);
    c.pose({ hip: -0.04 + 0.006 * Math.sin(t * 2), lean: 0.1, head: -0.18, armR: { x: 0.26 + 0.05 * fan, y: 1.3 + 0.03 * fan, bend: 1 }, armL: { hang: -0.08 }, mouth: 'o', blink: (t % 2.7) < 0.9 });
    return 0;
  });
  turban(sl2, '#d8402f', '#f4efe2');
  const chardin = actor(TW, chSet, (t, c) => {
    c.g.position.set(TX + 5.15, 0, 1.12);
    const watch = smooth((t - W.watched + 0.25) / 0.3) * (1 - smooth((t - W.isfahan - 0.5) / 0.4)), sk = (1 - watch);
    c.pose({ hip: -0.17 + 0.006 * Math.sin(t * 2.2), lean: -0.04, head: lerp(0.1, -0.12, watch),
      legs: { L: { x: 0.3, y: 0.02 }, R: { x: 0.42, y: 0.02 } },
      armL: { x: 0.1, y: 0.7, bend: -1 }, armR: { x: 0.28 + 0.035 * Math.sin(t * 13) * sk, y: 0.78 + 0.02 * Math.cos(t * 9) * sk + 0.2 * watch, bend: 1 },
      mouth: watch > 0.5 ? 'o' : 'smile', blink: blinkAt(t, 3.4) });
    return 0;
  });
  headCard(chardin, 'hat', '#4a3a30', '#b5452f');
  {
    const nb = new Batch();
    nb.box('#7a4c2a', 0.3, 0.36, 0.02, 0, 0, 0, { hull: 0.01 });
    nb.plane(label(['~~~', '~~', '~~~'], { w: 256, h: 320, bg: '#fbf6e6', border: false, pad: 0.2 }), 0.25, 0.31, 0, 0, 0.012);
    const m = nb.build({ cast: false });
    m.position.set(0.2, 0.74, 0.045); m.rotation.z = -0.3;
    chardin.body.add(m);
  }

  // =============================================================================
  // THE CUTAWAY DIAGRAM (x = 400): section looking along the wall; the sun (south) is on the left
  // =============================================================================
  const DG = place('diagram');
  const skyMat = new THREE.MeshBasicMaterial({ color: '#14213f', fog: false });
  const dWaterMat = new THREE.MeshBasicMaterial({ color: '#2f9fe0' });
  const dStars = new THREE.Group(), dSun = new THREE.Group(), beams = [], arrows = [];
  const DCX = -7, R_OUT = 3.4, TH0 = 1.5, TH1 = 0.38, DH = 7, DN = 10; // the cut dome
  const dOut = (k) => 0.5 + (R_OUT - 0.5) * Math.pow(1 - k / DN, 0.85);
  const dIn = (k) => Math.max(0, dOut(k) - lerp(TH0, TH1, k / (DN - 1)));
  let shadowTri = null;
  {
    const B = new Batch();
    const earth = toonMap(mudTex('#b08556', 51, [2, 1])), sand = toon('#e6cc92');
    B.box(toon('#1b3350'), 70, 0.2, 40, DX, -3.4, 4, { noEdge: true });
    const slab = (x0, x1, y0, y1) => {
      B.box(earth, x1 - x0, y1 - y0 - (y1 === 0 ? 0.14 : 0), 3, DX + (x0 + x1) / 2, (y0 + y1 - (y1 === 0 ? 0.14 : 0)) / 2, -1.5, { hull: 0.02 });
      if (y1 === 0) B.box(sand, x1 - x0, 0.14, 3, DX + (x0 + x1) / 2, -0.07, -1.5, { hull: 0.02 });
    };
    slab(-14, DCX - 1.9, -3.2, 0); slab(DCX - 1.9, DCX + 1.9, -3.2, -2.4); slab(DCX + 1.9, 1.3, -3.2, 0); slab(1.3, 3.3, -3.2, -0.5); slab(3.3, 10, -3.2, 0);
    // the shading wall in section
    B.box(toonMap(mudTex('#cda970', 52, [1, 3])), 0.9, 4, 3, DX + 0.45, 2, -1.5, { hull: 0.03 });
    // cut-open stepped dome: inner shell (back half), the cut faces of the wall, the pit trench, ice
    const inner = toonMap(mudTex('#8f6e4c', 53, [3, 1]), { side: THREE.DoubleSide }), cut = toonMap(mudTex('#dcb47c', 54, [1, 1])), h = DH / DN;
    for (let k = 0; k < DN; k++) {
      const ri = Math.max(0.08, dIn(k));
      B.add(new THREE.CylinderGeometry(Math.max(0.05, dIn(k + 1 > DN - 1 ? DN - 1 : k + 1)), ri, h, 20, 1, true, Math.PI / 2, Math.PI), inner, TM(DX + DCX, (k + 0.5) * h, 0));
      for (const s of [-1, 1]) {
        const x0 = dIn(k), x1 = dOut(k);
        B.box(cut, x1 - x0, h, 0.16, DX + DCX + s * (x0 + x1) / 2, (k + 0.5) * h, -0.08, { hull: 0.02 });
      }
    }
    B.box(cut, 1.0, 0.3, 0.16, DX + DCX, DH + 0.15, -0.08, { hull: 0.02 });
    B.add(new THREE.CylinderGeometry(1.9, 1.9, 2.4, 20, 1, true, Math.PI / 2, Math.PI), toonMap(mudTex('#8a6642', 55, [3, 1]), { side: THREE.DoubleSide }), TM(DX + DCX, -1.2, 0));
    const r = rng(15);
    for (let row = 0; row < 5; row++) for (let col = 0; col < 6 - (row > 3 ? 2 : 0); col++) {
      B.box((row + col) % 2 ? '#d5efff' : '#eefaff', 0.56, 0.38, 0.5, DX + DCX - 1.5 + col * 0.6 + (row > 3 ? 0.6 : 0) + (r() - 0.5) * 0.04, -2.4 + 0.19 + row * 0.39, -0.4 - (row % 2) * 0.06, { hull: 0.012 });
    }
    // 6 FT bracket across the wall base (right-hand cut face)
    const gold = flat('#f5be32'), bx0 = DCX + R_OUT - TH0, bx1 = DCX + R_OUT;
    B.box(gold, bx1 - bx0, 0.05, 0.03, DX + (bx0 + bx1) / 2, 0.3, 0.12, { noEdge: true });
    for (const x of [bx0, bx1]) B.box(gold, 0.05, 0.34, 0.03, DX + x, 0.3, 0.12, { noEdge: true });
    DG.add(B.build({ cast: false }));
    // pond water
    const wm = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.42, 3.02), dWaterMat);
    wm.position.set(DX + 2.3, -0.29, -1.5);
    DG.add(wm);
    // the sky behind: night with stars, then day
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(70, 34), skyMat);
    sky.position.set(DX - 2, 10, -4.2);
    DG.add(sky);
    const sb = new Batch(), sm = new THREE.MeshBasicMaterial({ color: '#f4f8ff', fog: false }), rs = rng(21);
    for (let i = 0; i < 110; i++) sb.add(new THREE.CircleGeometry(0.03 + rs() * rs() * 0.09, 6), sm, TM(DX - 13 + rs() * 24, 0.6 + rs() * 12, -4.1));
    dStars.add(sb.build({ cast: false, receive: false }));
    DG.add(dStars);
    // the sun and its beams
    const sunCore = new THREE.Mesh(new THREE.CircleGeometry(0.62, 24), flat('#ffd23a')), sunInk = new THREE.Mesh(new THREE.CircleGeometry(0.69, 24), flat(INK));
    sunCore.position.z = 0.01;
    dSun.add(sunInk, sunCore);
    for (let i = 0; i < 10; i++) { const ray = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.02), flat('#ffd23a')); const a = (i / 10) * TAU; ray.position.set(Math.cos(a) * 1.0, Math.sin(a) * 1.0, 0); ray.rotation.z = a; dSun.add(ray); }
    DG.add(dSun);
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1, 0.07, 0.03).translate(0.5, 0, 0), flat('#ffe07a')); DG.add(b); beams.push(b); }
    shadowTri = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#14244a', transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }));
    shadowTri.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
    shadowTri.frustumCulled = false;
    DG.add(shadowTri);
    // heat arrows: wavy, rising out of the water
    for (let a = 0; a < 4; a++) {
      const segs = [];
      for (let k = 0; k < 11; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.4, 0.04), flat('#ff8a2a')); DG.add(m); segs.push(m); }
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.36, 3), flat('#ff8a2a'));
      DG.add(head);
      arrows.push({ segs, head, x: 1.55 + a * 0.5 });
    }
  }
  const tagHeat = plaque(DG, ['HEAT OUT'], 1.9, 0.6, DX + 4.15, 2.2, 0.2, { bg: '#ff8a2a' });
  const tagCold = plaque(DG, ['COLD SKY'], 3.0, 0.8, DX + 2.5, 5.6, 0.2, { bg: '#1f3d6b', fg: '#eaf6ff' });
  const tag6 = plaque(DG, ['6 FT'], 1.0, 0.5, DX + DCX + R_OUT - TH0 / 2, 0.95, 0.16);
  const cNight = new THREE.Color('#14213f'), cDay = new THREE.Color('#8fd2f4'), cBlue = new THREE.Color('#2f9fe0'), cIce = new THREE.Color('#f2fbff');
  anims.push((t) => {
    const day = smooth((t - 53.35) / 0.6);
    skyMat.color.copy(cNight).lerp(cDay, day);
    dStars.visible = day < 0.5;
    dStars.scale.y = 1;
    dWaterMat.color.copy(cBlue).lerp(cIce, smooth((t - W.escapes - 0.2) / 1.5));
    // heat arrows
    const grow = clamp01((t - W.heat) / 1.3), fade = 1 - day;
    for (const [ai, A] of arrows.entries()) {
      const n = Math.floor(grow * 11 + 0.001) * (fade > 0.5 ? 1 : 0), xa = (k) => A.x + 0.13 * Math.sin(k * 1.15 + ai * 1.7 - t * 5);
      A.segs.forEach((m, k) => {
        m.visible = k < n;
        m.position.set(DX + xa(k), 0.22 + k * 0.4, 0.1);
        m.rotation.z = -Math.atan2(xa(k + 0.5) - xa(k - 0.5), 0.4);
      });
      A.head.visible = n > 0;
      A.head.position.set(DX + xa(n), 0.2 + n * 0.4, 0.1);
    }
    show(tagHeat, t, W.escapes, 0.28); if (day > 0.5) tagHeat.visible = false;
    show(tagCold, t, W.coldSky, 0.28); if (day > 0.5) tagCold.visible = false;
    // day: the sun climbs on the south side; its beams stop on the wall; the pond stays in the shadow
    const u = smooth((t - W.wallSun + 0.1) / 1.9), a = lerp(0.35, 1.2, u);
    const sx = 0.45 - 3.6 * Math.cos(a), sy = 1.6 + 3.6 * Math.sin(a);
    dSun.visible = day > 0.5;
    dSun.position.set(DX + sx, sy, -0.5);
    dSun.rotation.z = t * 0.6;
    dSun.scale.setScalar(pop((t - 53.9) / 0.35));
    beams.forEach((b, i) => {
      const ty = [3.7, 2.6, 1.5][i], dx = 0 - sx, dy = ty - sy, len = Math.hypot(dx, dy);
      b.visible = day > 0.5 && t > 54.2;
      b.position.set(DX + sx + (dx / len) * 1.25, sy + (dy / len) * 1.25, 0.1);
      b.rotation.z = Math.atan2(dy, dx);
      b.scale.x = Math.max(0.01, (len - 1.3) * clamp01((t - 54.2) / 0.4));
    });
    const el = Math.max(0.3, Math.atan2(sy - 4, 0.45 - sx)), L = Math.min(9, 4 / Math.tan(el));
    const P = shadowTri.geometry.attributes.position;
    P.setXYZ(0, DX + 0.9, 4, 0.06); P.setXYZ(1, DX + 0.9, 0, 0.06); P.setXYZ(2, DX + 0.9 + L, 0, 0.06);
    P.needsUpdate = true;
    shadowTri.visible = day > 0.5;
    show(tag6, t, W.six, 0.28);
  });
  const dman = actor(DG, slSets[0], (t, c) => {
    c.g.position.set(DX + DCX + R_OUT + 0.5, 0, -0.3);
    const wave = smooth((t - W.six) / 0.3);
    c.pose({ hip: 0.008 * Math.sin(t * 2.3), head: 0.08, armL: { x: -0.4, y: lerp(0.9, 1.5 + 0.05 * Math.sin(t * 9), wave), bend: -1 }, armR: { hang: 0.12 }, mouth: wave > 0.5 ? 'grin' : 'smile', blink: blinkAt(t) });
    return 0;
  });
  turban(dman, '#e9e2d0', '#3f8f6a');

  // =============================================================================
  // THE FINISHED ICE HOUSE (x = 600) AND THE FRIDGE (x = 640)
  // =============================================================================
  const IH = place('icehouse');
  const fridgeDoor = new THREE.Group();
  {
    sandGround(IH, IX + 20, 0, '#e8c88c', 5);
    const B = new Batch();
    horizon(B, IX + 20, 0, 13, ['#d8a884', '#c79a9a', '#e0b488']);
    addDome(B, IX, PZ); addPorch(B, IX, PZ + 5.5);
    addDome(B, FX - 7.5, -22); addPorch(B, FX - 7.5, -16.5);
    for (const px of [-0.5, 0.5]) B.box(toonMap(woodTex('#7a5636', 6, 1)), 0.08, 0.5, 0.08, IX + px, 2.85, PZ + 5.3, { noEdge: true });
    const r = rng(6);
    for (let i = 0; i < 24; i++) B.sph(i % 2 ? '#c9b08a' : '#b89c78', 0.08 + r() * 0.12, IX + (r() - 0.5) * 16, 0.03, 12 + r() * 8, { sy: 0.6, sx: 1.2, sz: 1, hull: 0.012 });
    for (let i = 0; i < 12; i++) B.sph(i % 2 ? '#c9b08a' : '#b89c78', 0.05 + r() * 0.08, FX + (r() - 0.5) * 5, 0.02, -1.5 + r() * 3.5, { sy: 0.6, sx: 1.2, sz: 1, hull: 0.01 });
    // the fridge: a small white cabinet, a fixed name strip above the door, shelves and a tray of ice inside
    const white = '#f4f1e8', inside = flat('#e4f5ff');
    B.box(white, 0.7, 1.3, 0.04, FX, 0.7, -0.6, { hull: 0.018 });
    for (const s of [-1, 1]) B.box(white, 0.04, 1.3, 0.62, FX + s * 0.33, 0.7, -0.31, { hull: 0.018 });
    B.box(white, 0.7, 0.05, 0.62, FX, 1.325, -0.31, { hull: 0.018 });
    B.box(white, 0.7, 0.06, 0.62, FX, 0.08, -0.31, { hull: 0.018 });
    B.box(white, 0.7, 0.26, 0.05, FX, 1.2, 0.0, { hull: 0.018 });
    B.plane(inside, 0.62, 1.2, FX, 0.7, -0.57);
    for (const s of [-1, 1]) B.plane(inside, 0.56, 1.2, FX + s * 0.305, 0.7, -0.3, { ry: -s * Math.PI / 2 });
    for (const y of [0.42, 0.72]) B.box('#cfe4ee', 0.62, 0.025, 0.5, FX, y, -0.32, { noEdge: true });
    B.box('#3f8fc0', 0.5, 0.07, 0.3, FX, 0.77, -0.22, { hull: 0.012 });
    for (let i = 0; i < 8; i++) B.box(i % 2 ? '#eefaff' : '#cfeaff', 0.095, 0.095, 0.095, FX - 0.18 + (i % 4) * 0.12, 0.845, -0.29 + Math.floor(i / 4) * 0.13, { ry: (r() - 0.5) * 0.5, hull: 0.008 });
    for (const [x, z] of [[-0.28, -0.08], [0.28, -0.08], [-0.28, -0.54], [0.28, -0.54]]) B.cyl('#3a3640', 0.03, 0.03, 0.06, FX + x, 0.025, z, { seg: 8, noEdge: true });
    IH.add(B.build());
    wallCourses(IH, IX, 0);
    wallCourses(IH, FX - 7.5, -28.5);
    palm(IH, IX - 5.6, 12.6, { h: 5.8, lean: 0.5, seed: 21 });
    palm(IH, IX + 5.4, 13.6, { h: 6.4, lean: -0.5, seed: 22 });
    palm(IH, IX + 8.5, 6.0, { h: 6.8, lean: -0.3, seed: 23 });
    palm(IH, FX + 4.6, -3.4, { h: 5.2, lean: -0.5, seed: 24 });
    palm(IH, FX - 6.0, -6.5, { h: 5.6, lean: 0.4, seed: 25 });
    palm(IH, FX + 6.5, -12, { h: 6.4, lean: -0.3, seed: 26 });
    // open door leaf of the ice house
    const leaf = boxMesh(toonMap(woodTex('#7a5636', 8, 4)), 1.1, 1.94, 0.07, 0.015);
    leaf.position.set(IX - 0.56 + 0.55 * Math.cos(1.9), 0.98, PZ + 5.54 + 0.55 * Math.sin(1.9)); leaf.rotation.y = -1.9;
    IH.add(leaf);
    // fridge door
    const fl = boxMesh(white, 0.7, 1.0, 0.05, 0.015);
    fl.position.set(0.35, 0, 0);
    const handle = boxMesh('#8a9096', 0.035, 0.36, 0.04, 0.008);
    handle.position.set(0.62, 0.1, 0.045);
    fridgeDoor.add(fl, handle);
    fridgeDoor.position.set(FX - 0.35, 0.565, 0.0);
    IH.add(fridgeDoor);
  }
  const signY = plaque(IH, ['YAKHCHAL'], 2.3, 0.6, IX, 3.2, PZ + 5.32, { bg: '#fbf6e6' });
  plaque(IH, ['YAKHCHAL'], 0.62, 0.19, FX, 1.2, 0.03, { bg: '#1f8a88', fg: '#fbf6e6' });
  const fMist = makePuffs(IH, 6, '#f2fbff', 0.12, 0.5);
  anims.push((t) => {
    show(signY, t, W.yakhchal, 0.3);
    const open = smooth((t - W.word + 0.15) / 0.6);
    fridgeDoor.rotation.y = -2.0 * open;
    fMist.forEach((m, i) => {
      const dt = t - W.word - 0.2 - i * 0.12, u = clamp01(dt / 1.6);
      m.visible = dt > 0;
      m.position.set(FX - 0.22 + i * 0.09, 0.42 - 0.3 * u, 0.05 + 0.5 * u);
      m.scale.setScalar(0.6 + 1.6 * u);
    });
  });
  const bld3 = actor(IH, bldSmug, (t, c) => {
    c.g.visible = t < T12B;
    c.g.position.set(IX - 1.45, 0, PZ + 6.4);
    c.pose({ hip: 0.008 * Math.sin(t * 2.4), head: 0.08, armR: { x: 0.44, y: 1.2, bend: 1 }, armL: { hang: -0.35, bendHang: -1.0 }, mouth: 'grin', blink: blinkAt(t, 3.3) });
    return 0;
  });
  turban(bld3);

  // ---- update ---------------------------------------------------------------------
  const camV = new THREE.Vector3();
  const ranges = [[PS, -150, 100], [TW, 100, 300], [DG, 300, 500], [IH, 500, 800]];
  function update(t, camPos) {
    camV.copy(camPos);
    for (const [p, a, b] of ranges) p.visible = camPos.x > a && camPos.x < b;
    for (const f of anims) f(t);
    for (const { c, fn, parent } of actors) {
      if (!parent.visible) continue;
      const yaw = fn(t, c);
      if (c.g.visible) c.face(camV, yaw || 0);
    }
    for (const f of late) f(t);
  }
  return { g, update };
}
