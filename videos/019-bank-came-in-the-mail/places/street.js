// 019 v2 place: MAIN STREET, VERNAL, 1916, in a saturated Ricks day (MOOD.R_DAY). The Bank of Vernal between the post
// office (left) and the hardware store (right), all facing +z across a dirt street; the camera stands in the street.
// Four visits, each one take (the time jumps between them, so the world changes off screen):
//   hook   (CUT.hook)    a parcel-post crate huge in the foreground; Coltharp lifts a paper-wrapped brick out of an
//                        open crate ("bricks"); the camera cranes up to the half-laid pressed-brick front, where a mason
//                        sets a brick ("bank ... mail")
//   piled  (CUT.piled)   the stacks outside the post office; a mail carrier sets one more crate on a pile ("piled");
//                        the clerk shakes his head at the door; up to the U.S. POST OFFICE sign ("post office")
//   coming (CUT.coming)  the U.S. MAIL truck whooshes in with more ("kept coming"); the clerk watches the bank's front
//                        rise course by course behind him ("front go up") and turns to us: "How is this cheaper than freight?"
//   payoff (CUT.payoff)  the finished front, bunting out; the clerk goes purple and steams on "paid"; back to the whole bank
// Local space: bank front at z = 0, x from -3.3 to 3.3; the street at z > 2.8. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, drum, crate as plainCrate, pebbles, tufts, forestHill, poleLine, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { groundMax, boxGround } from '@kit/actor/ground.js';
import {
  BANK, CRATE, TRUCK, bankBuilding, scaffold, falseFront, boardwalk, mailCrate, crateStack, pileSpots, wrappedBrick, pressedBrick,
  hitchRail, trough, barrel, handTruck, cottonwood, sageBrush, makeMailTruck, flagPole, bunting, mortarTub, dirtTex,
  COLTHARP, CLERK, MASON, MASON2, DRAYMAN, DRIVER, smooth, clamp01, lerp, HEAVY,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const DAY = sunAt(MOOD.R_DAY, 32, 40); // a high sun from the camera's right, on the fronts and the faces
const PO_X = -8.4; // the post office's centre
const visit = (t) => (t < CUT.office ? 'hook' : t < CUT.coming ? 'piled' : t < CUT.payoff ? 'coming' : 'payoff');

// how much of the pressed-brick front is laid
export function bankProgress(t) {
  if (t < CUT.office) return 0.4; // the hook looks ahead: the front is going up
  if (t < CUT.coming) return 0.1; // the first crates: a few courses
  if (t < CUT.payoff) return lerp(0.1, 1, smooth((t - (W.watched - 0.1)) / (W.up + 0.15 - (W.watched - 0.1))));
  return 1;
}

// what people stand on: the dirt street, the stone flags in front of the bank, the boardwalks
export const ground = groundMax(
  boxGround({ x: 0, z: 1.3, w: BANK.W + 0.6, d: 2.6, top: 0.12, base: 0 }),
  boxGround({ x: (-22 - 3.6) / 2, z: 1.25, w: 22 - 3.6, d: 2.5, top: 0.25, base: 0 }),
  boxGround({ x: (3.6 + 20) / 2, z: 1.25, w: 20 - 3.6, d: 2.5, top: 0.25, base: 0 }),
);

// a chalk slate leaning on a crate: words in the world
function slate(lines, w = 0.62, h = 0.46) {
  const tex = canvasTex(512, Math.round((512 * h) / w), (c, W2, H2) => {
    c.fillStyle = '#7a4a2a'; c.fillRect(0, 0, W2, H2);
    c.fillStyle = '#22302c'; c.fillRect(22, 22, W2 - 44, H2 - 44);
    c.fillStyle = '#f4f0e2'; c.textAlign = 'center'; c.textBaseline = 'middle';
    lines.forEach(([t, s], i) => { c.font = `${s * W2}px ${F.CHALK}`; c.fillText(t, W2 / 2, H2 * (0.34 + i * 0.36)); });
  });
  return M(rbox(w, h, 0.03, 0.01), [matte('#7a4a2a'), matte('#7a4a2a'), matte('#7a4a2a'), matte('#7a4a2a'), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), matte('#7a4a2a')]);
}

export function buildStreet() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g, { ground });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ---- ground: a warm orange dirt street, the stone flags, boardwalks, scatter ----
  g.add(M(new THREE.PlaneGeometry(260, 200), mapped(dirtTex(3, [90, 70], '#e0a467', false), 0.95), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(120, 11), mapped(dirtTex(5, [16, 1.5], '#d69a5c', true), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.005, 8.2], cast: false }));
  const flags = canvasTex(256, 256, (c, w, h) => {
    const r = rng(4);
    c.fillStyle = '#9a8a78'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = 200 + r() * 30; c.fillStyle = `rgb(${v},${v - 18},${v - 50})`; c.fillRect(x * 64 + 3, y * 64 + 3, 58, 58); }
  }, { repeat: [5, 2] });
  const flagSide = matte('#a8987e');
  g.add(M(rbox(BANK.W + 0.6, 0.12, 2.6, 0.02), [flagSide, flagSide, mapped(flags, 0.8), flagSide, flagSide, flagSide], { at: [0, 0.06, 1.3] }));
  g.add(boardwalk(-22, -3.6, 0, 2.5, 3), boardwalk(3.6, 20, 0, 2.5, 4));
  const offStreet = (x, z) => (z > 2.8 && z < 3.3) || z > 13.8 || (z < -1 && Math.abs(x) > 26);
  g.add(tufts([-40, -30, 40, 30], 2600, 8, offStreet, ['#8fb04a', '#7aa040', '#a8c25a', '#6a9038']));
  g.add(pebbles([-20, 2.6, 20, 14], 2400, 6, ['#b0805a', '#c8946a', '#8a6448', '#d8aa80']));
  g.add(sageBrush([-60, 15, 60, 40], 500, 3), sageBrush([-60, -40, 60, -14], 600, 5));

  // ---- the row: barber, general store, post office, bank, hardware, hotel (saturated toy paint) ----
  const bank = bankBuilding({ seed: 5 });
  g.add(bank.g);
  const po = falseFront({ w: 6.4, h: 5.8, sign: 'U.S. POST OFFICE', signColor: '#1e3a9e', base: '#5fb4ec', trim: '#fff4dc', door: '#1e3a9e', seed: 2 });
  at(po, PO_X, 0.25, 0);
  g.add(po);
  const shops = [
    [falseFront({ w: 5.4, h: 5.0, sign: 'BARBER', signColor: '#7a2a8a', base: '#c88ae0', trim: '#fff4dc', door: '#7a2a8a', seed: 9 }), -21.0],
    [falseFront({ w: 6.0, h: 5.2, sign: 'GENERAL STORE', signColor: '#c8322a', base: '#f6b83a', trim: '#fff4dc', door: '#c8322a', seed: 4 }), -15.2],
    [falseFront({ w: 6.2, h: 5.6, sign: 'HARDWARE', signColor: '#14603e', base: '#5ec27a', trim: '#fff4dc', seed: 6, door: '#14603e' }), 7.6],
    [falseFront({ w: 7.0, h: 7.6, sign: 'COMMERCIAL HOTEL', signColor: '#8a2a5a', base: '#ff8a6a', trim: '#fff4dc', seed: 8, storeys: 2, door: '#8a2a5a' }), 15.0],
  ];
  for (const [s, x] of shops) { at(s, x, 0.25, 0); g.add(s); }
  // behind the row: cottonwoods, the dry orange hills and the purple Uintas far off
  [[-11.5, -14, 10, 1], [-3, -18, 12, 2], [5.5, -16, 11, 3], [12, -20, 13, 4], [-20, -19, 12, 5], [24, -15, 10, 6]].forEach(([x, z, h, s]) => g.add(at(cottonwood(h, s), x, 0, z)));
  const hillA = forestHill({ w: 260, h: 22, d: 90, trees: 1800, seed: 3, base: '#d98f4a', size: 0.7 });
  at(hillA, 0, -2, -110);
  g.add(hillA);
  const rk = new THREE.MeshStandardMaterial({ color: '#7d6ec4', roughness: 1, flatShading: true }), snow = new THREE.MeshStandardMaterial({ color: '#f4f6ff', roughness: 0.8, flatShading: true });
  [[-90, 46, 40], [-40, 58, 46], [10, 50, 42], [60, 62, 50], [110, 48, 40], [-140, 40, 34]].forEach(([x, h, r], i) => {
    g.add(M(new THREE.ConeGeometry(r, h, 7), rk, { at: [x, h / 2 - 4, -200 - (i % 2) * 30], rot: [0, i, 0], cast: false }));
    g.add(M(new THREE.ConeGeometry(r * 0.3, h * 0.3, 7), snow, { at: [x, h - 4 - h * 0.15 + 0.3, -200 - (i % 2) * 30], rot: [0, i, 0], cast: false }));
  });
  // street furniture: telegraph poles (none in front of the bank), rails, a trough, barrels, a hand truck, drums
  g.add(poleLine([-45, 0, 3.05], [45, 0, 3.05], 10, 6.8));
  g.add(at(hitchRail(3.2), -14.5, 0, 3.0), at(hitchRail(3.2), 9, 0, 3.0), at(trough(), 12.4, 0, 3.2, 0.05));
  for (const [x, z, c] of [[-18.6, 1.6, '#c8322a'], [-18.0, 2.0, '#2a6fd0'], [5.2, 1.7, '#f2b53a'], [10.6, 1.4, '#c8322a']]) g.add(at(barrel({ color: c }), x, 0.25, z));
  g.add(at(drum('#2a6fd0', 0.85, 0.28), 19.2, 0.25, 1.5), at(plainCrate(0.6, 9, '#d8a060'), 18.4, 0.25, 1.8, 0.3));
  g.add(at(handTruck(), -4.6, 0.25, 1.9, 0.5));
  g.add(at(flagPole(6.4), -11.8, 0.25, 2.2));
  const ppBoard = M(rbox(1.0, 0.7, 0.06, 0.02), new THREE.MeshStandardMaterial({ map: F.labelTex(['PARCEL', 'POST'], { w: 256, h: 180, bg: '#fff4dc', fg: '#1e3a9e', border: '#1e3a9e' }), roughness: 0.6 }), { at: [PO_X + 2.1, 1.7, 0.33] });
  ppBoard.userData.floats = true; // (screwed to the front)
  g.add(ppBoard);
  const mailbox = G(M(rbox(0.42, 0.5, 0.36, 0.08), paint('#2a5fd0'), { at: [0, 1.15, 0] }), M(cyl(0.05, 0.9, 8), paint('#1e2a6e'), { at: [0, 0.45, 0] }), M(rbox(0.3, 0.03, 0.04, 0.01), matte('#1e1c22'), { at: [0, 1.25, 0.19] }));
  g.add(at(mailbox, PO_X + 3.6, 0.25, 2.2));

  // ---- the scaffold, the mortar tubs and the masons' bricks (all gone for the finished front) ----
  const scaf = scaffold({ z: 0.82 });
  g.add(scaf);
  const tub = at(mortarTub(), 2.6, 4.33, 0.95), tub2 = at(mortarTub(), -2.6, 2.13, 1.05);
  g.add(tub, tub2);
  const deckPile = G(...[0, 1, 2, 3, 4, 5].map((i) => at(pressedBrick(), 1.9 + (i % 3) * 0.32, 2.18 + Math.floor(i / 3) * 0.1, 1.15, 0)));
  g.add(deckPile);
  const finishing = [scaf, tub, tub2, deckPile];

  // ---- the crates: piles outside the post office, the hook's stack and slate, the empties at the end ----
  const piles = [
    ...pileSpots([PO_X - 1.75, 0.25, 0.9], 3, 2, 5, { seed: 1, taper: 0.3 }),
    ...pileSpots([PO_X + 2.05, 0.25, 1.0], 3, 2, 4, { seed: 2, taper: 0.2 }),
    ...pileSpots([PO_X + 0.4, 0, 4.6], 5, 2, 3, { seed: 3 }),
    ...pileSpots([-5.4, 0, 3.9], 3, 2, 3, { seed: 4, yaw: -0.2 }),
  ];
  const stacks = crateStack(piles, { seed: 1 });
  g.add(stacks.g);
  const stackCount = { hook: Math.round(piles.length * 0.32), piled: piles.length, coming: piles.length, payoff: 0 };
  // the hook: Coltharp's stack (two closed crates, an open one on top), the foreground crate, the chalk slate
  const COL_AT = [1.7, 0, 3.9], COL_YAW = 0.3;
  const side = [Math.cos(COL_YAW), -Math.sin(COL_YAW)], fwd = [Math.sin(COL_YAW), Math.cos(COL_YAW)];
  const CS = [COL_AT[0] + side[0] * 0.7 + fwd[0] * 0.1, COL_AT[2] + side[1] * 0.7 + fwd[1] * 0.1]; // (on his left, within the arm's reach)
  const hookStack = G(at(mailCrate({ seed: 4 }), 0, 0, 0), at(mailCrate({ seed: 5 }), 0, CRATE[1] + 0.004, 0, 0.04));
  const openCrate = mailCrate({ open: true, seed: 2 });
  at(openCrate, 0, 2 * (CRATE[1] + 0.004), 0, -0.03);
  hookStack.add(openCrate);
  at(hookStack, CS[0], 0, CS[1], COL_YAW);
  g.add(hookStack);
  const slot = openCrate.children.find((o) => o.userData.brick === 0); // (the brick on his side)
  slot.visible = false; // (the brick he lifts is a loose one in its place)
  hookStack.updateMatrixWorld(true);
  const slotW = slot.getWorldPosition(new THREE.Vector3()).sub(g.position);
  const lifted = wrappedBrick();
  lifted.position.copy(slotW);
  lifted.rotation.set(0, Math.PI / 2 + COL_YAW, Math.PI / 2);
  g.add(lifted);
  const fgCrate = at(mailCrate({ seed: 7 }), 3.05, 0, 6.55, -0.12);
  g.add(fgCrate);
  const tons = slate([['37 TONS', 0.2], ['BY PARCEL POST', 0.11]]);
  // (hung flat on the front of the middle crate, high enough that its words sit above the captions in the first second)
  tons.position.set(CS[0] + fwd[0] * (CRATE[2] / 2 + 0.025), 0.6, CS[1] + fwd[1] * (CRATE[2] / 2 + 0.025));
  tons.rotation.set(0, COL_YAW, 0);
  tons.userData.floats = true; // (on a nail in the crate)
  g.add(tons);
  // the payoff: empties left in the street, lids off
  const empties = G(at(mailCrate({ open: true, seed: 6, lean: true }), 3.3, 0, 6.2, -0.4), at(mailCrate({ open: true, seed: 8 }), -3.2, 0, 6.6, 0.5));
  for (const c of empties.children) c.children.forEach((o) => { if (o.userData.brick !== undefined) o.visible = false; });
  g.add(empties);
  const flagsOut = G(bunting(BANK.W, 3.35, 0.36, 3)); // (under the band: the BANK OF VERNAL panel above stays clear)
  g.add(flagsOut);

  // ---- the U.S. MAIL truck that brings more (coming) ----
  const truck = makeMailTruck({ color: '#d8342a', seed: 3 });
  g.add(truck);
  const TR_T0 = CUT.coming, TR_STOP = W.coming + 0.25, TR_X0 = 3.0, TR_X1 = -8.6, TR_Z = 6.4;
  const truckX = (t) => { const u = clamp01((t - TR_T0) / (TR_STOP - TR_T0)); return TR_X0 + (TR_X1 - TR_X0) * (1 - (1 - u) * (1 - u)); };
  const carrier = new THREE.Group();
  carrier.position.set(truck.userData.seat[0] + 0.1, truck.userData.seat[1], truck.userData.seat[2]); // (forward on the cushion: the shins clear the seat box)
  truck.add(carrier);
  const tcast = makeCast(carrier);
  const drv = tcast.add('driver', makeStickman(DRIVER), { at: [0, 0, 0], yaw: Math.PI / 2, face: 'happy' });
  drv.at(-10).sit({ seat: 0.45 });
  drv.at(-10).reach([0.3, 0.74, 0.12], { hand: 'R' });
  drv.at(-10).reach([0.3, 0.74, -0.08], { hand: 'L' });
  drv.at(-10).lookAt([3, 1.0, 0]);
  drv.at(TR_STOP - 0.1).lookAt([-1.5, 0.9, 3.2], { dur: 0.5 }).face('smug');

  // ================= people =================
  // Coltharp: the hook (he lifts a wrapped brick out of the open crate), the payoff (hands on hips at his finished front)
  const col = add('coltharp', COLTHARP, { at: COL_AT, yaw: COL_YAW, face: 'calm' });
  col.at(-10).lookAt(lifted, { dur: Infinity });
  col.at(W.tons + 0.05).pickUp(lifted, { hand: 'L', dur: 0.45, grip: { pos: [0, 0, 0.05], rot: [0, 0, 0] }, carry: [0.42, 0.12, 0.85] }); // (held out at his side, under his face)
  col.at(W.bricks - 0.15).lookAt([2.8, 1.0, 6.8], { dur: 0.4 }).face('smug');
  col.at(CUT.office).stand({ at: [1.5, 0, 3.75], yaw: -0.15 });
  col.at(CUT.office + 0.01).handsOnHips();
  col.at(CUT.payoff - 0.4).lookAt([0.3, 1.4, 8.0], { dur: 0.3 }).face('smug');
  col.at(W.deliver).nod(1);
  // the clerk: at his door (piled), in the street watching the front (coming), beaten (payoff)
  const clerk = add('clerk', CLERK, { at: [PO_X + 0.3, 0.25, 1.75], yaw: 0.25, face: 'deadpan' });
  clerk.at(-10).lookAt([PO_X + 2.2, 1.0, 4.6], { dur: Infinity });
  clerk.at(W.crates).face('stern');
  clerk.at(W.outside - 0.15).shakeHead(2);
  clerk.at(CUT.coming).stand({ at: [-4.6, 0, 3.3], yaw: 1.25 });
  clerk.at(CUT.coming + 0.01).lookAt([-6.5, 1.2, 6.4], { dur: 0.2 }).face('stern');
  clerk.at(W.crates2 + 0.1).walkTo([-2.2, 0, 4.2], { speed: 1.7, yaw: 0.35 });
  clerk.at(W.crates2 + 0.15).lookAt([0.5, 1.4, 9.0], { dur: 0.3 }); // (where he walks, toward us)
  clerk.at(W.clerk2).lookAt([-0.8, 4.2, 8.0], { dur: 0.4 }).face('worried'); // (he faces us and looks up: the front rises behind him)
  clerk.at(W.front).lookAt([-0.4, 6.5, 7.5], { dur: 0.7 }).face('shock');
  clerk.at(W.how - 0.25).turnTo(0.1, { dur: 0.3 });
  clerk.at(W.how - 0.25).lookAt([-1.9, 1.4, 8.0], { dur: 0.3 }).face('worried');
  clerk.at(W.how).says(W.freight2 + 0.3 - W.how);
  clerk.at(W.cheaper).gag('sweat', { dur: 1.0 });
  clerk.at(W.how + 0.1).shrug(1.1);
  clerk.at(CUT.payoff).stand({ at: [-1.25, 0, 3.95], yaw: 0.2 });
  clerk.at(CUT.payoff + 0.01).lookAt([0.3, 1.5, 8.0], { dur: 0.2 }).face('worried');
  clerk.at(W.paid - 0.3).lookAt([0.1, 1.5, 7.2], { dur: 0.25 });
  const RAGE = CUT.end - W.paid + 0.5; // (past the last frame, so the fade-outs never start: held to the end)
  clerk.at(W.paid).face('angry').gag('purple', { dur: RAGE }).gag('steam', { dur: RAGE }).gag('tremble', { dur: RAGE });
  // the mail carrier who sets one more crate on a pile (piled); he waits by the general store otherwise
  const carry = mailCrate({ seed: 9 });
  carry.userData.floats = true; // (carried, then set on a pile of instanced crates, which the check's ray does not count)
  g.add(carry);
  const DR_PUT = [PO_X + 0.4 + 1.32, 3 * (CRATE[1] + 0.004), 4.6]; // (on top of the street pile's end column, over both rows)
  const dray = add('carrier', DRAYMAN, { at: [-14.2, 0.25, 1.4], yaw: 0.3, face: 'calm' });
  dray.at(CUT.piled).stand({ at: [PO_X + 3.1, 0, 5.0], yaw: -Math.PI / 2 - 0.3 });
  dray.at(CUT.piled).hold(carry, { hand: 'R', grip: { pos: [0.08, -0.1, 0.12], rot: [0, 0, 0] }, carry: [0.05, -0.22, 0.72] });
  dray.at(CUT.piled + 0.05).walkTo([PO_X + 2.3, 0, 4.6], { speed: 1.5, yaw: -Math.PI / 2 }).face('happy');
  dray.at(W.piled - 0.3).putDown(carry, DR_PUT, { hand: 'R', rot: [0, 0.05, 0], dur: 0.3 });
  dray.at(W.piled + 0.3).lookAt([PO_X - 1.6, 1.0, 8.6], { dur: 0.4 }).face('smug');
  dray.at(W.piled + 0.45).walkTo([PO_X + 5.2, 0, 6.2], { speed: 1.8 }); // (off to the right, out of the frame, for the next load)
  dray.at(CUT.road).stand({ at: [-14.2, 0.25, 1.4], yaw: 0.3 });
  // the masons on the scaffold: one sets a brick on "mail" (hook); both lay the front as it rises (coming)
  const v = bank.veneer, k0 = bankProgress(0), i0 = Math.round(k0 * v.N);
  const spot = v.spot(i0);
  const deck = spot[1] < 3.3 ? 2.13 : 4.33;
  const m1x = Math.max(-0.95, Math.min(0.95, spot[0] - 0.42));
  const mason = add('mason', MASON, { at: [m1x, deck, 0.5], yaw: Math.PI / 2, face: 'calm', ground: () => deck });
  const mason2 = add('mason2', MASON2, { at: [2.45, 2.13, 0.5], yaw: -Math.PI / 2, face: 'happy', ground: () => 2.13 });
  const setBrick = pressedBrick();
  g.add(setBrick);
  mason.at(-10).hold(setBrick, { hand: 'L', grip: { pos: [0, 0, 0.05], rot: [0, 0, 0] }, carry: [0.2, 0.0, 0.7] });
  mason.at(-10).lookAt([spot[0], spot[1], spot[2]], { dur: Infinity });
  mason.at(W.bank).putDown(setBrick, spot, { hand: 'L', rot: [0, 0, 0], dur: W.mail - W.bank - 0.02 });
  mason.at(W.mail + 0.25).lookAt([2.6, 1.0, 7.8], { dur: 0.4 }).face('happy');
  mason2.at(0.3).hammer([2.3, 3.15, 0.24], { hand: 'R', hits: 6, rate: 2.2 }); // (the hook: taps his course down while the other sets a brick)
  mason.at(CUT.coming).hammer([m1x + 0.2, deck + 1.05, 0.24], { hand: 'L', hits: 8, rate: 3 });
  mason2.at(CUT.coming).hammer([2.3, 3.15, 0.24], { hand: 'R', hits: 8, rate: 2.6 });
  mason2.at(W.up).lookAt([-1.0, 1.2, 9.6], { dur: 0.4 });

  // ---- effects ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of [...cast.events()]) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.24, color: '#e8b888', life: 0.55, spread: 0.2, opacity: 0.32, seed: Math.round(e.t * 100) });
  dust.burst(W.piled + 0.02, [DR_PUT[0], DR_PUT[1] + 0.02, DR_PUT[2] + 0.2], { count: 5, size: 0.24, color: '#f2d6b0', life: 0.6, spread: 0.3, opacity: 0.4, seed: 9 });
  // the truck's dust trail as it brakes, and the puff when it stops
  for (let k = 0; k < 8; k++) { const tt = TR_T0 + k * 0.12; if (tt < TR_STOP) dust.burst(tt, [truckX(tt) + 2.2, 0.15, TR_Z + 0.8], { count: 3, size: 0.6, color: '#e8b888', life: 0.9, spread: 0.5, opacity: 0.38, seed: 30 + k }); }
  dust.burst(TR_STOP, [TR_X1 + 1.5, 0.2, TR_Z + 0.9], { count: 8, size: 0.8, color: '#e8b888', life: 1.1, spread: 1.0, opacity: 0.45, seed: 41 });
  const stars = glint([
    { at: () => lifted.getWorldPosition(new THREE.Vector3()).sub(g.position).toArray(), size: 0.3, t0: W.bricks + 0.05 },
    { at: [spot[0], spot[1] + 0.06, spot[2] + 0.08], size: 0.45, t0: W.mail + 0.04 },
    { at: [0, 7.8, 0.3], size: 0.7, t0: W.up + 0.15 },
  ]);
  g.add(stars.g);

  timed.push((t) => {
    const vs = visit(t);
    bank.setProgress(bankProgress(t));
    stacks.setCount(stackCount[vs]);
    for (const o of finishing) o.visible = vs !== 'payoff';
    mason.actor.g.visible = mason2.actor.g.visible = vs === 'hook' || vs === 'coming';
    dray.actor.g.visible = vs === 'piled';
    hookStack.visible = tons.visible = fgCrate.visible = vs === 'hook';
    lifted.visible = vs === 'hook';
    setBrick.visible = vs === 'hook';
    carry.visible = vs === 'piled';
    empties.visible = flagsOut.visible = vs === 'payoff';
    truck.visible = vs === 'coming';
    if (truck.visible) {
      const x = truckX(t);
      truck.position.set(x, 0, TR_Z);
      truck.rotation.y = Math.PI;
      truck.userData.roll(TR_X0 - x);
    }
    dust.update(t); stars.update(t);
  });

  // ---- the takes (the travelling camera: each lands on its words and travels between them) ----
  const shots = [
    // HOOK: low behind a parcel-post crate, Coltharp lifts a wrapped brick ("bricks"); a crane up and back to the
    // half-laid front, where the mason sets a glossy brick ("bank", "mail")
    { name: 'street: 37 tons of bricks sent to his bank by mail', from: CUT.hook, to: CUT.office, in: 'cut', mood: DAY, shadow: 22,
      T: [0, W.bricks, W.mail - 0.1, CUT.office],
      pos: [[3.35, 0.55, 8.1], [2.85, 0.95, 6.75], [2.7, 2.5, 10.2], [2.62, 2.6, 10.35]],
      look: [[2.15, 0.95, 4.0], [2.0, 1.2, 3.9], [0.5, 3.2, 0.4], [0.45, 3.25, 0.4]],
      fov: [50, 42, 46, 46], focus: [4.4, 3.1, 10.2, 10.3], K: [40, 70, 30, 30], band: 0.05, pace: 'push', drift: 0.04 },
    // PILED: low along the street past the piles, the carrier sets one more on top ("piled"), up past the clerk at
    // the door ("outside") to the U.S. POST OFFICE sign ("post office")
    { name: 'street: still, crates piled up outside the post office', from: CUT.piled, to: CUT.road, in: 'dissolve', mood: DAY, shadow: 22,
      T: [CUT.piled, W.piled + 0.1, W.outside + 0.1, W.post + 0.15, CUT.road],
      pos: [[PO_X - 3.2, 0.6, 10.4], [PO_X - 1.8, 0.95, 8.7], [PO_X - 1.0, 1.5, 8.9], [PO_X - 0.5, 2.3, 9.5], [PO_X - 0.45, 2.35, 9.4]],
      look: [[PO_X + 1.0, 0.95, 4.6], [PO_X + 1.75, 1.1, 4.6], [PO_X + 0.3, 2.0, 1.8], [PO_X, 3.9, 0.4], [PO_X, 3.95, 0.4]],
      fov: [50, 44, 44, 46, 46], focus: [7.8, 6.0, 7.2, 9.1, 9.0], K: [40, 60, 60, 40, 40], band: 0.05, pace: 'push', drift: 0.04 },
    // COMING: the truck whooshes in past the lens and stops ("kept coming"); on to the clerk ("clerk"), up the
    // rising front behind him ("front", "up"), and in as he turns to us and asks his question
    { name: 'street: the crates kept coming; the front goes up; how is this cheaper than freight?', from: CUT.coming, to: CUT.crow, in: 'dissolve', mood: DAY, shadow: 24,
      T: [CUT.coming, W.coming, W.clerk2 + 0.1, W.front + 0.05, W.up + 0.15, W.how + 0.2, CUT.crow],
      pos: [[1.6, 0.75, 12.2], [-1.0, 0.95, 11.8], [-1.2, 1.2, 10.6], [-0.9, 0.85, 11.2], [-0.9, 0.88, 10.9], [-1.9, 1.35, 8.0], [-1.95, 1.38, 7.6]],
      look: [[-2.0, 1.4, 7.5], [-7.4, 1.5, 7.5], [-2.4, 1.5, 4.2], [-1.3, 3.0, 1.5], [-1.3, 3.2, 1.5], [-2.2, 1.5, 4.2], [-2.2, 1.5, 4.2]],
      fov: [50, 46, 42, 50, 50, 42, 42], focus: [6.5, 7.3, 6.5, 7.0, 6.8, 3.8, 3.4], K: [40, 50, 70, 40, 40, 80, 90], band: 0.05, pace: 'push', drift: 0.04 },
    // PAYOFF: on the clerk as he goes purple ("paid"), then back and low to the whole finished bank ("bank")
    { name: 'street: the Post Office had paid to deliver a bank', from: CUT.payoff, to: CUT.end, in: 'dissolve', mood: DAY, shadow: 26,
      T: [CUT.payoff, W.paid + 0.05, W.bank4, CUT.end],
      pos: [[0.4, 1.45, 8.2], [-0.15, 1.5, 7.3], [0.4, 0.75, 13.4], [0.4, 0.74, 13.6]],
      look: [[-1.0, 1.4, 3.9], [-1.15, 1.55, 3.95], [0.0, 2.7, 0.2], [0.0, 2.72, 0.2]], // (low, so the two of them sit above the captions)
      fov: [42, 40, 50, 50], focus: [4.4, 3.4, 13.2, 13.4], K: [70, 90, 30, 30], band: 0.05, pace: 'push', drift: 0.04 },
  ];
  return {
    g, cast, casts: [cast, tcast], shots,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
      if (truck.visible) tcast.update(t);
    },
    events: () => cast.events(),
  };
}
