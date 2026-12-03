// 060 place: THE VAT TRIBUNAL, 1991. A panelled hearing room: the bench on a dais at the back right (the chair and two
// members, seated), double doors at the back left, the tax officer by a lectern at the front right, the public benches
// at the left. The evidence trolley with the giant Jaffa Cake parks in the middle and stays there.
// Four shots:
//   hook   (CUT.a)      the trolley at rest: the giant cake on its silver tray, an ordinary one on a saucer, McVitie's
//                        counsel behind it, the baker at the push bar; a slow push across the table
//   court  (CUT.court)  the officer holds one up and counts his three points; the doors open behind him and the baker
//                        pushes the giant cake in (it lands on the camera line, in depth); the officer shrugs; the
//                        camera pushes on to the chair, who nods: on size, a biscuit
//   ruling (CUT.ruling) after a flash (later): the gavel; CAKE, NO VAT; counsel cheers, the officer sags
//   loop   (CUT.back)   back to the hook's first pose (loopBack); the place shows its state just before frame 0
// Local space: floor y = 0, back wall z = BACK, the camera at +z. Everything is a pure function of t.
import * as THREE from 'three';
import { MOOD, dir } from '@kit/toy/env.js';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, signTex, rng } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCast, makeStickman, groundMax, boxGround, ease } from '@kit/actor';
import { loopBack } from '@kit/stage/flight.js';
import {
  OFFICER, REP, BAKER, CHAIR, MEMBER_A, MEMBER_B, CART, jaffa, evidenceCart, roomShell, streetView, corridorView,
  gavel, soundBlock, nameplate, waterJug, tumbler, highChair, lectern, folder, seg, sm, lerp,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const COURT = {
  ...MOOD.ROOM, sunDir: dir(-50, 42), sun: '#fff0d8', sunI: 2.3, top: '#a89a8a', hor: '#ecd8b8', gnd: '#4a3a2e', envI: 1.1,
  haze: '#c8b49a', hazeD: 0.004, charTint: '#fff6e8', charShadow: [0.66, 0.64, 0.72], bloom: 0.5, exposure: 1.02, sat: 1.1,
};
const BACK = -4.6;
const DOOR = { x: -0.6, w: 1.3, h: 2.5 };
const DAIS = { x: 1.75, z: -3.85, w: 2.8, d: 1.3, top: 0.35 };
const DESK_Y = DAIS.top + 0.78, SEAT_Z = -4.05;
const OFC = [1.2, 0, 0.6], OFC_YAW = -0.45;
const LECT = [1.62, 0, 0.36];
const CART_AT = [-0.3, 0, -0.35], CART_YAW = -Math.PI / 2; // parked: its +x (the cake's end) toward the camera
const PUSH = CART.w / 2 + 0.08 + 0.35; // the baker stands this far behind the cart's centre
const BAKER_END = [CART_AT[0], 0, CART_AT[2] - PUSH];
const REP_END = [-0.95, 0, -0.95], REP_YAW = 0.35;
const T_IN = 24.7; // the baker sets off behind the closed doors
// where things on the parked cart are (place space)
const onCart = (lx, ly, lz) => [CART_AT[0] - lz, ly, CART_AT[2] + lx];
const CAKE = onCart(-0.12, CART.top + 0.014, 0);
const SMALL = onCart(0.36, CART.top + 0.009, 0.16);

export function buildCourt() {
  const g = new THREE.Group(), timed = [];
  const room = roomShell({
    x0: -3.0, x1: 3.6, back: BACK, front: 5.5, h: 4.0, wall: '#dccbaa', dado: '#5a3a24', floor: '#6a4a30', seed: 4,
    holes: [{ x: -2.25, w: 1.1, y0: 1.2, y1: 3.2, kind: 'window' }, { x: DOOR.x, w: DOOR.w, y0: 0, y1: DOOR.h, kind: 'door' }],
    view: streetView(5), doorView: corridorView(),
  });
  g.add(room.g);
  // tall panelling behind the bench, a sign, a clock
  const pan = F.wood('#5a3420', 31, 0.45, 0.5);
  g.add(M(rbox(3.0, 2.4, 0.08, 0.02), pan, { at: [DAIS.x, 1.2 + DAIS.top, BACK + 0.05] }));
  for (let i = 0; i < 5; i++) g.add(M(rbox(0.48, 1.7, 0.03, 0.01), F.wood('#6a4028', 32 + i, 0.45, 0.5), { at: [DAIS.x - 1.16 + i * 0.58, 1.45 + DAIS.top, BACK + 0.1] }));
  g.add(M(rbox(3.2, 0.16, 0.16, 0.02), pan, { at: [DAIS.x, 2.66 + DAIS.top, BACK + 0.1] }));
  const sign = M(new THREE.PlaneGeometry(1.7, 0.36), mapped(signTex(['VAT TRIBUNAL'], { w: 768, h: 160, bg: '#efe2c0', fg: '#3a2418', border: '#8a6a2a' }), 0.6), { at: [DAIS.x, 3.3, BACK + 0.03], cast: false });
  g.add(sign);
  room.wall(-1.9, 3.35, at(F.wallClock(0.22), 0, 0, 0), 0.02);
  // the dais and the bench
  g.add(M(rbox(DAIS.w, DAIS.top, DAIS.d, 0.02), pan, { at: [DAIS.x, DAIS.top / 2, DAIS.z] }));
  const bench = new THREE.Group();
  bench.add(M(rbox(2.6, 0.78, 0.1, 0.02), F.wood('#6a3a22', 33, 0.4, 0.5), { at: [0, 0.39, 0] }));
  bench.add(M(rbox(2.72, 0.06, 0.6, 0.02), F.wood('#5a3018', 34, 0.35, 0.5), { at: [0, 0.78, -0.24] }));
  for (let i = 0; i < 4; i++) bench.add(M(rbox(0.5, 0.5, 0.03, 0.01), F.wood('#7a4a2a', 35 + i, 0.4, 0.5), { at: [-0.9 + i * 0.6, 0.4, 0.06] }));
  bench.add(M(rbox(2.76, 0.03, 0.05, 0.008), brass(0.25), { at: [0, 0.81, 0.05] }));
  at(bench, DAIS.x, DAIS.top, -3.25); g.add(bench);
  const block = soundBlock(); at(block, DAIS.x - 0.36, DESK_Y, -3.5); g.add(block);
  g.add(at(waterJug(), DAIS.x + 0.55, DESK_Y, -3.45), at(tumbler(), DAIS.x + 0.72, DESK_Y, -3.38), at(tumbler(), DAIS.x - 0.95, DESK_Y, -3.4));
  g.add(at(F.paperStack({ w: 0.22, d: 0.3, h: 0.05, seed: 12 }), DAIS.x + 0.05, DESK_Y, -3.45, 0.1), at(F.paperStack({ w: 0.22, d: 0.3, h: 0.03, seed: 13 }), DAIS.x - 0.7, DESK_Y, -3.42, -0.2), at(F.paperStack({ w: 0.22, d: 0.3, h: 0.04, seed: 14 }), DAIS.x + 0.82, DESK_Y, -3.5, 0.15));
  g.add(at(nameplate('CHAIR'), DAIS.x, DESK_Y, -3.33), at(nameplate('MEMBER'), DAIS.x - 0.8, DESK_Y, -3.33), at(nameplate('MEMBER'), DAIS.x + 0.8, DESK_Y, -3.33));
  for (const dx of [-0.8, 0, 0.8]) g.add(at(highChair(dx ? '#5a2a22' : '#7a1e22'), DAIS.x + dx, DAIS.top, SEAT_Z - 0.02));
  // the doors: two leaves that swing in before the trolley comes through
  const leafMat = F.wood('#6a3e24', 41, 0.4, 0.5);
  const leaf = (s) => {
    const p = new THREE.Group(), l = DOOR.w / 2 - 0.02;
    p.add(M(rbox(l, DOOR.h - 0.04, 0.06, 0.01), leafMat, { at: [s * l / 2, (DOOR.h - 0.04) / 2, 0] }));
    for (const y of [0.6, 1.6]) p.add(M(rbox(l - 0.16, 0.7, 0.02, 0.01), F.wood('#7a4a2c', 42, 0.4, 0.5), { at: [s * l / 2, y, 0.035] }));
    p.add(M(cyl(0.025, 0.04, 12).rotateX(Math.PI / 2), brass(0.2), { at: [s * (l - 0.08), 1.05, 0.05] }));
    p.position.set(DOOR.x - s * (DOOR.w / 2 - 0.01), 0, BACK - 0.06);
    g.add(p);
    return p;
  };
  const leafL = leaf(1), leafR = leaf(-1);
  timed.push((t) => { const k = sm(seg(t, 24.45, 25.15)); leafL.rotation.y = -1.45 * k; leafR.rotation.y = 1.45 * k; });
  // the public benches at the left, the clerk's table, a coat stand, a radiator, a rug, lamps
  const pb = (x, z) => G(M(rbox(1.6, 0.06, 0.4, 0.01), pan, { at: [0, 0.45, 0] }), M(rbox(1.6, 0.5, 0.05, 0.01), pan, { at: [0, 0.75, -0.2] }), M(rbox(0.06, 0.45, 0.38, 0.01), pan, { at: [-0.77, 0.225, 0] }), M(rbox(0.06, 0.45, 0.38, 0.01), pan, { at: [0.77, 0.225, 0] }));
  g.add(at(pb(), -2.1, 0, 0.3, 0.5), at(pb(), -2.1, 0, 1.4, 0.5));
  const ctab = F.smallTable({ w: 1.1, d: 0.6, h: 0.76, shelf: false });
  at(ctab, -2.05, 0, -2.3, 0.4); g.add(ctab);
  ctab.add(at(F.typewriter({ seed: 3 }), 0.1, 0.76, 0), at(F.paperStack({ w: 0.22, d: 0.3, h: 0.08, seed: 15 }), -0.38, 0.76, 0.05), at(F.telephone(), 0.42, 0.76, -0.12, -0.5));
  g.add(at(F.sideChair({ seat: 0.46 }), -2.3, 0, -1.65, Math.PI + 0.4));
  g.add(at(F.coatStand({ coat: '#3a4a5a', scarf: '#c44140', hat: '#2a2a30' }), -2.75, 0, -3.9));
  room.wall(1.4, 0.45, F.radiator({ w: 1.0, h: 0.6 }), 0.06);
  g.add(at(F.rug(3.0, 2.2, { seed: 7, field: '#6a2a2a', border: '#27344f', cream: '#d9c8a2' }), 0.2, 0, -0.6));
  const lec = lectern(); at(lec, ...LECT, OFC_YAW); g.add(lec);
  g.add(at(folder('#2f4a7a', 'H.M. CUSTOMS'), LECT[0] + 0.08, lec.userData.top + 0.01, LECT[2] - 0.05, OFC_YAW + 0.1));
  for (const [x, z] of [[-1.5, 0.6], [1.0, -1.6], [1.6, 2.2]]) g.add(at(F.pendant({ drop: 0.8, r: 0.2 }), x, 4.0, z));
  g.add(at(F.bookcase({ w: 1.2, h: 2.2, d: 0.34, shelves: 5, seed: 9 }), 3.4, 0, 0.4, -Math.PI / 2));
  g.add(at(F.filingCabinet({ color: '#5a6b5c', seed: 3 }), 3.25, 0, -1.4, -Math.PI / 2));
  // potted palms by the bench
  for (const [x, z] of [[0.05, -4.2], [3.4, -2.6]]) {
    g.add(M(lathe2([[0.001, 0], [0.16, 0], [0.2, 0.36], [0.001, 0.36]]), paint('#a85a3a'), { at: [x, 0, z] }));
    const r = rng(Math.round(x * 10 + 50));
    for (let i = 0; i < 7; i++) g.add(M(new THREE.SphereGeometry(0.2, 10, 8).scale(0.4, 1.6, 0.4), paint('#3f7a4a', { roughness: 0.5 }), { at: [x + (r() - 0.5) * 0.2, 0.62, z + (r() - 0.5) * 0.2], rot: [(r() - 0.5) * 1.2, 0, (r() - 0.5) * 1.2] }));
  }

  // ---- the evidence trolley ----
  const cart = evidenceCart();
  cart.userData.floats = false;
  g.add(cart);
  const ground = groundMax(() => 0, boxGround(DAIS));
  const cast = makeCast(g, { ground });

  // the baker pushes it in; the cart rides ahead of him (place space, from his root)
  const baker = cast.add('baker', makeStickman(BAKER), { at: [DOOR.x, 0, -6.6], yaw: 0, face: 'calm' });
  baker.at(T_IN).walkTo([DOOR.x, 0, -3.9], { speed: 1.55 }).then.walkTo([BAKER_END[0], 0, BAKER_END[2]], { speed: 1.55, yaw: 0 });
  const cartPose = (t) => {
    const r = baker.rootAt(t);
    return { x: r.x + Math.sin(r.yaw) * PUSH, z: r.z + Math.cos(r.yaw) * PUSH, yaw: r.yaw - Math.PI / 2 };
  };
  const handle = (t, s) => { const p = cartPose(t), lx = -CART.w / 2 - 0.08, lz = s * 0.16, c = Math.cos(p.yaw), sn = Math.sin(p.yaw); return [p.x + lx * c + lz * sn, CART.top + 0.26, p.z - lx * sn + lz * c]; };
  baker.at(T_IN - 0.5).reach((t) => handle(t, 1), { hand: 'L', hold: 4.6 });
  baker.at(T_IN - 0.5).reach((t) => handle(t, -1), { hand: 'R', hold: 4.6 });
  baker.at(T_IN).lookAt(() => [CART_AT[0], 1.3, 3], { dur: 4.2 });
  baker.at(29.6).lookAt([2.0, 1.4, 0.6], { dur: 3.6 }).face('happy');
  baker.at(33.5).lookAt([0.6, 1.5, 3.0], { dur: 30 }).face('calm');
  baker.at(W.novat2).face('happy');
  timed.push((t) => { const p = cartPose(t); cart.position.set(p.x, 0, p.z); cart.rotation.y = p.yaw; });

  // McVitie's counsel follows the trolley in and stands at its far corner
  const rep = cast.add('rep', makeStickman(REP), { at: [DOOR.x - 0.1, 0, -7.3], yaw: 0, face: 'calm' });
  rep.at(T_IN + 0.45).walkTo([DOOR.x - 0.1, 0, -4.0], { speed: 1.6 }).then.walkTo([REP_END[0], 0, REP_END[2]], { speed: 1.6, yaw: REP_YAW });
  rep.at(28.6).lookAt([1.2, 1.5, 0.6], { dur: 2.2 }).face('smug');
  rep.at(W.now - 0.2).point(() => [CAKE[0], CAKE[1] + 0.1, CAKE[2]], { hand: 'L', hold: 1.3 }).lookAt([0.8, 1.5, 3.2], { dur: 1.3 });
  rep.at(W.shrugged).lookAt([OFC[0], 1.45, OFC[2]], { dur: 2.3 }).face('calm');
  rep.at(W.agreed).lookAt([DAIS.x, 1.5, SEAT_Z], { dur: 3 }).face('worried');
  rep.at(CUT.ruling).lookAt([DAIS.x, 1.5, SEAT_Z], { dur: 2.4 }).face('calm');
  rep.at(W.novat2 - 0.1).cheer(1.2).face('happy');
  rep.at(W.novat2 + 0.9).lookAt([0.6, 1.5, 3.0], { dur: 2 });

  // hook and loop only: the same two at the trolley, at rest (the court roles walk in later)
  const rep0 = cast.add('rep0', makeStickman(REP), { at: REP_END, yaw: REP_YAW, face: 'smug' });
  rep0.at(-10).reach([CAKE[0] - 0.25, CAKE[1] + 0.1, CAKE[2] - 0.13], { hand: 'R', hold: 30 });
  rep0.at(-10).lookAt([0.4, 1.4, 2.0], { dur: 30 });
  const baker0 = cast.add('baker0', makeStickman(BAKER), { at: BAKER_END, yaw: 0, face: 'happy' });
  baker0.at(-10).reach(handle(40, 1), { hand: 'L', hold: 30 });
  baker0.at(-10).reach(handle(40, -1), { hand: 'R', hold: 30 });
  baker0.at(-10).lookAt([0.4, 1.4, 2.0], { dur: 30 });

  // ---- the officer: one held up, three points tapped on it, put down; the shrug ----
  const officer = cast.add('officer', makeStickman(OFFICER), { at: OFC, yaw: OFC_YAW, face: 'smug' });
  const fwd = (d, side = 0) => [OFC[0] + Math.sin(OFC_YAW) * d - Math.cos(OFC_YAW) * side, OFC[2] + Math.cos(OFC_YAW) * d + Math.sin(OFC_YAW) * side];
  const held = jaffa(0.055);
  held.userData.floats = true; // in his fingers
  g.add(held);
  const LOW = (() => { const [x, z] = fwd(0.28, 0.1); return [x, 1.08, z]; })();
  const UP = (() => { const [x, z] = fwd(0.3, 0.06); return [x, 1.52, z]; })();
  const DOWN = [LECT[0] - 0.02, lec.userData.top + 0.015, LECT[2] + 0.06];
  const heldAt = (t) => {
    const u = sm(seg(t, W.held - 0.1, W.held + 0.35)), d = sm(seg(t, W.so - 0.35, W.so + 0.15));
    const p = [lerp(LOW[0], UP[0], u), lerp(LOW[1], UP[1], u), lerp(LOW[2], UP[2], u)];
    return d > 0 ? [lerp(p[0], DOWN[0], d), lerp(p[1], DOWN[1], d) + 0.1 * Math.sin(Math.PI * d), lerp(p[2], DOWN[2], d)] : p;
  };
  officer.at(-10).reach((t) => { const p = heldAt(t); return [p[0], p[1] - 0.02, p[2]]; }, { hand: 'R', hold: 10 + W.so + 0.2 });
  officer.at(-10).lookAt([1.9, 1.6, 2.9], { dur: 10 + W.held });
  officer.at(W.held - 0.1).lookAt(() => heldAt(W.held + 0.4), { dur: 1.2 });
  officer.at(W.size - 0.4).lookAt([1.6, 1.62, 2.2], { dur: 3.2 }).face('smug');
  officer.at(W.size).says(W.eaten + 0.6 - W.size);
  const tapAt = (t) => { const p = heldAt(t); return [p[0] + 0.02, p[1] - 0.05, p[2] + 0.04]; };
  officer.at(W.size - 0.35).tap(tapAt, [W.size + 0.02, W.sold + 0.02, W.eaten + 0.02], { hand: 'L', after: 0.35 });
  officer.at(W.so + 0.3).lookAt([DOOR.x, 1.4, -3.0], { dur: 4.2 }).face('think');
  officer.at(29.0).lookAt(() => [CAKE[0], CAKE[1] + 0.1, CAKE[2]], { dur: W.shrugged - 29.2 }).face('smug');
  officer.at(W.shrugged - 0.1).shrug(1.0).lookAt([0.9, 1.55, 2.6], { dur: 2.2 });
  officer.at(W.thats).says(0.95);
  officer.at(W.agreed - 0.3).lookAt([DAIS.x, 1.6, SEAT_Z], { dur: 3.2 }).face('smug');
  officer.at(CUT.ruling).lookAt([DAIS.x, 1.6, SEAT_Z], { dur: 30 }).face('worried');
  officer.at(W.novat2).face('sad');
  timed.push((t) => { held.position.set(...heldAt(t)); held.rotation.set(t < W.so ? Math.PI / 2 - 0.25 : (Math.PI / 2 - 0.25) * (1 - sm(seg(t, W.so - 0.35, W.so + 0.15))), OFC_YAW, 0); });

  // ---- the bench: the chair with the gavel, two members ----
  const chair = cast.add('chair', makeStickman(CHAIR), { at: [DAIS.x, 0, SEAT_Z], yaw: 0, face: 'calm' });
  chair.at(-10).sit({ seat: 0.46, at: [DAIS.x, DAIS.top, SEAT_Z], yaw: 0 });
  const gv = gavel(); g.add(gv);
  cast.attach(gv, -10, chair.actor.sockets.handR, 'tool');
  chair.at(-10).carry({ hand: 'R', carry: [0.3, -0.5, 0.55] });
  chair.at(-10).lookAt([OFC[0], 1.5, OFC[2]], { dur: 10 + W.so + 1 });
  chair.at(W.so + 1.2).lookAt([CART_AT[0], 1.1, CART_AT[2]], { dur: W.onsize - W.so - 1.2 }).face('think');
  chair.at(W.onsize).lookAt([0.8, 1.6, 2.4], { dur: 4 }).face('calm');
  chair.at(W.agreed - 0.1).nod(1.4);
  chair.at(CUT.ruling - 0.5).lookAt([0.6, 1.6, 2.6], { dur: 10 }).face('stern');
  chair.at(W.ruled - 0.55).hammer([block.position.x, DESK_Y + 0.12, block.position.z], { hand: 'R', times: [W.ruled, W.cakes2 + 0.45], lift: 0.5, after: 0.4 });
  chair.at(W.novat2 - 0.1).face('happy');
  const memA = cast.add('memA', makeStickman(MEMBER_A), { at: [DAIS.x - 0.8, 0, SEAT_Z], yaw: 0.15 });
  memA.at(-10).sit({ seat: 0.46, at: [DAIS.x - 0.8, DAIS.top, SEAT_Z], yaw: 0.15 });
  memA.at(-10).lookAt([OFC[0], 1.5, OFC[2]], { dur: 10 + 27 });
  memA.at(27).lookAt([CART_AT[0], 1.0, CART_AT[2]], { dur: 40 });
  const memB = cast.add('memB', makeStickman(MEMBER_B), { at: [DAIS.x + 0.8, 0, SEAT_Z], yaw: -0.2 });
  memB.at(-10).sit({ seat: 0.46, at: [DAIS.x + 0.8, DAIS.top, SEAT_Z], yaw: -0.2 });
  memB.at(-10).lookAt([OFC[0], 1.5, OFC[2]], { dur: 10 + 28 });
  memB.at(28).lookAt([CART_AT[0], 1.0, CART_AT[2]], { dur: 40 });
  // two in the public benches
  for (const [i, x, z] of [[0, -2.05, 0.38], [1, -2.2, 1.48]]) {
    const p = cast.add('pub' + i, makeStickman(i ? { costume: { kind: 'dress', color: '#3f7a8a', cardigan: '#e2a52c' }, hair: 'curly', hairColor: '#2a2024' } : { costume: { kind: 'waistcoat', vest: '#5a4a3a', shirt: '#eef0e6' }, hair: 'short', hairColor: '#4a3020', glasses: true }), { at: [x, 0, z], yaw: 0.5 });
    p.at(-10).sit({ seat: 0.48, at: [x, 0, z], yaw: 0.5 });
    p.at(-10).lookAt([OFC[0], 1.5, OFC[2]], { dur: 10 + 26 });
    p.at(26).lookAt([CART_AT[0], 1.0, CART_AT[2]], { dur: 40 });
  }

  // footfall dust (faint, on a wooden floor) and the gavel's knock
  const dust = puffs(); g.add(dust.g);
  for (const e of cast.events()) {
    if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 2, size: 0.16, color: '#c9b49a', life: 0.45, spread: 0.15, opacity: 0.18, seed: Math.round(e.t * 100) });
    if (e.kind === 'hit') dust.burst(e.t, [block.position.x, DESK_Y + 0.04, block.position.z], { count: 4, size: 0.06, spread: 0.06, life: 0.4, rise: 0.06, color: '#e8dccc', opacity: 0.4, seed: Math.round(e.t * 10) });
  }
  timed.push((t) => dust.update(t));

  // ---- the flights ----
  const open = {
    name: 'court: the giant Jaffa Cake on its trolley (hook)', from: CUT.a, to: CUT.shop, in: 'cut', mood: COURT, shadow: 9, pace: 'push',
    T: [CUT.a, CUT.shop],
    pos: [[0.32, 1.32, 1.6], [0.25, 1.3, 1.32]],
    look: [[-0.5, 1.06, -0.62], [-0.51, 1.06, -0.64]],
    fov: 36, focusOn: CAKE, K: 55, band: 0.05,
  };
  const shots = [
    open,
    // the officer and his three points, the doors behind him; the giant cake comes in along the camera line; the shrug;
    // on to the chair: on size, a biscuit
    { name: 'court: biscuit size; the giant cake comes in; the shrug; the chair agrees on size', from: CUT.court, to: CUT.bakery, in: 'whip', dir: -1, mood: COURT, shadow: 10, pace: 'push',
      T: [CUT.court, W.size, W.so, 28.6, W.now, W.thats, W.agreed + 0.3, CUT.bakery],
      pos: [[2.0, 1.62, 2.95], [1.62, 1.6, 2.2], [1.68, 1.64, 2.42], [1.35, 1.8, 3.6], [0.55, 1.62, 2.05], [0.78, 1.6, 2.55], [0.72, 1.86, 1.85], [0.8, 1.88, 1.35]],
      look: [[1.05, 1.45, 0.55], [1.0, 1.5, 0.5], [0.95, 1.45, 0.3], [-0.25, 1.1, -1.7], [-0.32, 1.0, -0.45], [0.3, 1.15, -0.1], [DAIS.x, 1.5, -4.0], [DAIS.x, 1.5, -4.0]],
      fov: [38, 34, 34, 38, 36, 42, 30, 28], focus: [2.3, 1.85, 2.05, 4.9, 2.6, 2.6, 5.5, 5.1], K: [50, 50, 55, 70, 60, 55, 70, 70], band: 0.05 },
    // the ruling: over the giant cake (near, low) to the chair and his gavel (far), a push along that line
    { name: 'court: the ruling; cake, no VAT', from: CUT.ruling, to: CUT.back, in: 'flash', mood: COURT, shadow: 10, pace: 'push',
      T: [CUT.ruling, W.ruled + 0.5, CUT.back],
      pos: [[-1.15, 1.55, 1.15], [-0.85, 1.6, 0.45], [-0.8, 1.6, 0.35]],
      look: [[1.6, 1.3, -4.0], [1.65, 1.32, -4.05], [1.65, 1.32, -4.05]],
      fov: [36, 32, 31], focusOn: [DAIS.x, 1.4, SEAT_Z], K: 60, band: 0.05 },
  ];
  shots.push(loopBack(open, CUT.back, CUT.end - 1 / 30, { lead: 0.35, name: 'loop: back to the giant cake on its trolley, frame 0' }));

  const OFF = (dx, dy) => { const [x, z] = fwd(0.1, -0.55 + dx); return [x, 1.95 + dy, z]; };
  const labels = [
    ['12 INCHES', { at: [CAKE[0], CAKE[1] + 0.32, CAKE[2] + 0.05], from: W.inches, to: CUT.shop - 0.06, size: 0.06, rim: '#f6c35a' }],
    ['BISCUIT SIZE', { at: OFF(0, 0.2), from: W.size, to: W.so - 0.1, size: 0.042, rim: '#ff6b5a', icon: 'dot' }],
    ['SOLD WITH BISCUITS', { at: OFF(0, 0.02), from: W.sold, to: W.so - 0.1, size: 0.042, rim: '#ff6b5a', icon: 'dot' }],
    ['EATEN WITH FINGERS', { at: OFF(0, -0.16), from: W.eaten, to: W.so - 0.1, size: 0.042, rim: '#ff6b5a', icon: 'dot' }],
    ['12 INCHES', { at: (t) => { const p = cartPose(t); return [p.x - 0.12 * Math.cos(p.yaw), CART.top + 0.42, p.z + 0.12 * Math.sin(p.yaw)]; }, from: W.inches2, to: W.now - 0.1, size: 0.055, rim: '#f6c35a' }],
    ['SAME RECIPE', { at: [CAKE[0], CAKE[1] + 0.36, CAKE[2]], from: W.now - 0.05, to: W.shrugged - 0.1, size: 0.05, rim: '#49d67c', icon: 'tick' }],
    ['SIZE: BISCUIT', { at: [DAIS.x, 2.25, -3.6], from: W.agreed, to: CUT.bakery - 0.06, size: 0.055, rim: '#ff6b5a', icon: 'x' }],
    ['CAKE', { at: [DAIS.x, 2.5, -3.5], from: W.cakes2, to: CUT.back - 0.06, size: 0.06, rim: '#49d67c', icon: 'tick' }],
    ['NO VAT', { at: [DAIS.x, 2.25, -3.5], from: W.novat2, to: CUT.back - 0.06, size: 0.06, rim: '#49d67c' }],
    ['GIANT CAKE: LOST', { at: [CAKE[0], CAKE[1] + 0.32, CAKE[2] + 0.05], from: W.giant, to: W.stale4 - 0.08, size: 0.05, rim: '#ff6b5a', icon: 'x' }],
    ['STALE CAKE: WON', { at: [SMALL[0], SMALL[1] + 0.18, SMALL[2]], from: W.stale4, to: CUT.end - 0.2, size: 0.05, rim: '#49d67c', icon: 'tick' }],
  ];

  return {
    g, cast, shots, labels,
    update(gt) {
      const t = gt >= CUT.back ? gt - CUT.end : gt; // the loop shot shows this place just before frame 0
      const hook = t < CUT.shop;
      const show = { rep0: hook, baker0: hook, rep: !hook, baker: !hook };
      for (const ro of cast.roles) ro.actor.g.visible = show[ro.name] ?? true;
      held.visible = t >= CUT.court - 0.5 && t < CUT.ruling;
      for (const f of timed) f(t);
      if (hook) { cart.position.set(CART_AT[0], 0, CART_AT[2]); cart.rotation.y = CART_YAW; }
      cast.update(t);
    },
  };
}

function lathe2(pts) { return new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 20); }
