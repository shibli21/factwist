// 097 place: THE HILLSIDE. The first third of the video, in one flight (timing.json CUT.locks to CUT.wheel). Like a Roadwoven
// build, the scene grows as the script says it:
//   0.0   a hillside with a canal at its foot and a canal 24 m above it (a glowing ruler, "24 M"); a boat sails up to the slope
//   6.4   "boats can't sail uphill": the boat stops at the grass
//   7.4   "so you build a lock": the first chamber is dug out of the hillside, the boat sails in and rises 2.2 m
//   12.6  "so you stack eleven of them down the slope": ten more are dug, one after another, each with its number
//   15.2  "a staircase of locks... nearly a day": the boat climbs, the keeper's clock races
// Each chamber is hidden under an earth block (grass top) that sinks away at its dig time. Everything is a function of t.
import * as THREE from 'three';
import { paint, matte, brass, iron, mapped } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, forestHill, tufts, lampPole, tree, grassTex, concreteTex, signTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { makeSea } from '@kit/toy/water.js';
import { makeBoat } from '../boat.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const N = 11, P = 6.5, CL = 6.0, STEP = 2.2, HW = 2.5; // chambers, pitch, chamber length, rise per lock, half width
const yLevel = (i) => i * STEP; // water level of chamber i at rest; the canal above the staircase is at yLevel(N) = 24.2 m
const yFloor = (i) => yLevel(i) - 2.0;
const gy = (x) => 0.2 + 0.3385 * Math.min(Math.max(x, 0), N * P); // the grass bank along the cutting
const sm = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
export const SUN_L = { ...sunAt(MOOD.DAY, -40, 38), sunI: 2.5, haze: '#cfe0ec', hazeD: 0.0018 };
// when each chamber is dug: the first on "build a lock", the other ten one by one on "stack eleven of them"
const DIG = Array.from({ length: N }, (_, i) => (i === 0 ? 7.0 : 11.2 + 0.3 * (i - 1)));
const RISE = [[8.4, 10.2], [15.8, 16.8], [17.4, 18.4]]; // the boat rises in locks 0, 1 and 2

export function buildLocks() {
  const g = new THREE.Group(), timed = [];
  const concrete = mapped(concreteTex(4, 5), 0.88);
  concrete.map.repeat.set(0.2, 0.2);
  const timber = paint('#6a4a34', { roughness: 0.5, clearcoat: 0.2 });
  const sea = makeSea({ size: 1, swell: 30, ripple: 9, color: '#3aa9c9', chop: 0.3, patches: 0, rough: 0.08, env: 1.6 });
  timed.push((t) => sea.update(t));
  const grass = grassTex(3, '#7d9a4e', [1, 1]);
  grass.repeat.set(0.1, 0.1);
  const stone = paint('#c9c2b0', { roughness: 0.6, clearcoat: 0.2 });
  const metreUV = (w, sx, sy) => { const uv = w.geometry.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * sx, uv.getY(k) * sy); };

  // ---- banks: grass slopes climbing along the hill, both sides, and the earth under them ----
  const bank = (z0, z1) => {
    const xs = [-90, -2, 0, N * P, N * P + 2, N * P + 90], pos = [], uv = [], idx = [];
    xs.forEach((x) => [z0, z1].forEach((z) => { pos.push(x, gy(x), z); uv.push(x, z); }));
    for (let i = 0; i < xs.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return M(geo, mapped(grass, 0.95, { side: THREE.DoubleSide }), { cast: false });
  };
  g.add(bank(HW + 0.25, 110), bank(-110, -HW - 0.25));
  g.add(M(new THREE.PlaneGeometry(400, 260), matte('#5a7a42', 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -2.4, 0], cast: false }));
  g.add(tufts([-90, -100, 110, -3], 6000, 3), tufts([-90, 3, 110, 100], 6000, 4));

  // ---- the two canals: one at the foot of the hill, one 24 m above it ----
  for (const [x0, x1, y] of [[-90, 0, 0], [N * P, N * P + 90, yLevel(N)]]) {
    const w = M(new THREE.PlaneGeometry(x1 - x0, 2 * HW), sea.mat, { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, y, 0], cast: false });
    metreUV(w, x1 - x0, 2 * HW);
    g.add(w);
    for (const s of [-1, 1]) g.add(M(rbox(x1 - x0, 3.6, 0.5, 0.04), concrete, { at: [(x0 + x1) / 2, y - 1.0, s * (HW + 0.25)], cast: false }), M(rbox(x1 - x0, 0.16, 0.9, 0.03), stone, { at: [(x0 + x1) / 2, y + 0.82, s * (HW + 0.3)], cast: false }));
  }
  // the plain earth that fills the cutting until the chambers are dug (one block per chamber, grass on top)
  const fills = [];
  const dirt = matte('#7a5c3e', 0.98), gtop = mapped(grass, 0.95);
  const wedge = (w, d, h0, h1) => { // a block w long (x), d wide (z), from y = 0 up to h0 at its low end and h1 at its high end
    const geo = new THREE.BoxGeometry(w, 1, d, 1, 1, 1), pp = geo.attributes.position;
    for (let k = 0; k < pp.count; k++) pp.setY(k, pp.getY(k) > 0 ? (pp.getX(k) < 0 ? h0 : h1) : 0);
    geo.computeVertexNormals();
    return geo;
  };
  for (let i = 0; i < N; i++) {
    const xl = i * P - 0.25, xr = i * P + P - 0.25; // the block covers this chamber and its gate
    const top0 = gy(xl) - 0.12 - yFloor(i), top1 = gy(xr) - 0.12 - yFloor(i);
    const b = new THREE.Group();
    b.add(M(wedge(P, 2 * HW + 0.2, top0, top1), [dirt, dirt, gtop, dirt, dirt, dirt]));
    b.position.set((xl + xr) / 2, yFloor(i), 0);
    g.add(b);
    fills.push(b);
  }

  // ---- the eleven chambers: floors, walls, gates, water (each hidden until it is dug) ----
  const waters = [], chambers = [];
  for (let i = 0; i < N; i++) {
    const ch = new THREE.Group();
    const x0 = i * P, xc = x0 + CL / 2;
    ch.add(M(rbox(CL + 0.5, 0.6, 2 * HW + 1, 0.05), concrete, { at: [xc + 0.25, yFloor(i) - 0.3, 0] }));
    for (const s of [-1, 1]) {
      ch.add(M(rbox(P, yLevel(i) + 1.1 - yFloor(i) + 0.4, 0.5, 0.05), concrete, { at: [xc + 0.25, (yFloor(i) - 0.4 + yLevel(i) + 1.1) / 2, s * (HW + 0.25)] }));
      ch.add(M(rbox(P + 0.1, 0.16, 0.9, 0.03), stone, { at: [xc + 0.25, yLevel(i) + 1.14, s * (HW + 0.3)], cast: false }));
      ch.add(M(cyl(0.16, 0.7, 10), paint('#c93a35'), { at: [x0 + 0.8, yLevel(i) + 1.5, s * (HW + 0.9)] })); // a bollard each side of each lock
    }
    for (const s of [-1, 1]) { // the gate at the lower end: two timber leaves, brass hinges and a balance beam
      ch.add(M(rbox(0.36, 2.7, HW + 0.1, 0.04), timber, { at: [x0 - 0.2, yFloor(i) + 1.35, s * (HW / 2 + 0.1)] }));
      ch.add(M(cyl(0.12, 2.8, 10), brass(0.25), { at: [x0 - 0.2, yFloor(i) + 1.4, s * (HW - 0.05)] }));
      ch.add(M(rbox(3.4, 0.22, 0.22, 0.04), timber, { at: [x0 + 1.5, yLevel(i) + 1.15, s * 0.9] }));
    }
    ch.add(M(rbox(0.5, 2.2, 2 * HW, 0.04), concrete, { at: [x0 - 0.55, yFloor(i) - 0.1, 0] })); // the sill under the gate
    const w = M(new THREE.PlaneGeometry(CL, 2 * HW), sea.mat, { rot: [-Math.PI / 2, 0, 0], at: [xc, yLevel(i), 0], cast: false });
    metreUV(w, CL, 2 * HW);
    ch.add(w);
    g.add(ch);
    waters.push(w);
    chambers.push(ch);
  }
  const level = (k, t) => { // water level of chamber k
    const r = RISE[k];
    return yLevel(k) + (r ? STEP * sm((t - r[0]) / (r[1] - r[0])) : 0);
  };
  timed.push((t) => {
    for (let i = 0; i < N; i++) {
      chambers[i].visible = t >= DIG[i] - 0.02;
      fills[i].scale.y = Math.max(0.001, 1 - sm((t - DIG[i]) / 0.9));
      fills[i].visible = fills[i].scale.y > 0.002;
      waters[i].position.y = level(i, t);
    }
  });

  // ---- the keeper's cottage with a clock that races through the day ----
  const cot = new THREE.Group();
  cot.add(M(rbox(7, 3.6, 5.5, 0.1), matte('#e8dfca', 0.9), { at: [0, 1.8, 0] }));
  cot.add(M(new THREE.ConeGeometry(5.6, 2.6, 4), paint('#b5463c', { roughness: 0.5 }), { at: [0, 4.9, 0], rot: [0, Math.PI / 4, 0], scale: [1.1, 1, 0.88] }));
  cot.add(M(rbox(0.9, 2.4, 0.9, 0.05), matte('#a07a5a', 0.9), { at: [2.3, 5.4, 0] }));
  cot.add(M(rbox(1.0, 2.0, 0.1, 0.03), timber, { at: [-1.6, 1.0, 2.78] }));
  for (const x of [1.2, 3.8]) cot.add(M(rbox(1.2, 1.2, 0.1, 0.03), paint('#8fc4dc', { roughness: 0.1 }), { at: [x - 0.8, 2.0, 2.78] }));
  cot.add(M(cyl(1.3, 0.2, 40), paint('#fbf4e2', { roughness: 0.3 }), { at: [0.6, 5.2, 2.7], rot: [Math.PI / 2, 0, 0] }), M(cyl(1.4, 0.12, 40), brass(0.2), { at: [0.6, 5.2, 2.64], rot: [Math.PI / 2, 0, 0] }));
  const hg = G(M(rbox(0.1, 0.8, 0.06, 0.01), iron(0.4), { at: [0, 0.4, 0] })), mg = G(M(rbox(0.07, 1.15, 0.06, 0.01), iron(0.4), { at: [0, 0.57, 0] }));
  const hands = G(hg, mg); hands.position.set(0.6, 5.2, 2.85);
  cot.add(hands);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283; cot.add(M(rbox(0.07, 0.2, 0.05, 0.01), iron(0.4), { at: [0.6 + Math.sin(a) * 1.1, 5.2 + Math.cos(a) * 1.1, 2.78] })); }
  at(cot, 34, gy(34), -9.5, 0.0);
  g.add(cot);
  timed.push((t) => { const k = sm((t - 14.9) / 3.5); hg.rotation.z = -k * Math.PI * 4; mg.rotation.z = -k * Math.PI * 48; });
  // a notice, lamp posts, trees on the banks, forest behind
  const sign = G(M(cyl(0.08, 2.4, 8), iron(0.4), { at: [0, 1.2, 0] }), M(rbox(3.0, 1.4, 0.12, 0.04), mapped(signTex(['LOW', 'CANAL'], { bg: '#27406b', fg: '#f6efe0', border: '#f2b24a' }), 0.5), { at: [0, 2.6, 0] }));
  at(sign, -12, 0.2, -5.8, 0.5);
  g.add(sign);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const lp = lampPole(4.2, true); at(lp, -14 - i * 12, 0.2, s * 6.0, 0); g.add(lp); }
  const hills = [forestHill({ w: 420, h: 62, d: 120, trees: 15000, seed: 11, size: 2.4, base: '#4a6a44' }), forestHill({ w: 420, h: 50, d: 120, trees: 14000, seed: 12, size: 2.2, base: '#587448' })];
  at(hills[0], 50, 14, -190, 0); at(hills[1], 50, 14, 190, Math.PI);
  const far = forestHill({ w: 300, h: 55, d: 110, trees: 11000, seed: 13, size: 2.4, base: '#587448' });
  at(far, 250, 18, 0, -Math.PI / 2);
  g.add(hills[0], hills[1], far);
  for (const [x, z, h, sd] of [[8, 20, 9, 1], [20, -22, 11, 2], [34, 24, 8, 3], [46, -20, 10, 4], [58, 26, 9, 5], [66, -24, 10, 6], [-30, 38, 9, 7], [-40, -40, 10, 8], [-60, 36, 10, 9], [-70, -38, 9, 10]]) { const tr = tree(h, sd); at(tr, x, gy(x), z, sd); g.add(tr); }

  // ---- the boat: sails up to the slope, stops ("can't sail uphill"), then is lifted lock by lock ----
  const boat = makeBoat({ hull: '#c8372f', cabin: '#f2e6c9', roof: '#2f7d5b' });
  boat.scale.setScalar(0.46);
  g.add(boat);
  const cx = (k) => k * P + CL / 2;
  timed.push((t) => {
    let x, y = 0;
    if (t < 5.6) x = -5 - 1.6 * (5.6 - t);
    else if (t < 7.7) x = -5;
    else if (t < 8.4) x = -5 + (cx(0) + 5) * sm((t - 7.7) / 0.7);
    else if (t < 14.8) x = cx(0);
    else if (t < 15.6) x = cx(0) + P * sm((t - 14.8) / 0.8);
    else if (t < 16.8) x = cx(1);
    else if (t < 17.4) x = cx(1) + P * sm((t - 16.8) / 0.6);
    else x = cx(2);
    if (t >= 8.4 && t < 14.8) y = level(0, t);
    else if (t >= 14.8 && t < 16.8) y = t < 15.8 ? yLevel(1) : level(1, t);
    else if (t >= 16.8) y = t < 17.4 ? yLevel(2) : level(2, t);
    boat.position.set(x, y, 0);
    boat.visible = t < CUT.wheel;
  });

  // ---- the 24 m ruler: up from the foot canal, and across to the top canal's level ----
  const glowY = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd23a').multiplyScalar(2.2), fog: false });
  const rod = M(cyl(0.2, 1, 10), glowY, { cast: false }), tick = M(rbox(2.2, 0.22, 0.22, 0.05), glowY, { cast: false }), line = M(rbox(1, 0.12, 0.12, 0.02), glowY, { cast: false });
  g.add(rod, tick, line);
  timed.push((t) => {
    const a = sm((t - (W.hill24 - 0.2)) / 0.9), b = sm((t - (W.hill24 + 0.6)) / 1.0), top = yLevel(N) * a;
    rod.visible = tick.visible = a > 0.01;
    line.visible = b > 0.01;
    rod.scale.set(1, Math.max(0.01, top), 1);
    rod.position.set(-3, top / 2, -6);
    tick.position.set(-3, top, -6);
    const len = Math.max(0.01, (N * P + 4) * b);
    line.scale.x = len;
    line.position.set(-3 + len / 2, yLevel(N), -6);
  });

  // ---- the flight: wide at the start (two canals, 24 m apart), then in to the first lock, then up the staircase ----
  const shots = [
    { name: 'hillside: two canals 24 m apart; a lock is dug; ten more; the boat climbs; the clock races', from: CUT.locks, to: CUT.wheel, in: 'cut', mood: SUN_L, shadow: 44, hazeD: 0.0016,
      T: [CUT.locks, 3.4, 6.9, 11.0, 14.7, CUT.wheel],
      pos: [[-46, 5, 14], [-36, 7, 14], [-22, 7, 12], [-8, 10, 13], [8, 13, 13], [16, 17, 13]],
      look: [[22, 12, 0], [20, 10, 0], [10, 5, 0], [14, 7, 0], [22, 9, 0], [30, 12, 0]],
      fov: [44, 44, 40, 40, 42, 42], focus: [52, 46, 26, 24, 26, 30], K: 40, band: 0.012, pace: 'push', drift: 0.3 },
  ];
  const labels = [
    ['24 M', { at: [-3, 12, -6], from: W.hill24, to: W.build - 0.2, size: 0.065 }],
    ['1', { at: [cx(0), yLevel(0) + 3.2, 0], from: DIG[0] + 0.7, to: CUT.wheel - 0.05, size: 0.04 }],
  ];
  for (let k = 1; k < N; k++) labels.push([String(k + 1), { at: [cx(k), yLevel(k) + 3.2, 0], from: DIG[k] + 0.5, to: CUT.wheel - 0.05, size: 0.04 }]);
  labels.push(['NEARLY A DAY', { at: [24, 15, 0], from: W.day - 0.3, to: CUT.wheel - 0.05, size: 0.058, rim: '#f2b24a' }]);
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
