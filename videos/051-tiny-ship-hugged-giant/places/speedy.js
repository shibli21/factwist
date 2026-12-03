// 051 place: HMS SPEEDY at sea off Spain, on her own deck. Speedy lies at the origin, bow +x, port side −z.
// Two visits:
//   POCKETS   CUT.s2..s3   May 1801, morning: from off her port quarter the camera pushes in to Cochrane at the port
//                          rail; he pats his coat pockets and holds up two of the seven four-pound balls that make her
//                          whole broadside
//   FLAG      CUT.s4..s5   noon: the Gamo far off on the port quarter; a hand runs the American flag up the stern staff;
//                          the crew stare; the boatswain grabs Cochrane's sleeve ("Sir, she'll blow us out of the
//                          water!"); Cochrane spins the wheel toward her
// Everything is a pure function of t.
import * as THREE from 'three';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { bob } from '@kit/toy/water.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { makeSpeedy, makeGamo, cloth, usFlagTex, shot, bicorne, COCHRANE, TARS, SP } from '../ships.js';
import { seaSet } from '../seaset.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const MORNING = sunAt({ ...MOOD.GOLDEN, sunI: 3.0, hazeD: 0.004, top: '#7f9cc8', hor: '#e6d6c8' }, 300, 30);
const NOON = sunAt(MOOD.DAY, 60, 50);
const between = (t, a, b) => t >= a && t < b;

export function buildSpeedy() {
  const g = new THREE.Group(), timed = [];
  const sea = seaSet({ sea: { chop: 0.5, rough: 0.24 }, coast: [520, 700], face: Math.PI * 0.78, boats: [[160, 240, 0.5], [-140, 300, 2.2], [260, 90, -0.3]], birds: [-4, 4, -6], seed: 5 });
  g.add(sea.g);
  timed.push(sea.update);
  const sp = makeSpeedy({ propped: false, binnacleZ: null });
  g.add(sp);
  const S = sp.userData, yD = (x, z = 0) => S.deckAt(x, z);
  // the Gamo far off on the port quarter (flag visit only)
  const ga = makeGamo({ detail: false });
  ga.position.set(-110, 0, -38);
  ga.rotation.y = Math.PI / 2 + 0.15;
  g.add(ga);
  // the American flag on the stern staff: up from the deck to the truck on "raised"
  const flag = cloth(usFlagTex(), { w: 1.7, h: 0.95, seed: 3 });
  flag.rotation.y = Math.PI;
  sp.add(flag);
  const GAMO = [-110, 6, -38];
  const RAISE = [W.raised - 0.1, W.flag + 0.55];
  const flagY = (t) => S.ensign.y0 + (S.ensign.y1 - 0.45 - S.ensign.y0) * ease((t - RAISE[0]) / (RAISE[1] - RAISE[0]));
  timed.push((t) => { flag.position.set(S.ensign.x, flagY(t), 0); flag.userData.update(t, 0.6 + 0.4 * ease((t - RAISE[0]) / 1.2)); });

  const ground = (x, z) => (Math.abs(z) < S.sideZ(x) - 0.12 && Math.abs(x) < SP.L / 2 - 0.4 ? S.deckAt(x, z) : -Infinity);
  const cast = makeCast(sp, { ground });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const local = (p, yaw, [lx, ly, lz]) => [p[0] + lx * Math.cos(yaw) + lz * Math.sin(yaw), p[1] + ly, p[2] - lx * Math.sin(yaw) + lz * Math.cos(yaw)];

  // ================= POCKETS =================
  const C1 = [-5.6, yD(-5.6), -1.85], C1Y = -2.2;
  const coc = add('cochrane', COCHRANE, { at: C1, yaw: C1Y, face: 'calm' });
  bicorne(coc.actor);
  coc.at(CUT.s2 - 1).lookAt(local(C1, C1Y, [0, 1.45, 3]), { dur: 0.3 }).face('smug');
  // "so small": he pats both coat pockets
  const pocketL = local(C1, C1Y, [0.24, 0.78, 0.16]), pocketR = local(C1, C1Y, [-0.24, 0.78, 0.16]);
  coc.at(W.small - 0.3).reach(pocketL, { hand: 'L', hold: 0.5 }).reach(pocketR, { hand: 'R', hold: 0.5 });
  coc.at(W.small + 0.35).reach(pocketL, { hand: 'L', hold: 0.4 }).reach(pocketR, { hand: 'R', hold: 0.4 });
  // "carry its whole broadside": out comes a ball in each hand, held up on the palms
  coc.at(W.carry - 0.15).reach(pocketR, { hand: 'R', hold: 0.35 }).reach(pocketL, { hand: 'L', hold: 0.5 });
  const palmR = local(C1, C1Y, [-0.22, 0.92, 0.46]), palmL = local(C1, C1Y, [0.22, 0.9, 0.46]);
  coc.at(W.carry + 0.25).reach(palmR, { hand: 'R', hold: CUT.s3 - W.carry });
  coc.at(W.broadside + 0.0).reach(palmL, { hand: 'L', hold: CUT.s3 - W.broadside });
  coc.at(W.carry + 0.3).lookAt(palmR, { dur: 0.9 }).face('calm');
  coc.at(W.broadside + 0.5).lookAt(local(C1, C1Y, [0, 1.5, 3]), { dur: 1.2 }).face('smug');
  const ballR = shot(0.052, true), ballL = shot(0.052, true);
  sp.add(ballR, ballL);
  ballR.position.set(0, -50, 0); ballL.position.set(0, -50, 0);
  ballR.userData.floats = ballL.userData.floats = true;
  cast.attach(ballR, W.carry + 0.05, coc.actor.sockets.handR, { pos: [0, 0.07, 0.02] });
  cast.attach(ballL, W.broadside - 0.12, coc.actor.sockets.handL, { pos: [0, 0.07, 0.02] });
  // a helmsman at the wheel, a hand coiling a line by the mainmast (morning only)
  const WH = SP.WHEEL;
  const helmsman = add('helmsman', TARS[4], { at: [WH + 0.04, yD(WH + 0.04), 0.66], yaw: 1.3, face: 'calm' });
  helmsman.at(-10).reach([WH + 0.2, yD(WH) + 0.82 + 0.54, 0.12], { hand: 'L', hold: 100 }); // on the top of the wheel
  const coil = add('coiler', TARS[2], { at: [-3.2, yD(-3.2), -1.2], yaw: -2.6, face: 'calm' });
  coil.at(W.speedy).nod(2);
  coil.at(W.broadside + 0.1).lookAt(palmR, { dur: 0.8 }).face('wide'); // (QA r1 s2: a glance at the tiny balls)

  // ================= FLAG =================
  const HELM = [WH + 0.04, yD(WH + 0.04), 0.66], HELMYAW = 1.2;
  const B_ = CUT.s4 - 0.01;
  coc.at(B_).stand({ at: HELM, yaw: HELMYAW });
  coc.at(B_).lookAt(GAMO, { dur: 0.1 }).face('stern');
  const hub = [WH + 0.22, yD(WH) + 0.82, 0];
  const wheelTurn = (t) => 0.25 * Math.sin(t * 0.7) * (t < W.closer ? 1 : 0) + 5.5 * ease((t - W.closer) / 1.0) + 0.2 * Math.sin(t * 0.7);
  const spokeAt = (t) => { const a = wheelTurn(t) + 2.3; return [hub[0] + 0.02, hub[1] + 0.56 * Math.sin(a), 0.56 * Math.cos(a)]; };
  coc.at(B_).reach([hub[0] - 0.08, hub[1] + 0.5, 0.22], { hand: 'L', hold: 20 }); // on the top of the wheel; it spins under his hand
  coc.at(W.raised).lookAt([S.ensign.x, S.ensign.y1 - 0.3, 0], { dur: 1.2 }).face('smug');
  coc.at(W.held).lookAt(GAMO, { dur: 1.3 }).face('smug');
  coc.at(W.sir + 0.1).lookAt(() => { const p = new THREE.Vector3(); return [WH + 0.6, yD(WH) + 1.5, 1.6]; }, { dur: 1.0 }).face('calm');
  coc.at(W.closer - 0.2).face('smug');
  coc.at(W.closer).lookAt([0, 3.2, 3.2], { dur: 0.8 });
  // the signal hand runs the flag up
  const sig = add('signal', TARS[3], { at: [S.ensign.x + 0.36, yD(S.ensign.x + 0.36), -0.2], yaw: -1.35, face: 'calm' });
  const haul = (t) => [S.ensign.x + 0.24, Math.max(yD(S.ensign.x) + 0.8, Math.min(flagY(t) - 0.6, yD(S.ensign.x) + 1.35)), 0];
  // (one hand on the halyard: the other hangs; the staff stands close against the taffrail)
  sig.at(RAISE[0] - 0.1).reach((t) => { const p = haul(t); return [p[0], p[1] + 0.25 * (1 - Math.sin(t * 9)), p[2] + 0.04]; }, { hand: 'L', hold: RAISE[1] - RAISE[0] + 0.2 });
  sig.at(W.held).lookAt(GAMO, { dur: 1 }).face('smug');
  sig.at(W.crew).lookAt(coc, { dur: 1.2 }).face('wide');
  // the boatswain beside the helm grabs his sleeve and shouts
  const bos = add('bosun', TARS[1], { at: [WH - 0.62, yD(WH - 0.62), 1.38], yaw: -2.0, face: 'calm' }); // faces the Gamo until "stared" (QA r1-2)
  bos.at(CUT.s4 - 1).lookAt(GAMO, { dur: 0.3 });
  bos.at(W.crew - 0.15).turnTo(2.4, { dur: 0.35 }).face('wide');
  bos.at(W.crew - 0.1).lookAt(() => { const p = new THREE.Vector3(); coc.headStage(W.crew, p); return [p.x, p.y, p.z]; }, { dur: 0.3 });
  bos.at(W.crew + 0.25).gasp(0.6);
  bos.at(W.sir - 0.25).reach(() => local(HELM, HELMYAW, [-0.32, 1.05, 0.02]), { hand: 'R', hold: W.closer - W.sir + 0.1 }).face('shock');
  bos.at(W.sir - 0.05).says(1.35);
  bos.at(W.blow).point(GAMO, { hand: 'L', hold: 0.9 });
  bos.at(W.closer + 0.3).facepalm(1.2);
  // two hands at a starboard gun stare at the captain
  const g1 = add('gunner1', TARS[0], { at: [-5.2, yD(-5.2), -1.35], yaw: 0.9, face: 'calm' });
  const g2 = add('gunner2', TARS[5], { at: [-5.55, yD(-5.55), -2.0], yaw: 0.8, face: 'calm' });
  for (const [r, d] of [[g1, 0], [g2, 0.15]]) {
    r.at(CUT.s4 - 1).lookAt(GAMO, { dur: 0.3 });
    r.at(W.crew + d).lookAt(coc, { dur: 0.7 }).face('wide');
    r.at(W.closer + 0.4 + d).gasp(0.8);
  }

  // ---- the flights ----
  const sh = [
    // May 1801: from off her port quarter, push in on Cochrane at the rail, then onto the balls in his hands
    { name: 'speedy: May 1801, Cochrane and the broadside in his pockets', from: CUT.s2, to: CUT.s3, in: 'whip', mood: MORNING, shadow: 30, pace: 'push',
      T: [CUT.s2, W.cochrane, W.speedy, W.small, W.broadside, CUT.s3],
      pos: [[-26, 8.5, -24], [-15.5, 5.6, -14.5], [-11.5, 4.6, -10.8], [-8.6, 3.9, -5.9], [-8.0, 3.6, -5.0], [-7.9, 3.58, -4.85]],
      look: [[-1, 5.5, 1], [-4.2, 3.4, -1.2], [-4.6, 3.1, -1.4], [-5.5, 2.9, -1.9], [-5.6, 2.75, -2.0], [-5.6, 2.73, -2.0]],
      fov: [36, 34, 34, 34, 32, 31], focusOn: [C1[0], C1[1] + 1.2, C1[2]], K: [30, 45, 50, 60, 70, 70], band: 0.05 },
    // the flag goes up; the crew stare; "Sir...!"; he spins the wheel toward the far Gamo
    { name: 'speedy: the American flag, the crew stare, closer still', from: CUT.s4, to: CUT.s5, in: 'cut', mood: NOON, shadow: 26, pace: 'push',
      T: [CUT.s4, W.flag, W.crew, W.sir, W.closer, CUT.s5],
      pos: [[-2.6, 3.4, 2.9], [-3.2, 3.3, 2.75], [-3.9, 3.2, 2.6], [-4.3, 3.15, 2.55], [-4.6, 3.12, 2.5], [-4.7, 3.1, 2.48]],
      look: [[-9.6, 4.6, -0.2], [-9.2, 3.9, 0.2], [-8.6, 3.2, 0.7], [-8.4, 3.05, 0.85], [-8.3, 2.95, 0.75], [-8.3, 2.95, 0.75]],
      fov: [46, 44, 42, 42, 40, 40], focusOn: [WH, 3.0, 0.8], K: 45, band: 0.05 },
  ];
  const labels = [
    ['MAY 1801', { at: [-3, 9.5, -4], from: W.may, to: W.lord - 0.05, size: 0.06 }],
    ['LORD COCHRANE', { at: local(C1, C1Y, [0, 2.15, 0]), from: W.lord - 0.05, to: W.small - 0.3, size: 0.05 }],
    ['HMS SPEEDY', { at: [1, 3.2, -3.6], from: W.hms, to: W.small - 0.3, size: 0.055 }],
    ['7 BALLS = WHOLE BROADSIDE', { at: local(C1, C1Y, [0, 1.86, 0.3]), from: W.broadside, to: CUT.s3 - 0.02, size: 0.045 }],
    ['AMERICAN FLAG', { at: [S.ensign.x, S.ensign.y1 + 0.5, 0], from: W.flag, to: W.held - 0.1, size: 0.05 }],
    ['THE GAMO HOLDS FIRE', { at: [-92, 14, -70], from: W.held, to: W.crew + 0.3, size: 0.045 }],
  ];

  return {
    g, cast, shots: sh, labels,
    update(t) {
      const flagV = t >= CUT.s4 - 0.5;
      const b = bob(t, 7, 0.5);
      sp.position.y = b.y;
      sp.rotation.set(b.roll, 0, b.pitch);
      const bg = bob(t, 8, 0.4);
      ga.position.y = bg.y;
      ga.visible = flagV;
      flag.visible = flagV;
      ballR.visible = ballL.visible = !flagV;
      const show = { cochrane: true, helmsman: !flagV, coiler: !flagV, signal: flagV, bosun: flagV, gunner1: flagV, gunner2: flagV };
      for (const ro of cast.roles) ro.actor.g.visible = !!show[ro.name];
      S.helm.userData.wheel.rotation.z = flagV ? wheelTurn(t) : 0.1 * Math.sin(t * 0.6);
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
void between;
