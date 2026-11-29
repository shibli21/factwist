// 006 place: MANHATTAN, the corner of 42nd Street and an avenue. 42nd Street runs along x at z = 0; the avenue runs
// along z at x = 0, four lanes one way toward -z. West of the avenue (x < -10) 42nd Street is closed for Earth Day.
// Four visits, each its own spot and time:
//   s1  0.00-9.10   the hook: low in the closed street, over the barriers to the avenue, the banner, the sign,
//                   then a crane up over the grid                                              (afternoon, Earth Day)
//   s3  15.07-18.56 the cab rank on 42nd east: the driver laughs at the paper, "gridlock by lunch" (the day before)
//   s4  18.56-25.54 that morning: he crawls up 42nd to the barriers, stops, and the avenue is flowing; he turns in
//   s8  55.72-end   lunch in the closed street: the driver on a bench with a hot dog, people strolling
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, steel, mapped } from '@kit/toy/mat.js';
import { M, at, cyl, signTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs, glint } from '@kit/toy/fx.js';
import { makeCar, route } from '@kit/toy/vehicles.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { buildCity, LANES } from '../city.js';
import { barricade, cone, trafficLight, streetLamp, cornerSign, hydrant, mailbox, newsBox, trashCan, bench, hotdogCart, streetClock, planterTree, stall, balloon, newspaper, hotdog } from '../streetprops.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const between = (t, a, b) => t >= a && t < b;
const SUN = sunAt(MOOD.GOLDEN, 68, 30);
const MORNING = sunAt(MOOD.GOLDEN, 98, 22);
const NOON = sunAt(MOOD.DAY, 55, 48);
const CAB = '#f2c12e';
const COLORS = [CAB, CAB, '#c44140', CAB, '#2f6fb0', CAB, '#e9e4d8', CAB, '#2f8a4c', CAB, '#2a2a33', CAB, '#8a5a8a'];
const CY = 0.15; // sidewalk top

export const CABBIE = { costume: { kind: 'plain', color: '#5f86bd', button: '#f4efe2' }, hat: 'cap', hatOpt: { color: '#2f3540', band: '#1c1a20' }, moustache: true, hairColor: '#3a2a20' };
const PALS = { costume: { kind: 'suit', jacket: '#8a5a34', tie: '#2f6fb0' }, hat: 'fedora', hatOpt: { color: '#4a3a30' }, glasses: true };
const WALKERS = [
  { costume: { kind: 'plain', color: '#e2622c' }, hair: 'side', hairColor: '#2b2420' },
  { costume: { kind: 'suit', jacket: '#3f5488', tie: '#c44140' }, hair: 'side', hairColor: '#7a4a2a' },
  { costume: { kind: 'plain', color: '#2f8a4c', button: '#f6c35a' }, hairColor: '#c9a060', hair: 'side' },
  { costume: { kind: 'plain', color: '#c44140' }, hat: 'cap', hatOpt: { color: '#2f6fb0' } },
  { costume: { kind: 'plain', color: '#f0b83a' }, hairColor: '#1c1a20', hair: 'side' },
  { costume: { kind: 'suit', jacket: '#5c6a48', tie: '#f0b83a' }, hat: 'fedora' },
  { costume: { kind: 'plain', color: '#7a3b6c' }, hairColor: '#5b3a26', hair: 'side', glasses: true },
  { costume: { kind: 'overalls', denim: '#3f6fb0' }, hat: 'cap', hatOpt: { color: '#c44140' } },
];

// ---- avenue traffic: three lanes toward -z, every car a pure function of t; lane x = 6 is left clear ----------
function avenueTraffic(g, { lanes = [[LANES[0], 8.2, 9], [LANES[1], 9.0, 10], [LANES[2], 8.6, 9]], span = 200, x0 = 0, detail = true, seed = 0 } = {}) {
  const cars = [];
  lanes.forEach(([lx, v, gap], li) => {
    const n = Math.floor((2 * span) / gap);
    for (let k = 0; k < n; k++) {
      const c = makeCar({ color: COLORS[(k * 5 + li * 3 + seed) % COLORS.length], kind: (k + li + seed) % 2 === 0 ? 'cab' : 'sedan', detail });
      c.rotation.y = Math.PI / 2;
      g.add(c);
      cars.push({ c, x: x0 + lx, v, z0: k * gap + ((k * 7 + li * 3) % 5) * 0.9 });
    }
  });
  return (t) => {
    for (const o of cars) {
      const z = (((o.z0 - o.v * t) % (2 * span)) + 2 * span) % (2 * span) - span;
      o.c.position.set(o.x, 0, z);
      o.c.userData.roll(o.v * t);
    }
  };
}

export function buildStreet() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const timed = [];
  const { g: city } = buildCity();
  g.add(city);

  // ---- traffic -------------------------------------------------------------------
  timed.push(avenueTraffic(g));
  timed.push(avenueTraffic(g, { x0: -120, lanes: [[-4, 8, 24], [2, 9, 26]], detail: false, seed: 1 }));
  timed.push(avenueTraffic(g, { x0: 120, lanes: [[-4, 8.5, 25], [2, 8, 22]], detail: false, seed: 2 }));
  // parked cars along the north kerb of 42nd east, and two cabs at the rank
  [[16.5, CAB, 'cab'], [34, '#c44140', 'sedan'], [40, CAB, 'cab'], [46.5, '#e9e4d8', 'sedan'], [53, CAB, 'cab'], [60, '#2f6fb0', 'sedan']].forEach(([x, col, kind]) => g.add(at(makeCar({ color: col, kind }), x, 0, 4.3, Math.PI)));
  const rankCab = at(makeCar({ color: CAB, kind: 'cab' }), 22.5, 0, 4.3, Math.PI);
  g.add(rankCab);

  // ---- the closed street: barriers, cones, banners, stalls, a cart ---------------------
  for (const z of [-4.2, 0, 4.2]) g.add(at(barricade(2.6, { sign: z === 0 || z === 4.2 }), -10.2, 0, z, Math.PI / 2));
  for (const z of [-5.6, -2.1, 2.1, 5.6]) g.add(at(cone(), -9.2, 0, z));
  for (const z of [-4.2, 0, 4.2]) g.add(at(barricade(2.6, { sign: true }), -108, 0, z, Math.PI / 2));
  const lamps = [[-14, 8.6, 1], [-30, 8.6, 1], [-46, 8.6, 1], [-62, 8.6, 1], [-22, -8.6, -1], [-38, -8.6, -1], [-54, -8.6, -1], [15, 8.6, 1], [31, 8.6, 1], [24, -8.6, -1], [40, -8.6, -1]];
  for (const [x, z, s] of lamps) g.add(at(streetLamp({ banner: x < 0 ? ['EARTH DAY', '1990'] : null }), x, CY, z, s > 0 ? Math.PI / 2 : -Math.PI / 2));
  g.add(at(cornerSign('W 42 ST'), -11.2, CY, 9.4), at(cornerSign('W 42 ST'), 11.3, CY, -9.4, Math.PI));
  g.add(at(trafficLight({ arm: 7, on: 'green' }), -11.4, CY, 10.4), at(trafficLight({ arm: 5, on: 'red' }), 11.4, CY, 9.6, Math.PI / 2));
  g.add(at(trafficLight({ arm: 7, on: 'green' }), 11.4, CY, -10.4, Math.PI), at(trafficLight({ arm: 5, on: 'red' }), -11.4, CY, -9.6, -Math.PI / 2));
  g.add(at(stall('RECYCLE', '#2f8a4c', 1), -24, 0, -4.0, 0.1), at(stall('PLANT A TREE', '#1f6b6a', 2), -37, 0, 4.4, Math.PI - 0.1), at(stall('CLEAN AIR', '#2f6fb0', 3), -50, 0, -4.0, 0));
  g.add(at(hotdogCart(), -17.5, 0, 4.6, Math.PI + 0.3));
  for (const [x, z, c] of [[-22.8, -3.2, '#e2622c'], [-23.3, -3.0, '#f6c35a'], [-25.2, -3.4, '#2f8a4c'], [-36.2, 3.6, '#c44140'], [-38, 3.7, '#7fc4f0']]) g.add(at(balloon(c, 1.5 + (x % 2) * 0.2), x, 0.85, z));
  // benches and planters down the middle of the closed street
  const lunchBench = at(bench(), -18.4, 0, -4.4, 0);
  g.add(lunchBench, at(bench(), -30, 0, -1.5, 0), at(bench(), -44, 0, -1.5, 0));
  for (const x of [-41, -47, -55]) g.add(at(planterTree(Math.abs(x), 3.6), x, 0, 1.6));
  // the Earth Day banner hung across the closed street (on the flight's axis, so the push passes under it)
  {
    const bw = 3.4, bh = 1.8, bx = -17;
    const bmat = mapped(signTex(['EARTH DAY', '1990'], { w: 768, h: 408, bg: '#2f8a4c', fg: '#f4efe2', border: '#f6c35a', font: 'Poppins, Arial Black, sans-serif' }), 0.7);
    const pole = paint('#3c4a3f', { roughness: 0.45 });
    for (const z of [-8.6, 8.6]) g.add(M(cyl(0.12, 7.4, 10), pole, { at: [bx, CY + 3.7, z] }));
    g.add(M(cyl(0.02, 17.2, 6), steel(0.3), { at: [bx, 6.6, 0], rot: [Math.PI / 2, 0, 0] }));
    for (const z of [-bw / 2 + 0.2, bw / 2 - 0.2]) g.add(M(cyl(0.015, 0.4, 5), steel(0.3), { at: [bx, 6.4, z] }));
    g.add(M(new THREE.PlaneGeometry(bw, bh), bmat, { at: [bx - 0.01, 5.2, 0], rot: [0, -Math.PI / 2, 0], cast: false }));
    g.add(M(new THREE.PlaneGeometry(bw, bh), bmat, { at: [bx + 0.01, 5.2, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  }
  // sidewalk dressing
  g.add(at(hydrant(), -13.2, CY, 8.0), at(hydrant('#e2b23a'), 13.5, CY, -8.0), at(mailbox(), 12.6, CY, 8.4, Math.PI), at(newsBox('#d23b32', 'NEWS'), 18.4, CY, 8.6, Math.PI), at(newsBox('#2f6fb0', 'DAILY'), 19.1, CY, 8.6, Math.PI));
  g.add(at(trashCan(), -12.6, CY, -8.2), at(trashCan(), 14.2, CY, 8.9), at(trashCan(), -26, CY, 8.9), at(newsBox('#f0b83a', 'POST'), -15.3, CY, 9.0));
  const clock = at(streetClock(11, 0), 22.6, CY, 9.2, 0.3);
  g.add(clock);
  for (const [x, z] of [[-60, 8.9], [27, 8.9], [36, -8.9], [-48, -8.9]]) g.add(at(planterTree(Math.abs(x) + 3, 4.6), x, CY, z));
  // a steam vent in the closed street (orange and white stack)
  const stack = new THREE.Group();
  stack.add(M(new THREE.CylinderGeometry(0.32, 0.36, 1.4, 16, 1, true), paint('#ef6a2a', { side: THREE.DoubleSide })), M(new THREE.CylinderGeometry(0.33, 0.33, 0.3, 16, 1, true), paint('#f4efe2', { side: THREE.DoubleSide })));
  stack.children[0].position.y = 0.7; stack.children[1].position.y = 0.9;
  at(stack, -42, 0, -4.8);
  g.add(stack);
  const steam = smoke({ at: [-42, 1.4, -4.8], rate: 8, life: 3.2, rise: 1.2, drift: [0.4, 0.1], size: [0.4, 2.4], color: ['#f4f1f4', '#d8d3dc'], opacity: 0.4, seed: 6 });
  g.add(steam.g);
  timed.push((t) => steam.update(t));

  // ================= people in the closed street (s1 and s8) =================
  const walks = [
    // [look, from, to, start time, speed]
    [0, [-12.8, 0, 2.4], [-60, 0, 2.6], 0.5, 0.95],
    [1, [-11.5, 0, -4.0], [-60, 0, -4.3], -2, 1.1],
    [2, [-13.5, 0, 3.3], [-60, 0, 3.0], -0.5, 0.95],
    [3, [-13.2, 0, 4.1], [-60, 0, 3.8], -0.6, 0.95],
    [4, [-12.6, 0, -0.9], [-60, 0, -1.4], -3, 0.9],
    [6, [-19, 0, -6.4], [-21, 0, 6.2], 0.2, 1.0],
  ];
  const s1People = walks.map(([li, from, to, t0, v], i) => {
    const p = add('w' + i, WALKERS[li], { at: from, yaw: Math.atan2(to[0] - from[0], to[2] - from[2]), face: i % 2 ? 'happy' : 'calm' });
    p.at(t0).walkTo(to, { speed: v });
    return 'w' + i;
  });
  // the stall keepers, the cart man and a kid with a balloon
  const keeper = add('keeper', WALKERS[7], { at: [-24.2, 0, -5.2], yaw: 0.1, face: 'happy' });
  keeper.at(0.6).wave({ hand: 'R', dur: 1.6 });
  const keeper2 = add('keeper2', WALKERS[5], { at: [-36.8, 0, 5.6], yaw: Math.PI - 0.1, face: 'calm' });
  keeper2.at(1.2).nod(2);
  const vendor = add('vendor', { costume: { kind: 'plain', color: '#f4efe2' }, hat: 'cap', hatOpt: { color: '#c44140' }, moustache: true }, { at: [-17.2, 0, 5.7], yaw: Math.PI + 0.4, face: 'happy' });
  vendor.at(2.0).nod(2);
  const kid = add('kid', { D: 0.46, costume: { kind: 'plain', color: '#f6c35a' }, hairColor: '#5b3a26', hair: 'side' }, { at: [-26.5, 0, -4.8], yaw: 1.6, face: 'happy' });
  const kb = balloon('#c44140', 1.0);
  g.add(kb);
  cast.attach(kb, -10, kid.actor.sockets.handR, { pos: [0, 0, 0] });
  kid.at(-10).carry({ hand: 'R', carry: [0.25, 0.4, 0.3] });
  kid.at(-1).walkTo([-14.5, 0, -4.6], { speed: 0.9 });
  // lunch (s8): new walkers, and the driver on the bench with a hot dog
  const lunch = [
    [3, [-34, 0, -0.2], [-12.5, 0, 0.2], 50.1, 1.0],
    [2, [-40, 0, 2.6], [-12, 0, 2.6], 46.1, 1.05],
    [6, [-40, 0, 3.4], [-15, 0, 3.6], 49.6, 0.95],
    [0, [-13, 0, 1.8], [-40, 0, 1.4], 53.61, 1.1],
  ];
  const s8People = lunch.map(([li, from, to, t0, v], i) => {
    const p = add('l' + i, WALKERS[li], { at: from, yaw: Math.atan2(to[0] - from[0], to[2] - from[2]), face: 'happy' });
    p.at(t0).walkTo(to, { speed: v });
    return 'l' + i;
  });
  const eater = add('eater', CABBIE, { at: [-18.4, 0, -4.15], yaw: 0, face: 'calm' });
  eater.at(-10).sit({ seat: 0.5 });
  const dog = hotdog();
  g.add(dog);
  cast.attach(dog, -10, eater.actor.sockets.handR, { pos: [0, 0.02, 0.03], rot: [0, 0.3, 0] });
  eater.at(CUT.s8 - 0.3).carry({ hand: 'R', carry: [0.15, 0.15, 0.55] });
  eater.at(CUT.s8).lookAt([-13, 1.7, 1.0], { dur: 1.2 });
  eater.at(W.road2 - 0.35).shrug(1.1).face('happy');
  eater.at(57.52).lookAt([-14, 1.6, 2], { dur: 1.2 });

  // ================= the cab rank (s3) =================
  const driver = add('driver', CABBIE, { at: [24.2, CY, 6.8], yaw: 2.7, face: 'smug' });
  const pal = add('pal', PALS, { at: [23.2, CY, 6.3], yaw: 2.3, face: 'calm' });
  const paper = newspaper('42ND ST CLOSED!');
  g.add(paper);
  cast.attach(paper, -10, pal.actor.sockets.handR, { pos: [0.02, 0.1, 0.06], rot: [-0.2, 1.0, 0] });
  pal.at(-10).carry({ hand: 'R', carry: [0.45, -0.05, 0.62] });
  pal.at(CUT.s3).lookAt(driver);
  pal.at(W.gridlock + 0.2).shakeHead(2);
  driver.at(CUT.s3).lookAt(() => paper.getWorldPosition(new THREE.Vector3()).sub(g.position).toArray(), { dur: 0.6 });
  driver.at(W.laughed - 0.1).laugh(1.25);
  driver.at(W.idea - 0.25).point(() => [23.3, 1.3, 7.7], { hand: 'L', hold: 0.6 });
  driver.at(W.gridlock - 0.1).lookAt([27, 1.6, 0.8], { dur: 1.4 }).face('smug');
  driver.at(W.gridlock - 0.05).says(1.45);
  driver.at(W.lunch - 0.3).point([22.6, 3.8, 9.2], { hand: 'R', hold: 1.0 });

  // ================= that morning (s4): his cab crawls up 42nd, stops at the corner, turns into the flow ==========
  const cab = makeCar({ color: CAB, kind: 'cab', lit: true });
  g.add(cab);
  const ride = makeCast(cab); // the driver sits in the cab's own space and goes where it goes
  const me = ride.add('me', makeStickman(CABBIE), { at: [cab.userData.seat[0] + 0.1, 0, cab.userData.seat[2]], yaw: Math.PI / 2, face: 'smug' });
  me.at(-10).sit({ seat: cab.userData.seat[1], feetY: 0.32, feet: 0.6 });
  me.at(-10).reach([0.2, 1.0, -0.55], { hand: 'L', hold: 100 });
  me.at(-10).reach([0.2, 1.0, -0.25], { hand: 'R', hold: 100 });
  me.at(CUT.s4).lookAt([6, 1.1, -0.5], { dur: 0.7 });
  me.at(W.crawled - 0.1).lookAt([0.3, 1.25, -3], { dur: 1.2 });
  me.at(W.barriers).lookAt([8, 1.2, -1.0], { dur: 0.9 });
  me.at(W.ready - 0.1).lookAt([4, 1.3, -2.5], { dur: 0.7 }).face('smug');
  me.at(W.wasnt - 0.12).face('shock');
  me.at(W.wasnt - 0.2).lookAt([3, 1.25, -1.6], { dur: 1.0 });
  me.at(23.25).face('worried');
  me.at(23.25).lookAt([6, 1.1, 0], { dur: 2 });
  // the cab starts 1.8 m nearer the lens (16.4, was 18.2) so it is already in the frame at the s4 cut (18.6 s); the stop stays at 13.6
  const path = route([[16.4, -3.4], [13.6, -3.4], [9.6, -3.4], [7.4, -4.4], [6.2, -6.6], [6.0, -9.5], [6.0, -200]]);
  const STOP = 16.4 - 13.6, T0 = CUT.s4, T1 = 21.39, GO = 22.3;
  const dist = (t) => {
    if (t < T0) return 0;
    if (t < T1) return STOP * (1 - Math.pow(1 - (t - T0) / (T1 - T0), 1.6));
    if (t < GO) return STOP;
    const s = t - GO;
    return STOP + 0.5 * 2.6 * Math.min(s, 3.3) ** 2 + (s > 3.3 ? 8.6 * (s - 3.3) : 0);
  };
  const cabAt = (t) => { const p = path.at(dist(t)); return [p.x, 0, p.z, p.yaw]; };
  timed.push((t) => {
    const on = between(t, CUT.s4 - 0.5, CUT.s5 + 0.5);
    cab.visible = on;
    if (!on) return;
    const [x, , z, yaw] = cabAt(t);
    cab.position.set(x, 0, z);
    cab.rotation.y = yaw;
    cab.userData.roll(dist(t));
    cab.userData.brake(between(t, T1 - 0.6, GO + 0.1) ? 1 : 0);
    ride.update(t);
  });

  // ---- effects: footstep dust, glints on the cab chrome ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 2, size: 0.2, color: '#b9b0b4', life: 0.5, spread: 0.15, opacity: 0.22, seed: Math.round(e.t * 100) });
  const stars = glint([
    { at: (t) => { const [x, , z] = cabAt(t); return [x, 0.75, z - 1.0]; }, size: 0.5, t0: 19.44 },
    { at: [22.5 - 1.8, 0.42, 4.3 + 0.9], size: 0.5, t0: 16.13 },
    { at: [-10.2, 1.12, 1.3], size: 0.6, t0: 1.6 },
  ]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });

  // ---- flights ----------------------------------------------------------------------
  // depth of field follows the look point: focus = distance from the camera to what it looks at
  const fd = (P, L, add = 0) => P.map((p, i) => Math.hypot(p[0] - L[i][0], p[1] - L[i][1], p[2] - L[i][2]) + add);
  const P1 = [[-38, 1.5, 0.8], [-34, 2.2, 0.5], [-30, 3.4, 0.3], [-16, 3.0, 0.5], [-14.5, 15.0, 1.0], [-14, 19.0, 1.2]];
  const L1 = [[-12, 1.5, 0], [-9, 2.3, 0], [-10.2, 2.7, 0], [-10.2, 2.5, 0], [14, 0.5, -1.5], [20, 0, -1.5]];
  const P4 = [[13.4, 1.7, 3.2], [13.4, 1.7, 3.0], [13.4, 1.65, 2.5], [13.0, 4.6, 0.6]];
  const L4 = [[14.6, 1.3, -3.4], [14.2, 1.3, -3.4], [13.6, 1.3, -3.2], [10.0, 1.8, -8.0]];
  const shots = [
    // ONE flight down the closed street, a push along its axis: people walk toward us, the Earth Day banner hangs across
    // the street ahead, the camera passes under it to the ROAD CLOSED barrier, then climbs over the grid
    { name: 'street: 42nd Street closed, the traffic got better; Earth Day 1990, across Manhattan', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 30,
      T: [CUT.s1, W.better, W.y1990 + 0.1, W.st42, W.manhattan, CUT.s2],
      pos: P1, look: L1,
      fov: [28, 28, 30, 32, 44, 46], focus: fd(P1, L1), K: [70, 70, 60, 60, 30, 20], pace: 'push', band: 0.03, hazeD: 0.0045 },
    // ONE flight: the cab rank. Slow push in on the two men; the clock behind them
    { name: 'street: the cab driver laughs; gridlock by lunch', from: CUT.s3, to: CUT.s4, in: 'whip', dir: 1, mood: SUN, shadow: 16,
      T: [CUT.s3, W.gridlock, CUT.s4],
      pos: [[27.2, 1.7, 2.0], [26.7, 1.65, 2.6], [26.2, 1.75, 3.1]], look: [[23.7, 1.25, 6.6], [23.7, 1.3, 6.6], [23.7, 1.4, 6.6]],
      fov: [38, 38, 40], focusOn: [23.7, 1.3, 6.6], K: 70, pace: 'push', band: 0.04, hazeD: 0.006 },
    // ONE flight: that morning. The camera stands on the pavement side and does not chase: the cab crawls in from the
    // right and stops in the middle of the picture (his face in profile through the window), pulls away across the frame
    // and turns into the avenue; the camera climbs a little and settles on the avenue flowing
    { name: 'street: that morning he crawls to the barriers; the traffic flows', from: CUT.s4, to: CUT.s5, in: 'cut', mood: MORNING, shadow: 22,
      T: [CUT.s4, W.ready, W.wasnt + 0.2, CUT.s5],
      pos: P4, look: L4,
      fov: [34, 34, 32, 38], focus: fd(P4, L4), K: [90, 90, 90, 30], pace: 'push', band: 0.04, hazeD: 0.005 },
    // ONE flight: lunch in the closed street, pull back and up from the driver on his bench
    { name: 'street: sometimes the road is the traffic jam', from: CUT.s8, to: CUT.end, in: 'flash', mood: NOON, shadow: 24,
      T: [CUT.s8, 57.12, CUT.end],
      pos: [[-15.6, 1.35, -1.2], [-14.2, 2.4, 1.2], [-12.5, 4.6, 3.6]], look: [[-18.4, 1.0, -4.0], [-18.7, 1.0, -3.9], [-19.0, 0.9, -3.6]],
      fov: [30, 34, 40], focus: [4.2, 7.0, 18], K: [90, 70, 50], pace: 'push', band: 0.04, hazeD: 0.005 },
  ];
  const labels = [
    ['BETTER', { at: [0, 3.7, 0], from: W.better, to: 4.41, icon: 'tick', size: 0.055 }],
    ['42ND ST CLOSED', { at: [-10.2, 2.6, 0], from: W.shut, to: 6.95, icon: 'x', rim: '#ff6b5a', size: 0.05 }],
    ['GRIDLOCK BY LUNCH?', { at: [24.1, 2.55, 6.5], from: W.lunch, to: CUT.s4 - 0.05, icon: 'x', rim: '#ff6b5a', size: 0.045 }],
    ['FLOWING', { at: [3, 3.2, -12], from: W.flowed, to: CUT.s5 - 0.05, icon: 'tick', size: 0.055 }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const s1 = t < CUT.s2, s3 = between(t, CUT.s3, CUT.s4), s8 = t >= CUT.s8;
      const show = { driver: s3, pal: s3, eater: s8, keeper: s1 || s8, keeper2: s1 || s8, vendor: s1 || s8, kid: s1 };
      for (const n of s1People) show[n] = s1;
      for (const n of s8People) show[n] = s8;
      for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
      paper.visible = s3;
      kb.visible = s1;
      dog.visible = s8;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
