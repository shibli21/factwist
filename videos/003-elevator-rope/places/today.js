// 003 place: TODAY. A glass lift shaft in a bright atrium: a steel car on two T-rails, a passenger inside, and under
// the car the red safety gear whose wedges clamp the rails. The car slips, the gear grabs, the car stops.
//   shot 8 (53.9 to 57.9), ONE flight: on the passenger, down to the safety gear, close as it grabs the rails.
// Local space: atrium floor y = 0, the shaft centred on x = 0, z = 0, open to the camera at +z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, metal, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, tree, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { sparks, glint, puffs } from '@kit/toy/fx.js';
import { wood, OAK } from '@kit/toy/furniture.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { makeRope } from '../hoist.js';
import { makeCrowd } from '../crowd.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt({ ...MOOD.DAY, hazeD: 0.004 }, 35, 48);
const RX = 1.05; // rail faces
const SLIP0 = W.fall, GRAB = W.grab;
// the car floor's height: a slow ride down, a slip on "fall", a dead stop on "grab"
export function carY(t) {
  const ride = 6.2 - 0.45 * Math.max(0, Math.min(t, SLIP0) - CUT.s8);
  if (t < SLIP0) return ride;
  if (t < GRAB) return ride - 0.75 * ((t - SLIP0) / (GRAB - SLIP0)) ** 2;
  return ride - 0.75 + 0.02 * Math.sin((t - GRAB) * 38) * Math.exp(-(t - GRAB) * 10);
}

export function buildToday() {
  const g = new THREE.Group(), timed = [], r = rng(3);
  const cast = makeCast(g);
  // atrium: pale stone floor, white balconies with glass rails, a back wall of warm wood
  g.add(M(new THREE.PlaneGeometry(60, 40), mapped(canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#d8d2c8'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(90,80,80,0.25)'; c.lineWidth = 3;
    for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo((i * w) / 4, 0); c.lineTo((i * w) / 4, h); c.stroke(); c.beginPath(); c.moveTo(0, (i * h) / 4); c.lineTo(w, (i * h) / 4); c.stroke(); }
  }, { repeat: [15, 10] }), 0.35, { roughness: 0.3 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(40, 24), wood(OAK, 12, 0.5, 0.3), { at: [0, 12, -6], cast: false }));
  for (const y of [4, 8, 12]) {
    for (const s of [-1, 1]) {
      g.add(M(rbox(10, 0.35, 5, 0.04), paint('#f2efe8', { roughness: 0.4 }), { at: [s * 7.2, y, -3.5] }));
      g.add(M(rbox(10, 1.0, 0.04, 0.01), glass('#cfe6f0', 0.3), { at: [s * 7.2, y + 0.65, -1.0], cast: false }));
      g.add(M(rbox(10, 0.05, 0.06, 0.01), steel(0.2), { at: [s * 7.2, y + 1.15, -1.0] }));
    }
  }
  // the shaft: a steel frame with glass on three sides, open toward us; two T-rails
  for (const [x, z] of [[-1.5, -1.4], [1.5, -1.4], [-1.5, 1.4], [1.5, 1.4]]) g.add(M(rbox(0.12, 16, 0.12, 0.02), metal('#3a3f48', 0.3), { at: [x, 8, z] }));
  g.add(M(rbox(3.0, 16, 0.04, 0.01), glass('#bfe0ee', 0.18), { at: [0, 8, -1.4], cast: false }));
  for (const s of [-1, 1]) g.add(M(rbox(0.04, 16, 2.8, 0.01), glass('#bfe0ee', 0.18), { at: [s * 1.5, 8, 0], cast: false }));
  for (let y = 0.5; y < 16; y += 2) for (const s of [-1, 1]) g.add(M(rbox(0.45, 0.08, 0.1, 0.01), metal('#3a3f48', 0.3), { at: [s * 1.28, y, 0] }));
  const railMat = metal('#b9c0c6', 0.22);
  for (const s of [-1, 1]) {
    g.add(M(rbox(0.04, 16, 0.16, 0.005), railMat, { at: [s * (RX + 0.02), 8, 0] })); // the blade the gear grips
    g.add(M(rbox(0.14, 16, 0.03, 0.005), railMat, { at: [s * (RX + 0.1), 8, 0] }));
  }
  // the car
  const car = new THREE.Group();
  g.add(car);
  const shell = metal('#c9ced2', 0.32);
  car.add(M(rbox(1.9, 0.14, 2.2, 0.02), shell, { at: [0, -0.07, 0] }), M(rbox(1.9, 0.12, 2.2, 0.02), shell, { at: [0, 2.46, 0] }));
  car.add(M(rbox(1.9, 2.4, 0.06, 0.02), shell, { at: [0, 1.2, -1.07] }));
  for (const s of [-1, 1]) car.add(M(rbox(0.06, 2.4, 2.2, 0.02), shell, { at: [s * 0.92, 1.2, 0] }));
  car.add(M(rbox(1.8, 2.3, 0.03, 0.01), glass('#d8eef6', 0.15), { at: [0, 1.2, 1.08], cast: false }));
  car.add(M(rbox(1.7, 0.04, 0.04, 0.005), brass(0.2), { at: [0, 0.95, -1.0] }));
  car.add(M(rbox(1.2, 0.05, 0.4, 0.01), glow('#fff4dc', 1.6), { at: [0, 2.38, 0], cast: false }));
  car.add(M(rbox(0.22, 0.4, 0.03, 0.01), matte('#1d1c24', 0.4), { at: [0.75, 1.3, -1.02] }));
  for (let i = 0; i < 6; i++) car.add(M(new THREE.CircleGeometry(0.025, 12), glow(i === 2 ? '#ffb24a' : '#d8e8ff', 1.4), { at: [0.71 + (i % 2) * 0.08, 1.4 - Math.floor(i / 2) * 0.1, -1.0], cast: false }));
  // crosshead with guide shoes and the hoist ropes
  car.add(M(rbox(2.2, 0.2, 0.3, 0.02), metal('#3a3f48', 0.3), { at: [0, 2.7, 0] }));
  for (const s of [-1, 1]) for (const y of [2.7, -0.25]) car.add(M(rbox(0.16, 0.22, 0.26, 0.02), metal('#2a2f38', 0.35), { at: [s * (RX - 0.04), y, 0] }));
  // the safety gear under the car: a red block each side with two wedges either side of the rail blade
  car.add(M(rbox(2.2, 0.22, 0.4, 0.02), metal('#3a3f48', 0.3), { at: [0, -0.3, 0] }));
  const wedges = [];
  for (const s of [-1, 1]) {
    const gear = new THREE.Group();
    gear.position.set(s * (RX + 0.02), -0.55, 0);
    car.add(gear);
    gear.add(M(rbox(0.34, 0.42, 0.5, 0.03), paint('#c43a30'), { at: [0, 0, 0] }));
    gear.add(M(rbox(0.36, 0.06, 0.52, 0.01), brass(0.22), { at: [0, 0.2, 0] }));
    for (const z of [-1, 1]) {
      const wdg = M(rbox(0.07, 0.26, 0.14, 0.01), metal('#f2c05a', 0.22), { at: [z * 0.12, -0.32, 0] });
      gear.add(wdg);
      wedges.push({ m: wdg, z });
    }
    // the governor link: a short rod up the side
    gear.add(M(cyl(0.015, 0.5, 6), steel(0.25), { at: [s * 0.12, 0.35, 0.2] }));
  }
  const ropes = [-0.12, 0, 0.12].map(() => makeRope(4, 0.018, '#5a5f68'));
  ropes.forEach((rp) => g.add(rp.g));
  timed.push((t) => {
    const y = carY(t);
    car.position.y = y;
    ropes.forEach((rp, i) => rp.set([[(i - 1) * 0.12, y + 2.8, 0], [(i - 1) * 0.12, 17, 0]], { smooth: false }));
    const k = t < GRAB - 0.08 ? 0 : Math.min(1, (t - (GRAB - 0.08)) / 0.08);
    wedges.forEach(({ m, z }) => { m.position.x = z * (0.12 - 0.065 * k); m.position.y = -0.36 + 0.1 * k; });
  });
  // the passenger
  const ccast = makeCast(car);
  const rider = ccast.add('rider', makeStickman({ costume: { kind: 'plain', color: '#1f8a8a', button: '#f4efe2' }, hair: 'side', hairColor: '#2b2420', glasses: true }), { at: [-0.15, 0, 0.1], yaw: 0.3, face: 'calm' });
  rider.at(CUT.s8).lookAt([0.6, 1.6, 4], { dur: 2.0 });
  rider.at(W.same - 0.2).lookAt([0.75, 1.3, -1.0], { dur: 0.8 });
  rider.at(SLIP0 + 0.02).flinch(0.6);
  rider.at(GRAB + 0.3).face('worried');
  rider.at(57.2).face('happy').lookAt([1.2, 0.8, 4], { dur: 1 });
  // dressing round the atrium: planters, benches, people on the balconies
  for (const [x, z, sd] of [[-4.5, 2.5, 1], [4.6, 2.0, 2], [-8, -1.5, 3], [8.5, -1.2, 4]]) {
    const p = G(M(cyl(0.45, 0.7, 20, 0.38), paint('#e9e4d8', { roughness: 0.4 }), { at: [0, 0.35, 0] }));
    const tr = tree(2.4, sd, ['#4f8a4c', '#5f9a54', '#3f7a44']);
    tr.position.y = 0.6;
    p.add(tr);
    g.add(at(p, x, 0, z));
  }
  g.add(at(G(M(rbox(1.8, 0.08, 0.5, 0.02), wood(OAK, 13), { at: [0, 0.45, 0] }), M(rbox(0.06, 0.45, 0.45, 0.01), steel(0.3), { at: [-0.8, 0.22, 0] }), M(rbox(0.06, 0.45, 0.45, 0.01), steel(0.3), { at: [0.8, 0.22, 0] })), -3.2, 0, 4.2, 0.2));
  const watchers = makeCrowd(cast, [[-3.6, -2.6, 0.9, 'modern'], [3.3, -2.4, -0.8, 'modern'], [-4.4, -2.5, 0.7, 'modern']], { seed: 71, y: 8, prefix: 'b' });
  watchers.each((p) => { p.at(CUT.s8 - 1).lookAt(() => [0, carY(55) + 1.2, 0]); });
  const lobby = makeCrowd(cast, [[2.6, 3.2, -0.6, 'modern'], [-2.3, 3.6, 0.5, 'modern']], { seed: 72, prefix: 'l' });
  lobby.each((p) => { p.at(CUT.s8 - 1).lookAt([0, 5, 0]); p.at(GRAB + 0.1).gasp(0.8); });
  // effects: sparks off both rails as the wedges bite
  const sp = sparks();
  g.add(sp.g);
  const ySt = carY(GRAB) - 0.6;
  for (const s of [-1, 1]) for (const k of [0, 1]) sp.burst(GRAB + k * 0.06, [s * (RX + 0.02), ySt, 0.15], { count: 16, speed: 3.2, life: 0.4, streak: 0.06, dir: [s * 0.4, -0.3, 1], cone: 0.7, seed: 30 + s * 3 + k });
  const stars = glint([{ at: [RX, ySt + 0.2, 0.3], size: 0.5, t0: GRAB + 0.02 }, { at: [-0.6, 7.4, 1.1], size: 0.5, t0: 54.6 }]);
  g.add(stars.g);
  timed.push((t) => { sp.update(t); stars.update(t); });

  const shots = [
    { name: 'today: the car slips and the safety gear grabs the rails', from: CUT.s8, to: CUT.end, in: 'whip', dir: 1, mood: SUN, shadow: 12,
      T: [CUT.s8, W.today + 0.2, W.same, W.fall, W.grab + 0.1, CUT.end],
      pos: [[1.4, 8.4, 6.8], [1.0, 7.9, 5.8], [0.4, 6.4, 4.8], [0.3, 5.6, 5.4], [0.0, 4.15, 3.0], [0.0, 4.05, 2.8]],
      look: [[-0.1, 7.2, 0], [-0.1, 7.2, 0], [0.5, 5.6, 0], [0.5, 5.4, 0], [0.95, 3.85, 0], [0.95, 3.85, 0]],
      fov: [34, 34, 36, 40, 30, 30], focus: [7.0, 6.0, 4.9, 5.4, 3.1, 2.9], K: [60, 70, 70, 80, 80, 80], band: 0.05 },
  ];
  const labels = [
    ['TODAY', { at: [0.2, 9.6, 1.2], from: W.today, to: W.same, size: 0.07 }],
    ['GRABS THE RAILS', { at: [0.15, ySt - 0.25, 0.5], from: W.grab + 0.05, to: CUT.end, size: 0.05, icon: 'tick', rim: '#49d67c' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); ccast.update(t); } };
}
