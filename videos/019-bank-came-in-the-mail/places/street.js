// 019 place: MAIN STREET, VERNAL, 1916, golden afternoon. The Bank of Vernal between the post office (left) and the
// hardware store (right), all facing +z across a dirt street; the camera stands in the street (+z).
//   flight 1 (CUT.s1)  the hook: Coltharp lifts a wrapped brick from a parcel-post crate; up on the scaffold a mason
//                      sets a glossy pressed brick into the new front
//   flight 5 (CUT.s5)  crates stacked high outside the post office; a drayman adds one, the clerk shakes his head
//   flight 7 (CUT.s7)  the mail truck brings more; the front goes up course by course while the clerk watches
//   flight 9 (CUT.s9)  the finished front, bunting out; Coltharp tips his hat, the clerk puts a hand to his face
// The front's progress is a pure function of t (bankProgress). Local space: bank front at z = 0, x from -3.3 to 3.3.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, crate, drum, pebbles, tufts, forestHill, poleLine, plankTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint, smoke } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  BANK, CRATE, bankBuilding, scaffold, falseFront, boardwalk, mailCrate, crateStack, pileSpots, wrappedBrick, pressedBrick,
  hitchRail, trough, barrel, handTruck, cottonwood, sageBrush, makeMailTruck, flagPole, bunting, trowel, mortarTub, dirtTex,
  COLTHARP, CLERK, MASON, MASON2, DRAYMAN, DRIVER, smooth, clamp01, lerp, TRUCK,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 28, 30);
const SUN_LATE = sunAt(MOOD.GOLDEN, 40, 22);
const between = (t, a, b) => t >= a && t < b;
const PO_X = -8.4; // post office centre
const HOOK_BRICK = W.mail + 0.06; // the mason sets his brick into the front on 'mail' (the sound is placed here)

// how much of the pressed-brick front is laid, at any time
export function bankProgress(t) {
  if (t < CUT.s2) return 0.6; // the hook looks ahead: most of the front is up
  if (t < CUT.s7) return 0.05; // the first crates: a few courses
  if (t < CUT.s9) return lerp(0.12, 1, smooth((t - (W.still - 0.15)) / (W.up + 0.2 - (W.still - 0.15))));
  return 1;
}

export function buildStreet() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ---- ground: dusty street, stone flags in front of the bank, scatter ----
  const dirt = M(new THREE.PlaneGeometry(260, 200), mapped(dirtTex(3, [90, 70], '#b8a07c', false), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false });
  g.add(dirt);
  const road = M(new THREE.PlaneGeometry(120, 11), mapped(dirtTex(5, [16, 1.5], '#ad9470', true), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.005, 8.2], cast: false });
  g.add(road);
  const flags = canvasTex(256, 256, (c, w, h) => {
    const r = rng(4);
    c.fillStyle = '#8a8478'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = 170 + r() * 30; c.fillStyle = `rgb(${v},${v - 8},${v - 22})`; c.fillRect(x * 64 + 3, y * 64 + 3, 58, 58); }
  }, { repeat: [5, 2] });
  g.add(M(rbox(BANK.W + 0.6, 0.12, 2.6, 0.02), [matte('#8a8478'), matte('#8a8478'), mapped(flags, 0.8), matte('#8a8478'), matte('#8a8478'), matte('#8a8478')], { at: [0, 0.06, 1.3] }));
  g.add(boardwalk(-22, -3.6, 0, 2.5, 3), boardwalk(3.6, 20, 0, 2.5, 4));
  const onDirt = (x, z) => (z > 2.8 && z < 3.3) || z > 13.8 || (z < -1 && Math.abs(x) > 26);
  g.add(tufts([-40, -30, 40, 30], 2600, 8, onDirt, ['#9a9a62', '#8a8a5a', '#a8a26e', '#7a8050']));
  g.add(pebbles([-20, 2.6, 20, 14], 2400, 6, ['#8a7a68', '#9a8a76', '#6f665c', '#a89884']));
  g.add(sageBrush([-60, 15, 60, 40], 500, 3), sageBrush([-60, -40, 60, -14], 600, 5));

  // ---- the row: general store, post office, bank, hardware, hotel ----
  const bank = bankBuilding({ seed: 5 });
  g.add(bank.g);
  const po = falseFront({ w: 6.4, h: 5.8, sign: 'U.S. POST OFFICE', signColor: '#3a5f8a', base: '#d9cdb0', trim: '#f2ecdc', door: '#3a5f8a', seed: 2 });
  at(po, PO_X, 0.25, 0);
  const shops = [
    [falseFront({ w: 6.0, h: 5.2, sign: 'GENERAL STORE', signColor: '#7a3a2e', base: '#b9a27a', seed: 4 }), -15.2],
    [falseFront({ w: 6.2, h: 5.6, sign: 'HARDWARE', signColor: '#2f4a3a', base: '#c8b891', trim: '#efe6d2', seed: 6, door: '#2f4a3a' }), 7.6],
    [falseFront({ w: 7.0, h: 7.6, sign: 'COMMERCIAL HOTEL', signColor: '#5a3a5a', base: '#d6c9a8', trim: '#f4efe2', seed: 8, storeys: 2 }), 15.0],
  ];
  g.add(po);
  for (const [s, x] of shops) { at(s, x, 0.25, 0); g.add(s); }
  // behind the row: cottonwoods, a barn roof, the dry hills and the Uintas far off
  [[-11.5, -14, 10, 1], [-3, -18, 12, 2], [5.5, -16, 11, 3], [12, -20, 13, 4], [-20, -19, 12, 5], [24, -15, 10, 6]].forEach(([x, z, h, s]) => g.add(at(cottonwood(h, s), x, 0, z)));
  const hillA = forestHill({ w: 260, h: 22, d: 90, trees: 1800, seed: 3, base: '#a89272', size: 0.7 });
  at(hillA, 0, -2, -110);
  g.add(hillA);
  const mtn = new THREE.Group();
  const rk = new THREE.MeshStandardMaterial({ color: '#8f8aa0', roughness: 1, flatShading: true }), snow = new THREE.MeshStandardMaterial({ color: '#eef0f6', roughness: 0.8, flatShading: true });
  [[-90, 46, 40], [-40, 58, 46], [10, 50, 42], [60, 62, 50], [110, 48, 40], [-140, 40, 34]].forEach(([x, h, r], i) => {
    mtn.add(M(new THREE.ConeGeometry(r, h, 7), rk, { at: [x, h / 2 - 4, -200 - (i % 2) * 30], rot: [0, i, 0], cast: false }));
    mtn.add(M(new THREE.ConeGeometry(r * 0.3, h * 0.3, 7), snow, { at: [x, h - 4 - h * 0.15 + 0.3, -200 - (i % 2) * 30], rot: [0, i, 0], cast: false }));
  });
  g.add(mtn);
  // street furniture: telegraph poles, hitching rails, trough, barrels, a hand truck, crates, drums
  g.add(poleLine([-45, 0, 3.05], [45, 0, 3.05], 10, 6.8)); // no pole in front of the bank
  g.add(at(hitchRail(3.2), -14.5, 0, 3.0), at(hitchRail(3.2), 9, 0, 3.0), at(trough(), 12.4, 0, 3.2, 0.05));
  for (const [x, z, c] of [[-18.6, 1.6, '#9a6a3a'], [-18.0, 2.0, '#8a5a32'], [5.2, 1.7, '#9a6a3a'], [10.6, 1.4, '#7a5a3a']]) g.add(at(barrel({ color: c }), x, 0.25, z));
  g.add(at(drum('#3a5f8a', 0.85, 0.28), 19.2, 0.25, 1.5), at(crate(0.6, 9, '#b09060'), 18.4, 0.25, 1.8, 0.3));
  g.add(at(handTruck(), -5.9, 0.25, 1.9, 0.5));
  // the flag outside the post office
  g.add(at(flagPole(6.4), -11.8, 0.25, 2.2));
  g.add(M(rbox(1.0, 0.7, 0.06, 0.02), new THREE.MeshStandardMaterial({ map: F.labelTex(['PARCEL', 'POST'], { w: 256, h: 180, bg: '#efe6cf', fg: '#3a5f8a', border: '#3a5f8a' }), roughness: 0.6 }), { at: [PO_X + 2.1, 1.7, 0.33] }));

  // ---- the scaffold and the masons' things (gone for the finished front) ----
  const scaf = scaffold({ z: 0.82 });
  g.add(scaf);
  const tub = mortarTub(), tub2 = mortarTub();
  at(tub, -0.6, 4.33, 0.9); at(tub2, 2.6, 2.13, 0.9);
  g.add(tub, tub2);
  const deckPile = G(...[0, 1, 2, 3, 4, 5].map((i) => at(pressedBrick(), 2.55 + (i % 3) * 0.32, 4.36 + Math.floor(i / 3) * 0.1, 0.95, 0)));
  g.add(deckPile);
  const loose = G(...[0, 1, 2, 3].map((i) => at(wrappedBrick(), -2.2 + i * 0.34, 2.16, 0.95, 0.05 * i)));
  g.add(loose);
  const scraps = G(...[0, 1, 2, 3, 4].map((i) => at(F.crumple(0.07, i + 3), [-1.4, 0.4, 3.1, 1.2, -2.6][i], 0.18, [2.1, 2.5, 2.2, 1.6, 2.4][i])));
  g.add(scraps);
  const finishing = [scaf, tub, tub2, deckPile, loose];

  // ---- crates: an open one at the hook, the big stacks outside the post office, the bunting ----
  const hookCrate = mailCrate({ open: true, seed: 2, lean: true });
  at(hookCrate, 2.55, 0.12, 2.45, -0.25);
  g.add(hookCrate);
  const hookCrate2 = mailCrate({ seed: 4 });
  at(hookCrate2, 3.3, 0.12, 2.0, 0.3);
  const hookCrate3 = at(mailCrate({ seed: 5 }), 3.22, 0.12 + CRATE[1], 2.02, 0.2);
  g.add(hookCrate2, hookCrate3);
  const stackSpots = [
    ...pileSpots([PO_X - 1.6, 0.25, 1.0], 4, 2, 6, { seed: 1, taper: 0.3 }),
    ...pileSpots([PO_X + 1.9, 0.25, 1.1], 3, 2, 5, { seed: 2, taper: 0.2 }),
    ...pileSpots([PO_X - 0.2, 0, 4.0], 6, 3, 4, { seed: 3, taper: 0.6, yaw: 0.05 }),
    ...pileSpots([-4.6, 0, 3.6], 3, 2, 3, { seed: 4, yaw: -0.2 }),
  ];
  const stacks = crateStack(stackSpots, { seed: 1 });
  g.add(stacks.g);
  const flagsOut = G(bunting(BANK.W, 3.35, 0.36, 3));
  g.add(flagsOut);

  // ---- the mail truck that brings more (flight 7) ----
  const truck = makeMailTruck({ seed: 3 });
  g.add(truck);
  const TR_STOP = W.came + 0.35, TR_X0 = 5.5, TR_X1 = -7.8, TR_Z = 6.4;
  const truckX = (t) => {
    const T = TR_STOP - CUT.s7, u = clamp01((t - CUT.s7) / T);
    return TR_X0 + (TR_X1 - TR_X0) * (1 - (1 - u) * (1 - u));
  };
  timed.push((t) => {
    truck.visible = between(t, CUT.s7, CUT.s9);
    if (!truck.visible) return;
    const x = truckX(t);
    truck.position.set(x, 0, TR_Z);
    truck.rotation.y = Math.PI;
    truck.userData.roll(TR_X0 - x);
  });
  const exhaust = smoke({ at: (b) => [truckX(b) + 2.9, 0.5, TR_Z - 0.5], rate: 9, life: 1.6, rise: 0.4, drift: [0.3, 0.1], size: [0.15, 0.9], color: ['#9a96a0', '#c9c4cc'], opacity: 0.35, from: CUT.s7, to: CUT.s9, seed: 3 });
  g.add(exhaust.g);

  // ================= people =================
  // Coltharp: the hook, and the finished front
  const col = add('coltharp', COLTHARP, { at: [1.85, 0.12, 2.35], yaw: 0.55, face: 'calm' });
  const held = wrappedBrick();
  g.add(held);
  held.position.set(2.5, 0.12 + CRATE[1] + 0.08, 2.5); // resting on top of the open crate's bricks
  held.rotation.y = -0.25;
  col.at(-1).lookAt([5.0, 1.8, 9.0], { dur: Infinity }); // at us while he lifts it
  col.at(0.0).pickUp(held, { hand: 'L', grip: { pos: [0, 0, 0.04], rot: [0, 0.2, 0] }, carry: [0.3, -0.12, 0.62] });
  col.at(0.1).face('smug');
  col.at(W.bricks + 0.1).point([1.2, 5.2, 0.4], { hand: 'R', hold: 1.4 }).lookAt([1.6, 5.0, 0.6], { dur: 1.4 });
  // the finished front (flight 9): by the door, he tips his hat to us
  col.at(CUT.s9).stand({ at: [-0.95, 0.12, 2.05], yaw: 0.2 }).face('happy');
  col.at(CUT.s9 + 0.2).lookAt([0.5, 1.6, 9]);
  col.at(W.post3 + 0.1).wave({ hand: 'R', dur: 1.3, high: 0.95 });

  // two masons on the scaffold: one sets the hook's brick, both tap with trowels while the front goes up
  const m1 = add('m1', MASON, { at: [-1.45, 2.13, 0.62], yaw: -1.05, face: 'stern' });
  const m2 = add('m2', MASON2, { at: [1.75, 4.33, 0.62], yaw: 1.05, face: 'calm' });
  const tr1 = trowel(), tr2 = trowel(), brick = pressedBrick();
  g.add(tr1, tr2, brick);
  cast.attach(tr1, -10, m1.actor.sockets.handR, { pos: [0, 0, 0.02], rot: [1.2, 0, 0] });
  cast.attach(tr2, CUT.s7 - 1, m2.actor.sockets.handL, { pos: [0, 0, 0.02], rot: [1.2, 0, 0] });
  // the hook's brick: from the pile on the deck to the next spot in the course
  const v = bank.veneer;
  const kHook = bankProgress(0), top = v.topAt(kHook);
  let iHook = Math.round(kHook * v.N);
  for (let i = iHook; i < Math.min(v.N, iHook + 60); i++) { const s = v.spot(i); if (s[0] > 1.45 && s[0] < 2.6 && s[1] > top - 0.06) { iHook = i; break; } }
  const SPOT = v.spot(iHook);
  brick.position.set(2.55, 4.36 + 0.1, 0.95);
  m2.at(-1).lookAt([2.6, 4.4, 0.95], { dur: 1.0 });
  m2.at(0.55).pickUp(brick, { hand: 'L', grip: { pos: [0, -0.02, 0.05], rot: [0, 0, 0] } });
  m2.at(1.0).lookAt([SPOT[0], SPOT[1], 0.1], { dur: 2 });
  m2.at(HOOK_BRICK - 0.36).putDown(brick, [SPOT[0], SPOT[1], SPOT[2]], { hand: 'L', rot: [0, 0, 0] });
  m1.at(-1).lookAt([-2.0, 2.6, 0.1], { dur: 4 });
  m1.at(0.2).hammer([-2.0, 2.65, 0.16], { times: [0.6, 1.1, 1.6, 2.1], hand: 'R', lift: 0.3 });
  // flight 7: both tap at the courses while they climb past
  const TAPS7 = Array.from({ length: 12 }, (_, i) => W.still + 0.1 + i * 0.48);
  m1.at(CUT.s7).lookAt([-2.0, 2.8, 0.1]);
  m1.at(CUT.s7 + 0.1).hammer([-2.0, 2.75, 0.16], { times: TAPS7, hand: 'R', lift: 0.3 });
  m2.at(CUT.s7).lookAt([2.2, 4.9, 0.1]);
  m2.at(CUT.s7 + 0.1).hammer([2.2, 4.85, 0.16], { times: TAPS7.map((x) => x + 0.24), hand: 'L', lift: 0.3 });

  // the clerk: outside his post office, at the stacks (5), watching the front (7), at the end (9)
  const clerk = add('clerk', CLERK, { at: [PO_X + 0.3, 0.25, 2.25], yaw: 0.35, face: 'deadpan' });
  clerk.at(CUT.s5 - 1).handsOnHips().lookAt([PO_X - 0.4, 1.8, 4.6], { dur: 1.5 });
  clerk.at(W.stacked - 0.1).shakeHead(2).lookAt([PO_X + 5, 1.6, 11], { dur: 1.5 }).face('deadpan');
  clerk.at(CUT.s7).stand({ at: [-3.0, 0, 5.0], yaw: 0.15 }).face('wide');
  clerk.at(CUT.s7 + 0.05).handsOnHips().lookAt([-7.0, 1.7, 6.4], { dur: Infinity }); // follows the truck to the left
  clerk.at(W.watch).face('shock').lookAt([-3.0, 2.0, 11.8], { dur: Infinity });
  clerk.at(W.brick2).lookAt([-3.0, 2.0, 11.8], { dur: Infinity }).face('shock'); // and turns to us: look at that
  clerk.at(CUT.s9).stand({ at: [-2.9, 0.12, 2.3], yaw: 0.5 }).face('deadpan');
  clerk.at(CUT.s9 + 0.05).lookAt(col, { dur: 1.2 });
  clerk.at(W.deliver - 0.6).facepalm(1.6);

  // the drayman brings one more crate to the stack (flight 5)
  // he comes in from the left along the front of the street pile (face to the camera) and sets it on the corner
  const TOP4 = pileSpots([PO_X - 0.2, 0, 4.0], 6, 3, 4, { seed: 3, taper: 0.6, yaw: 0.05 });
  const topSpot = TOP4[TOP4.length - 1];
  const dray = add('dray', DRAYMAN, { at: [PO_X - 3.6, 0, 5.75], yaw: 1.5, face: 'calm' });
  const one = mailCrate({ seed: 6 });
  g.add(one);
  cast.attach(one, -10, dray.actor.sockets.handL, { pos: [-0.16, 0.08, 0.2], rot: [0, -0.2, 0] });
  dray.at(-10).carry({ hand: 'L', carry: [0.05, -0.1, 0.72] });
  dray.at(CUT.s5 - 0.9).walkTo([topSpot[0] + 0.15, 0, topSpot[2] + 0.95], { speed: 1.5, yaw: 1.2 });
  dray.at(W.stacked - 0.36).putDown(one, [topSpot[0], topSpot[1] + CRATE[1] + 0.004, topSpot[2]], { hand: 'L' });
  dray.at(W.stacked + 0.1).lookAt([PO_X + 5, 1.6, 11], { dur: 1 }).face('smug');

  // the truck's driver (flight 7), in his seat
  const drv = makeStickman(DRIVER);
  truck.add(drv.g);
  const driver = cast.add('driver', drv, { at: truck.userData.seat, yaw: Math.PI / 2, face: 'happy' });
  driver.at(-10).sit({ seat: 0.42 }).reach([truck.userData.wheel[0], truck.userData.wheel[1] + 0.12, truck.userData.wheel[2] + 0.12], { hand: 'R' });
  driver.at(-10).lookAt([3, 1.8, 0.4]);
  driver.at(TR_STOP).lookAt([6, 1.6, 3.0], { dur: 2 });

  // ---- effects ----
  const DUST = '#c9b598';
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step' && e.who !== 'driver') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.22, color: DUST, life: 0.55, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
  for (const tt of TAPS7) for (const [x, y] of [[-2.0, 2.75], [2.2, 4.85]]) dust.burst(tt + (x > 0 ? 0.24 : 0), [x, y, 0.2], { count: 2, size: 0.12, color: '#d8d0c2', life: 0.4, spread: 0.12, opacity: 0.45, seed: Math.round(tt * 37 + x) });
  dust.burst(HOOK_BRICK + 0.02, [SPOT[0], SPOT[1], 0.2], { count: 4, size: 0.14, color: '#d8d0c2', life: 0.5, spread: 0.16, opacity: 0.5, seed: 12 });
  // the truck's wheels kick dust as it rolls in, and a cloud when it stops
  for (let k = 0; k < 14; k++) { const tt = CUT.s7 + k * 0.1; if (tt < TR_STOP) dust.burst(tt, [truckX(tt) + 1.6, 0.15, TR_Z + 0.9], { count: 2, size: 0.6, color: DUST, life: 1.0, spread: 0.5, opacity: 0.35 * (1 - k / 16), seed: 60 + k }); }
  dust.burst(TR_STOP, [TR_X1 + 1.4, 0.2, TR_Z + 0.4], { count: 6, size: 0.9, color: DUST, life: 1.3, spread: 1.1, opacity: 0.35, seed: 88 });
  dust.burst(W.stacked, [topSpot[0], topSpot[1] + CRATE[1] + 0.1, topSpot[2] + 0.1], { count: 4, size: 0.3, color: DUST, life: 0.7, spread: 0.4, opacity: 0.35, seed: 91 });
  const stars = glint([
    { at: [SPOT[0] + 0.1, SPOT[1] + 0.05, 0.16], size: 0.45, t0: HOOK_BRICK + 0.15 },
    { at: [1.2, 1.55, 0.2], size: 0.5, t0: W.post3 + 0.2 },
    { at: [0, 7.75, 0.2], size: 0.8, t0: W.bank2 - 0.1 },
  ]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); exhaust.update(t); });

  // ---- flights ----
  const shots = [
    // ONE flight: Coltharp lifts a wrapped brick from the crate, then up to the mason setting a pressed brick in the front
    { name: 'street: he built the front of his bank out of bricks that came in the mail', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 22,
      T: [CUT.s1, W.bricks, HOOK_BRICK, CUT.s2],
      pos: [[4.4, 1.6, 14.6], [4.1, 1.9, 12.4], [3.6, 2.6, 10.4], [3.4, 3.0, 9.4]],
      look: [[1.9, 2.6, 1.4], [1.9, 2.9, 1.2], [1.8, 3.3, 0.9], [1.8, 3.4, 0.8]],
      fov: [46, 44, 40, 38], focus: [14.0, 11.8, 9.9, 8.9], K: [60, 70, 80, 80], pace: 'push', band: 0.12 },
    // ONE flight: along the street pile outside the post office as the drayman sets one more on top
    { name: 'street: the crates stacked outside', from: CUT.s5, to: CUT.s6, in: 'whip', dir: 1, mood: SUN, shadow: 26,
      T: [CUT.s5, W.stacked, CUT.s6],
      pos: [[PO_X + 5.0, 1.4, 12.6], [PO_X + 4.9, 2.2, 12.0], [PO_X + 4.8, 2.8, 11.8]],
      look: [[PO_X - 0.4, 1.3, 3.8], [PO_X - 0.3, 1.6, 3.6], [PO_X - 0.4, 2.0, 3.2]],
      fov: [36, 37, 38], focus: [10.4, 9.8, 9.8], K: 100, pace: 'push', band: 0.04 },
    // ONE flight: the truck pulls in past the stacks, then round to the clerk with the front rising behind him
    { name: 'street: still the crates came, and the front went up', from: CUT.s7, to: CUT.s8, in: 'whip', dir: -1, mood: SUN_LATE, shadow: 30,
      T: [CUT.s7, W.came + 0.3, W.tons, W.clerk2, W.up, CUT.s8],
      pos: [[-3.0, 2.3, 20.0], [-3.0, 2.3, 18.2], [-3.0, 2.2, 16.2], [-3.0, 2.1, 14.0], [-3.0, 2.0, 12.6], [-3.0, 2.0, 11.8]],
      look: [[-3.0, 2.6, 3.0], [-3.0, 2.7, 2.6], [-3.0, 2.8, 2.2], [-3.0, 2.9, 1.9], [-3.0, 3.0, 1.7], [-3.0, 3.0, 1.6]],
      fov: [36, 36, 36, 36, 36, 36], focus: [17, 15.6, 14, 12, 10.7, 10.2], K: 90, pace: 'push', band: 0.05 },
    // ONE flight: Coltharp at his finished front tips his hat, then out to the whole bank
    { name: 'street: the Post Office had paid to deliver a bank', from: CUT.s9, to: CUT.end, in: 'whip', dir: 1, mood: SUN_LATE, shadow: 26,
      T: [CUT.s9, W.deliver, CUT.end],
      pos: [[0.3, 1.8, 7.2], [0.0, 2.6, 13.5], [-0.3, 3.4, 19.5]],
      look: [[-1.2, 2.4, 0.8], [-1.2, 2.4, 0.8], [-1.2, 2.4, 0.8]],
      fov: [34, 38, 42], focus: [6.8, 13.2, 19.4], K: [100, 120, 130], pace: 'push', band: 0.04 },
  ];
  const labels = [
    ['BY PARCEL POST', { at: [2.9, 0.95, 2.4], from: W.bricks + 0.2, to: CUT.s2 - 0.05, icon: 'tick', size: 0.05 }],
    ['MORE THAN 37 TONS', { at: [-4.6, 2.6, 3.6], from: W.thirtySeven, to: W.clerk2 - 0.15, size: 0.055, rim: '#f6c35a' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const k = bankProgress(t);
      bank.setProgress(k);
      if (t < CUT.s2) bank.veneer.setCount(iHook + (t >= HOOK_BRICK ? 1 : 0)); // the hook's course: the mason's brick goes in on its time
      brick.visible = !(t >= HOOK_BRICK && t < CUT.s2) && t < CUT.s2;
      const done = t >= CUT.s9;
      for (const o of finishing) o.visible = !done;
      flagsOut.visible = done;
      scraps.visible = !done;
      hookCrate.visible = hookCrate2.visible = hookCrate3.visible = t < CUT.s2;
      held.visible = t < CUT.s2;
      stacks.setCount(t < CUT.s2 ? 0 : t < CUT.s9 ? stackSpots.length : 0);
      one.visible = between(t, CUT.s5, CUT.s7 + 0.0) || between(t, CUT.s7, CUT.s9);
      const vis = {
        coltharp: t < CUT.s2 || t >= CUT.s9, m1: t < CUT.s2 || between(t, CUT.s7, CUT.s9), m2: t < CUT.s2 || between(t, CUT.s7, CUT.s9),
        clerk: t >= CUT.s5, dray: between(t, CUT.s5, CUT.s7), driver: between(t, CUT.s7, CUT.s9),
      };
      for (const r of cast.roles) r.actor.g.visible = !!vis[r.name];
      tr2.visible = t >= CUT.s7 && t < CUT.s9;
      for (const f of timed) f(t);
      cast.update(t);
    },
    events: () => cast.events(),
    HOOK_BRICK, TR_STOP,
  };
}
