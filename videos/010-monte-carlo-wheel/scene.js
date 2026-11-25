// World for 010-monte-carlo-wheel: "The Wheel That Broke Monte Carlo".
// Four places along x:
//   x = 0   : the casino hall — six roulette tables in two columns, hook area at the front (z = 9)
//   x = 100 : a Yorkshire mill floor with a spinning frame
//   x = 200 : Jagger's hotel room with the six lists pinned up
//   x = 300 : blueprint cutaway of a roulette wheel + bar chart; x = 309: the rebuilt wheel on a workbench
import * as THREE from 'three';
import {
  INK, rng, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, plasterTex, brickTex,
  Batch, boxMesh, cylMesh, crate, ironTex,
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
const GOLD = '#e0b354', GOLDL = '#f5be32';

// ---- textures -----------------------------------------------------------------
const RED_NUMS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
function wheelTex() {
  return once('wheel', () => tex(1024, 1024, (c, w, h) => {
    const cx = w / 2, cy = h / 2, R = 500, n = ORDER.length;
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#5a3a26'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * TAU - Math.PI / 2 - Math.PI / n, a1 = a0 + TAU / n, v = ORDER[i];
      c.fillStyle = v === 0 ? '#2f9a55' : RED_NUMS.has(v) ? '#d8312a' : '#2b232c';
      c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R - 8, a0, a1); c.closePath(); c.fill();
      c.strokeStyle = GOLD; c.lineWidth = 5; c.beginPath(); c.moveTo(cx + 300 * Math.cos(a0), cy + 300 * Math.sin(a0)); c.lineTo(cx + (R - 8) * Math.cos(a0), cy + (R - 8) * Math.sin(a0)); c.stroke();
      c.save(); c.translate(cx + 432 * Math.cos((a0 + a1) / 2), cy + 432 * Math.sin((a0 + a1) / 2)); c.rotate((a0 + a1) / 2 + Math.PI / 2);
      c.fillStyle = '#fff6e6'; c.font = 'bold 44px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(v), 0, 0); c.restore();
    }
    c.strokeStyle = GOLD; c.lineWidth = 8;
    for (const r of [R - 8, 380, 300]) { c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke(); }
    const g = c.createRadialGradient(cx, cy, 20, cx, cy, 300);
    g.addColorStop(0, '#b98a54'); g.addColorStop(1, '#7a5234');
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, 296, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(60,36,20,0.5)'; c.lineWidth = 3;
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 296 * Math.cos(a), cy + 296 * Math.sin(a)); c.stroke(); }
  }));
}
function carpetTex() {
  return tex(512, 512, (c, w, h) => {
    c.fillStyle = '#8f2f34'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(224,179,84,0.75)'; c.lineWidth = 7;
    for (let i = -1; i < 3; i++) for (let j = -1; j < 3; j++) {
      const x = i * 256 + (j % 2 ? 128 : 0), y = j * 128;
      c.beginPath(); c.moveTo(x, y + 64); c.lineTo(x + 128, y); c.lineTo(x + 256, y + 64); c.lineTo(x + 128, y + 128); c.closePath(); c.stroke();
      c.fillStyle = 'rgba(224,179,84,0.7)'; c.beginPath(); c.arc(x + 128, y + 64, 12, 0, TAU); c.fill();
    }
    wear(c, w, h, rng(4), { stains: 5, chips: 0, scratches: 2 });
  }, [7, 11]);
}
function feltTex() {
  return once('felt', () => tex(1024, 512, (c, w, h) => {
    c.fillStyle = '#2c8a56'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#f3e6c2'; c.lineWidth = 5;
    const x0 = 430, y0 = 110, cw = 44, ch = 98;
    for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) {
      const v = i * 3 + (3 - j);
      c.fillStyle = RED_NUMS.has(v) ? '#c8352e' : '#2b232c';
      c.fillRect(x0 + i * cw, y0 + j * ch, cw, ch); c.strokeRect(x0 + i * cw, y0 + j * ch, cw, ch);
      c.fillStyle = '#fff6e6'; c.font = 'bold 26px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(v), x0 + i * cw + cw / 2, y0 + j * ch + ch / 2);
    }
    c.strokeRect(24, 24, w - 48, h - 48);
  }));
}
function listTex(seed, hot) {
  return tex(256, 1024, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#fbf6e6'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(70,110,140,0.3)'; c.lineWidth = 2;
    c.font = 'bold 46px "Courier New", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < 17; i++) {
      const y = 44 + i * 58;
      c.beginPath(); c.moveTo(14, y + 29); c.lineTo(w - 14, y + 29); c.stroke();
      for (let k = 0; k < 2; k++) {
        const isHot = hot && hot.cells.some(([a, b]) => a === i && b === k);
        const v = isHot ? hot.nums[(i + k) % hot.nums.length] : Math.floor(r() * 37);
        c.fillStyle = INK; c.fillText(String(v), 72 + k * 112, y);
      }
    }
    c.lineWidth = 8; c.strokeStyle = INK; c.strokeRect(4, 4, w - 8, h - 8);
  });
}
const HOT = { nums: [7, 19, 28], cells: [[1, 0], [3, 1], [4, 0], [6, 1], [8, 0], [9, 1], [11, 0], [13, 1], [14, 0], [16, 1]] };
function wallpaperTex(base, stripe, seed) {
  return tex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    c.fillStyle = stripe;
    for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 22, h);
    wear(c, w, h, rng(seed), { stains: 5, chips: 2, scratches: 3 });
  }, [4, 2]);
}
function gridTex() {
  return once('grid', () => tex(512, 512, (c, w, h) => {
    const r = rng(31);
    c.fillStyle = '#1f3d4f'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? 'rgba(210,235,240,0.06)' : 'rgba(10,20,30,0.12)'; c.beginPath(); c.ellipse(r() * w, r() * h, 40 + r() * 120, 10 + r() * 30, 0, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(190,225,235,0.16)'; c.lineWidth = 2;
    for (let x = 32; x < w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 32; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  }, [3, 3]));
}

// ---- roulette wheel -------------------------------------------------------------
// Unit size: bowl radius 0.42. Returns { g, rotor, ball, scratch } ; ball angle/radius set by the caller.
function makeWheel(o = {}) {
  const { scratched = false, k = 1 } = o;
  const g = new THREE.Group();
  const B = new Batch();
  const wood = toonMap(woodTex('#6a4428', 7, 1)), woodL = toonMap(woodTex('#9a6c40', 8, 1));
  B.cyl(wood, 0.44, 0.38, 0.12, 0, 0.06, 0, { seg: 28, hull: 0.014 * k, noEdge: true });
  const track = new THREE.RingGeometry(0.325, 0.43, 36);
  B.add(track, woodL, TM(0, 0.121, 0, { rx: -Math.PI / 2 }));
  B.add(new THREE.TorusGeometry(0.435, 0.014, 6, 36), toon(GOLD), TM(0, 0.125, 0, { rx: Math.PI / 2 }));
  g.add(B.build());
  const rotor = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.33, 48), new THREE.MeshBasicMaterial({ map: wheelTex() }));
  disc.rotation.x = -Math.PI / 2;
  rotor.add(disc);
  const R = new Batch();
  R.cyl(GOLD, 0.02, 0.075, 0.1, 0, 0.05, 0, { seg: 12, hull: 0.008 * k, noEdge: true });
  R.sph(GOLD, 0.03, 0, 0.11, 0, { hull: 0.006 * k });
  for (const ry of [0, Math.PI / 2]) R.box(GOLD, 0.24, 0.016, 0.02, 0, 0.07, 0, { ry, noEdge: true });
  for (let i = 0; i < 4; i++) R.sph(GOLD, 0.02, 0.12 * Math.cos(i * Math.PI / 2), 0.07, 0.12 * Math.sin(i * Math.PI / 2));
  rotor.add(R.build());
  rotor.position.y = 0.124;
  g.add(rotor);
  const ball = new THREE.Group();
  ball.add(new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), flat('#fffdf4')), new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), hullMat));
  ball.position.set(0.37, 0.15, 0);
  g.add(ball);
  let scratch = null;
  if (scratched) { // a pale gouge on the rim, on the side that faces the camera (+z)
    scratch = new THREE.Group();
    const m = flat('#fbf2d8');
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.008, 0.016), m), b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.008, 0.012), m);
    a.rotation.y = 0.5; b.rotation.y = 0.75; b.position.set(0.03, 0, 0.022);
    scratch.add(a, b);
    scratch.position.set(0.06, 0.128, 0.385);
    g.add(scratch);
  }
  return { g, rotor, ball, scratch };
}
function setBall(wh, ang, rad, y = 0.15) { wh.ball.position.set(rad * Math.cos(ang), y, rad * Math.sin(ang)); }

const CHIP_COL = ['#d8312a', '#2f6f9a', '#2f9a55', '#f5be32', '#2b232c', '#fbf6e6'];
function makeStacks(n, seed) {
  const g = new THREE.Group(), r = rng(seed), stacks = [];
  const geo = new THREE.CylinderGeometry(0.045, 0.045, 0.018, 12), hg = new THREE.CylinderGeometry(0.052, 0.052, 0.024, 12);
  for (let i = 0; i < n; i++) {
    const s = new THREE.Group(), h = 4 + Math.floor(r() * 9), chips = [];
    for (let k = 0; k < h; k++) {
      const c = new THREE.Group();
      c.add(new THREE.Mesh(geo, toon(CHIP_COL[(i + (k % 3 === 2 ? 3 : 0)) % CHIP_COL.length])), new THREE.Mesh(hg, hullMat));
      c.position.y = 0.01 + k * 0.019;
      s.add(c); chips.push(c);
    }
    s.position.set((i % 4) * 0.12 - 0.18 + (r() - 0.5) * 0.02, 0, Math.floor(i / 4) * 0.12 + (r() - 0.5) * 0.02);
    g.add(s); stacks.push({ s, chips });
  }
  return { g, set(level) { // 0..1 : how much of the pile is there
    stacks.forEach(({ chips }, i) => { const u = clamp01(level * (stacks.length + 2) - i * 0.9); chips.forEach((c, k) => { c.visible = k < Math.round(u * chips.length); }); });
  } };
}

// ---- main world builder ---------------------------------------------------------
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
  const tagMesh = (parent, lines, w, h, x, y, z, o = {}) => {
    const p = new THREE.Group(), b = new Batch();
    b.box(flat(INK), w + 0.08, h + 0.08, 0.05, 0, 0, 0, { noEdge: true });
    b.plane(label(lines, { w: 800, h: Math.max(120, Math.round(800 * h / w)), bg: o.bg || GOLDL, fg: o.fg || INK }), w, h, 0, 0, 0.03);
    p.add(b.build({ cast: false }));
    p.position.set(x, y, z);
    parent.add(p);
    return p;
  };
  const show = (p, t, at, d = 0.25) => { const u = pop((t - at) / d); p.visible = u > 0.01; p.scale.setScalar(u); };

  const jagO = { skin: '#f3d6b8', hair: '#4a3626', jacket: '#7a5a3a', trousers: '#4a3d36', tie: '#3f5a4a', hat: 'bowler', hatColor: '#3a3028', band: '#6a4a30', look: 0.5, seed: 12 };
  const jagCalm = makeSet({ ...jagO, eye: 'calm' }), jagHappy = makeSet({ ...jagO, eye: 'happy' }), jagSmug = makeSet({ ...jagO, eye: 'smug' }), jagWide = makeSet({ ...jagO, eye: 'wide' });
  const clerkA = makeSet({ skin: '#f5dcc0', hair: '#5a4030', jacket: '#5d6a78', tie: '#2b3952', glasses: true, eye: 'calm', look: 0.5, seed: 21 });
  const clerkB = makeSet({ skin: '#f0d2b2', hair: '#2e2622', jacket: '#6b6a58', tie: '#7a3a30', glasses: false, eye: 'calm', look: -0.5, seed: 22 });
  const mgrO = { skin: '#f6e0c6', hair: '#1f1c22', jacket: '#2b2a33', tie: '#b5302a', look: -0.5, seed: 31 };
  const mgrSmug = makeSet({ ...mgrO, eye: 'smug' }), mgrWide = makeSet({ ...mgrO, eye: 'wide' }), mgrHappy = makeSet({ ...mgrO, eye: 'happy' });
  const croupSet = makeSet({ skin: '#f3d8ba', hair: '#3a2c24', jacket: '#8a2f34', tie: GOLD, eye: 'smug', look: 0.5, seed: 41 });
  const porterSet = makeSet({ skin: '#f0d0ae', hair: '#5a3c28', jacket: '#3f5f86', tie: '#3f5f86', hat: 'cap', hatColor: '#2f4a6a', eye: 'calm', look: 0.4, seed: 51 });
  const millSet = makeSet({ skin: '#f0d0ae', hair: '#6a4a30', jacket: '#8a6a48', tie: '#8a6a48', hat: 'cap', hatColor: '#5a4632', eye: 'calm', look: -0.5, seed: 61 });
  const workSet = makeSet({ skin: '#f4d8ba', hair: '#3a2c24', jacket: '#3f6f93', tie: '#3f6f93', hat: 'cap', hatColor: '#2f5677', eye: 'happy', look: 0.5, seed: 71 });

  // =============================================================================
  // CASINO (x = 0)
  // =============================================================================
  const CA = place('casino');
  const TABLES = [0, 1, 2, 3, 4, 5].map((i) => ({ n: i + 1, x: i % 2 ? 2.3 : -2.3, z: [-6.5, -2.0, 2.5][Math.floor(i / 2)], side: i % 2 ? 1 : -1 }));
  for (const T of TABLES) T.wx = T.x - T.side * 0.65; // the wheel sits at the aisle end
  {
    const B = new Batch();
    const carpet = new THREE.Mesh(new THREE.PlaneGeometry(15, 25), toonMap(carpetTex()));
    carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0, 1.5); carpet.receiveShadow = true;
    CA.add(carpet);
    const wall = toonMap(plasterTex('#efdcb4', 5)), wood = toonMap(woodTex('#6a4428', 4, 3)), ceilM = toon('#f3e6c8');
    ceilM.userData.noCast = true;
    const wallN = toonMap(plasterTex('#efdcb4', 6)); wallN.userData.noCast = true;
    B.box(wall, 15, 7, 0.4, 0, 3.5, -11.2, { noEdge: true });
    B.box(wallN, 0.4, 7, 25, -7.4, 3.5, 1.5, { noEdge: true });
    B.box(wallN, 0.4, 7, 25, 7.4, 3.5, 1.5, { noEdge: true });
    B.box(ceilM, 15, 0.3, 25, 0, 6.6, 1.5, { noEdge: true });
    B.box(wood, 14.6, 0.9, 0.12, 0, 0.45, -10.95, { noEdge: true });
    for (const sx of [-1, 1]) B.box(wood, 0.12, 0.9, 24, sx * 7.15, 0.45, 1.5, { noEdge: true });
    // gilt pilasters and tall mirrors on the back and side walls
    for (const x of [-6, -3, 0, 3, 6]) { B.box(GOLD, 0.34, 5.6, 0.16, x, 3.7, -10.95, { hull: 0.02 }); B.box(GOLD, 0.6, 0.28, 0.24, x, 6.3, -10.9, { hull: 0.02 }); }
    for (const x of [-4.5, -1.5, 1.5, 4.5]) { B.box(GOLD, 1.9, 3.5, 0.08, x, 3.4, -10.96, { hull: 0.02 }); B.box(flat('#bfe4ee'), 1.66, 3.26, 0.1, x, 3.4, -10.94, { noEdge: true }); B.box(flat('#e9f7fa'), 0.3, 3.26, 0.11, x - 0.35, 3.4, -10.935, { rz: 0.0, noEdge: true }); }
    for (const sx of [-1, 1]) for (const z of [-7.5, -3, 1.5, 6, 10.5]) {
      B.box(GOLD, 0.16, 5.6, 0.34, sx * 7.15, 3.7, z, { hull: 0.02 });
      if (z < 10) { B.box(GOLD, 0.08, 3.5, 1.9, sx * 7.16, 3.4, z + 2.25, { hull: 0.02 }); B.box(flat('#bfe4ee'), 0.1, 3.26, 1.66, sx * 7.14, 3.4, z + 2.25, { noEdge: true }); }
    }
    // brass plate MONTE CARLO over the back wall and on a stand by the hook
    B.box(flat(INK), 5.3, 1.0, 0.08, 0, 5.75, -10.9, { noEdge: true });
    B.plane(label(['MONTE CARLO'], { w: 1200, h: 220, bg: GOLD }), 5.2, 0.9, 0, 5.75, -10.85);
    B.cyl(GOLD, 0.04, 0.04, 2.3, 3.3, 1.15, 7.4, { seg: 8, hull: 0.012 });
    B.cyl(GOLD, 0.26, 0.3, 0.06, 3.3, 0.03, 7.4, { seg: 12, hull: 0.012 });
    B.box(flat(INK), 2.1, 0.66, 0.06, 3.3, 2.45, 7.4, { noEdge: true });
    B.plane(label(['MONTE CARLO'], { w: 1000, h: 300, bg: GOLD }), 2.0, 0.58, 3.3, 2.45, 7.44);
    // chandeliers
    for (const [x, z] of [[-2.3, -6.5], [2.3, -6.5], [-2.3, -2], [2.3, -2], [-2.3, 2.5], [2.3, 2.5], [0, 7.4]]) {
      B.cyl('#8a7038', 0.02, 0.02, 1.5, x, 5.7, z, { seg: 5, noEdge: true });
      B.add(new THREE.TorusGeometry(0.62, 0.045, 6, 22), toon(GOLD), TM(x, 4.9, z, { rx: Math.PI / 2 }));
      B.add(new THREE.TorusGeometry(0.34, 0.035, 6, 18), toon(GOLD), TM(x, 4.55, z, { rx: Math.PI / 2 }));
      for (let i = 0; i < 8; i++) B.sph(flat('#fff0b8'), 0.09, x + 0.62 * Math.cos(i * TAU / 8), 5.03, z + 0.62 * Math.sin(i * TAU / 8));
      for (let i = 0; i < 5; i++) B.sph(flat('#fff6d8'), 0.07, x + 0.34 * Math.cos(i * TAU / 5), 4.66, z + 0.34 * Math.sin(i * TAU / 5));
      B.sph(GOLD, 0.1, x, 4.4, z, { hull: 0.012 });
    }
    // potted palms and velvet-rope posts for depth
    for (const [x, z] of [[-6.3, 9.5], [6.3, 4.5], [-6.3, -0.5], [6.3, -9]]) {
      B.cyl('#8a3c34', 0.32, 0.24, 0.6, x, 0.3, z, { seg: 12, hull: 0.02 });
      for (let i = 0; i < 7; i++) B.box(i % 2 ? '#3a8b45' : '#1d5434', 0.16, 1.5, 0.03, x + 0.28 * Math.cos(i * 0.9), 1.25, z + 0.28 * Math.sin(i * 0.9), { rz: 0.5 * Math.cos(i * 0.9), rx: -0.5 * Math.sin(i * 0.9), noEdge: true });
    }
    // tables
    const felt = toonMap(feltTex()), legW = toonMap(woodTex('#5a3a26', 9, 1));
    for (const T of TABLES) {
      B.box(legW, 2.5, 0.16, 1.3, T.x, 0.76, T.z, { hull: 0.02 });
      B.plane(felt, 2.36, 1.16, T.x, 0.842, T.z, { rx: -Math.PI / 2, ry: 0, rz: T.side > 0 ? 0 : Math.PI });
      for (const dx of [-1.05, 1.05]) for (const dz of [-0.5, 0.5]) B.cyl(legW, 0.07, 0.05, 0.7, T.x + dx, 0.35, T.z + dz, { seg: 8, hull: 0.012 });
      // table number on a brass post at the outer end
      const px = T.x + T.side * 1.45;
      B.cyl(GOLD, 0.03, 0.03, 2.0, px, 1.0, T.z - 0.5, { seg: 8, hull: 0.01 });
      B.box(flat(INK), 0.98, 0.42, 0.05, px, 2.15, T.z - 0.5, { noEdge: true });
      B.plane(label(['TABLE ' + T.n], { w: 700, h: 280, bg: GOLD }), 0.9, 0.36, px, 2.15, T.z - 0.47);
    }
    CA.add(B.build());
  }
  // wheels: one per table. wheels[5] (table 6) carries the scratch; it is swapped with table 5's overnight.
  const wheels = TABLES.map((T, i) => {
    const wh = makeWheel({ scratched: i === 5 });
    wh.g.position.set(T.wx, 0.845, T.z);
    CA.add(wh.g);
    return wh;
  });
  const scratchRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 6, 24), flat(GOLDL));
  scratchRing.rotation.x = Math.PI / 2;
  scratchRing.position.set(0.07, 0.14, 0.39);
  wheels[5].g.add(scratchRing);

  // clerks (one per table) with notebooks, croupiers at tables 5 and 6
  const notebook = () => {
    const n = new THREE.Group(), b = new Batch();
    b.box('#fbf6e6', 0.2, 0.26, 0.02, 0, 0, 0, { hull: 0.01 });
    b.box('#3d4a5a', 0.21, 0.035, 0.025, 0, 0.12, 0, { noEdge: true });
    n.add(b.build());
    n.position.set(-0.2, 0.93, 0.05); n.rotation.z = 0.1;
    return n;
  };
  TABLES.forEach((T, i) => {
    const c = regChar(CA, makeCharacter(i % 2 ? clerkA : clerkB), T.x + T.side * 0.55, 0, T.z - 0.98, 0, (t) => {
      const sc = Math.sin(t * 12 + i * 2) * 0.03;
      c.pose({ hip: 0.008 * Math.sin(t * 2.2 + i), head: -0.12 + 0.04 * Math.sin(t * 1.1 + i), armL: { x: -0.2, y: 0.95, bend: -1 }, armR: { x: -0.02 + sc, y: 0.98 + Math.abs(sc) * 0.5, bend: 1 }, mouth: 'smile', blink: Math.abs(((t + i) % 3.1) - 1.5) < 0.07 });
    });
    c.body.add(notebook());
  });
  for (const i of [4, 5]) {
    const T = TABLES[i];
    const c = regChar(CA, makeCharacter(croupSet), T.wx - T.side * 0.05, 0, T.z - 0.98, 0, (t) => {
      c.pose({ hip: 0.006 * Math.sin(t * 2 + i), head: 0.05 * Math.sin(t * 0.9 + i), armR: { x: 0.3, y: 0.98 + 0.03 * Math.sin(t * 3 + i), bend: 1 }, armL: { hang: -0.1 }, mouth: 'smile', blink: Math.abs(((t + i) % 2.7) - 1.1) < 0.07 });
    });
  }

  // hook: Jagger pays six clerks in a row
  const hookClerks = [0, 1, 2, 3, 4, 5].map((i) => {
    const c = regChar(CA, makeCharacter(i % 2 ? clerkB : clerkA), -0.75 + i * 0.74, 0, 9.25 - i * 0.42, -0.15, (t) => {
      const got = smooth((t - (0.25 + i * 0.5)) / 0.25);
      c.g.visible = t < 4.4;
      c.pose({ hip: 0.01 * Math.sin(t * 2.4 + i), head: -0.06 * got, armR: { x: lerp(0.2, 0.36, 1 - got), y: lerp(0.98, 1.08, 1 - got), bend: 1 }, armL: { x: -0.2, y: 0.95, bend: -1 }, mouth: got > 0.5 ? 'grin' : 'smile', blink: Math.abs(((t + i * 0.4) % 2.6) - 1.2) < 0.07 });
    });
    c.body.add(notebook());
    return c;
  });
  const coins = hookClerks.map((c, i) => {
    const m = new THREE.Group();
    m.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.014, 12), toon(GOLDL)), new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.02, 12), hullMat));
    m.rotation.x = Math.PI / 2;
    CA.add(m);
    return { m, at: 0.08 + i * 0.5, to: V3(-0.75 + i * 0.74 + 0.3, 1.02, 9.25 - i * 0.42 + 0.05) };
  });
  const JH = V3(-1.75, 0, 9.35);
  anims.push((t) => {
    for (const k of coins) {
      const u = clamp01((t - k.at) / 0.34);
      k.m.visible = t < 4.4 && u > 0 && u < 1;
      k.m.position.lerpVectors(V3(JH.x + 0.4, 1.15, JH.z + 0.05), k.to, u);
      k.m.position.y += 0.35 * Math.sin(Math.PI * u);
      k.m.rotation.z = t * 20;
    }
  });

  // Jagger in the casino: hook -> table 6 -> table 5 (the scratch)
  const J6 = V3(TABLES[5].x + 1.55, 0, 2.75), J5 = V3(-0.55, 0, 2.3);
  const jagAt = (t) => {
    if (t < 8) return { p: JH, walk: 0 };
    const u = smooth((t - W.losing - 0.25) / 1.6);
    const p = V3(lerp(J6.x, J5.x, u), 0, lerp(J6.z, J5.z, u) + 1.4 * Math.sin(Math.PI * u));
    return { p, walk: u > 0 && u < 1 ? 1 : 0, u };
  };
  const jagPose = (c, t) => {
    const { p, walk, u } = jagAt(t);
    c.g.position.copy(p);
    if (walk) { c.pose({ ...walkPose(t * 2.6), mouth: 'smile', blink: false }); return; }
    if (t < 8) { // paying out
      const k = (t - 0.08) / 0.5, f = k - Math.floor(k), toss = t < 3.1 ? Math.sin(Math.PI * clamp01(f * 2.2)) : 0;
      c.pose({ hip: 0.01 * Math.sin(t * 2.5), lean: 0.03, head: -0.05, armR: { x: 0.36 + 0.14 * toss, y: 1.05 + 0.12 * toss, bend: 1 }, armL: { hang: -0.12 }, mouth: 'smile', blink: Math.abs((t % 2.9) - 1.4) < 0.07 });
      return;
    }
    const win = (t > W.won - 0.2 && t < W.fought + 1.5) || t > W.wonAgain - 0.3;
    const cheer = win ? 0.04 * Math.abs(Math.sin(t * 7)) : 0;
    const peer = u >= 1 && t < W.wonAgain - 0.3;
    c.pose({ hip: cheer, lean: peer ? -0.14 : 0, head: peer ? -0.22 : 0.02 * Math.sin(t * 1.3),
      armR: win ? { x: 0.4, y: 1.5 + cheer * 3, bend: 1 } : { x: 0.3, y: 0.98, bend: 1 }, armL: peer ? { x: -0.45, y: 1.05, bend: -1 } : win ? { x: -0.4, y: 1.45, bend: -1 } : { x: -0.3, y: 0.98, bend: -1 },
      mouth: win ? 'grin' : (t > W.losing - 0.1 && !peer ? 'o' : 'smile'), blink: Math.abs((t % 3.1) - 1.4) < 0.07 });
  };
  const jC = regChar(CA, makeCharacter(jagCalm), JH.x, 0, JH.z, 0.1, (t) => jagPose(jC, t));
  const jH = regChar(CA, makeCharacter(jagHappy), JH.x, 0, JH.z, 0.1, (t) => jagPose(jH, t));
  const jW = regChar(CA, makeCharacter(jagWide), JH.x, 0, JH.z, 0.1, (t) => jagPose(jW, t));
  const jS = regChar(CA, makeCharacter(jagSmug), JH.x, 0, JH.z, 0.1, (t) => jagPose(jS, t));
  anims.push((t) => {
    const inCasino = t < 4.4 || t > 28.8;
    const happy = (t > W.won - 0.2 && t < W.fought + 0.6) || t > W.wonAgain - 0.3;
    const wide = t > W.losing - 0.15 && t < W.losing + 0.95;
    const smug = t > W.losing + 0.95 && t <= W.wonAgain - 0.3;
    jH.g.visible = inCasino && happy;
    jW.g.visible = inCasino && !happy && wide;
    jS.g.visible = inCasino && !happy && !wide && smug;
    jC.g.visible = inCasino && !happy && !wide && !smug;
  });
  // chips: his pile at table 6 grows, then shrinks; a new pile at table 5 grows on "won again"
  const pile6 = makeStacks(12, 5), pile5 = makeStacks(12, 6), bank6 = makeStacks(8, 7);
  pile6.g.position.set(TABLES[5].x + 0.75, 0.845, 2.82);
  pile5.g.position.set(-1.05, 0.845, 2.9);
  bank6.g.position.set(TABLES[5].wx + 0.45, 0.845, 2.25);
  CA.add(pile6.g, pile5.g, bank6.g);
  anims.push((t) => {
    const up = smooth((t - W.won) / 2.6), down = smooth((t - W.losing + 0.1) / 1.0);
    pile6.set(t < 28.8 ? 0 : 0.12 + 0.88 * up * (1 - down) - 0.1 * down);
    bank6.set(t < 28.8 ? 1 : 1 - 0.85 * up * (1 - down));
    pile5.set(smooth((t - W.wonAgain + 0.35) / 1.1));
  });
  // manager: smirks, sweats, smiles, and finally stares
  const MG = V3(0.45, 0, 1.55);
  const mgrPose = (c, t) => {
    const shrug = t > W.letBe - 0.2 && t < 22.3 ? 0.5 + 0.5 * Math.sin((t - W.letBe) * 3) : 0;
    const sweat = t > W.kept && t < W.fought + 0.4, order = t >= W.fought + 0.4 && t < W.moved + 1.4;
    c.pose({ hip: 0.008 * Math.sin(t * 2.1) + (sweat ? 0.02 * Math.sin(t * 17) : 0), lean: sweat ? 0.08 : 0, head: 0.05 * Math.sin(t * 1.2),
      armR: order ? { x: 0.5, y: 1.45, bend: 1 } : { x: 0.36, y: 0.95 + 0.25 * shrug, bend: 1 }, armL: sweat ? { x: -0.2, y: 1.5, bend: -1 } : { x: -0.36, y: 0.95 + 0.25 * shrug, bend: -1 },
      mouth: sweat || t > W.wonAgain - 0.3 ? 'o' : 'grin', blink: Math.abs((t % 2.8) - 1.2) < 0.07 });
  };
  const mS = regChar(CA, makeCharacter(mgrSmug), MG.x, 0, MG.z, 0, (t) => mgrPose(mS, t));
  const mW = regChar(CA, makeCharacter(mgrWide), MG.x, 0, MG.z, 0, (t) => mgrPose(mW, t));
  const mH = regChar(CA, makeCharacter(mgrHappy), MG.x, 0, MG.z, 0, (t) => mgrPose(mH, t));
  anims.push((t) => {
    const wide = (t > W.kept && t < W.fought + 0.4) || t > W.wonAgain - 0.3, happy = t > W.losing - 0.2 && t < W.wonAgain - 0.3;
    mW.g.visible = t > 8 && wide; mH.g.visible = t > 8 && !wide && happy; mS.g.visible = t > 8 && !wide && !happy;
  });
  // porters swap the wheels of tables 5 and 6 on "moved"
  const SW0 = W.moved - 0.35, SW1 = W.tables + 0.35;
  const porters = [0, 1].map((k) => {
    const dir = k ? 1 : -1, z = k ? 4.25 : 3.55; // k = 0 carries the scratched wheel from table 6 to table 5
    const x0 = -dir * TABLES[5].wx, x1 = dir * TABLES[5].wx;
    const c = regChar(CA, makeCharacter(porterSet), 0, 0, z, 0, (t) => {
      const a = smooth((t - (SW0 - 0.9)) / 0.9), b = clamp01((t - SW0) / (SW1 - SW0)), d = smooth((t - SW1) / 0.9);
      const x = lerp(-dir * 6.3, x0, a) + (x1 - x0) * smooth(b) + (dir * 6.3 - x1) * d;
      c.g.position.x = x;
      c.g.visible = t > SW0 - 0.9 && t < SW1 + 0.9;
      const carrying = b > 0 && b < 1;
      c.pose({ ...walkPose(t * 2.5 + k * 0.5), ...(carrying ? { armR: { x: 0.28, y: 1.25, bend: 1 }, armL: { x: -0.28, y: 1.25, bend: -1 } } : {}), mouth: 'smile', blink: false });
    });
    return { c, k, z, x0, x1 };
  });
  anims.push((t) => {
    const b = clamp01((t - SW0) / (SW1 - SW0)), lift = Math.sin(Math.PI * clamp01(b * 6)) > 0 && b < 1 / 6 ? smooth(b * 6) : b > 5 / 6 ? smooth((1 - b) * 6) : 1;
    const A = wheels[5], Bw = wheels[4];
    const swapped = t >= SW1, moving = b > 0 && b < 1;
    for (const [wh, P, home, away] of [[A, porters[0], TABLES[5], TABLES[4]], [Bw, porters[1], TABLES[4], TABLES[5]]]) {
      if (moving) wh.g.position.set(P.c.g.position.x, 0.845 + 0.45 * lift, lerp(home.z, P.z - 0.25, lift));
      else { const T = swapped ? away : home; wh.g.position.set(T.wx, 0.845, T.z); }
    }
    // rotors turn, balls circle; on the biased wheel the ball keeps settling on the same side
    wheels.forEach((wh, i) => {
      const spinning = !(moving && i >= 4);
      wh.rotor.rotation.y = spinning ? -t * (1.6 + 0.2 * i) : 0;
      const cyc = (t * 0.45 + i * 0.37) % 1, fast = Math.min(1, cyc / 0.65);
      const settle = i === 5 ? 2.2 + 0.25 * Math.sin(Math.floor(t * 0.45 + i * 0.37) * 5) : (Math.floor(t * 0.45 + i * 0.37) * 2.4 + i) % TAU;
      const ang = settle + (1 - fast) * (1 - fast) * 22;
      setBall(wh, ang, lerp(0.385, 0.285, smooth((fast - 0.6) / 0.4)), lerp(0.15, 0.135, smooth((fast - 0.6) / 0.4)));
    });
    const u = pop((t - W.scratch + 0.1) / 0.3) * (1 - smooth((t - W.wonAgain - 0.2) / 0.4));
    scratchRing.visible = u > 0.01; scratchRing.scale.setScalar(u * (1 + 0.1 * Math.sin(t * 8)));
  });

  // =============================================================================
  // MILL (x = 100)
  // =============================================================================
  const ML = place('mill');
  const MX = 100;
  const spindles = [];
  let flywheel = null;
  {
    const B = new Batch();
    const brick = toonMap(brickTex('#a9573f', 3)), wood = toonMap(woodTex('#8a6440', 6, 5, [6, 6])), iron = toonMap(ironTex('#4d5a62', 3, [2, 1])), beam = toonMap(woodTex('#6a4a30', 9, 1));
    B.box(wood, 22, 0.2, 16, MX, -0.1, 1, { noEdge: true });
    B.box(brick, 22, 7, 0.4, MX, 3.5, -3.6, { noEdge: true });
    const wallN = toonMap(brickTex('#a9573f', 4)); wallN.userData.noCast = true;
    B.box(wallN, 0.4, 7, 16, MX - 9, 3.5, 1, { noEdge: true });
    B.box(wallN, 0.4, 7, 16, MX + 9, 3.5, 1, { noEdge: true });
    const ceil = toon('#c9b089'); ceil.userData.noCast = true;
    B.box(ceil, 22, 0.3, 16, MX, 6.4, 1, { noEdge: true });
    for (const x of [MX - 6.5, MX - 3.3, MX + 3.3, MX + 6.5]) { // tall mill windows
      B.box(flat('#cfeaf5'), 1.7, 2.8, 0.1, x, 3.5, -3.38, { noEdge: true });
      B.box(beam, 1.9, 0.12, 0.14, x, 4.95, -3.36, { noEdge: true }); B.box(beam, 1.9, 0.12, 0.14, x, 2.05, -3.36, { noEdge: true });
      for (const dx of [-0.9, -0.3, 0.3, 0.9]) B.box(beam, 0.08, 2.9, 0.12, x + dx, 3.5, -3.36, { noEdge: true });
      B.box(beam, 1.8, 0.08, 0.12, x, 3.5, -3.36, { noEdge: true });
    }
    B.box(flat(INK), 3.3, 0.86, 0.08, MX, 4.3, -3.36, { noEdge: true });
    B.plane(label(['YORKSHIRE MILL'], { w: 1100, h: 270, bg: '#efe2c0' }), 3.2, 0.78, MX, 4.3, -3.31);
    for (const x of [MX - 5, MX, MX + 5]) B.box(beam, 0.3, 0.3, 16, x, 6.1, 1, { noEdge: true });
    // line shaft with belt down to the frame
    B.cyl(iron, 0.07, 0.07, 18, MX, 5.4, -1.0, { rz: Math.PI / 2, seg: 8, noEdge: true });
    for (const x of [MX - 3.6, MX + 3.6]) B.cyl(iron, 0.34, 0.34, 0.2, x, 5.4, -1.0, { rz: Math.PI / 2, seg: 16, hull: 0.02 });
    B.box('#5a4632', 0.14, 3.6, 0.03, MX - 3.6, 3.6, -0.68, { noEdge: true });
    B.box('#5a4632', 0.14, 3.6, 0.03, MX - 3.6, 3.6, -1.32, { noEdge: true });
    // the spinning frame
    B.box(iron, 6.6, 0.16, 0.7, MX, 0.82, -1.0, { hull: 0.02 });
    B.box(iron, 6.6, 0.1, 0.5, MX, 2.3, -1.25, { hull: 0.02 });
    for (const dx of [-3.2, -1.1, 1.1, 3.2]) { B.box(iron, 0.14, 0.8, 0.6, MX + dx, 0.4, -1.0, { hull: 0.015 }); B.box(iron, 0.1, 1.5, 0.1, MX + dx, 1.6, -1.3, { hull: 0.012 }); }
    for (let i = 0; i < 9; i++) B.cyl('#e9dcc0', 0.1, 0.1, 0.34, MX - 2.64 + i * 0.66, 2.55, -1.25, { seg: 10, hull: 0.012 }); // roving bobbins on top
    for (const [x, z, s] of [[MX + 5.2, 0.6, 0.8], [MX + 5.9, 0.2, 0.7], [MX - 6.2, 0.9, 0.8]]) crate(B, x, 0, z, s, 0.3);
    B.box('#e9dcc0', 1.2, 0.5, 0.8, MX - 5.2, 0.25, 1.0, { hull: 0.02 }); // bale
    ML.add(B.build());
    // spindles (the one at index 5 wobbles)
    for (let i = 0; i < 9; i++) {
      const s = new THREE.Group(), b = new Batch();
      b.cyl('#8a8f92', 0.022, 0.03, 1.0, 0, 0.5, 0, { seg: 6, noEdge: true });
      b.cyl('#f3e9d0', 0.1, 0.15, 0.62, 0, 0.42, 0, { seg: 12, hull: 0.014 });
      b.cyl('#8a6440', 0.16, 0.16, 0.05, 0, 0.1, 0, { seg: 12, hull: 0.01 });
      for (let k = 0; k < 4; k++) b.box('#d8c9a6', 0.012, 0.56, 0.02, 0.118 * Math.cos(k * 1.57), 0.42, 0.118 * Math.sin(k * 1.57), { noEdge: true });
      s.add(b.build());
      s.position.set(MX - 2.64 + i * 0.66, 0.9, -0.9);
      ML.add(s);
      spindles.push(s);
    }
    // flywheel at the left end
    flywheel = new THREE.Group();
    const fb = new Batch();
    fb.add(new THREE.TorusGeometry(0.95, 0.09, 8, 28), toonMap(ironTex('#4d5a62', 5)), TM(0, 0, 0));
    fb.add(new THREE.TorusGeometry(0.99, 0.11, 8, 28), hullMat, TM(0, 0, 0));
    for (let i = 0; i < 6; i++) fb.box(toonMap(ironTex('#4d5a62', 5)), 0.08, 1.8, 0.06, 0, 0, 0, { rz: (i * Math.PI) / 6, noEdge: true });
    fb.cyl('#8a8f92', 0.14, 0.14, 0.2, 0, 0, 0, { rx: Math.PI / 2, seg: 12, hull: 0.012 });
    flywheel.add(fb.build());
    flywheel.position.set(MX - 4.3, 1.5, -1.0);
    ML.add(flywheel);
    const fs = new Batch();
    fs.box(toonMap(ironTex('#4d5a62', 3)), 0.5, 1.5, 0.9, MX - 4.3, 0.75, -1.35, { hull: 0.02 });
    ML.add(fs.build());
  }
  const WOB = 5;
  const wobRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 6, 26), flat(GOLDL));
  wobRing.rotation.x = Math.PI / 2;
  wobRing.position.set(MX - 2.64 + WOB * 0.66, 1.55, -0.9);
  ML.add(wobRing);
  anims.push((t) => {
    spindles.forEach((s, i) => {
      s.rotation.set(0, t * 14 + i, 0);
      if (i === WOB) { const a = t * 9; s.rotation.set(0.11 * Math.cos(a), t * 14, 0.11 * Math.sin(a), 'YXZ'); }
    });
    flywheel.rotation.z = -t * 2.2;
    const u = pop((t - W.noWheel) / 0.3);
    wobRing.visible = u > 0.01; wobRing.scale.setScalar(u * (1 + 0.08 * Math.sin(t * 7)));
  });
  const jM = regChar(ML, makeCharacter(jagCalm), MX + 1.25, 0, -0.1, -0.1, (t) => {
    const tap = t > W.knew ? Math.max(0, Math.sin((t - W.knew) * 8)) * 0.05 : 0, pt = smooth((t - W.machines) / 0.5);
    jM.pose({ hip: 0.008 * Math.sin(t * 2.3), lean: -0.05 * pt, head: -0.14 * pt, armL: { x: lerp(-0.25, -0.5, pt) - tap, y: lerp(0.95, 1.3, pt) + tap, bend: 1 }, armR: { hang: 0.12 }, mouth: 'smile', blink: Math.abs((t % 2.9) - 1.3) < 0.07 });
  });
  const millHand = regChar(ML, makeCharacter(millSet), MX - 2.2, 0, 0.1, 0.2, (t) => {
    const wk = Math.sin(t * 5) * 0.06;
    millHand.pose({ hip: 0.008 * Math.sin(t * 2), head: 0.08, armR: { x: 0.3 + wk, y: 1.3, bend: 1 }, armL: { x: -0.2, y: 1.25 - wk, bend: -1 }, mouth: 'smile', blink: Math.abs((t % 3.3) - 1.1) < 0.07 });
  });

  // =============================================================================
  // HOTEL ROOM (x = 200)
  // =============================================================================
  const HR = place('hotel');
  const HX = 200, LIST_X = (i) => HX - 1.75 + i * 0.64;
  const ticks = [], rings = [];
  let tag6 = null;
  {
    const B = new Batch();
    const paper = toonMap(wallpaperTex('#2f6f6a', '#285f5b', 3)), wood = toonMap(woodTex('#6a4428', 4, 3)), floor = toonMap(woodTex('#a9794d', 8, 6, [5, 5]));
    B.box(floor, 12, 0.2, 10, HX, -0.1, 1.5, { noEdge: true });
    B.box(paper, 12, 5, 0.3, HX, 2.5, -2.2, { noEdge: true });
    const pn = toonMap(wallpaperTex('#2f6f6a', '#285f5b', 4)); pn.userData.noCast = true;
    B.box(pn, 0.3, 5, 10, HX - 5, 2.5, 1.5, { noEdge: true });
    B.box(pn, 0.3, 5, 10, HX + 5, 2.5, 1.5, { noEdge: true });
    const ceil = toon('#e9dcc0'); ceil.userData.noCast = true;
    B.box(ceil, 12, 0.3, 10, HX, 4.6, 1.5, { noEdge: true });
    B.box(wood, 11.6, 0.3, 0.1, HX, 0.15, -2.02, { noEdge: true });
    B.box(wood, 11.6, 0.1, 0.08, HX, 3.75, -2.03, { noEdge: true });
    // six lists pinned to the wall, numbered
    for (let i = 0; i < 6; i++) {
      const x = LIST_X(i);
      B.box(flat(INK), 0.56, 2.24, 0.02, x, 1.95, -2.03, { noEdge: true });
      B.plane(new THREE.MeshBasicMaterial({ map: listTex(40 + i, i === 5 ? HOT : null) }), 0.52, 2.2, x, 1.95, -2.015);
      B.sph('#d8312a', 0.035, x, 3.02, -1.99);
      B.box(flat(INK), 0.48, 0.34, 0.03, x, 3.32, -2.03, { noEdge: true });
      B.plane(label([String(i + 1)], { w: 300, h: 220, bg: GOLD }), 0.42, 0.29, x, 3.32, -2.01);
    }
    // side table with lamp, bed end, window with moon, travelling trunk
    B.box(wood, 0.8, 0.06, 0.6, HX + 3.0, 0.8, -1.5, { hull: 0.015 });
    for (const dx of [-0.32, 0.32]) for (const dz of [-0.22, 0.22]) B.cyl(wood, 0.03, 0.03, 0.78, HX + 3.0 + dx, 0.39, -1.5 + dz, { seg: 6 });
    B.cyl(GOLD, 0.1, 0.12, 0.04, HX + 3.0, 0.85, -1.5, { seg: 10, hull: 0.01 });
    B.cyl(GOLD, 0.02, 0.02, 0.4, HX + 3.0, 1.05, -1.5, { seg: 6 });
    B.cyl('#f3d9a0', 0.12, 0.24, 0.3, HX + 3.0, 1.38, -1.5, { seg: 12, hull: 0.012 });
    B.sph(flat('#fff0b8'), 0.09, HX + 3.0, 1.26, -1.5);
    B.box(flat('#1c2a48'), 1.3, 1.9, 0.06, HX - 3.6, 2.4, -2.02, { noEdge: true });
    B.sph(flat('#fff6d8'), 0.2, HX - 3.3, 2.9, -1.98, { sx: 1, sy: 1, sz: 0.1 });
    for (const dx of [-0.68, 0, 0.68]) B.box(wood, 0.08, 2.0, 0.1, HX - 3.6 + dx, 2.4, -1.99, { noEdge: true });
    for (const y of [1.42, 2.4, 3.38]) B.box(wood, 1.44, 0.08, 0.1, HX - 3.6, y, -1.99, { noEdge: true });
    B.box('#8a3c34', 0.5, 2.3, 0.08, HX - 4.5, 2.4, -1.96, { noEdge: true }); B.box('#8a3c34', 0.5, 2.3, 0.08, HX - 2.7, 2.4, -1.96, { noEdge: true });
    B.box(toonMap(woodTex('#a26a3c', 14, 1)), 1.1, 0.6, 0.6, HX - 3.4, 0.3, -1.3, { ry: 0.15, hull: 0.02 });
    B.box(toon('#8a3c34'), 5.0, 0.02, 3.0, HX, 0.012, 0.3, { noEdge: true });
    HR.add(B.build());
    const F = new Batch(); // foreground bed end, soft in the bokeh
    F.box(wood, 2.4, 1.0, 0.12, HX - 2.6, 0.5, 3.0, { hull: 0.02 });
    F.box('#e9dcc0', 2.2, 0.3, 1.4, HX - 2.6, 0.75, 3.8, { hull: 0.02 });
    for (const dx of [-1.2, 1.2]) F.sph(GOLD, 0.1, HX - 2.6 + dx, 1.08, 3.0, { hull: 0.012 });
    HR.add(F.build());
    for (let i = 0; i < 5; i++) { // green ticks on the five fair wheels
      const tk = new THREE.Group(), m = flat('#2f9a55');
      const a = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.2, 0.02), m), b = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42, 0.02), m);
      a.rotation.z = 0.75; a.position.set(-0.12, -0.08, 0); b.rotation.z = -0.6; b.position.set(0.06, 0.02, 0);
      tk.add(a, b);
      tk.position.set(LIST_X(i), 0.62, -1.98);
      HR.add(tk); ticks.push(tk);
    }
    for (const [row, col] of HOT.cells) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.014, 6, 22), flat('#e8392c'));
      r.scale.set(1.25, 0.8, 1);
      r.position.set(LIST_X(5) + (col ? 0.114 : -0.114) + (0.52 * (72 - 128) / 256) * 0 + (col ? 0 : 0) - 0.0, 1.95 + 1.1 - ((44 + row * 58) / 1024) * 2.2, -1.99);
      HR.add(r); rings.push(r);
    }
    tag6 = tagMesh(HR, ['TABLE 6'], 0.9, 0.36, LIST_X(5), 0.6, -1.95, { bg: '#e8392c', fg: '#fff6e6' });
  }
  // list number x positions: texture columns at 72 and 184 of 256 px across a 0.52 m strip
  rings.forEach((r, i) => { const col = HOT.cells[i][1]; r.position.x = LIST_X(5) + ((col ? 184 : 72) / 256 - 0.5) * 0.52; });
  const jHotel = regChar(HR, makeCharacter(jagCalm), LIST_X(5) + 0.85, 0, -1.3, -0.2, (t) => {
    const found = smooth((t - W.sixth) / 0.4), bet = smooth((t - W.bet + 0.15) / 0.3);
    const scan = Math.sin(t * 2.2) * 0.12 * (1 - found);
    jHotel.pose({ hip: 0.008 * Math.sin(t * 2.3) + 0.03 * bet * Math.abs(Math.sin(t * 8)), lean: -0.05, head: -0.12 + 0.2 * bet,
      armL: bet > 0.5 ? { x: -0.35, y: 1.55, bend: -1 } : { x: -0.5, y: 1.35 + scan + 0.2 * found, bend: 1 }, armR: bet > 0.5 ? { x: 0.35, y: 1.5, bend: 1 } : { hang: 0.12 }, mouth: bet > 0.5 ? 'grin' : found > 0.5 ? 'o' : 'smile', blink: Math.abs((t % 3.0) - 1.3) < 0.07 });
  });
  anims.push((t) => {
    ticks.forEach((tk, i) => show(tk, t, W.five + i * 0.13, 0.2));
    rings.forEach((r, i) => { const u = pop((t - (W.few + i * 0.14)) / 0.2); r.visible = u > 0.01; r.scale.set(1.25 * u, 0.8 * u, 1); });
    show(tag6, t, W.sixth, 0.25);
  });

  // =============================================================================
  // BLUEPRINT (x = 300): why it worked; x = 309: the rebuilt wheel
  // =============================================================================
  const BP = place('blueprint');
  const BX = 300;
  const big = makeWheel({ k: 0.3 });
  const bigTilt = new THREE.Group();
  const bars = [];
  let spindlePin = null, bubble = null, tTilt = null, tWorn = null, tOne = null, tMany = null, wornRing = null, sameArc = null, tNot = null;
  {
    const B = new Batch();
    B.box(toon('#1b3350'), 60, 0.2, 30, BX + 5, -0.1, 4, { noEdge: true });
    B.box(toonMap(gridTex()), 60, 16, 0.3, BX + 5, 8, -1.6, { noEdge: true });
    // easel for the big wheel
    const wood = toonMap(woodTex('#8a6440', 6, 1));
    for (const dx of [-1.3, 1.3]) B.box(wood, 0.14, 2.4, 0.14, BX + dx, 1.1, -0.6, { rx: -0.25, hull: 0.02 });
    B.box(wood, 3.2, 0.14, 0.4, BX, 0.95, 0.2, { hull: 0.02 });
    // chart board above
    B.box(flat(INK), 4.3, 2.9, 0.06, BX, 6.35, -1.2, { noEdge: true });
    B.box(toon('#fbf6e6'), 4.2, 2.8, 0.08, BX, 6.35, -1.18, { noEdge: true });
    B.box(flat(INK), 3.8, 0.05, 0.1, BX, 5.3, -1.12, { noEdge: true });
    B.plane(label(['HOW OFTEN EACH NUMBER WINS'], { w: 1100, h: 150, bg: '#fbf6e6', border: false }), 3.6, 0.3, BX, 7.5, -1.13);
    // level tube
    B.box(wood, 1.7, 0.1, 0.3, BX, 0.52, 1.05, { hull: 0.015 });
    B.cyl('#bfe9c8', 0.11, 0.11, 1.4, BX, 0.7, 1.05, { rz: Math.PI / 2, seg: 12, hull: 0.014 });
    for (const dx of [-0.15, 0.15]) B.box(flat(INK), 0.02, 0.24, 0.24, BX + dx, 0.7, 1.05, { noEdge: true });
    // workbench for the rebuilt wheel
    const WX = BX + 9;
    B.box(wood, 2.8, 0.12, 1.3, WX, 0.9, 0, { hull: 0.02 });
    for (const dx of [-1.25, 1.25]) for (const dz of [-0.5, 0.5]) B.box(wood, 0.12, 0.9, 0.12, WX + dx, 0.45, dz, { hull: 0.012 });
    B.box(wood, 2.4, 0.06, 0.2, WX, 0.35, 0.5, { noEdge: true });
    for (const [dx, c] of [[-1.0, '#8a8f92'], [-0.8, '#d8312a'], [1.05, '#8a8f92']]) B.box(c, 0.06, 0.03, 0.34, WX + dx, 0.98, 0.35, { ry: dx, noEdge: true });
    B.box(flat(INK), 3.1, 0.78, 0.06, WX, 3.15, -1.2, { noEdge: true });
    B.plane(label(['NEW ORDER', 'EVERY NIGHT'], { w: 1000, h: 250, bg: GOLDL }), 3.0, 0.7, WX, 3.15, -1.16);
    BP.add(B.build({ cast: false }));
    // the big wheel, tilted to face the camera; its rotor leans on a bent spindle
    big.g.scale.setScalar(4.2);
    bigTilt.add(big.g);
    bigTilt.position.set(BX, 2.75, 0);
    bigTilt.rotation.x = 1.02;
    BP.add(bigTilt);
    spindlePin = new THREE.Group();
    const pb = new Batch();
    pb.cyl(GOLD, 0.012, 0.012, 0.34, 0, 0.17, 0, { seg: 8, hull: 0.004, noEdge: true });
    pb.sph('#e8392c', 0.022, 0, 0.35, 0);
    spindlePin.add(pb.build({ cast: false }));
    spindlePin.position.y = 0.2;
    big.g.add(spindlePin);
    const trueAxis = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.42, 6), flat('#fff6e6'));
    trueAxis.position.y = 0.4;
    big.g.add(trueAxis);
    wornRing = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.006, 6, 20), flat(GOLDL));
    wornRing.rotation.x = Math.PI / 2;
    wornRing.position.set(0.285 * Math.cos(2.2), 0.14, 0.285 * Math.sin(2.2));
    big.g.add(wornRing);
    sameArc = new THREE.Mesh(new THREE.RingGeometry(0.335, 0.355, 24, 1, -2.55, 0.7), new THREE.MeshBasicMaterial({ color: GOLDL, side: THREE.DoubleSide }));
    sameArc.rotation.x = -Math.PI / 2;
    sameArc.position.y = 0.132;
    big.g.add(sameArc);
    bubble = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8), flat('#fffdf4'));
    bubble.position.set(BX, 0.72, 1.12);
    BP.add(bubble);
    tTilt = tagMesh(BP, ['TILTED SPINDLE'], 1.7, 0.36, BX - 1.2, 4.75, 0.9);
    tWorn = tagMesh(BP, ['WORN POCKET'], 1.5, 0.36, BX + 1.3, 1.5, 1.2);
    tNot = tagMesh(BP, ['NOT LEVEL'], 1.0, 0.28, BX - 1.35, 0.72, 1.2, { bg: '#e8392c', fg: '#fff6e6' });
    tOne = tagMesh(BP, ['1 SPIN'], 1.3, 0.38, BX - 1.2, 5.0, -1.0, { bg: '#fbf6e6' });
    tMany = tagMesh(BP, ['THOUSANDS OF SPINS'], 2.3, 0.38, BX + 0.75, 5.0, -1.0);
    const r = rng(8);
    for (let i = 0; i < 13; i++) {
      const hot = i === 3 || i === 7 || i === 10;
      const m = boxMesh(toon(hot ? GOLDL : '#3f8fb4'), 0.2, 1, 0.12, 0.012);
      m.position.set(BX - 1.8 + i * 0.3, 5.35, -1.05);
      BP.add(m);
      bars.push({ m, h: hot ? 1.75 + r() * 0.2 : 0.55 + r() * 0.3, hot });
    }
  }
  anims.push((t) => {
    const lean = 0.09;
    big.rotor.rotation.set(lean * 0.6, -t * 1.5, lean, 'XZY');
    spindlePin.rotation.z = -0.3 * smooth((t - W.tilted + 0.3) / 0.4);
    const cyc = ((t - 43.0) * 0.62) % 1, k = Math.floor((t - 43.0) * 0.62), fast = Math.min(1, cyc / 0.7);
    const settle = 2.2 + 0.22 * Math.sin(k * 5);
    setBall(big, settle + (1 - fast) * (1 - fast) * 20, lerp(0.385, 0.285, smooth((fast - 0.55) / 0.45)), lerp(0.15, 0.136, smooth((fast - 0.55) / 0.45)));
    bubble.position.x = BX + 0.42 + 0.03 * Math.sin(t * 3);
    show(tTilt, t, W.tilted); show(tWorn, t, W.worn); show(tNot, t, W.tilted + 0.5);
    { const u = pop((t - W.worn) / 0.25); wornRing.visible = u > 0.01; wornRing.scale.setScalar(u * (1 + 0.1 * Math.sin(t * 8))); }
    sameArc.visible = t > W.sameWay;
    show(tOne, t, W.oneSpin); show(tMany, t, W.thousands);
    const many = smooth((t - W.thousands) / 0.9);
    bars.forEach((b, i) => {
      const one = i === 5 ? pop((t - W.oneSpin) / 0.25) * 0.12 : 0;
      const h = Math.max(0.012, one * (1 - many) + b.h * many * (0.92 + 0.08 * Math.sin(t * 6 + i)));
      b.m.scale.y = h; b.m.position.y = 5.33 + h / 2;
    });
  });
  // the rebuilt wheel: numbered pocket tiles lift out and go back in a new order on "rearranged"
  const WX = BX + 9;
  const reb = makeWheel({ k: 0.45 });
  reb.g.scale.setScalar(2.4);
  const rebTilt = new THREE.Group();
  rebTilt.add(reb.g);
  rebTilt.position.set(WX, 1.2, 0.05);
  rebTilt.rotation.x = 0.85;
  BP.add(rebTilt);
  const TILE_N = 8, perm = [3, 6, 0, 5, 1, 7, 2, 4];
  const tiles = [];
  for (let i = 0; i < TILE_N; i++) {
    const h = new THREE.Group(), b = new Batch();
    const red = i % 2 === 0;
    b.box(GOLD, 0.11, 0.02, 0.085, 0, 0, 0, { hull: 0.006 });
    b.plane(label([String([7, 28, 12, 35, 3, 26, 19, 4][i])], { w: 220, h: 170, bg: red ? '#d8312a' : '#2b232c', fg: '#fff6e6', border: false, pad: 0.08 }), 0.095, 0.072, 0, 0.012, 0, { rx: -Math.PI / 2 });
    h.add(b.build({ cast: false }));
    reb.g.add(h);
    tiles.push(h);
  }
  const workman = regChar(BP, makeCharacter(workSet), WX - 1.3, 0, 0.55, 0.25, (t) => {
    const busy = t > W.rebuilt - 0.2 ? Math.sin(t * 9) * 0.05 : 0;
    workman.pose({ hip: 0.008 * Math.sin(t * 2.2), lean: -0.06, head: -0.1, armL: { x: -0.2, y: 1.0, bend: -1 }, armR: { x: 0.5 + busy, y: 1.35 + busy, bend: 1 }, mouth: 'smile', blink: Math.abs((t % 2.8) - 1.2) < 0.07 });
  });
  anims.push((t) => {
    reb.rotor.rotation.y = 0;
    setBall(reb, 1.0, 0.385);
    const u = clamp01((t - W.rearranged + 0.15) / 1.5), lift = Math.sin(Math.PI * u), mv = smooth((u - 0.2) / 0.6);
    tiles.forEach((h, i) => {
      const a0 = (i / TILE_N) * TAU + 0.3, a1 = (perm[i] / TILE_N) * TAU + 0.3;
      let d = a1 - a0; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
      const a = a0 + d * mv, r = 0.27;
      h.position.set(r * Math.cos(a), 0.15 + 0.2 * lift * (0.7 + 0.3 * Math.sin(i * 2.1)), r * Math.sin(a));
      h.rotation.y = -a + Math.PI / 2;
    });
  });

  // ---- update ---------------------------------------------------------------------
  const camV = new THREE.Vector3();
  const ranges = [[CA, -60, 60], [ML, 60, 150], [HR, 150, 250], [BP, 250, 360]];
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
