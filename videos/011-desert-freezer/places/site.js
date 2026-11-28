// 011 place: the SITE in the desert, the one place the story keeps coming back to, in four states:
//   PIT     flight 1 (CUT.s1)  noon: the builder digs a pit in empty sand and points into it
//   BUILD   flight 3 (CUT.s3)  noon: the merchant laughs; the wall rises east to west; the ponds are dug in its shade
//   WINTER  flight 4 (CUT.s4)  night: he lifts the sluice and the qanat floods the ponds under the stars
//           flight 5 (CUT.s5)  dawn: the ponds are ice; workers break it and carry it to the dome
//   SUMMER  flight 7 (CUT.s7)  noon: he opens the south door on ice; the merchant buys a block
// The pit / dome is at the origin. North is -z. The wall runs east to west (x = -8 to -66) at z = +4; the two ponds lie
// north of it, in its shade (z = 1.0 and -3.0). The qanat comes out at the west end. Everything is a pure function of t.
import * as THREE from 'three';
import { matte, mapped, paint, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, ladder, pebbles, tufts, rng, signTex } from '@kit/toy/parts.js';
import { sunAt } from '@kit/toy/env.js';
import { puffs, smoke, glint, shatter, starField } from '@kit/toy/fx.js';
import { makeStickman, makeCast, ease, back } from '@kit/actor';
import {
  makeDome, makeWall, makePond, makeQanat, sandTex, mudMat, iceBlock, shovel, SHOVEL_GRIP, pole, coin, lantern, basket, jar,
  strawBale, strawScatter, palm, brickRows, cart, shaftMound, ridge, SAND, DOME, MUD, camel, donkey, house, mudHeap, brickMold,
} from '../yakhchal.js';
import { HOT, MOON, DAWN } from '../moods.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const between = (t, a, b) => t >= a && t < b;

export const BUILDER = { costume: { kind: 'robe', color: '#3f6f8a', sash: '#e0a832', trim: '#efe4cc' }, hat: 'turban', hatOpt: { color: '#f1e6cf' }, moustache: true, hairColor: '#2b2018' };
export const MERCHANT = { costume: { kind: 'robe', color: '#9a3b3b', sash: '#2f7a5e', trim: '#f0c860' }, hat: 'turban', hatOpt: { color: '#e9a63a', wrap: '#d4892a', knot: '#2f7a5e' }, moustache: true, hairColor: '#1e1612' };
const WORKER1 = { costume: { kind: 'plain', color: '#b0703e', button: '#efe4cc' }, hat: 'turban', hatOpt: { color: '#d9cdb4' }, hairColor: '#2b2018' };
const WORKER2 = { costume: { kind: 'robe', color: '#5f7a4a', sash: '#c4572e', trim: '#e9dcc0' }, hat: 'turban', hatOpt: { color: '#c9a46a', wrap: '#b8863e' }, hairColor: '#2b2018' };
const WORKER3 = { costume: { kind: 'robe', color: '#b07a3e', sash: '#3f6f8a', trim: '#efe4cc' }, hat: 'turban', hatOpt: { color: '#efe4cc' }, moustache: true, hairColor: '#2b2018' };
const WORKER4 = { costume: { kind: 'plain', color: '#6f8a5a', button: '#efe4cc' }, hat: 'turban', hatOpt: { color: '#d9a441', wrap: '#c48a2a' }, hairColor: '#2b2018' };
const DRIVER = { costume: { kind: 'robe', color: '#2f5d7a', sash: '#e0a832', trim: '#efe4cc' }, hat: 'turban', hatOpt: { color: '#f1e6cf' }, moustache: true, hairColor: '#2b2018' };

const PIT_R = 3.0, PIT_D = 1.4;
const WALL_X = -8, WALL_Z = 4, WALL_LEN = 58, WALL_H = 9;
const POND_X = -11.5, POND_LEN = 52, PONDS_Z = [1.0, -3.0];
const QANAT = [-74, 0, 1.0];
// beats that are not words
const RISE = [W.mud - 0.1, W.ft30 - 0.25]; // the wall rises between these times
const DIG = [W.digs - 0.1, W.ponds + 0.3]; // the pond kerbs come up
const LIFT_T = W.floods - 0.25; // the sluice board starts up
const FLOW_T = LIFT_T + 0.55; // water comes out of the tunnel
const FRONT = (t) => Math.max(0, (t - FLOW_T - 0.25) * 7.5); // the water front in pond A, metres from its west end
const OPEN_T = W.opens + 0.05; // the south door swings open
const doorAngle = (t) => 2.0 * ease((t - OPEN_T - 0.25) / 0.7);
const STRIKES = [W.break - 0.3, W.break, W.break + 0.42, W.pile + 0.3]; // the pole hits the ice

// the state of the site at time t
// the ground under the cast: the pit floor (a steep lip round its rim), a 0.18 m mud kerb along pond A's south side
const siteGround = (x, z) => {
  const r = Math.hypot(x, z);
  if (r < PIT_R + 0.4) return -PIT_D * Math.min(1, Math.max(0, (PIT_R + 0.4 - r) / 0.5));
  if (x < POND_X - 0.1 && x > POND_X - POND_LEN && z > PONDS_Z[0] + 1.45 && z < PONDS_Z[0] + 1.75) return 0.18;
  return 0;
};
const stateAt = (t) => (t < CUT.s3 ? 'pit' : t < CUT.s4 ? 'build' : t < CUT.s7 ? 'winter' : 'summer');

export function buildSite() {
  const g = new THREE.Group();
  const cast = makeCast(g, { ground: siteGround });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const timed = [];

  // ---- ground: sand with a hole for the pit ----
  const shape = new THREE.Shape();
  shape.moveTo(-500, -500); shape.lineTo(500, -500); shape.lineTo(500, 500); shape.lineTo(-500, 500); shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, PIT_R, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const st = sandTex(2, SAND, [1, 1]);
  st.repeat.set(1 / 7, 1 / 7);
  g.add(M(new THREE.ShapeGeometry(shape, 48), mapped(st, 0.95), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  // the pit: earth walls and a floor
  const pit = new THREE.Group();
  pit.add(M(new THREE.CylinderGeometry(PIT_R, PIT_R, PIT_D + 0.05, 48, 1, true), mudMat(21, [9, 1], '#a3784e'), { at: [0, -PIT_D / 2, 0] }));
  pit.children[0].material.side = THREE.BackSide;
  pit.add(M(new THREE.CircleGeometry(PIT_R, 40), mapped(sandTex(22, '#a27a52', [3, 3]), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, -PIT_D, 0], cast: false }));
  pit.add(at(ladder(2.2, 0.5, 7, matte('#7a5236', 0.9)), -1.3, -PIT_D, 2.55, 0.4));
  pit.children[pit.children.length - 1].rotation.x = -0.28;
  pit.add(at(basket(0.3, 0.32), 1.6, -PIT_D, -1.0), at(basket(0.28, 0.3, '#a07a44'), 1.2, -PIT_D, -1.6));
  pit.add(M(new THREE.SphereGeometry(1, 16, 10), mapped(sandTex(23, '#b48a5c', [2, 2]), 0.95), { scale: [1.2, 0.45, 0.9], at: [-1.4, -PIT_D, -0.8] })); // loose earth not yet carried out
  g.add(pit);
  // spoil heaps round the rim
  const spoil = new THREE.Group();
  const spM = mapped(sandTex(24, '#c49a66', [3, 3]), 0.95);
  [[-5.4, -3.4, 2.0, 0.9], [-3.6, -4.2, 1.6, 0.8], [4.4, 1.8, 1.8, 0.9], [3.9, -3.6, 1.4, 0.6], [-5.2, -5.6, 1.2, 0.5]].forEach(([x, z, r, h]) => spoil.add(M(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), spM, { scale: [r, h, r * 0.85], at: [x, 0, z] })));
  g.add(spoil);

  // ---- distance: violet ridges, dunes, a town far off ----
  [[0, -380, 0, 70, 5, '#a8909c'], [-420, -60, Math.PI / 2, 55, 6, '#ad97a0'], [380, 40, -Math.PI / 2, 60, 7, '#a8929e'], [0, 420, Math.PI, 50, 8, '#b09aa2']].forEach(([x, z, ry, h, s, c]) => { const r = ridge(900, h, s, c); r.position.set(x, -2, z); r.rotation.y = ry; g.add(r); });
  const duneM = mapped(sandTex(5, '#d3aa72', [6, 6]), 0.95);
  const dr = rng(14);
  for (let i = 0; i < 26; i++) {
    const a = dr() * Math.PI * 2, d = 70 + dr() * 160;
    g.add(M(new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), duneM, { scale: [14 + dr() * 20, 3 + dr() * 6, 9 + dr() * 12], at: [Math.cos(a) * d - 20, -0.5, Math.sin(a) * d], rot: [0, dr() * 3, 0], cast: false }));
  }
  // the town on the southern skyline: boxes, two domes and wind towers, hazy
  const townM = matte('#c7a684', 0.95);
  const tr = rng(4);
  for (let i = 0; i < 22; i++) g.add(M(new THREE.BoxGeometry(4 + tr() * 6, 3 + tr() * 4, 4 + tr() * 5), townM, { at: [40 + i * 6.5 + tr() * 3, 1.5, 120 + tr() * 18], cast: false }));
  for (const x of [70, 118]) g.add(M(new THREE.SphereGeometry(5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), paint('#3f9fb0', { roughness: 0.4 }), { at: [x, 6, 126], cast: false }));
  for (const x of [56, 92, 140]) g.add(M(new THREE.BoxGeometry(1.8, 11, 1.8), townM, { at: [x, 5.5, 118], cast: false }));

  // ---- ground cover ----
  const keep = (x, z) => Math.hypot(x, z) > PIT_R + 4 && !(x < -6 && x > -66 && z > -6 && z < 6);
  g.add(tufts([-90, -40, 40, 40], 2200, 3, keep, ['#9a8a52', '#8a7a48', '#b0a060', '#7a6a40']));
  g.add(pebbles([-90, -40, 40, 40], 3500, 5, ['#a08466', '#8a7058', '#b89a78', '#7a624e']));

  // ---- the hero: wall, ponds, dome, qanat ----
  const wall = makeWall(WALL_LEN, WALL_H);
  wall.g.position.set(WALL_X, 0, WALL_Z);
  g.add(wall.g);
  const ponds = PONDS_Z.map((z, i) => { const p = makePond(POND_LEN, 3.2, { seed: i + 1 }); p.g.position.set(POND_X, 0, z); g.add(p.g); return p; });
  // loose ice tiles in pond A near its east end (for the dawn flight)
  const T_STRUCK = ponds[0].looseTile(44, 1), T_TAKEN = ponds[0].looseTile(46, 1);
  const loose = ponds[0].buildIce();
  ponds[1].buildIce();
  const struckTile = loose.get(44 * 10 + 1), takenTile = loose.get(46 * 10 + 1);
  const pw = (p, i) => [p[0] + POND_X, p[1], p[2] + PONDS_Z[i]];
  const STRUCK = pw(T_STRUCK, 0), TAKEN = pw(T_TAKEN, 0);
  const dome = makeDome();
  g.add(dome);
  const { south, west } = dome.userData.doors;
  west.leaves[0].rotation.y = -1.9; west.leaves[1].rotation.y = 1.9; // the west door stands open all winter
  // ice stacked in both passages (seen through the open doors), on straw
  const stacks = [];
  for (const [d, n] of [[south, 4], [west, 3]]) {
    const s = new THREE.Group();
    for (let k = 0; k < n; k++) for (let j = 0; j < 3; j++) s.add(M(rbox(0.7, 0.28, 0.5, 0.03), iceBlock(0.7, 0.28, 0.5, false).material, { at: [(j - 1) * 0.42, 0.66 + k * 0.3, -0.9 - (k % 2) * 0.12 - j * 0.05] }));
    s.add(at(strawBale(1.2, 0.3, 0.9), 0, 0.52, -1.9));
    d.porch.add(s);
    stacks.push(s);
  }
  const cold = new THREE.PointLight('#bfe6ff', 6, 6, 2);
  cold.position.set(0, 1.4, -1.3);
  south.porch.add(cold);
  const qanat = makeQanat(8.8);
  qanat.g.position.set(...QANAT);
  g.add(qanat.g);
  const shafts = [-84, -95, -107, -120, -134, -149, -165].map((x, i) => at(shaftMound(1.6 + (i % 2) * 0.3), x, 0, QANAT[2] + (i % 2 ? 0.6 : -0.5)));
  shafts.forEach((s) => g.add(s));

  // ---- dressing ----
  const dress = new THREE.Group();
  g.add(dress);
  dress.add(at(cart(3), 3.4, 0, -6.4, 0.5));
  dress.add(at(brickRows(9, 4, 2), 5.2, 0, 3.2), at(brickRows(7, 3, 5), -3.5, 0, 6.0));
  dress.add(at(strawBale(), 6.2, 0, -1.0, 0.3), at(strawBale(), 6.8, 0.5, -0.7, 0.4), at(strawBale(0.9), 7.4, 0, 0.2, -0.2));
  dress.add(at(jar(0.7, '#b8623a'), 4.6, 0, -2.2), at(jar(0.55, '#c47a48'), 5.1, 0, -2.7), at(jar(0.8, '#9e4e30'), -4.8, 0, -4.8));
  dress.add(at(basket(), -5.0, 0, 3.6), at(basket(0.26, 0.28, '#a07a44'), -4.4, 0, 4.4));
  dress.add(strawScatter([4, -4, 9, 2], 260, 4));
  const tools = G(at(shovel(), 0, 0, 0), at(pole(), 0.4, 0, 0.2));
  tools.children.forEach((c) => { c.rotation.z = Math.PI / 2; c.position.y = 0.05; });
  dress.add(at(tools, 4.2, 0, 5.4, 0.3));
  for (const [x, z, h] of [[-80, -4, 7.5], [-78, 7, 6.2], [-86, 3, 8.2], [-70, -8, 5.6], [-90, -6, 7]]) dress.add(at(palm(h, Math.round(x + z)), x, 0, z));
  // the merchant's caravan resting north of the pit, a hamlet to the north-west, more palms and a second line of
  // qanat shafts running off north: three depth layers in every direction the camera looks
  const caravan = new THREE.Group();
  caravan.add(at(camel({ seed: 1 }), 0, 0, 0, 0.3), at(camel({ color: '#b8895a', kneel: true, blanket: '#2f7a5e', seed: 2 }), -3.2, 0, 1.4, -0.4), at(camel({ color: '#d0a872', seed: 3, blanket: '#7a3b6a' }), 3.0, 0, -1.5, 0.9));
  caravan.add(at(donkey(), 5.4, 0, 0.6, 2.4), at(jar(0.7, '#b8623a'), 1.6, 0, 1.8), at(jar(0.5, '#c47a48'), 2.1, 0, 2.2), at(basket(), -1.4, 0, 2.6), at(basket(0.26, 0.26, '#a07a44'), -0.8, 0, 3.0));
  caravan.add(M(new THREE.SphereGeometry(0.34, 14, 10), matte('#d8c49a', 0.95), { at: [0.4, 0.22, 2.6], scale: [1, 0.7, 0.8] }), M(new THREE.SphereGeometry(0.34, 14, 10), matte('#c9b085', 0.95), { at: [-0.2, 0.22, 3.4], scale: [1, 0.7, 0.8] }));
  at(caravan, 4.0, 0, -13.5, 0.2);
  dress.add(caravan);
  const hamlet = [[-18, -24, { dome: true, seed: 3 }], [-24, -27, { tower: true, seed: 5, h: 4.2 }], [-12, -30, { seed: 7, w: 6 }], [-30, -22, { dome: true, seed: 9, w: 4.4 }], [16, -28, { tower: true, seed: 11, h: 4.4 }], [22, -24, { dome: true, seed: 13 }], [-6, -34, { seed: 15, tower: true }]];
  for (const [x, z, o] of hamlet) dress.add(at(house(o), x, 0, z, (x * 0.37) % 0.6));
  for (const [x, z, h] of [[-9, -19, 6.8], [-27, -16, 7.6], [10, -22, 6.4], [26, -16, 7.2], [-36, -30, 8], [14, 12, 6.6], [24, 6, 7.4], [-2, 16, 6.0], [30, -8, 6.8]]) dress.add(at(palm(h, Math.round(x * 3 + z)), x, 0, z));
  for (let i = 0; i < 7; i++) dress.add(at(shaftMound(1.4), 34 + i * 2.5, 0, -20 - i * 11));
  for (const [x, z] of [[-7, -22], [-21, -21], [19, -25]]) dress.add(at(jar(0.75, '#b05a34'), x, 0, z), at(basket(), x + 0.9, 0, z + 0.4));
  // the brick-makers' place by the wall's east end: mud, a mould, drying rows
  dress.add(at(mudHeap(0.9), -6.9, 0, 2.7), at(brickMold(), -5.1, 0.0, 1.4, 0.2), at(brickRows(6, 3, 8), -13.6, 0, 9.2), at(jar(0.6, '#a0522d'), -6.5, 0, 0.1));
  // signs: the compass stones at each end of the wall
  const stoneSign = (txt) => G(M(rbox(0.7, 1.0, 0.3, 0.06), matte('#9a8a78', 0.9), { at: [0, 0.5, 0] }), M(new THREE.PlaneGeometry(0.56, 0.56), mapped(signTex([txt], { w: 256, h: 256, bg: '#e8dcc4', fg: '#3a2418', border: '#6e4127' }), 0.8), { at: [0, 0.6, 0.16], cast: false }));
  dress.add(at(stoneSign('E'), WALL_X + 1.5, 0, WALL_Z + 2.2, 0.3), at(stoneSign('W'), WALL_X - WALL_LEN - 1.5, 0, WALL_Z + 2.2, -0.3), at(stoneSign('N'), -12, 0, -6.4, 0.2));
  // the ice-seller's crate by the south door (summer)
  const crateIce = new THREE.Group();
  crateIce.add(at(strawBale(1.1, 0.55, 0.8), 0, 0, 0));
  const sellBlocks = [0, 1, 2].map((i) => { const b = iceBlock(0.42, 0.26, 0.34); b.position.set(-0.28 + i * 0.3, 0.7, (i % 2) * 0.08); crateIce.add(b); return b; });
  at(crateIce, -1.4, 0, 12.4, 0.15);
  g.add(crateIce);

  // ================= the people =================
  const builder = add('builder', BUILDER, { at: [0.3, -PIT_D, 0.6], yaw: 0, face: 'calm' });
  const merchant = add('merchant', MERCHANT, { at: [-3.5, 0, 1.2], yaw: 1.6, face: 'smug' });
  const w1 = add('w1', WORKER1, { at: [-17.0, 0, -1.0], yaw: Math.PI, face: 'calm' });
  const w2 = add('w2', WORKER2, { at: [-3.0, 0, 3.4], yaw: 1.2, face: 'calm' });
  const w3 = add('w3', WORKER3, { at: [-14.4, 0, -1.0], yaw: 0.1, face: 'calm' });
  const w4 = add('w4', WORKER4, { at: [-5.9, 0, 1.4], yaw: 1.57, face: 'calm' });
  const driver = add('driver', DRIVER, { at: [6.6, 0, -12.2], yaw: -0.6, face: 'calm' });
  const sh1 = shovel(), sh2 = shovel(), sh3 = shovel(), pl = pole(), lamp1 = lantern(), lamp2 = lantern(), cn = coin(), mudBasket = basket(0.3, 0.26);
  g.add(sh1, sh2, sh3, pl, lamp1, lamp2, cn, mudBasket);
  mudBasket.add(M(new THREE.SphereGeometry(0.28, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), paint('#8a5e3c', { roughness: 0.55 }), { at: [0, 0.22, 0], scale: [1, 0.5, 1] }));
  [sh1, sh2, sh3, pl, lamp1, lamp2, cn, mudBasket].forEach((p) => { p.position.set(0, -50, 0); });

  // ---- flight 1 + 3: in the pit, digging; then out and along the wall line to the ponds ----
  builder.at(-10).hold(sh1, { hand: 'R', grip: SHOVEL_GRIP, carry: [0.4, -0.55, 0.35] });
  const digAt = (t) => [0.3, -PIT_D + 0.5, 0.6 + 0.6];
  builder.at(-0.43).swing(digAt, { at: 0.28, wind: 0.36, both: true, hand: 'R', after: 0.3 });
  builder.at(0.65).swing(digAt, { at: 1.07, wind: 0.3, both: true, hand: 'R', after: 0.3 });
  builder.at(1.39).point([0.0, -0.8, -1.9], { hand: 'L', hold: 1.4 }).lookAt([2.2, 2.4, 7.2], { dur: 1.6 }).face('smug').says(1.4);
  // while the merchant laughs he keeps digging, not looking up
  builder.at(CUT.s3 - 0.1).stand({ at: [0.3, -PIT_D, 0.6], yaw: 0.15 });
  for (const s of [8.24, 9.07, 9.96]) builder.at(s - 0.5).swing(digAt, { at: s, wind: 0.34, both: true, hand: 'R', after: 0.25 });
  // he ignores the merchant: out of the pit and away to the wall's foot, where he lays out the line east to west
  builder.at(W.sand + 0.2).walkTo([-2.2, -PIT_D, -0.5], { speed: 2.8 }).then.climbTo([-3.3, 0, -1.0], { dur: 0.5, yaw: -1.57 }).then.walkTo([-7.6, 0, 1.4], { speed: 3.2, yaw: 1.57 });
  builder.at(W.ignores - 0.1).lookAt([4.0, 1.7, -0.5], { dur: 0.9 }).face('deadpan');
  builder.at(W.east - 0.1).point([4.0, 1.6, -0.5], { hand: 'L', hold: 0.5 }).after(0.45).point([-30, 2.5, 4], { hand: 'R', hold: 0.9 });
  builder.at(W.walls).point([-9.5, 9, 4], { hand: 'R', hold: 1.3 }).lookAt([-9.5, 6, 4], { dur: 1.6 }).face('smug');
  builder.at(W.high + 0.4).walkTo([-9.8, 0, 1.8], { speed: 1.8, yaw: -1.8 });
  builder.at(W.laughs2).handsOnHips().lookAt([-14, 0.5, -0.9], { dur: 2 });
  // the brick-makers and a mud carrier while the wall goes up; a digger in each pond
  w4.at(-10).kneel({ at: [-5.9, 0, 1.4], yaw: 1.57 });
  w4.at(CUT.s3).tap([-5.1, 0.12, 1.4], [12.88, 13.47, 14.05, 14.64, 15.23, 15.8, 16.38], { hand: 'R', lift: 0.35 }).lookAt([-5.1, 0.1, 1.4], { dur: 9 });
  w2.at(-10).hold(mudBasket, { hand: 'R', grip: { pos: [0, 0.1, 0.05] }, carry: [0.35, 0.62, 0.2] });
  w2.at(W.raises - 0.2).walkTo([-6.3, 0, 2.5], { speed: 1.2, yaw: 1.4 });
  w2.at(W.raises).lookAt([3.0, 1.8, -0.5], { dur: 3.2 }).face('happy');
  w3.at(-10).hold(sh3, { hand: 'R', grip: SHOVEL_GRIP, carry: [0.4, -0.55, 0.35] });
  for (const s of [W.digs + 0.1, W.digs + 0.75, W.ponds + 0.25, W.louder + 0.2, W.pondsQ + 0.3]) w3.at(s - 0.5).swing([-14.4, 0.45, -0.5], { at: s, wind: 0.34, both: true, hand: 'R', after: 0.25 });
  w3.at(W.digs + 1.5).lookAt([-11.0, 1.6, -0.9], { dur: 1.0 });
  // the caravan driver tends his camels behind the merchant
  driver.at(CUT.s3 + 0.3).walkTo([5.2, 0, -12.9], { speed: 0.7, yaw: 0.9 }).then.reach([5.6, 1.9, -13.4], { hand: 'R', hold: 2.4 });
  w1.at(-10).hold(sh2, { hand: 'R', grip: SHOVEL_GRIP, carry: [0.4, -0.55, 0.35] });
  for (const s of [W.digs + 0.35, W.digs + 1.0, W.ponds + 0.5, W.louder + 0.5, W.pondsQ + 0.4]) w1.at(s - 0.5).swing([-17.0, 0.45, -1.5], { at: s, wind: 0.34, both: true, hand: 'R', after: 0.25 });
  // the merchant at the rim: laughs, points, lets sand run through his fingers, then follows to the ponds
  merchant.at(W.laughs - 0.05).laugh(1.0).face('smug');
  merchant.at(W.builder - 0.25).point([0.3, -0.6, 0.6], { hand: 'L', hold: 0.7 });
  merchant.at(W.iceGrow - 0.1).reach([-2.8, 1.05, 1.55], { hand: 'R', hold: 2.0 }).lookAt([4.0, 1.7, -0.3], { dur: 2.3 }).says(1.95);
  merchant.at(W.ignores + 0.2).face('worried').lookAt([-9.5, 6, 4], { dur: 2.5 });
  merchant.at(W.walls).walkTo([-10.0, 0, -1.9], { speed: 2.7, yaw: 1.35 });
  merchant.at(W.laughs2 - 0.15).laugh(1.05).face('smug');
  merchant.at(W.pondsQ - 0.08).point([-14.5, 0.3, -2.4], { hand: 'L', hold: 0.75 }).says(0.35);
  merchant.at(W.inDesert - 0.1).shrug(0.9).says(0.45).lookAt([-3.0, 1.9, -0.9], { dur: 1.2 });

  // ---- flight 4: night, the sluice ----
  builder.at(CUT.s4 - 0.05).stand({ at: [-70.3, 0, -1.9], yaw: -1.0 }).face('calm');
  builder.at(CUT.s4 - 0.05).hold(lamp1, { hand: 'L', grip: { pos: [0, -0.33, 0.03] }, carry: [0.5, -0.36, 0.42] });
  builder.at(W.winter - 0.1).walkTo([-72.0, 0, -0.4], { speed: 1.6, yaw: 0.35 });
  const HANDLE = [QANAT[0] + qanat.gateX, 1.27, QANAT[2]];
  const lever = builder.at(LIFT_T - 0.3);
  lever.pullLever(HANDLE, { hand: 'R', dir: [0, 1, 0], dist: 0.75, dur: 0.55, hold: 1.3 });
  builder.at(LIFT_T - 0.4).lookAt(HANDLE, { dur: 1.2 }).after(1.3).lookAt([-67.4, 1.9, 2.7], { dur: 2 }).face('happy');
  w2.at(CUT.s4 - 0.05).stand({ at: [-69.4, 0, -0.7], yaw: 2.6 });
  w2.at(CUT.s4 - 0.05).hold(lamp2, { hand: 'R', grip: { pos: [0, -0.33, 0.03] }, carry: [0.42, 0.1, 0.45] });
  w2.at(CUT.s4).lookAt([-71.5, 1, 1.5], { dur: 2.2 }).after(2.4).lookAt([-60, 0.2, 1.0], { dur: 2 });
  w2.at(FLOW_T + 0.2).cheer(1.2);

  // ---- flight 5: dawn, the ice ----
  w1.at(CUT.s5 - 0.05).stand({ at: [STRUCK[0] + 0.15, 0.18, STRUCK[2] + 1.05], yaw: Math.PI - 0.35 });
  w1.at(CUT.s5 - 0.05).hold(pl, { hand: 'R', grip: { pos: [0, -0.35, 0.02], rot: [0.15, 0, 0] }, carry: [0.42, -0.2, 0.45] });
  const poleAt = [STRUCK[0] + 0.05, 0.95, STRUCK[2] + 0.45];
  for (const s of STRIKES) w1.at(s - 0.55).swing(poleAt, { at: s, wind: 0.38, both: true, hand: 'R', after: 0.3 });
  w1.at(CUT.s5).lookAt([STRUCK[0], 0.2, STRUCK[2]], { dur: 3.4 });
  w2.at(CUT.s5 - 0.05).stand({ at: [TAKEN[0] + 0.1, 0.18, TAKEN[2] + 1.05], yaw: Math.PI - 0.2 }).face('calm');
  const TAKE_T = W.break + 0.12;
  // the slab: lifted flat in front of him at waist height and carried there (driven from his root, not a hand socket)
  const slabHome = takenTile.position.clone();
  const slabAt = (t) => {
    const r = w2.rootAt(t), k = ease((t - TAKE_T) / 0.35), fx = Math.sin(r.yaw), fz = Math.cos(r.yaw);
    const p = new THREE.Vector3(r.x + fx * 0.55 - POND_X, r.y + 0.62, r.z + fz * 0.55 - PONDS_Z[0]);
    return { p: slabHome.clone().lerp(p, k), yaw: r.yaw * k };
  };
  timed.push((t) => {
    if (t < CUT.s5 || t >= CUT.s7) return;
    const s2 = slabAt(t);
    takenTile.position.copy(s2.p);
    takenTile.rotation.set(0, s2.yaw, 0);
  });
  const slabSide = (side) => (t) => { const s2 = slabAt(t), r = w2.rootAt(t); return [s2.p.x + POND_X + Math.cos(r.yaw) * 0.42 * side, s2.p.y + 0.06, s2.p.z + PONDS_Z[0] - Math.sin(r.yaw) * 0.42 * side]; };
  w2.at(TAKE_T - 0.35).reach(slabSide(1), { hand: 'L', in: 0.3 });
  w2.at(TAKE_T - 0.35).reach(slabSide(-1), { hand: 'R', in: 0.3 });
  w2.at(TAKE_T + 0.45).walkTo([-10.6, 0, 2.7], { speed: 1.7 }).then.walkTo([-10.3, 0, 0.45], { speed: 1.7, yaw: Math.PI / 2 });
  w2.at(TAKE_T + 0.5).lookAt([-11.6, 2.0, -3.6], { dur: 2.2 }).face('happy');
  builder.at(CUT.s5 - 0.05).stand({ at: [-10.5, 0, -2.3], yaw: -0.75 }).face('happy');
  builder.at(W.pile - 0.2).wave({ hand: 'L', dur: 1.3 });
  builder.at(CUT.s5).lookAt([-11.4, 1.0, 1.6], { dur: 4.5 });

  // ---- flight 7: summer, the south door ----
  const ring = new THREE.Object3D();
  ring.position.set(0.63, 1.1, 0.1);
  south.leaves[0].add(ring);
  builder.at(CUT.s7 - 0.05).stand({ at: [-0.9, 0, 10.2], yaw: 2.4 }).face('calm');
  builder.at(OPEN_T - 0.3).pullLever(ring, { hand: 'R', dir: [0, 0, 1], dist: 0.001, dur: 0.95, hold: 0.25 });
  builder.at(CUT.s7).lookAt(ring, { dur: 1.3 }).after(1.4).lookAt([1.2, 1.9, 14.9], { dur: 1.4 }).face('smug');
  const BLOCK = sellBlocks[1];
  builder.at(W.holds - 0.1).walkTo([-1.05, 0, 11.85], { speed: 1.3, yaw: 2.4 });
  builder.at(W.holdsIce + 0.1).pickUp(BLOCK, { hand: 'L', grip: { pos: [0, 0.05, 0.16] }, carry: [0.25, -0.2, 0.62], dur: 0.35 });
  builder.at(W.buys - 0.55).turnTo(1.45, { dur: 0.4 });
  const GIVE = W.buys + 0.1;
  merchant.at(CUT.s7 - 0.05).stand({ at: [2.9, 0, 11.2], yaw: -0.9 }).face('worried');
  merchant.at(CUT.s7 - 0.05).hold(cn, { hand: 'R', grip: { pos: [0, 0, 0.05] }, carry: [0.3, -0.5, 0.3] });
  merchant.at(W.still).lookAt([0, 1.0, 9.0], { dur: 1.0 }).face('wide');
  merchant.at(W.still + 0.1).walkTo([0.35, 0, 12.25], { speed: 1.6, yaw: -1.25 });
  merchant.at(W.buys - 0.5).reach(() => cast.get('builder').headStage(W.buys).clone().add(new THREE.Vector3(0.3, -0.55, 0.2)), { hand: 'R', hold: 0.55 });
  merchant.at(GIVE).hold(BLOCK, { hand: 'L', grip: { pos: [0, 0.05, 0.16] }, carry: [0.3, -0.25, 0.6] }).face('happy');
  merchant.at(GIVE + 0.35).lookAt([1.6, 1.9, 15.4], { dur: 1.2 });
  cast.attach(cn, GIVE, builder.actor.sockets.handR, { pos: [0, 0, 0.05] });

  // ---- effects ----
  const dust = puffs(), sp = shatter();
  g.add(dust.g, sp.g);
  const DUST = '#d2b48a';
  for (const e of cast.events()) {
    if (e.kind === 'step' && e.pos[1] > -0.5 && e.pos[1] < 0.1) dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.26, color: DUST, life: 0.6, spread: 0.22, opacity: 0.36, seed: Math.round(e.t * 100) });
  }
  // digging throws earth
  const dig = (t, p, s) => dust.burst(t + 0.05, p, { count: 6, size: 0.36, color: ['#b58b5c', '#d2b48a'], life: 0.9, spread: 0.5, rise: 0.5, opacity: 0.6, seed: s });
  [0.28, 1.07, 8.24, 9.07, 9.96].forEach((t, i) => dig(t, [0.3, -PIT_D + 0.1, 1.35], 60 + i));
  [W.digs + 0.1, W.digs + 0.75, W.ponds + 0.25, W.louder + 0.2, W.pondsQ + 0.3].forEach((t, i) => dig(t, [-14.4, 0.15, -0.45], 70 + i));
  [12.88, 13.47, 14.05, 14.64, 15.23, 15.8, 16.38].forEach((t, i) => dust.burst(t, [-5.1, 0.15, 1.4], { count: 3, size: 0.2, color: ['#8a5e3c', '#b58b5c'], life: 0.5, spread: 0.2, rise: 0.2, opacity: 0.5, seed: 150 + i }));
  [W.digs + 0.35, W.digs + 1.0, W.ponds + 0.5, W.louder + 0.5, W.pondsQ + 0.4].forEach((t, i) => dig(t, [-17.0, 0.15, -1.55], 80 + i));
  // the wall going up kicks up dust along its foot
  for (let i = 0; i < 12; i++) dust.burst(RISE[0] + (i / 12) * (RISE[1] - RISE[0]) * 0.75, [WALL_X - (i + 0.5) * (WALL_LEN / 12), 0.4, WALL_Z - 1.2], { count: 5, size: 1.6, color: DUST, life: 1.4, spread: 1.6, rise: 0.6, opacity: 0.4, seed: 100 + i });
  // the water bursts out of the gate; ice breaks under the pole
  dust.burst(FLOW_T, [QANAT[0] + qanat.gateX + 0.4, 0.3, QANAT[2]], { count: 9, size: 0.5, color: ['#e8f6ff', '#bfdcea'], life: 0.9, spread: 0.6, rise: 0.4, opacity: 0.6, seed: 120 });
  STRIKES.forEach((s, i) => sp.burst(s, [STRUCK[0], 0.2, STRUCK[2] + 0.1], { count: 70, size: 0.035, speed: 2.0, life: 1.2, dir: [0, 1, 0.3], cone: 0.7, floor: 0.18, seed: 130 + i, dust: 4, dustSize: 0.3 }));
  // the merchant's handful of sand, running out between his fingers
  const sand = smoke({ at: (t) => merchant.stagePos([0.62, 1.0, -3.25], t).toArray(), rate: 30, life: 0.75, rise: -1.3, drift: [0, 0], size: [0.06, 0.14], color: ['#e2c28a', '#c9a06a'], opacity: 0.85, spread: 0.15, from: W.sand - 0.25, to: W.says + 0.2, soft: true, seed: 3 });
  // cold mist pouring out of the open south door
  const mist = smoke({ at: [0, 0.9, DOME.R + 3.4], rate: 9, life: 2.6, rise: -0.12, drift: [0.15, 0.75], size: [0.6, 2.4], color: ['#f2fbff', '#d8ecf6'], opacity: (b) => 0.24 * ease((b - OPEN_T - 0.3) / 0.6), from: OPEN_T + 0.3, soft: true, seed: 9 });
  const stars = starField({ count: 1500, seed: 11 });
  g.add(sand.g, mist.g, stars.g);
  const glints = glint([
    { at: [STRUCK[0] + 2.0, 0.22, STRUCK[2] - 0.4], size: 0.7, t0: W.sheet, every: 1.6 },
    { at: [STRUCK[0] - 3.0, 0.22, STRUCK[2] + 0.8], size: 0.6, t0: W.iceSheet + 0.1, every: 1.9 },
    { at: [-1.1, 1.05, 12.45], size: 0.6, t0: W.holdsIce + 0.05, every: 1.4 },
    { at: [0.1, 1.5, 8.8], size: 0.7, t0: W.still + 0.2, every: 1.7 },
  ]);
  g.add(glints.g);

  // ---- the flights (positions in this place's space) ----
  const SUN1 = sunAt(HOT, 20, 52), SUN3 = sunAt(HOT, 130, 42), SUN7 = sunAt(HOT, 15, 60);
  const shots = [
    // 1: a push down on the builder in his pit, from the south: the camera comes in along the line of his spade
    { name: 'site: he digs a pit in the desert, and points into it', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN1, shadow: 14,
      T: [CUT.s1, W.desert, W.ice, CUT.s2],
      pos: [[3.2, 2.5, 7.6], [2.4, 2.05, 5.8], [1.75, 1.75, 4.5], [1.6, 1.7, 4.2]],
      look: [[0.3, -0.35, 0.7], [0.3, -0.42, 0.7], [0.3, -0.4, 0.7], [0.3, -0.4, 0.7]],
      fov: [36, 34, 34, 34], focusOn: [0.3, -0.5, 0.7], K: 70, pace: 'push', band: 0.05 },
    // 3: ONE flight along the lens line z = -0.9, looking west from the pit: the merchant laughs across the pit, the builder
    // climbs out and walks away west, the wall rises on the left, the ponds are dug in line beyond it (merchant, three diggers)
    { name: 'site: the merchant laughs; the wall rises; the ponds in its shade', from: CUT.s3, to: CUT.s4, in: 'cut', mood: SUN3, shadow: 34,
      T: [CUT.s3, W.builder + 0.2, W.sand + 0.1, W.ignores + 0.2, W.east, W.walls, W.high + 0.2, W.shadow + 0.3, W.north + 0.2, W.digs + 0.4, W.laughs2 + 0.1, CUT.s4],
      pos: [[6.4, 2.2, -0.9], [4.2, 2.1, -0.7], [2.6, 2.0, -0.6], [1.0, 2.0, -0.5], [-1.6, 1.85, -0.8], [-3.4, 1.95, -1.0], [-3.8, 2.1, -1.0], [-4.6, 1.9, -0.9], [-5.0, 1.9, -0.9], [-5.5, 1.9, -0.9], [-6.0, 1.9, -0.9], [-6.2, 1.9, -0.9]],
      look: [[-1.8, 0.2, 0.9], [-1.8, 0.3, 0.9], [-2.4, 0.7, 1.0], [-3.2, 0.3, 0.2], [-6.5, 0.8, 1.2], [-9.0, 1.2, 1.8], [-14.0, 2.6, 2.8], [-12.5, 1.0, -0.8], [-13.0, 0.9, -1.0], [-13.5, 0.9, -1.1], [-12.2, 1.2, -1.3], [-12.2, 1.2, -1.3]],
      fov: [38, 37, 34, 38, 38, 44, 46, 40, 40, 40, 40, 40],
      focus: [9.6, 7.5, 6.4, 5.6, 7.4, 8.0, 15, 8.5, 7.8, 7.4, 6.0, 5.8], K: 55, pace: 'push', band: 0.05 },
    // 4: night: pushed in along the pond line toward the sluice; the water runs back at us
    { name: 'site: a winter night, the sluice, the ponds flood', from: CUT.s4, to: CUT.s5, in: 'cut', mood: sunAt(MOON, 60, 40), shadow: 26,
      T: [CUT.s4, W.coldest, LIFT_T + 0.3, FLOW_T + 0.6, CUT.s5],
      pos: [[-60.5, 3.4, 1.8], [-63.6, 2.6, 1.5], [-65.8, 2.0, 1.3], [-66.6, 1.9, 1.2], [-66.9, 1.9, 1.2]],
      look: [[-72, 2.6, -0.5], [-71.7, 1.4, -0.3], [-71.6, 1.1, -0.3], [-71.6, 1.0, -0.3], [-71.6, 1.0, -0.3]],
      fov: [40, 36, 33, 34, 36], focus: [11, 8, 6, 5, 5], K: 60, pace: 'push', band: 0.05 },
    // 5: dawn: pushed toward the striker; the slab is carried across the still frame
    { name: 'site: dawn, the ponds are ice; break it, carry it to the pit', from: CUT.s5, to: CUT.s6, in: 'cut', mood: sunAt(DAWN, 92, 9), shadow: 22,
      T: [CUT.s5, W.sheet, W.break, W.pile + 0.2, CUT.s6],
      pos: [[-9.4, 4.6, -7.4], [-10.0, 4.0, -6.6], [-10.8, 3.4, -5.8], [-11.2, 3.1, -5.4], [-11.4, 3.0, -5.2]],
      look: [[-12.6, 0.5, 1.9], [-12.6, 0.5, 1.9], [-12.6, 0.5, 1.9], [-12.6, 0.5, 1.9], [-12.6, 0.5, 1.9]],
      fov: [46, 46, 44, 44, 44], focus: [11, 10, 9, 8.6, 8.4], K: 60, pace: 'push', band: 0.05 },
    // 7: summer: a straight push up the path to the south door, ending wide enough for both of them
    { name: 'site: summer, he opens the door on ice; the merchant buys some', from: CUT.s7, to: CUT.s8, in: 'cut', mood: SUN7, shadow: 18,
      T: [CUT.s7, OPEN_T + 0.2, W.still, W.holdsIce + 0.3, W.buys + 0.2, CUT.s8],
      pos: [[0.9, 3.4, 23.0], [0.7, 2.5, 20.6], [0.5, 2.1, 19.0], [0.3, 1.95, 17.8], [0.2, 1.9, 17.0], [0.2, 1.9, 16.8]],
      look: [[-0.3, 3.0, 9.0], [-0.5, 1.5, 10.4], [-0.6, 1.3, 11.0], [-0.7, 1.2, 11.9], [-0.7, 1.2, 12.0], [-0.7, 1.2, 12.0]],
      fov: [36, 36, 38, 42, 44, 44], focus: [14, 10, 8, 6, 5, 4.9], K: 60, pace: 'push', band: 0.05 },
  ];
  const labels = [
    ['EAST TO WEST', { at: [WALL_X - 6, 4.2, WALL_Z], from: W.east - 0.05, to: W.walls - 0.05, size: 0.048 }],
    ['30 FT', { at: [-24, WALL_H + 0.9, WALL_Z], from: W.ft30, to: W.shadow - 0.1, size: 0.062 }],
    ['NORTH SIDE', { at: [-13.4, 2.6, 0.2], from: W.north, to: W.laughs2 - 0.3, size: 0.05 }],
    ['FROZEN', { at: [-15.5, 1.2, 1.0], from: W.iceSheet, to: W.workers + 0.9, icon: 'tick', size: 0.052 }],
    ['ICE IN SUMMER', { at: [-0.4, 3.0, 9.8], from: W.holdsIce, to: CUT.s8 - 0.05, icon: 'tick', size: 0.05 }],
  ];

  return {
    g, cast, shots, labels,
    update(t, camPos) {
      const s = stateAt(t);
      pit.visible = spoil.visible = s === 'pit' || s === 'build';
      dome.visible = s === 'winter' || s === 'summer';
      wall.g.visible = s !== 'pit';
      wall.setRise(s === 'build' ? Math.min(1, Math.max(0, (t - RISE[0]) / (RISE[1] - RISE[0]))) : s === 'pit' ? 0 : 1);
      const dug = s === 'build' ? (t - DIG[0]) / (DIG[1] - DIG[0]) : s === 'pit' ? 0 : 1;
      ponds.forEach((p, i) => p.setDig(Math.max(0, Math.min(1, dug * 1.4 - i * 0.4))));
      const iced = between(t, CUT.s5, CUT.s7);
      ponds.forEach((p) => p.setIce(iced));
      ponds[0].setWater(t >= CUT.s4 && t < CUT.s5 ? FRONT(t) : 0);
      ponds[1].setWater(t >= CUT.s4 && t < CUT.s5 ? FRONT(t - 0.6) : 0);
      qanat.setGate(t >= CUT.s4 && t < CUT.s5 ? back((t - LIFT_T) / 0.55) : 0);
      qanat.setFlow(t, t >= FLOW_T && t < CUT.s5);
      south.leaves[0].rotation.y = s === 'summer' ? -doorAngle(t) : 0;
      stacks[1].visible = s === 'winter';
      crateIce.visible = s === 'summer';
      cold.visible = s === 'summer';
      // the struck tile cracks loose and tips; the taken one is carried off by the cast (pickUp)
      const k = ease((t - STRIKES[1]) / 0.2);
      struckTile.rotation.set(0.08 * k, 0, -0.06 * k);
      struckTile.position.y = T_STRUCK[1] + 0.03 * k;
      const night = s === 'winter' && t < CUT.s5;
      stars.g.visible = night;
      if (night) stars.update(t, camPos ? g.worldToLocal(camPos.clone()) : null);
      const show = {
        builder: true, merchant: s === 'build' || s === 'summer', w3: s === 'build', w4: s === 'build', driver: s === 'build' || s === 'pit',
        w1: s === 'build' || (t >= CUT.s5 && t < CUT.s7), w2: s === 'build' || (t >= CUT.s5 && t < CUT.s7),
      };
      for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
      for (const p of [sh1]) p.visible = s === 'pit' || s === 'build';
      sh2.visible = sh3.visible = mudBasket.visible = s === 'build';
      caravan.visible = s === 'pit' || s === 'build';
      pl.visible = t >= CUT.s5 && t < CUT.s7;
      lamp1.visible = t >= CUT.s4 && t < CUT.s5;
      lamp2.visible = false;
      cn.visible = s === 'summer';
      for (const f of timed) f(t);
      cast.update(t);
      dust.update(t); sp.update(t); sand.update(t); mist.update(t); glints.update(t);
    },
  };
}
