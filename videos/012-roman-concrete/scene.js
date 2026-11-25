// World for 012-roman-concrete: "Why Rome's Lumpy Concrete Heals Itself".
// Seven places laid out along x, each in its own group, shown only while the camera is there:
//   x = 0   : Roman site — the finished, cut-open wall (x -16: shots 1 and 12) and the building site (x -3..7: shots 5-6)
//   x = 100 : the Pantheon from the square (shot 2)
//   x = 170 : inside the dome, the year counter (shot 3)
//   x = 240 : the modern car ramp (shot 4)
//   x = 320 : the ruin field (shot 7)
//   x = 400 : the lab — chunk and MIT door, scanner, the two cracked cylinders (shots 8-10)
//   x = 500 : cutaway INSIDE THE WALL (shot 11)
import * as THREE from 'three';
import {
  INK, rng, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, sandTex, meadowTex, waterTex, stoneTex,
  Batch, boxMesh, crate, canopyTree, foregroundCanopy, building, lampPost,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { W } from './camera.js';

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, u) => a + (b - a) * u;
const pop = (x) => { x = clamp01(x); return x <= 0 ? 0.0001 : smooth(x) * (1 + 0.3 * Math.sin(Math.PI * x)); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// keyframes [[t, v], ...] with eased steps
function kf(t, K) {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], smooth((t - K[i][0]) / (K[i + 1][0] - K[i][0])));
  return K[K.length - 1][1];
}
const show = (o, u) => { o.visible = u > 0.01; o.scale.setScalar(Math.max(u, 0.0001)); };

function TM(x, y, z, o = {}) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0));
  return new THREE.Matrix4().compose(V3(x, y, z), q, V3(o.sx || o.s || 1, o.sy || o.s || 1, o.sz || o.s || 1));
}
const _tc = new Map();
const once = (k, f) => { if (!_tc.has(k)) _tc.set(k, f()); return _tc.get(k); };

// Batch merges by material, and three.js cannot merge indexed with non-indexed geometry (extrusions have no index)
function indexed(geo) {
  if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i));
  return geo;
}
// thin overlay material that always wins the depth test against the surface it lies on
const overlay = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...extra });
const glass = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });

// ---- textures -----------------------------------------------------------------
// Roman concrete: grey mortar, small stones and (optionally) bright white lime lumps. One tile = 2 m.
function concTex(key, o = {}) {
  const { base = '#a9a69d', lumps = 0, agg = 150, seed = 1, lumpR = [9, 17] } = o;
  return once('conc' + key, () => tex(1024, 1024, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      c.fillStyle = ['rgba(214,210,198,0.35)', 'rgba(120,118,116,0.22)', 'rgba(176,160,140,0.25)'][i % 3];
      c.beginPath(); c.ellipse(r() * w, r() * h, 40 + r() * 130, 12 + r() * 36, (r() - 0.5) * 0.5, 0, TAU); c.fill();
    }
    const stones = ['#8b8882', '#b8a48c', '#7d8187', '#a3836c', '#c2b9a8'];
    for (let i = 0; i < agg; i++) {
      const x = r() * w, y = r() * h, rad = 5 + r() * 11, n = 5 + Math.floor(r() * 3);
      c.fillStyle = stones[Math.floor(r() * stones.length)];
      c.globalAlpha = 0.85;
      c.beginPath();
      for (let k = 0; k < n; k++) { const a = (k / n) * TAU + r() * 0.5, rr = rad * (0.65 + r() * 0.5); c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8); }
      c.closePath(); c.fill();
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 500; i++) { c.fillStyle = r() < 0.5 ? 'rgba(70,66,70,0.35)' : 'rgba(236,232,220,0.4)'; c.fillRect(r() * w, r() * h, 2 + r() * 2, 2 + r() * 2); }
    for (let i = 0; i < lumps; i++) {
      const x = 30 + r() * (w - 60), y = 30 + r() * (h - 60), rad = lumpR[0] + r() * (lumpR[1] - lumpR[0]), n = 9;
      c.fillStyle = '#fffdf2'; c.strokeStyle = 'rgba(43,35,44,0.75)'; c.lineWidth = 2.5; c.lineJoin = 'round';
      c.beginPath();
      for (let k = 0; k < n; k++) { const a = (k / n) * TAU, rr = rad * (0.8 + r() * 0.35); c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      c.closePath(); c.fill(); c.stroke();
    }
  }, [1, 1]));
}
// thin Roman bricks in thick pale mortar. One tile = 1 m.
function romanBrickTex(base = '#c8704c') {
  return once('rb' + base, () => tex(512, 512, (c, w, h) => {
    const r = rng(41);
    c.fillStyle = '#e2d3b6'; c.fillRect(0, 0, w, h);
    const rows = 8, rh = h / rows, bw = w / 2.5;
    for (let j = 0; j < rows; j++) {
      const off = (j % 2) * bw * 0.5 + (j % 3) * 14;
      for (let i = -1; i < 4; i++) {
        const k = r();
        c.fillStyle = k < 0.3 ? '#b9623f' : k < 0.6 ? '#d27f58' : base;
        c.beginPath(); c.roundRect(i * bw + off + 5, j * rh + 8, bw - 10, rh - 16, 5); c.fill();
        c.strokeStyle = 'rgba(43,35,44,0.4)'; c.lineWidth = 2; c.stroke();
      }
    }
    wear(c, w, h, r, { stains: 4, chips: 6, scratches: 4 });
  }, [1, 1]));
}
function tileTex(a, b, n, key) {
  return once('tile' + key, () => tex(512, 512, (c, w, h) => {
    const s = w / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * s, j * s, s, s); }
    c.strokeStyle = 'rgba(43,35,44,0.25)'; c.lineWidth = 3;
    for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.stroke(); c.beginPath(); c.moveTo(0, i * s); c.lineTo(w, i * s); c.stroke(); }
    wear(c, w, h, rng(5), { stains: 3, chips: 0, scratches: 0 });
  }, [1, 1]));
}
const signMat = (lines, o = {}) => new THREE.MeshBasicMaterial({ map: signTex(lines, { worn: false, ...o }) });
// a framed label; origin at its centre, facing +z
function plaque(lines, w, h, o = {}) {
  const { bg = '#fbf6e6', fg = INK, frame = INK, ...rest } = o;
  const p = new THREE.Group(), b = new Batch();
  b.box(flat(frame), w + 0.09, h + 0.09, 0.05, 0, 0, 0, { noEdge: true });
  b.plane(signMat(lines, { w: 1024, h: Math.max(96, Math.round((1024 * h) / w)), bg, fg, ...rest }), w, h, 0, 0, 0.031);
  p.add(b.build({ cast: false }));
  return p;
}

// ---- geometry helpers -----------------------------------------------------------
// a box whose texture tiles in metres (tile = metres per texture repeat) instead of stretching
function tbox(B, mat, w, h, d, x, y, z, tile = 2, o = {}) {
  const geo = new THREE.BoxGeometry(w, h, d), uv = geo.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, (uv.getX(i) * dims[f][0]) / tile + (o.uo || 0), (uv.getY(i) * dims[f][1]) / tile + (o.vo || 0)); }
  const m = TM(x, y, z, o);
  if (!o.noEdge) B.edge(geo, m);
  B.add(geo, mat, m);
  if (o.hull) B.add(new THREE.BoxGeometry(w + 2 * o.hull, h + 2 * o.hull, d + 2 * o.hull, 4, 4, 4), hullMat, m);
}
// an extruded wall from an outline (x, y), front face at z; holes are arches { x, y, w, h }
function shapeWall(B, mat, pts, depth, x, z, holes = [], tile = 2) {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
  s.closePath();
  for (const q of holes) {
    const p = new THREE.Path();
    p.moveTo(q.x - q.w / 2, q.y); p.lineTo(q.x - q.w / 2, q.y + q.h);
    p.absarc(q.x, q.y + q.h, q.w / 2, Math.PI, 0, true);
    p.lineTo(q.x + q.w / 2, q.y); p.closePath();
    s.holes.push(p);
  }
  const geo = indexed(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 8 }));
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / tile, uv.getY(i) / tile);
  const m = TM(x, 0, z - depth);
  B.edge(geo, m, 30);
  B.add(geo, mat, m);
}
// a broken wall outline: flat base, jagged top
function jagged(w, h, seed, n = 7) {
  const r = rng(seed), pts = [[-w / 2, 0], [w / 2, 0]];
  for (let i = 0; i <= n; i++) pts.push([w / 2 - (i / n) * w + (i > 0 && i < n ? (r() - 0.5) * 0.25 : 0), h * (0.58 + 0.42 * r())]);
  return pts;
}
// outlined white lime lumps on a +z face (static)
const lumpInk = overlay(INK), lumpWhite = overlay('#fffdf2', { polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
function addLump(B, x, y, z, r, M = null) {
  const a = TM(x, y, z + 0.004), b = TM(x, y, z + 0.008);
  B.add(new THREE.CircleGeometry(r + 0.012, 9), lumpInk, M ? M.clone().multiply(a) : a);
  B.add(new THREE.CircleGeometry(r, 9), lumpWhite, M ? M.clone().multiply(b) : b);
}
// a lump that can pop in (animated)
function lumpMesh(parent, x, y, z, r) {
  const g = new THREE.Group();
  const a = new THREE.Mesh(new THREE.CircleGeometry(r + 0.014, 9), lumpInk), b = new THREE.Mesh(new THREE.CircleGeometry(r, 9), lumpWhite);
  b.position.z = 0.004;
  g.add(a, b);
  g.position.set(x, y, z + 0.006);
  g.rotation.z = x * 7;
  parent.add(g);
  return g;
}
// a line drawn progressively along points [[x, y], ...] on a +z face: cracks, water, crystal
function makeTrail(parent, pts, width, mat, z) {
  const segs = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], len = Math.hypot(x1 - x0, y1 - y0);
    const g = new THREE.Group();
    g.position.set(x0, y0, z);
    g.rotation.z = Math.atan2(y1 - y0, x1 - x0);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len + width * 0.5, width), mat);
    m.position.x = len / 2;
    g.add(m);
    g.visible = false;
    parent.add(g);
    segs.push({ g, len, start: total });
    total += len;
  }
  return {
    total,
    set(u) {
      const d = clamp01(u) * total;
      for (const s of segs) { const k = clamp01((d - s.start) / s.len); s.g.visible = k > 0.002; s.g.scale.x = Math.max(k, 0.002); }
    },
  };
}
function makePuffs(parent, n, color, size, hull = true) {
  const geo = new THREE.SphereGeometry(size, 9, 7), hg = new THREE.SphereGeometry(size * 1.07, 9, 7), mat = toon(color), out = [];
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, mat));
    if (hull) g.add(new THREE.Mesh(hg, hullMat));
    g.visible = false;
    parent.add(g);
    out.push(g);
  }
  return out;
}
// a four-point glint
function sparkle(parent, x, y, z, s) {
  const sh = new THREE.Shape();
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, r = i % 2 ? 0.22 : 1; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const g = new THREE.Group();
  const a = new THREE.Mesh(new THREE.ShapeGeometry(sh), overlay(INK)), b = new THREE.Mesh(new THREE.ShapeGeometry(sh), overlay('#fff3b0', { polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  a.scale.setScalar(1.25); b.position.z = 0.004;
  g.add(a, b);
  g.position.set(x, y, z);
  g.userData.s = s;
  g.visible = false;
  parent.add(g);
  return g;
}
// a rough lump of old concrete with white specks (the sample)
function makeChunk(s = 1) {
  const g = new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(0.2 * s, 1);
  const p = geo.attributes.position, r = rng(77);
  for (let i = 0; i < p.count; i++) { const k = 0.86 + 0.24 * Math.abs(Math.sin(p.getX(i) * 31 + p.getY(i) * 17 + p.getZ(i) * 23)); p.setXYZ(i, p.getX(i) * k * 1.25, p.getY(i) * k * 0.85, p.getZ(i) * k); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, toon('#a5a29a'));
  m.castShadow = true;
  const hg = new THREE.Mesh(geo.clone().scale(1.07, 1.07, 1.07), hullMat);
  g.add(m, hg);
  for (let i = 0; i < 9; i++) {
    const a = r() * TAU, e = (r() - 0.3) * 1.2, d = new THREE.Mesh(new THREE.SphereGeometry((0.022 + r() * 0.018) * s, 7, 5), flat('#fffdf2'));
    d.position.set(Math.cos(a) * Math.cos(e) * 0.215 * s, Math.sin(e) * 0.15 * s, Math.sin(a) * Math.cos(e) * 0.18 * s);
    g.add(d);
  }
  return g;
}
function miniPantheon(B, x, y, z, s) {
  B.cyl('#d9b98c', 0.32 * s, 0.32 * s, 0.3 * s, x, y + 0.15 * s, z, { hull: 0.012, seg: 18 });
  B.cyl('#cdbfa6', 0.3 * s, 0.335 * s, 0.05 * s, x, y + 0.325 * s, z, { seg: 18, hull: 0.01 });
  B.add(new THREE.SphereGeometry(0.29 * s, 18, 8, 0, TAU, 0, Math.PI / 2), toon('#b9bcc0'), TM(x, y + 0.35 * s, z, { sx: 1, sy: 0.75, sz: 1 }));
  B.add(new THREE.SphereGeometry(0.29 * s + 0.012, 18, 8, 0, TAU, 0, Math.PI / 2), hullMat, TM(x, y + 0.35 * s, z, { sx: 1, sy: 0.75, sz: 1 }));
  B.cyl(flat(INK), 0.05 * s, 0.05 * s, 0.012, x, y + 0.35 * s + 0.2175 * s, z, { noEdge: true, seg: 10 });
  B.box('#d9b98c', 0.36 * s, 0.3 * s, 0.14 * s, x, y + 0.15 * s, z + 0.33 * s, { hull: 0.01 });
  B.box('#efe6d0', 0.42 * s, 0.05 * s, 0.2 * s, x, y + 0.275 * s, z + 0.42 * s, { hull: 0.008 });
  for (let i = 0; i < 4; i++) B.cyl('#efe6d0', 0.02 * s, 0.02 * s, 0.25 * s, x + (i - 1.5) * 0.11 * s, y + 0.125 * s, z + 0.49 * s, { seg: 6, noEdge: true });
}

// ---- main world builder ---------------------------------------------------------
export function buildWorld() {
  const g = new THREE.Group();
  const chars = [], anims = [];
  const place = (name, x) => { const p = new THREE.Group(); p.name = name; p.position.x = x; g.add(p); return p; };
  const regChar = (parent, set, x, y, z, baseYaw = 0, fn = null) => {
    const c = makeCharacter(set);
    c.g.position.set(x, y, z);
    parent.add(c.g);
    chars.push({ c, baseYaw, fn, parent });
    return c;
  };
  // the same person drawn with several faces; pick(t) says which one shows. fn may return false to hide the person.
  const multi = (parent, sets, x, y, z, baseYaw, fn, pick, dress = null) => sets.map((set, i) => {
    const c = regChar(parent, set, x, y, z, baseYaw, (t, cc) => { const on = fn(t, cc) !== false; cc.g.visible = on && pick(t) === i; });
    if (dress) dress(c);
    return c;
  });
  const blink = (t, p = 2.9, o = 1.3) => Math.abs((t % p) - o) < 0.07;

  // ---- people ----
  const builderO = { hair: '#3a2a22', jacket: '#d98a4e', trousers: '#b86a3a', tie: '#d98a4e', look: 0.6, seed: 11 };
  const builderSets = [makeSet({ ...builderO, eye: 'happy' }), makeSet({ ...builderO, eye: 'wide' }), makeSet({ ...builderO, eye: 'calm' })];
  const foremanSet = makeSet({ hair: '#6a5a50', jacket: '#f1e8d6', trousers: '#e3d6bc', tie: '#b23a2e', eye: 'smug', look: -0.7, seed: 12 });
  const scholarSet = makeSet({ hair: '#b9b3ad', jacket: '#7b3f6e', trousers: '#7b3f6e', tie: '#e8c15a', glasses: true, eye: 'stern', look: 0.7, seed: 13 });
  const masonSet = makeSet({ hair: '#5a3c28', jacket: '#7fa35a', trousers: '#6a8a4a', tie: '#7fa35a', eye: 'calm', look: -0.5, seed: 14 });
  const touristSets = [
    makeSet({ hair: '#5a3c28', jacket: '#e0568a', tie: '#fbf6e6', hat: 'cap', hatColor: '#3f6f93', eye: 'happy', look: -0.5, seed: 21 }),
    makeSet({ hair: '#2b2a30', jacket: '#3f8fb4', tie: '#f5be32', glasses: true, eye: 'wide', look: 0.5, seed: 22 }),
    makeSet({ hair: '#8a5a34', jacket: '#f5be32', tie: '#b5452f', eye: 'happy', look: 0.6, seed: 23 }),
    makeSet({ hair: '#3a2c24', jacket: '#62a35a', tie: '#fbf6e6', hat: 'cap', hatColor: '#b5452f', eye: 'calm', look: -0.6, seed: 24 }),
  ];
  const workerO = { hair: '#3a2c24', jacket: '#f08a2e', trousers: '#3a4a66', tie: '#f5e04a', hat: 'cap', hatColor: '#f5c518', look: -0.6, seed: 31 };
  const workerSets = [makeSet({ ...workerO, eye: 'calm' }), makeSet({ ...workerO, eye: 'wide' })];
  const sciSets = [
    makeSet({ hair: '#8a5a34', jacket: '#c9b17a', trousers: '#6a5a40', tie: '#3f6f93', glasses: true, eye: 'stern', look: -0.6, seed: 41 }),
    makeSet({ hair: '#2b2a30', jacket: '#3f8f8a', trousers: '#3a4a66', tie: '#f5be32', eye: 'smug', look: 0.6, seed: 42 }),
    makeSet({ hair: '#b9b3ad', jacket: '#b5697a', trousers: '#4a3d46', tie: '#fbf6e6', hat: 'bowler', hatColor: '#6a5a40', eye: 'stern', look: -0.6, seed: 43 }),
  ];
  const resO = { hair: '#7a4a2a', jacket: '#f6f7f4', trousers: '#3a4a66', tie: '#1f8a88', look: 0.6, seed: 51 };
  const resSets = [makeSet({ ...resO, eye: 'calm' }), makeSet({ ...resO, eye: 'wide' }), makeSet({ ...resO, eye: 'happy' })];
  const asstO = { hair: '#2b2a30', jacket: '#f6f7f4', trousers: '#5a4a6a', tie: '#e0568a', glasses: true, look: -0.6, seed: 52 };
  const asstSets = [makeSet({ ...asstO, eye: 'happy' }), makeSet({ ...asstO, eye: 'wide' })];

  const lumpy = toonMap(concTex('lumpy', { lumps: 46, seed: 3 }));
  const plainConc = toonMap(concTex('plain', { lumps: 0, seed: 4 }));
  const brick = toonMap(romanBrickTex());

  // =============================================================================
  // ROMAN SITE (x = 0)
  // =============================================================================
  const SITE = place('site', 0);
  const FX = -16, FL = 7.5, FH = 3.7, FZF = -0.55; // the finished wall: centre x, length, height, z of its cut face
  const COURSE = [7.5, 4.4, 4.1, 3.6, 3.2, 2.6, 2.2, 1.5, 1.0, 0.6]; // brick facing left on each course, from the left end
  const PX0 = 0.75, PX1 = 2.9, PY0 = 1.2, PY1 = 2.2, PZ = -1.15; // the fresh patch on the half-built wall
  {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 150), toonMap(sandTex('#dcc08c', 3, [26, 16])));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -10); ground.receiveShadow = true;
    SITE.add(ground);
    const B = new Batch();
    for (const [dx, dz, r] of [[-80, -100, 50], [-25, -108, 58], [40, -100, 52], [95, -96, 46]]) B.sph('#b9cf9c', r, dx, -r * 0.78, dz, { ws: 16, hs: 9 });
    for (const [dx, dz, r] of [[-55, -66, 32], [5, -70, 36], [62, -64, 32]]) B.sph('#96bd72', r, dx, -r * 0.74, dz, { ws: 16, hs: 9 });
    // aqueduct on the skyline
    {
      const holes = [];
      for (let i = -9; i <= 9; i++) holes.push({ x: i * 5, y: 0.4, w: 3.4, h: 4.6 });
      shapeWall(B, toon('#e3d2ae'), [[-50, 0], [50, 0], [50, 8.6], [-50, 8.6]], 1.6, -4, -32, holes);
      B.box('#d2bf98', 101, 0.4, 2.0, -4, 8.8, -32.8, { noEdge: true });
    }
    // cypresses and umbrella pines
    for (const [x, z, h] of [[-24, -9, 7], [-21.5, -11, 8.2], [-9, -12, 7.4], [9.5, -11, 8], [12, -13, 6.8], [-6.5, -7.5, 6.6], [16, -8, 7.2]]) {
      B.cyl('#7a5a40', 0.12, 0.16, 1.0, x, 0.5, z, { seg: 7, hull: 0.02 });
      B.cyl('#2f6b45', 0.04, 0.95, h, x, 1.0 + h / 2, z, { seg: 9, hull: 0.04, noEdge: true });
      B.cyl('#3f8550', 0.03, 0.6, h * 0.7, x - 0.18, 1.2 + h * 0.4, z + 0.3, { seg: 8, noEdge: true });
    }
    for (const [x, z, s, h] of [[-17.5, -4.2, 21, 5.4], [-12.8, -5.0, 22, 6.0], [-28, -6, 23, 5.2], [3.5, -8, 24, 6.2], [20, -6, 25, 5.4], [-2, -16, 26, 6], [26, -14, 27, 5.6]]) {
      canopyTree(SITE, B, x, 0, z, { h, seed: s, leanX: ((s % 3) - 1) * 0.5, canopyScale: 4.2, dark: '#1f5a3a', mid: '#3d8a4a', light: '#9ccf4c' });
    }
    // ---- the finished wall, cut open: grey core with white lumps, brick facing in steps on the left ----
    tbox(B, lumpy, FL, FH, 0.9, FX, FH / 2, FZF - 0.45, 2, { hull: 0.03 });
    const left = FX - FL / 2;
    COURSE.forEach((L, i) => tbox(B, brick, L, 0.37, 0.14, left + L / 2, 0.185 + i * 0.37, FZF + 0.07, 1, { hull: 0.018, uo: i * 0.37 }));
    tbox(B, brick, FL + 0.1, FH, 0.14, FX, FH / 2, FZF - 0.97, 1, { noEdge: true });
    {
      const r = rng(8);
      let n = 0;
      while (n < 46) {
        const x = lerp(-17.6, -12.42, r()), y = lerp(0.5, 3.58, r()), row = Math.min(9, Math.floor(y / 0.37));
        if (x < left + COURSE[row] + 0.12) continue;
        if (Math.abs(x + 14.55) < 0.62 && y > 1.7 && y < 2.65) continue; // keep the SLOPPY tag's spot clear
        addLump(B, x, y, FZF, 0.03 + r() * 0.035);
        n++;
      }
    }
    for (const [x, z, s] of [[-12.0, 0.2, 0.3], [-11.6, -0.3, 0.22], [-12.3, 0.9, 0.16], [-19.9, 0.3, 0.2]]) B.sph('#a5a29a', s, x, s * 0.5, z, { sx: 1.2, sy: 0.7, sz: 1, hull: 0.02 });

    // ---- the building site: half-built wall, scaffold, sack, trough, water pit ----
    tbox(B, brick, 9.6, 1.2, 0.9, 2.3, 0.6, -1.6, 1, { hull: 0.03 });
    tbox(B, brick, 3.2, 1.2, 0.9, -0.9, 1.8, -1.6, 1, { hull: 0.03 });
    tbox(B, plainConc, 3.0, 0.08, 0.7, -0.9, 2.44, -1.6, 2, { noEdge: true });
    tbox(B, plainConc, 4.2, 0.08, 0.7, 5.0, 1.24, -1.6, 2, { noEdge: true });
    tbox(B, toonMap(concTex('fresh', { base: '#8f9292', lumps: 0, agg: 60, seed: 9 })), PX1 - PX0, PY1 - PY0, 0.9, (PX0 + PX1) / 2, (PY0 + PY1) / 2, -1.6, 2, { hull: 0.025 });
    const wood = toonMap(woodTex('#b98a54', 6, 2)), woodD = toonMap(woodTex('#8a6440', 7, 1));
    B.box(woodD, 0.1, 1.15, 0.12, PX1 + 0.06, 1.75, PZ + 0.06, { hull: 0.012 }); // formwork board at the patch's right end
    B.box(woodD, PX1 - PX0 + 0.2, 0.1, 0.12, (PX0 + PX1) / 2, PY1 + 0.06, PZ + 0.06, { hull: 0.012 });
    // scaffold
    const SXP = [-2.3, 0.55, 3.4, 6.25];
    for (const x of SXP) for (const z of [-0.95, -2.35]) B.cyl(wood, 0.06, 0.07, 6.0, x, 3.0, z, { seg: 8, hull: 0.018 });
    for (const y of [2.85, 4.55]) for (const z of [-0.95, -2.35]) B.cyl(wood, 0.05, 0.05, 9.0, 1.975, y, z, { rz: Math.PI / 2, seg: 7, hull: 0.015 });
    for (const x of SXP) for (const y of [2.85, 4.55]) B.cyl(wood, 0.045, 0.045, 1.6, x, y + 0.06, -1.65, { rx: Math.PI / 2, seg: 7, hull: 0.012 });
    B.box(wood, 2.95, 0.07, 1.5, -0.875, 2.99, -1.65, { hull: 0.015 });
    B.box(wood, 2.95, 0.07, 1.5, 4.825, 2.99, -1.65, { hull: 0.015 });
    B.box(wood, 2.95, 0.07, 1.5, 1.975, 4.69, -1.65, { hull: 0.015 });
    B.cyl(wood, 0.035, 0.035, 3.5, 4.825, 3.75, -0.95, { rz: 1.05, seg: 6 });
    B.cyl(wood, 0.035, 0.035, 3.5, -0.875, 3.75, -0.95, { rz: -1.05, seg: 6 });
    for (const dx of [-0.22, 0.22]) B.cyl(wood, 0.035, 0.035, 3.3, 6.75 + dx, 1.5, -0.55, { rx: -0.22, seg: 6, hull: 0.012 }); // ladder
    for (let i = 0; i < 7; i++) B.cyl(wood, 0.025, 0.025, 0.46, 6.75, 0.3 + i * 0.42, -0.24 - i * 0.094, { rz: Math.PI / 2, seg: 5 });
    for (let i = 0; i < 5; i++) tbox(B, brick, 0.5, 0.12, 0.26, 6.2 + (i % 2) * 0.12, 1.34 + i * 0.12, -1.55, 1, { ry: (i % 3) * 0.08, hull: 0.01, noEdge: true });
    // sacks of quicklime: one on a crate with its label, one open on the ground
    crate(B, -1.9, 0, -0.05, 0.72, 0.1);
    B.sph('#e2d2ac', 0.55, -1.9, 1.1, -0.05, { sx: 1, sy: 0.72, sz: 0.72, ws: 12, hs: 9, hull: 0.025 });
    B.cyl('#e2d2ac', 0.1, 0.16, 0.16, -1.9, 1.52, -0.05, { seg: 8, hull: 0.015 });
    B.cyl('#e2d2ac', 0.3, 0.34, 0.62, -1.55, 0.31, 0.75, { seg: 12, hull: 0.02 });
    B.sph(flat('#fffdf2'), 0.27, -1.55, 0.6, 0.75, { sx: 1, sy: 0.35, sz: 1, ws: 10, hs: 6 });
    // mixing trough with wet grey mix
    B.box(woodD, 1.4, 0.5, 0.85, 0.35, 0.25, 0.45, { hull: 0.02 });
    B.box(toon('#8f9494'), 1.24, 0.05, 0.69, 0.35, 0.5, 0.45, { noEdge: true });
    for (const dx of [-0.6, 0.6]) B.box(woodD, 0.1, 0.12, 1.0, 0.35 + dx, 0.06, 0.45, { noEdge: true });
    // water pit for soaking lime, and the posts of its sign
    const stone = toonMap(stoneTex('#bdb5a2', 3, [1, 1]));
    for (const [w, d, x, z] of [[1.9, 0.22, 5.3, 1.05], [1.9, 0.22, 5.3, 0.05], [0.22, 0.8, 4.46, 0.55], [0.22, 0.8, 6.14, 0.55]]) B.box(stone, w, 0.34, d, x, 0.17, z, { hull: 0.02 });
    B.box(toonMap(waterTex('#3fb4dc', 2, [1, 1])), 1.5, 0.04, 0.8, 5.3, 0.25, 0.55, { noEdge: true });
    for (const [x, z, s] of [[5.0, 0.5, 0.13], [5.5, 0.65, 0.1], [5.7, 0.4, 0.08]]) B.sph('#fffdf2', s, x, 0.27, z, { hull: 0.012 });
    for (const dx of [-0.7, 0.7]) B.box(woodD, 0.1, 2.75, 0.1, 5.3 + dx, 1.375, -0.3, { hull: 0.015 });
    // dressing: amphora-like jars, a bucket, timber
    for (const [x, z] of [[7.4, 0.9], [7.9, 0.5], [-3.4, 0.8]]) { B.cyl('#c9764e', 0.2, 0.12, 0.6, x, 0.3, z, { seg: 10, hull: 0.02 }); B.cyl('#c9764e', 0.09, 0.2, 0.22, x, 0.71, z, { seg: 10, hull: 0.02 }); }
    for (let i = 0; i < 4; i++) B.cyl(wood, 0.07, 0.07, 3.2, -3.9 + i * 0.16, 0.08 + (i % 2) * 0.13, 1.6 + i * 0.1, { rx: Math.PI / 2, ry: 0.3, seg: 7, hull: 0.012 });
    SITE.add(B.build());
    foregroundCanopy(SITE, -13.4, 4.5, 0.2, { scale: 2.6, seed: 33, dark: '#1f5a3a' });
  }
  // QUICKLIME on the sack
  {
    const l = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.28), signMat(['QUICKLIME'], { w: 1024, h: 341, bg: '#e9dcb8', fg: '#8a2f24', border: false, pad: 0.1 }));
    l.position.set(-1.9, 1.08, 0.352);
    SITE.add(l);
  }
  // SLOPPY tag: hung on "sloppy" in shot 1, falls off in shot 12
  const tagG = new THREE.Group();
  {
    const b = new Batch();
    b.box(flat(INK), 0.012, 0.26, 0.012, 0, -0.13, 0, { noEdge: true });
    b.sph('#8a8f92', 0.03, 0, 0, 0.01, {});
    tagG.add(b.build({ cast: false }));
    const p = plaque(['SLOPPY'], 0.96, 0.4, { bg: '#fff3e6', fg: '#d8312a', frame: '#d8312a' });
    p.position.set(0, -0.47, 0.02);
    tagG.add(p);
    SITE.add(tagG);
  }
  const TAGX = -14.55, TAGY = 2.5;
  anims.push((t) => {
    if (t < 30) {
      const u = pop((t - W.sloppy + 0.1) / 0.25), dt = Math.max(0, t - W.sloppy);
      show(tagG, u);
      tagG.position.set(TAGX, TAGY, FZF + 0.03);
      tagG.rotation.set(0, 0, 0.22 * Math.exp(-dt * 2.2) * Math.cos(dt * 9));
    } else {
      const dt = Math.max(0, t - W.never), y = TAGY - 7 * dt * dt, down = y < 0.62;
      show(tagG, 1);
      tagG.position.set(TAGX - 0.25 * Math.min(dt, 0.42), down ? 0.62 : y, FZF + 0.03 + Math.min(dt, 0.52) * 1.1);
      tagG.rotation.set(down ? -1.25 : -0.4 * dt, 0, down ? 0.5 : -1.6 * dt + (dt === 0 ? 0.04 * Math.sin(t * 2.2) : 0));
    }
  });
  // shot 1: the scholar with his magnifying glass
  const scholar = regChar(SITE, scholarSet, -15.55, 0, 0.35, 0.1, (t, c) => {
    c.g.visible = t < 30;
    if (!c.g.visible) return;
    const shake = t > W.experts - 0.1 && t < W.sloppy - 0.2 ? Math.sin((t - W.experts) * 15) * 0.1 : 0;
    const hang = smooth((t - W.sloppy + 0.5) / 0.35) * (1 - 0.6 * smooth((t - W.sloppy - 0.5) / 0.5));
    c.pose({ hip: 0.008 * Math.sin(t * 2.4), lean: lerp(-0.1, -0.02, smooth((t - 2.6) / 0.5)), head: lerp(-0.12, 0.04, smooth((t - 2.6) / 0.5)) + shake,
      armL: { x: -0.36 + 0.03 * Math.sin(t * 1.8), y: 1.3 + 0.03 * Math.sin(t * 2.3), bend: -1 },
      armR: hang > 0.02 ? { x: lerp(0.3, 0.62, hang), y: lerp(0.9, 1.6, hang), bend: 1 } : { hang: 0.14 },
      mouth: t > W.experts ? 'open' : 'o', blink: blink(t, 3.1, 1.2) });
  });
  {
    const m = new THREE.Group(), b = new Batch();
    b.add(new THREE.TorusGeometry(0.115, 0.02, 6, 20), toon('#3a3340'), TM(0, 0.12, 0));
    b.cyl('#7a5234', 0.02, 0.024, 0.2, 0, -0.1, 0, { seg: 6, hull: 0.008 });
    m.add(b.build({ cast: false }));
    m.add(new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), glass('#bfe6f5', 0.5)));
    m.children[1].position.set(0, 0.12, 0);
    m.position.set(-0.36, 1.33, 0.05);
    m.rotation.z = 0.35;
    scholar.body.add(m);
  }
  // shots 5-6: the builder shovels dry quicklime into the trough, then trowels the lumpy mix onto the wall
  const BX0 = -0.65, BZ0 = 0.35, BX1 = 0.5, BZ1 = -0.45;
  const TOSS = [21.55, W.into + 0.02];
  const shTh = (t) => kf(t, [[W.shovels, -0.4], [W.shovels + 0.17, -0.85], [TOSS[0], 1.15], [TOSS[0] + 0.2, 1.15], [22.2, -0.85], [TOSS[1], 1.15], [TOSS[1] + 0.25, 1.15], [23.3, 0.45]]);
  const shY = (t) => kf(t, [[W.shovels, 0.95], [W.shovels + 0.17, 0.86], [TOSS[0], 0.84], [TOSS[0] + 0.2, 0.84], [22.2, 0.86], [TOSS[1], 0.84], [TOSS[1] + 0.25, 0.84], [23.3, 0.95]]); // kept low so the handle never crosses his face
  const makeShovel = () => {
    const s = new THREE.Group(), b = new Batch();
    b.cyl(toonMap(woodTex('#b98a54', 6, 1)), 0.022, 0.022, 1.15, 0, -0.1, 0, { seg: 6, hull: 0.008 });
    b.box('#8a9299', 0.22, 0.28, 0.03, 0, -0.8, 0, { hull: 0.012 });
    s.add(b.build({ cast: false }));
    return s;
  };
  const builderFn = (t, c) => {
    if (t > 40) return false;
    const walk = smooth((t - 25.0) / 1.5);
    c.g.position.set(lerp(BX0, BX1, walk), 0, lerp(BZ0, BZ1, walk));
    const sh = c.userData.shovel, tr = c.userData.trowel;
    sh.visible = walk <= 0; tr.visible = walk >= 1;
    if (walk > 0 && walk < 1) { c.pose({ ...walkPose(t * 2.6), mouth: 'smile', blink: false }); return true; }
    if (walk >= 1) {
      const work = t < W.lumps3 + 0.5 ? Math.sin(t * 9) : 0, done = smooth((t - W.lumps3 - 0.1) / 0.3);
      c.pose({ hip: 0.008 * Math.sin(t * 2.6), lean: -0.06, head: 0.06 - 0.12 * done,
        armR: { x: 0.52 + 0.06 * work, y: 1.4 + 0.1 * Math.cos(t * 9) * (1 - done), bend: 1 }, armL: done > 0.5 ? { x: -0.42, y: 1.05, bend: -1 } : { hang: -0.12 },
        mouth: done > 0.5 ? 'grin' : 'smile', blink: blink(t) });
      return true;
    }
    const th = shTh(t), oy = shY(t), ox = 0.36, s = Math.sin(th), co = Math.cos(th);
    const back = smooth((t - W.hisses) / 0.3);
    sh.position.set(ox + 0.22 * back, oy, 0.03); sh.rotation.z = lerp(th, -0.25, back);
    const th2 = sh.rotation.z, s2 = Math.sin(th2), c2 = Math.cos(th2), ox2 = sh.position.x;
    c.pose({ hip: 0.01 * Math.sin(t * 2.8) - 0.03 * Math.max(0, -s) * (1 - back), lean: lerp(-0.1 * s, 0.16, back), head: lerp(-0.06 * s, 0.1, back),
      armL: { x: ox2 - 0.36 * s2, y: oy + 0.36 * c2, bend: -1 }, armR: back > 0.5 ? { x: 0.45, y: 1.35, bend: 1 } : { x: ox2 + 0.12 * s2, y: oy - 0.12 * c2, bend: 1 },
      mouth: back > 0.3 ? 'o' : 'smile', blink: back < 0.3 && blink(t) });
    void co;
    return true;
  };
  const builders = multi(SITE, builderSets, BX0, 0, BZ0, 0, builderFn, (t) => (t > W.hisses - 0.05 && t < 25.2 ? 1 : 0), (c) => {
    c.userData = {};
    c.userData.shovel = makeShovel(); c.body.add(c.userData.shovel);
    const tr = new THREE.Group(), b = new Batch();
    b.box('#8a9299', 0.2, 0.11, 0.02, 0.1, 0, 0, { hull: 0.01 });
    b.cyl('#7a5234', 0.02, 0.02, 0.12, -0.04, 0, 0, { rz: Math.PI / 2, seg: 6 });
    tr.add(b.build({ cast: false }));
    tr.position.set(0.56, 1.42, 0.04);
    c.body.add(tr); c.userData.trowel = tr;
  });
  void builders;
  // powder off the shovel, white on the mix, steam on "hisses"
  const powder = TOSS.map(() => makePuffs(SITE, 6, '#fffdf2', 0.05, false));
  const limeOnMix = [[0.15, 0.4], [0.5, 0.55]].map(([x, z]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 6), flat('#fffdf2')); m.scale.set(1, 0.3, 0.8); m.position.set(x, 0.53, z); SITE.add(m); return m; });
  const steam = makePuffs(SITE, 14, '#f6fafc', 0.2, false);
  Object.assign(steam[0].children[0].material, { transparent: true, opacity: 0.8, depthWrite: false }); // soft steam, not snowballs (the puffs share one material)
  anims.push((t) => {
    TOSS.forEach((T, k) => powder[k].forEach((p, i) => {
      const u = (t - T + 0.06 - i * 0.03) / 0.32;
      p.visible = u > 0 && u < 1;
      if (!p.visible) return;
      p.position.set(lerp(0.3, 0.42 + i * 0.07, u), lerp(0.78, 0.55, u * u) + 0.1 * Math.sin(Math.PI * u), 0.42 + (i % 3) * 0.05);
      p.scale.setScalar(1 - 0.4 * u);
    }));
    limeOnMix.forEach((m, k) => { const u = pop((t - TOSS[k] - 0.25) / 0.2) * (1 - smooth((t - W.hisses) / 0.5)); m.visible = u > 0.02 && t < 30; m.scale.set(u, 0.3 * u, 0.8 * u); });
    steam.forEach((p, i) => {
      const life = 1.5, dt = (t - W.hisses - i * 0.08);
      const cyc = dt > 0 && t < 28.6 ? dt % (life + 0.7) : -1;
      p.visible = cyc >= 0 && cyc < life;
      if (!p.visible) return;
      const u = cyc / life;
      p.position.set(0.35 + Math.sin(i * 2.4) * 0.45 + 0.15 * Math.sin(u * 3 + i), 0.6 + u * 2.3, 0.45 + Math.cos(i * 1.7) * 0.2);
      p.scale.setScalar((0.5 + 1.3 * u) * (1 - smooth((u - 0.6) / 0.4)) + 0.01);
    });
  });
  // the foreman with his scroll, and SOAK FIRST over the water pit
  const foreman = regChar(SITE, foremanSet, 3.25, 0, 0.4, -0.15, (t, c) => {
    const pt = smooth((t - W.soak + 0.35) / 0.3), laugh = t > W.doubter - 0.1 ? Math.abs(Math.sin(t * 11)) : 0;
    c.pose({ hip: 0.02 * laugh, lean: 0.05 - 0.1 * pt, head: 0.08 - 0.14 * pt,
      armR: pt > 0.02 ? { x: lerp(0.3, 0.72, pt), y: lerp(0.9, 1.5, pt), bend: 1 } : { hang: 0.14 }, armL: { x: -0.38, y: 0.98 + 0.02 * laugh, bend: -1 },
      mouth: t > W.doubter - 0.1 ? 'grin' : 'smile', blink: blink(t, 3.3, 1.6) });
  });
  {
    const s = new THREE.Group(), b = new Batch();
    b.cyl('#fbf6e6', 0.045, 0.045, 0.36, 0, 0, 0, { rz: 0.5, seg: 8, hull: 0.01 });
    for (const d of [-0.12, 0.12]) b.cyl('#b23a2e', 0.05, 0.05, 0.04, -Math.sin(0.5) * d, Math.cos(0.5) * d, 0, { rz: 0.5, seg: 8, noEdge: true });
    s.add(b.build({ cast: false }));
    s.position.set(-0.4, 0.97, 0.05);
    foreman.body.add(s);
  }
  const soakSign = plaque(['SOAK FIRST'], 1.75, 0.62, { bg: '#efe2c0' });
  soakSign.position.set(5.3, 2.4, -0.22);
  SITE.add(soakSign);
  anims.push((t) => show(soakSign, pop((t - W.soak + 0.08) / 0.25)));
  // a mason up on the scaffold
  regChar(SITE, masonSet, -1.0, 3.03, -1.6, 0, (t, c) => {
    const k = Math.max(0, Math.sin(t * 5));
    c.pose({ hip: 0.006 * Math.sin(t * 2), lean: 0.05, head: 0.08, armR: { x: 0.35, y: 1.0 + 0.25 * k, bend: 1 }, armL: { hang: -0.1 }, mouth: 'smile', blink: blink(t, 2.6, 1.0) });
  });
  // the lumps that show in the fresh wall on "He gets lumps"
  const freshLumps = [];
  {
    const r = rng(19);
    for (let i = 0; i < 15; i++) freshLumps.push(lumpMesh(SITE, lerp(PX0 + 0.15, PX1 - 0.15, (i * 0.618) % 1), lerp(PY0 + 0.1, PY1 - 0.1, r()), PZ, 0.045 + r() * 0.035));
    anims.push((t) => freshLumps.forEach((m, i) => show(m, pop((t - W.lumps3 + 0.12 - i * 0.03) / 0.2))));
  }
  // shot 12: the builder leans on his shovel by the finished wall; glints on the lumps
  const endBuilder = regChar(SITE, builderSets[0], -13.85, 0, 0.4, -0.1, (t, c) => {
    c.g.visible = t > 60;
    if (!c.g.visible) return;
    const nod = smooth((t - W.repair + 0.2) / 0.3);
    c.pose({ hip: 0.008 * Math.sin(t * 2.5), lean: 0.07, head: -0.08 + 0.06 * nod, armR: { x: 0.5, y: 1.08, bend: 1 }, armL: { x: -0.3, y: 0.95, bend: -1 },
      legs: { L: { x: -0.1, y: 0 }, R: { x: 0.12, y: 0 } }, mouth: nod > 0.5 ? 'grin' : 'smile', blink: blink(t, 2.2, 0.9) });
  });
  {
    const s = makeShovel();
    s.position.set(0.54, 0.95, 0.03); s.rotation.z = 0.06;
    endBuilder.body.add(s);
  }
  const glints = [[-14.9, 2.9, 0.16], [-13.0, 2.55, 0.2], [-14.3, 1.35, 0.15], [-12.8, 1.5, 0.13], [-13.9, 3.25, 0.14], [-15.3, 1.75, 0.12]].map(([x, y, s]) => sparkle(SITE, x, y, FZF + 0.03, s));
  anims.push((t) => glints.forEach((m, i) => {
    const a = t < 30 ? W.lumps - 0.2 + i * 0.22 : W.mistake + 0.25 + i * 0.16;
    const u = t < 30 ? pop((t - a) / 0.2) * (1 - smooth((t - a - 0.5) / 0.4)) : pop((t - a) / 0.22);
    m.visible = u > 0.02 && (t < 30 ? i < 3 : true);
    m.scale.setScalar(m.userData.s * u * (1 + 0.18 * Math.sin(t * 7 + i * 2)));
    m.rotation.z = 0.3 * Math.sin(t * 2 + i);
  }));

  // =============================================================================
  // THE PANTHEON (x = 100)
  // =============================================================================
  const PAN = place('pantheon', 100);
  {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 150), toonMap(stoneTex('#dccba8', 2, [50, 38])));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -15); ground.receiveShadow = true;
    PAN.add(ground);
    const B = new Batch();
    const marble = toon('#efe6d0'), granite = toon('#c9c0b4'), brickW = toonMap(romanBrickTex('#d09a6c'));
    const RZ = -17.5;
    // porch: steps, columns, entablature, pediment
    for (let i = 0; i < 3; i++) B.box(marble, 14.2 - i * 0.5, 0.17, 7.4 - i * 0.5, 0, 0.085 + i * 0.17, -6.0, { hull: 0.02 });
    const colX = [...Array(8)].map((_, i) => (i - 3.5) * 1.66);
    for (const [xs, z] of [[colX, -3.5], [[colX[0], colX[2], colX[5], colX[7]], -5.6], [[colX[0], colX[2], colX[5], colX[7]], -7.6]]) {
      for (const x of xs) {
        B.box(marble, 0.98, 0.22, 0.98, x, 0.62, z, { hull: 0.015 });
        B.cyl(granite, 0.36, 0.43, 5.5, x, 3.48, z, { seg: 12, hull: 0.03 });
        B.box(marble, 1.02, 0.34, 1.02, x, 6.4, z, { hull: 0.015 });
      }
    }
    B.box(marble, 13.4, 0.95, 6.4, 0, 7.045, -6.1, { hull: 0.03 });
    {
      const s = new THREE.Shape();
      s.moveTo(-7.0, 0); s.lineTo(7.0, 0); s.lineTo(0, 2.6); s.closePath();
      const geo = indexed(new THREE.ExtrudeGeometry(s, { depth: 6.6, bevelEnabled: false }));
      const m = TM(0, 7.52, -9.4);
      B.edge(geo, m, 30); B.add(geo, marble, m);
      const s2 = new THREE.Shape();
      s2.moveTo(-5.6, 0); s2.lineTo(5.6, 0); s2.lineTo(0, 2.05); s2.closePath();
      B.add(new THREE.ShapeGeometry(s2), toon('#d9cdb4'), TM(0, 7.7, -2.78));
    }
    B.box(brickW, 11.6, 10.4, 3.2, 0, 5.2, -10.2, { hull: 0.04 });
    // rotunda and dome
    B.cyl(brickW, 8.0, 8.0, 7.6, 0, 3.8, RZ, { seg: 40, hull: 0.05, noEdge: true });
    for (const y of [3.7, 7.6]) B.cyl(marble, 8.22, 8.22, 0.32, 0, y, RZ, { seg: 40, noEdge: true });
    [8.35, 7.95, 7.6, 7.3].forEach((r, k) => B.cyl('#b4b7ba', r, r + 0.12, 0.5, 0, 8.0 + k * 0.5, RZ, { seg: 40, hull: 0.03, noEdge: true }));
    const dM = TM(0, 9.5, RZ, { sx: 1, sy: 0.78, sz: 1 });
    B.add(new THREE.SphereGeometry(7.2, 44, 12, 0, TAU, 0.19, Math.PI / 2 - 0.19), toonMap(concTex('dome', { base: '#b6b8ba', agg: 40, seed: 12 })), dM.clone());
    B.add(new THREE.SphereGeometry(7.3, 44, 12, 0, TAU, 0.19, Math.PI / 2 - 0.19), hullMat, dM.clone());
    const oy = 9.5 + 7.2 * 0.78 * Math.cos(0.19);
    B.add(new THREE.CircleGeometry(1.37, 28), flat('#33293a'), TM(0, oy - 0.06, RZ, { rx: -Math.PI / 2 }));
    B.add(new THREE.TorusGeometry(1.42, 0.13, 8, 28), toon('#cfd1d2'), TM(0, oy + 0.02, RZ, { rx: Math.PI / 2 }));
    // lamp posts and far hills
    for (const x of [-8.6, 8.6]) lampPost(B, x, 0, 1.5, 3.6);
    for (const [dx, dz, r] of [[-70, -110, 50], [-10, -120, 60], [60, -110, 52]]) B.sph('#d9c9a0', r, dx, -r * 0.8, dz, { ws: 16, hs: 9 });
    PAN.add(B.build());
    // the houses round the square
    for (const [x, z, ry, seed, col, fl] of [[-16.5, 1.5, Math.PI / 2, 5, '#e3a45c', 3], [16.5, 1.5, -Math.PI / 2, 6, '#e8b96e', 3], [-18.5, -13, Math.PI / 2, 7, '#d98e5a', 4], [18.5, -13, -Math.PI / 2, 8, '#e3a45c', 4]]) {
      const h = building({ W: 11, D: 10, floors: fl, brick: col, trim: '#f6e6c4', seed, roof: false, doorColor: '#5a7a66' });
      h.position.set(x, 0, z); h.rotation.y = ry;
      PAN.add(h);
    }
    // the city behind the rotunda, seen when the camera comes over the dome
    for (const [x, z, seed, col, fl] of [[-21, -36, 15, '#e8b96e', 4], [-8, -40, 16, '#d98e5a', 5], [5, -38, 17, '#e3a45c', 4], [18, -41, 18, '#ecc98a', 5], [31, -35, 19, '#d98e5a', 4], [-33, -42, 20, '#e3a45c', 5]]) {
      const h = building({ W: 12, D: 10, floors: fl, brick: col, trim: '#f6e6c4', seed, roof: false, doorColor: '#5a7a66' });
      h.position.set(x, 0, z);
      PAN.add(h);
    }
    const sign = plaque(['PANTHEON'], 7.4, 0.72, { bg: '#f3e8cc', frame: '#8a7458', border: false, pad: 0.1 });
    sign.position.set(0, 7.045, -2.86);
    PAN.add(sign);
  }
  [[-0.85, 2.0, 0, 0.15], [0.75, 2.3, 1, -0.15], [3.7, -0.6, 2, -0.3], [-3.9, -0.4, 3, 0.3], [5.6, 1.6, 0, -0.4], [-6.0, 2.6, 2, 0.4], [1.9, -1.7, 3, 0]].forEach(([x, z, k, yaw], i) => {
    regChar(PAN, touristSets[k], x, 0, z, yaw, (t, c) => {
      const pt = i === 1 ? smooth((t - 5.4) / 0.4) : 0;
      c.pose({ hip: 0.008 * Math.sin(t * 2.3 + i), head: (i % 2 ? 0.14 : -0.14) + 0.03 * Math.sin(t * 1.2 + i), lean: i % 2 ? -0.04 : 0.04,
        armR: i === 1 ? { x: lerp(0.3, 0.5, pt), y: lerp(0.9, 1.6, pt), bend: 1 } : { hang: 0.12 }, armL: i === 0 ? { x: -0.3, y: 1.12, bend: -1 } : { hang: -0.12 },
        mouth: i % 3 === 1 ? 'o' : 'smile', blink: blink(t + i, 2.8, 1.2) });
    });
  });

  // =============================================================================
  // INSIDE THE DOME (x = 170)
  // =============================================================================
  const DIN = place('dome-inside', 170);
  const counterMats = ['100', '400', '700', '1,000', '1,300', '1,500', '1,700', '1,800', '1,850', '1,900'].map((n) => signMat([n, 'YEARS'], { w: 1024, h: 500, bg: '#e9dcc0', fg: INK, pad: 0.1 }));
  let counterFace = null;
  {
    const B = new Batch();
    const wallT = once('pwall', () => tex(2048, 512, (c, w, h) => {
      c.fillStyle = '#ead9b4'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#c99f72'; c.fillRect(0, h * 0.36, w, h * 0.07); c.fillRect(0, 0, w, h * 0.05);
      const cols = ['#b5604c', '#e3b85a', '#8fae84', '#d9c9a6'];
      for (let i = 0; i < 32; i++) {
        const x = (i / 32) * w, pw = w / 32;
        c.fillStyle = '#f6ecd2'; c.fillRect(x + 4, h * 0.05, 12, h * 0.31); c.fillRect(x + 4, h * 0.43, 12, h * 0.57);
        c.fillStyle = cols[i % 4]; c.fillRect(x + 22, h * 0.1, pw - 28, h * 0.22);
        c.fillStyle = cols[(i + 2) % 4]; c.fillRect(x + 22, h * 0.5, pw - 28, h * 0.4);
        c.strokeStyle = 'rgba(43,35,44,0.45)'; c.lineWidth = 3; c.strokeRect(x + 22, h * 0.1, pw - 28, h * 0.22); c.strokeRect(x + 22, h * 0.5, pw - 28, h * 0.4);
      }
    }));
    const coffT = once('coff', () => tex(2048, 1024, (c, w, h) => {
      c.fillStyle = '#d6ccb8'; c.fillRect(0, 0, w, h);
      const n = 28, cw = w / n;
      for (let j = 0; j < 5; j++) {
        const y0 = h * (0.2 + j * 0.16), ch = h * 0.13;
        for (let i = 0; i < n; i++) {
          c.fillStyle = '#a79c8a'; c.fillRect(i * cw + cw * 0.12, y0, cw * 0.76, ch);
          c.fillStyle = '#8d8274'; c.fillRect(i * cw + cw * 0.24, y0 + ch * 0.16, cw * 0.52, ch * 0.68);
          c.strokeStyle = 'rgba(43,35,44,0.5)'; c.lineWidth = 3; c.strokeRect(i * cw + cw * 0.12, y0, cw * 0.76, ch);
        }
      }
    }));
    B.add(new THREE.CylinderGeometry(8, 8, 7.5, 48, 1, true), toonMap(wallT, { side: THREE.BackSide }), TM(0, 3.75, 0));
    B.add(new THREE.SphereGeometry(8, 48, 14, 0, TAU, 0.2, Math.PI / 2 - 0.2), toonMap(coffT, { side: THREE.BackSide }), TM(0, 7.5, 0));
    B.add(new THREE.TorusGeometry(1.6, 0.14, 8, 28), toon('#efe6d0'), TM(0, 7.5 + 8 * Math.cos(0.2), 0, { rx: Math.PI / 2 }));
    B.add(new THREE.CircleGeometry(8, 48), toonMap(tileTex('#e6d6b4', '#c98f6a', 8, 'pfloor')), TM(0, 0, 0, { rx: -Math.PI / 2 }));
    // the niche that holds the counter
    const marble = toon('#efe6d0');
    for (const dx of [-2.35, 2.35]) { B.cyl('#c98f6a', 0.26, 0.3, 5.2, 0.6 + dx, 2.9, -7.2, { seg: 12, hull: 0.03 }); B.box(marble, 0.8, 0.3, 0.8, 0.6 + dx, 0.15, -7.2, { hull: 0.02 }); B.box(marble, 0.8, 0.3, 0.8, 0.6 + dx, 5.65, -7.2, { hull: 0.02 }); }
    B.box(marble, 5.8, 0.5, 1.0, 0.6, 6.05, -7.25, { hull: 0.03 });
    B.box(toon('#cdbfa6'), 4.0, 2.2, 0.3, 0.6, 4.2, -7.6, { hull: 0.04 });
    B.box(marble, 4.4, 0.9, 0.9, 0.6, 0.45, -7.3, { hull: 0.03 });
    DIN.add(B.build({ cast: false }));
    counterFace = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.76), counterMats[0]);
    counterFace.position.set(0.6, 4.2, -7.44);
    DIN.add(counterFace);
    // the beam of sun from the round hole, and its pool on the floor
    const top = V3(0, 15.2, 0), foot = V3(-3.4, 0.03, 0.6), dir = foot.clone().sub(top);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.2, dir.length(), 24, 1, true), glass('#fff1c0', 0.3));
    beam.position.copy(top).addScaledVector(dir, 0.5);
    beam.quaternion.setFromUnitVectors(V3(0, -1, 0), dir.clone().normalize());
    const pool = new THREE.Mesh(new THREE.CircleGeometry(2.25, 28), glass('#fff6d2', 0.6));
    pool.rotation.x = -Math.PI / 2; pool.position.set(foot.x, 0.03, foot.z); pool.scale.set(1.15, 1, 1);
    DIN.add(beam, pool);
  }
  anims.push((t) => {
    const u = clamp01((t - 12.55) / (W.y1900 + 0.3 - 12.55));
    counterFace.material = counterMats[Math.min(counterMats.length - 1, Math.floor(u * (counterMats.length - 0.001)))];
    const k = t - (W.y1900 + 0.3);
    counterFace.scale.setScalar(k > 0 ? 1 + 0.08 * Math.exp(-k * 5) * Math.cos(k * 16) : 1);
  });
  [[-0.55, -6.1, 1, 0.15], [1.8, -6.2, 0, -0.15], [-4.6, -3.6, 2, 0.3]].forEach(([x, z, k, yaw], i) => regChar(DIN, touristSets[k], x, 0, z, yaw, (t, c) => {
    c.pose({ hip: 0.008 * Math.sin(t * 2.2 + i), head: i ? 0.16 : -0.16, lean: i ? -0.03 : 0.03,
      armR: i === 0 ? { x: 0.52, y: 1.62, bend: 1 } : { hang: 0.12 }, armL: i === 1 ? { x: -0.5, y: 1.55, bend: -1 } : { hang: -0.12 }, mouth: 'o', blink: blink(t + i, 2.4, 1.0) });
  }));

  // =============================================================================
  // THE MODERN RAMP (x = 240)
  // =============================================================================
  const RAMP = place('ramp', 240);
  const modern = toonMap(concTex('modern', { base: '#b3b5b4', agg: 30, seed: 21 }));
  let chunk = null, rampCracks = [], builtPlate = null;
  const rampDust = makePuffs(RAMP, 8, '#d9d9d4', 0.22, false);
  Object.assign(rampDust[0].children[0].material, { transparent: true, opacity: 0.7, depthWrite: false });
  const rubble = [];
  {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 140), toonMap(concTex('asphalt', { base: '#7f858b', agg: 60, seed: 22 })));
    ground.material.map.repeat.set(40, 28);
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -10); ground.receiveShadow = true;
    RAMP.add(ground);
    const B = new Batch();
    for (let x = -30; x <= 30; x += 5) B.box(flat('#f3ecd8'), 2.4, 0.02, 0.2, x, 0.02, 4.2, { noEdge: true });
    B.box(toon('#a9adb0'), 70, 0.16, 3.0, 0, 0.08, -3.4, { noEdge: true });
    // piers
    for (const x of [-11, 0, 11]) {
      tbox(B, modern, 1.4, 4.3, 1.4, x, 2.15, 0, 2, { hull: 0.035 });
      tbox(B, modern, 3.4, 0.7, 1.9, x, 4.65, 0, 2, { hull: 0.035 });
    }
    RAMP.add(B.build());
    // the deck, tilted a little so it reads as a ramp
    const deck = new THREE.Group();
    deck.rotation.z = 0.045;
    const D = new Batch();
    tbox(D, modern, 30, 0.75, 4.4, 0, 5.38, -0.1, 2, { hull: 0.035 });
    tbox(D, modern, 15.1, 0.75, 0.6, -7.45, 5.38, 2.4, 2, { noEdge: true });
    tbox(D, modern, 13.1, 0.75, 0.6, 8.45, 5.38, 2.4, 2, { noEdge: true });
    tbox(D, modern, 1.8, 0.2, 0.6, 1.0, 5.655, 2.4, 2, { noEdge: true });
    tbox(D, modern, 30, 0.85, 0.25, 0, 6.18, 2.55, 2, { hull: 0.03 });
    D.box(flat('#f3ecd8'), 30, 0.06, 0.26, 0, 6.3, 2.56, { noEdge: true });
    D.box(flat('#5a3324'), 1.8, 0.55, 0.02, 1.0, 5.28, 2.115, { noEdge: true }); // the hole the chunk leaves
    for (const [y, z] of [[5.12, 2.3], [5.3, 2.5], [5.44, 2.25], [5.2, 2.62]]) D.cyl('#c8632a', 0.04, 0.04, 1.9, 1.0, y, z, { rz: Math.PI / 2, seg: 7, hull: 0.012 });
    for (const x of [-9, -3, 4, 10]) lampPost(D, x, 6.6, 0.5, 3.0);
    deck.add(D.build());
    chunk = new THREE.Group();
    { const cb = new Batch(); tbox(cb, modern, 1.8, 0.55, 0.6, 0, 0, 0, 2, { hull: 0.03 }); chunk.add(cb.build()); }
    deck.add(chunk);
    RAMP.add(deck);
    // cracks: down the pier, and along the deck edge to the chunk
    const cm = overlay(INK);
    rampCracks = [
      makeTrail(RAMP, [[0.45, 4.25], [0.3, 3.8], [0.52, 3.35], [0.36, 2.9], [0.55, 2.4], [0.3, 1.95], [0.45, 1.5], [0.2, 1.0], [0.3, 0.4]], 0.05, cm, 0.71),
      makeTrail(RAMP, [[0.3, 3.8], [0.0, 3.6], [-0.2, 3.75], [-0.5, 3.5]], 0.04, cm, 0.71),
      makeTrail(deck, [[-1.2, 5.7], [-0.8, 5.5], [-0.4, 5.62], [0.1, 5.56], [0.15, 5.1]], 0.05, cm, 2.71),
      makeTrail(deck, [[2.3, 5.72], [2.0, 5.5], [1.9, 5.56], [1.85, 5.05]], 0.05, cm, 2.71),
    ];
    builtPlate = plaque(['BUILT 1975'], 1.12, 0.56, { bg: '#3f6257', fg: '#f3e6c2', frame: '#2a4038' });
    builtPlate.position.set(-0.08, 2.85, 0.74);
    RAMP.add(builtPlate);
    // CLOSED tape between two posts
    const T = new Batch();
    for (const x of [-2.25, -0.15]) { T.cyl('#e8392c', 0.05, 0.05, 1.95, x, 0.975, 1.9, { seg: 8, hull: 0.015 }); T.cyl('#3a3340', 0.2, 0.24, 0.1, x, 0.05, 1.9, { seg: 10, hull: 0.012 }); }
    T.box(flat(INK), 2.14, 0.34, 0.012, -1.2, 1.7, 1.9, { noEdge: true });
    T.plane(signMat(['CLOSED'], { w: 1024, h: 150, bg: '#f5c518', fg: INK, border: false, pad: 0.08 }), 2.1, 0.3, -1.2, 1.7, 1.91);
    // a car, far blocks, trees
    T.box('#d8402f', 3.6, 0.7, 1.6, 5.2, 0.75, -3.0, { hull: 0.03 });
    T.box('#b9d7e4', 1.9, 0.6, 1.4, 5.0, 1.4, -3.0, { hull: 0.03 });
    for (const dx of [-1.15, 1.15]) T.cyl('#2f2b33', 0.36, 0.36, 1.7, 5.2 + dx, 0.36, -3.0, { rx: Math.PI / 2, seg: 14, hull: 0.02 });
    RAMP.add(T.build());
    for (const [x, z, s, h] of [[-7, -7, 51, 4.6], [7.5, -8, 52, 5], [-14, -5, 53, 4.4]]) { const tb = new Batch(); canopyTree(RAMP, tb, x, 0, z, { h, seed: s, canopyScale: 3.4, dark: '#2c5a44', mid: '#4f8a5c', light: '#93bf6a' }); RAMP.add(tb.build()); }
    for (const [x, z, seed, fl] of [[-13, -20, 61, 6], [2, -24, 62, 8], [16, -19, 63, 5]]) {
      const h = building({ W: 11, D: 9, floors: fl, brick: '#a9b0b6', trim: '#d5dade', dark: '#4a5058', seed, roof: false, door: false });
      h.position.set(x, 0, z);
      RAMP.add(h);
    }
    for (let i = 0; i < 5; i++) { const m = boxMesh(modern, 0.22 + (i % 3) * 0.08, 0.16 + (i % 2) * 0.06, 0.2, 0.015); RAMP.add(m); rubble.push(m); }
  }
  const CHUNK0 = V3(1.0, 5.28, 2.4), CH_LAND = 0.3;
  const fallT = Math.sqrt((CHUNK0.y + CHUNK0.x * 0.045 - CH_LAND) / 8);
  anims.push((t) => {
    rampCracks[0].set((t - 15.45) / 1.1);
    rampCracks[1].set((t - 16.0) / 0.5);
    rampCracks[2].set((t - 16.2) / 0.75);
    rampCracks[3].set((t - 16.45) / 0.5);
    const dt = Math.max(0, t - W.crumble), landed = dt >= fallT, f = Math.min(dt, fallT);
    chunk.position.set(CHUNK0.x - 0.15 * f, CHUNK0.y - 8 * f * f, CHUNK0.z + 0.2 * f);
    chunk.rotation.set(1.3 * f, 0, -(landed ? 0.045 + 0.2 : 0.5 * f));
    const lt = dt - fallT;
    rampDust.forEach((d, i) => {
      d.visible = lt > 0 && lt < 1.1;
      if (!d.visible) return;
      const a = (i / 8) * TAU;
      d.position.set(0.9 + Math.cos(a) * (0.5 + lt * 1.1), 0.25 + lt * 0.5 + 0.2 * Math.sin(i), 2.4 + Math.sin(a) * 0.5 * (0.5 + lt));
      d.scale.setScalar((0.6 + lt * 1.5) * (1 - lt / 1.1) + 0.01);
    });
    rubble.forEach((m, i) => {
      const u = Math.max(0, lt), a = (i / 5) * TAU + 0.6, d = Math.min(u, 0.45);
      m.visible = lt > 0;
      m.position.set(0.9 + Math.cos(a) * (0.5 + d * 2.2), Math.max(0.09, 0.3 + 2.4 * d - 9 * d * d), 2.5 + Math.abs(Math.sin(a)) * (0.3 + d * 1.2));
      m.rotation.set(d * 7 + i, d * 5, i);
    });
  });
  multi(RAMP, workerSets, 0.9, 0, 2.3, -0.2, (t, c) => {
    const j = smooth((t - W.crumble + 0.05) / 0.4), hop = Math.sin(Math.PI * clamp01((t - W.crumble + 0.05) / 0.4));
    c.g.position.set(lerp(0.9, 2.25, j), 0.35 * hop, lerp(2.3, 2.7, j));
    const look = smooth((t - 16.2) / 0.4);
    c.pose({ hip: 0.008 * Math.sin(t * 2.5), lean: lerp(0, -0.12, j), head: lerp(0.02, -0.16, look) + 0.1 * j,
      armR: j > 0.05 ? { x: 0.5, y: 1.45, bend: 1 } : { hang: 0.12 }, armL: j > 0.05 ? { x: -0.5, y: 1.5, bend: -1 } : look > 0.5 ? { x: -0.4, y: 1.5, bend: -1 } : { hang: -0.12 },
      legs: hop > 0.05 ? { L: { x: -0.12, y: 0.1 * hop }, R: { x: 0.14, y: 0.16 * hop } } : null,
      mouth: j > 0.05 ? 'open' : look > 0.5 ? 'o' : 'smile', blink: false });
  }, (t) => (t > 16.3 ? 1 : 0));

  // =============================================================================
  // THE RUIN FIELD (x = 320)
  // =============================================================================
  const RUIN = place('ruins', 320);
  const RW = [ // x, z (front face), w, h, depth, stamp y, stamp width, seed
    { x: -1.35, z: 0.5, w: 2.7, h: 2.75, d: 0.7, sy: 1.85, sw: 1.55, seed: 3 },
    { x: 1.05, z: -2.25, w: 3.3, h: 3.5, d: 0.8, sy: 2.3, sw: 2.0, seed: 5 },
    { x: -0.7, z: -5.75, w: 5.0, h: 5.0, d: 0.9, sy: 3.45, sw: 2.7, seed: 9 },
  ];
  const stamps = [];
  {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 140), toonMap(meadowTex('#7fb552', 7, [22, 14])));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -10); ground.receiveShadow = true;
    RUIN.add(ground);
    const B = new Batch();
    for (const [dx, dz, r] of [[-70, -95, 48], [-15, -104, 56], [45, -98, 50]]) B.sph('#b9d3a6', r, dx, -r * 0.78, dz, { ws: 16, hs: 9 });
    for (const [dx, dz, r] of [[-45, -60, 30], [20, -64, 34]]) B.sph('#98c47c', r, dx, -r * 0.74, dz, { ws: 16, hs: 9 });
    RW.forEach((q, k) => {
      const pts = jagged(q.w, q.h, q.seed, 6 + k);
      shapeWall(B, lumpy, pts, q.d, q.x, q.z, k === 2 ? [{ x: 1.55, y: 0.5, w: 1.1, h: 1.5 }] : []);
      // what is left of the brick facing, and fallen blocks
      for (let i = 0; i < 2 + k; i++) tbox(B, brick, q.w * (0.5 - i * 0.12), 0.34, 0.12, q.x - q.w / 2 + (q.w * (0.5 - i * 0.12)) / 2, 0.17 + i * 0.34, q.z + 0.06, 1, { hull: 0.015, uo: i * 0.4 });
      const r = rng(q.seed * 7);
      let n = 0;
      while (n < 12 + k * 6) {
        const x = (r() - 0.5) * (q.w - 0.3), y = 0.3 + r() * (q.h * 0.56 - 0.3);
        if (Math.abs(y - q.sy) < 0.38 && Math.abs(x) < q.sw / 2 + 0.1) continue;
        if (k === 2 && Math.abs(x - 1.55) < 0.7 && y < 2.7) continue;
        if (y < 0.34 * (2 + k) && x < 0.1) continue;
        addLump(B, q.x + x, y, q.z, (0.035 + r() * 0.03) * (1 + k * 0.35));
        n++;
      }
      for (let i = 0; i < 3; i++) B.sph('#a5a29a', 0.16 + r() * 0.14, q.x + (r() - 0.5) * (q.w + 1.2), 0.1, q.z + 0.5 + r() * 0.6, { sx: 1.3, sy: 0.7, sz: 1, hull: 0.02 });
    });
    // broken columns and a far wall
    for (const [x, z, h] of [[3.6, -4.2, 2.6], [-3.9, -3.4, 1.5], [4.4, -7.6, 4.2], [-4.6, -8.2, 3.4], [3.2, 0.2, 0.7]]) {
      B.cyl('#e3dccb', 0.3, 0.34, h, x, h / 2, z, { seg: 12, hull: 0.03 });
      B.box('#e3dccb', 0.86, 0.2, 0.86, x, 0.1, z, { hull: 0.02 });
    }
    B.cyl('#e3dccb', 0.3, 0.3, 1.6, -3.2, 0.3, 1.3, { rz: Math.PI / 2, ry: 0.5, seg: 12, hull: 0.03 });
    shapeWall(B, plainConc, jagged(9, 4.2, 31, 9), 0.9, 7.5, -12, [{ x: -1.5, y: 0.5, w: 1.6, h: 1.8 }, { x: 1.5, y: 0.5, w: 1.6, h: 1.8 }]);
    shapeWall(B, plainConc, jagged(6, 3.4, 37, 7), 0.9, -9.5, -11);
    for (const [x, z, h] of [[-7, -9, 7.4], [8.8, -6, 6.8], [-11, -14, 8]]) {
      B.cyl('#7a5a40', 0.12, 0.16, 1.0, x, 0.5, z, { seg: 7, hull: 0.02 });
      B.cyl('#2f6b45', 0.04, 0.95, h, x, 1.0 + h / 2, z, { seg: 9, hull: 0.04, noEdge: true });
    }
    for (const [x, z, s, h] of [[-5.6, -11, 71, 6.4], [3.4, -12.5, 72, 7.2], [10, -10, 73, 6], [-13, -7, 74, 5.6]]) canopyTree(RUIN, B, x, 0, z, { h, seed: s, leanX: ((s % 3) - 1) * 0.5, canopyScale: 4.6 });
    RUIN.add(B.build());
    foregroundCanopy(RUIN, -0.6, 7.0, 0.6, { scale: 5.2, seed: 81 });
    foregroundCanopy(RUIN, -3.6, 4.4, 2.2, { scale: 2.6, seed: 82, ry: 0.3 });
    RW.forEach((q, k) => {
      const s = plaque(['POOR MIXING'], q.sw, q.sw * 0.3, { bg: '#fff3e6', fg: '#d8312a', frame: '#d8312a', pad: 0.16 });
      s.position.set(q.x + (k === 2 ? -0.75 : 0), q.sy, q.z + 0.05);
      s.rotation.z = [-0.1, 0.08, -0.06][k];
      RUIN.add(s);
      stamps.push(s);
    });
  }
  anims.push((t) => stamps.forEach((s, k) => {
    const u = clamp01((t - [W.blamed, W.lazy, W.mixing][k] + 0.06) / 0.14);
    s.visible = u > 0;
    s.scale.setScalar(u >= 1 ? 1 + 0.06 * Math.exp(-(t - [W.blamed, W.lazy, W.mixing][k]) * 9) : lerp(2.2, 1, u));
  }));
  const clipboard = (c, x = -0.3) => {
    const cl = new THREE.Group(), b = new Batch();
    b.box(toonMap(woodTex('#b98a54', 3, 1)), 0.26, 0.34, 0.02, 0, 0, 0, { hull: 0.012 });
    b.box('#fbf6e6', 0.22, 0.28, 0.012, 0, -0.01, 0.012, { noEdge: true });
    b.box('#8a8f92', 0.1, 0.035, 0.03, 0, 0.16, 0.012, { noEdge: true });
    cl.add(b.build({ cast: false }));
    cl.position.set(x, 0.95, 0.05); cl.rotation.z = x < 0 ? 0.12 : -0.12;
    c.body.add(cl);
  };
  [[0.5, 0.95, -0.25], [2.25, -1.3, -0.2], [2.45, -5.2, -0.2]].forEach(([x, z, yaw], k) => {
    const at = [W.blamed, W.lazy, W.mixing][k];
    const c = regChar(RUIN, sciSets[k], x, 0, z, yaw, (t, cc) => {
      const pt = smooth((t - at + 0.3) / 0.25), write = Math.sin(t * 11 + k) * 0.03 * (1 - pt), shake = t > at ? Math.sin((t - at) * 14) * 0.08 * Math.exp(-(t - at) * 2) : 0;
      const side = k === 1 ? 1 : -1; // which way the wall is
      cc.pose({ hip: 0.008 * Math.sin(t * 2.3 + k), lean: -0.04 * side, head: 0.1 * side * (1 - pt) + shake,
        armR: side > 0 ? { x: lerp(0.1 + write, 0.6, pt), y: lerp(1.0 + Math.abs(write), 1.45, pt), bend: 1 } : { x: 0.26, y: 0.95, bend: 1 },
        armL: side < 0 ? { x: lerp(-0.1 - write, -0.6, pt), y: lerp(1.0 + Math.abs(write), 1.45, pt), bend: -1 } : { x: -0.26, y: 0.95, bend: -1 },
        mouth: pt > 0.5 ? 'open' : 'smile', blink: blink(t + k, 2.7, 1.1) });
    });
    clipboard(c, k === 1 ? -0.28 : 0.28);
  });

  // =============================================================================
  // THE LAB (x = 400)
  // =============================================================================
  const LABG = place('lab', 400);
  let mitPlate = null, trayChunk = null, scanBeam = null, hotLump = null, hotHalo = null, heatBar = null, qCard = null;
  const SCX = 3.4, SCZ = -2.3; // scanner
  {
    const B = new Batch();
    const wall = toon('#e3ecef'), trim = toon('#2f8f8c'), cab = toon('#eef3f5'), top = toon('#3d4a5a'), steel = toon('#aab4bd');
    tbox(B, toonMap(tileTex('#e9eef0', '#d3dde2', 4, 'labfloor')), 19, 0.2, 10, 2.5, -0.1, 0.5, 2, { noEdge: true });
    B.box(wall, 19, 5.5, 0.3, 2.5, 2.75, -4.15, { noEdge: true });
    B.box(wall, 0.3, 5.5, 10, -7.0, 2.75, 0.5, { noEdge: true });
    B.box(wall, 0.3, 5.5, 10, 12.0, 2.75, 0.5, { noEdge: true });
    B.box(toon('#f4f7f8'), 19, 0.2, 10, 2.5, 5.5, 0.5, { noEdge: true });
    B.box(trim, 19, 0.16, 0.06, 2.5, 1.0, -3.97, { noEdge: true });
    B.box(trim, 19, 0.3, 0.08, 2.5, 0.15, -3.96, { noEdge: true });
    for (const x of [-3, 3.4, 8.9]) { B.box(flat('#ffffff'), 2.4, 0.06, 0.7, x, 5.37, -1.2, { noEdge: true }); B.box(steel, 2.6, 0.1, 0.9, x, 5.4, -1.2, { hull: 0.012 }); }
    // the big window (shot 8: the chunk is held up to its light)
    const winT = once('labwin', () => tex(640, 512, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#6fbcf0'); gr.addColorStop(0.7, '#d9f1ff'); gr.addColorStop(1, '#f4fbff');
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      const r = rng(15);
      c.fillStyle = 'rgba(255,255,255,0.9)';
      for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(r() * w, 60 + r() * 150, 60 + r() * 60, 16 + r() * 10, 0, 0, TAU); c.fill(); }
      for (let i = 0; i < 6; i++) { c.fillStyle = ['#c9a48c', '#b9c4cf', '#d9b79a'][i % 3]; const bw = 70 + r() * 60, bh = 90 + r() * 120; c.fillRect(i * 110 - 10, h - bh - 40, bw, bh); }
      for (let i = 0; i < 9; i++) { c.fillStyle = ['#3d8a4a', '#2f6b45', '#8ec442'][i % 3]; c.beginPath(); c.arc(i * 80 + r() * 30, h - 30 - r() * 40, 60 + r() * 30, 0, TAU); c.fill(); }
    }));
    B.plane(new THREE.MeshBasicMaterial({ map: winT }), 3.9, 3.1, -0.9, 2.95, -3.99);
    for (const dx of [-1.95, -0.65, 0.65, 1.95]) B.box(cab, 0.1, 3.2, 0.14, -0.9 + dx, 2.95, -3.93, { hull: 0.012 });
    for (const y of [1.4, 2.95, 4.5]) B.box(cab, 4.0, 0.1, 0.14, -0.9, y, -3.93, { hull: 0.012 });
    B.box(cab, 4.2, 0.1, 0.4, -0.9, 1.34, -3.82, { hull: 0.012 });
    // the door under the MIT plate
    B.box('#5d7f9a', 1.35, 2.5, 0.1, -5.1, 1.25, -3.95, { hull: 0.02 });
    B.box('#b9d7e4', 0.5, 0.8, 0.02, -5.1, 1.8, -3.89, { hull: 0.012 });
    B.sph('#e0b354', 0.06, -4.6, 1.15, -3.86, { hull: 0.01 });
    B.box(cab, 1.6, 0.12, 0.14, -5.1, 2.58, -3.93, { noEdge: true });
    // high bench with the Pantheon model
    B.box(top, 2.0, 0.08, 0.9, -0.7, 1.05, -2.5, { hull: 0.02 });
    B.box(cab, 1.9, 1.0, 0.8, -0.7, 0.5, -2.5, { hull: 0.02 });
    for (const dx of [-0.48, 0.48]) { B.box(toon('#dfe6ea'), 0.82, 0.74, 0.02, -0.7 + dx, 0.52, -2.09, { noEdge: true }); B.sph('#8a9299', 0.035, -0.7 + dx, 0.75, -2.07); }
    miniPantheon(B, -0.55, 1.09, -2.55, 1.35);
    for (let i = 0; i < 3; i++) B.box(['#b5452f', '#3f6f93', '#e0b354'][i], 0.36, 0.07, 0.26, -1.35, 1.125 + i * 0.07, -2.45, { ry: (i - 1) * 0.15, hull: 0.008, noEdge: true });
    // shelves of bottles on the back wall
    for (const [x0, y] of [[-6.2, 4.4], [1.7, 4.3], [6.6, 4.45], [9.7, 4.45]]) {
      B.box(steel, 2.2, 0.06, 0.36, x0 + 1.0, y, -3.8, { hull: 0.012 });
      for (let i = 0; i < 6; i++) { const c = ['#3fa9e0', '#62a35a', '#e0568a', '#f5be32', '#8a6ad0', '#f08a2e'][i]; B.cyl(c, 0.07, 0.11, 0.3 + (i % 3) * 0.07, x0 + 0.15 + i * 0.34, y + 0.18 + (i % 3) * 0.035, -3.8, { seg: 10, hull: 0.012 }); }
    }
    // pendant lamps, so the upper part of the frame is not a bare wall
    for (const x of [-2.9, 1.1, 5.7, 11.0]) {
      B.cyl(flat(INK), 0.012, 0.012, 0.75, x, 5.05, -2.2, { seg: 5, noEdge: true });
      B.cyl('#2f8f8c', 0.1, 0.42, 0.3, x, 4.58, -2.2, { seg: 16, hull: 0.02 });
      B.sph(flat('#fff6d2'), 0.13, x, 4.44, -2.2, {});
    }
    // the scanner: cabinet, tray, column, arm and head, screen
    B.box(cab, 1.7, 1.25, 1.1, SCX, 0.625, SCZ, { hull: 0.025 });
    B.box(top, 1.5, 0.5, 0.02, SCX, 0.7, SCZ + 0.56, { noEdge: true });
    for (let i = 0; i < 4; i++) B.box(flat(['#62d96a', '#f5be32', '#e8392c', '#3fa9e0'][i]), 0.12, 0.08, 0.02, SCX - 0.5 + i * 0.22, 0.82, SCZ + 0.575, { noEdge: true });
    B.box(top, 1.0, 0.25, 0.75, SCX, 1.375, SCZ, { hull: 0.02 });
    B.box(steel, 0.3, 4.7, 0.3, SCX, 2.35, SCZ - 0.72, { hull: 0.02 });
    B.box(steel, 0.24, 0.2, 0.9, SCX, 2.78, SCZ - 0.3, { hull: 0.02 });
    B.cyl(top, 0.2, 0.3, 0.3, SCX, 2.6, SCZ, { seg: 14, hull: 0.02 });
    B.box(top, 1.75, 1.2, 0.12, SCX, 3.5, SCZ - 0.5, { hull: 0.025 });
    const scrT = once('scr', () => tex(640, 410, (c, w, h) => {
      c.fillStyle = '#10243c'; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(126,192,232,0.22)'; c.lineWidth = 2;
      for (let x = 20; x < w; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
      for (let y = 20; y < h; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      const r = rng(3);
      c.fillStyle = '#8f9498'; c.strokeStyle = '#d6f0ff'; c.lineWidth = 5;
      c.beginPath();
      for (let k = 0; k < 11; k++) { const a = (k / 11) * TAU, rr = 150 + r() * 34; c.lineTo(270 + Math.cos(a) * rr * 1.25, 205 + Math.sin(a) * rr); }
      c.closePath(); c.fill(); c.stroke();
      for (let i = 0; i < 40; i++) { const a = r() * TAU, d = r() * 150; if (d < 62) continue; c.fillStyle = ['#737a80', '#a9a08c', '#666d75'][i % 3]; c.beginPath(); c.arc(270 + Math.cos(a) * d * 1.2, 205 + Math.sin(a) * d * 0.95, 6 + r() * 9, 0, TAU); c.fill(); }
      c.strokeStyle = '#d6f0ff'; c.lineWidth = 4; c.strokeRect(556, 60, 44, 290);
    }));
    B.plane(new THREE.MeshBasicMaterial({ map: scrT }), 1.6, 1.025, SCX, 3.5, SCZ - 0.435);
    // the bench for the two samples
    B.box(top, 4.0, 0.08, 1.0, 8.9, 0.75, -3.3, { hull: 0.02 });
    B.box(cab, 3.9, 0.71, 0.9, 8.9, 0.355, -3.3, { hull: 0.02 });
    for (let i = 0; i < 4; i++) { B.box(toon('#dfe6ea'), 0.86, 0.5, 0.02, 7.45 + i * 0.97, 0.37, -2.84, { noEdge: true }); B.sph('#8a9299', 0.035, 7.45 + i * 0.97, 0.52, -2.82); }
    // foreground: stools and a trolley, soft in the bokeh
    for (const [x, z] of [[-4.6, 0.6], [5.6, 0.2], [11.5, 1.6]]) { B.cyl(top, 0.24, 0.24, 0.07, x, 0.74, z, { seg: 14, hull: 0.015 }); B.cyl(steel, 0.03, 0.03, 0.72, x, 0.36, z, { seg: 6 }); B.cyl(steel, 0.22, 0.24, 0.04, x, 0.02, z, { seg: 12 }); }
    LABG.add(B.build({ cast: false }));
    mitPlate = plaque(['MIT'], 1.7, 0.66, { bg: '#f3e8cc', fg: '#8a2f24', frame: INK, pad: 0.12 });
    mitPlate.position.set(-5.1, 3.08, -3.9);
    LABG.add(mitPlate);
    // scanner parts that move
    trayChunk = makeChunk(1.15);
    trayChunk.position.set(SCX, 1.69, SCZ);
    LABG.add(trayChunk);
    const pr = plaque(['PRIVERNUM'], 1.02, 0.3, { bg: '#fbf6e6', pad: 0.12 });
    pr.position.set(SCX, 1.42, SCZ + 0.6); pr.rotation.x = -0.12;
    LABG.add(pr);
    scanBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.34, 0.82, 16, 1, true), glass('#8fe8ff', 0.38));
    scanBeam.position.set(SCX, 2.04, SCZ);
    LABG.add(scanBeam);
    hotHalo = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), glass('#ff8a2a', 0.5));
    hotHalo.position.set(SCX - 0.125, 3.5, SCZ - 0.43);
    hotLump = new THREE.Mesh(new THREE.CircleGeometry(0.15, 9), new THREE.MeshBasicMaterial({ color: '#fffdf2' }));
    hotLump.position.set(SCX - 0.125, 3.5, SCZ - 0.425);
    heatBar = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 0.7), new THREE.MeshBasicMaterial({ color: '#ff5a2a' }));
    heatBar.geometry.translate(0, 0.35, 0);
    heatBar.position.set(SCX + 0.645, 3.14, SCZ - 0.43);
    LABG.add(hotHalo, hotLump, heatBar);
    qCard = new THREE.Group();
    const face = plaque(['QUICKLIME'], 1.6, 0.5, { bg: '#f5be32', pad: 0.12 });
    const back = plaque(['? ? ?'], 1.6, 0.5, { bg: '#e3ecef', fg: '#8a9299', pad: 0.2 });
    back.rotation.x = Math.PI; back.position.z = -0.03;
    qCard.add(face, back);
    qCard.position.set(SCX, 4.5, SCZ - 0.45);
    LABG.add(qCard);
  }
  const cWhite = new THREE.Color('#fffdf2'), cHot = new THREE.Color('#ff7a1a');
  anims.push((t) => {
    show(mitPlate, pop((t - W.mit + 0.1) / 0.25));
    trayChunk.visible = t > 41.25;
    scanBeam.visible = t > 41.5 && t < W.pointed;
    scanBeam.material.opacity = 0.28 + 0.14 * Math.sin(t * 14);
    scanBeam.rotation.y = t * 2;
    const hot = smooth((t - W.great + 0.1) / 0.4);
    hotLump.material.color.copy(cWhite).lerp(cHot, hot);
    hotLump.scale.setScalar(1 + 0.08 * hot * Math.sin(t * 9));
    hotHalo.visible = hot > 0.02;
    hotHalo.scale.setScalar(hot * (1.5 + 0.25 * Math.sin(t * 6)));
    heatBar.scale.y = 0.12 + 0.88 * hot;
    const flip = smooth((t - W.quicklime + 0.12) / 0.3);
    qCard.rotation.x = Math.PI * (1 - flip);
    qCard.scale.setScalar(1 + 0.12 * Math.sin(Math.PI * flip));
  });

  // ---- the two cracked cylinders ----
  const CRACK = [[0.03, 2.5], [-0.03, 2.38], [0.05, 2.26], [-0.02, 2.14], [0.04, 2.02], [-0.04, 1.9], [0.02, 1.8], [0.0, 1.7]];
  const waterBlue = '#3fa9e0';
  function makeRig(x, lumps, text, bg) {
    const R = new THREE.Group();
    R.position.set(x, 0, -3.3);
    const b = new Batch(), steel = toon('#aab4bd');
    b.box(toon('#3d4a5a'), 0.8, 0.05, 0.6, 0, 0.815, 0, { hull: 0.012 });
    b.cyl(steel, 0.03, 0.03, 2.75, 0, 2.2, -0.36, { seg: 8, hull: 0.012 });
    b.add(new THREE.TorusGeometry(0.32, 0.03, 6, 24), steel, TM(0, 2.1, 0, { rx: Math.PI / 2 }));
    b.box(steel, 0.06, 0.06, 0.1, 0, 2.1, -0.34, { noEdge: true });
    b.cyl(steel, 0.025, 0.025, 0.24, 0, 2.62, 0, { seg: 6 });
    b.cyl(toon('#3d4a5a'), 0.23, 0.23, 0.05, 0, 3.1, 0, { seg: 16, hull: 0.012 });
    b.box(steel, 0.05, 0.05, 0.36, 0, 2.86, -0.2, { noEdge: true });
    R.add(b.build({ cast: false }));
    // the sample
    const geo = new THREE.CylinderGeometry(0.3, 0.3, 0.8, 26);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.94 + (lumps ? 0.1 : 0.4), uv.getY(i) * 0.4 + 0.2);
    const cyl = new THREE.Mesh(geo, plainConc);
    cyl.position.y = 2.1; cyl.castShadow = true;
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.315, 0.315, 0.83, 26), hullMat);
    hull.position.y = 2.1;
    R.add(cyl, hull);
    if (lumps) {
      const lb = new Batch(), r = rng(61);
      for (let i = 0; i < 13; i++) {
        const a = (r() - 0.5) * 2.0, y = 1.76 + r() * 0.68;
        if (Math.abs(a) < 0.2) continue;
        const m = new THREE.Matrix4().makeRotationY(a).multiply(TM(0, y, 0.3));
        lb.add(new THREE.CircleGeometry(0.04 + r() * 0.018, 8), lumpInk, m.clone().multiply(TM(0, 0, 0.003)));
        lb.add(new THREE.CircleGeometry(0.03 + r() * 0.015, 8), lumpWhite, m.clone().multiply(TM(0, 0, 0.006)));
      }
      R.add(lb.build({ cast: false }));
    }
    const crack = makeTrail(R, CRACK, 0.034, overlay(INK), 0.303);
    const wet = makeTrail(R, CRACK, 0.02, overlay(waterBlue, { polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 0.306);
    const seal = makeTrail(R, [...CRACK].reverse(), 0.03, overlay('#fffdf2', { polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), 0.309);
    // feed tank above, stream below, beaker
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.36, 18), glass('#cfeefc', 0.35));
    tank.position.y = 2.9;
    const tankW = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.26, 18), new THREE.MeshBasicMaterial({ color: waterBlue }));
    tankW.geometry.translate(0, 0.13, 0); tankW.position.y = 2.74;
    const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 10), new THREE.MeshBasicMaterial({ color: waterBlue }));
    stream.geometry.translate(0, -0.5, 0); stream.position.set(0, 1.7, 0.14);
    const beaker = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.25, 0.56, 20, 1, true), glass('#d9f1fb', 0.4));
    beaker.position.set(0, 1.12, 0.14);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.014, 6, 24), flat(INK));
    rim.rotation.x = Math.PI / 2; rim.position.set(0, 1.4, 0.14);
    const foot = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.014, 6, 24), flat(INK));
    foot.rotation.x = Math.PI / 2; foot.position.set(0, 0.845, 0.14);
    const level = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.235, 1, 20), new THREE.MeshBasicMaterial({ color: '#58b8ea' }));
    level.geometry.translate(0, 0.5, 0); level.position.set(0, 0.845, 0.14);
    const drips = [0, 1].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: waterBlue })); d.visible = false; R.add(d); return d; });
    R.add(tankW, level, stream, tank, beaker, rim, foot);
    const lab = plaque([text], 1.36, 0.42, { bg, pad: 0.14 });
    lab.position.set(0, 3.55, -0.3);
    R.add(lab);
    LABG.add(R);
    return { R, crack, wet, seal, tankW, stream, level, drips, lab, beaker };
  }
  const rigA = makeRig(8.0, true, 'WITH LUMPS', '#f5be32'), rigB = makeRig(10.2, false, 'NO LUMPS', '#fbf6e6');
  // rig B overflows: water down the beaker, a pool on the bench, drops off the edge
  const spill = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.265, 0.56, 20, 1, true), glass('#58b8ea', 0.75));
  spill.geometry.translate(0, -0.28, 0);
  spill.position.set(0, 1.4, 0.14);
  rigB.R.add(spill);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), overlay('#58b8ea'));
  pool.rotation.x = -Math.PI / 2; pool.position.set(10.2, 0.795, -3.1);
  LABG.add(pool);
  const edgeDrops = [0, 1, 2].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: waterBlue })); LABG.add(d); return d; });
  // the calendar: pages flip, no day numbers
  const calPage = new THREE.Group();
  {
    const cal = new THREE.Group(), b = new Batch();
    b.box('#fbf6e6', 0.7, 0.86, 0.03, 0, 0, 0, { hull: 0.015 });
    b.box(flat('#d8402f'), 0.7, 0.2, 0.012, 0, 0.33, 0.018, { noEdge: true });
    for (const dx of [-0.2, 0.2]) b.cyl('#8a9299', 0.03, 0.03, 0.05, dx, 0.44, 0.03, { rx: Math.PI / 2, seg: 8 });
    cal.add(b.build({ cast: false }));
    const pageT = once('calpage', () => tex(256, 256, (c, w, h) => {
      c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(43,35,44,0.5)'; c.lineWidth = 4;
      for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) c.strokeRect(22 + i * 43, 26 + j * 54, 34, 42);
      c.strokeStyle = '#d8402f'; c.lineWidth = 7; c.beginPath(); c.moveTo(30, 40); c.lineTo(48, 60); c.moveTo(48, 40); c.lineTo(30, 60); c.stroke();
    }));
    const under = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.6), new THREE.MeshBasicMaterial({ map: pageT }));
    under.position.set(0, -0.1, 0.018);
    cal.add(under);
    const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.6), new THREE.MeshBasicMaterial({ map: pageT, side: THREE.DoubleSide }));
    pg.position.y = -0.3;
    calPage.add(pg);
    calPage.position.set(0, 0.2, 0.024);
    cal.add(calPage);
    cal.position.set(8.9, 2.75, -3.97);
    LABG.add(cal);
  }
  const FLIPS = 7, FLIP0 = W.within - 0.05, FLIPD = (W.sealed - 0.1 - FLIP0) / FLIPS;
  anims.push((t) => {
    for (const [rig, isA] of [[rigA, true], [rigB, false]]) {
      rig.crack.set((t - W.cracked + 0.05) / 0.22);
      const flow = smooth((t - W.water + 0.1) / 0.4);
      const heal = isA ? smooth((t - W.sealed + 0.5) / 0.75) : 0; // crystal closes the crack bottom-up
      const dry = isA ? smooth((t - W.sealed + 0.2) / (W.stopped - W.sealed + 0.15)) : 0; // the stream thins and stops on "stopped"
      rig.wet.set(flow * 1.2);
      rig.seal.set(heal);
      const q = flow * (1 - dry); // flow rate 0..1
      // level: integral of the flow
      const tEnd = isA ? Math.min(t, W.stopped) : t;
      const filled = Math.max(0, tEnd - W.water) * (isA ? 0.085 : 0.105);
      const lv = Math.min(0.55, 0.05 + filled);
      rig.level.scale.y = lv;
      rig.stream.visible = q > 0.03;
      rig.stream.scale.set(q * (1 + 0.12 * Math.sin(t * 30)), 1.7 - 0.845 - lv, q);
      rig.tankW.scale.y = Math.max(0.15, 1 - 0.1 * Math.max(0, tEnd - W.water));
      rig.drips.forEach((d, i) => {
        const on = isA && dry > 0.55 && t < W.stopped + 0.05, ph = ((t * 3.2 + i * 0.5) % 1);
        d.visible = on;
        d.position.set(0, 1.7 - ph * (1.7 - 0.845 - lv), 0.14);
      });
      show(rig.lab, pop((t - (isA ? W.lumpy - 0.25 : W.lumpy + 0.1)) / 0.25));
    }
    const over = clamp01((t - W.kept + 0.05) / 0.5);
    spill.visible = over > 0.01;
    spill.scale.y = Math.max(0.01, over);
    show(pool, smooth((t - W.kept - 0.15) / 0.7));
    pool.rotation.x = -Math.PI / 2;
    edgeDrops.forEach((d, i) => {
      const dt = t - W.leaking + 0.1 - i * 0.13, ph = dt > 0 ? (dt * 2.2) % 1 : -1;
      d.visible = ph >= 0;
      d.position.set(10.02 + i * 0.18, 0.75 - ph * ph * 0.75, -2.77);
    });
    // calendar
    const f = (t - FLIP0) / FLIPD, k = Math.floor(f), u = f - k;
    const flipping = f >= 0 && k < FLIPS;
    calPage.visible = flipping;
    calPage.rotation.x = flipping ? -Math.PI * 0.95 * smooth(u * 1.15) : 0;
  });
  // the researcher (generic pill person in a lab coat) and his assistant
  const resPos = (t) => {
    const a = smooth((t - 40.05) / 1.3), b = smooth((t - 48.5) / 1.4);
    return { x: lerp(lerp(-2.3, 1.7, a), 7.1, b), z: lerp(lerp(-1.4, -1.9, a), -2.3, b) + 1.0 * Math.sin(Math.PI * b), walking: (a > 0 && a < 1) || (b > 0 && b < 1), zone: b >= 1 ? 3 : a >= 1 ? 2 : 1 };
  };
  const resFn = (t, c) => {
    const p = resPos(t);
    c.g.position.set(p.x, 0, p.z);
    c.userData.chunk.visible = t < 40.95;
    if (p.walking) {
      const wp = walkPose(t * 2.8);
      if (t < 40.95) wp.armR = { x: 0.38, y: 1.12, bend: 1 };
      c.userData.chunk.position.set(0.4, 1.14, 0.06);
      c.pose({ ...wp, mouth: 'smile', blink: false });
      return true;
    }
    if (p.zone === 1) {
      const up = smooth((t - 34.9) / 0.6), q = smooth((t - W.why + 0.2) / 0.4);
      c.userData.chunk.position.set(0.44, lerp(1.25, 1.62, up) + 0.03 * q, 0.06);
      c.pose({ hip: 0.008 * Math.sin(t * 2.4), lean: -0.03, head: lerp(0, -0.14, up) + 0.2 * q * Math.sin((t - W.why) * 2.2),
        armR: { x: 0.42, y: lerp(1.2, 1.58, up) + 0.03 * q, bend: 1 }, armL: q > 0.5 ? { x: -0.18, y: 1.32, bend: -1 } : { hang: -0.12 },
        mouth: q > 0.5 ? 'o' : 'smile', blink: blink(t, 3.1, 1.4) });
      return true;
    }
    if (p.zone === 2) {
      const pt = smooth((t - W.great + 0.3) / 0.3);
      c.pose({ hip: 0.008 * Math.sin(t * 2.4), lean: -0.04, head: -0.12 - 0.06 * pt, armR: { x: lerp(0.4, 0.58, pt), y: lerp(1.05, 1.6, pt), bend: 1 }, armL: { hang: -0.12 },
        mouth: pt > 0.5 ? 'open' : 'smile', blink: pt < 0.5 && blink(t, 2.9, 1.3) });
      return true;
    }
    const joy = smooth((t - W.stopped + 0.1) / 0.3), wait = Math.sin(t * 2.2) * 0.02;
    c.pose({ hip: 0.008 * Math.sin(t * 2.4) + 0.03 * joy * Math.abs(Math.sin(t * 8)), lean: -0.05, head: -0.12,
      armR: { x: lerp(0.36, 0.45, joy), y: lerp(0.95 + wait, 1.72, joy), bend: 1 }, armL: joy > 0.3 ? { x: -0.42, y: 1.68, bend: -1 } : { x: -0.32, y: 0.93, bend: -1 },
      mouth: joy > 0.5 ? 'grin' : t > W.sealed ? 'o' : 'smile', blink: blink(t, 2.9, 1.3) });
    return true;
  };
  multi(LABG, resSets, -2.3, 0, -1.4, 0, resFn, (t) => (t > W.stopped - 0.1 ? 2 : (t > W.great - 0.2 && t < 48.5) || (t > W.sealed - 0.2) ? 1 : 0), (c) => {
    c.userData = { chunk: makeChunk(0.9) };
    c.body.add(c.userData.chunk);
  });
  const asstFn = (t, c) => {
    const b = smooth((t - 48.6) / 1.5);
    c.g.position.set(lerp(5.15, 11.25, b), 0, lerp(-1.9, -2.7, b) + 0.8 * Math.sin(Math.PI * b));
    if (b > 0 && b < 1) { c.pose({ ...walkPose(t * 2.8), mouth: 'smile', blink: false }); return true; }
    const alarm = smooth((t - W.kept) / 0.3);
    c.pose({ hip: 0.008 * Math.sin(t * 2.2 + 1) + 0.03 * alarm * Math.abs(Math.sin(t * 9)), lean: 0.04, head: 0.12,
      armL: alarm > 0.3 ? { x: -0.5, y: 1.6, bend: -1 } : { x: -0.28, y: 1.0 + 0.02 * Math.sin(t * 9), bend: -1 }, armR: alarm > 0.3 ? { x: 0.42, y: 1.62, bend: 1 } : { x: 0.24, y: 0.98, bend: 1 },
      mouth: alarm > 0.3 ? 'open' : 'smile', blink: alarm < 0.3 && blink(t, 2.5, 1.0) });
    return true;
  };
  multi(LABG, asstSets, 5.15, 0, -1.9, 0, asstFn, (t) => (t > W.kept - 0.1 ? 1 : 0));

  // =============================================================================
  // CUTAWAY: INSIDE THE WALL (x = 500)
  // =============================================================================
  const CUT = place('cutaway', 500);
  const CZ = -0.5, LUMP = [0.05, 3.9];
  const UP = [[0.5, 6.72], [0.2, 6.3], [0.55, 5.8], [0.15, 5.3], [0.4, 4.85], [0.1, 4.4], LUMP];
  const DOWN = [LUMP, [-0.1, 3.4], [0.25, 2.95], [-0.15, 2.45], [0.2, 1.95], [-0.1, 1.45], [0.15, 0.95], [0.0, 0.42]];
  let bigLump = null;
  const crystals = [], motes = [];
  {
    const B = new Batch();
    const macro = once('macro', () => tex(1024, 1640, (c, w, h) => {
      const r = rng(88);
      c.fillStyle = '#a9a8a2'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) { c.fillStyle = ['rgba(214,210,198,0.35)', 'rgba(120,118,116,0.2)', 'rgba(176,160,140,0.22)'][i % 3]; c.beginPath(); c.ellipse(r() * w, r() * h, 60 + r() * 160, 20 + r() * 50, (r() - 0.5) * 0.5, 0, TAU); c.fill(); }
      const stones = ['#8b8882', '#b8a48c', '#7d8187', '#a3836c', '#c2b9a8', '#93897c'];
      for (let i = 0; i < 120; i++) {
        const x = r() * w, y = r() * h, rad = 18 + r() * 44, n = 6 + Math.floor(r() * 3);
        if (Math.abs(x - w * 0.52) < 110) continue; // keep the crack's lane clear
        c.fillStyle = stones[Math.floor(r() * stones.length)]; c.strokeStyle = 'rgba(43,35,44,0.55)'; c.lineWidth = 4; c.lineJoin = 'round';
        c.beginPath();
        for (let k = 0; k < n; k++) { const a = (k / n) * TAU + r() * 0.4, rr = rad * (0.7 + r() * 0.45); c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8); }
        c.closePath(); c.fill(); c.stroke();
      }
      for (let i = 0; i < 900; i++) { c.fillStyle = r() < 0.5 ? 'rgba(70,66,70,0.3)' : 'rgba(236,232,220,0.4)'; c.fillRect(r() * w, r() * h, 3 + r() * 3, 3 + r() * 3); }
    }));
    B.box(toonMap(macro), 4.6, 7.4, 0.5, 0, 4.0, CZ - 0.25, { hull: 0.05 });
    B.box(toon('#1b3350'), 40, 0.2, 30, 0, -0.1, 4, { noEdge: true });
    B.box(toon('#1f3a5c'), 40, 18, 0.3, 0, 9, CZ - 1.2, { noEdge: true });
    for (const dx of [-4.4, 4.4]) { B.box('#2f4f78', 1.4, 0.9, 1.0, dx, 0.45, 0.6, { hull: 0.02 }); B.box('#345a86', 1.0, 0.7, 0.8, dx * 0.95, 1.25, 0.55, { ry: 0.3, hull: 0.02 }); }
    B.box(toon('#8f9498'), 5.0, 0.3, 0.9, 0, 0.15, CZ - 0.25, { hull: 0.03 });
    // the other lime lumps
    for (const [x, y, r] of [[-1.45, 5.35, 0.3], [1.5, 2.6, 0.34], [-1.35, 1.85, 0.27], [1.5, 5.75, 0.22], [-1.6, 3.5, 0.2], [1.75, 4.2, 0.16], [-0.9, 6.45, 0.15], [1.2, 0.95, 0.2]]) {
      B.add(new THREE.CircleGeometry(r + 0.03, 10), lumpInk, TM(x, y, CZ + 0.004, { rz: x * 3 }));
      B.add(new THREE.CircleGeometry(r, 10), lumpWhite, TM(x, y, CZ + 0.008, { rz: x * 3 }));
    }
    CUT.add(B.build({ cast: false }));
    const head = plaque(['INSIDE THE WALL'], 3.2, 0.6, { bg: '#f5be32', pad: 0.14 });
    head.position.set(0, 7.15, CZ + 0.06);
    CUT.add(head);
    bigLump = new THREE.Group();
    const a = new THREE.Mesh(new THREE.CircleGeometry(0.55, 11), lumpInk), b = new THREE.Mesh(new THREE.CircleGeometry(0.51, 11), lumpWhite);
    b.position.z = 0.004;
    bigLump.add(a, b);
    bigLump.position.set(LUMP[0], LUMP[1], CZ + 0.006);
    CUT.add(bigLump);
  }
  const zc = CZ + 0.014;
  const crackUp = makeTrail(CUT, UP, 0.13, overlay(INK, { polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), zc);
  const crackDown = makeTrail(CUT, DOWN, 0.13, overlay(INK, { polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), zc);
  const waterUp = makeTrail(CUT, UP, 0.085, overlay('#3fa9e0', { polygonOffsetFactor: -8, polygonOffsetUnits: -8 }), zc + 0.004);
  const milkDown = makeTrail(CUT, DOWN, 0.085, overlay('#d6eef6', { polygonOffsetFactor: -8, polygonOffsetUnits: -8 }), zc + 0.004);
  const cryUp = makeTrail(CUT, [...UP].reverse(), 0.09, overlay('#fffdf2', { polygonOffsetFactor: -10, polygonOffsetUnits: -10 }), zc + 0.008);
  const cryDown = makeTrail(CUT, DOWN, 0.09, overlay('#fffdf2', { polygonOffsetFactor: -10, polygonOffsetUnits: -10 }), zc + 0.008);
  {
    // crystal teeth along the crack, popping as the fill passes; lime motes carried off by the water
    const all = [...UP.slice(0, -1).reverse(), ...DOWN.slice(1)];
    const upLen = UP.length - 1;
    all.forEach(([x, y], i) => {
      const sh = new THREE.Shape();
      sh.moveTo(0, 0.14); sh.lineTo(0.07, 0); sh.lineTo(0, -0.14); sh.lineTo(-0.07, 0); sh.closePath();
      const cg = new THREE.Group();
      const a = new THREE.Mesh(new THREE.ShapeGeometry(sh), overlay(INK, { polygonOffsetFactor: -12, polygonOffsetUnits: -12 })), b = new THREE.Mesh(new THREE.ShapeGeometry(sh), overlay('#fffdf2', { polygonOffsetFactor: -14, polygonOffsetUnits: -14 }));
      a.scale.setScalar(1.3); b.position.z = 0.003;
      cg.add(a, b);
      cg.position.set(x, y, zc + 0.012);
      cg.rotation.z = 0.5 + i * 1.1;
      CUT.add(cg);
      // fraction of the fill at which this tooth pops (the fill runs both ways from the lump)
      crystals.push({ g: cg, at: i < upLen ? (i + 1) / upLen : (i - upLen + 1) / (DOWN.length - 1) });
    });
    for (let i = 0; i < 9; i++) {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.045, 7), overlay('#fffdf2', { polygonOffsetFactor: -12, polygonOffsetUnits: -12 }));
      CUT.add(m);
      motes.push(m);
    }
  }
  const along = (pts, u) => { // point at fraction u of a polyline
    const L = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); L.push(d); tot += d; }
    let d = clamp01(u) * tot;
    for (let i = 0; i < L.length; i++) { if (d <= L[i]) return [lerp(pts[i][0], pts[i + 1][0], d / L[i]), lerp(pts[i][1], pts[i + 1][1], d / L[i])]; d -= L[i]; }
    return pts[pts.length - 1];
  };
  anims.push((t) => {
    crackUp.set((t - W.crack) / (W.lump - W.crack));           // reaches the lump on "lump"
    crackDown.set((t - W.lump) / 0.4);
    waterUp.set((t - W.waterIn) / 0.8);                         // water gets in
    milkDown.set((t - W.dissolves + 0.05) / 0.75);              // and carries dissolved lime on down
    const dis = smooth((t - W.dissolves + 0.1) / 0.6), fill = clamp01((t - W.hardens) / (W.gap - W.hardens));
    bigLump.scale.setScalar((1 + 0.06 * Math.sin(Math.PI * clamp01((t - W.lump + 0.08) / 0.3))) * (1 - 0.14 * dis));
    bigLump.rotation.z = 0.05 * Math.sin(t * 1.3);
    cryUp.set(fill); cryDown.set(fill);
    crystals.forEach((c, i) => show(c.g, pop((t - (W.hardens + c.at * (W.gap - W.hardens))) / 0.2) * (0.8 + 0.3 * ((i * 7) % 3) / 2)));
    motes.forEach((m, i) => {
      const dt = t - W.dissolves + 0.05 - i * 0.07, u = dt / 0.9;
      m.visible = u > 0 && u < 1 && t < W.hardens;
      if (!m.visible) return;
      const [x, y] = along(DOWN, u * 0.8);
      m.position.set(x + 0.03 * Math.sin(i * 3 + t * 9), y, zc + 0.01);
      m.scale.setScalar(1 - 0.5 * u);
    });
  });
  const cutGlints = [[0.35, 4.3, 0.26], [-0.25, 2.5, 0.22], [0.45, 5.9, 0.2]].map(([x, y, s]) => sparkle(CUT, x, y, zc + 0.02, s));
  anims.push((t) => cutGlints.forEach((m, i) => {
    const u = pop((t - W.gap - 0.05 - i * 0.1) / 0.2);
    m.visible = u > 0.02;
    m.scale.setScalar(m.userData.s * u * (1 + 0.15 * Math.sin(t * 8 + i)));
  }));

  // ---- update ---------------------------------------------------------------------
  const camV = new THREE.Vector3();
  const ranges = [[SITE, -70, 50], [PAN, 50, 135], [DIN, 135, 205], [RAMP, 205, 280], [RUIN, 280, 360], [LABG, 360, 450], [CUT, 450, 560]];
  function update(t, camPos) {
    camV.copy(camPos);
    for (const [p, a, b] of ranges) p.visible = camPos.x > a && camPos.x < b;
    for (const f of anims) f(t);
    for (const { c, baseYaw, fn, parent } of chars) {
      if (!parent.visible) continue;
      if (fn) fn(t, c);
      c.face(camV, baseYaw);
    }
  }
  return { g, update };
}
