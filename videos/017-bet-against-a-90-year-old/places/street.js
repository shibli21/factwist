// 017 place: the STREET in Arles, outside Jeanne Calment's building. Three visits, each one flight:
//   flight 1 (CUT.s1)  the hook: Raffray hands her the first envelope at her door, then looks up at her flat
//   flight 4 (CUT.s4)  1975: the postman posts the envelope; at 100 she rides past on her bicycle
//   flight 7 (CUT.s7)  Christmas Day 1995, dusk: his widow walks to the post box and posts the envelope
// Local space: the hero building's front at z = 0 (facing +z), the pavement from z = 0 to 2.6 (top at y = 0.14),
// the cobbled road from z = 2.6 to 9.4. Every camera stands in the street and looks toward -z.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, glow } from '@kit/toy/mat.js';
import { M, at, rbox, pebbles, tufts, scatter, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, smoke, glint } from '@kit/toy/fx.js';
import { makeStickman, makeCast } from '@kit/actor';
import {
  townhouse, planeTree, lampPost, postBox, bistroTable, bistroChair, awning, tabacSign, bollard, streetPlate, planter,
  stringLights, wreath, xmasTree, bicycle, envelope, cobbleTex, slabTex, arlesSkyline,
} from '../props.js';
import { CALMENT, RAFFRAY, POSTMAN, WIDOW } from '../cast.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const PV = 0.14; // pavement top
const SUN1 = sunAt(MOOD.GOLDEN, 32, 27);
const SUN4 = { ...sunAt(MOOD.DAY, 28, 40), exposure: 0.74 };
const DUSK = { ...MOOD.DUSK, sunDir: sunAt(MOOD.DUSK, 24, 13).sunDir, sun: '#ffc796', sunI: 2.1, top: '#4f5688', hor: '#e2a98e', envI: 1.05, glow: 2.0, charTint: '#ffe2c6', bloom: 0.7, exposure: 1.05, sat: 0.94 };
const between = (t, a, b) => t >= a && t < b;
const ENV_GRIP = { pos: [0.02, 0.0, 0.05], rot: [0.2, 0.3, 1.35] };

// the bicycle in flight 4: along the road toward +x at 3.6 m/s
// she crosses a still frame at a calm 1.3 m/s: in from the left as the postman posts, centred on "hundred", gone by "bicycle"
const BIKE_Z = 3.35, BIKE_V = 1.3, BIKE_T0 = CUT.s4 - 1.0;
const BIKE_X0 = 1.15 + 0.35 - BIKE_V * (W.hundred + 0.3 - BIKE_T0); // x of the letterbox (1.1 + 0.05) at the centre
const bikeX = (t) => BIKE_X0 + BIKE_V * (t - BIKE_T0);

export function buildStreet() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const timed = [];

  // ---- ground: cobbles, limestone pavement with a kerb, a gutter; scatter ----
  const road = M(new THREE.PlaneGeometry(120, 7.0), mapped(cobbleTex(3, [70, 4]), 0.82), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 6.0], cast: false });
  g.add(road);
  for (const [z0, z1] of [[0, 2.6], [9.4, 11.8]]) {
    g.add(M(new THREE.BoxGeometry(120, PV, z1 - z0), mapped(slabTex(4, [60, (z1 - z0) / 2]), 0.8), { at: [0, PV / 2, (z0 + z1) / 2], cast: false }));
    g.add(M(rbox(120, PV + 0.02, 0.2, 0.03, 1), matte('#a89c88', 0.75), { at: [0, PV / 2, z0 < 1 ? z1 - 0.1 : z0 + 0.1], cast: false }));
  }
  g.add(M(new THREE.PlaneGeometry(120, 0.3), matte('#4e4744', 0.5), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.004, 2.78], cast: false })); // gutter
  g.add(pebbles([-30, 2.9, 30, 9.2], 1600, 11, ['#7d7470', '#8f8580', '#6b625e', '#a0958c']));
  // plane-tree leaves on the pavement, a few tufts at the foot of the walls
  const lr = rng(21);
  g.add(scatter(new THREE.CircleGeometry(0.06, 5), new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide }), 260, (i, d) => {
    d.position.set(-24 + lr() * 48, PV + 0.004 + lr() * 0.003, 0.2 + lr() * 2.3); d.rotation.set(-Math.PI / 2, 0, lr() * 6); d.scale.set(1, 0.7 + lr() * 0.5, 1);
  }, { colors: ['#c9a44a', '#a8783a', '#d9b45a', '#8a6a3a'] }));
  const wallFoot = tufts([-24, 0.02, 24, 0.22], 260, 13, null, ['#7d9a4e', '#6a8a44', '#8fa85a']);
  wallFoot.position.y = PV;
  g.add(wallFoot);

  // ---- buildings: the hero in the middle, neighbours either side, a row opposite, the town beyond ----
  const hero = townhouse({ w: 8.4, cols: 3, floors: 4, color: '#e6b878', shutter: '#5f8aa0', seed: 7, door: 1, balcony: 1, closed: 0.15, name: 'CALMENT', number: 12, doorColor: '#2f5a4a' });
  hero.position.y = PV;
  g.add(hero);
  const HU = hero.userData;
  const lift = (p) => [p[0], p[1] + PV, p[2]];
  const DOOR = lift(HU.door), LETTER = lift(HU.letterbox), BALC = lift(HU.balcony);
  const nb = [
    [-8.6, { w: 8.8, cols: 3, floors: 4, color: '#efd5ae', shutter: '#6f9a6a', seed: 12, door: 2, shop: { label: 'BOULANGERIE', color: '#2f5a7a' }, closed: 0.3 }],
    [8.8, { w: 9.2, cols: 3, floors: 3, ground: 3.8, color: '#e2a88a', shutter: '#8a6aa0', seed: 15, door: -1, shop: { label: 'CAFÉ', color: '#7a2f2b' }, closed: 0.2, lantern: false }],
    [-17.8, { w: 9.6, cols: 3, floors: 5, color: '#ead9b4', shutter: '#5f8aa0', seed: 19, door: 1, detail: false }],
    [18.4, { w: 8.2, cols: 3, floors: 4, color: '#dcb88a', shutter: '#6a8a5a', seed: 23, door: 1, detail: false }],
  ];
  const neighbours = nb.map(([x, o]) => { const h = townhouse(o); h.position.set(x, PV, 0); g.add(h); return h; });
  for (let i = 0; i < 4; i++) { const h = townhouse({ w: 9, cols: 3, floors: 3 + (i % 2), color: ['#e9cfa2', '#d9a77a', '#efdcb8', '#e2b77a'][i], shutter: ['#6f9a6a', '#5f8aa0', '#8a6aa0', '#6a8a5a'][i], seed: 31 + i, door: 1, detail: false }); h.position.set(-13.5 + i * 9, PV, 11.8); h.rotation.y = Math.PI; g.add(h); }
  const town = arlesSkyline({ seed: 5, n: 16, span: 90, z: -26 });
  g.add(town);

  // ---- street furniture: plane trees, a lamp post, the post box, bollards, the cafe terrace, planters, signs ----
  const trees = [[-7.4, 2.2, 9, 3], [7.0, 2.2, 9.5, 4], [-21, 2.2, 8.5, 5], [21, 2.2, 9, 6]].map(([x, z, h, s]) => { const tr = planeTree(h, s); at(tr, x, PV, z, s); g.add(tr); return tr; });
  void trees;
  const lamp = lampPost(4.2, false), lampLit = lampPost(4.2, true);
  at(lamp, 4.4, PV, 2.3); at(lampLit, 4.4, PV, 2.3);
  g.add(lamp, lampLit);
  const POST = { x: -1.4, z: 1.25 };
  const pb = postBox();
  at(pb, POST.x, PV, POST.z, -Math.PI / 2); // its slot faces -x, toward the widow coming up the street
  g.add(pb);
  const SLOT = [POST.x - 0.22, PV + 1.31, POST.z];
  for (const x of [-5.2, -1.0, 2.9, 6.0, 11.5, -12.5]) g.add(at(bollard(), x, PV, 2.42));
  const caf = new THREE.Group();
  caf.position.set(8.8, PV, 0);
  g.add(caf);
  caf.add(at(awning(8.4, 1.9), 0, 3.25, 0));
  [[-2.2, 1.45], [0.4, 1.6], [2.8, 1.4]].forEach(([x, z], i) => {
    caf.add(at(bistroTable(), x, 0, z));
    caf.add(at(bistroChair(['#c4572e', '#2f7f6f', '#c4572e'][i]), x - 0.5, 0, z + 0.1, 1.3), at(bistroChair(['#2f7f6f', '#c4572e', '#2f7f6f'][i]), x + 0.5, 0, z - 0.05, -1.4));
    caf.add(M(new THREE.CylinderGeometry(0.03, 0.025, 0.1, 10), paint('#f4f0e6', { roughness: 0.2 }), { at: [x + 0.08, 0.81, z] }));
  });
  caf.add(at(tabacSign(), 4.7, 3.3, 0.02));
  const menu = M(rbox(0.55, 0.85, 0.04, 0.01), matte('#2a2a30', 0.6), { at: [-4.1, 0.6, 1.3], rot: [-0.18, 0.3, 0] });
  caf.add(menu);
  for (const [x, k, s] of [[-4.05, 'cypress', 2], [3.6, 'round', 3], [-11.0, 'cypress', 4], [-6.2, 'round', 5]]) g.add(at(planter(k, s), x, PV, 0.4));
  const plate = streetPlate('ARLES');
  plate.position.set(-3.0, PV + 4.25, 0.1);
  g.add(plate);

  // ---- Christmas dressing (flight 7 only): lights across the street, a wreath on the door, a dressed tree, lit windows ----
  const xmas = new THREE.Group();
  g.add(xmas);
  for (const [x, sag, h] of [[-5.5, 0.7, 6.6], [-0.6, 0.8, 7.1], [4.6, 0.6, 6.4], [10.5, 0.7, 6.0]]) xmas.add(stringLights([x, PV + h, 0.1], [x + 1.6, PV + h - 0.4, 11.7], 22, sag));
  xmas.add(stringLights([-12, PV + 6.0, 0.15], [14, PV + 6.0, 0.15], 70, 0.25));
  const wr = wreath(0.3);
  wr.position.set(DOOR[0], PV + 2.05, 0.1);
  xmas.add(wr);
  xmas.add(at(xmasTree(1.9, 4), 6.1, PV, 1.4));
  const warm = glow('#ffc98a', 1.05);
  const litIdx = [1, 3, 4, 6];
  for (const i of litIdx) { const w = HU.windows[i]; if (w) xmas.add(M(new THREE.PlaneGeometry(0.95, 1.55), warm, { at: [w[0], w[1] + PV, 0.022], cast: false })); }
  for (const [h, idx] of [[neighbours[0], [0, 4, 5]], [neighbours[1], [1, 2]]]) for (const i of idx) { const w = h.userData.windows[i]; if (w) xmas.add(M(new THREE.PlaneGeometry(0.95, 1.4), warm, { at: [w[0] + h.position.x, w[1] + PV, 0.022], cast: false })); }

  // ---- the bicycle (flight 4) ----
  const bike = bicycle({ color: '#2f7f6f' });
  bike.rotation.y = Math.PI / 2;
  g.add(bike);
  const BU = bike.userData;

  // ---- the people ----
  // flight 1: Calment (90) at her door, Raffray (47) on the pavement; both turned three-quarters to the street
  const calm1 = cast.add('calm1', makeStickman(CALMENT[90]), { at: [DOOR[0] - 0.25, PV, 0.98], yaw: 0.72, face: 'calm' });
  const raf1 = cast.add('raf1', makeStickman(RAFFRAY[47]), { at: [DOOR[0] + 0.9, PV, 1.3], yaw: -0.85, face: 'smug' });
  const env1 = envelope();
  g.add(env1);
  const GIVE = [DOOR[0] + 0.42, PV + 1.02, 1.22];
  cast.attach(env1, -10, raf1.actor.sockets.handR, ENV_GRIP);
  raf1.at(-10).carry({ hand: 'R', carry: [0.4, -0.36, 0.5] });
  raf1.at(-1).lookAt(calm1, { dur: W.died + 1 });
  calm1.at(-1).lookAt(raf1, { dur: W.died - 0.3 + 1 });
  raf1.at(W.pay - 0.15).reach(GIVE, { hand: 'R', hold: 1.45 });
  raf1.at(W.pay).says(1.1);
  calm1.at(W.everyMonth - 0.05).reach([GIVE[0] - 0.02, GIVE[1] + 0.02, GIVE[2]], { hand: 'L', hold: 0.55 });
  const T_TAKE = W.everyMonth + 0.42;
  cast.attach(env1, T_TAKE, calm1.actor.sockets.handL, ENV_GRIP);
  calm1.at(T_TAKE + 0.1).carry({ hand: 'L', carry: [0.38, -0.3, 0.5] });
  calm1.at(W.died - 0.1).face('smug').nod(1);
  calm1.at(W.died + 0.6).lookAt([DOOR[0] + 0.6, 1.6, 7], { dur: 1.4 });
  raf1.at(W.getFlat - 0.55).lookAt(BALC, { dur: 1.3 }).point([BALC[0], BALC[1] + 0.9, BALC[2]], { hand: 'L', hold: 1.3 });

  // flight 4: the postman walks up the pavement to the letterbox and posts the envelope; she rides past at 100
  const post = cast.add('post', makeStickman(POSTMAN), { at: [LETTER[0] + 1.0, PV, 0.72], yaw: -Math.PI / 2, face: 'calm' });
  const env4 = envelope();
  g.add(env4);
  cast.attach(env4, -10, post.actor.sockets.handR, ENV_GRIP);
  post.at(CUT.s4 - 0.1).walkTo([LETTER[0] + 0.06, PV, 0.55], { speed: 1.6, yaw: -Math.PI / 2 - 0.25 }); // (close enough that his hand gets to the slot)
  post.at(W.envelopes - 0.3).reach([LETTER[0], LETTER[1] + 0.02, LETTER[2] + 0.02], { hand: 'R', hold: 0.55 });
  cast.attach(env4, W.wentOut + 0.05, null, { place: [LETTER[0], LETTER[1], -0.3], stage: g });
  post.at(W.turned100 - 0.1).lookAt(() => [bikeX(W.turned100 + 0.6), 1.5, BIKE_Z], { dur: 2.6 });
  post.at(W.hundred).wave({ hand: 'L', dur: 1.3, high: 0.7 }).face('happy');
  const calm4 = makeStickman(CALMENT[100]);
  bike.add(calm4.g);
  const rider = cast.add('calm4', calm4, { at: [0, 0, -0.06], yaw: 0, face: 'happy' });
  const crankA = (t) => (bikeX(t) - BIKE_X0) / BU.r / 2.2;
  rider.at(-10).ride({ seat: 0.76, bars: [BU.bars[0], BU.bars[1], BU.bars[2] + 0.06], crank: [BU.crankAt[0], BU.crankAt[1] + 0.06], r: BU.crankR, angle: crankA, lean: 0.2 });
  rider.at(W.turned100).lookAt(() => { const x = bikeX(W.riding); return [x + 2.5, 1.5, 9]; }, { dur: 3 });
  rider.at(W.hundred + 0.2).face('laugh', 0.8);

  // flight 7: the widow walks down from the cafe to the post box and posts the envelope
  const widow = cast.add('widow', makeStickman(WIDOW), { at: [-4.4, PV, 1.4], yaw: Math.PI / 2, face: 'sad' });
  const env7 = envelope();
  g.add(env7);
  cast.attach(env7, -10, widow.actor.sockets.handR, ENV_GRIP);
  widow.at(-10).carry({ hand: 'R', carry: [0.36, -0.36, 0.5] });
  const T_WALK = CUT.s7 + 0.9;
  const arrive = widow.at(T_WALK).walkTo([SLOT[0] - 0.36, PV, POST.z + 0.05], { speed: 0.8, yaw: Math.PI / 2 - 0.45 }).then.t;
  widow.at(W.sheWas - 0.2).lookAt([BALC[0], BALC[1] + 1.2, 0.6], { dur: 1.6 });
  widow.at(W.keepPaying - 0.45).reach([SLOT[0] + 0.03, SLOT[1] + 0.02, SLOT[2]], { hand: 'R', hold: 0.6 }).lookAt(SLOT, { dur: 1.0 });
  cast.attach(env7, W.keepPaying + 0.1, null, { place: [POST.x, PV + 1.0, POST.z], stage: g });
  widow.at(W.paying + 0.05).lookAt([-2.5, 1.5, 7], { dur: 2 });
  void arrive;

  // ---- effects: footfall dust, a chimney, glints on brass, the bicycle's dust ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 3, size: 0.16, color: '#c9bca6', life: 0.5, spread: 0.14, opacity: 0.25, seed: Math.round(e.t * 100) });
  for (let k = 0; k < 14; k++) { const t0 = BIKE_T0 + 0.5 + k * 0.2; dust.burst(t0, [bikeX(t0) - 0.5, 0.06, BIKE_Z], { count: 2, size: 0.22, color: '#bfb3a0', life: 0.6, spread: 0.2, opacity: 0.22, seed: 300 + k }); }
  const chim = smoke({ at: [-2.2, PV + 13.6, -3.4], rate: 3, life: 6, rise: 0.8, drift: [0.5, 0.1], size: [0.4, 2.4], color: ['#e6e0e4', '#c9c2cc'], opacity: 0.22, seed: 7 });
  g.add(chim.g);
  const stars = glint([
    { at: [LETTER[0] - 0.1, LETTER[1] + 0.05, 0.12], size: 0.35, t0: W.wentOut + 0.1 },
    { at: [DOOR[0] + 0.32, PV + 1.55, 0.14], size: 0.3, t0: W.pay + 0.6 },
    { at: (t) => [bikeX(t) + 0.47, 1.05, BIKE_Z - 0.14], size: 0.35, t0: W.riding },
  ]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); chim.update(t); stars.update(t); });

  // ---- what is shown in which flight ----
  const F1 = [CUT.s1, CUT.s2], F4 = [CUT.s4, CUT.s5], F7 = [CUT.s7, CUT.s8];
  function update(t) {
    const f1 = between(t, ...F1), f4 = between(t, ...F4), f7 = between(t, ...F7);
    xmas.visible = f7;
    lampLit.visible = f7; lamp.visible = !f7;
    bike.visible = f4;
    if (f4) {
      const x = bikeX(t);
      bike.position.set(x, 0, BIKE_Z);
      const roll = (x - BIKE_X0) / BU.r;
      for (const w of BU.wheels) w.rotation.x = roll;
      BU.crank.rotation.x = crankA(t) + Math.PI;
    }
    const show = { calm1: f1, raf1: f1, post: f4, calm4: f4, widow: f7 };
    for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
    env1.visible = f1; env4.visible = f4 && t < W.wentOut + 0.05; env7.visible = f7 && t < W.keepPaying + 0.1;
    for (const f of timed) f(t);
    cast.update(t);
  }

  // ---- the flights ----
  const shots = [
    // ONE flight, a slow push on the facade: the two at her door (the envelope changes hands on "every month") low in the
    // frame, her balcony right above them (the door is under it) high in the frame; the aim drifts up as the push lands
    { name: 'street: the lawyer pays her, just to get her flat', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN1, pace: 'push', shadow: 18,
      T: [CUT.s1, W.everyMonth + 0.2, W.died + 0.2, CUT.s2],
      pos: [[0.9, 1.5, 10.2], [0.85, 1.6, 9.2], [0.8, 1.8, 8.8], [0.8, 2.0, 8.2]],
      look: [[0.25, 1.45, 1.0], [0.3, 1.6, 1.0], [0.25, 2.4, 0.8], [0.2, 2.9, 0.6]],
      fov: [36, 35, 37, 38], focus: [9.2, 8.2, 8.0, 7.6], K: [70, 70, 80, 90], band: 0.06 },
    // ONE flight on a still frame: the postman posts the envelope at the letterbox while she rides across the picture
    // at 100 (in from the left, centred on "hundred", gone by "bicycle"); the camera only pushes in
    { name: 'street: the envelopes went out; at 100 she still rides her bicycle', from: CUT.s4, to: CUT.s5, in: 'cut', mood: SUN4, pace: 'push', shadow: 20,
      T: [CUT.s4, W.wentOut + 0.1, W.hundred + 0.3, W.riding, CUT.s5],
      pos: [[1.0, 1.55, 9.4], [1.1, 1.5, 8.6], [1.2, 1.5, 7.8], [1.25, 1.5, 7.3], [1.3, 1.5, 7.0]],
      look: [[1.5, 1.2, 0.6], [1.5, 1.2, 0.6], [1.5, 1.2, 0.8], [1.5, 1.2, 1.0], [1.5, 1.25, 1.3]],
      fov: [44, 44, 44, 42, 40], focus: [8.8, 8.0, 5.0, 5.0, 5.0], K: [60, 60, 70, 70, 70], band: 0.1 },
    // ONE flight: the Christmas lights and the wreath over her door, a push down to his widow walking up the street
    // from the left to the post box
    { name: 'street: Christmas Day 1995; his widow keeps paying', from: CUT.s7, to: CUT.s8, in: 'flash', mood: DUSK, pace: 'push', shadow: 18, hazeD: 0.006,
      T: [CUT.s7, W.y1995, W.heWas + 0.1, W.h120, W.widow, CUT.s8],
      pos: [[-0.5, 2.6, 12.4], [-0.55, 2.5, 11.4], [-0.65, 2.2, 10.2], [-0.75, 1.9, 9.0], [-0.9, 1.7, 7.6], [-1.0, 1.65, 6.9]],
      look: [[0.0, 2.9, 0.6], [-0.1, 2.7, 0.8], [-0.5, 2.0, 1.0], [-0.9, 1.6, 1.2], [-1.5, 1.3, 1.3], [-1.7, 1.25, 1.3]],
      fov: [42, 40, 38, 36, 33, 30], focus: [12.0, 11.0, 9.5, 8.0, 6.0, 5.4], K: [70, 70, 80, 80, 80, 80], band: 0.04 },
  ];

  const labels = [
    ['EVERY MONTH', { at: [GIVE[0], GIVE[1] + 1.05, GIVE[2]], from: W.everyMonth, to: W.died + 0.4, size: 0.05 }],
    ['HER FLAT', { at: [BALC[0], BALC[1] + 1.7, BALC[2] + 0.4], from: W.getFlat + 0.05, to: CUT.s2 - 0.03, size: 0.055, icon: 'tri' }],
    ['100', { at: (t) => [bikeX(t) - 0.1, 2.15, BIKE_Z], from: W.hundred, to: CUT.s5 - 0.03, size: 0.07, rim: '#f6c35a' }],
    ['25 DEC 1995', { at: [DOOR[0] + 0.6, 4.4, 1.2], from: W.christmas, to: W.heWas, size: 0.055, rim: '#ff6b5a' }],
    ['HE WAS 77', { at: [2.7, 2.7, 1.6], from: W.heWas, to: W.widow - 0.2, size: 0.05 }],
    ['SHE WAS 120', { at: [BALC[0] + 0.9, BALC[1] + 2.0, BALC[2] + 0.4], from: W.sheWas + 0.1, to: W.widow - 0.2, size: 0.05, rim: '#f6c35a' }],
  ];

  update(0);
  return { g, cast, shots, labels, update, events: () => cast.events() };
}
