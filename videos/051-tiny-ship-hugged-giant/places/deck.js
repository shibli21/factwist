// 051 place: HMS SPEEDY alone on the sea off Spain, on her own deck. Speedy at the origin, bow +x, port side -z; the
// Spanish coast lies off her port side. Three visits:
//   froze    CUT.froze..morning   noon. A reverse angle from the wheel, looking forward: the boatswain turns to the
//            captain, freezes (hat pops off, sweat, "!"), and shouts "Sir, she'll blow us out of the water!", pointing
//            aft past the lens at the Gamo; two gunners frozen behind him
//   morning  CUT.morning..odds    golden morning, a jump back in time (so it may follow the froze visit). Cochrane at the
//            port rail between two little guns, the coast behind him, his sea chest in front (LORD COCHRANE / HMS
//            SPEEDY) with the log open on it (6 MAY 1801 / OFF SPAIN). He pats his bulging coat pockets on "small",
//            dips in on "carried" and holds out the whole broadside, seven balls, on "broadside"
//   flag     CUT.flag..approach   noon, from outside astern: SPEEDY across the transom; Cochrane at the taffrail hauls
//            the American flag up the ensign staff, hand over hand, and looks to the lens, smug
// Everything is a pure function of t.
import * as THREE from 'three';
import { bob } from '@kit/toy/water.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { makeSpeedy, cloth, usFlagTex, shot, SP } from '../ships.js';
import { seaSet } from '../seaset.js';
import { COCHRANE, BOSUN, TAR, MORNING, NOON, sunAt, seaChest, speedyStern, visitOf, seg, smooth, deckGround, M, matte } from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const VISITS = [['froze', CUT.froze], ['morning', CUT.morning], ['flag', CUT.flag]];

export function buildDeck() {
  const g = new THREE.Group(), timed = [];
  const sea = seaSet({ sea: { color: '#1a7fae', chop: 0.6, rough: 0.2 }, coast: [-120, -620], face: 0.15, boats: [[-80, -240, 0.5], [120, -300, 2.2], [260, 140, -0.3]], birds: [-4, 4, -6], seed: 5 });
  g.add(sea.g);
  timed.push(sea.update);
  const sp = makeSpeedy({ propped: false, binnacleZ: null, skylight: false });
  g.add(sp);
  sp.add(speedyStern());
  const S = sp.userData, yD = (x, z = 0) => S.deckAt(x, z);
  const ground = deckGround(S.deckMesh, sp); // (the deck as drawn)
  const cast = makeCast(sp, { ground });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  // local point of an actor standing at p turned to yaw (yaw 0 faces +z): [right, up, forward]
  const local = (p, yaw, [lx, ly, lz]) => [p[0] + lx * Math.cos(yaw) + lz * Math.sin(yaw), p[1] + ly, p[2] - lx * Math.sin(yaw) + lz * Math.cos(yaw)];

  // ================= FROZE (noon) =================
  const COC_AT_HELM = [SP.WHEEL - 0.07, yD(SP.WHEEL - 0.07), -0.66];
  const B = [-5.4, yD(-5.4), 0.2], BYAW = -1.4;
  const bos = add('bosun', BOSUN, { at: B, yaw: BYAW, face: 'calm' });
  const GAMO = [-44, 5, 2]; // where the Gamo is, astern (behind the lens)
  bos.at(CUT.froze - 1).lookAt([COC_AT_HELM[0], COC_AT_HELM[1] + 1.45, COC_AT_HELM[2]], { dur: 0.2 }).face('worried');
  bos.at(W.froze - 0.06).face('shock').gag('hatPop').gag('alert').gag('sweat', { dur: 1.2 });
  bos.at(W.froze - 0.06).flinch();
  bos.at(W.sir - 0.08).says(W.water + 0.24 - W.sir).face('shock', 1.6);
  bos.at(W.blow - 0.15).point(GAMO, { hand: 'R', hold: CUT.morning - W.blow + 0.5 });
  bos.at(W.water + 0.2).face('worried').gag('sweat', { dur: 0.8 });
  // two gunners at the port guns, frozen mid-work, staring aft
  const gun1 = add('gunner1', TAR(0), { at: [-2.95, yD(-2.95), -1.05], yaw: -1.9, face: 'calm' });
  const gun2 = add('gunner2', TAR(5), { at: [-1.45, yD(-1.45), -1.6], yaw: -1.7, face: 'calm' });
  for (const [r, d] of [[gun1, 0], [gun2, 0.12]]) {
    r.at(CUT.froze - 1).lookAt(GAMO, { dur: 0.3 });
    r.at(W.froze + d).face('shock').gasp(0.7);
    r.at(W.sir + 0.2 + d).lookAt(() => { const p = new THREE.Vector3(); bos.headStage(W.sir, p); return [p.x, p.y, p.z]; }, { dur: 0.6 }).face('worried');
  }

  // ================= MORNING =================
  const C = [-3.3, yD(-3.3), -2.25];
  const coc = add('cochrane', COCHRANE, { at: C, yaw: 0, face: 'smug' });
  const chest = seaChest();
  chest.position.set(-3.3, yD(-3.3, -1.35), -1.35);
  sp.add(chest);
  const CAM3 = [-3.15, yD(-3.3) + 1.7, 1.35];
  coc.at(CUT.morning - 1).lookAt(CAM3, { dur: 0.3 }).face('smug');
  coc.at(W.cochrane1 - 0.1).nod(1);
  coc.at(W.spain - 0.1).lookAt([-4.7, C[1] + 1.4, -0.9], { dur: 0.6 }).face('calm'); // a side glance (the coast is behind him)
  coc.at(W.y1801 + 0.2).lookAt(CAM3, { dur: 0.7 }).face('smug');
  const pocket = (s) => local(C, 0, [s * 0.17, 0.62, 0.26]);
  // "small": he pats both coat pockets; "carried": in go both hands; "broadside": out they come, full of shot
  coc.at(W.small - 0.25).reach(pocket(-1), { hand: 'R', hold: 0.32 }).reach(pocket(1), { hand: 'L', hold: 0.32 });
  coc.at(W.small + 0.2).reach(pocket(-1), { hand: 'R', hold: 0.25 }).reach(pocket(1), { hand: 'L', hold: 0.25 });
  coc.at(W.carried - 0.05).reach(pocket(-1), { hand: 'R', hold: 0.42 }).reach(pocket(1), { hand: 'L', hold: 0.42 });
  const palm = (s) => local(C, 0, [s * 0.2, 0.92, 0.46]);
  coc.at(W.broadside1 - 0.18).reach(palm(-1), { hand: 'R', hold: CUT.odds - W.broadside1 + 0.5 }).reach(palm(1), { hand: 'L', hold: CUT.odds - W.broadside1 + 0.5 });
  coc.at(W.broadside1 + 0.1).face('happy');
  coc.at(W.pockets).face('smug');
  // the seven balls: four in the right hand, three in the left (4-pound shot, about 8 cm), taken from the pockets
  const pile = (n) => { const p = new THREE.Group(); const spots = [[0, 0, 0], [0.055, 0, 0.02], [-0.05, 0, 0.03], [0.01, 0, -0.05], [0.0, 0.05, 0.0]]; for (let i = 0; i < n; i++) { const b = shot(0.04, true); b.position.set(...spots[i]); p.add(b); } p.userData.floats = true; return p; };
  const ballsR = pile(4), ballsL = pile(3);
  sp.add(ballsR, ballsL);
  const TAKE = W.carried + 0.3;
  cast.attach(ballsR, TAKE, coc.actor.sockets.handR, { pos: [0, 0.07, 0.01] });
  cast.attach(ballsL, TAKE, coc.actor.sockets.handL, { pos: [0, 0.07, 0.01] });
  // the bulging coat pockets: they go flat as the shot comes out
  // a hand coiling a line nearby: he looks over at the tiny broadside
  const coil = add('coiler', TAR(2), { at: [-1.55, yD(-1.55), -0.95], yaw: -2.3, face: 'calm' });
  coil.at(CUT.morning - 1).lookAt([-1.0, yD(-1) + 0.2, -0.3], { dur: 0.2 });
  coil.at(W.broadside1 + 0.2).lookAt(() => palm(-1), { dur: 0.6 }).face('wide');
  coil.at(W.pockets + 0.3).face('happy');

  // ================= FLAG (noon) =================
  const EX = S.ensign.x;
  const CF = [-9.84, yD(-9.84), 0.36], CFYAW = -1.25;
  const FLAG_AT = CUT.flag - 2;
  coc.at(FLAG_AT).stand({ at: CF, yaw: CFYAW });
  coc.at(FLAG_AT).lookAt([EX, S.ensign.y1, 0], { dur: 0.1 }).face('calm');
  const flag = cloth(usFlagTex(), { w: 1.7, h: 0.95, seed: 3 });
  flag.rotation.y = Math.PI; // flies aft
  sp.add(flag);
  const RAISE = [W.cochrane2 - 0.25, W.flag1 + 0.25];
  const flagY = (t) => S.ensign.y0 + (S.ensign.y1 - 0.5 - S.ensign.y0) * ease(seg(t, RAISE[0], RAISE[1]));
  timed.push((t) => { flag.position.set(EX - 0.02, flagY(t), 0); flag.userData.update(t, 0.6 + 0.4 * smooth((t - RAISE[0]) / 1.2)); });
  // hand over hand on the halyard (it runs up the after side of the staff)
  const hy = yD(EX) + 1.18;
  const rope = (s) => (t) => [EX + 0.09, hy - 0.03 + 0.13 * (t < RAISE[1] ? Math.sin((t - RAISE[0]) * 9 + (s > 0 ? 0 : Math.PI)) : 0.3 * s), s > 0 ? 0.0 : 0.07];
  coc.at(RAISE[0] - 0.3).reach(rope(1), { hand: 'R', hold: RAISE[1] - RAISE[0] + 0.45 });
  coc.at(W.american - 0.1).lookAt([-13.5, 6.8, 1.6], { dur: 0.5 }); // (eyes up toward the flag, face still to the lens)
  coc.at(W.flag1 + 0.15).lookAt([-16.6, 4.9, 2.55], { dur: 0.5 }).face('smug');

  // ---- flights ----
  const shots = [
    // FROZE: a reverse angle from beside the wheel, looking forward along the deck at the boatswain (a hard cut on
    // "His crew froze"); push in on his face as he shouts
    { name: 'froze: his crew froze, Sir she will blow us out of the water', from: CUT.froze, to: CUT.morning, in: 'cut', mood: sunAt(NOON, 285, 42), shadow: 14, pace: 'push',
      T: [CUT.froze, W.froze + 0.1, W.sir + 0.2, W.water, CUT.morning],
      pos: [[-10.0, yD(-9) + 1.62, 1.55], [-9.7, yD(-9) + 1.6, 1.45], [-9.35, yD(-9) + 1.56, 1.3], [-9.05, yD(-9) + 1.53, 1.18], [-8.98, yD(-9) + 1.52, 1.15]],
      look: [[-5.4, B[1] + 1.15, 0.05], [-5.4, B[1] + 1.18, 0.05], [-5.4, B[1] + 1.2, 0.1], [-5.4, B[1] + 1.2, 0.1], [-5.4, B[1] + 1.2, 0.1]],
      fov: [42, 41, 40, 40, 40], focusOn: [B[0], B[1] + 1.3, B[2]], K: [60, 70, 80, 90, 90], band: 0.03 },
    // MORNING: from inboard, high, over the sea chest to Cochrane at the rail with the coast behind him; down onto his
    // hands full of shot
    { name: 'morning: Lord Cochrane, off Spain, May 1801; the broadside in his pockets', from: CUT.morning, to: CUT.odds, in: 'dissolve', mood: sunAt(MORNING, 18, 20), shadow: 12, pace: 'push',
      T: [CUT.morning, W.cochrane1, W.y1801, W.speedy1, W.small, W.broadside1, CUT.odds],
      pos: [[-3.0, C[1] + 2.75, 3.75], [-3.03, C[1] + 2.6, 3.4], [-3.07, C[1] + 2.35, 2.85], [-3.1, C[1] + 2.1, 2.3], [-3.12, C[1] + 1.95, 1.9], [-3.14, C[1] + 1.8, 1.55], [-3.15, C[1] + 1.72, 1.38]],
      look: [[-3.3, C[1] + 0.85, -1.9], [-3.3, C[1] + 0.85, -1.9], [-3.3, C[1] + 0.82, -1.9], [-3.3, C[1] + 0.92, -1.95], [-3.3, C[1] + 0.98, -2.0], [-3.3, C[1] + 1.0, -2.0], [-3.3, C[1] + 1.0, -2.0]],
      fov: [44, 44, 43, 42, 42, 42, 42], focusOn: [C[0], C[1] + 1.0, C[2]], K: [40, 45, 50, 60, 70, 80, 80], band: 0.03 },
    // FLAG: from outside astern, low over the water: SPEEDY on the transom, Cochrane hauling, the flag climbing; a rise
    // and push that lands on the flag at its peak
    { name: 'flag: Cochrane raised an American flag', from: CUT.flag, to: CUT.approach, in: 'dissolve', mood: sunAt(NOON, 300, 40), shadow: 18, pace: 'push',
      T: [CUT.flag, W.cochrane2, W.flag1, CUT.approach],
      pos: [[-19.5, 3.6, 3.2], [-18.6, 3.95, 3.0], [-16.8, 4.8, 2.6], [-16.6, 4.9, 2.55]],
      look: [[-10.2, 4.2, 0.1], [-10.2, 4.35, 0.1], [-10.2, 4.6, 0.1], [-10.2, 4.62, 0.1]],
      fov: [48, 47, 46, 46], focus: [9.6, 8.8, 7.0, 6.8], K: [30, 35, 40, 40], band: 0.03 },
  ];

  return {
    g, cast, shots,
    update(t, camPos, camera, c) {
      const v = visitOf(VISITS, t, c);
      const b = bob(t, 7, 0.45);
      sp.position.y = b.y;
      sp.rotation.set(b.roll, 0, b.pitch);
      const show = { bosun: v === 'froze', gunner1: v === 'froze', gunner2: v === 'froze', cochrane: v !== 'froze', coiler: v === 'morning' };
      for (const ro of cast.roles) ro.actor.g.visible = !!show[ro.name];
      chest.visible = v === 'morning';
      flag.visible = v === 'flag';
      ballsR.visible = ballsL.visible = v === 'morning' && t >= TAKE;
      S.helm.userData.wheel.rotation.z = 0.1 * Math.sin(t * 0.6);
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
