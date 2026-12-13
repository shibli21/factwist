// 051 place: ALONG. HMS Speedy at the origin, bow +x, with El Gamo: astern in the hook, abeam for the odds, closing on
// Speedy's +z side and then pressed against it for the rest. The two hulls ride one swell (group PR); the Gamo's own
// people (gcast) stand on her group, so they move with her while she closes. Seven visits:
//   hook      CUT.hook..froze       the gun slate (US 14 / THEM 32) in front, Cochrane at the wheel, the giant broadside
//                                   astern; on "steered" he heaves the wheel round and the Gamo swings across the sea
//   odds      CUT.odds..flag        high and wide: the Gamo crowded with red caps beside tiny Speedy (300+ MEN, 54 MEN)
//   approach  CUT.approach..fire    low over the water through Speedy's rigging: the officer at the Gamo's rail holds
//                                   his men's fire, the giant closes, and slams against Speedy (his hat pops off)
//   over      CUT.over..reveal      on Speedy's deck: the gun crews duck as the balls go through the sails over their
//                                   heads, look up at the holes, and grin
//   crazier   CUT.crazier..pirates  Cochrane at the foot of the boarding ladder grins and waves every man up it
//   doctor    CUT.doctor..flagdown  the empty deck: only the little surgeon at the wheel, looking about him, gulping
//   final     CUT.final..end        the doctor at the wheel, the winners cheering behind him on the Gamo's quarterdeck,
//                                   her ensign staff bare; a push onto the doctor, who salutes and gives the wheel a spin
// Everything is a pure function of t.
import * as THREE from 'three';
import { matte } from '@kit/toy/mat.js';
import { M, pipe, rbox } from '@kit/toy/parts.js';
import { puffs, smoke } from '@kit/toy/fx.js';
import { bob } from '@kit/toy/water.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { groundMax, boxGround } from '@kit/actor/ground.js';
import { makeSpeedy, makeGamo, cloth, usFlagTex, redEnsignTex, spainFlagTex, sootPot, SP, GA } from '../ships.js';
import { seaSet } from '../seaset.js';
import { COCHRANE, DOCTOR, TAR, SPANISH, OFFICER, NOON, SMOKY, sunAt, soot, slateEasel, surgeonChest, boardingLadder, tiny, visitOf, seg, smooth, linstock, deckGround } from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const VISITS = [['hook', CUT.hook], ['odds', CUT.odds], ['approach', CUT.approach], ['over', CUT.over], ['crazier', CUT.crazier], ['doctor', CUT.doctor], ['final', CUT.final]];
export const GX = 2, GZ = 9.1; // the Gamo alongside, relative to Speedy
const SLAM = W.slammed + 0.1;
const OFF = 13; // how far further off the Gamo is when the approach shot opens

export function buildAlong() {
  const g = new THREE.Group(), timed = [];
  const sea = seaSet({ sea: { color: '#1a7fae', chop: 0.7, rough: 0.2 }, coast: [-260, -820], face: 0.25, boats: [[-180, -300, 0.4], [120, -420, -0.3], [-420, -520, 1.2]], birds: [-6, 6, 4], seed: 2 });
  g.add(sea.g);
  timed.push(sea.update);

  const PR = new THREE.Group();
  g.add(PR);
  const sp = makeSpeedy({ propped: true, skylight: false });
  PR.add(sp);
  const ga = makeGamo();
  PR.add(ga);
  const S = sp.userData, Gm = ga.userData;
  const yD = (x, z = 0) => S.deckAt(x, z);
  const WH = SP.WHEEL, yW = yD(WH), hub = [WH + 0.22, yW + 0.82, 0];

  // ---- where the Gamo lies, per visit ----
  const HOOK_AT = [-44, 0, 0.5];
  const gamoPose = (t, v) => {
    if (v === 'hook') {
      const a = 0.17 * ease(seg(t, W.steered + 0.15, W.steered + 1.9)), rx = HOOK_AT[0] - WH, rz = HOOK_AT[2];
      return [WH + rx * Math.cos(a) + rz * Math.sin(a), -rx * Math.sin(a) + rz * Math.cos(a), Math.PI / 2 + a];
    }
    if (v === 'odds') return [6, 36, 0];
    if (v === 'approach' && t < SLAM) { const k = seg(t, CUT.approach - 0.4, SLAM); return [GX, GZ + OFF * (1 - Math.pow(k, 1.6)), 0]; }
    return [GX, GZ, 0];
  };

  // ---- the tangle: lines from Speedy's yardarms caught in the Gamo's shrouds once she is alongside ----
  const tangle = new THREE.Group();
  for (const [x, y, x2, y2] of [[SP.FORE + 0.25, yD(SP.FORE) + 14 * 0.42, SP.FORE - 1.2, 6.4], [SP.MAIN + 0.25, yD(SP.MAIN) + 15.2 * 0.42, SP.MAIN + 1.4, 6.0], [SP.MAIN + 0.25, yD(SP.MAIN) + 15.2 * 0.66, SP.MAIN - 0.4, 8.2]]) {
    tangle.add(M(pipe([[x, y, 4.4], [(x + x2) / 2, Math.min(y, y2) - 0.5, 5.2], [x2, y2, GZ - Gm.sideZ(x2 - GX) + 0.5]], 0.03, 5, 12), matte('#2a2228', 0.7), { cast: false }));
  }
  tangle.traverse((o) => { o.userData.floats = true; });
  PR.add(tangle);

  // ---- flags: Speedy shows American colours on the way in, her own red ensign once she fights; the Gamo's Spanish
  // ensign until it is torn down (the final shows her staff bare) ----
  const usF = cloth(usFlagTex(), { w: 1.7, h: 0.95, seed: 3 }), reF = cloth(redEnsignTex(), { w: 1.7, h: 0.85, seed: 4 });
  for (const f of [usF, reF]) { f.rotation.y = Math.PI; f.position.set(S.ensign.x - 0.02, S.ensign.y1 - 0.5, 0); sp.add(f); }
  const gEns = cloth(spainFlagTex(), { w: 2.6, h: 1.6, seed: 5 });
  gEns.position.set(Gm.ensign.x, Gm.ensign.y1 - 0.8, 0);
  gEns.rotation.y = Math.PI;
  ga.add(gEns);
  timed.push((t) => { usF.userData.update(t, 1); reF.userData.update(t + 1, 1); gEns.userData.update(t + 3, 1); });

  // ---- the Gamo's near (-z) broadside: run out and depressed as far as it goes ----
  const GUN_ELEV = -0.09;
  for (const gun of Gm.guns.neg) gun.userData.elev(GUN_ELEV);
  // steps inboard of her near rail between the guns, so the men at the rail look over it
  const STEPS = [-9, -7, -5, -3, -1].map((x) => x - 1); // between the gun ports (ports at odd x)
  const QSTEPS = [-14, -16, -18]; // on the quarterdeck (the final's winners)
  const stepH = 0.36, stepZ = -(GA.B / 2 - 0.62), sZ = (x) => -(Gm.sideZ(x) - 0.62);
  const gaDeckLocal = deckGround(Gm.deckMesh, ga); // (measured while the Gamo still sits at her own origin)
  const stepTopAt = (x) => gaDeckLocal(x, sZ(x)) + stepH;
  for (const x of [...STEPS, ...QSTEPS]) ga.add(M(rbox(0.95, stepH + 0.06, 0.55, 0.03), matte('#8a5a34', 0.7), { at: [x, stepTopAt(x) - (stepH + 0.06) / 2, sZ(x)] }));
  const stepG = groundMax(...[...STEPS, ...QSTEPS].map((x) => boxGround({ x, z: sZ(x), w: 0.95, d: 0.55, top: stepTopAt(x) })));

  // ---- the stand-in crowds (far-off sailors): the Gamo's rails lined, men in her rigging; a few on Speedy ----
  const crowd = new THREE.Group(), r0 = (i) => ((i * 7919) % 97) / 97;
  for (let i = 0; i < 46; i++) {
    const s = i % 2 ? 1 : -1, lx = -16 + (Math.floor(i / 2) % 23) * 1.42 + r0(i) * 0.4;
    if (s < 0 && lx > -11 && lx < 1) continue; // (the real men stand there)
    const m = tiny(100 + i, '#d8262e');
    const z = s * (Gm.sideZ(lx) - 0.55 - (r0(i + 3) < 0.35 ? 0.8 : 0));
    m.position.set(lx, Gm.deckAt(lx, z) + (Math.abs(z) > Gm.sideZ(lx) - 1 ? 0.3 : 0), z);
    m.rotation.y = s < 0 ? Math.PI : 0;
    crowd.add(m);
  }
  for (let i = 0; i < 14; i++) { // up the shrouds
    const sp2 = Gm.spars[i % 3], k = 0.25 + 0.5 * r0(i + 11), s = i % 2 ? 1 : -1;
    const m = tiny(200 + i, '#d8262e');
    m.position.set(sp2.x - 1.2 + r0(i) * 1.6, Gm.deckAt(sp2.x) + 1.4 + k * 9, s * (Gm.sideZ(sp2.x) - 0.4 - k * 3.2));
    m.rotation.y = s < 0 ? Math.PI : 0;
    m.userData.floats = true;
    crowd.add(m);
  }
  ga.add(crowd);
  const spTiny = new THREE.Group();
  for (let i = 0; i < 9; i++) { const lx = -6 + i * 1.55, z = (i % 2 ? 1 : -1) * (0.7 + r0(i) * 1.3); const m = tiny(300 + i, '#1f2240'); m.position.set(lx, yD(lx, z), z); m.rotation.y = 1.2 * (i % 2 ? 1 : -1); spTiny.add(m); }
  sp.add(spTiny);
  // sooty boarders standing on the Gamo's deck in the final (far off)
  const winners = new THREE.Group();
  for (let i = 0; i < 12; i++) { const lx = -15 + i * 2.3, z = -(Gm.sideZ(lx) - 1.6 - (i % 3) * 1.1); const m = tiny(400 + i, '#1f2240', { sooty: true }); m.position.set(lx, Gm.deckAt(lx, z), z); m.rotation.y = Math.PI + 0.3; winners.add(m); }
  ga.add(winners);

  // ---- the boarding ladder (staging), the soot pot, the slate, the surgeon's chest ----
  const lad = boardingLadder(yD, { GX, GZ, sideZ: Gm.sideZ, deckAt: Gm.deckAt }, { BX: -4.0, Z0: -0.6 });
  sp.add(lad.g);
  const pot = sootPot(); pot.position.set(-5.6, yD(-5.6, 1.15), 1.15); sp.add(pot);
  const easel = slateEasel(); easel.position.set(-6.15, yD(-6.15, -0.05), -0.05); sp.add(easel);
  const chest = surgeonChest(); chest.position.set(-7.0, yD(-7.0, -1.5), -1.5); chest.rotation.y = 0.3; sp.add(chest);

  // ---- people on Speedy (and, for the boarders, the Gamo's deck alongside) ----
  // the decks as they are drawn (rays straight down onto the deck meshes, in the cast's own space)
  const deckSp = deckGround(S.deckMesh, PR);
  const deckGaPR = deckGround(Gm.deckMesh, PR);
  const cast = makeCast(PR, { ground: groundMax(deckSp, deckGaPR, lad.ground) });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  // the wheel: a spoke-handle on the rim at angle phi (rim in the y-z plane, at x = hub[0])
  const wheelAngle = (t) => {
    let a = 0.06 * Math.sin(t * 0.7);
    a += 6.5 * (1 - Math.pow(1 - seg(t, W.steered + 0.05, W.steered + 2.6), 2.4)) * (t < CUT.froze + 1 ? 1 : 0);
    a += 4.5 * (1 - Math.pow(1 - seg(t, W.steered2 + 0.02, W.steered2 + 1.8), 2.4)) * (t > CUT.final ? 1 : 0);
    return a;
  };
  const rim = (phi, r = 0.5) => (t) => { const a = phi + wheelAngle(t); return [hub[0] - 0.09, hub[1] + r * Math.sin(a), -r * Math.cos(a)]; }; // (just on the near side of the rim)

  // Cochrane: at the wheel (hook, odds, approach, over); at the foot of the ladder (crazier)
  const HELM = [WH - 0.1, yW, -0.68], HELMYAW = 1.38;
  const coc = cast.add('cochrane', makeStickman(COCHRANE), { at: HELM, yaw: HELMYAW, face: 'stern', contact: false }); // (no contact solver: his hand rides the wheel's rim)
  coc.at(-10).reach(rim(0.45), { hand: 'R', hold: W.steered + 0.25 + 10 });
  coc.at(-10).lookAt([-3.6, yW + 1.4, 0.0], { dur: 0.1 }).face('stern');
  coc.at(W.they32 - 0.1).face('smug');
  coc.at(W.steered - 0.12).face('happy');
  coc.at(W.steered + 0.6).face('smug');
  coc.at(W.steered + 0.35).reach(rim(2.3), { hand: 'R', hold: 30 }); // (back on the wheel once it has spun)
  // approach and over: at the wheel, watching the Gamo come in, then up at his sails as the shot goes over
  coc.at(CUT.approach - 1).lookAt([0, 4.4, 6], { dur: 0.3 }).face('stern');
  coc.at(W.balls).lookAt([1, 11, -0.5], { dur: 0.6 }).face('wide');
  coc.at(W.heads).lookAt([8, 3.6, 1.5], { dur: 0.6 }).face('smug');
  // crazier: at the foot of the ladder, turned to the lens; grins; waves the men up
  const CZ = [-5.0, yD(-5.0, -2.45), -2.45], CZYAW = 2.35, CAM11 = [-2.6, yD(-2.6) + 2.2, -6.6];
  coc.at(CUT.crazier - 3).stand({ at: CZ, yaw: CZYAW });
  coc.at(CUT.crazier - 3).lookAt(CAM11, { dur: 0.2 }).face('smug');
  coc.at(W.crazier - 0.1).face('happy');
  coc.at(W.crazier + 0.1).nod(1);
  coc.at(W.sent - 0.1).point([lad.BX, lad.Y1 + 0.6, lad.Z1], { hand: 'R', hold: CUT.pirates - W.sent + 0.4 }).face('happy');
  coc.at(W.across + 0.1).lookAt(CAM11, { dur: 0.5 }).face('smug');

  // the gun crews at the propped guns on the Gamo's side (+z): profile to the bow camera
  const CREW = [[2.2, 1], [-2.2, 3], [-6.6, 4]].map(([px, k], i) => {
    const r = add('crew' + i, TAR(k), { at: [px + 0.78, yD(px, 1.5), 1.5], yaw: Math.PI * 0.62, face: 'calm' });
    r.at(-10).reach([px + 0.17, yD(px) + 0.74, 1.88], { hand: 'R', hold: W.balls - 0.15 + 10 });
    r.at(-10).lookAt([px + 1, 4.8, 5], { dur: 0.1 }).face('stern');
    r.at(W.balls - 0.06 + i * 0.05).coverEars(0.75, { face: 'shock' });
    r.at(W.flew + 0.3 + i * 0.06).lookAt([px + 4, 10.5, 0.2], { dur: 0.45 }).face('wide');
    r.at(W.heads + i * 0.07).lookAt([px + 6, 3.4, -1.5], { dur: 0.5 }).face(i === 1 ? 'laugh' : 'happy');
    return r;
  });
  // the boarders: from aft along the deck, they rush to the foot of the plank and crowd it, looking up it (nobody is
  // shown on the steep plank: the climb happens between this shot and the next)
  const BOARD = [[[-7.0, -1.05], [-3.9, -1.25]], [[-6.6, -0.15], [-4.85, -0.4]], [[-6.2, 0.72], [-4.9, 0.72]]]; // (three lanes that never cross, clear of Cochrane's arm)
  const boarders = BOARD.map(([[x, z], [x1, z1]], i) => {
    const r = add('boarder' + i, TAR(i + 1), { at: [x, yD(x, z), z], yaw: Math.PI / 2, face: 'angry' });
    const t0 = W.sent - 0.35 + i * 0.12;
    r.at(-10).lookAt([lad.BX, lad.Y1, lad.Z1], { dur: 0.1 });
    r.at(t0).walkTo([x1, yD(x1, z1), z1], { speed: 1.9, yaw: 1.7 });
    r.at(W.across + 0.1 + i * 0.05).lookAt([CZ[0], CZ[1] + 1.4, CZ[2]], { dur: 0.5 }).face('happy');
    if (i < 2) r.at(W.crazier).face('happy');
    return r;
  });
  // the doctor at the wheel (doctor, final)
  const DOCAT = [WH - 0.08, yW, -0.95], DOCYAW = 1.72, CAM13 = [-4.6, yD(-4) + 1.15, -1.45]; // (on the wheel's port side, so the wheel is beside him, not across his face)
  const doc = cast.add('doctor', makeStickman(DOCTOR), { at: DOCAT, yaw: DOCYAW, face: 'worried', contact: false }); // (his hand rides the rim)
  doc.at(-10).reach(rim(0.2, 0.48), { hand: 'R', hold: CUT.final - 2 + 10 });
  doc.at(-10).lookAt(CAM13, { dur: 0.1 }).face('worried');
  doc.at(W.only).lookAt([-5, 5.0, 1.5], { dur: 0.6 }).face('worried'); // up toward the Gamo's rail: they've all gone
  doc.at(W.behind - 0.05).lookAt([-2.5, yW + 1.0, -2.4], { dur: 0.5 }).gag('sweat', { dur: 1.0 }); // round the empty deck
  doc.at(W.wheel - 0.15).lookAt(CAM13, { dur: 0.4 }).face(['iris', 'worried', 'wavy', 'sweat']);
  // final: smug at the lens; a salute; a big shove on the wheel on "steered"
  // final: on the starboard side of the wheel now, turned to the lens: happy, then smug; a salute; a shove on the wheel
  const DOCF = [-7.9, yW, 1.1], CAM15 = [-4.73, yW + 0.92, -1.96];
  doc.at(CUT.final - 2).stand({ at: DOCF, yaw: 2.34 });
  doc.at(CUT.final - 2).reach(rim(Math.PI, 0.6), { hand: 'L', hold: W.steered2 - CUT.final + 2 }); // (on the starboard spoke handle)
  doc.at(CUT.final - 1.9).lookAt([-14, 6.4, 5.4], { dur: 0.2 }).face('happy');
  doc.at(W.doctor2 - 0.3).lookAt(CAM15, { dur: 0.35 }).face('smug');
  doc.at(W.doctor2 - 0.15).salute(1.5, { hand: 'R' });
  doc.at(W.steered2 - 0.05).reach(rim(Math.PI, 0.6), { hand: 'L', hold: 0.35, in: 0.05 }); // the shove that spins it

  // ---- the Gamo's people (on her own group): the officer and four men at her near rail, on the steps; in the
  // final, Cochrane and three sooty boarders there instead ----
  const deckGa = deckGround(Gm.deckMesh, ga);
  const gcast = makeCast(ga, { ground: groundMax(deckGa, stepG) });
  const gadd = (name, look, o) => gcast.add(name, makeStickman(look), o);
  const stepTop = (x) => Gm.deckAt(x, stepZ) + stepH;
  const SPAN = STEPS.slice(0, 4).map((x, i) => {
    const look = i === 1 ? OFFICER : SPANISH(i);
    const r = gadd(i === 1 ? 'officer' : 'spanish' + i, look, { at: [x, stepTop(x), stepZ], yaw: Math.PI, face: 'angry' });
    r.at(-10).lookAt([x - 1, 2.6, -9], { dur: 0.1 });
    return r;
  });
  const off = SPAN[1];
  // the men hold lit linstocks (they are ready to fire)
  for (const k of [0, 2, 3]) { const ls = linstock(); ga.add(ls); gcast.attach(ls, -100, SPAN[k].actor.sockets.handR, { pos: [0, -0.1, 0], rot: [0.3, 0, 0] }); SPAN[k].at(-10).reach([STEPS[k] + 0.12, stepTop(STEPS[k]) + 1.25, stepZ - 0.35], { hand: 'R', hold: 100 }); }
  off.at(W.held - 0.1).reach([STEPS[1] - 0.22, stepTop(STEPS[1]) + 1.38, stepZ - 0.3], { hand: 'L', hold: 1.3 }).face('stern').says(0.7);
  off.at(W.held - 0.1).lookAt([STEPS[0], stepTop(STEPS[0]) + 1.3, stepZ], { dur: 0.6 });
  SPAN.forEach((r, i) => {
    if (i !== 1) r.at(W.fire + 0.1 + i * 0.06).lookAt([STEPS[1], stepTop(STEPS[1]) + 1.4, stepZ], { dur: 0.5 }).face(['side', 'one', 'side', null]); // puzzled
    r.at(W.closed + i * 0.05).lookAt([STEPS[i] - 1, 2.2, -6], { dur: 0.5 }).face('wide');
    r.at(SLAM - 0.02 + i * 0.03).flinch().face('shock');
  });
  off.at(SLAM).gag('hatPop', { dur: 0.8 }).gag('alert');
  // the final's winners at the rail: Cochrane and three sooty hands cheering
  const FIN = [[QSTEPS[0], COCHRANE, false], [QSTEPS[1], TAR(0), true], [QSTEPS[2], TAR(3), true]];
  FIN.forEach(([x, look, sooty], i) => {
    const r = gadd('winner' + i, look, { at: [x, stepTopAt(x), sZ(x)], yaw: Math.PI - 0.45, face: 'happy' });
    r.at(-10).lookAt([-6.9, 3.2, -10], { dur: 0.1 });
    if (sooty) soot(r, -50);
    r.at(W.captured - 0.1 + i * 0.15).wave({ hand: i === 1 ? 'L' : 'R', dur: 1.8, high: 0.95 }).face('laugh');
    r.at(W.doctor2 + i * 0.1).lookAt([-6.5, 3.0, -12.0], { dur: 0.4 }).face('laugh'); // (toward the lens)
  });

  // ---- effects: the slam, the shot through the sails, the smoke of the broadside drifting over ----
  const fx = puffs();
  g.add(fx.g);
  for (const x of [-7, -4, -1, 2, 5]) fx.burst(SLAM, [x, 2.2, 3.7], { count: 6, size: 0.6, color: ['#f4f8ff', '#cfe6f2'], life: 0.9, spread: 0.8, opacity: 0.6, seed: 40 + x }); // spray squeezed from between the hulls
  for (const x of [-5, -1, 3]) fx.burst(SLAM + 0.02, [x, 2.6, 3.4], { count: 5, size: 0.35, color: '#c9a476', life: 0.8, spread: 0.5, opacity: 0.6, seed: 60 + x }); // splinters and dust
  const SAILHITS = [[SP.FORE + 0.5, 9.4, 1.8], [SP.FORE + 0.5, 11.6, -0.8], [SP.MAIN + 0.5, 10.2, 1.4], [SP.MAIN + 0.5, 12.8, 0.4], [SP.MAIN + 0.5, 9.0, -1.6]];
  const HIT0 = W.balls + 0.02;
  SAILHITS.forEach(([x, y, z], i) => fx.burst(HIT0 + i * 0.1, [x, y, z], { count: 6, size: 0.4, color: '#f4ecd2', life: 1.0, spread: 0.7, opacity: 0.85, seed: 70 + i }));
  const drift = smoke({ at: (t) => [-12 + ((t * 7) % 26), 4.6, 6.2], rate: 10, life: 6, rise: 0.25, drift: [-0.5, -0.9], size: [2.5, 6], color: ['#f4f0ea', '#d9d2d8'], opacity: 0.4, from: CUT.over - 3, to: CUT.reveal, seed: 9 });
  g.add(drift.g);
  timed.push((t) => { fx.update(t); drift.update(t); });
  // the balls: dark shot from the Gamo's muzzles, over the deck, into the sails (a few frames each)
  const muzzle = (lx) => [lx + GX, 3.6 + 0.82 * 0.7 + 0.82 * 2.2 * Math.sin(GUN_ELEV), GZ - (Gm.sideZ(lx) - 1.25) - (-0.1 * 0.82 + 2.2 * 0.82)];
  const balls = SAILHITS.map(([hx, hy, hz], i) => {
    const b = M(new THREE.SphereGeometry(0.1, 10, 8), matte('#1d1c24', 0.4), { cast: false });
    b.userData.floats = true;
    PR.add(b);
    return { b, t0: HIT0 + i * 0.1 - 0.16, a: muzzle(-9 + i * 4), z: [hx, hy, hz] };
  });
  timed.push((t) => {
    for (const { b, t0, a, z } of balls) {
      const k = (t - t0) / 0.16;
      b.visible = k > 0 && k < 1.35;
      if (b.visible) b.position.set(a[0] + (z[0] - a[0]) * k, a[1] + (z[1] - a[1]) * k, a[2] + (z[2] - a[2]) * k);
    }
  });

  // ---- flights ----
  const yS = yD(-4);
  const shots = [
    // HOOK: the slate in front (lower left), Cochrane at the wheel (right), the giant astern filling the top; a slow
    // push that lands on "14", "32" and the heave of the wheel on "steered"
    { name: 'hook: he had 14 guns, they had 32, so he steered straight at them', from: CUT.hook, to: CUT.froze, in: 'cut', mood: sunAt(NOON, 75, 38), shadow: 16, pace: 'push',
      T: [CUT.hook, W.guns, W.they32, W.steered, CUT.froze],
      pos: [[-2.9, yS + 1.5, 0.3], [-3.05, yS + 1.5, 0.27], [-3.45, yS + 1.48, 0.2], [-3.85, yS + 1.46, 0.1], [-4.0, yS + 1.45, 0.06]],
      look: [[-7.3, yW + 1.0, -0.45], [-7.35, yW + 1.02, -0.46], [-7.55, yW + 1.08, -0.5], [-7.75, yW + 1.15, -0.54], [-7.8, yW + 1.16, -0.55]],
      fov: [44, 44, 43, 41, 40], focusOn: [HELM[0], HELM[1] + 1.25, HELM[2]], K: [35, 40, 50, 65, 70], band: 0.03 },
    // ODDS: high over Speedy's port quarter, the Gamo crowded with men beyond her; push toward the giant
    { name: 'odds: the Spanish frigate Gamo had over 300 men to his 54', from: CUT.odds, to: CUT.flag, in: 'dissolve', mood: sunAt(NOON, 330, 46), shadow: 60, pace: 'push',
      T: [CUT.odds, W.gamo1, W.men, W.his54, CUT.flag],
      pos: [[-15.5, 15.5, -17.5], [-14.6, 14.6, -16.4], [-13.6, 13.7, -15.2], [-13.0, 13.1, -14.5], [-12.8, 12.9, -14.2]],
      look: [[1.5, 3.2, 17], [1.6, 3.3, 17.5], [1.8, 3.4, 18], [1.9, 3.4, 18.2], [1.9, 3.4, 18.2]],
      fov: [46, 45, 44, 44, 44], focus: [40, 40, 40, 40, 40], K: [10, 10, 10, 10, 10], band: 0.02 },
    // APPROACH: low over the water off Speedy's port side, through her rigging: the officer holds fire, the Gamo closes
    // and slams against Speedy
    { name: 'approach: the Spanish held fire and Speedy closed in; she slammed into the Gamo', from: CUT.approach, to: CUT.fire, in: 'dissolve', mood: sunAt(NOON, 200, 40), shadow: 30, pace: 'push',
      T: [CUT.approach, W.fire, W.closed, W.slammed, W.side1, CUT.fire],
      pos: [[-5.6, 2.3, -17.5], [-5.6, 2.35, -16.6], [-5.55, 2.4, -15.6], [-5.5, 2.45, -14.6], [-5.45, 2.5, -13.9], [-5.45, 2.5, -13.75]],
      look: [[-5.2, 5.1, 13.0], [-5.2, 5.0, 10.6], [-5.2, 4.8, 8.0], [-5.2, 4.5, 5.0], [-5.2, 4.4, 4.6], [-5.2, 4.4, 4.6]],
      fov: [20, 21, 24, 30, 34, 34], focus: [30, 27, 24, 19, 18.5, 18.4], K: [20, 25, 30, 35, 35, 35], band: 0.02 },
    // OVER: from the bow, aft along the gun crews in profile: they duck, look up at the holed sails, grin
    { name: 'over: the balls flew over their heads', from: CUT.over, to: CUT.reveal, in: 'cut', mood: sunAt(SMOKY, 110, 42), shadow: 28, pace: 'push',
      T: [CUT.over, W.balls, W.over1, W.heads, CUT.reveal],
      pos: [[9.2, yD(9) + 1.6, 0.85], [9.1, yD(9) + 1.6, 0.85], [8.95, yD(9) + 1.61, 0.85], [8.8, yD(9) + 1.62, 0.85], [8.77, yD(9) + 1.62, 0.85]],
      look: [[-2.5, yD(0) + 1.85, 1.2], [-2.5, yD(0) + 1.95, 1.2], [-2.5, yD(0) + 2.25, 1.2], [-2.5, yD(0) + 2.15, 1.2], [-2.5, yD(0) + 2.15, 1.2]],
      fov: [48, 48, 49, 48, 48], focusOn: [-0.5, yD(0) + 1.6, 1.5], K: [35, 35, 35, 40, 40], band: 0.04 },
    // CRAZIER: Cochrane at the foot of the ladder, turned to the lens; the men stream past him and up
    { name: 'crazier: so Cochrane did something crazier; he sent every man across', from: CUT.crazier, to: CUT.pirates, in: 'dissolve', mood: sunAt(SMOKY, 165, 40), shadow: 16, pace: 'push',
      T: [CUT.crazier, W.crazier, W.sent, W.across, CUT.pirates],
      pos: [[-2.2, yD(-2.2) + 2.3, -7.25], [-2.28, yD(-2.2) + 2.28, -7.1], [-2.38, yD(-2.4) + 2.25, -6.9], [-2.55, yD(-2.6) + 2.21, -6.68], [-2.6, yD(-2.6) + 2.2, -6.6]],
      look: [[-4.6, CZ[1] + 1.15, -1.6], [-4.6, CZ[1] + 1.17, -1.6], [-4.6, CZ[1] + 1.2, -1.58], [-4.6, CZ[1] + 1.22, -1.55], [-4.6, CZ[1] + 1.22, -1.55]],
      fov: [48, 48, 47, 47, 47], focusOn: [CZ[0], CZ[1] + 1.3, CZ[2]], K: [40, 45, 50, 55, 55], band: 0.03 },
    // DOCTOR: the hook's view again, the deck empty now, the Gamo's wall on the left: the little surgeon alone
    { name: 'doctor: only the ship\'s doctor stayed behind, at the wheel', from: CUT.doctor, to: CUT.flagdown, in: 'dissolve', mood: sunAt(SMOKY, 75, 38), shadow: 16, pace: 'push',
      T: [CUT.doctor, W.doctor1, W.behind, W.wheel, CUT.flagdown],
      pos: [[-3.4, yS + 1.15, -1.48], [-3.7, yS + 1.15, -1.47], [-4.05, yS + 1.15, -1.46], [-4.5, yS + 1.15, -1.45], [-4.6, yS + 1.15, -1.45]],
      look: [[-7.98, yW + 1.0, -0.92], [-7.98, yW + 1.02, -0.92], [-7.98, yW + 1.04, -0.93], [-7.98, yW + 1.05, -0.94], [-7.98, yW + 1.05, -0.94]],
      fov: [44, 42, 40, 38, 38], focusOn: [DOCAT[0], DOCAT[1] + 1.1, DOCAT[2]], K: [40, 50, 60, 70, 70], band: 0.03 },
    // FINAL: a hard cut to Speedy's deck forward of the wheel, on the port side: the doctor at the wheel's starboard spoke,
    // straight behind him the Gamo's quarterdeck, the winners cheering at her rail, her ensign staff bare; a push onto him, kept sharp
    { name: 'final: 54 men had captured a ship with over 300, while their doctor steered', from: CUT.final, to: CUT.end, in: 'cut', mood: sunAt(NOON, 125, 40), shadow: 40, pace: 'push',
      T: [CUT.final, W.captured, W.over300, W.doctor2, CUT.end],
      pos: [[-3.9, yW + 1.3, -2.75], [-4.1, yW + 1.2, -2.5], [-4.3, yW + 1.1, -2.28], [-4.68, yW + 0.94, -1.98], [-4.73, yW + 0.92, -1.96]],
      look: [[-8.4, yW + 1.45, 1.5], [-8.3, yW + 1.35, 1.4], [-8.15, yW + 1.25, 1.3], [-7.92, yW + 1.07, 1.11], [-7.9, yW + 1.06, 1.1]],
      fov: [42, 41, 40, 38, 38], focus: [6.0, 5.6, 5.2, 4.45, 4.4], K: [10, 12, 15, 20, 20], band: 0.06 },
  ];
  const labels = [
    ['300+ MEN', { at: [GX + 6 - 2, 9.6, 36], from: W.men300, to: CUT.flag - 0.05, size: 0.06 }],
    ['54 MEN', { at: [-1.5, 5.4, -0.5], from: W.his54 - 0.05, to: CUT.flag - 0.05, size: 0.06 }],
  ];

  return {
    g, cast, casts: [cast, gcast], shots, labels,
    update(t, camPos, camera, c) {
      const v = visitOf(VISITS, t, c);
      const b = bob(t, 3, 0.35);
      PR.position.y = b.y;
      PR.rotation.set(b.roll, 0, b.pitch);
      const [gx, gz, gyaw] = gamoPose(t, v);
      ga.position.set(gx, 0, gz);
      ga.rotation.set(0, gyaw, 0);
      // the slam: a jolt through both hulls
      const j = t >= SLAM && t < SLAM + 0.6 && v === 'approach' ? Math.sin((t - SLAM) * 30) * Math.exp(-(t - SLAM) * 8) * 0.07 : 0;
      ga.position.z += j * 2;
      ga.rotation.x = j;
      const along = v !== 'hook' && v !== 'odds' && !(v === 'approach' && t < SLAM);
      tangle.visible = along;
      S.torn(v === 'over' ? (t >= HIT0 ? 1 : 0) : ['crazier', 'doctor', 'final'].includes(v) ? 1 : 0);
      usF.visible = v === 'hook' || v === 'approach';
      reF.visible = ['over', 'crazier', 'doctor', 'final'].includes(v);
      gEns.visible = v !== 'final';
      crowd.visible = ['hook', 'odds', 'approach', 'over'].includes(v);
      winners.visible = v === 'final';
      spTiny.visible = false; // (faceless from above: the 54 MEN label carries the count)
      lad.g.visible = ['crazier', 'doctor', 'final'].includes(v);
      pot.visible = ['crazier', 'doctor', 'final'].includes(v);
      easel.visible = ['hook', 'odds'].includes(v);
      chest.visible = ['doctor', 'final'].includes(v);
      const show = (n) => {
        if (n === 'cochrane') return ['hook', 'odds', 'approach', 'over', 'crazier'].includes(v);
        if (n.startsWith('crew')) return v === 'over';
        if (n.startsWith('boarder')) return v === 'crazier';
        if (n === 'doctor') return v === 'doctor' || v === 'final';
        if (n === 'officer' || n.startsWith('spanish')) return ['hook', 'odds', 'approach', 'over'].includes(v);
        if (n.startsWith('winner')) return v === 'final';
        return true;
      };
      for (const ro of cast.roles) ro.actor.g.visible = show(ro.name);
      for (const ro of gcast.roles) ro.actor.g.visible = show(ro.name);
      S.helm.userData.wheel.rotation.z = wheelAngle(t);
      for (const f of timed) f(t);
      cast.update(t);
      gcast.update(t);
    },
  };
}
