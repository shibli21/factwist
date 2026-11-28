// 006 place: BRAESS'S PUZZLE, the mechanism reveal (30.89-50.98), one long flight over a toy board.
// Two towns, HOME (S, near the camera, +z) and CITY (E, far, -z). Two routes: left = narrow road S-A then wide road A-E,
// right = wide road S-B then narrow road B-E. A river runs down the middle. On "shortcut" a road slides out from A
// across the river to B; every car takes it, the narrow roads jam, the trip-time dial swings into the red. One yellow cab
// tries the wide road and is stuck at B anyway. Braess drops a ROAD CLOSED barrier at A, the shortcut slides back in
// once it is clear, and the cars spread out again.
// The cars come from a simulation run once at build time (sim.js); everything on screen is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, tufts, tree, grassTex, signTex, scatter, rng } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeStickman, makeCast, ease, back } from '@kit/actor';
import { runSim } from '../sim.js';
import { barricade } from '../streetprops.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const sm = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

// a warm key over the board in a dim blue room
export const PUZZLE = {
  sunDir: dir(28, 58), sun: '#fff0d8', sunI: 2.7,
  top: '#1b2448', hor: '#4a5a8c', gnd: '#141a30', glow: 0.5, disc: 0, envI: 1.05,
  haze: '#1a2140', hazeD: 0.008, charTint: '#fff6ea', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.8, exposure: 1.02, sat: 1.1,
};
const BY = 0.4; // board top
const S = [0, 8.6], E = [0, -8.6], A = [-2.8, 0], B = [2.8, 0];
const OPEN = 38.47;                    // the shortcut is in place
const GATE = W.take - 0.9;                  // the barrier lands at A: no more cars onto the shortcut
const SCALE = 0.17;                   // toy cars are 0.61 m long
const CAB_T = 41.58;                   // the yellow cab leaves HOME by the wide road
const narrowV = (t) => 2.8 + (0.32 - 2.8) * (sm((t - 41.0) / 2.6) - sm((t - 47.8) / 0.6)) + 2.4 * sm((t - 48.0) / 0.6); // (the queue drains fast once the shortcut is gone)
const WIDE_V = 2.0;

function feltTex() {
  return grassTex(5, '#5f8a4a', [10, 16]);
}
// a straight road strip from a to b on the board: asphalt, kerbs, a centre line
function road(a, b, w, kerb, { dashes = true, y = BY + 0.012 } = {}) {
  const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), g = new THREE.Group();
  g.position.set((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2);
  g.rotation.y = Math.atan2(-dz, dx);
  g.add(M(rbox(len + w * 0.6, 0.03, w, 0.012), matte('#3d3a44', 0.75), { cast: false }));
  for (const s of [-1, 1]) g.add(M(rbox(len + w * 0.6, 0.05, 0.09, 0.02), paint(kerb, { roughness: 0.35 }), { at: [0, 0.015, s * (w / 2 + 0.03)], cast: false }));
  if (dashes) for (let x = -len / 2 + 0.3; x < len / 2 - 0.2; x += 0.7) g.add(M(new THREE.PlaneGeometry(0.32, 0.05), matte('#ece9df', 0.6), { at: [x, 0.017, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  return g;
}
// a little house for the towns
function house(seed, wall, roofC) {
  const r = rng(seed), g = new THREE.Group(), w = 0.7 + r() * 0.4, d = 0.6 + r() * 0.3, h = 0.5 + r() * 0.3;
  g.add(M(rbox(w, h, d, 0.04), paint(wall, { roughness: 0.4 }), { at: [0, h / 2, 0] }));
  const roof = new THREE.ConeGeometry(Math.max(w, d) * 0.78, 0.4, 4);
  g.add(M(roof, paint(roofC, { roughness: 0.35 }), { at: [0, h + 0.2, 0], rot: [0, Math.PI / 4, 0], scale: [w / Math.max(w, d), 1, d / Math.max(w, d)] }));
  g.add(M(rbox(0.14, 0.24, 0.02, 0.01), matte('#3a2a24', 0.6), { at: [0, 0.12, d / 2 + 0.005] }));
  for (const x of [-w * 0.28, w * 0.28]) g.add(M(rbox(0.14, 0.14, 0.02, 0.01), glow('#ffd98a', 1.2), { at: [x, h * 0.62, d / 2 + 0.006], cast: false }));
  g.add(M(rbox(0.1, 0.25, 0.1, 0.01), matte('#8a5a44', 0.8), { at: [w * 0.25, h + 0.3, 0] }));
  return g;
}
function tower(seed, h, col) {
  const r = rng(seed), g = new THREE.Group(), w = 0.7 + r() * 0.3;
  const tex = canvasTex(64, 128, (c, W2, H2) => { c.fillStyle = col; c.fillRect(0, 0, W2, H2); for (let i = 0; i < 4; i++) for (let j = 0; j < 10; j++) { c.fillStyle = r() < 0.3 ? '#ffd98a' : '#33405e'; c.fillRect(6 + i * 14, 6 + j * 12, 9, 7); } });
  g.add(M(rbox(w, h, w, 0.04), mapped(tex, 0.6), { at: [0, h / 2, 0] }));
  g.add(M(rbox(w + 0.08, 0.08, w + 0.08, 0.02), paint('#e2d6bc'), { at: [0, h, 0] }));
  if (r() < 0.5) g.add(M(cyl(0.02, 0.5, 6), steel(), { at: [0, h + 0.3, 0] }));
  return g;
}
// the tunnel mouth cars come out of (or go into); faces +z (the road comes in from +z)
function portal(label, col) {
  const g = new THREE.Group();
  g.add(M(rbox(2.4, 1.15, 1.4, 0.06), paint(col, { roughness: 0.4 }), { at: [0, 0.58, -0.4] }));
  g.add(M(rbox(1.7, 0.62, 0.2, 0.03), matte('#141218', 0.9), { at: [0, 0.31, 0.32], cast: false }));
  const arch = new THREE.TorusGeometry(0.86, 0.07, 8, 24, Math.PI);
  g.add(M(arch, brass(0.25), { at: [0, 0.03, 0.34], scale: [1, 0.72, 1] }));
  const s = M(new THREE.PlaneGeometry(1.9, 0.42), mapped(signTex([label], { w: 512, h: 112, bg: '#f4efe2', fg: '#1c1a20', border: null, font: 'Poppins, Arial Black, sans-serif' }), 0.6), { at: [0, 0.88, 0.31], cast: false });
  g.add(s);
  return g;
}

export function buildPuzzle() {
  const g = new THREE.Group(), timed = [], r = rng(61);
  const cast = makeCast(g, { ground: () => BY }); // feet rest on the board top

  // ---- the room and the board ----
  g.add(M(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#1c2446'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,170,230,0.35)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, { repeat: [60, 60] }), roughness: 0.25, metalness: 0.3 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(rbox(11, BY, 25, 0.06), paint('#5a3a28', { roughness: 0.4 }), { at: [0, BY / 2 - 0.01, 0] }));
  g.add(M(new THREE.PlaneGeometry(10.6, 24.6), mapped(feltTex(), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, BY + 0.002, 0], cast: false }));
  for (const s of [-1, 1]) {
    g.add(M(rbox(11.1, 0.07, 0.1, 0.02), brass(0.25), { at: [0, BY, s * 12.5] }));
    g.add(M(rbox(0.1, 0.07, 25.1, 0.02), brass(0.25), { at: [s * 5.5, BY, 0] }));
  }
  // the river down the middle, with banks and reeds
  const water = new THREE.MeshPhysicalMaterial({ color: '#2f78b8', roughness: 0.08, clearcoat: 1, envMapIntensity: 1.6 });
  g.add(M(rbox(1.3, 0.04, 12.4, 0.2), water, { at: [0, BY - 0.005, 0], cast: false }));
  for (const s of [-1, 1]) g.add(M(rbox(0.16, 0.06, 12.4, 0.05), matte('#a9946c', 0.9), { at: [s * 0.72, BY + 0.01, 0], cast: false }));
  // reeds along the banks: small dark-green cones
  const rq = rng(5);
  g.add(scatter(new THREE.ConeGeometry(0.035, 0.22, 5), new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }), 260, (i, d) => {
    d.position.set((rq() < 0.5 ? -1 : 1) * (0.82 + rq() * 0.14), BY + 0.1, (rq() - 0.5) * 12); d.rotation.set((rq() - 0.5) * 0.4, 0, (rq() - 0.5) * 0.4); d.scale.setScalar(0.7 + rq() * 0.7);
  }, { colors: ['#4e7d3a', '#5f8f43', '#3f6a34', '#79a34c'] }));

  // ---- roads: narrow (red kerbs) and wide (green kerbs); the two routes glow on "two routes" ----
  const NARROW = 0.62, WIDE = 1.5;
  g.add(road([-0.5, 10.2], [-0.5, 8.4], NARROW, '#e04a3a'), road([-0.5, 8.4], A, NARROW, '#e04a3a'));
  g.add(road([0.5, 10.2], [0.5, 8.4], WIDE, '#3aa860'), road([0.5, 8.4], B, WIDE, '#3aa860'));
  g.add(road(A, [-0.5, -8.4], WIDE, '#3aa860'), road([-0.5, -8.4], [-0.5, -10.2], WIDE, '#3aa860'));
  g.add(road(B, [0.5, -8.4], NARROW, '#e04a3a'), road([0.5, -8.4], [0.5, -10.2], NARROW, '#e04a3a'));
  for (const p of [A, B]) g.add(M(cyl(0.9, 0.04, 32), matte('#3d3a44', 0.75), { at: [p[0], BY + 0.012, p[1]], cast: false }), M(new THREE.TorusGeometry(0.9, 0.05, 6, 32), paint('#f4efe2'), { at: [p[0], BY + 0.03, p[1]], rot: [Math.PI / 2, 0, 0] }));
  // route glow ribbons (additive), one per route, faded in on "two routes" and out again
  const ribbon = (pts, color) => {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const grp = new THREE.Group();
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
      const m = M(new THREE.PlaneGeometry(len, 0.22), mat, { at: [(a[0] + b[0]) / 2, BY + 0.06, (a[1] + b[1]) / 2], rot: [-Math.PI / 2, 0, Math.atan2(-dz, dx)], cast: false });
      m.renderOrder = 5;
      grp.add(m);
    }
    g.add(grp);
    return mat;
  };
  const ribL = ribbon([[-0.5, 9.6], [-0.5, 8.4], A, [-0.5, -8.4], [-0.5, -9.6]], '#7fc4f0');
  const ribR = ribbon([[0.5, 9.6], [0.5, 8.4], B, [0.5, -8.4], [0.5, -9.6]], '#f6c35a');
  const ribS = ribbon([[-0.5, 9.6], [-0.5, 8.4], A, B, [0.5, -8.4], [0.5, -9.6]], '#ff6b5a');
  timed.push((t) => {
    const pulse = (a, b) => sm((t - a) / 0.3) * (1 - sm((t - b) / 0.4));
    ribL.opacity = 0.75 * pulse(W.routes - 0.05, 33.4);
    ribR.opacity = 0.75 * pulse(W.routes + 0.35, 33.4);
    ribS.opacity = 0.7 * pulse(W.takes - 0.1, 41.9);
  });

  // ---- the shortcut: a road that slides out of A across the river to B, and back in once it is clear ----
  const cut = new THREE.Group();
  cut.position.set(A[0], 0, 0);
  g.add(cut);
  const cutRoad = road([0, 0], [B[0] - A[0], 0], NARROW, '#f6c35a', { y: BY + 0.02 });
  cut.add(cutRoad);
  // bridge rails over the river
  const rails = new THREE.Group();
  for (const s of [-1, 1]) { rails.add(M(rbox(2.0, 0.06, 0.05, 0.02), paint('#f6c35a'), { at: [(B[0] - A[0]) / 2, BY + 0.2, s * 0.38] })); for (let i = 0; i < 5; i++) rails.add(M(cyl(0.025, 0.2, 6), steel(), { at: [(B[0] - A[0]) / 2 - 0.8 + i * 0.4, BY + 0.1, s * 0.38] })); }
  cut.add(rails);
  // the slot it slides out of: a brass housing just left of A
  g.add(M(rbox(0.5, 0.18, 0.9, 0.05), brass(0.25), { at: [A[0] - 1.1, BY + 0.09, 0] }));

  // ---- towns ----
  const home = portal('HOME', '#c44140');
  at(home, 0, BY, 11.1, Math.PI);
  g.add(home);
  const city = portal('CITY', '#2f6fb0');
  at(city, 0, BY, -11.1, 0);
  g.add(city);
  const HC = ['#f4efe2', '#f6c35a', '#e9a37a', '#cfe3ec'], RC = ['#c44140', '#2f6fb0', '#3aa860', '#8a5a44'];
  for (let i = 0; i < 9; i++) { const x = -4.6 + (i % 5) * 2.3 + (r() - 0.5) * 0.4, z = 10.6 + Math.floor(i / 5) * 1.2 + (r() - 0.5) * 0.3; if (Math.abs(x) < 1.8) continue; g.add(at(house(i + 3, HC[i % 4], RC[(i + 1) % 4]), x, BY, z, (r() - 0.5) * 0.4)); }
  for (let i = 0; i < 9; i++) { const x = -4.6 + (i % 5) * 2.3, z = -10.6 - Math.floor(i / 5) * 1.1; if (Math.abs(x) < 1.8) continue; g.add(at(tower(i + 20, 1.4 + r() * 2.2, ['#8e8f99', '#b65a44', '#d8c9a6', '#5f87b0'][i % 4]), x, BY, z)); }
  // fields: trees, a farm, little houses
  for (let i = 0; i < 26; i++) {
    const x = (r() - 0.5) * 9.6, z = (r() - 0.5) * 18;
    const dl = (p, q) => { const vx = q[0] - p[0], vz = q[1] - p[1], u = Math.max(0, Math.min(1, ((x - p[0]) * vx + (z - p[1]) * vz) / (vx * vx + vz * vz))); return Math.hypot(x - p[0] - vx * u, z - p[1] - vz * u); };
    if (Math.abs(x) < 1.2 || dl(S, A) < 1.1 || dl(S, B) < 1.4 || dl(A, E) < 1.4 || dl(B, E) < 1.1 || dl(A, B) < 0.9 || Math.abs(z) > 9.5) continue;
    if (i % 4 === 0) g.add(at(house(i + 40, HC[i % 4], RC[i % 4]), x, BY, z, r() * 3));
    else { const tr = tree(1.4 + r() * 0.8, i); tr.scale.setScalar(0.5); tr.position.set(x, BY, z); g.add(tr); }
  }
  // small bushes and flowers on the fields, clear of the roads
  const fq = rng(9);
  g.add(scatter(new THREE.IcosahedronGeometry(0.09, 0), new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), 700, (i, d) => {
    const x = (fq() - 0.5) * 10, z = (fq() - 0.5) * 19;
    if (Math.abs(x) < 1.2 || Math.abs(Math.abs(x) - 3.6 * (1 - Math.abs(z) / 8.6)) < 1.1 || (Math.abs(z) < 0.7 && Math.abs(x) < 4.6)) return false;
    d.position.set(x, BY + 0.05, z); d.scale.set(1 + fq(), 0.7 + fq() * 0.5, 1 + fq());
    return i % 9 === 0 ? ['#f6c35a', '#e2622c', '#f4efe2'][i % 3] : ['#4e7d3a', '#5f8f43', '#3f6a34', '#79a34c'][i % 4];
  }, { colors: ['#4e7d3a'] }));

  // ---- the trip-time dial behind CITY ----
  const dial = new THREE.Group();
  at(dial, 3.3, BY, -9.6, -0.25);
  g.add(dial);
  dial.add(M(rbox(0.25, 2.2, 0.25, 0.04), paint('#2f3e34'), { at: [0, 1.1, 0] }));
  dial.add(M(cyl(1.0, 0.2, 40), paint('#f4efe2', { roughness: 0.4 }), { at: [0, 2.9, 0], rot: [Math.PI / 2, 0, 0] }), M(new THREE.TorusGeometry(1.0, 0.07, 10, 48), brass(0.2), { at: [0, 2.9, 0.1] }));
  dial.add(M(new THREE.CircleGeometry(0.93, 48), mapped(canvasTex(512, 512, (c) => {
    c.fillStyle = '#f4efe2'; c.fillRect(0, 0, 512, 512);
    const arc = (a0, a1, col) => { c.strokeStyle = col; c.lineWidth = 46; c.beginPath(); c.arc(256, 256, 190, a0, a1); c.stroke(); };
    arc(Math.PI * 0.8, Math.PI * 1.45, '#49a36a'); arc(Math.PI * 1.45, Math.PI * 1.8, '#e3b23a'); arc(Math.PI * 1.8, Math.PI * 2.2, '#d9342c');
    c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.font = '800 52px Poppins, "Arial Black", sans-serif'; c.fillText('TRIP', 256, 360); c.fillText('TIME', 256, 414);
  }), 0.5), { at: [0, 2.9, 0.105], cast: false }));
  const needle = new THREE.Group();
  needle.position.set(0, 2.9, 0.13);
  needle.add(M(rbox(0.06, 0.8, 0.02, 0.008), paint('#d9342c'), { at: [0, 0.32, 0] }), M(cyl(0.08, 0.05, 16), brass(0.2), { rot: [Math.PI / 2, 0, 0] }));
  dial.add(needle);
  const trip = (t) => 0.42 - 0.08 * sm((t - 40.5) / 0.8) + 0.5 * back((t - W.slower + 0.35) / 0.6) * (1 - sm((t - W.spread + 0.4) / 0.9)) + 0.02 * Math.sin(t * 9) * (t > W.slower && t < W.spread ? 1 : 0);
  timed.push((t) => { needle.rotation.z = Math.PI * 0.7 - trip(t) * Math.PI * 1.4; });

  // ---- the cars ----
  const lanes = {
    SA: { pts: [[-0.5, 10.6], [-0.5, 8.4], A], speed: narrowV },
    SB: { pts: [[0.5, 10.6], [0.5, 8.4], B], speed: () => WIDE_V },
    AE: { pts: [A, [-0.5, -8.4], [-0.5, -10.6]], speed: () => WIDE_V },
    BE: { pts: [B, [0.5, -8.4], [0.5, -10.6]], speed: narrowV },
    AB: { pts: [A, B], speed: () => 3.6 },
  };
  const spawns = [];
  let k = 0;
  for (let t = 20; t < 52; t += (t < 44 ? 0.5 : 0.9)) { const kk = k++; spawns.push({ t, lane: (tt) => (tt >= OPEN - 0.6 && tt < GATE ? 'SA' : kk % 2 ? 'SA' : 'SB') }); }
  const CAB_I = spawns.length;
  spawns.push({ t: CAB_T, lane: 'SB' });
  const next = (c, id, t) => (id === 'SA' ? (t >= OPEN && t < GATE - 0.1 ? 'AB' : 'AE') : id === 'SB' || id === 'AB' ? 'BE' : null);
  const sim = runSim({ lanes, spawns, next, t0: 20, t1: 52, len: 0.62, gap: 0.16 });
  // when the last car has left the shortcut after the gate, it slides back in
  let clear = GATE;
  for (let t = GATE; t < 52; t += 0.05) if (sim.cars.some((c) => { const p = c.at(t); return p && p.lane === 'AB'; })) clear = t + 0.05;
  const RETRACT = Math.max(clear + 0.1, W.take + 0.1);
  const cutK = (t) => back((t - W.shortcut) / 0.5) * (1 - sm((t - RETRACT) / 0.55));
  timed.push((t) => {
    const k2 = Math.max(0, Math.min(1.04, cutK(t)));
    cut.visible = k2 > 0.002;
    cut.scale.set(Math.max(0.001, k2), 1, 1);
  });
  const PAL = ['#c44140', '#2f6fb0', '#e9e4d8', '#3aa860', '#8a5a8a', '#e2622c', '#5f87b0', '#2a2a33'];
  const cars = sim.cars.map((c, i) => {
    const m = makeCar({ color: i === CAB_I ? '#f2c12e' : PAL[(i * 3) % PAL.length], kind: i === CAB_I ? 'cab' : 'sedan', detail: i === CAB_I || i % 2 === 0 });
    m.scale.setScalar(SCALE);
    m.visible = false;
    g.add(m);
    return { m, c };
  });
  timed.push((t) => {
    for (const { m, c } of cars) {
      const p = c.at(t);
      m.visible = !!p;
      if (!p) continue;
      m.position.set(p.x, BY + 0.02, p.z);
      m.rotation.y = p.yaw;
      m.userData.roll(p.s / SCALE);
      const q = c.at(t - 0.15);
      m.userData.brake(q && p.s - q.s < 0.12 ? 1 : 0);
    }
  });
  const cabAt = (t) => { const p = cars[CAB_I].c.at(t); return p ? [p.x, BY + 0.3, p.z] : [0.5, BY + 0.3, 9]; };

  // ---- Braess on the board, beside A; the lever and the barrier ----
  const BRAESS = { costume: { kind: 'suit', jacket: '#4a4f5c', tie: '#2f6fb0' }, hair: 'side', hairColor: '#2b2420', glasses: true };
  const br = cast.add('braess', makeStickman(BRAESS), { at: [-4.75, BY, 1.6], yaw: 0.5, face: 'calm' });
  const lever = new THREE.Group();
  at(lever, -4.9, BY, 0.9, 0);
  g.add(lever);
  lever.add(M(rbox(0.36, 0.2, 0.3, 0.04), paint('#c44140'), { at: [0, 0.1, 0] }));
  const arm = new THREE.Group();
  arm.position.set(0, 0.18, 0);
  arm.add(M(cyl(0.025, 0.7, 8), steel(0.25), { at: [0, 0.35, 0] }), M(new THREE.SphereGeometry(0.07, 12, 8), paint('#f6c35a'), { at: [0, 0.72, 0] }));
  lever.add(arm);
  const HANDLE = (t) => { const a = arm.rotation.x; return [-4.9, BY + 0.18 + Math.cos(a) * 0.72, 0.9 + Math.sin(a) * 0.72]; };
  timed.push((t) => { arm.rotation.x = 0.5 - 1.0 * back((t - (W.add - 0.05)) / 0.4) });
  const gate = barricade(2.4, { sign: true });
  gate.scale.setScalar(0.34);
  at(gate, -5.2, BY, 2.8, 0.4);
  g.add(gate);
  // acting
  br.at(CUT.s6).lookAt([-2.6, 3.0, 6.6], { dur: 1.2 }).face('smug');
  br.at(32.07).turnTo(1.6, { dur: 0.5 });
  br.at(CUT.s6 + 0.1).wave({ hand: 'R', dur: 1.0, high: false });
  br.at(W.routes - 0.1).point([-0.6, BY + 0.2, 6], { hand: 'R', hold: 1.0 });
  br.at(W.narrow - 0.2).point([-2.0, BY + 0.2, 4.4], { hand: 'R', hold: 0.9 }).lookAt([-2.0, BY, 4.4], { dur: 1.0 });
  br.at(W.wide - 0.2).point([1.8, BY + 0.2, 4.4], { hand: 'R', hold: 1.0 }).lookAt([1.8, BY, 4.4], { dur: 1.0 });
  br.at(36.28).turnTo(Math.PI / 2 + 0.6, { dur: 0.5 });
  br.at(W.add - 0.45).pullLever(HANDLE, { hand: 'L', dir: [0, -0.3, 1], dist: 0.15, dur: 0.35, hold: 0.4 }).lookAt([0, BY, 0], { dur: 1.4 });
  br.at(W.takes).lookAt(() => { const p = cars.find(({ c }) => { const q = c.at(40.29); return q && q.lane === 'AB'; }); return p ? [p.m.position.x, BY, p.m.position.z] : [0, BY, 0]; }, { dur: 1.6 });
  br.at(W.quicker - 0.3).nod(2);
  br.at(W.jam - 0.2).face('worried');
  br.at(W.single - 0.2).lookAt(() => cabAt(W.single), { dur: 1.0 }).shakeHead(2);
  br.at(47.6).pickUp(gate, { hand: 'R', dur: 0.4, grip: { pos: [0, -0.02, 0.02], rot: [0, Math.PI / 2, 0] } });
  br.at(48.05).walkTo([-4.0, BY, 0.8], { speed: 1.4, yaw: 2.4 });
  br.at(W.take - 0.4).putDown(gate, [-3.25, BY, 0], { hand: 'R', dur: 0.4, rot: [0, Math.PI / 2, 0] }).lookAt([-3.0, BY, 0], { dur: 0.9 });
  br.at(W.spread - 0.4).lookAt([0, BY, 4], { dur: 1 }).face('smug');
  br.at(W.spread - 0.2).nod(1);

  // ---- effects ----
  const stars = glint([{ at: [3.3, BY + 3.7, -9.5], size: 0.6, t0: W.slower + 0.3 }, { at: [A[0] + 0.3, BY + 0.2, 0], size: 0.5, t0: OPEN - 0.2 }]);
  const dust = puffs();
  dust.burst(W.take, [-3.25, BY + 0.05, 0], { count: 6, size: 0.25, color: '#cfc6a8', life: 0.6, spread: 0.3, opacity: 0.4, seed: 4 });
  g.add(stars.g, dust.g);
  timed.push((t) => { stars.update(t); dust.update(t); });

  // depth plan: the camera stays on the board's axis, behind HOME, high, and pushes down it toward CITY. The two routes
  // run away from it side by side (near layer: HOME and the split; middle: the junction rings and the shortcut crossing
  // the river; far: CITY and the TRIP TIME dial). The look point drifts a little left to right and back (Braess, the
  // stuck cab at B, the barrier at A) and the board is wide enough that none of it needs a swing.
  const P = [[-1.2, 6.8, 14.0], [-0.5, 8.4, 15.0], [-0.2, 7.8, 14.4], [0.2, 7.5, 14.0], [0, 7.3, 13.7], [0, 7.1, 13.4], [0, 6.6, 12.4], [0.4, 6.2, 11.4], [1.8, 5.2, 10.2], [2.2, 4.6, 8.8], [-1.0, 4.8, 9.2], [0, 6.2, 10.8], [0, 6.8, 11.8]];
  const L = [[-2.4, 1.0, 2.5], [-0.4, 0.2, 3.0], [-0.6, 0.4, 3.2], [0.6, 0.4, 3.0], [0, 0.4, 2.2], [0, 0.4, 0.8], [0, 0.4, 0], [0, 0.4, 0.3], [2.4, 1.8, -3.0], [3.0, 0.7, -0.5], [-2.2, 0.7, 0], [0, 0.5, 0.2], [0, 0.5, 0.4]];
  const shots = [
    { name: "puzzle: Braess's two routes, the shortcut, the jam, the shortcut taken away", from: CUT.s6, to: CUT.s7, in: 'cut', mood: PUZZLE, shadow: 16, hazeD: 0.006,
      T: [CUT.s6, W.routes, W.narrow, W.wide, W.split, W.shortcut, W.takes, W.piles, W.trip, W.single, W.take, W.spread, CUT.s7],
      pos: P, look: L,
      fov: [44, 42, 42, 42, 44, 44, 44, 44, 44, 44, 44, 44, 44], focus: P.map((p, i) => Math.hypot(p[0] - L[i][0], p[1] - L[i][1], p[2] - L[i][2])),
      K: [70, 25, 40, 40, 40, 30, 30, 30, 40, 40, 40, 30, 25], pace: 'push', band: 0.06 },
  ];
  const labels = [
    ['BRAESS', { at: [-4.75, BY + 2.4, 1.6], from: CUT.s6 + 0.15, to: 32.27, size: 0.05 }],
    ['NARROW', { at: [-0.5, BY + 0.8, 5.3], from: W.narrow, to: W.wide - 0.1, rim: '#ff6b5a', size: 0.055 }],
    ['WIDE', { at: [0.5, BY + 1.0, 5.3], from: W.wide, to: W.split - 0.2, rim: '#49d67c', size: 0.055 }],
    ['HALF', { at: [-0.5, BY + 0.7, 4.6], from: W.split, to: W.add - 0.1, size: 0.07 }],
    ['HALF', { at: [0.5, BY + 1.3, 4.6], from: W.split + 0.15, to: W.add - 0.1, size: 0.07 }],
    ['SHORTCUT', { at: [0, BY + 0.8, 0.2], from: W.shortcut + 0.1, to: W.takes - 0.1, rim: '#f6c35a', size: 0.06 }],
    ['QUICKER', { at: [0.6, BY + 0.9, -2.2], from: W.quicker - 0.3, to: 42.5, icon: 'tick', size: 0.06 }],
    ['JAM', { at: [1.6, BY + 1.0, -3.6], from: W.jam, to: W.slower - 0.1, icon: 'x', rim: '#ff6b5a', size: 0.075 }],
    ['SLOWER', { at: [3.3, BY + 2.3, -9.4], from: W.slower, to: W.single - 0.1, icon: 'x', rim: '#ff6b5a', size: 0.065 }],
    ['STILL STUCK', { at: (t) => { const p = cabAt(Math.min(t, 48.5)); return [p[0], p[1] + 0.9, p[2]]; }, from: 47.5, to: W.take - 0.1, icon: 'x', rim: '#ff6b5a', size: 0.055 }],
    ['SPREAD OUT', { at: [0, BY + 1.0, 2.0], from: W.spread, to: CUT.s7 - 0.05, icon: 'tick', size: 0.065 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
