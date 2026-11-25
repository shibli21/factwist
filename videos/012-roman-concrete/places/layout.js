// 012 shared: helpers, textures, the people and the per-place actor bookkeeping, used by every place.
import * as THREE from 'three';
import {
  INK, rng, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, sandTex, meadowTex, waterTex, stoneTex,
  Batch, boxMesh, crate, canopyTree, foregroundCanopy, building, lampPost,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import timing from '../timing.json';

export const { W } = timing;

export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const lerp = (a, b, u) => a + (b - a) * u;
export const pop = (x) => { x = clamp01(x); return x <= 0 ? 0.0001 : smooth(x) * (1 + 0.3 * Math.sin(Math.PI * x)); };
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// keyframes [[t, v], ...] with eased steps
export function kf(t, K) {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], smooth((t - K[i][0]) / (K[i + 1][0] - K[i][0])));
  return K[K.length - 1][1];
}
export const show = (o, u) => { o.visible = u > 0.01; o.scale.setScalar(Math.max(u, 0.0001)); };

export function TM(x, y, z, o = {}) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0));
  return new THREE.Matrix4().compose(V3(x, y, z), q, V3(o.sx || o.s || 1, o.sy || o.s || 1, o.sz || o.s || 1));
}
export const _tc = new Map();
export const once = (k, f) => { if (!_tc.has(k)) _tc.set(k, f()); return _tc.get(k); };

// Batch merges by material, and three.js cannot merge indexed with non-indexed geometry (extrusions have no index)
export function indexed(geo) {
  if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i));
  return geo;
}
// thin overlay material that always wins the depth test against the surface it lies on
export const overlay = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...extra });
export const glass = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });

// ---- textures -----------------------------------------------------------------
// Roman concrete: grey mortar, small stones and (optionally) bright white lime lumps. One tile = 2 m.
export function concTex(key, o = {}) {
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
export function romanBrickTex(base = '#c8704c') {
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
export function tileTex(a, b, n, key) {
  return once('tile' + key, () => tex(512, 512, (c, w, h) => {
    const s = w / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * s, j * s, s, s); }
    c.strokeStyle = 'rgba(43,35,44,0.25)'; c.lineWidth = 3;
    for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.stroke(); c.beginPath(); c.moveTo(0, i * s); c.lineTo(w, i * s); c.stroke(); }
    wear(c, w, h, rng(5), { stains: 3, chips: 0, scratches: 0 });
  }, [1, 1]));
}
export const signMat = (lines, o = {}) => new THREE.MeshBasicMaterial({ map: signTex(lines, { worn: false, ...o }) });
// a framed label; origin at its centre, facing +z
export function plaque(lines, w, h, o = {}) {
  const { bg = '#fbf6e6', fg = INK, frame = INK, ...rest } = o;
  const p = new THREE.Group(), b = new Batch();
  b.box(flat(frame), w + 0.09, h + 0.09, 0.05, 0, 0, 0, { noEdge: true });
  b.plane(signMat(lines, { w: 1024, h: Math.max(96, Math.round((1024 * h) / w)), bg, fg, ...rest }), w, h, 0, 0, 0.031);
  p.add(b.build({ cast: false }));
  return p;
}

// ---- geometry helpers -----------------------------------------------------------
// a box whose texture tiles in metres (tile = metres per texture repeat) instead of stretching
export function tbox(B, mat, w, h, d, x, y, z, tile = 2, o = {}) {
  const geo = new THREE.BoxGeometry(w, h, d), uv = geo.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, (uv.getX(i) * dims[f][0]) / tile + (o.uo || 0), (uv.getY(i) * dims[f][1]) / tile + (o.vo || 0)); }
  const m = TM(x, y, z, o);
  if (!o.noEdge) B.edge(geo, m);
  B.add(geo, mat, m);
  if (o.hull) B.add(new THREE.BoxGeometry(w + 2 * o.hull, h + 2 * o.hull, d + 2 * o.hull, 4, 4, 4), hullMat, m);
}
// an extruded wall from an outline (x, y), front face at z; holes are arches { x, y, w, h }
export function shapeWall(B, mat, pts, depth, x, z, holes = [], tile = 2) {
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
export function jagged(w, h, seed, n = 7) {
  const r = rng(seed), pts = [[-w / 2, 0], [w / 2, 0]];
  for (let i = 0; i <= n; i++) pts.push([w / 2 - (i / n) * w + (i > 0 && i < n ? (r() - 0.5) * 0.25 : 0), h * (0.58 + 0.42 * r())]);
  return pts;
}
// outlined white lime lumps on a +z face (static)
export const lumpInk = overlay(INK), lumpWhite = overlay('#fffdf2', { polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
export function addLump(B, x, y, z, r, M = null) {
  const a = TM(x, y, z + 0.004), b = TM(x, y, z + 0.008);
  B.add(new THREE.CircleGeometry(r + 0.012, 9), lumpInk, M ? M.clone().multiply(a) : a);
  B.add(new THREE.CircleGeometry(r, 9), lumpWhite, M ? M.clone().multiply(b) : b);
}
// a lump that can pop in (animated)
export function lumpMesh(parent, x, y, z, r) {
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
export function makeTrail(parent, pts, width, mat, z) {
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
export function makePuffs(parent, n, color, size, hull = true) {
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
export function sparkle(parent, x, y, z, s) {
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
export function makeChunk(s = 1) {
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
export function miniPantheon(B, x, y, z, s) {
  B.cyl('#d9b98c', 0.32 * s, 0.32 * s, 0.3 * s, x, y + 0.15 * s, z, { hull: 0.012, seg: 18 });
  B.cyl('#cdbfa6', 0.3 * s, 0.335 * s, 0.05 * s, x, y + 0.325 * s, z, { seg: 18, hull: 0.01 });
  B.add(new THREE.SphereGeometry(0.29 * s, 18, 8, 0, TAU, 0, Math.PI / 2), toon('#b9bcc0'), TM(x, y + 0.35 * s, z, { sx: 1, sy: 0.75, sz: 1 }));
  B.add(new THREE.SphereGeometry(0.29 * s + 0.012, 18, 8, 0, TAU, 0, Math.PI / 2), hullMat, TM(x, y + 0.35 * s, z, { sx: 1, sy: 0.75, sz: 1 }));
  B.cyl(flat(INK), 0.05 * s, 0.05 * s, 0.012, x, y + 0.35 * s + 0.2175 * s, z, { noEdge: true, seg: 10 });
  B.box('#d9b98c', 0.36 * s, 0.3 * s, 0.14 * s, x, y + 0.15 * s, z + 0.33 * s, { hull: 0.01 });
  B.box('#efe6d0', 0.42 * s, 0.05 * s, 0.2 * s, x, y + 0.275 * s, z + 0.42 * s, { hull: 0.008 });
  for (let i = 0; i < 4; i++) B.cyl('#efe6d0', 0.02 * s, 0.02 * s, 0.25 * s, x + (i - 1.5) * 0.11 * s, y + 0.125 * s, z + 0.49 * s, { seg: 6, noEdge: true });
}


// The people (several faces each) and the shared concrete and brick materials.
export function makeShared() {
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
  return {
    builderSets, foremanSet, scholarSet, masonSet, touristSets, workerSets, sciSets, resSets, asstSets,
    lumpy, plainConc, brick,
  };
}

// One place: its group, the people in it and its animations. update(t, camPos) runs them.
export function makePlace(name) {
  const p = new THREE.Group(); p.name = name;
  const chars = [], anims = [];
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
  const camV = new THREE.Vector3();
  function update(t, camPos) {
    camV.copy(camPos);
    for (const f of anims) f(t);
    for (const { c, baseYaw, fn, parent } of chars) {
      if (!parent.visible) continue;
      if (fn) fn(t, c);
      c.face(camV, baseYaw);
    }
  }
  return { p, regChar, multi, blink, anims, update };
}
