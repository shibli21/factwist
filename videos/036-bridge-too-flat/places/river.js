// 036 place: the THAMES AT MAIDENHEAD, wide, at golden hour. Four visits, each its own flight:
//   CUT.s2  1830s, before the bridge: the embankments stop at the banks, a sailing barge comes down the river, the
//           railway's gentle slope (no bridge yet: the brickwork, the bridge deck and the centring are hidden)
//   CUT.s3  the bridge is built (centring tight under both arches): Brunel on the bank, wide and flat, 24 FT
//   CUT.s5  the directors on the bank look at it: the timber is still there underneath
//   CUT.s9  the last line: no centring, a train crosses, Brunel looks at us
// Everything is a pure function of t.
import * as THREE from 'three';
import { matte, mapped, brass, steel, ink, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pebbles, tufts, forestHill, tree, grassTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { makeSea, bob, wake } from '@kit/toy/water.js';
import { puffs, smoke } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeBridge, XC, HW, YS, RISE, DECK, RAIL, END, BANK, GROUND, TRACK, railY } from '../bridge.js';
import { makeBarge, rowingBoat, makeLoco, makeCoach, house, church, hut, timberStack, brickPallet, wheelbarrow, derrick, signPost, mooringPost, reeds, dimension, drawingRoll, telescope } from '../props.js';
import { BRUNEL, DIRECTORS, NAVVY } from '../people.js';
import { makeRiverSet } from '../set.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 28, 24);
const SUN_B = sunAt(MOOD.GOLDEN, 80, 26); // visit 5 looks at the directors from the bridge side: the sun from +x
const SUN_LOW = sunAt(MOOD.GOLDEN, 345, 15);
const between = (t, a, b) => t >= a && t < b;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

// the barge comes down river (+z) past where the bridge will stand
const bargeZ = (t) => 6 + 3.2 * (t - W.room);
const BARGE_X = -8;
// the train in the last flight
const trainX = (t) => -64 + 16 * (t - CUT.s9);

export function buildRiver() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ---- land, water, banks, hills, the town (shared with the other river places) ----
  const env = makeRiverSet();
  g.add(env.g);
  const sea = env.sea;

  // ---- the bridge ----
  const b = makeBridge({ centring: true });
  g.add(b.g);
  const midDeck = b.deck.children[1];

  // ---- construction site dressing (gone by the last flight? no: kept, it is only a few weeks on) ----
  const site = new THREE.Group();
  g.add(site);
  site.add(at(hut(), 58, GROUND, 18, -0.3), at(timberStack(10, 5, 2), 51, GROUND, 24, 0.2), at(timberStack(6, 4, 3), -55, GROUND, 13, -0.3));
  site.add(at(brickPallet(1), 61.5, GROUND, 12.5, 0.1), at(brickPallet(2), 63, GROUND, 13.2, 0.3), at(brickPallet(3), -60, GROUND, 9.5, 0.2), at(brickPallet(4), -61.2, GROUND, 11.0, -0.2));
  site.add(at(derrick(10), 66, GROUND, 9, 2.4), at(wheelbarrow(), 55.5, GROUND, 16.5, 0.8), at(wheelbarrow(), -58, GROUND, 15.6, -0.6));
  for (const [x, c] of [[64, '#c44140'], [64.8, '#1981a0']]) site.add(at(G(M(cyl(0.3, 0.9, 16), matte(c, 0.6), { at: [0, 0.45, 0] }), M(new THREE.TorusGeometry(0.3, 0.025, 6, 20), steel(0.4), { at: [0, 0.6, 0], rot: [Math.PI / 2, 0, 0] })), x, GROUND, 20.5)); // lime casks
  const sign = signPost(['MAIDENHEAD'], { w: 3.2, h: 1.0, post: 2.2 });
  g.add(at(sign, 51, GROUND, 27, 0.9));
  for (const [x, z] of [[-BANK + 0.6, 22], [BANK - 0.4, 34], [-BANK + 0.6, 30]]) g.add(at(mooringPost(), x, 0, z));
  const boats = [[rowingBoat('#2f6b8a'), -BANK + 2.2, 23.5, 0.15], [rowingBoat('#7a2a32'), BANK - 2.2, 35, -0.1], [rowingBoat('#2f6b3a'), -BANK + 2.4, 31, 0.05]];
  for (const [bt, x, z, ry] of boats) { at(bt, x, 0.12, z, Math.PI / 2 + ry); g.add(bt); }
  timed.push((t) => boats.forEach(([bt, x, z, ry], i) => { const o = bob(t, i + 3, 0.6); bt.position.y = 0.12 + o.y; bt.rotation.x = o.roll; }));

  // ---- the barge (before the bridge) ----
  const barge = makeBarge();
  g.add(barge);
  const bargeWake = wake({ path: (t) => [BARGE_X, 0, bargeZ(t) + 7], len: 4, width: [0.8, 4], refSpeed: 3, opacity: 0.6 });
  g.add(bargeWake.g);
  const bm = makeStickman(NAVVY[1]);
  barge.add(bm.g); // the bargeman rides in the barge's group: his position is in barge space
  const bargeman = cast.add('bargeman', bm, { at: [-5.4, barge.userData.deckY + 0.05, 0.7], yaw: Math.PI / 2 + 0.5 });
  bargeman.at(-10).reach([-6.6, barge.userData.deckY + 0.85, 0.3], { hand: 'L' });

  // ---- people ----
  // visit 2: a surveyor at the end of the embankment, and a navvy with a barrow
  const ey = railY(78) - 0.27;
  const surveyor = add('surveyor', NAVVY[0], { at: [78.5, ey, -1.2], yaw: -1.3 });
  const tripod = G(...[0, 2.1, 4.2].map((a) => M(cyl(0.025, 1.5, 6), matte('#8a6238', 0.8), { at: [Math.cos(a) * 0.22, 0.72, Math.sin(a) * 0.22], rot: [Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3] })), M(cyl(0.07, 0.4, 12), brass(0.2), { at: [0, 1.5, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(at(tripod, 77.6, ey, -1.5));
  surveyor.at(CUT.s2 - 1).lookAt([77.6, ey + 1.5, -1.5]).after(W.trains - CUT.s2 + 1).lookAt([40, 8, 0], { dur: 2 }).point([40, 8, 0], { hand: 'R', hold: 1.6 });
  const navvy = add('navvy', NAVVY[1], { at: [82, ey, 2.4], yaw: -1.2 });
  navvy.at(CUT.s2 - 1).walkTo([79.5, ey, 1.9], { speed: 0.9, yaw: -1.4 }).then.handsOnHips();
  // visit 3: Brunel on the right bank with his drawing
  const brunel = add('brunel', BRUNEL, { at: [49.2, GROUND, 14.2], yaw: 0.45, face: 'calm' });
  const roll = drawingRoll();
  g.add(roll);
  brunel.at(-10).hold(roll, { hand: 'L', grip: { pos: [0, 0, 0.02], rot: [0, 0.3, 0] }, carry: [0.4, -0.42, 0.42] });
  brunel.at(CUT.s3).lookAt([53.5, 3.0, 19.5], { dur: 1.6 }).face('smug');
  brunel.at(W.both - 0.55).turnTo(-1.75, { dur: 0.5 });
  brunel.at(W.both - 0.1).point([30, 6, 4.7], { hand: 'R', hold: 2.4 }).lookAt([30, 6, 4.7], { dur: 2.6 });
  // visit 5: three directors on the left bank; the chairman with a telescope
  const D0 = [-52, GROUND, 17.2], D1 = [-52.88, GROUND, 16.75], D2 = [-51.66, GROUND, 18.09];
  const BR1 = [-28, 5, HW]; // what they look at: the timber under the first arch
  const yawTo = (p) => Math.atan2(BR1[0] - p[0], BR1[2] - p[2]);
  const chair = add('chair', DIRECTORS[0], { at: D0, yaw: yawTo(D0), face: 'stern' });
  const d1 = add('d1', DIRECTORS[1], { at: D1, yaw: yawTo(D1) - 0.15, face: 'calm' });
  const d2 = add('d2', DIRECTORS[2], { at: D2, yaw: yawTo(D2) + 0.2, face: 'stern' });
  const scope = telescope();
  g.add(scope);
  chair.at(-10).hold(scope, { hand: 'R', grip: { pos: [0, 0.02, 0.02], rot: [0, 0, 0] }, carry: [0.38, -0.4, 0.45] });
  chair.at(W.bank - 0.3).binoculars(2.2).lookAt(BR1, { dur: 2.4 });
  chair.at(W.wanted - 0.35).lookAt([-46, 2.6, 12.5], { dur: 1.6 }).nod(2).face('smug');
  chair.at(W.wanted - 0.2).says(0.9);
  d1.at(CUT.s5).lookAt(BR1).after(W.looked - CUT.s5 + 0.2).nod(2).face('happy');
  d2.at(CUT.s5).handsOnHips().lookAt(BR1, { dur: 3 }).after(W.wanted - CUT.s5).nod(1).face('smug');
  // visit 9: Brunel on the left bank as the train crosses
  const brunel9 = add('brunel9', BRUNEL, { at: [-46.8, GROUND, 22.4], yaw: -0.25, face: 'smug' });
  brunel9.at(CUT.s9 - 1).handsOnHips().lookAt([-51.2, 2.6, 29.0]);
  brunel9.at(W.passed - 0.2).nod(2);

  // ---- the train (last flight) ----
  const train = new THREE.Group();
  g.add(train);
  const loco = makeLoco(), coaches = [makeCoach(1), makeCoach(2)];
  train.add(loco);
  coaches.forEach((c, i) => { c.position.x = -loco.userData.len - 0.6 - i * c.userData.len - c.userData.len / 2 + 1.0; train.add(c); });
  const steam = smoke({ at: [0, 0, 0], rate: 9, life: 2.4, rise: 1.6, drift: [-6, 0.4], size: [0.5, 2.6], color: ['#f4f1ee', '#dcd8dc'], opacity: 0.45, seed: 7 });
  g.add(steam.g);
  timed.push((t) => {
    const on = t >= CUT.s9;
    train.visible = steam.g.visible = on;
    if (!on) return;
    const x = trainX(t);
    train.position.set(x, railY(x), TRACK[1]);
    const d = 16 * (t - CUT.s9);
    loco.userData.roll(d);
    coaches.forEach((c) => c.userData.roll(d));
    steam.g.position.set(x + 2.4, railY(x) + 4.1, TRACK[1]);
    steam.update(t);
  });

  // ---- marks ----
  // where the track must cross: a glowing dashed line at rail height from bank to bank, drawn out from both ends
  const level = new THREE.Group(), dashes = [];
  for (let x = -END + 1; x < END; x += 3.2) { const d = M(cyl(0.12, 2.0, 8), glow('#ffd36a', 2.4), { at: [x + 1, RAIL, 0], rot: [0, 0, Math.PI / 2], cast: false }); dashes.push(d); level.add(d); }
  g.add(level);
  timed.push((t) => {
    const on = between(t, CUT.s2, CUT.s3);
    level.visible = on;
    if (!on) return;
    const k = ease((t - W.trains) / 0.9);
    for (const d of dashes) d.visible = END - Math.abs(d.position.x) < k * END;
  });
  const rise = dimension([XC[1], YS + 0.05, HW + 0.7], [XC[1], YS + RISE - 0.05, HW + 0.7], { r: 0.09, tick: 1.0 });
  g.add(rise.g);
  timed.push((t) => rise.update(between(t, CUT.s3, CUT.s4) ? ease((t - (W.twentyFour - 0.2)) / 0.35) : 0));

  // ---- dust under footfalls ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.24, color: '#b9ae9e', life: 0.55, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });

  // ---- flights ----
  const shots = [
    { name: 'river: the 1830s, a barge, the gentle slope', from: CUT.s2, to: CUT.s3, in: 'whip', mood: SUN, shadow: 90, hazeD: 0.0025,
      T: [CUT.s2, 5.6, 7.3, W.room + 0.1, W.trains + 0.2, W.slope + 0.1, CUT.s3],
      pos: [[112, 19, 7], [100, 16, 9], [58, 9, 22], [24, 4.0, 22], [24, 8, 32], [22, 13, 46], [21, 14, 50]],
      look: [[20, 5, 1], [10, 4, 3], [-4, 4.5, 8], [-7, 6.0, 7], [-14, 8, 4], [-36, 9, 0], [-40, 9, 0]],
      fov: [36, 36, 34, 36, 36, 36, 36], focus: [90, 85, 52, 32, 40, 52, 56], K: 40, band: 0.03 },
    { name: 'river: Brunel built two wide flat arches', from: CUT.s3, to: CUT.s4, in: 'flash', mood: SUN, shadow: 70, hazeD: 0.004,
      T: [CUT.s3, 12.9, W.building, W.unusually, W.each, W.twentyFour + 0.1, W.time, W.flattest + 0.2, CUT.s4],
      pos: [[54.6, 3.2, 20.6], [52.5, 3.3, 21.5], [45.5, 3.0, 21.5], [40, 2.0, 30], [34, 2.0, 29], [29.5, 3.6, 25.5], [40, 7, 40], [60, 9, 46], [78, 10, 44]],
      look: [[49.2, 2.2, 14.2], [49.0, 2.3, 14.0], [44, 3.6, 9], [18, 5, 4], [22, 5, 4.7], [23, 4.8, 4.7], [18, 5.2, 3], [8, 5.5, 1], [2, 5.4, 0]],
      fov: [30, 30, 34, 36, 34, 34, 34, 34, 34], focus: [8.6, 8.4, 20, 28, 25, 21, 40, 60, 80], K: [70, 70, 60, 50, 50, 50, 40, 40, 40], band: 0.03 },
    { name: 'river: from the bank, the timber still there', from: CUT.s5, to: CUT.s6, in: 'whip', dir: -1, mood: SUN_B, shadow: 60, hazeD: 0.004,
      T: [CUT.s5, W.looked, W.wanted - 0.2, W.wooden, W.still, CUT.s6],
      pos: [[-43.9, 2.7, 11.4], [-44.3, 2.8, 10.9], [-45.1, 3.1, 10.3], [-47, 4.0, 12.5], [-44, 4.2, 15.5], [-41, 4.0, 14.5]],
      look: [[-51.8, 2.05, 17.6], [-51.8, 2.05, 17.6], [-51.5, 2.1, 17.5], [-39, 5.0, 4], [-31, 4.6, 4.7], [-29, 4.6, 4.7]],
      fov: [32, 31, 30, 34, 34, 34], focus: [10.2, 10, 9.4, 18, 18, 17], K: [70, 70, 70, 50, 50, 50], band: 0.04 },
    { name: 'river: a train on the bridge; it had already passed its test', from: CUT.s9, to: CUT.end, in: 'whip', mood: SUN_LOW, shadow: 70, hazeD: 0.005,
      T: [CUT.s9, 57.0, CUT.end],
      pos: [[-51.5, 2.4, 29.6], [-51.2, 2.5, 29.0], [-50.8, 2.7, 28.2]],
      look: [[-40, 6.5, 10], [-40.5, 6.2, 10], [-41, 5.9, 10.5]],
      fov: [38, 37, 36], focus: [8, 7.6, 7.2], K: 45, band: 0.04 },
  ];

  const labels = [
    ['1830s', { at: (t) => [BARGE_X, 11.5, bargeZ(t)], from: W.y1830s, to: W.barges - 0.2, size: 0.07 }],
    ['BARGES NEED ROOM', { at: (t) => [BARGE_X + 1.5, 9.5, bargeZ(t)], from: W.room, to: W.trains + 0.4, size: 0.05 }],
    ['GENTLE SLOPE', { at: [-30, RAIL + 2.6, 0], from: W.slope, to: CUT.s3 - 0.05, size: 0.055, icon: 'tick' }],
    ['24 FT', { at: [XC[1] + 2.6, YS + RISE * 0.55, HW + 0.8], from: W.twentyFour, to: W.time + 0.3, size: 0.07, rim: '#ffd36a' }],
    ["WORLD'S FLATTEST", { at: [10, 15, 1], from: W.flattest, to: CUT.s4 - 0.05, size: 0.05 }],
    ["WORLD'S WIDEST", { at: [10, 12.4, 1], from: W.widest, to: CUT.s4 - 0.05, size: 0.05 }],
    ['TIMBER STILL IN', { at: [-31, 6.2, HW + 0.5], from: W.still, to: CUT.s6 - 0.05, size: 0.05, icon: 'tick' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const before = between(t, CUT.s2, CUT.s3), last = t >= CUT.s9;
      b.body.visible = midDeck.visible = !before;
      for (const c of b.centring) { c.g.visible = !before && !last; c.setDrop(0); }
      barge.visible = bargeWake.g.visible = before;
      site.visible = !last;
      if (before) {
        const z = bargeZ(t), o = bob(t, 2, 0.5);
        barge.position.set(BARGE_X, o.y - 0.1, z);
        barge.rotation.set(o.roll, -Math.PI / 2, o.pitch);
        bargeWake.update(t);
      }
      sea.update(t);
      const show = { bargeman: before, surveyor: before, navvy: before, brunel: between(t, CUT.s3, CUT.s4), chair: between(t, CUT.s5, CUT.s6), d1: between(t, CUT.s5, CUT.s6), d2: between(t, CUT.s5, CUT.s6), brunel9: last };
      for (const ro of cast.roles) ro.actor.g.visible = !!show[ro.name];
      tripod.visible = before;
      roll.visible = show.brunel;
      scope.visible = show.chair;
      for (const f of timed) f(t);
      cast.update(t);
      dust.update(t);
    },
  };
}
