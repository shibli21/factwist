// 006 place: SEOUL (50.98-55.72). One flight. An elevated expressway runs along x above a stream; a crane lifts out
// one section on "tore down", then the camera drops to the stream: water, stepping stones, people walking, and the
// roads either side flowing. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, steel, iron, glass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pipe, scatter, forestHill, tree, pebbles, signTex, concreteTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, smoke } from '@kit/toy/fx.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { boxInto, bagMesh } from '../city.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const sm = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const SUN = sunAt(MOOD.DAY, 150, 38);
const DY = 8; // deck height
const LIFT0 = 51.56, LIFT1 = 53.51;

export function buildSeoul() {
  const g = new THREE.Group(), timed = [], r = rng(23);
  const cast = makeCast(g);
  const conc = mapped(concreteTex(3, 3), 0.85);
  conc.map.repeat.set(4, 1);
  // ground: two road strips, pavements, the stream channel between them
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(600, 300), matte('#7f7a72', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.02, s * (4.35 + 150)], cast: false }));
  for (const s of [-1, 1]) {
    g.add(M(new THREE.PlaneGeometry(400, 7), matte('#45424c', 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.005, s * 10], cast: false }));
    for (let x = -200; x < 200; x += 6) g.add(M(new THREE.PlaneGeometry(2.6, 0.15), matte('#ecebe4', 0.6), { rot: [-Math.PI / 2, 0, 0], at: [x, 0.01, s * 10], cast: false }));
    g.add(M(rbox(400, 0.2, 2.6, 0.03), matte('#b9b2a6', 0.9), { at: [0, 0.1, s * 5.4] }));
    g.add(M(rbox(400, 0.2, 3.2, 0.03), matte('#b9b2a6', 0.9), { at: [0, 0.1, s * 15.1] }));
  }
  // the stream: a sunken channel with stone walls, walking paths and water
  g.add(M(new THREE.PlaneGeometry(400, 8.2), matte('#6a645c', 0.9), { rot: [-Math.PI / 2, 0, 0], at: [0, -1.6, 0], cast: false }));
  for (const s of [-1, 1]) g.add(M(rbox(400, 1.6, 0.5, 0.05), matte('#9a9088', 0.9), { at: [0, -0.8, s * 4.1] }));
  g.add(M(new THREE.PlaneGeometry(400, 3.2), new THREE.MeshPhysicalMaterial({ color: '#3f8ab8', roughness: 0.06, clearcoat: 1, envMapIntensity: 1.7 }), { rot: [-Math.PI / 2, 0, 0], at: [0, -1.5, -0.6], cast: false }));
  for (let x = -40; x < 40; x += 5) for (let k = 0; k < 4; k++) g.add(M(new THREE.CylinderGeometry(0.32, 0.36, 0.25, 10), matte('#c9c0b2', 0.9), { at: [x + k * 0.08, -1.42, -1.9 + k * 0.9] }));
  const rq = rng(4);
  g.add(scatter(new THREE.ConeGeometry(0.08, 0.6, 5), new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }), 600, (i, d) => {
    d.position.set((rq() - 0.5) * 120, -1.3, (rq() < 0.5 ? 1.2 : -2.3) + (rq() - 0.5) * 0.5); d.scale.setScalar(0.6 + rq());
  }, { colors: ['#5f8f43', '#4e7d3a', '#79a34c'] }));

  // ---- the expressway: piers on the banks, deck, rails; one section is lifted out ----
  const deck = (x0, x1) => {
    const d = new THREE.Group(), w = x1 - x0;
    d.add(M(rbox(w, 1.0, 10, 0.08), conc, { at: [(x0 + x1) / 2, 0, 0] }));
    for (const s of [-1, 1]) d.add(M(rbox(w, 0.8, 0.3, 0.05), matte('#c9c3b8', 0.85), { at: [(x0 + x1) / 2, 0.9, s * 4.85] }));
    d.add(M(new THREE.PlaneGeometry(w, 9.2), matte('#4a4752', 0.8), { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, 0.51, 0], cast: false }));
    for (let x = x0 + 1; x < x1 - 1; x += 5) d.add(M(new THREE.PlaneGeometry(2.4, 0.14), matte('#ecebe4', 0.6), { rot: [-Math.PI / 2, 0, 0], at: [x, 0.52, 0], cast: false }));
    return d;
  };
  const left = deck(-160, -6.4), right = deck(6.4, 160), mid = deck(-6.0, 6.0);
  for (const d of [left, right]) { d.position.y = DY; g.add(d); }
  mid.position.y = DY;
  g.add(mid);
  // rebar sticking out of the broken ends
  for (const [x, s] of [[-6.4, 1], [6.4, -1]]) for (let i = 0; i < 9; i++) g.add(M(cyl(0.035, 0.7 + r() * 0.5, 5), iron(0.5), { at: [x + s * 0.3, DY + (r() - 0.5) * 0.6, -4 + i], rot: [0, 0, Math.PI / 2 + (r() - 0.5) * 0.5] }));
  for (let x = -150; x <= 150; x += 18) for (const s of [-1, 1]) {
    if (Math.abs(x) < 4) continue;
    g.add(M(cyl(0.7, DY + 1.6, 16), conc, { at: [x, DY / 2 - 0.8, s * 3.4] }));
  }
  for (let x = -150; x <= 150; x += 18) if (Math.abs(x) > 4) g.add(M(rbox(1.4, 1.0, 9, 0.06), conc, { at: [x, DY - 0.9, 0] }));
  // the crane: tracks, cab, lattice boom, hook block, cable; it lifts the middle section
  const crane = new THREE.Group();
  at(crane, 2, 0, -16.5, Math.PI); // behind the deck, boom reaching over it toward the camera side
  g.add(crane);
  const yel = paint('#f2b23a', { roughness: 0.35 });
  crane.add(M(rbox(6, 1.0, 1.2, 0.2), iron(0.6), { at: [0, 0.5, -1.6] }), M(rbox(6, 1.0, 1.2, 0.2), iron(0.6), { at: [0, 0.5, 1.6] }));
  crane.add(M(rbox(4.6, 2.2, 3.6, 0.15), yel, { at: [0, 2.1, 0] }), M(rbox(1.6, 1.6, 1.6, 0.1), glass('#bfe0ee', 0.5), { at: [1.6, 3.4, 0.9] }));
  crane.add(M(rbox(1.8, 1.4, 3.2, 0.1), iron(0.5), { at: [-2.2, 2.2, 0] }));
  const boomTip = new THREE.Vector3(0, 21, -17.5);
  for (const [a, b] of [[[-0.5, 3, -0.5], [-0.2, 21, -17.5]], [[0.5, 3, -0.5], [0.2, 21, -17.5]]]) crane.add(M(pipe([a, b], 0.14, 6, 4), yel));
  for (let i = 0; i < 12; i++) { const k = i / 12, y = 3 + 18 * k, z = -0.5 - 17 * k; crane.add(M(pipe([[-0.45 * (1 - k * 0.6), y, z], [0.45 * (1 - k * 0.6), y + 1.4, z - 1.3]], 0.05, 5, 3), yel)); }
  crane.add(M(pipe([[-1.5, 4.5, 0.5], [0, 21, -17.5]], 0.04, 4, 3), iron(0.4)), M(pipe([[1.5, 4.5, 0.5], [0, 21, -17.5]], 0.04, 4, 3), iron(0.4)));
  const cable = M(cyl(0.04, 1, 6), iron(0.4));
  const hook = G(M(rbox(0.8, 0.8, 0.5, 0.1), paint('#c44140')), M(cyl(0.04, 1.2, 6), iron(0.4), { at: [0, -0.9, 0] }));
  g.add(cable, hook);
  const slings = [-4, 4].map((x) => { const s = M(cyl(0.03, 1, 5), iron(0.4)); g.add(s); return [x, s]; });
  const liftK = (t) => sm((t - LIFT0) / (LIFT1 - LIFT0));
  timed.push((t) => {
    const k = liftK(t);
    mid.position.set(0, DY + 7 * k, 0);
    mid.rotation.y = 0.18 * k;
    const tip = new THREE.Vector3(2 - boomTip.x, boomTip.y, -16.5 - boomTip.z);
    const hk = new THREE.Vector3(0, DY + 3.6 + 7 * k, 0);
    hook.position.copy(hk);
    cable.position.copy(tip).add(hk).multiplyScalar(0.5);
    cable.scale.set(1, tip.distanceTo(hk), 1);
    cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tip.clone().sub(hk).normalize());
    for (const [x, s] of slings) {
      const a = hk.clone().add(new THREE.Vector3(0, -1.4, 0)), b = new THREE.Vector3(x * Math.cos(0.18 * k), DY + 0.5 + 7 * k, -x * Math.sin(0.18 * k));
      s.position.copy(a).add(b).multiplyScalar(0.5); s.scale.set(1, a.distanceTo(b), 1); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    }
  });
  const dust = puffs();
  for (let i = 0; i < 6; i++) dust.burst(LIFT0 + 0.05 + i * 0.08, [(i % 2 ? -6.2 : 6.2), DY - 0.2, -3 + i * 1.2], { count: 6, size: 1.2, color: '#d8d0c4', life: 1.6, spread: 1.2, opacity: 0.5, seed: 30 + i });
  g.add(dust.g);
  timed.push((t) => dust.update(t));

  // ---- the city round it: blocks, a mountain beyond ----
  const walls = [0, 1, 2].map(() => ({ p: [], n: [], u: [], i: [] })), roofs = { p: [], n: [], u: [], i: [] };
  for (const s of [-1, 1]) for (let x = -140; x < 140;) {
    const w = 10 + r() * 14, h = 14 + r() * 40, z0 = s > 0 ? 17 : -40, z1 = s > 0 ? 40 : -17;
    if (!(s > 0 && x > -8 && x < 12)) boxInto(walls[Math.floor(r() * 3)], roofs, x, 0, z0, x + w - 1, h, z1);
    x += w;
  }
  const fac = (col, win) => new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (c) => { c.fillStyle = col; c.fillRect(0, 0, 128, 128); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { c.fillStyle = win; c.fillRect(8 + a * 40, 8 + b * 40, 28, 30); } }, { repeat: [1, 1] }), roughness: 0.5, metalness: 0.15 });
  [['#d8d4cc', '#5d7ea8'], ['#9aa6b2', '#3c5a7c'], ['#c9a27a', '#4a5a78']].forEach(([c, w], i) => g.add(bagMesh(walls[i], fac(c, w))));
  g.add(bagMesh(roofs, matte('#6e6872', 0.95), { cast: false }));
  const hill = forestHill({ w: 420, h: 110, d: 160, trees: 9000, seed: 4, size: 2.2 });
  at(hill, 0, -5, -170);
  g.add(hill);
  for (let x = -60; x < 60; x += 9) for (const z of [-15.6, 15.6]) {
    if (Math.abs(x + 3) < 14) continue; // clear of the crane and of the camera's pavement
    const tr = tree(4.5, Math.abs(x) + (z > 0 ? 1 : 2)); tr.position.set(x + 3, 0.2, z); g.add(tr); }
  const sign = G(M(cyl(0.08, 3.2, 8), iron(0.5), { at: [0, 1.6, 0] }), M(rbox(3.6, 0.8, 0.1, 0.04), paint('#2f6fb0'), { at: [0, 3.3, 0] }));
  sign.add(M(new THREE.PlaneGeometry(3.4, 0.62), mapped(signTex(['CHEONGGYECHEON'], { w: 768, h: 140, bg: '#2f6fb0', fg: '#f4efe2', border: null, font: 'Poppins, Arial Black, sans-serif' }), 0.5), { at: [0, 3.3, 0.06], cast: false }));
  at(sign, -3, 0.2, 5.2, 0.4);
  g.add(sign);

  // ---- road traffic both ways, every car a pure function of t ----
  const cars = [];
  [[8.4, 1, 10], [11.6, 1, 11], [-8.4, -1, 9.5], [-11.6, -1, 10.5]].forEach(([z, d, v], li) => {
    for (let k = 0; k < 16; k++) {
      const c = makeCar({ color: ['#e9e4d8', '#c3c9cb', '#2f6fb0', '#e2622c', '#2a2a33', '#c44140'][(k + li) % 6], detail: k % 3 === 0 });
      c.rotation.y = d > 0 ? 0 : Math.PI;
      g.add(c);
      cars.push({ c, z, d, v, x0: k * 15 + li * 4 });
    }
  });
  timed.push((t) => { for (const o of cars) { const x = (((o.x0 + o.d * o.v * t) % 240) + 240) % 240 - 120; o.c.position.set(x, 0, o.z); o.c.userData.roll(o.v * t); } });

  // ---- people by the stream ----
  const looks = [
    { costume: { kind: 'plain', color: '#e2622c' }, hair: 'side', hairColor: '#1c1a20' },
    { costume: { kind: 'suit', jacket: '#2f4a6c', tie: '#f6c35a' }, hair: 'side', hairColor: '#1c1a20', glasses: true },
    { costume: { kind: 'plain', color: '#7fc4f0' }, hairColor: '#2b2420', hair: 'side' },
    { costume: { kind: 'plain', color: '#f6c35a' }, hat: 'cap', hatOpt: { color: '#2f8a4c' } },
  ];
  [[-1, [-2, -1.6, 2.6], [30, -1.6, 2.6], 49.1, 1.05], [0, [14, -1.6, 3.1], [-20, -1.6, 3.1], 50.1, 1.0], [2, [-8, -1.6, -3.3], [26, -1.6, -3.3], 50.6, 0.95], [3, [16, -1.6, -3.0], [-16, -1.6, -3.0], 51.11, 1.1]].forEach(([li, from, to, t0, v], i) => {
    const p = cast.add('p' + i, makeStickman(looks[Math.max(0, li)]), { at: from, yaw: Math.atan2(to[0] - from[0], to[2] - from[2]), face: 'happy' });
    p.at(t0).walkTo(to, { speed: v });
  });
  const worker = cast.add('worker', makeStickman({ costume: { kind: 'overalls', denim: '#e2622c' }, hat: 'helmet', hatOpt: { color: '#f6c35a' } }), { at: [-3, 0.2, 14.0], yaw: Math.PI, face: 'calm' });
  worker.at(51.31).lookAt([0, DY + 4, 0], { dur: 1.5 });
  worker.at(51.71).wave({ hand: 'R', dur: 1.6, high: true });

  // depth plan: from the pavement on the near side the camera pushes toward the deck; the deck and the lifted section are
  // the middle layer, the crane behind them the far one; then it comes down in the same line to the stream and the
  // roads flowing either side
  const P = [[-20, 12, 15.8], [-15, 9.5, 15.4], [-8, 3.8, 14.6]];
  const L = [[-2, 8.0, -1], [0, 7.0, 0], [2, 2.6, 0]];
  const shots = [
    { name: 'seoul: the highway torn down, the chaos never came', from: CUT.s7, to: CUT.s8, in: 'whip', dir: 1, mood: SUN, shadow: 40, hazeD: 0.004,
      T: [CUT.s7, W.highway, CUT.s8],
      pos: P, look: L,
      fov: [46, 44, 34], focus: P.map((p, i) => Math.hypot(p[0] - L[i][0], p[1] - L[i][1], p[2] - L[i][2])), K: [30, 30, 60], pace: 'push', band: 0.04 },
  ];
  const labels = [
    ['SEOUL', { at: [-3, DY + 2.2, 0], from: W.seoul, to: 53.2, size: 0.07, rim: '#f6c35a' }],
    ['NO CHAOS', { at: [5, 2.0, 0], from: W.never2, to: CUT.s8 - 0.05, icon: 'tick', size: 0.065 }],
  ];
  void smoke; void ease; void steel;
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
