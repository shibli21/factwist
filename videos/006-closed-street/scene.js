// World for 006-closed-street: "Why Closing a Road Makes Traffic Faster".
// Five places laid out along x:
//   x = 0    : 42nd Street, Manhattan — barrier, cabs, W 42 ST, EARTH DAY 1990 (shots 1-2)
//   x = 60   : the street beside it — cab driver, GRIDLOCK?, traffic that flows (shots 3-4)
//   x = 120  : Braess at his chalkboard (shot 5)
//   x = 180  : the tabletop model of the puzzle (shots 6-9, 11)
//   x = 240  : Seoul — the elevated highway comes down over the stream (shot 10)
import * as THREE from 'three';
import {
  INK, rng, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, plasterTex,
  Batch, boxMesh, building, lampPost, canopyTree, foregroundCanopy, stoneTex, ironTex, meadowTex, waterTex,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { W } from './camera.js';

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, u) => a + (b - a) * u;
const pop = (x) => { x = clamp01(x); return x <= 0 ? 0.0001 : smooth(x) * (1 + 0.3 * Math.sin(Math.PI * x)); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

function TM(x, y, z, o = {}) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0));
  const s = o.s || 1;
  return new THREE.Matrix4().compose(V3(x, y, z), q, V3(s, s, s));
}
const _tc = new Map();
const once = (k, f) => { if (!_tc.has(k)) _tc.set(k, f()); return _tc.get(k); };
const label = (lines, o = {}) => toonMap(signTex(lines, { worn: false, ...o }));

// ---- textures -------------------------------------------------------------------
function asphaltTex(seed, repeat) {
  return tex(512, 512, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#6f7480'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { c.fillStyle = ['rgba(150,156,168,0.35)', 'rgba(60,62,72,0.3)', 'rgba(120,124,136,0.35)'][i % 3]; c.beginPath(); c.ellipse(r() * w, r() * h, 30 + r() * 90, 8 + r() * 22, 0, 0, TAU); c.fill(); }
    wear(c, w, h, r, { stains: 6, chips: 6, scratches: 8 });
  }, repeat);
}
function pavingTex(seed, repeat) {
  return tex(512, 512, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#cfc8b8'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(90,84,80,0.5)'; c.lineWidth = 4;
    for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 128); c.lineTo(w, i * 128); c.stroke(); }
    wear(c, w, h, r, { stains: 5, chips: 5, scratches: 5 });
  }, repeat);
}
function stripeTex() {
  return once('stripe', () => tex(512, 64, (c, w, h) => {
    c.fillStyle = '#fbf6e6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#f0782a';
    for (let x = -64; x < w; x += 128) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 64, h); c.lineTo(x + 128, 0); c.lineTo(x + 64, 0); c.closePath(); c.fill(); }
  }));
}
function boardTex() {
  return once('board', () => tex(512, 512, (c, w, h) => {
    const r = rng(31);
    c.fillStyle = '#24483f'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { c.fillStyle = i % 2 ? 'rgba(220,240,230,0.06)' : 'rgba(10,25,20,0.12)'; c.beginPath(); c.ellipse(r() * w, r() * h, 40 + r() * 120, 10 + r() * 30, (r() - 0.5) * 0.6, 0, TAU); c.fill(); }
  }));
}
// Braess's network as a chalk drawing
function diagramTex() {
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
function dialTex() {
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
function carGroup(color, taxi = false) {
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
const CAR_COLORS = ['#f5c518', '#d8402f', '#3f7fb5', '#5aa66a', '#f5c518', '#e9e2d0', '#8a5aa8', '#f08a2e'];

// polyline with arc-length lookup (model roads and car routes)
function polyline(pts) {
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
function curvePts(ctrl, n = 28) {
  const c = new THREE.CatmullRomCurve3(ctrl.map(([x, z]) => V3(x, 0, z)));
  return c.getPoints(n).map((v) => [v.x, v.z]);
}
function roadStrip(B, mat, pts, w, y, M) {
  for (let i = 1; i < pts.length; i++) {
    const [x0, z0] = pts[i - 1], [x1, z1] = pts[i], len = Math.hypot(x1 - x0, z1 - z0);
    B.box(mat, w, 0.05, len + w * 0.5, (x0 + x1) / 2, y, (z0 + z1) / 2, { ry: Math.atan2(x1 - x0, z1 - z0), noEdge: true, M });
  }
}

// ---- main world builder -----------------------------------------------------------
export function buildWorld() {
  const g = new THREE.Group();
  const chars = [], anims = [];
  const place = (name) => { const p = new THREE.Group(); p.name = name; g.add(p); return p; };
  const regChar = (parent, c, x, y, z, baseYaw = 0, fn = null) => {
    c.g.position.set(x, y, z);
    parent.add(c.g);
    chars.push({ c, baseYaw, fn, parent });
    return c;
  };
  const tagMesh = (parent, lines, w, h, o = {}) => {
    const p = new THREE.Group(), b = new Batch();
    b.box(flat(INK), w + 0.1 * (o.k || 1), h + 0.1 * (o.k || 1), 0.05 * (o.k || 1), 0, 0, 0, { noEdge: true });
    b.plane(label(lines, { w: 900, h: Math.round(900 * h / w), bg: o.bg || '#f5be32', fg: o.fg || INK }), w, h, 0, 0, 0.03 * (o.k || 1));
    p.add(b.build({ cast: false }));
    parent.add(p);
    return p;
  };

  const workerA = makeSet({ skin: '#f0d0ae', hair: '#4a3020', jacket: '#f0782a', tie: '#f5e04a', hat: 'cap', hatColor: '#f5c518', eye: 'calm', look: 0.6, seed: 11 });
  const workerB = makeSet({ skin: '#c99872', hair: '#2e2622', jacket: '#f0782a', tie: '#f5e04a', hat: 'cap', hatColor: '#f5c518', eye: 'happy', look: -0.6, seed: 12 });
  const cabbieO = { skin: '#f3d6b8', hair: '#5a3c28', jacket: '#3f6f93', tie: '#e0a52e', hat: 'cap', hatColor: '#3a3440', pattern: 'stripes', look: 0.7, seed: 21 };
  const cabbieStern = makeSet({ ...cabbieO, eye: 'stern' }), cabbieWide = makeSet({ ...cabbieO, eye: 'wide' });
  const braessSet = makeSet({ skin: '#f6dfc6', hair: '#8a8580', jacket: '#6b5a48', tie: '#8c3b30', glasses: true, eye: 'smug', look: -0.5, seed: 31 });
  const strollA = makeSet({ skin: '#f5dcc0', hair: '#2a2226', jacket: '#d8607a', tie: '#fbf6e6', eye: 'happy', pattern: 'floral', look: 0.6, seed: 41 });
  const strollB = makeSet({ skin: '#f2d4b6', hair: '#2a2226', jacket: '#3f8f8a', tie: '#f5be32', eye: 'happy', look: -0.6, seed: 42 });

  // street canyon: road along z, kerbs, buildings both sides
  function canyon(P, cx, roadW, seed, zFar = -52) {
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

  // =============================================================================
  // PLACE 1 (x = 0): 42nd Street
  // =============================================================================
  const NY = place('ny');
  canyon(NY, 0, 8.4, 3);
  {
    const B = new Batch();
    lampPost(B, -4.7, 0.2, 0.7, 4.2);
    B.box(flat(INK), 1.66, 0.52, 0.05, -4.7 + 0.95, 3.35, 0.72, { noEdge: true });
    B.plane(label(['W 42 ST'], { w: 900, h: 270, bg: '#2f7a4a', fg: '#fbf6e6' }), 1.58, 0.45, -4.7 + 0.95, 3.35, 0.76);
    lampPost(B, 4.7, 0.2, -12, 4.2);
    // banner across the street
    B.box(flat(INK), 7.5, 1.36, 0.04, 0, 6.5, -5.0, { noEdge: true });
    B.plane(label(['EARTH DAY 1990'], { w: 1400, h: 250, bg: '#5aa66a', fg: '#fbf6e6' }), 7.36, 1.24, 0, 6.5, -4.96);
    for (const s of [-1, 1]) B.box('#e9e2d0', 2.4, 0.03, 0.03, s * 4.9, 7.0, -5.0, { rz: s * 0.25, noEdge: true });
    // fire hydrant, bin, newspaper box
    B.cyl('#d8402f', 0.14, 0.17, 0.6, 5.2, 0.5, 2.6, { hull: 0.02, seg: 10 });
    B.sph('#d8402f', 0.15, 5.2, 0.82, 2.6, { hull: 0.02 });
    B.cyl('#55606a', 0.26, 0.22, 0.8, -5.3, 0.6, 3.4, { hull: 0.02, seg: 12 });
    NY.add(B.build());
    foregroundCanopy(NY, 3.6, 5.2, 6.4, { scale: 3.0, seed: 33 });
  }
  // the two barrier halves, dragged in by the workers
  const mkBarrier = (withSign) => {
    const grp = new THREE.Group(), b = new Batch();
    const st = toonMap(stripeTex());
    for (const y of [0.55, 0.98]) { b.box(flat(INK), 3.5, 0.3, 0.07, 0, y, 0, { noEdge: true }); b.plane(st, 3.4, 0.24, 0, y, 0.04); }
    for (const sx of [-1.45, 1.45]) for (const sz of [-1, 1]) b.box('#e9e2d0', 0.09, 1.25, 0.09, sx, 0.6, sz * 0.28, { rx: sz * 0.22, hull: 0.012 });
    if (withSign) {
      b.box('#e9e2d0', 0.09, 0.9, 0.09, 0, 1.55, -0.02, { noEdge: true });
      b.box(flat(INK), 2.5, 0.92, 0.06, 0, 2.2, 0, { noEdge: true });
      b.plane(label(['42 ST', 'CLOSED'], { w: 900, h: 320, bg: '#f0782a', fg: '#fbf6e6' }), 2.4, 0.82, 0, 2.2, 0.035);
    }
    grp.add(b.build());
    NY.add(grp);
    return grp;
  };
  const barL = mkBarrier(false), barR = mkBarrier(true);
  const dragU = (t) => smooth((t - 0.1) / 1.35);
  const wkA = regChar(NY, makeCharacter(workerA), -6, 0.06, 1.0, 0.2, (t) => {
    const u = dragU(t);
    wkA.g.position.x = lerp(-6.4, -2.7, u);
    if (u < 1) wkA.pose({ ...walkPose(t * 2.6), armR: { x: 0.45, y: 0.95, bend: 1 }, mouth: 'smile', blink: false });
    else wkA.pose({ hip: 0.008 * Math.sin(t * 2.4), armR: { x: 0.4, y: 0.98, bend: 1 }, armL: { hang: -0.12 }, head: 0.06, mouth: 'smile', blink: Math.abs((t % 2.9) - 1.3) < 0.07 });
  });
  const wkB = regChar(NY, makeCharacter(workerB), 6, 0.06, 1.0, -0.2, (t) => {
    const u = dragU(t), stop = smooth((t - 1.5) / 0.4);
    wkB.g.position.x = lerp(6.4, 3.3, u);
    if (u < 1) wkB.pose({ ...walkPose(t * 2.6 + 0.5), armL: { x: -0.45, y: 0.95, bend: -1 }, mouth: 'smile', blink: false });
    else wkB.pose({ hip: 0.008 * Math.sin(t * 2.2), armL: { x: -0.4, y: 0.98, bend: -1 }, armR: { x: 0.5, y: lerp(0.9, 1.55, stop), bend: 1 }, head: -0.05, mouth: 'grin', blink: Math.abs((t % 3.1) - 1.5) < 0.07 });
  });
  // cabs that stop short
  const cabs = [[-2.0, -3.2, 0], [2.0, -3.6, 0.25], [-2.0, -8.4, 0.4], [2.0, -9.2, 0.55], [-2.0, -13.8, 0.7], [2.0, -14.8, 0.8]].map(([x, z, d], i) => {
    const c = carGroup(i === 3 ? '#3f7fb5' : '#f5c518', i !== 3);
    NY.add(c);
    return { c, x, z, d };
  });
  anims.push((t) => {
    const u = dragU(t);
    barL.position.set(lerp(-5.6, -1.78, u), 0.06, 0.2);
    barR.position.set(lerp(5.6, 1.78, u), 0.06, 0.2);
    for (const k of cabs) {
      const a = clamp01((t - k.d * 0.4) / 1.7), e = 1 - Math.pow(1 - a, 2.4);
      k.c.position.set(k.x, 0.06, lerp(k.z - 9, k.z, e));
      k.c.rotation.x = a < 1 ? 0.05 * Math.sin(a * Math.PI) * a : 0.012 * Math.exp(-(t - 1.7 - k.d * 0.4) * 5) * Math.sin(t * 20);
    }
  });

  // =============================================================================
  // PLACE 2 (x = 60): the street beside it
  // =============================================================================
  const SS = place('side');
  const SX = 60.6;
  canyon(SS, SX, 6.0, 7);
  {
    const B = new Batch();
    lampPost(B, 57.0, 0.2, -7.5, 4.0);
    // news-stand A-board
    for (const s of [-1, 1]) B.box(toonMap(woodTex('#7a5234', 4, 1)), 1.3, 1.2, 0.05, 56.0, 0.8, -1.75 + s * 0.16, { rx: -s * 0.2, hull: 0.015 });
    B.plane(label(['GRIDLOCK?'], { w: 900, h: 380, bg: '#fbf6e6', seed: 5 }), 1.16, 0.5, 56.0, 0.84, -1.545, { rx: -0.2 });
    B.plane(label(['EXTRA! EXTRA!'], { w: 900, h: 200, bg: '#d8402f', fg: '#fbf6e6', border: false }), 1.16, 0.26, 56.0, 1.24, -1.63, { rx: -0.2 });
    // parked cab at the kerb is separate (below); hydrant and crates of papers
    B.cyl('#d8402f', 0.14, 0.17, 0.6, 64.0, 0.5, -1.2, { hull: 0.02, seg: 10 });
    for (let i = 0; i < 4; i++) B.box(i % 2 ? '#fbf6e6' : '#e9e2d0', 0.5, 0.06, 0.36, 55.7, 0.24 + i * 0.06, -0.7, { ry: i * 0.1, noEdge: true });
    SS.add(B.build());
    foregroundCanopy(SS, 58.9, 5.0, 4.6, { scale: 2.8, seed: 36 });
  }
  const parked = carGroup('#f5c518', true);
  parked.position.set(58.55, 0.06, -5.6);
  SS.add(parked);
  const flow = [];
  for (let i = 0; i < 20; i++) {
    const c = carGroup(CAR_COLORS[(i * 3 + 1) % CAR_COLORS.length], (i * 3 + 1) % 4 === 0);
    SS.add(c);
    flow.push({ c, lane: i % 2, base: Math.floor(i / 2) * 5.6 + (i % 2) * 2.3 });
  }
  // distance travelled: a crawl until "never came", then a clean flow
  const flowS = (t) => { const a = Math.max(0, t - 9.0), b = Math.max(0, t - W.never); return 0.5 * Math.min(a, W.never - 9.0) + (b > 0 ? 0.5 * b + 5.2 * (b - 0.6 * (1 - Math.exp(-b / 0.6))) : 0); };
  anims.push((t) => {
    const s = flowS(t), jamU = 1 - smooth((t - W.never) / 0.8);
    for (const k of flow) {
      const z = -46 + ((k.base + s) % 56);
      k.c.position.set(SX + (k.lane ? 1.55 : -0.55), 0.06, z);
      k.c.rotation.x = 0.012 * jamU * Math.sin(t * 9 + k.base);
      k.c.visible = z < 8.5;
    }
  });
  const cabPose = (c, t) => {
    const brace = smooth((t - W.worst + 0.5) / 0.4), calm = smooth((t - W.never - 0.1) / 0.4);
    const up = brace * (1 - calm), shake = Math.sin(t * 11) * 0.04 * up;
    c.pose({ hip: 0.008 * Math.sin(t * 2.3), lean: -0.04 * up, head: lerp(0.0, 0.14, calm),
      armR: { x: 0.42 + shake, y: lerp(0.8, 1.6, up) + (calm > 0.5 ? 0 : 0), bend: 1 }, armL: { x: -0.42 - shake, y: lerp(0.8, 1.55, up), bend: -1 },
      mouth: calm > 0.3 ? 'o' : (up > 0.5 ? 'open' : 'smile'), blink: Math.abs((t % 3.0) - 1.4) < 0.07 });
  };
  const cab1 = regChar(SS, makeCharacter(cabbieStern), 57.05, 0.2, -2.7, 0.15, (t) => cabPose(cab1, t));
  const cab2 = regChar(SS, makeCharacter(cabbieWide), 57.05, 0.2, -2.7, 0.15, (t) => cabPose(cab2, t));
  anims.push((t) => { const w = t > W.never; cab1.g.visible = !w; cab2.g.visible = w; });

  // =============================================================================
  // PLACE 3 (x = 120): Braess at the chalkboard
  // =============================================================================
  const ST = place('study');
  {
    const B = new Batch();
    const wall = toonMap(plasterTex('#d9c8a4', 5)), wood = toonMap(woodTex('#7a5234', 4, 3));
    B.box(toonMap(woodTex('#a9794d', 8, 6, [4, 4])), 10, 0.2, 9, 120, -0.1, 1.5, { noEdge: true });
    B.box(wall, 10, 4.4, 0.3, 120, 2.2, -2.3, { noEdge: true });
    B.box(wall, 0.3, 4.4, 9, 115.2, 2.2, 1.5, { noEdge: true });
    B.box(wall, 0.3, 4.4, 9, 124.8, 2.2, 1.5, { noEdge: true });
    B.box(toon('#efe6d0'), 10, 0.2, 9, 120, 4.5, 1.5, { noEdge: true });
    B.box(wood, 9.6, 0.24, 0.1, 120, 0.12, -2.12, { noEdge: true });
    B.box(wood, 3.5, 2.4, 0.1, 120, 1.75, -2.1, { hull: 0.02 });
    B.plane(new THREE.MeshBasicMaterial({ map: diagramTex() }), 3.3, 2.2, 120, 1.75, -2.04);
    B.box(wood, 3.3, 0.06, 0.2, 120, 0.56, -2.0, { noEdge: true });
    B.box(flat(INK), 2.5, 0.52, 0.05, 120, 3.3, -2.1, { noEdge: true });
    B.plane(label(['D. BRAESS  1968'], { w: 1100, h: 210, bg: '#e9d49a' }), 2.42, 0.44, 120, 3.3, -2.06);
    // desk with books, a lamp, a bookcase
    B.box(toonMap(woodTex('#a9794d', 6, 2)), 1.7, 0.08, 0.8, 117.6, 0.8, -1.2, { hull: 0.02 });
    for (const dx of [-0.75, 0.75]) B.box(wood, 0.08, 0.78, 0.7, 117.6 + dx, 0.39, -1.2, { hull: 0.012 });
    for (let i = 0; i < 4; i++) B.box(['#8a3c34', '#3f5f86', '#e0b354', '#2f6f6a'][i], 0.36, 0.07, 0.26, 117.4, 0.875 + i * 0.07, -1.2, { ry: (i - 1) * 0.12, noEdge: true });
    B.cyl('#2f6f6a', 0.1, 0.24, 0.2, 118.1, 1.3, -1.25, { seg: 12, hull: 0.012 });
    B.cyl('#2f6f6a', 0.02, 0.02, 0.44, 118.1, 1.06, -1.25, { seg: 6 });
    B.sph(flat('#fff0b8'), 0.08, 118.1, 1.22, -1.25);
    B.box(wood, 1.6, 3.0, 0.5, 123.3, 1.5, -1.85, { hull: 0.02 });
    const r = rng(5);
    for (let s = 0; s < 4; s++) for (let i = 0; i < 6; i++) B.box(['#8a3c34', '#3f5f86', '#e0b354', '#2f6f6a', '#b5452f'][Math.floor(r() * 5)], 0.2, 0.42 + r() * 0.12, 0.3, 122.72 + i * 0.23, 0.52 + s * 0.7, -1.6, { noEdge: true });
    ST.add(B.build());
  }
  const braess1 = regChar(ST, makeCharacter(braessSet), 121.45, 0, -1.2, -0.25, (t) => {
    const tap = Math.max(0, Math.sin((t - W.braess) * 8)) * 0.05;
    braess1.pose({ hip: 0.008 * Math.sin(t * 2.4), head: 0.08, lean: 0.03, armL: { x: -0.52 - tap, y: 1.5 + tap, bend: 1 }, armR: { hang: 0.12 }, mouth: 'smile', blink: Math.abs((t % 3.1) - 1.2) < 0.07 });
  });

  // =============================================================================
  // PLACE 4 (x = 180): the tabletop model
  // =============================================================================
  const MD = place('model');
  const MX = 180, MS = 0.42, TOP = 0.92;
  {
    const B = new Batch();
    B.box(toon('#1b3350'), 40, 0.2, 30, MX, -0.1, 2, { noEdge: true });
    B.box(toon('#1f3a5c'), 40, 14, 0.3, MX, 7, -5.0, { noEdge: true });
    const wood = toonMap(woodTex('#8a6440', 6, 3));
    B.box(wood, 3.5, 0.12, 4.3, MX, TOP - 0.11, 0, { hull: 0.02 });
    for (const sx of [-1.55, 1.55]) for (const sz of [-1.95, 1.95]) B.box(wood, 0.14, TOP - 0.17, 0.14, MX + sx, (TOP - 0.17) / 2, sz, { hull: 0.015 });
    for (const dx of [-4.6, 4.6]) { B.box('#2f4f78', 1.4, 0.9, 1.0, MX + dx, 0.45, -1.2, { hull: 0.02 }); B.box('#345a86', 1.0, 0.7, 0.8, MX + dx * 0.95, 1.25, -1.25, { ry: 0.3, hull: 0.02 }); }
    for (const x of [-1.2, 1.2]) { B.cyl('#2b2a30', 0.012, 0.012, 1.6, MX + x, 4.2, 0.2, { seg: 5, noEdge: true }); B.cyl('#f5be32', 0.1, 0.4, 0.24, MX + x, 3.3, 0.2, { seg: 14, hull: 0.012 }); B.sph(flat('#fff0b8'), 0.12, MX + x, 3.2, 0.2); }
    MD.add(B.build());
  }
  const model = new THREE.Group();
  model.position.set(MX, TOP - 0.05, 0);
  model.scale.setScalar(MS);
  MD.add(model);
  const S = [0, 3.6], E = [0, -3.6], A = [-1.5, 0.4], Bn = [1.5, -0.4];
  const leftWide = curvePts([A, [-2.75, -0.6], [-2.7, -2.4], [-1.4, -3.4], E]);
  const rightWide = curvePts([S, [1.4, 3.4], [2.7, 2.4], [2.75, 0.6], Bn]);
  const routeL = polyline([S, A, ...leftWide.slice(1)]);
  const routeR = polyline([...rightWide, E]);
  const routeZ = polyline([S, A, Bn, E]);
  {
    const B = new Batch();
    B.box(toonMap(meadowTex('#7fb85a', 9, [3, 4])), 7.0, 0.12, 8.8, 0, 0.06, 0, { hull: 0.04 });
    const wideMat = toon('#8d93a0'), narrowMat = toon('#5d6270');
    roadStrip(B, wideMat, leftWide, 0.74, 0.15);
    roadStrip(B, wideMat, rightWide, 0.74, 0.15);
    roadStrip(B, narrowMat, [S, A], 0.36, 0.152);
    roadStrip(B, narrowMat, [Bn, E], 0.36, 0.152);
    for (const p of [S, E, A, Bn]) B.cyl(narrowMat, 0.42, 0.42, 0.05, p[0], 0.154, p[1], { seg: 16, noEdge: true });
    // dashed centre lines on the wide roads
    for (const pts of [leftWide, rightWide]) for (let i = 2; i < pts.length - 1; i += 3) {
      const [x0, z0] = pts[i - 1], [x1, z1] = pts[i];
      B.box(flat('#fbf6e6'), 0.05, 0.01, 0.16, (x0 + x1) / 2, 0.181, (z0 + z1) / 2, { ry: Math.atan2(x1 - x0, z1 - z0), noEdge: true });
    }
    // toy blocks and trees clear of the roads
    const r = rng(17), all = [...routeL.pts, ...routeR.pts, ...routeZ.pts];
    const clear = (x, z, d) => all.every((p) => Math.hypot(p.x - x, p.y - z) > d) && Math.abs(z) < 4.1 && Math.abs(x) < 3.2;
    const cols = ['#e9b8a0', '#f2d9a0', '#b9d4e8', '#d9c0e0', '#f0a890', '#c8e0b8', '#e8e0d0'];
    let n = 0;
    for (let i = 0; i < 400 && n < 46; i++) {
      const x = (r() - 0.5) * 6.4, z = (r() - 0.5) * 8.2;
      if (!clear(x, z, 0.72) || (Math.abs(x) < 1.9 && Math.abs(z) < 0.75)) continue;
      if (n % 4 === 3) { B.cyl('#8a6440', 0.04, 0.05, 0.22, x, 0.23, z, { seg: 6, noEdge: true }); B.sph('#3a8b45', 0.2, x, 0.48, z, { hull: 0.03 }); } else {
        const w = 0.3 + r() * 0.3, h = 0.3 + r() * 0.75, d = 0.3 + r() * 0.3;
        B.box(cols[Math.floor(r() * cols.length)], w, h, d, x, 0.12 + h / 2, z, { ry: r() * 0.4, hull: 0.03 });
        B.box('#b5452f', w + 0.04, 0.05, d + 0.04, x, 0.12 + h + 0.025, z, { ry: 0, noEdge: true });
      }
      n++;
    }
    // START and END flags
    for (const [p, txt, bg] of [[S, 'START', '#5aa66a'], [E, 'END', '#d8402f']]) {
      B.cyl('#e9e2d0', 0.03, 0.03, 1.5, p[0] - 0.62, 0.87, p[1], { seg: 6, hull: 0.02 });
      B.box(flat(INK), 1.16, 0.5, 0.04, p[0] - 0.62 + 0.6, 1.38, p[1], { noEdge: true });
      B.plane(label([txt], { w: 600, h: 230, bg, fg: '#fbf6e6' }), 1.08, 0.42, p[0] - 0.62 + 0.6, 1.38, p[1] + 0.03);
    }
    model.add(B.build());
  }
  // the shortcut piece: drops in on "shortcut", is lifted out on "away", and ends up lying by the table edge
  const bridge = new THREE.Group();
  {
    const b = new Batch(), len = Math.hypot(3.0, 0.8);
    b.box('#f0782a', len, 0.07, 0.42, 0, 0, 0, { hull: 0.03 });
    for (let i = -3; i <= 3; i++) b.box(flat('#fbf6e6'), 0.2, 0.01, 0.05, i * 0.42, 0.04, 0, { noEdge: true });
    for (const sx of [-1, 1]) b.box('#e9e2d0', 0.04, 0.5, 0.04, sx * 0.72, 0.28, -0.27, { noEdge: true });
    b.box(flat(INK), 1.72, 0.5, 0.04, 0, 0.74, -0.27, { noEdge: true });
    b.plane(label(['SHORTCUT'], { w: 900, h: 240, bg: '#f5be32' }), 1.64, 0.42, 0, 0.74, -0.245);
    bridge.add(b.build());
    model.add(bridge);
  }
  const BR_RY = Math.atan2(0.8, 3.0);
  anims.push((t) => {
    const drop = clamp01((t - W.shortcut + 0.25) / 0.3), lift = smooth((t - W.away + 0.05) / 0.6), move = smooth((t - W.away - 0.5) / 0.9);
    const bounce = drop >= 1 ? 0.1 * Math.exp(-(t - W.shortcut - 0.05) * 7) * Math.abs(Math.sin((t - W.shortcut) * 16)) : 0;
    bridge.visible = t > W.shortcut - 0.25;
    const y = lerp(4.0, 0.2, drop * drop) + bounce + 1.6 * lift * (1 - move) ;
    bridge.position.set(lerp(0, 2.6, move), lerp(y, 0.2, move), lerp(0, 2.9, move));
    bridge.rotation.y = lerp(BR_RY, 0.0, move);
    bridge.rotation.z = 0.12 * Math.sin(lift * Math.PI) * (1 - move);
  });
  // toy cars with a lap schedule: split -> everyone on the shortcut (fast, then jammed) -> split again
  const NCAR = 12, toys = [];
  for (let i = 0; i < NCAR; i++) {
    const holder = new THREE.Group(), c = carGroup(CAR_COLORS[i % CAR_COLORS.length], i % 4 === 0);
    c.scale.setScalar(0.105);
    holder.add(c);
    model.add(holder);
    const base = i % 2 ? routeR : routeL, laps = [];
    let ts = 26.0 - (Math.floor(i / 2) / 6) * 3.8 - (i % 2) * 0.35;
    while (ts < 66) {
      if (ts >= W.takes - 0.45 && ts < W.away - 0.6) {
        const k = clamp01((ts - (W.takes - 0.45)) / 3.2), dur = lerp(2.3, 7.5, k * k), end = Math.min(ts + dur, W.away - 0.35 + i * 0.012);
        laps.push({ ts, te: Math.max(end, ts + 0.5), route: routeZ });
        ts = Math.max(end, ts + 0.5) + (end < ts + dur ? Math.floor(i / 2) * 0.32 : 0);
      } else { laps.push({ ts, te: ts + 3.8, route: base }); ts += 3.8; }
    }
    toys.push({ holder, laps });
  }
  anims.push((t) => {
    for (const k of toys) {
      const lap = k.laps.find((l) => t >= l.ts && t < l.te);
      k.holder.visible = !!lap;
      if (!lap) continue;
      const p = lap.route.at((t - lap.ts) / (lap.te - lap.ts));
      k.holder.position.set(p.x, 0.19, p.z);
      k.holder.rotation.y = p.ry;
    }
  });
  // trip-time dial at the back of the table, and its SLOWER tag
  const dialPivot = new THREE.Group();
  const DX = MX + 1.02, DZ = -1.3;
  {
    const B = new Batch();
    B.box(toonMap(ironTex('#55606a', 4)), 0.08, 0.62, 0.08, DX, TOP + 0.25, DZ, { hull: 0.012 });
    B.cyl(toonMap(ironTex('#55606a', 4)), 0.34, 0.34, 0.1, DX, TOP + 0.82, DZ, { rx: Math.PI / 2, seg: 22, hull: 0.02 });
    B.add(new THREE.CircleGeometry(0.3, 26), new THREE.MeshBasicMaterial({ map: dialTex(), transparent: true, alphaTest: 0.5 }), TM(DX, TOP + 0.82, DZ + 0.06));
    MD.add(B.build());
    const needle = boxMesh(flat(INK), 0.03, 0.25, 0.015, 0);
    needle.position.y = 0.1;
    dialPivot.add(needle);
    dialPivot.position.set(DX, TOP + 0.82, DZ + 0.075);
    MD.add(dialPivot);
  }
  const slowTag = tagMesh(MD, ['SLOWER'], 0.78, 0.26, { bg: '#e8392c', fg: '#fff6e6', k: 0.5 });
  slowTag.position.set(DX, TOP + 1.36, DZ + 0.02);
  anims.push((t) => {
    const fast = smooth((t - W.takes) / 0.8) * (1 - smooth((t - W.pile + 0.3) / 1.2));
    const slow = smooth((t - W.pile) / 3.6) * (1 - smooth((t - W.away - 0.2) / 1.0));
    dialPivot.rotation.z = 0.35 + 0.55 * fast - 1.6 * slow + 0.03 * Math.sin(t * 5) * slow;
    const u = pop((t - W.slower) / 0.25) * (1 - smooth((t - W.away - 0.2) / 0.3));
    slowTag.visible = u > 0.01; slowTag.scale.setScalar(Math.max(0.001, u));
  });
  const braess2 = regChar(MD, makeCharacter(braessSet), MX - 0.75, 0, -2.75, 0.1, (t) => {
    const pt = smooth((t - W.shortcut + 0.4) / 0.4) * (1 - smooth((t - W.takes) / 0.5)) + smooth((t - W.away + 0.3) / 0.4);
    braess2.pose({ hip: 0.008 * Math.sin(t * 2.3), head: -0.1, armR: { x: 0.5, y: lerp(0.95, 1.35, clamp01(pt)), bend: 1 }, armL: { hang: -0.12 }, mouth: t > W.pile && t < W.away ? 'o' : 'smile', blink: Math.abs((t % 2.9) - 1.3) < 0.07 });
  });

  // =============================================================================
  // PLACE 5 (x = 240): Seoul
  // =============================================================================
  const SE = place('seoul');
  const KX = 240;
  const deck = new THREE.Group();
  {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 110), toonMap(pavingTex(21, [40, 30])));
    ground.rotation.x = -Math.PI / 2; ground.position.set(KX, 0, -10); ground.receiveShadow = true;
    SE.add(ground);
    const B = new Batch();
    const stone = toonMap(stoneTex('#b9b2a2', 3, [8, 1]));
    // sunken stream with stone banks, stepping stones and planted edges
    B.box(toonMap(waterTex('#3cc0e0', 4, [10, 1])), 80, 0.05, 3.4, KX, 0.06, -1.0, { noEdge: true });
    for (const s of [-1, 1]) { B.box(stone, 80, 0.5, 0.5, KX, 0.25, -1.0 + s * 1.95, { hull: 0.02 }); B.box(toonMap(meadowTex('#6fa647', 6, [20, 1])), 80, 0.06, 1.0, KX, 0.04, -1.0 + s * 2.7, { noEdge: true }); }
    for (let i = 0; i < 6; i++) B.cyl(stone, 0.32, 0.36, 0.22, KX - 2.4 + i * 0.1, 0.12, -2.3 + i * 0.5, { seg: 8, hull: 0.02 });
    // remaining highway: piers and deck either side of the gap
    const conc = toonMap(stoneTex('#c4c0b6', 8, [3, 1]));
    for (const px of [-15, -9, -3, 3, 9, 15]) {
      B.box(conc, 0.9, 4.9, 0.9, KX + px, 2.45, -1.0, { hull: 0.03 });
      B.box(conc, 1.1, 0.5, 4.4, KX + px, 5.0, -1.0, { hull: 0.03 });
    }
    for (const [x0, x1] of [[-21, -3.1], [3.1, 21]]) {
      B.box(conc, x1 - x0, 0.55, 4.6, KX + (x0 + x1) / 2, 5.52, -1.0, { hull: 0.03 });
      for (const s of [-1, 1]) B.box('#8a8f92', x1 - x0, 0.4, 0.14, KX + (x0 + x1) / 2, 6.0, -1.0 + s * 2.2, { noEdge: true });
    }
    for (const x of [-3.1, 3.1]) for (let i = 0; i < 5; i++) B.cyl('#7a4a34', 0.03, 0.03, 0.5, KX + x + (x < 0 ? 0.2 : -0.2), 5.5 - i * 0.02, -2.6 + i * 0.8, { rz: Math.PI / 2 + (i - 2) * 0.1, seg: 5, noEdge: true }); // cut rebar
    // crane: tracked base, cab, lattice boom reaching over the gap
    const cy = '#f5be32';
    B.box('#3a3440', 3.2, 0.7, 2.2, KX + 4.6, 0.35, -8.0, { hull: 0.03 });
    B.box(cy, 2.4, 1.4, 1.9, KX + 4.9, 1.4, -8.0, { hull: 0.03 });
    B.box('#a8dcec', 0.9, 0.8, 1.0, KX + 3.9, 1.6, -7.2, { hull: 0.02 });
    {
      const a = V3(KX + 4.6, 2.0, -8.0), b = V3(KX, 12.6, -1.0), d = b.clone().sub(a), len = d.length();
      const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize());
      const M = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, V3(1, 1, 1));
      B.box(cy, 0.42, len, 0.42, 0, 0, 0, { M, hull: 0.03 });
      for (let i = -5; i <= 5; i++) B.box(flat(INK), 0.44, 0.05, 0.44, 0, i * len / 11, 0, { M, noEdge: true });
    }
    // sign, benches, a bridge railing
    B.box(toonMap(woodTex('#7a5234', 4, 1)), 0.12, 2.3, 0.12, KX - 1.5, 1.15, 1.7, { hull: 0.015 });
    B.box(flat(INK), 1.7, 0.72, 0.06, KX - 1.5, 2.45, 1.72, { noEdge: true });
    B.plane(label(['SEOUL'], { w: 800, h: 320, bg: '#2f6f9a', fg: '#fbf6e6' }), 1.6, 0.62, KX - 1.5, 2.45, 1.76);
    B.box(toonMap(woodTex('#a9794d', 6, 2)), 1.5, 0.08, 0.45, KX + 3.0, 0.45, 2.4, { hull: 0.015 });
    for (const dx of [-0.6, 0.6]) B.box('#55606a', 0.06, 0.45, 0.4, KX + 3.0 + dx, 0.22, 2.4, { noEdge: true });
    for (const [x, z, s] of [[-7, 3.2, 71], [7.5, 3.6, 72], [-12, -5.5, 73], [13, -5.0, 74]]) canopyTree(SE, B, KX + x, 0, z, { h: 3.6, seed: s, leanX: (s % 2 ? 0.4 : -0.4), canopyScale: 2.6 });
    SE.add(B.build());
    const bricks = ['#b9c4cc', '#d9c9a8', '#a8b8c8', '#c8b0a0', '#b0c0b0'];
    for (let i = 0; i < 6; i++) {
      const b = building({ W: 10, D: 8, floors: 6 + (i * 3) % 5, seed: 80 + i, brick: bricks[i % bricks.length], trim: '#f0ece0' });
      b.position.set(KX - 28 + i * 11.2, 0, -18 - (i % 2) * 2);
      SE.add(b);
    }
    foregroundCanopy(SE, KX - 2.6, 4.4, 6.6, { scale: 3.0, seed: 39 });
    // the section being lifted, on four cables
    const d = new Batch();
    d.box(conc, 6.0, 0.55, 4.6, 0, 0, 0, { hull: 0.03 });
    for (const s of [-1, 1]) d.box('#8a8f92', 6.0, 0.4, 0.14, 0, 0.48, s * 2.2, { noEdge: true });
    for (const sx of [-2.4, 2.4]) for (const sz of [-1.8, 1.8]) {
      const a = V3(sx, 0.3, sz), b = V3(0, 5.6, 0), dd = b.clone().sub(a), len = dd.length();
      const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), dd.clone().normalize());
      d.cyl('#2b2a30', 0.025, 0.025, len, 0, 0, 0, { M: new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, V3(1, 1, 1)), seg: 5, noEdge: true });
    }
    d.cyl('#2b2a30', 0.03, 0.03, 3.0, 0, 7.1, 0, { seg: 5, noEdge: true });
    deck.add(d.build());
    SE.add(deck);
  }
  anims.push((t) => {
    const u = smooth((t - W.tore + 0.2) / 3.2);
    deck.position.set(KX, 5.52 + 1.7 * u, -1.0);
    deck.rotation.y = 0.12 * u + 0.015 * Math.sin(t * 1.7) * u;
    deck.rotation.z = 0.02 * Math.sin(t * 2.3) * u;
  });
  const st1 = regChar(SE, makeCharacter(strollA), KX + 0.2, 0.06, 1.3, 0.1, (t) => {
    st1.g.position.x = KX - 0.4 + (t - 54) * 0.28;
    st1.pose({ ...walkPose(t * 1.3, 0.6), mouth: 'smile', blink: Math.abs((t % 2.6) - 1.2) < 0.07 });
  });
  const st2 = regChar(SE, makeCharacter(strollB), KX + 1.0, 0.06, 1.7, -0.1, (t) => {
    st2.g.position.x = KX + 0.45 + (t - 54) * 0.28;
    st2.pose({ ...walkPose(t * 1.3 + 0.4, 0.6), armR: { x: 0.45, y: 1.3, bend: 1 }, mouth: 'grin', blink: Math.abs((t % 3.2) - 1.5) < 0.07 });
  });

  // ---- update -----------------------------------------------------------------------
  const camV = new THREE.Vector3();
  const ranges = [[NY, -40, 30], [SS, 30, 90], [ST, 90, 150], [MD, 150, 210], [SE, 210, 280]];
  function update(t, camPos) {
    camV.copy(camPos);
    for (const [p, a, b] of ranges) p.visible = camPos.x > a && camPos.x < b;
    for (const f of anims) f(t);
    for (const { c, baseYaw, fn, parent } of chars) {
      if (!parent.visible) continue;
      if (fn) fn(t);
      c.face(camV, baseYaw);
    }
  }
  return { g, update };
}
