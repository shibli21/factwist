// 097 place: THE LOCK STAIRCASE, the way it was before the wheel. Eleven chambers climbing a hillside along +x,
// each one 2.2 m higher than the last (11 x 2.2 = 24.2 m). Two flights (timing.json):
//   s2   5.06   the staircase at work: a boat climbs; eleven numbers count the locks; a clock races through the day
//   s3   9.88   the 1930s: the locks are drained, rubble is poured down the steps (baked with Rapier), the cutting is
//               filled with earth and, over the decades, trees grow on it
// The rubble is the only baked thing: ~70 rocks are released at the top and tumble down the steps. Everything else is
// a pure function of t.
import * as THREE from 'three';
import { paint, matte, brass, steel, iron, mapped } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, forestHill, tufts, pebbles, lampPole, tree, grassTex, concreteTex, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { makeSea } from '@kit/toy/water.js';
import { puffs } from '@kit/toy/fx.js';
import { bakePhysics } from '@kit/physics';
import { makeBoat } from '../boat.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const N = 11, P = 6.5, CL = 6.0, STEP = 2.2, HW = 2.5; // chambers, pitch, chamber length, rise per lock, half width
const yLevel = (i) => i * STEP;
const yFloor = (i) => yLevel(i) - 2.0;
const gy = (x) => 0.2 + 0.3385 * Math.min(Math.max(x, 0), N * P); // the grass bank along the cutting
const sm = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
export const SUN_L = { ...sunAt(MOOD.DAY, -40, 38), sunI: 2.5, haze: '#cfe0ec', hazeD: 0.0018 };
export const SUN_GREY = { ...sunAt(MOOD.OVERCAST, -40, 50), sunI: 1.1, hazeD: 0.0024 };
const T0 = 11.2; // the first rock is released

export function buildLocks() {
  const g = new THREE.Group(), timed = [];
  const concrete = mapped(concreteTex(4, 5), 0.88);
  concrete.map.repeat.set(0.2, 0.2);
  const timber = paint('#6a4a34', { roughness: 0.5, clearcoat: 0.2 });
  const sea = makeSea({ size: 1, swell: 30, ripple: 9, color: '#3aa9c9', chop: 0.3, patches: 0, rough: 0.08, env: 1.6 });
  timed.push((t) => sea.update(t));
  const grass = grassTex(3, '#7d9a4e', [1, 1]);
  grass.repeat.set(0.1, 0.1);

  // ---- banks: grass slopes climbing with the staircase, both sides ----
  const bank = (z0, z1) => {
    const xs = [-90, -2, 0, N * P, N * P + 2, N * P + 90], pos = [], uv = [], idx = [];
    xs.forEach((x, i) => [z0, z1].forEach((z, j) => { pos.push(x, gy(x), z); uv.push(x, z); idx.push(); }));
    for (let i = 0; i < xs.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const m = M(geo, mapped(grass, 0.95, { side: THREE.DoubleSide }), { cast: false });
    return m;
  };
  g.add(bank(HW + 0.25, 110), bank(-110, -HW - 0.25));
  // the dark earth under the staircase, so the banks have a face to stand on at the foot
  g.add(M(new THREE.PlaneGeometry(400, 260), matte('#5a7a42', 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -2.4, 0], cast: false }));
  g.add(tufts([-90, -100, 110, -3], 6000, 3, (x, z) => true), tufts([-90, 3, 110, 100], 6000, 4, (x, z) => true));

  // ---- the eleven chambers: floors, walls, gates, water ----
  const waters = [];
  for (let i = 0; i < N; i++) {
    const x0 = i * P, xc = x0 + CL / 2;
    g.add(M(rbox(CL + 0.5, 0.6, 2 * HW + 1, 0.05), concrete, { at: [xc + 0.25, yFloor(i) - 0.3, 0] }));
    for (const s of [-1, 1]) {
      g.add(M(rbox(P, yLevel(i) + 1.1 - yFloor(i) + 0.4, 0.5, 0.05), concrete, { at: [xc + 0.25, (yFloor(i) - 0.4 + yLevel(i) + 1.1) / 2, s * (HW + 0.25)] }));
      g.add(M(rbox(P + 0.1, 0.16, 0.9, 0.03), paint('#c9c2b0', { roughness: 0.6, clearcoat: 0.2 }), { at: [xc + 0.25, yLevel(i) + 1.14, s * (HW + 0.3)], cast: false }));
      g.add(M(cyl(0.16, 0.7, 10), paint('#c93a35'), { at: [x0 + 0.8, yLevel(i) + 1.5, s * (HW + 0.9)] })); // a bollard on each side of each lock
    }
    // the gate at the lower end of the chamber: two timber leaves, brass hinges and a balance beam
    for (const s of [-1, 1]) {
      g.add(M(rbox(0.36, 2.7, HW + 0.1, 0.04), timber, { at: [x0 - 0.2, yFloor(i) + 1.35, s * (HW / 2 + 0.1)] }));
      g.add(M(cyl(0.12, 2.8, 10), brass(0.25), { at: [x0 - 0.2, yFloor(i) + 1.4, s * (HW - 0.05)] }));
      g.add(M(rbox(3.4, 0.22, 0.22, 0.04), timber, { at: [x0 + 1.5, yLevel(i) + 1.15, s * 0.9] }));
    }
    g.add(M(rbox(0.5, 2.2, 2 * HW, 0.04), concrete, { at: [x0 - 0.55, yFloor(i) + 0.9 - 1.0, 0] })); // the sill under the gate
    const w = M(new THREE.PlaneGeometry(CL, 2 * HW), sea.mat, { rot: [-Math.PI / 2, 0, 0], at: [xc, yLevel(i), 0], cast: false });
    const uv = w.geometry.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * CL, uv.getY(k) * 2 * HW);
    g.add(w);
    waters.push(w);
  }
  // the canals at the foot and at the head of the staircase
  for (const [x0, x1, y] of [[-90, 0, 0], [N * P - 0.5, N * P + 90, yLevel(N - 1)]]) {
    const w = M(new THREE.PlaneGeometry(x1 - x0, 2 * HW), sea.mat, { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, y, 0], cast: false });
    const uv = w.geometry.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * (x1 - x0), uv.getY(k) * 2 * HW);
    g.add(w);
    for (const s of [-1, 1]) g.add(M(rbox(x1 - x0, 3.6, 0.5, 0.04), concrete, { at: [(x0 + x1) / 2, y - 1.0, s * (HW + 0.25)], cast: false }));
  }

  // ---- the keeper's cottage with a clock that races through the day ----
  const cot = new THREE.Group();
  cot.add(M(rbox(7, 3.6, 5.5, 0.1), matte('#e8dfca', 0.9), { at: [0, 1.8, 0] }));
  cot.add(M(new THREE.ConeGeometry(5.6, 2.6, 4), paint('#b5463c', { roughness: 0.5 }), { at: [0, 4.9, 0], rot: [0, Math.PI / 4, 0], scale: [1.1, 1, 0.88] }));
  cot.add(M(rbox(0.9, 2.4, 0.9, 0.05), matte('#a07a5a', 0.9), { at: [2.3, 5.4, 0] }));
  cot.add(M(rbox(1.0, 2.0, 0.1, 0.03), timber, { at: [-1.6, 1.0, 2.78] }));
  for (const x of [1.2, 3.8]) cot.add(M(rbox(1.2, 1.2, 0.1, 0.03), paint('#8fc4dc', { roughness: 0.1 }), { at: [x - 0.8, 2.0, 2.78] }));
  const face = M(cyl(1.3, 0.2, 40), paint('#fbf4e2', { roughness: 0.3 }), { at: [0.6, 5.2, 2.7], rot: [Math.PI / 2, 0, 0] });
  cot.add(face, M(cyl(1.4, 0.12, 40), brass(0.2), { at: [0.6, 5.2, 2.64], rot: [Math.PI / 2, 0, 0] }));
  const hourH = M(rbox(0.1, 0.8, 0.06, 0.01), iron(0.4), { at: [0, 0.4, 0] }), minH = M(rbox(0.07, 1.15, 0.06, 0.01), iron(0.4), { at: [0, 0.57, 0] });
  const hands = G(); hands.position.set(0.6, 5.2, 2.85);
  const hg = G(hourH), mg = G(minH);
  hands.add(hg, mg);
  cot.add(hands);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283; cot.add(M(rbox(0.07, 0.2, 0.05, 0.01), iron(0.4), { at: [0.6 + Math.sin(a) * 1.1, 5.2 + Math.cos(a) * 1.1, 2.78] })); }
  at(cot, 34, gy(34), -9.5, 0.0);
  g.add(cot);
  timed.push((t) => { const k = sm((t - 7.7) / 2.0); hg.rotation.z = -k * Math.PI * 4; mg.rotation.z = -k * Math.PI * 48; });
  // a notice, lamp posts, a few trees on the banks
  const sign = G(M(cyl(0.08, 2.4, 8), iron(0.4), { at: [0, 1.2, 0] }), M(rbox(3.0, 1.4, 0.12, 0.04), mapped(signTex(['ELEVEN', 'LOCKS'], { bg: '#27406b', fg: '#f6efe0', border: '#f2b24a' }), 0.5), { at: [0, 2.6, 0] }));
  at(sign, -22, 0.8, 5.4, -0.5);
  g.add(sign);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const lp = lampPole(4.2, true); at(lp, -14 - i * 12, 0.8, s * 6.0, 0); g.add(lp); }
  const hills = [forestHill({ w: 420, h: 62, d: 120, trees: 15000, seed: 11, size: 2.4, base: '#4a6a44' }), forestHill({ w: 420, h: 50, d: 120, trees: 14000, seed: 12, size: 2.2, base: '#587448' })];
  at(hills[0], 50, 14, -190, 0); at(hills[1], 50, 14, 190, Math.PI);
  const far = forestHill({ w: 300, h: 55, d: 110, trees: 11000, seed: 13, size: 2.4, base: '#587448' });
  at(far, 250, 18, 0, -Math.PI / 2);
  g.add(hills[0], hills[1], far);
  const bankTrees = [[8, 20, 9, 1], [20, -22, 11, 2], [34, 24, 8, 3], [46, -20, 10, 4], [58, 26, 9, 5], [66, -24, 10, 6], [-30, 20, 9, 7], [-40, -22, 10, 8]];
  for (const [x, z, h, sd] of bankTrees) { const tr = tree(h, sd); at(tr, x, gy(x), z, sd); g.add(tr); }

  // ---- the boat that climbs: it rises in each lock, then sails on into the next ----
  const boat = makeBoat({ hull: '#c8372f', cabin: '#f2e6c9', roof: '#2f7d5b' });
  boat.scale.setScalar(0.46);
  g.add(boat);
  // hops: [rise starts, rise ends, sail ends] in lock k
  const HOPS = [[5.1, 6.7, 7.3, 0], [7.3, 8.7, 9.3, 1], [9.3, 9.8, 9.9, 2]];
  const level = (k, t) => { // water level of chamber k
    let h = 0;
    for (const [a, b, , kk] of HOPS) if (kk === k) h = t >= b ? 1 : sm((t - a) / (b - a));
    return yLevel(k) + STEP * h;
  };
  timed.push((t) => {
    // before the 1930s: the staircase at work
    const old = t < CUT.s3 + 0.02;
    for (let k = 0; k < N; k++) waters[k].position.y = old ? level(k, t) : yLevel(k) - Math.min(1, sm((t - 10.5) / 1.4)) * 1.7;
    let bx = 0, by = 0;
    for (const [a, b, c, k] of HOPS) {
      if (t >= a && t < c) {
        const xc = k * P + CL / 2, xn = (k + 1) * P + CL / 2;
        bx = t < b ? xc : xc + (xn - xc) * sm((t - b) / (c - b));
        by = t < b ? level(k, t) : level(k, t) + (t >= b ? 0 : 0);
      }
    }
    boat.position.set(bx, by, 0);
    boat.visible = t < CUT.s3 && t >= 5.0;
  });

  // ---- the 1930s: rubble tumbling down the steps, then earth ----
  const R = rng(97), rocks = [], bodies = [], impulses = [];
  const rockMats = [matte('#7d7884', 0.95), matte('#6b6672', 0.95), matte('#8a8590', 0.95), matte('#5a5562', 0.95), matte('#9a7a5a', 0.95)];
  const top = N - 1;
  for (let i = 0; i < 46; i++) {
    const r = 0.5 + R() * 0.6;
    const m = M(R() > 0.5 ? new THREE.IcosahedronGeometry(r, 0) : new THREE.DodecahedronGeometry(r, 0), rockMats[i % rockMats.length]);
    const px = top * P + 0.6 + R() * (CL - 1.2), pz = (R() - 0.5) * (2 * HW - 1.2), py = yFloor(top) + r + 0.05 + Math.floor(i / 12) * 1.3;
    m.position.set(px, py, pz);
    m.visible = false;
    m.userData.floats = true; // baked rubble: in the air while it falls
    g.add(m);
    rocks.push(m);
    bodies.push({ id: 'r' + i, mesh: m, shape: 'sphere', radius: r * 0.92, at: [px, py, pz], mass: r * r * 3, friction: 0.7, restitution: 0.22, linearDamping: 0.05, angularDamping: 0.2 });
    impulses.push({ t: 0.03 * i, body: 'r' + i, impulse: [-(2.0 + R() * 2.6) * r * r * 3, 0.9 * r * r * 3, (R() - 0.5) * 1.6 * r * r * 3] });
  }
  const colliders = [];
  for (let i = 0; i < N; i++) colliders.push({ shape: 'box', size: [P + 0.1, 0.6, 2 * HW + 1], at: [i * P + CL / 2 + 0.25, yFloor(i) - 0.3, 0], friction: 0.7, restitution: 0.1 });
  for (const s of [-1, 1]) colliders.push({ shape: 'box', size: [N * P + 8, 60, 0.5], at: [N * P / 2 + 0.25, 10, s * (HW + 0.25)], friction: 0.2 });
  colliders.push({ shape: 'box', size: [0.5, 60, 2 * HW + 1], at: [N * P + 0.9, 10, 0] }, { shape: 'box', size: [60, 1, 2 * HW + 1], at: [-30, -2.2, 0] });
  const sim = bakePhysics({ duration: CUT.s4 - T0 + 0.1, fps: 60, colliders, bodies, impulses });
  const dust = puffs();
  g.add(dust.g);
  for (let i = 0; i < N; i++) dust.burst(T0 + 0.2 + i * 0.22, [i * P + CL / 2, yFloor(i) + 0.6, 0], { count: 6, size: 1.7, color: ['#b8a88a', '#d6ccb4'], life: 1.4, spread: 2.0, rise: 1.0, opacity: 0.6, seed: 40 + i });
  timed.push((t) => {
    const on = t >= CUT.s3 && t < CUT.s4;
    rocks.forEach((m) => { m.visible = on; });
    if (on) sim.apply(Math.max(0, t - T0));
    dust.update(t);
  });
  // the earth fill: one grass-topped block per chamber, rising from the floor between "closed" and "filled in"
  const FILL_T = W.closed + 0.2;
  const fills = [];
  const dirt = matte('#7a5c3e', 0.98), gtop = mapped(grass, 0.95);
  for (let i = 0; i < N; i++) {
    const h = yLevel(i) + 1.1 - yFloor(i), xc = i * P + CL / 2 + 0.25;
    const b = new THREE.Group();
    b.add(M(rbox(P, h, 2 * HW, 0.05), dirt, { at: [0, h / 2, 0] }), M(new THREE.PlaneGeometry(P, 2 * HW), gtop, { rot: [-Math.PI / 2, 0, 0], at: [0, h + 0.005, 0], cast: false }));
    b.position.set(xc, yFloor(i), 0);
    b.scale.y = 0.001;
    g.add(b);
    fills.push({ b, h, i });
  }
  timed.push((t) => fills.forEach(({ b, i }) => { const k = sm((t - (FILL_T + 0.05 * (N - 1 - i))) / 1.0); b.scale.y = Math.max(0.001, k); b.visible = t >= CUT.s3; }));
  // trees that grow on the fill over the decades
  const grown = [];
  for (let k = 0; k < 9; k++) {
    const tr = tree(6 + (k % 3) * 1.6, 60 + k);
    const x = 3 + k * 7.2, z = (k % 2 ? 1 : -1) * 0.8;
    tr.position.set(x, yLevel(Math.min(N - 1, Math.floor(x / P))) + 0.9, z);
    tr.scale.setScalar(0.001);
    g.add(tr);
    grown.push({ tr, t0: W.decades - 1.2 + k * 0.14 });
  }
  timed.push((t) => grown.forEach(({ tr, t0 }) => { const k = sm((t - t0) / 1.1); tr.scale.setScalar(Math.max(0.001, k)); tr.visible = t >= CUT.s3; }));

  // ---- flights ----
  const shots = [
    { name: 'locks: eleven locks stacked up the hill; a boat climbs; the clock races through the day', from: CUT.s2, to: CUT.s3, in: 'whip', dir: 1, mood: SUN_L, shadow: 40, hazeD: 0.0018,
      T: [CUT.s2, W.stacked, W.day, CUT.s3],
      pos: [[-24, 4.2, 7], [-6, 8.5, 9], [6, 12.5, 10], [14, 16, 11]],
      look: [[26, 8, 0], [30, 11, 0], [33, 13, 0], [36, 15, 0]],
      fov: [42, 42, 42, 40], focus: [48, 40, 36, 30], K: 50, band: 0.012, pace: 'push', drift: 0.3 },
    { name: 'locks: the 1930s, drained, rubble down the steps, filled in, trees over the decades', from: CUT.s3, to: CUT.s4, in: 'flash', mood: SUN_GREY, shadow: 40, hazeD: 0.0024,
      T: [CUT.s3, 11.6, 13.0, 14.2, CUT.s4],
      pos: [[-22, 5, -7], [-14, 8, -9], [-4, 13, -12], [8, 19, -15], [16, 24, -17]],
      look: [[26, 12, 0], [26, 12, 0], [28, 12, 0], [30, 12, 0], [32, 12, 0]],
      fov: [44, 44, 44, 44, 44], focus: [34, 34, 34, 36, 40], K: 50, band: 0.012, pace: 'push', drift: 0.3 },
  ];
  const lab = [];
  for (let k = 0; k < N; k++) lab.push([String(k + 1), { at: [k * P + CL / 2, yLevel(k) + 3.0, 0], from: W.locks11 + 0.05 + k * 0.17, to: W.day - 0.2, size: 0.04 }]);
  lab.push(['NEARLY A DAY', { at: [20, 15, 0], from: W.day - 0.4, to: CUT.s3 - 0.05, size: 0.058, rim: '#f2b24a' }]);
  lab.push(['1930s', { at: [48, 20, 0], from: W.closed - 1.4, to: W.filled + 0.9, size: 0.06 }]);
  lab.push(['DECADES', { at: [22, 11, 0], from: W.decades - 0.5, to: CUT.s4 - 0.05, size: 0.06 }]);
  return { g, shots, labels: lab, update(t) { for (const f of timed) f(t); } };
}
