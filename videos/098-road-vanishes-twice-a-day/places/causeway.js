// 098 place: THE CAUSEWAY. The mainland on the -x side, the island on the +x side, 600 m of sand flats between them
// (the real road is about 4 km), and the sea whose level is a pure function of time (tide()). Four flights (timing.json CUT):
//   shore    0      "If you build a road to an island..." the island far across the flats; a glowing 4 KM tape;
//                   "So you build the road along the seabed": the road is laid link by link from the mainland to the island
//   tide     9.54   "But when the tide comes back, up to four metres of water covers it": the sea rises over the road, a tide
//                   pole shows 4 M; the barrier and the dial: "only open the road for about ninety minutes either side of low tide"
//   caught   16.85  a later tide: three cars are caught halfway across by the rising water
//   hero     38.21  "So drivers go slowly, and every day the sea washes the road clean again": cars crawl onto the island,
//                   the sea washes over the road, "This is the Passage du Gois, in France", twice a day
import * as THREE from 'three';
import { paint, matte, steel, iron, mapped, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lampPole, tufts, pebbles, forestHill, tree, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { makeSea } from '@kit/toy/water.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { sm, keyed, ROAD_L, RW, roadY, makeTerrain, makeRoadChunk, makeRampRoad, makePost, makeDial, makeGauge, makeBarrier, makeGull, makeHouse, makeLighthouse, makeFishingBoat, makeBuoy, seaweed } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const day = (az, el, hazeD = 0.0011) => ({ ...sunAt(MOOD.DAY, az, el), sunI: 2.7, haze: '#cfe0ec', gnd: '#bcd3e2', hazeD });

// the tide (m above the sand flats): low, up over the road, back out ("ninety minutes"), a later rising tide, and the wash at the end
const TIDE = [[0, -0.6], [9.6, -0.6], [12.6, 3.9], [13.7, 3.9], [15.0, -0.6], [16.9, -0.6], [22.4, 1.5], [22.41, -0.6], [38.2, -0.6], [40.5, -0.6], [43.0, 3.9], [44.6, 3.9], [45.8, -0.6], [47.0, -0.6], [48.5, 3.9]];
export const tide = (t) => keyed(TIDE, t);

const N_CHUNK = 30, CH = ROAD_L / N_CHUNK;
const T_BUILD = W.build + 0.02, DT_CHUNK = 0.115; // the road is laid chunk by chunk, mainland to island
const T_BARRIER_UP = W.ninety - 0.1; // the barrier opens as the window opens
const T_STALL = 19.7; // the stranded cars stall halfway

// a car on the road at x (the road height and the ramp pitch follow)
function putCar(car, x, z, heading = 1, y0 = 0) {
  const y = roadY(x), dy = (roadY(x + 0.5) - roadY(x - 0.5)) / 1.0;
  car.rotation.order = 'YZX';
  car.position.set(x, y + y0, z);
  car.rotation.y = heading > 0 ? 0 : Math.PI;
  car.rotation.z = Math.atan(dy * heading);
}

export function buildCauseway() {
  const g = new THREE.Group(), timed = [];
  g.add(makeTerrain());

  // ---------------- the sea: a glossy transparent plane at the tide's height ----------------
  const sea = makeSea({ size: 9000, swell: 60, ripple: 30, color: '#1f86ad', chop: 0.1, patches: 0.0, rough: 0.08, env: 1.0, flow: [[0.004, 0.011], [-0.012, 0.02]] });
  sea.mat.transparent = true; sea.mat.opacity = 0.8; sea.mat.depthWrite = false;
  sea.mesh.position.x = 250;
  g.add(sea.mesh);
  timed.push((t) => { sea.update(t); sea.mesh.position.y = tide(t); });

  // ---------------- the road: ramps at each end are always there; the seabed link is laid on "build" ----------------
  g.add(makeRampRoad(-64, 0), makeRampRoad(ROAD_L, ROAD_L + 70));
  const chunks = [];
  for (let i = 0; i < N_CHUNK; i++) {
    const c = makeRoadChunk(CH);
    c.position.set(i * CH + CH / 2, roadY(i * CH + CH / 2), 0);
    g.add(c);
    chunks.push(c);
    // two marker posts on each side of every second chunk ride the chunk up
    if (i % 2 === 0) for (const s of [-1, 1]) { const p = makePost(3.6); p.position.set(CH * 0.25, 0.2, s * (RW / 2 + 0.9)); c.add(p); }
  }
  timed.push((t) => chunks.forEach((c, i) => {
    const t0 = T_BUILD + i * DT_CHUNK, k = sm((t - t0) / 0.32);
    c.visible = t >= t0;
    c.position.y = roadY(c.position.x) - (1 - k) * 1.4 + (k < 1 ? 0.15 * Math.sin(k * Math.PI) : 0);
  }));
  // posts and signs along the ramps and on the island road
  for (let x = -60; x < -4; x += 14) for (const s of [-1, 1]) { const p = makePost(3.0); at(p, x, roadY(x) + 0.1, s * (RW / 2 + 0.9)); g.add(p); }
  for (let x = ROAD_L + 14; x < ROAD_L + 66; x += 14) for (const s of [-1]) { const p = makePost(3.0); at(p, x, roadY(x) + 0.1, s * (RW / 2 + 0.9)); g.add(p); }
  for (const x of [-52, -30, -14]) for (const s of [-1, 1]) { const lp = lampPole(5.2, true); lp.rotation.y = s > 0 ? Math.PI : 0; at(lp, x, roadY(x), s * (RW / 2 + 1.5), s > 0 ? Math.PI : 0); g.add(lp); }
  const warn = (x, z, lines, ry) => { const s = G(M(cyl(0.07, 2.8, 8), iron(0.4), { at: [0, 1.4, 0] }), M(rbox(2.6, 1.3, 0.1, 0.04), mapped(signTex(lines, { w: 512, h: 256, bg: '#f6efe0', fg: '#27406b', border: '#d4503f' }), 0.5), { at: [0, 3.0, 0] })); return at(s, x, roadY(x), z, ry); };
  g.add(warn(-24, -5.6, ['TIDE', 'TABLE'], 0.4), warn(ROAD_L + 24, 5.6, ['ISLE', 'AHEAD'], Math.PI - 0.4));

  // ---------------- the barrier, the dial and the tide pole (on the mainland ramp's top and the flats) ----------------
  const barrier = makeBarrier();
  at(barrier, -40, roadY(-40), RW / 2 + 0.7, -Math.PI / 2);
  g.add(barrier);
  timed.push((t) => {
    const k = sm((t - T_BARRIER_UP) / 0.45);
    barrier.userData.arm.rotation.z = -k * 1.25; // the arm swings up from its post
    barrier.userData.red.visible = k < 0.5;
    barrier.userData.green.visible = k >= 0.5;
  });
  const dial = makeDial();
  at(dial, -40, roadY(-40), -(RW / 2 + 2.6), 0);
  g.add(dial);
  timed.push((t) => { dial.userData.hand.rotation.z = -sm((t - 12.6) / 3.0) * Math.PI * 2 + (t < 12.6 ? 0 : 0); });
  const gauge = makeGauge(6.4);
  at(gauge, 22, 0, 9, 0);
  g.add(gauge);
  const mark = G(M(new THREE.BoxGeometry(2.2, 0.2, 0.2), glow('#ffd23a', 2.4), { cast: false }), M(new THREE.BoxGeometry(0.2, 0.7, 0.2), glow('#ffd23a', 2.4), { at: [-1.1, 0, 0], cast: false }));
  mark.position.set(22, 4.0, 9.35);
  mark.userData.floats = true; // a glowing mark on the 4 m line of the tide pole
  g.add(mark);
  timed.push((t) => { const k = sm((t - (W.four2 - 0.2)) / 0.5); mark.visible = t >= W.four2 - 0.2 && t < CUT.caught; mark.scale.setScalar(Math.max(0.01, k)); });

  // ---------------- the glowing 4 KM tape along the road line ("the island is four kilometres out") ----------------
  const tape = M(new THREE.BoxGeometry(1, 1, 1), glow('#ffd23a', 2.2), { cast: false });
  const capA = M(cyl(0.7, 16, 12), glow('#ffd23a', 2.2), { cast: false }), capB = M(cyl(0.7, 16, 12), glow('#ffd23a', 2.2), { cast: false });
  g.add(tape, capA, capB);
  timed.push((t) => {
    const t0 = W.island - 0.2, k = sm((t - t0) / 1.2), fade = 1 - sm((t - (W.build - 0.5)) / 0.5);
    const on = t >= t0 && fade > 0.01;
    tape.visible = capA.visible = capB.visible = on;
    const th = 0.9 * fade;
    tape.scale.set(Math.max(0.01, ROAD_L * k), th, 2.2 * fade);
    tape.position.set((ROAD_L * k) / 2, 0.7, -0.0);
    capA.position.set(0, 8, 0); capA.scale.set(fade, 1, fade);
    capB.position.set(ROAD_L * k, 8, 0); capB.scale.set(fade, 1, fade);
  });

  // ---------------- cars ----------------
  const colors = ['#d4503f', '#2f6fa8', '#f0b83a', '#4aa86a', '#e8742a', '#7a4fb0'];
  const mk = (i, kind = 'sedan') => { const c = makeCar({ color: colors[i % colors.length], kind }); g.add(c); return c; };
  // the queue at the barrier: it drives out when the barrier lifts (cars never stand on the flats while the sea is in)
  const queue = [0, 1, 2].map((i) => ({ car: mk(i), x0: -45 - 7 * i, t0: T_BARRIER_UP + 0.3 + 0.45 * i }));
  timed.push((t) => queue.forEach(({ car, x0, t0 }) => {
    const s = Math.max(0, t - t0), d = s < 2.33 ? 3 * s * s : 16.3 + 14 * (s - 2.33);
    putCar(car, x0 + d, -1.8, 1);
    car.userData.roll(d);
    car.userData.brake(s > 0 ? 0 : 1);
    car.visible = t < CUT.caught;
  }));
  // the three that are caught halfway: two from the mainland, one the other way
  const stuck = [
    { car: mk(3), x: 292, z: -1.8, dirn: 1, from: 232 },
    { car: mk(4, 'cab'), x: 284.4, z: -1.8, dirn: 1, from: 218 },
    { car: mk(5), x: 299, z: 1.8, dirn: -1, from: 372 },
    { car: mk(0), x: 306, z: 1.8, dirn: -1, from: 392 },
  ];
  timed.push((t) => stuck.forEach(({ car, x, z, dirn, from }, i) => {
    const t0 = CUT.caught, T = T_STALL - t0 + i * 0.1, s = Math.min(1, Math.max(0, (t - t0) / T));
    const xx = from + (x - from) * (1 - Math.pow(1 - s, 2));
    putCar(car, xx, z, dirn);
    car.userData.roll(Math.abs(xx - from));
    car.visible = t >= CUT.caught - 0.01 && t < CUT.hero;
    const blink = t > T_STALL && Math.floor(t * 3) % 2 === 0;
    car.userData.brake(blink ? 1 : 0);
  }));
  // the crawl onto the island at the end
  const crawl = [{ car: mk(1), x0: 590, z: -1.8, v: 10, dirn: 1 }];
  timed.push((t) => crawl.forEach(({ car, x0, z, v, dirn }) => {
    const s = Math.max(0, t - CUT.hero), x = Math.min(640, x0 + v * s);
    putCar(car, x, z, dirn);
    car.userData.roll(x - x0);
    car.visible = t >= CUT.hero - 0.01;
    car.userData.brake(0);
  }));

  // ---------------- boats on the sand (they lift when the tide comes), buoys, gulls ----------------
  const boats = [[150, 12, 0.1, '#2f6fa8'], [330, -13, 3.0, '#c93a35'], [470, 12, 0.2, '#2f7d5b'], [80, -12, 3.3, '#e8742a']].map(([x, z, ry, col], i) => {
    const b = makeFishingBoat({ hull: col });
    b.userData.base = [x, z, ry];
    g.add(b);
    return b;
  });
  timed.push((t) => boats.forEach((b, i) => {
    const [x, z, ry] = b.userData.base, lv = tide(t);
    const y = Math.max(0.0, lv - 0.25) + 0.12 + (lv > 0.1 ? 0.06 * Math.sin(t * 1.3 + i) : 0);
    const tilt = lv < 0.2 ? 0.1 : 0.03 * Math.sin(t * 1.1 + i);
    b.position.set(x + (lv > 0.6 ? 0.8 * Math.sin(t * 0.3 + i) : 0), y, z);
    b.rotation.set(tilt * 0.8, ry, tilt, 'YXZ');
  }));
  const buoys = [[60, 40], [140, -42], [240, 46], [420, -44], [540, 42], [300, -52]].map(([x, z]) => { const b = makeBuoy(); b.position.set(x, 0, z); g.add(b); return b; });
  timed.push((t) => buoys.forEach((b, i) => { b.position.y = tide(t) + 0.02 * Math.sin(t * 1.4 + i * 2); }));
  const gulls = [];
  for (let i = 0; i < 7; i++) { const gl = makeGull(); gl.scale.setScalar(1.4); g.add(gl); gulls.push(gl); }
  timed.push((t) => gulls.forEach((gl, i) => {
    const R = 24 + i * 9, w = 0.18 + 0.02 * (i % 3), a = t * w + i * 1.9, cx = 40 + i * 85;
    gl.position.set(cx + Math.cos(a) * R, 14 + 5 * Math.sin(i * 2 + t * 0.3) + i * 1.2, Math.sin(a) * R * 0.6 + (i % 2 ? 40 : -40));
    gl.rotation.y = -a - Math.PI / 2;
    gl.rotation.z = 0.2;
    gl.userData.flap(t, i);
  }));

  // ---------------- scatter on the flats ----------------
  g.add(seaweed([-8, -17, 610, 17], 500, 11, 0.06), pebbles([-8, -17, 610, 17], 900, 7, ['#a59a8e', '#c8bda6', '#b0a58f']));

  // ---------------- the mainland: houses, trees, a hill, a car park ----------------
  const ground = 6.0;
  const mt = tufts([-380, -260, -42, 260], 9000, 5);
  mt.position.y = ground; mt.userData.floats = true; // (an instanced sheet of grass: its geometry sits at the origin)
  g.add(mt);
  const R = rng(2);
  const houseCols = ['#f1e8d2', '#f6dcc0', '#e4ecf2', '#f2e3b8'], roofCols = ['#c2553d', '#27406b', '#a0452f', '#4a6a5a'];
  for (let i = 0; i < 14; i++) {
    const hz = (i % 2 ? 1 : -1) * (14 + R() * 70), hx = -52 - R() * 160;
    const h = makeHouse({ wall: houseCols[i % 4], roof: roofCols[i % 4], w: 6 + R() * 3, d: 5 + R() * 2, h: 3 + R() });
    at(h, hx, ground, hz, (R() - 0.5) * 0.5);
    g.add(h);
  }
  for (let i = 0; i < 18; i++) { const tr = tree(8 + R() * 5, i + 3); at(tr, -48 - R() * 220, ground, (R() < 0.5 ? -1 : 1) * (10 + R() * 140), R() * 6); g.add(tr); }
  g.add(at(forestHill({ w: 520, h: 60, d: 140, trees: 16000, seed: 4, size: 2.4, base: '#4a6a44' }), -330, 4, 0, Math.PI / 2));
  g.add(at(forestHill({ w: 380, h: 40, d: 120, trees: 12000, seed: 5, size: 2.2, base: '#587448' }), -150, 4, -300, 0));
  // ---------------- the island: houses, a church-like lighthouse, trees, a hill ----------------
  const it = tufts([646, -190, 900, 190], 8000, 8);
  it.position.y = ground; it.userData.floats = true;
  g.add(it);
  for (let i = 0; i < 16; i++) {
    const hx = ROAD_L + 55 + R() * 150, hz = (i % 2 ? 1 : -1) * (14 + R() * 100);
    const h = makeHouse({ wall: houseCols[(i + 1) % 4], roof: roofCols[(i + 2) % 4], w: 6 + R() * 3, d: 5 + R() * 2, h: 3 + R() });
    at(h, hx, ground, hz, (R() - 0.5) * 0.5);
    g.add(h);
  }
  const lh = makeLighthouse(32);
  at(lh, ROAD_L + 180, ground, -42, 0);
  g.add(lh);
  for (let i = 0; i < 14; i++) { const tr = tree(8 + R() * 5, i + 40); at(tr, ROAD_L + 60 + R() * 220, ground, (R() < 0.5 ? -1 : 1) * (10 + R() * 140), R() * 6); g.add(tr); }
  g.add(at(forestHill({ w: 420, h: 34, d: 110, trees: 14000, seed: 6, size: 2.4, base: '#4a6a44' }), ROAD_L + 320, 4, 0, -Math.PI / 2));

  // ---------------- flights ----------------
  const shots = [
    { name: 'shore: the island across the flats; the 4 KM tape; the road is laid link by link', from: CUT.shore, to: CUT.tide, in: 'cut', mood: day(-70, 38), shadow: 60, hazeD: 0.0009,
      T: [CUT.shore, W.island - 0.1, W.build - 0.5, 6.7, 8.1, CUT.tide],
      pos: [[-44, 26, 40], [-30, 18, 32], [-14, 9, 18], [70, 14, 30], [260, 24, 40], [470, 36, 52]],
      look: [[600, 6, 0], [300, 2, 0], [70, 1, 0], [140, 1, 0], [400, 1, 0], [640, 6, 0]],
      fov: [26, 30, 36, 34, 34, 36], focus: [300, 230, 90, 80, 140, 190], K: 30, band: 0.008, pace: 'push', drift: 0.2 },
    { name: 'tide: the sea rises over the road; the pole reads 4 M; the barrier and the dial, 90 MIN', from: CUT.tide, to: CUT.caught, in: 'cut', mood: day(-30, 36), shadow: 60, hazeD: 0.0009,
      T: [CUT.tide, W.four2 + 0.2, 12.9, 14.9, CUT.caught],
      pos: [[-72, 20, 56], [-2, 6.5, 24], [-64, 11, 26], [-56, 10, 20], [-54, 9, 15]],
      look: [[60, 0, 0], [22, 3.4, 9], [-40, 9.4, -2], [-38, 9, -3], [-20, 7, -3]],
      fov: [40, 38, 38, 38, 36], focus: [110, 46, 30, 20, 20], K: 40, band: 0.01, pace: 'push', drift: 0.2 },
    { name: 'caught: cars stall halfway; the water is rising', from: CUT.caught, to: CUT.tower, in: 'cut', mood: day(-60, 34), shadow: 50, hazeD: 0.001,
      T: [CUT.caught, 18.6, 20.4, CUT.tower],
      pos: [[190, 7, 30], [248, 5.2, 14], [262, 3.8, 3.6], [271, 3.4, 0.8]],
      look: [[262, 0.6, 0], [292, 0.9, -1], [296, 0.9, 0], [298, 1.0, 0]],
      fov: [38, 36, 36, 36], focus: [70, 40, 36, 28], K: 40, band: 0.012, pace: 'push', drift: 0.2 },
    { name: 'hero: a car crawls onto the island, the sea washes the road clean, the whole causeway, twice a day', from: CUT.hero, to: CUT.end, in: 'cut', mood: day(100, 42), shadow: 80, hazeD: 0.0008,
      T: [CUT.hero, 40.2, 42.6, 45.0, 47.0, CUT.end],
      pos: [[640, 17, 5], [640, 19, 7], [700, 60, 40], [830, 125, 28], [880, 148, 16], [900, 158, 12]],
      look: [[596, 3.0, -1.8], [596, 2.5, -1.4], [440, 0, 0], [380, -6, 0], [360, -8, 0], [360, -8, 0]],
      fov: [38, 38, 40, 40, 42, 42], focus: [66, 78, 150, 300, 360, 380], K: 20, band: 0.006, pace: 'push', drift: 0.2 },
  ];
  const labels = [
    ['4 KM', { at: [300, 12, 0], from: W.island, to: W.build - 0.2, size: 0.07, rim: '#f2b24a' }],
    ['4 M', { at: [22, 5.8, 9], from: W.four2, to: 12.95, size: 0.07, rim: '#f2b24a' }],
    ['90 MIN', { at: [-40, 11.6, -6], from: W.ninety, to: CUT.caught - 0.05, size: 0.07, rim: '#49d67c', icon: 'tick' }],
    ['STRANDED', { at: [296, 3.6, 0], from: W.halfway, to: CUT.tower - 0.05, size: 0.06, rim: '#ff6b5a', icon: 'x' }],
    ['PASSAGE DU GOIS', { at: (t) => [330, 20, 0], from: W.passage, to: W.france, size: 0.062, rim: '#f2b24a' }],
    ['FRANCE', { at: [330, 20, 0], from: W.france, to: W.twice - 0.1, size: 0.07 }],
    ['TWICE A DAY', { at: [330, 20, 0], from: W.twice, to: CUT.end - 0.05, size: 0.07, rim: '#f2b24a' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
