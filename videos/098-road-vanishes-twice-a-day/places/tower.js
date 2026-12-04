// 098 place: THE REFUGE TOWER. One flight (timing.json CUT.tower, 22.38 to 28.43): a stretch of causeway with the sea
// rising over it and a car stranded in the water; "So you build refuge towers along the road": towers rise beside the
// road one after another, the nearest one is the hero; "This is a refuge tower": the camera lands on its ladder and cabin.
import * as THREE from 'three';
import { paint, matte, steel, iron, mapped } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lampPole, forestHill, signTex, pebbles } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { makeSea } from '@kit/toy/water.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { sm, keyed, ROAD_Y, RW, makeSandSheet, makeRoadChunk, makePost, makeRefugeTower, makeGull, makeLighthouse, makeBuoy, seaweed, makeFishingBoat } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const day = (az, el, hazeD = 0.0014) => ({ ...sunAt(MOOD.DAY, az, el), sunI: 2.7, haze: '#cfe0ec', gnd: '#bcd3e2', hazeD });
const LEVEL = [[CUT.tower, 0.85], [CUT.mud, 1.5]]; // the sea keeps rising: a metre over the sand at first, a bit more by the end
export const towerLevel = (t) => keyed(LEVEL, t);
const back = (x) => { if (x <= 0) return 0; if (x >= 1) return 1; const c = 1.7, y = x - 1; return 1 + (c + 1) * y * y * y + c * y * y; };

export function buildTower() {
  const g = new THREE.Group(), timed = [];
  g.add(makeSandSheet(900, 900, 0, 5));
  const sea = makeSea({ size: 9000, swell: 60, ripple: 30, color: '#1f86ad', chop: 0.1, patches: 0.0, rough: 0.08, env: 1.0, flow: [[0.004, 0.011], [-0.012, 0.02]], seed: 3 });
  sea.mat.transparent = true; sea.mat.opacity = 0.8; sea.mat.depthWrite = false;
  g.add(sea.mesh);
  timed.push((t) => { sea.update(t); sea.mesh.position.y = towerLevel(t); });

  // the road, with posts and a few lamps
  const road = makeRoadChunk(700);
  road.position.set(0, ROAD_Y, 0);
  g.add(road);
  for (let x = -330; x <= 330; x += 15) for (const s of [-1, 1]) { const p = makePost(3.6); at(p, x, ROAD_Y + 0.2, s * (RW / 2 + 0.9)); g.add(p); }
  for (const x of [-60, 70, 140]) { const lp = lampPole(5, true); at(lp, x, ROAD_Y, RW / 2 + 1.5, Math.PI); g.add(lp); }
  const sign = G(M(cyl(0.07, 2.8, 8), iron(0.4), { at: [0, 1.4, 0] }), M(rbox(2.4, 1.2, 0.1, 0.04), mapped(signTex(['TIDE', 'RISING'], { w: 512, h: 256, bg: '#f6efe0', fg: '#27406b', border: '#d4503f' }), 0.5), { at: [0, 3.0, 0] }));
  g.add(at(sign, 30, ROAD_Y, RW / 2 + 1.4, Math.PI));

  // the towers: the first, the hero, beside the road; more along the road, built one after another
  const defs = [[0, -1, 23.0], [58, 1, 23.6], [-52, 1, 24.1], [112, -1, 24.6], [-108, -1, 25.1], [170, 1, 25.6]];
  const towers = defs.map(([x, side, t0]) => {
    const tw = makeRefugeTower(5.2);
    tw.position.set(x, 0, side * 6.6);
    tw.rotation.y = side < 0 ? 0 : Math.PI;
    g.add(tw);
    return { tw, t0 };
  });
  timed.push((t) => towers.forEach(({ tw, t0 }) => {
    const k = back((t - t0) / 0.9);
    tw.visible = t >= t0;
    tw.scale.set(1, Math.max(0.01, k), 1);
  }));

  // a car stranded in the water beside the first tower, hazard lamps flashing
  const car = makeCar({ color: '#d4503f' });
  car.position.set(-8.5, ROAD_Y, -1.8);
  g.add(car);
  timed.push((t) => car.userData.brake(Math.floor(t * 3) % 2 === 0 ? 1 : 0));
  const car2 = makeCar({ color: '#2f6fa8' });
  car2.position.set(-22, ROAD_Y, 1.8);
  car2.rotation.y = Math.PI;
  g.add(car2);

  // gulls on the first tower's rail and in the air; buoys, a beached boat, a far lighthouse and hills
  const buoys = [[-40, 30], [30, -34], [80, 40], [-80, -26], [12, 52]].map(([x, z]) => { const b = makeBuoy(); b.position.set(x, 0, z); g.add(b); return b; });
  timed.push((t) => buoys.forEach((b, i) => { b.position.y = Math.max(0.05, towerLevel(t) - 0.1) + 0.03 * Math.sin(t * 1.4 + i * 2); }));
  const boat = makeFishingBoat({ hull: '#c93a35' });
  boat.userData.base = [34, 30, 0.7];
  g.add(boat);
  timed.push((t) => { const lv = towerLevel(t), [x, z, ry] = boat.userData.base; boat.position.set(x, Math.max(0, lv - 0.25) + 0.1 + 0.05 * Math.sin(t * 1.3), z); boat.rotation.set(0.04 * Math.sin(t * 1.1), ry, 0.04 * Math.sin(t * 0.9)); });
  g.add(seaweed([-140, -60, 140, 60], 700, 9), pebbles([-140, -60, 140, 60], 1400, 3, ['#8a8078', '#a59a8e', '#6f665c', '#c8bda6']));
  const lh = makeLighthouse(34);
  at(lh, 240, 0.1, -150, 0);
  g.add(lh);
  g.add(at(forestHill({ w: 800, h: 44, d: 120, trees: 16000, seed: 4, size: 2.4, base: '#4a6a44' }), 0, -6, -380, 0));
  g.add(at(forestHill({ w: 500, h: 30, d: 100, trees: 10000, seed: 7, size: 2.2, base: '#587448' }), -330, -6, 300, Math.PI));

  const shots = [
    { name: 'tower: the sea rises round a stranded car; refuge towers are built; this is a refuge tower', from: CUT.tower, to: CUT.mud, in: 'cut', mood: day(30, 40), shadow: 40, hazeD: 0.0012,
      T: [CUT.tower, 24.0, 26.2, 27.4, CUT.mud],
      pos: [[62, 5.5, 26], [32, 4.5, 18], [14, 5.2, 14], [9, 6.2, 10.5], [6.5, 7.4, 7.5]],
      look: [[-8, 2, -2], [-4, 3.5, -4], [0, 5.0, -6], [0, 5.8, -6], [0, 6.2, -6]],
      fov: [38, 36, 36, 34, 34], focus: [70, 42, 20, 14, 12], K: 40, band: 0.012, pace: 'push', drift: 0.2 },
  ];
  const labels = [
    ['REFUGE TOWER', { at: [0, 11.6, -6], from: W.thisIs, to: CUT.mud - 0.05, size: 0.062, rim: '#f2b24a' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
