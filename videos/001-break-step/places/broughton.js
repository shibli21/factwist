// 001 place: BROUGHTON, 12 April 1831. The chain bridge over the River Irwell, its banks, the road from the west.
//   shot 2  4.22-15.44   the road: the column marches up, the bridge hangs ahead, rows of four onto the deck
//   shot 3  15.44-37.12  halfway across (a time jump): the bounce, the nervous soldier, the laughing, the whistling,
//                        the bounce grows, he grabs a hanger, the far anchor bolt cracks and snaps, the far end drops
//   shot 5  49.31-51.83  afterwards: the men stand up in the shallow water; the lieutenant writes on the bank
// Bridge space = this place's space: deck along x (-22 to 22), deck top at y = 0, river along z, camera side +z.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, drum, crate, pebbles, tufts, forestHill, tree, grassTex, lampPole, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs, sparks, glint } from '@kit/toy/fx.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { makeBridge } from '../bridge.js';
import { castSquad, marchClock } from '../squad.js';
import { RIFLE, RIFLE_OFFICER, dirtTex, makeWater, cottage, mill, fingerpost, milestone, stoneWall, rowboat, duck, reeds, haystack, cart, musicNotes } from '../dressing.js';
import timing from '../timing.json';

const { W, CUT } = timing;

export const SUN = sunAt(MOOD.GOLDEN, 38, 22);
const SUN_LOW = sunAt(MOOD.GOLDEN, 55, 14);
const WL = -4.6, BED = -5.3; // the water is about two feet deep where the deck fell
const SPAN = 44, HH = SPAN / 2;
// the march: one walk cue for every man, so all share one cadence
export const MARCH = { t0: 3.0, dist: 29.3, speed: 0.857, lead: -31.3 };
export const CLOCK = marchClock(MARCH.t0, MARCH.dist, MARCH.speed); // first footfall and seconds between footfalls
const JUMP = 22.2; // shot 3 is later: the squad is 22.2 m further on (halfway across)
const AFTER = 40; // hidden time (the reveal is on screen): everyone is moved to where shot 5 finds them
const TSN = W.snapped, TD0 = 37.13, TD1 = 37.96, DROP = 5.2;
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const lin = (keys, t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) if (t <= keys[i + 1][0]) { const [a, va] = keys[i], [b, vb] = keys[i + 1]; return va + (vb - va) * smooth((t - a) / (b - a)); }
  return keys[keys.length - 1][1];
};
// how far the deck bounces: nothing until halfway, a little in time with the boots, more and more after "grew"
const AMP = [[17.19, 0], [18.47, 0.08], [20.93, 0.12], [29.26, 0.15], [30.86, 0.3], [31.93, 0.45], [36.20, 0.52]];
const dropK = (t) => {
  if (t < TD0) return 0;
  if (t < TD1) return ((t - TD0) / (TD1 - TD0)) ** 2;
  return 1 + 0.035 * Math.sin((t - TD1) * 15) * Math.exp(-(t - TD1) * 5);
};
// the deck's movement at (x, z) at time t: the bounce (down on every footfall), then the drop of the far corner
export function deckD(x, z, t, zc = 2.22) {
  const u = (x + HH) / SPAN;
  const fade = t < TSN ? 1 : Math.max(0, 1 - (t - TSN) / 0.8);
  const b = u > 0 && u < 1 ? -lin(AMP, t) * Math.sin(Math.PI * u) * Math.cos((2 * Math.PI * (t - CLOCK.t0)) / CLOCK.P) * fade : 0;
  const k = dropK(t);
  if (k <= 0) return b;
  const sx = smooth((Math.min(x, HH) + 2) / 20), kz = 0.25 + 0.75 * Math.max(0, Math.min(1, (z + zc) / (2 * zc)));
  return b * Math.max(0, 1 - k) - DROP * k * sx * kz;
}
const colTilt = (t) => (t < TSN + 0.12 ? 0 : t < 37.69 ? 0.64 * ((t - TSN - 0.12) / (37.69 - TSN - 0.12)) ** 2 : 0.64 + 0.02 * Math.sin((t - 37.69) * 14.95) * Math.exp(-(t - 37.69) * 6));

function bankSlope(x0, x1, y1, seed) {
  // a strip of grassy bank from (x0, 0) down to (x1, y1), running along z
  const geo = new THREE.BufferGeometry(), Z = 220;
  geo.setAttribute('position', new THREE.Float32BufferAttribute([x0, 0, -Z, x0, 0, Z, x1, y1, Z, x1, y1, -Z], 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 80, 1.5, 80, 1.5, 0], 2));
  geo.setIndex(x1 > x0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]);
  geo.computeVertexNormals();
  return M(geo, mapped(grassTex(seed, '#6f7f48', [1, 1]), 1, { side: THREE.DoubleSide }), { cast: false });
}

export function buildBroughton() {
  const g = new THREE.Group(), r = rng(12), timed = [];
  const cast = makeCast(g);

  // ================= ground, river, banks =================
  const grass = mapped(grassTex(3, '#6f8448', [90, 90]), 1);
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(300, 440), grass, { rot: [-Math.PI / 2, 0, 0], at: [s * (HH + 3.1 + 150), -0.01, 0], cast: false }));
  g.add(bankSlope(-HH - 3.1, -HH + 1.2, BED, 4), bankSlope(HH + 3.1, HH - 1.2, BED, 5));
  g.add(M(new THREE.PlaneGeometry(2 * HH, 440), matte('#5a5244', 1), { rot: [-Math.PI / 2, 0, 0], at: [0, BED, 0], cast: false }));
  g.add(pebbles([-HH + 0.5, -14, HH - 0.5, 14], 2600, 3, ['#6b6672', '#8a7f70', '#5a5562', '#9a9080']).translateY(BED));
  const water = makeWater(2 * HH + 3, 440, { seed: 2 });
  water.mesh.position.set(0, WL, 0);
  g.add(water.mesh);
  for (const s of [-1, 1]) g.add(reeds([s * (HH - 1.6), WL - 0.3, -40], [s * (HH - 1.6), WL - 0.3, 40], 140, 6 + s));
  // the roads, west and east, and their verges
  const road = mapped(dirtTex(5, [40, 1]), 0.95);
  g.add(M(new THREE.PlaneGeometry(200, 4.8), road, { rot: [-Math.PI / 2, 0, 0], at: [-HH - 3.0 - 100, 0.004, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(200, 4.8), road, { rot: [-Math.PI / 2, 0, 0], at: [HH + 3.0 + 100, 0.004, 0], cast: false }));
  const offRoad = (x, z) => Math.abs(z) > 2.7;
  g.add(tufts([-80, -26, -HH - 3.2, 26], 9000, 7, offRoad), tufts([HH + 3.2, -26, 70, 26], 7000, 8, offRoad));
  g.add(pebbles([-60, 2.2, -HH - 3, 2.9], 900, 4), pebbles([-60, -2.9, -HH - 3, -2.2], 900, 5), pebbles([HH + 3, 2.2, 50, 2.9], 700, 6));

  // ================= the hero: the bridge =================
  const bridge = makeBridge({ span: SPAN, sign: 'BROUGHTON SUSPENSION BRIDGE', seed: 3 });
  g.add(bridge.g);
  const { zc, xc, C } = bridge;
  const anchor = bridge.anchors['1,1'], boltA = anchor.boltA, boltB = anchor.boltB, B0 = boltA.position.clone();
  const LUG = bridge.LUG['1,1'];

  // ================= dressing: three layers =================
  // near the road: walls, fingerpost, milestone, the bridge lodge, barrels and crates
  g.add(stoneWall([-75, 3.3], [-33, 3.3], 0.85, 2), stoneWall([-75, -3.3], [-30, -3.3], 0.85, 3), stoneWall([37, 3.3], [60, 3.3], 0.8, 4));
  g.add(at(fingerpost([['SALFORD BARRACKS', 0], ['MANCHESTER 2', Math.PI]]), -24.6, 0, -3.3));
  g.add(at(milestone(['MANCHESTER', '2 MILES']), -38, 0, 2.95));
  g.add(at(cottage({ w: 4, d: 3.4, h: 3.0, stone: true, seed: 7 }), -30.5, 0, -7.5, 0.0));
  g.add(at(drum('#2f6f8a'), -27.6, 0, -4.3), at(drum('#c44140'), -27.0, 0, -4.7), at(crate(0.7, 3), -28.6, 0, -4.4, 0.4), at(crate(0.55, 4), -28.5, 0.7, -4.4, 0.1));
  g.add(at(lampPole(4.2, false), -27.2, 0, 3.7, Math.PI));
  // middle: cottages along the west road, a cart, trees; on the east bank a haystack, cottages, trees
  [[-40, -9.5, 1], [-49, -10, 2], [-58, -9, 3], [-44, 11, 4]].forEach(([x, z, s], i) => g.add(at(cottage({ seed: s * 5, wall: ['#e6dcc6', '#e9d6c0', '#d9d4c6', '#efe3c9'][i], door: ['#2f5d50', '#7a3b34', '#24345e', '#5a4a2e'][i], roofC: ['#6a5a62', '#5a5f6e', '#6e5a50', '#5a5f6e'][i] }), x, 0, z, z > 0 ? Math.PI : 0)));
  g.add(at(cart('#2f6f8a'), -36, 0, -5.6, 0.2));
  g.add(at(cottage({ seed: 31, stone: true }), 36, 0, -11, 0), at(cottage({ seed: 32, wall: '#e9d6c0', door: '#7a3b34' }), 46, 0, -12, 0), at(haystack(), 33, 0, 8, 0), at(cart('#c44140'), 31, 0, -5.2, -0.5));
  for (const [x, z, h, s] of [[-34, -15, 8, 1], [-62, -16, 9, 2], [-52, 15, 7, 3], [-31, 13, 8, 4], [30, -18, 9, 5], [47, 26, 8, 6], [52, -6, 9, 7], [44, -24, 7, 8], [-70, 9, 9, 9], [60, 16, 8, 10]]) g.add(at(tree(h, s), x, 0, z));
  // the river: a moored boat, ducks
  g.add(at(rowboat('#2f6f8a'), -15.5, WL + 0.15, 10.5, 0.4), at(rowboat('#c44140'), 17.5, WL + 0.15, -12, 2.6));
  const ducks = [[-8, 7, 1], [-7.2, 7.8, 2], [-6.1, 6.6, 3], [6, -6, 4], [7, -5.2, 5]].map(([x, z, s]) => { const d = duck(s); at(d, x, WL + 0.06, z, s); g.add(d); return { d, x, z, s }; });
  timed.push((t) => ducks.forEach(({ d, x, z, s }) => { d.position.set(x + 0.4 * Math.sin(t * 0.3 + s), WL + 0.06 + 0.02 * Math.sin(t * 2 + s), z + 0.6 * Math.sin(t * 0.21 + s * 2)); }));
  // far: forested hills, and Manchester's mills and chimneys to the west
  for (const [x, z, s, w] of [[-20, -120, 3, 260], [120, -90, 4, 160], [-160, 60, 5, 160]]) g.add(at(forestHill({ w, h: 40, d: 90, trees: 16000, seed: s, size: 0.3 }), x, -3, z));
  const mills = [[-95, -70, 1], [-120, -48, 2], [-80, -96, 3]].map(([x, z, s]) => { const m = mill({ seed: s }); at(m, x, 0, z, 0.5); g.add(m); return m; });
  const millSmoke = mills.map((m, i) => { m.updateMatrix(); const p = new THREE.Vector3(...m.userData.top).applyMatrix4(m.matrix); const s = smoke({ at: p.toArray(), rate: 4, life: 7, rise: 1.6, drift: [1.4, 0.4], size: [2, 9], color: ['#7a7480', '#b3adb8'], opacity: 0.45, seed: 10 + i }); g.add(s.g); return s; });
  const chimney = smoke({ at: [-30.5 + 1.2, 4.9, -7.5], rate: 5, life: 4, rise: 0.8, drift: [0.5, 0.2], size: [0.3, 1.8], color: ['#d8d2d6', '#b9b3bf'], opacity: 0.35, seed: 4 });
  g.add(chimney.g);

  // ================= people =================
  const sq = castSquad(cast, g, { name: 'r', rows: 8, cols: 4, front: [MARCH.lead, 0, 0], look: RIFLE, seed: 2 });
  sq.march(MARCH.t0, MARCH.dist, { speed: MARCH.speed });
  const offRider = new THREE.Group();
  g.add(offRider);
  const officerA = makeStickman(RIFLE_OFFICER);
  offRider.add(officerA.g);
  const officer = cast.add('officer', officerA, { at: [MARCH.lead + 0.8, 0, -1.85], yaw: Math.PI / 2, face: 'stern' });
  officer.at(MARCH.t0).walkTo([MARCH.lead + 0.8 + MARCH.dist, 0, -1.85], { speed: MARCH.speed, yaw: Math.PI / 2 });
  const lead = sq.at(0, 1);
  const jump = (t) => (t >= CUT.s3 && t < AFTER ? JUMP : 0);
  const LX = (t) => lead.rootAt(t).x + jump(t); // the front row, in place space

  const nerv = sq.at(3, 3), n1 = sq.at(3, 2), n2 = sq.at(2, 3), n3 = sq.at(4, 3);
  const nervS = sq.of(nerv);
  // where a soldier's own space is: rider = (dx, dy), so a place point p is p - rider to it
  const deckUnder = (role) => { const s = sq.of(role); return (t) => { const p = role.rootAt(t), x = p.x + jump(t); return t < AFTER ? deckD(x, p.z, t) : 0; }; };
  const nervDy = deckUnder(nerv);
  const ahead = (role, dx, y, dz) => (t) => { const p = role.rootAt(t); return [p.x + dx, y, p.z + dz]; };
  // ---- shot 2: on the road. The officer glances back at his men on "seventy"
  officer.at(5.77).lookAt(ahead(officer, -3, 1.2, 0.6), { dur: 1.4 });
  // ---- shot 3: halfway across
  nerv.at(16.98).face('worried').lookAt(ahead(nerv, 1.0, 0.0, 0.5), { dur: 1.8 });
  nerv.at(19.54).lookAt(ahead(nerv, 0.5, 2.0, 1.0), { dur: 1.3 });
  nerv.at(W.nervous - 0.1).lookAt(n1, { dur: 1.4 }).point(ahead(nerv, 1.2, 0.0, 0.2), { hand: 'L', hold: 1.0 });
  nerv.at(23.39).lookAt(ahead(nerv, 1.4, 0.1, 0.4), { dur: 1.5 });
  nerv.at(25.20).lookAt(n1, { dur: 1.4 });
  nerv.at(27.23).lookAt(ahead(nerv, 0.6, 2.4, 1.2), { dur: 2.0 });
  nerv.at(30.81).gasp(0.8);
  for (const [who, tt, d] of [[n1, 23.41, 1.25], [n2, 23.47, 1.1], [n3, 23.55, 1.3], [sq.at(3, 1), 23.60, 1.1], [sq.at(2, 2), 23.49, 1.0]]) who.at(tt).laugh(d);
  n1.at(23.28).lookAt(nerv, { dur: 2.4 });
  for (const [rr, cc, tt] of [[0, 3, 23.45], [1, 3, 23.5], [0, 2, 23.55], [1, 2, 23.6]]) sq.at(rr, cc).at(tt).laugh(1.3).face('happy', 1.4);
  sq.at(0, 3).at(W.built).shrug(1.0);
  n1.at(W.itsABridge).says(1.0).face('smug', 1.4).point(ahead(n1, 1.0, 2.6, 1.6), { hand: 'R', hold: 1.0 });
  n2.at(23.39).lookAt(nerv, { dur: 3.3 });
  n2.at(W.built - 0.1).says(0.9).shrug(1.0);
  n3.at(23.49).lookAt(nerv, { dur: 1.6 });
  const whistlers = [sq.at(2, 2), sq.at(1, 3), sq.at(5, 3), sq.at(1, 1)];
  whistlers.forEach((w, i) => w.at(27.23 + i * 0.12).face('whistle', 2.4 - i * 0.12));
  sq.at(1, 3).at(27.33).lookAt(ahead(sq.at(1, 3), 2, 1.6, 2.5), { dur: 1.7 });
  // he breaks step: out to the rail on "grabbed", hand on the hanger, and he holds on through the fall
  const p0 = nerv.rootAt(32.69);
  nerv.at(32.69).walkTo([p0.x + 0.55, 0, 1.72], { speed: 0.9, yaw: 0.55 });
  const grabX = (() => { const p = nerv.rootAt(33.95); const xw = p.x + JUMP; return bridge.stations.reduce((a, b) => (Math.abs(b - xw) < Math.abs(a - xw) ? b : a)); })();
  const hangerGrip = (t) => [grabX - jump(t), deckD(grabX, zc, t) + 1.22 - nervDy(t), zc + 0.03];
  nerv.at(W.grabbed - 0.15).reach(hangerGrip, { hand: 'L' }).face('shock', 0.4);
  nerv.at(W.grabbed + 0.4).face('worried');
  nerv.at(W.grabbed).lookAt(ahead(nerv, 0.5, 1.6, 3), { dur: 1.2 });
  // the crack and the snap: heads turn, the far men go down with the deck
  const fallers = [];
  for (const s of sq.list) {
    if (s.role === nerv) continue;
    const p = s.role.rootAt(TD1), x = p.x + JUMP, d = deckD(x, p.z, TD1 + 0.3);
    if (d < -1.6) { fallers.push(s); s.role.at(TD0 + 0.28 + 0.03 * ((s.row * 3 + s.col) % 5)).fall({ face: 'shock' }); }
    else s.role.at(W.crack + 0.05 + 0.02 * s.col).lookAt([40, 0.5, 2], { dur: 2.6 }).after(1.4).gasp(1.1);
  }
  officer.at(W.crack + 0.05).lookAt([40, 0.5, 2], { dur: 2.0 });
  officer.at(TD0 + 0.3).fall({ face: 'shock' });
  nerv.at(W.crack).face('shock');

  // ---- shot 5: afterwards, in the shallows. Moved while the reveal is on screen.
  const wet = new Set();
  sq.list.forEach((s, i) => {
    if (i < 22) {
      wet.add(s);
      const k = i, x = 11.5 + (k % 6) * 1.45 + r() * 0.5, z = 2.9 + Math.floor(k / 6) * 1.3 + r() * 0.4;
      s.role.at(AFTER).stand({ at: [x, BED, z], yaw: -2.2 + r() * 1.6, blend: 0 });
      s.role.at(AFTER + 0.01).face(['worried', 'deadpan', 'calm', 'sad'][k % 4]);
    } else {
      const x = -9 + (i - 22) * 0.9, z = 1.7;
      s.role.at(AFTER).stand({ at: [x, 0, z], yaw: 0.2, blend: 0 });
      s.role.at(AFTER + 0.01).lookAt([x + 4, -4.6, 6], { dur: 30 }).face('worried');
    }
  });
  // the nervous soldier stands in front, dripping, proven right
  nerv.at(AFTER).stand({ at: [12.6, BED, 4.75], yaw: -1.5, blend: 0 });
  nerv.at(AFTER + 0.02).face('deadpan');
  nerv.at(W.nobody - 0.2).lookAt([20, -3.2, 12], { dur: 2.4 }).nod(2);
  sq.at(0, 0).at(52.85).shakeHead(2);
  sq.at(1, 2).at(53.06).laugh(1.3);
  sq.at(0, 2).at(53.38).wave({ hand: 'R', dur: 1.4 });
  const notebook = G(M(rbox(0.16, 0.22, 0.03, 0.01), paint('#7a2f2a', { roughness: 0.5 })), M(new THREE.PlaneGeometry(0.13, 0.19), matte('#f4eedd', 0.8), { at: [0, 0, 0.017], cast: false }));
  notebook.position.set(0, -60, 0); // out of sight until the lieutenant takes it out
  g.add(notebook);
  officer.at(AFTER).stand({ at: [25.7, 0, 6.2], yaw: -1.5, blend: 0 });
  officer.at(AFTER + 0.01).face('stern');
  cast.attach(notebook, AFTER, officerA.sockets.handL, { pos: [0, 0.05, 0.04], rot: [-1.1, 0, 0] });
  officer.at(AFTER).carry({ hand: 'L', carry: [0.3, -0.25, 0.55] });
  officer.at(W.army - 0.2).write(notebook, { hand: 'R', dur: 1.6 });

  // ================= effects =================
  const DUST = '#b9ae9e';
  const dust = puffs(), sp = sparks(), spray = sparks({ gain: 1.3 }), splash = puffs();
  g.add(dust.g, sp.g, spray.g, splash.g);
  for (const e of cast.events()) if (e.kind === 'step' && e.t > CUT.s2 - 0.5 && e.t < CUT.s3 && e.pos[0] < -HH - 1) dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 2, size: 0.22, color: DUST, life: 0.5, spread: 0.18, opacity: 0.26, seed: Math.round(e.t * 100) + Math.round(e.pos[2] * 10) });
  const L = LUG.toArray();
  sp.burst(W.crack, [L[0], L[1] + 0.3, L[2] + 0.15], { count: 8, speed: 2.4, life: 0.3, streak: 0.04, dir: [0, 0.5, 1], cone: 0.6, seed: 2 });
  sp.burst(TSN, [L[0], L[1] + 0.3, L[2] + 0.12], { count: 22, speed: 5, life: 0.5, streak: 0.06, dir: [0.2, 0.6, 1], cone: 0.8, seed: 3 });
  dust.burst(W.crack, [L[0] - 0.1, L[1] + 0.1, L[2] + 0.3], { count: 4, size: 0.4, color: DUST, life: 0.9, spread: 0.4, opacity: 0.35, seed: 4 });
  dust.burst(TSN, [L[0], L[1], L[2]], { count: 9, size: 0.7, color: DUST, life: 1.3, spread: 1.0, opacity: 0.45, seed: 5 });
  dust.burst(TSN + 0.3, [xc, 0.2, zc], { count: 8, size: 0.9, color: '#c9bfae', life: 1.5, spread: 1.2, opacity: 0.45, seed: 6 });
  for (let i = 0; i < 9; i++) {
    const x = 9 + i * 1.6, z = -1.6 + (i % 4) * 1.4, y = WL + 0.1;
    splash.burst(TD1 + 0.02 * i, [x, y, z], { count: 9, size: 1.1, color: ['#f4f8fb', '#cfe0ea'], life: 1.4, spread: 1.4, rise: 1.0, opacity: 0.75, seed: 20 + i });
    spray.burst(TD1 + 0.02 * i, [x, y + 0.2, z], { count: 16, speed: 6, life: 0.9, gravity: 9.8, color: ['#ffffff', '#cfe3f0'], streak: 0.05, width: 0.03, dir: [0, 1, 0.3], cone: 0.5, seed: 40 + i });
  }
  const notes = musicNotes(whistlers.map((w, i) => ({ at: (t) => { const s = sq.of(w); const p = w.rootAt(t); return [p.x + jump(t), p.y + deckD(p.x + jump(t), p.z, t) + 1.55, p.z]; }, from: 27.44 + i * 0.15, to: 29.47, every: 0.5 })));
  g.add(notes.g);
  const stars = glint([
    { at: [-xc, 6.3, zc], size: 0.9, t0: 11.80 }, { at: [-xc, 5.5, zc], size: 0.6, t0: 12.39 },
    { at: [L[0], L[1] + 0.25, L[2] + 0.2], size: 0.7, t0: 35.88 },
  ]);
  g.add(stars.g);

  // ================= cameras =================
  const P = (t, dx, y, z) => [LX(t) + dx, y, z];
  const P2 = (t, dx, y, z) => [LX(Math.min(t, CUT.s3 - 1e-3)) + dx, y, z]; // shot 2 ends where the jump begins
  // shot 2: on the road line behind and above the column, looking on through the gateway of the pylons (rows of four near, the bridge far), then lower and nearer
  const T2 = [CUT.s2, W.seventy, W.suspension, W.irwell, CUT.s3];
  // shot 3: ONE flight (the user's rule: no cut inside a place). The camera starts above and behind the column and pushes
  // forward with it: the nervous soldier and the laughers are near and middle, the far anchor, the far column and the deck
  // that drops are ahead on the same lens line, so the crack and the drop are reached by a short turn, never a swing
  // (QA asked for faces; they are seen from behind and in profile)
  const T3 = [CUT.s3, W.bounce, W.nervous, W.laughed, W.whistling, W.grew, W.higher, W.grabbed, W.chain2, W.crack, W.snapped, W.farEnd, CUT.s4];
  const shots = [
    { name: 'broughton: the road, the bridge ahead, rows of four', from: CUT.s2, to: CUT.s3, in: 'whip', dir: 1, mood: SUN, shadow: 22, hazeD: 0.0075,
      // on the road line behind and above the column, looking on through the gateway of the pylons (rows of four near,
      // the bridge far); lower and nearer as it goes. (QA r1-4 asked for faces here; the side and front positions
      // were tried and lose the column behind the abutment or the bridge, so this stays.)
      T: T2,
      pos: [P(T2[0], -15, 3.9, 0), P(T2[1], -14, 3.5, 0), P(T2[2], -12.5, 2.9, 0), P(T2[3], -11, 2.4, 0), P2(T2[4], -10, 2.0, 0)],
      look: [P(T2[0], 3, 1.0, 0), P(T2[1], 3.5, 1.0, 0), P(T2[2], 4.5, 1.2, 0), P(T2[3], 5, 1.3, 0), P2(T2[4], 5.5, 1.3, 0)],
      fov: [36, 36, 35, 34, 34], focus: [17, 15, 12.5, 11.5, 11], K: 90, band: 0.04, pace: 'push' },
    { name: 'broughton: halfway across, the bounce, the laugh, the grab, the crack, the drop', from: CUT.s3, to: CUT.s4, in: 'cut', mood: SUN, shadow: 22, hazeD: 0.0075,
      T: T3,
      pos: [P(T3[0], -10, 3.4, 1.6), P(T3[1], -9.5, 3.2, 1.8), P(T3[2], -8.5, 2.8, 1.8), P(T3[3], -7.5, 2.5, 1.8), P(T3[4], -7, 2.4, 1.8), P(T3[5], -8.5, 3.2, 1.9), P(T3[6], -8, 3.0, 1.9), P(T3[7], -5.5, 2.3, 2.0), P(T3[8], -5.5, 2.35, 2.0), P(T3[9], -5.5, 2.4, 2.0), P(T3[10], -4.5, 2.5, 2.5), P(T3[11], -4, 3.3, 2.7), P(T3[12], -4, 4.2, 3.0)],
      look: [P(T3[0], 2, 0.9, 0.2), P(T3[1], 2, 0.9, 0.2), P(T3[2], -2.5, 1.2, 1.2), P(T3[3], -2, 1.2, 1.0), P(T3[4], -1.5, 1.3, 0.8), P(T3[5], 1, 0.8, 0.5), P(T3[6], 1.5, 0.8, 0.5), P(T3[7], -1.0, 1.3, 1.7), P(T3[8], 3, 1.0, 1.5), [L[0] - 3, L[1] + 0.8, L[2] - 0.3], [L[0] - 1.5, L[1] + 0.4, L[2]], [L[0] - 4.5, 0.4, 1.4], [L[0] - 9, -1.2, 1.0]],
      fov: [38, 38, 34, 34, 34, 40, 40, 34, 34, 34, 34, 38, 40], focus: [13, 12.5, 7.5, 6.5, 6.0, 11, 11, 7.0, 10, 14, 11, 14, 17], K: 45, band: 0.04, pace: 'push' },
    { name: 'broughton: in the shallows, nobody died, the lieutenant writes', from: CUT.s5, to: CUT.s6, in: 'whip', dir: -1, mood: SUN_LOW, shadow: 22, hazeD: 0.0075,
      T: [CUT.s5, 54.02, CUT.s6],
      pos: [[8.0, -3.4, 6.5], [10.5, -3.0, 6.0], [13.0, -2.7, 5.8]],
      look: [[18, -2.9, 4.8], [20, -2.4, 5.4], [22.5, -1.2, 6.0]],
      fov: [36, 32, 30], focus: [10, 10, 9.6], K: 60, band: 0.04, pace: 'push' },
  ];

  // pill labels, in this place's own space
  const above = (role, y) => (t) => { const p = role.rootAt(t); return [p.x + jump(t), y, p.z]; };
  const labels = [
    ['1831', { at: above(sq.at(0, 2), 2.5), from: W.y1831, to: 5.93, size: 0.07 }],
    ['ABOUT 70 SOLDIERS', { at: above(sq.at(4, 2), 2.4), from: W.seventy, to: 9.08, size: 0.05 }],
    ['RIVER IRWELL', { at: [-19.5, 1.5, 3.2], from: W.irwell, to: 14.52, size: 0.05, rim: '#7fc4f0' }],
    ['IN STEP', { at: above(sq.at(1, 2), 1.3), from: W.inStep - 0.1, to: CUT.s3 - 0.05, size: 0.06, icon: 'tick' }],
    ['BOUNCE', { at: () => [LX(18.69) - 2.2, 0.15, 2.0], from: W.bounce, to: 20.18, size: 0.05, rim: '#ffd27a' }],
    ['HIGHER', { at: () => [LX(31.50) - 3.5, 1.9, 1.0], from: W.higher, to: 32.78, size: 0.06, rim: '#ffd27a', icon: 'tri' }],
    ['SNAP', { at: [L[0] - 0.2, L[1] + 0.75, L[2] + 0.2], from: TSN, to: 36.94, size: 0.07, rim: '#ff6b5a', icon: 'x' }],
    ['NOBODY DIED', { at: [14.5, -2.3, 5.0], from: W.nobody, to: CUT.s6 - 0.05, size: 0.055, icon: 'tick' }],
  ];

  return {
    g, cast, shots, labels, bridge,
    update(t) {
      const tb = t < AFTER ? t : 39.50; // shot 5 sees the bridge as it lies after the fall
      const after = t >= AFTER;
      // bridge, falling column, the loose back stay, the bolt
      bridge.colNearFar.rotation.z = colTilt(tb);
      const stayEnd = {};
      if (tb >= TSN) {
        const s = tb - TSN;
        if (s < 0.45) { const k = s / 0.45; stayEnd['1,1'] = [L[0] - 2.2 * ease(k), L[1] + 2.0 * Math.sin(Math.PI * k * 0.9), L[2] + 0.4 * k]; }
        else { const k = Math.min(1, (s - 0.45) / 0.7), y0 = L[1] + 2.0 * Math.sin(Math.PI * 0.9); stayEnd['1,1'] = [L[0] - 2.2 - 1.4 * k, y0 + (0.15 - y0) * k * k, L[2] + 0.4 + 0.2 * k]; }
      }
      bridge.update({ D: (x, z) => deckD(x, z, tb, zc), stayEnd });
      const sb = tb - TSN;
      if (sb < 0) {
        const j = tb > W.crack ? 0.012 * Math.sin((tb - W.crack) * 70) * Math.exp(-(tb - W.crack) * 4) + 0.01 : 0;
        boltA.position.set(B0.x, B0.y + j, B0.z); boltB.position.set(B0.x, B0.y - j, B0.z);
        boltA.rotation.set(0, 0, 0); boltB.rotation.set(0, 0, 0);
      } else {
        const fy = (v, k) => Math.max(-0.95, v * sb - 4.9 * sb * sb) * k;
        boltA.position.set(B0.x + 0.35 * sb, B0.y + fy(1.8, 1), B0.z + Math.min(1.6 * sb, 1.4)); boltA.rotation.set(9 * Math.min(sb, 0.7), 0, 4 * Math.min(sb, 0.7));
        boltB.position.set(B0.x - 0.2 * sb, B0.y + fy(1.0, 1), B0.z - Math.min(0.9 * sb, 0.55)); boltB.rotation.set(-7 * Math.min(sb, 0.7), 0, 3 * Math.min(sb, 0.7));
      }
      // the squad rides the deck; in shot 5 the wet men stand on the river bed
      sq.ride(t, (x, z, s) => (after ? (wet.has(s) ? 0 : deckD(x, z, tb, zc)) : deckD(x, z, t, zc)), jump(t));
      const op = officer.rootAt(t);
      offRider.position.set(jump(t), after ? 0 : deckD(op.x + jump(t), op.z, t, zc), 0);
      for (const f of timed) f(t);
      cast.update(t);
      water.update(t);
      dust.update(t); sp.update(t); spray.update(t); splash.update(t); notes.update(t); stars.update(t); chimney.update(t);
      millSmoke.forEach((s) => s.update(t));
    },
  };
}
