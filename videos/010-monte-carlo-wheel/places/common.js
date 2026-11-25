// 010-monte-carlo-wheel: what the places share (helpers, textures, the roulette wheel, the label board, light moods, people).
// Every place is built in world coordinates (origin [0, 0, 0]):
//   x = 0   : the casino hall — six roulette tables in two columns, hook area at the front (z = 9)
//   x = 100 : a Yorkshire mill floor with a spinning frame
//   x = 200 : Jagger's hotel room with the six lists pinned up
//   x = 300 : blueprint cutaway of a roulette wheel + bar chart; x = 309: the rebuilt wheel on a workbench
import * as THREE from 'three';
import { INK, rng, toon, toonMap, flat, tex, wear, woodTex, signTex, hullMat, Batch } from '@kit/kit.js';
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
export const GOLD = '#e0b354', GOLDL = '#f5be32';

// ---- textures -----------------------------------------------------------------
export const RED_NUMS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export const ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
export function wheelTex() {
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
export function carpetTex() {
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
export function feltTex() {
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
export function listTex(seed, hot) {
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
export const HOT = { nums: [7, 19, 28], cells: [[1, 0], [3, 1], [4, 0], [6, 1], [8, 0], [9, 1], [11, 0], [13, 1], [14, 0], [16, 1]] };
export function wallpaperTex(base, stripe, seed) {
  return tex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    c.fillStyle = stripe;
    for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 22, h);
    wear(c, w, h, rng(seed), { stains: 5, chips: 2, scratches: 3 });
  }, [4, 2]);
}
export function gridTex() {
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
export function makeWheel(o = {}) {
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
export function setBall(wh, ang, rad, y = 0.15) { wh.ball.position.set(rad * Math.cos(ang), y, rad * Math.sin(ang)); }

export const CHIP_COL = ['#d8312a', '#2f6f9a', '#2f9a55', '#f5be32', '#2b232c', '#fbf6e6'];
export function makeStacks(n, seed) {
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


// a framed label board on a parent, and a pop-in
export const tagMesh = (parent, lines, w, h, x, y, z, o = {}) => {
  const p = new THREE.Group(), b = new Batch();
  b.box(flat(INK), w + 0.08, h + 0.08, 0.05, 0, 0, 0, { noEdge: true });
  b.plane(label(lines, { w: 800, h: Math.max(120, Math.round(800 * h / w)), bg: o.bg || GOLDL, fg: o.fg || INK }), w, h, 0, 0, 0.03);
  p.add(b.build({ cast: false }));
  p.position.set(x, y, z);
  parent.add(p);
  return p;
};
export const show = (p, t, at, d = 0.25) => { const u = pop((t - at) / d); p.visible = u > 0.01; p.scale.setScalar(u); };

// light moods (Painted Cel light)
export const CASINO = { key: '#ffe0a8', keyI: 2.0, sky: '#fff0cf', gnd: '#a8604a', hemiI: 1.5, fog: '#f0d9b0', dome: '#fff0d2' };
export const MILL = { key: '#fff0d2', keyI: 2.05, sky: '#dcebf5', gnd: '#a88a6a', hemiI: 1.5, fog: '#e6dcc8', dome: '#f4efe2' };
export const HOTEL = { key: '#ffcf7d', keyI: 1.7, sky: '#8fa6c8', gnd: '#3a3550', hemiI: 1.3, fog: '#26344f', dome: '#354b78' };

// people
export function people() {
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
  return { jagCalm, jagHappy, jagSmug, jagWide, clerkA, clerkB, mgrSmug, mgrWide, mgrHappy, croupSet, porterSet, millSet, workSet };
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
