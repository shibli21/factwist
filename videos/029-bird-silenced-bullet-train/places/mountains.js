// 029 place: the MOUNTAINS of western Japan in the 1990s. A valley of rice paddies and farm houses; the line runs
// straight along x, then dives into ridge after ridge: a tunnel portal at each end of every forested hill.
// ONE flight (CUT.s2): low beside the line as the blunt test train rushes past ("You see"), pills 1990s and JR WEST
// on their words, then up and round behind it until the line is seen running into tunnel after tunnel ("tunnels
// everywhere"), the train diving into the first one.
// Local space: the line along x at z = 0, rail top at RAILT; the train runs toward +x.
import * as THREE from 'three';
import { paint, matte, mapped, steel, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, scatter, tufts, tree, poleLine, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeBulletTrain } from '../train.js';
import { track, masts, house, portal, tunnelHill, RAILT } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, -38, 22);
const V = 42; // m/s, toy speed
const PASS = W.nineties - 0.15; // the nose passes x = 0
export const noseX = (t) => V * (t - PASS);
// the ridges the line runs through: [centre x, width, height]
const RIDGES = [[250, 70, 32], [390, 70, 36], [530, 74, 40], [670, 76, 42], [810, 80, 46]]; // short in z (d = 60), so the portals behind can be seen

export function paddyTex(seed = 2, repeat = [1, 1]) {
  return canvasTex(512, 512, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#8a7a52'; c.fillRect(0, 0, w, h); // the dikes between fields
    const cols = ['#7f9a4a', '#8fa652', '#6f8c44', '#a3ad5a', '#6a8a4a', '#94a85c'];
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      c.fillStyle = cols[Math.floor(r() * cols.length)];
      c.fillRect(x * 128 + 5, y * 128 + 5, 118, 118);
      c.strokeStyle = 'rgba(40,70,30,0.25)'; c.lineWidth = 2;
      for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(x * 128 + 8, y * 128 + 14 + k * 12); c.lineTo(x * 128 + 120, y * 128 + 14 + k * 12); c.stroke(); }
    }
  }, { repeat });
}

export function buildMountains() {
  const g = new THREE.Group(), timed = [];
  // ---- the valley floor: paddies, a road, a river of houses and trees ----
  const pt = paddyTex(3, [2400 / 40, 1600 / 40]);
  g.add(M(new THREE.PlaneGeometry(2400, 1600), mapped(pt, 0.9), { rot: [-Math.PI / 2, 0, 0], at: [400, -0.03, 0], cast: false }));
  // a grass strip each side of the line, the line, masts
  g.add(M(new THREE.PlaneGeometry(1400, 12), matte('#6f8a48', 1), { rot: [-Math.PI / 2, 0, 0], at: [400, -0.01, 0], cast: false }));
  g.add(track(-300, 1100, { seed: 2 }));
  g.add(masts(-280, 1080, { step: 50, z: 3.6 }));
  g.add(tufts([-150, -6, 200, 6], 5000, 4, (x, z) => Math.abs(z) > 2.3));
  // the ridges, each with a portal at both ends; the line runs straight through them
  const keep = (x, y, z) => !(Math.abs(z) < 9 && y < 18);
  RIDGES.forEach(([cx, w, h], i) => {
    const hill = tunnelHill({ w, h, d: 60, trees: 1800, seed: 10 + i, size: 0.75, keep, full: true });
    at(hill, cx, -0.5, 0);
    g.add(hill);
    g.add(at(portal({ name: `TUNNEL ${i + 1}`, seed: i + 2 }), cx - w / 2 - 2.2, 0, 0, Math.PI));
    g.add(at(portal({ name: `TUNNEL ${i + 1}`, seed: i + 3 }), cx + w / 2 + 2.2, 0, 0, 0));
  });
  // far ridges either side of the valley
  for (const [x, z, w, h, s] of [[150, -170, 260, 70, 21], [420, -200, 300, 90, 22], [700, -180, 280, 85, 23], [300, 190, 300, 70, 24], [600, 220, 320, 95, 25], [-120, -150, 220, 60, 26], [950, 0, 320, 110, 27]]) g.add(at(tunnelHill({ w, h, d: w * 0.7, trees: 2600, seed: s, size: 0.9, full: true }), x, -2, z));
  // farm houses, a shrine gate, trees, a road with cars, a pole line
  const r = rng(7);
  for (let i = 0; i < 14; i++) {
    const x = -60 + i * 22 + r() * 8, z = (i % 2 ? 1 : -1) * (24 + r() * 26);
    if (x > 200) continue;
    g.add(at(house(30 + i), x, 0, z, (z > 0 ? Math.PI : 0) + (r() - 0.5) * 0.4));
  }
  const red = paint('#c8312c', { roughness: 0.35 });
  const torii = G(M(cyl(0.3, 6, 12), red, { at: [-2.4, 3, 0] }), M(cyl(0.3, 6, 12), red, { at: [2.4, 3, 0] }), M(rbox(7.2, 0.5, 0.6, 0.1), matte('#1c1b20', 0.6), { at: [0, 6.2, 0] }), M(rbox(6.2, 0.35, 0.4, 0.05), red, { at: [0, 5.2, 0] }));
  g.add(at(torii, 30, 0, -16, 0.3));
  for (let i = 0; i < 26; i++) { const x = -80 + i * 11 + r() * 6, z = (r() > 0.5 ? 1 : -1) * (14 + r() * 40); if (x < 200) g.add(at(tree(6 + r() * 4, 40 + i), x, 0, z)); }
  g.add(M(new THREE.PlaneGeometry(320, 5), matte('#5e5a62', 0.9), { rot: [-Math.PI / 2, 0, 0], at: [40, 0.01, 18], cast: false }));
  const cars = [['#f0b83a', -40, 9], ['#2f6fb3', 30, -11], ['#ffffff', 90, 8]].map(([c, x0, v]) => { const car = makeCar({ color: c, detail: false }); g.add(car); return { car, x0, v }; });
  g.add(poleLine([-100, 0, 21], [200, 0, 21], 13, 7));
  // a farm shed and a water tank on a stand, hay stacks
  g.add(at(G(M(rbox(6, 3.2, 4, 0.05), paint('#8a5a3a', { roughness: 0.6 }), { at: [0, 1.6, 0] }), M(rbox(6.6, 0.2, 4.8, 0.03), paint('#6f7f8c', { roughness: 0.4 }), { at: [0, 3.35, 0], rot: [0.12, 0, 0] })), 60, 0, 30, 0.2));
  g.add(at(G(M(cyl(1.6, 2.4, 20), paint('#d9d3c6', { roughness: 0.4 }), { at: [0, 6.2, 0] }), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => M(cyl(0.12, 5, 8), steel(0.4), { at: [a, 2.5, b] }))), 110, 0, -30));
  for (let i = 0; i < 8; i++) g.add(at(M(new THREE.SphereGeometry(0.9, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), paint('#d9b45a', { roughness: 0.8, clearcoat: 0 })), 12 + i * 6, 0, 9 + (i % 3) * 2));

  // ---- the blunt test train ----
  const tr = makeBulletTrain({ nose: 'blunt', cars: 6 });
  g.add(tr);
  const T1 = RIDGES[0][0] - RIDGES[0][1] / 2 - 2.2; // the first portal
  timed.push((t) => {
    const x = noseX(t);
    tr.position.set(x, RAILT, 0);
    tr.userData.roll(x);
    tr.userData.hideInside(T1 + 2.6 - x, 1e9); // cars wholly inside the first tunnel are hidden
    for (const c of cars) { c.car.position.set(c.x0 + c.v * (t - CUT.s2), 0, 18 + (c.v > 0 ? -1.2 : 1.2)); c.car.rotation.y = c.v > 0 ? 0 : Math.PI; c.car.userData.roll?.(c.v * t); }
  });
  // dust from the wheels, a glint on the nose
  const dust = puffs();
  for (let k = 0; k < 12; k++) dust.burst(PASS + 0.1 + k * 0.12, [-2 + k * 0.4, 0.4, 2.2], { count: 3, size: 0.9, color: '#c9bfa8', life: 1.0, spread: 1.0, rise: 0.3, drift: [6, 0, 1], opacity: 0.3, seed: 60 + k });
  g.add(dust.g);
  const stars = glint([{ at: (t) => [noseX(t) - 3.5, 3.4, 1.0], size: 1.3, t0: PASS - 0.35 }, { at: (t) => [noseX(t) - 3.6, 3.5, 1.0], size: 1.6, t0: W.faster }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });

  // ---- the flight ----
  // low beside the line; the nose rushes past; up and round behind the train until the ridges line up ahead
  const NX = (t) => noseX(t);
  const shots = [
    { name: 'mountains: in the 1990s, JR West: tunnels everywhere', from: CUT.s2, to: CUT.s3, in: 'whip', dir: 1, mood: SUN, shadow: 40, hazeD: 0.0016,
      T: [CUT.s2, PASS, W.jrWest + 0.2, W.faster + 0.3, W.western, CUT.s3],
      pos: [[8, 1.7, 9], [6, 2.0, 9], [NX(W.jrWest + 0.2) - 22, 7, 20], [NX(W.faster + 0.3) - 30, 24, 46], [120, 44, 100], [150, 50, 118]],
      look: [[-26, 2.6, 0], [-3, 2.5, 0], [NX(W.jrWest + 0.2) - 4, 2.6, 0], [NX(W.faster + 0.3) + 20, 3, 0], [330, 4, -6], [440, 6, -10]],
      fov: [34, 36, 38, 40, 36, 34], focus: [34, 9.5, 22, 60, 230, 320], K: [60, 50, 40, 25, 10, 8], band: 0.03 },
  ];
  const labels = [
    ['1990s', { at: (t) => [noseX(t) - 4, 7.2, 0], from: W.nineties, to: W.jrWest + 0.05, size: 0.06 }],
    ['JR WEST', { at: (t) => [noseX(t) - 9, 6.5, 0], from: W.jrWest, to: W.line, size: 0.06 }],
  ];
  return {
    g, shots, labels,
    update(t) { for (const f of timed) f(t); },
  };
}
