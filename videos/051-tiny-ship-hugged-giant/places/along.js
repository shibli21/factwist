// 051 place: ALONGSIDE. HMS Speedy pressed against El Gamo's side, off Barcelona, at noon. Speedy lies at the origin,
// bow +x; the Gamo lies on her +z side, about a metre off, bow +x too, her deck two metres above Speedy's and her guns
// higher still. The camera stays on Speedy's side looking aft (−x), so the Gamo's wall is on the left of the frame.
// Four visits:
//   HOOK   CUT.s1..s2   Cochrane at the wheel, the Gamo's guns above his deck; the camera pushes toward him
//   FIRE   CUT.s5..s6   the Gamo slides in and slams alongside, tangles; her broadside goes through Speedy's sails
//   BOARD  CUT.s7..s8   the crew blacken their faces and climb the Gamo's side; only the doctor is left at the wheel
//   loop   CUT.back..end   the last line cuts back here and lands on frame 0's picture (loopBack); the place plays at
//                          t − end, its state just before frame 0
// Everything is a pure function of t.
import * as THREE from 'three';
import { matte } from '@kit/toy/mat.js';
import { M, pipe, rbox } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, smoke } from '@kit/toy/fx.js';
import { bob } from '@kit/toy/water.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { groundMax, stairsGround } from '@kit/actor/ground.js';
import { loopBack } from '@kit/stage/flight.js';
import { makeSpeedy, makeGamo, cloth, redEnsignTex, spainFlagTex, sootPot, sootable, bicorne, COCHRANE, DOCTOR, TARS, SPANISH, SP, GA } from '../ships.js';
import { seaSet } from '../seaset.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const END = CUT.end;
const GX = 2, GZ = 9.1, GZ_OFF = 3.6; // the Gamo's place relative to Speedy, and how far off she is before the slam
const SLAM = [CUT.s5 + 0.05, W.alongside + 0.1];
const SUN = sunAt(MOOD.DAY, 250, 48); // high sun from Speedy's port quarter, so faces turned forward are lit
const between = (t, a, b) => t >= a && t < b;
const smooth = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

export function buildAlong() {
  const g = new THREE.Group(), timed = [];
  const sea = seaSet({ coast: [-260, -820], face: 0.25, boats: [[-180, -300, 0.4], [120, -420, -0.3], [-420, -520, 1.2]], birds: [-6, 6, 4], seed: 2 });
  g.add(sea.g);
  timed.push(sea.update);

  // ---- the two ships, lashed together by the tangle; they ride the swell as one ----
  const PR = new THREE.Group();
  g.add(PR);
  const sp = makeSpeedy({ propped: true, skylight: false });
  PR.add(sp);
  const ga = makeGamo();
  PR.add(ga);
  const S = sp.userData, Gm = ga.userData;
  const gamoZ = (t) => (between(t, CUT.s5 - 0.5, SLAM[1]) ? GZ + GZ_OFF * (1 - smooth((t - SLAM[0]) / (SLAM[1] - SLAM[0])) ** 1.6) : GZ);
  // the tangle: lines from Speedy's yardarms caught in the Gamo's shrouds (there once she is alongside)
  const tangle = new THREE.Group();
  for (const [x, y, x2, y2] of [[SP.FORE + 0.25, S.deckAt(SP.FORE) + 14 * 0.42, SP.FORE - 1.2, 6.4], [SP.MAIN + 0.25, S.deckAt(SP.MAIN) + 15.2 * 0.42, SP.MAIN + 1.4, 6.0], [SP.MAIN + 0.25, S.deckAt(SP.MAIN) + 15.2 * 0.66, SP.MAIN - 0.4, 8.2]]) {
    const z = 5.0;
    tangle.add(M(pipe([[x, y, z - 0.6], [(x + x2) / 2, Math.min(y, y2) - 0.5, z + 0.2], [x2, y2, GZ - Gm.sideZ(x2 - GX) + 0.5]], 0.03, 5, 12), matte('#2a2228', 0.7), { cast: false }));
  }
  tangle.traverse((o) => { o.userData.floats = true; });
  PR.add(tangle);
  // Speedy's ensign at the stern staff (the red ensign: she fought under her own colours); the Gamo's at hers
  const ens = cloth(redEnsignTex(), { w: 1.6, h: 0.8, seed: 2 });
  ens.position.set(S.ensign.x, S.ensign.y1 - 0.4, 0);
  ens.rotation.y = Math.PI; // flies aft (−x) with the wind from ahead of the beam
  sp.add(ens);
  const gEns = cloth(spainFlagTex(), { w: 2.6, h: 1.6, seed: 5 });
  gEns.position.set(Gm.ensign.x, Gm.ensign.y1 - 0.8, 0);
  gEns.rotation.y = Math.PI;
  ga.add(gEns);
  timed.push((t) => { ens.userData.update(t, 1); gEns.userData.update(t + 3, 1); });
  // the Gamo's near (−z) broadside: run out, depressed as far as it goes
  const GUN_ELEV = -0.09;
  for (const gun of Gm.guns.neg) gun.userData.elev(GUN_ELEV);
  const fire = Gm.guns.neg.map((gun, i) => ({ gun, t: W.fired + 0.04 + i * 0.045, home: gun.position.clone() }));
  const muzzle = (gun) => { // in PR space, with the Gamo alongside
    const a = GUN_ELEV, s = 0.82, d = -0.1 * s + 2.2 * s * Math.cos(a);
    return [gun.position.x + GX, gun.position.y + s * (0.7 + 2.2 * Math.sin(a)), GZ + gun.position.z - d];
  };
  // ---- people ----
  const deckSp = (x, z) => (Math.abs(z) < S.sideZ(x) - 0.12 && Math.abs(x) < SP.L / 2 - 0.4 ? S.deckAt(x, z) : -Infinity);
  const deckGa = (x, z) => { const lx = x - GX, lz = z - GZ; return Math.abs(lz) < Gm.sideZ(lx) - 0.1 && Math.abs(lx) < GA.L / 2 - 0.6 ? Gm.deckAt(lx, lz) : -Infinity; };
  // the boarding ladder: treads from Speedy's deck, over both rails, and down onto the Gamo's deck (boarding visit only)
  const BX = -3.3, Z0 = -0.6, Z1 = GZ - Gm.sideZ(BX - GX) + 0.08, Z2 = Z1 + 1.0;
  const Y0 = S.deckAt(BX), Y1 = Gm.deckAt(BX - GX) + 1.3, Y2 = Gm.deckAt(BX - GX);
  const UP = 11, DN = 3;
  const upG = stairsGround({ x0: BX, z0: Z0, x1: BX, z1: Z1, y0: Y0, y1: Y1, steps: UP, halfWidth: 0.4 });
  const dnG = (x, z) => (Math.abs(x - BX) <= 0.4 && z > Z1 && z <= Z2 ? Y1 - (Y1 - Y2) * Math.min(DN, Math.floor(((z - Z1) / (Z2 - Z1)) * DN) + 1) / DN : -Infinity);
  const ladder = new THREE.Group();
  const tread = matte('#b8895a', 0.7), stringer = matte('#6a4630', 0.7);
  for (let i = 1; i <= UP; i++) { const z = Z0 + ((i - 0.5) / UP) * (Z1 - Z0) + 0.025, y = Y0 + (i / UP) * (Y1 - Y0); ladder.add(M(rbox(0.8, 0.06, (Z1 - Z0) / UP + 0.045, 0.01), tread, { at: [BX, y - 0.03, z] })); }
  for (let i = 1; i <= DN; i++) { const z = Z1 + ((i - 0.5) / DN) * (Z2 - Z1), y = Y1 - (i / DN) * (Y1 - Y2); ladder.add(M(rbox(0.8, 0.06, (Z2 - Z1) / DN - 0.01, 0.01), tread, { at: [BX, y - 0.03, z] })); }
  const len = Math.hypot(Z1 - Z0, Y1 - Y0), ang = Math.atan2(Y1 - Y0, Z1 - Z0);
  for (const dx of [-0.43, 0.43]) ladder.add(M(rbox(0.07, 0.22, len + 0.3, 0.02), stringer, { at: [BX + dx, (Y0 + Y1) / 2 - 0.08, (Z0 + Z1) / 2], rot: [-ang, 0, 0] }));
  PR.add(ladder);
  const onLadder = (f) => (x, z) => (ladder.visible ? f(x, z) : -Infinity);
  const cast = makeCast(PR, { ground: groundMax(deckSp, deckGa, onLadder(upG), onLadder(dnG)) });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const WH = SP.WHEEL, hub = [WH + 0.22, S.deckAt(WH) + 0.82, 0];
  const yD = (x) => S.deckAt(x);
  // Cochrane at the wheel (hook, fire); in the boarding visit he leads the climb
  const HELM = [WH - 0.07, yD(WH - 0.07), -0.66], HELMYAW = 1.75; // beside the wheel, a hand on its spokes, turned to the camera
  const coc = add('cochrane', COCHRANE, { at: HELM, yaw: HELMYAW, face: 'stern' });
  bicorne(coc.actor);
  const spoke = (side) => [hub[0] + 0.02, hub[1] + 0.22 * (side > 0 ? 1 : 0.4), side * 0.4];
  coc.at(-10).reach([hub[0], hub[1] + 0.06, -0.62], { hand: 'R', hold: CUT.s7 + 9.9 }); // on the handle at the wheel's rim
  coc.at(-10).lookAt([GX - 4, 4.6, 5.2], { dur: 0.1 }).face('stern');
  coc.at(W.tiny - 0.2).lookAt([6, 3.6, 0.4], { dur: 1.2 }).face('smug');
  // fire: he looks at the Gamo as she closes, then up at his sails when the shot goes over
  coc.at(CUT.s5 - 0.5).lookAt([0, 4.4, 4.6], { dur: 1.0 }).face('stern');
  coc.at(W.sails - 0.3).lookAt([2, 11, -0.5], { dur: 0.8 }).face('wide');
  coc.at(W.high + 0.1).lookAt([8, 3.8, -0.4], { dur: 0.8 }).face('smug');
  // the gun crews at the propped guns on the Gamo's side (+z): profile to the camera
  const CREW = [[2.2, 1], [-2.2, 3], [-4.4, 0]].map(([px, k], i) => {
    const r = add('crew' + i, TARS[k], { at: [px + 0.75, yD(px), 1.55], yaw: Math.PI * 0.62, face: 'calm' });
    r.at(-10).reach([px + 0.15, yD(px) + 0.75, 1.9], { hand: 'R', hold: 100 });
    r.at(-10).lookAt([px + 2, 4.6, 4.5], { dur: 0.1 }).face('stern');
    r.at(CUT.s5).lookAt([px, 4.0, 4.8], { dur: 0.6 }).face('stern');
    r.at(SLAM[1] - 0.05).gasp(0.6);
    r.at(W.fired + 0.05 + i * 0.08).lookAt([px + 1, 4.6, 4], { dur: 0.3 }).face('shock');
    r.at(W.tore + 0.2 + i * 0.12).lookAt([px + 2.5, 10.5, 0.6], { dur: 1.1 }).face('wide');
    r.at(W.high + 0.15 + i * 0.1).lookAt([px + 6, 3.4, -1], { dur: 0.9 }).face(i === 1 ? 'happy' : 'smug');
    return r;
  });
  // the boarding party: Cochrane and five hands. FOOT: where they climb, at the Gamo's battens
  const GADECK = (k) => [BX + 1.6 - k * 0.75, Y2, Z2 + 0.7 + (k % 2) * 0.7];
  // up the ladder, over the rails, down onto the Gamo's deck and aside
  const climb = (r, t0, k) => {
    r.at(t0).walkTo([BX, Y0, Z0 - 0.1], { speed: 2.2, yaw: 0 }).then.walkTo([BX, Y1, Z1 - 0.05], { speed: 1.8, yaw: 0 }).then.walkTo([BX, Y2, Z2 + 0.1], { speed: 1.5, yaw: 0 }).then.walkTo(GADECK(k), { speed: 1.4 });
  };
  const B_START = CUT.s7 - 0.01;
  coc.at(B_START).stand({ at: [BX + 0.35, yD(BX), -1.0], yaw: -0.2 });
  coc.at(B_START).lookAt([BX, 5.2, 4.2], { dur: 0.1 }).face('stern');
  climb(coc, W.sent - 0.1, 0);
  const boarders = [];
  const POT = [-5.05, -0.75];
  const PLAN = [[1, [BX + 1.0, -1.1], W.across - 0.3, 'climb'], [3, [BX + 0.75, -0.55], W.across + 0.5, 'climb'], [0, [-5.6, -0.25], W.faces + 0.0, 'soot'], [5, [-5.5, -1.3], W.faces + 0.3, 'soot'], [2, [-4.55, -0.15], W.faces + 0.6, 'soot']];
  PLAN.forEach(([k, [x, z], tc, kind], i) => {
    const r = add('boarder' + i, TARS[k], { at: [x, yD(x), z], yaw: kind === 'soot' ? -Math.PI / 2 + (i - 3) * 0.3 : 0.1, face: 'stern' });
    r.at(-10).lookAt([BX, 5, 4], { dur: 0.1 });
    if (kind === 'soot') {
      // dip a hand in the soot pot, then rub it over the face
      r.at(W.blackened - 0.45 + i * 0.08).reach([POT[0], yD(BX) + 0.42, POT[1]], { hand: 'R', hold: 0.3 }).face('smug');
      r.at(W.blackened + 0.0 + i * 0.08).reach(() => { const p = new THREE.Vector3(); r.headStage(W.faces, p); return [p.x + 0.12, p.y - 0.05, p.z]; }, { hand: 'R', hold: 0.45 });
      r.at(W.blackened + 0.05 + i * 0.08).reach(() => { const p = new THREE.Vector3(); r.headStage(W.faces, p); return [p.x + 0.12, p.y - 0.02, p.z]; }, { hand: 'L', hold: 0.4 });
      r.at(W.faces - 0.25).face('angry');
          } else {
      r.at(W.sent).lookAt([BX, 5, 4.2], { dur: 0.6 }).face('angry');
          }
    climb(r, tc, i + 1);
    boarders.push({ r, soot: kind === 'soot' ? sootable(r.actor) : null, t0: W.blackened + 0.05 + i * 0.08 });
  });
  const pot = sootPot();
  pot.position.set(POT[0], yD(POT[0]), POT[1]);
  PR.add(pot);
  // the doctor: at the wheel all through the boarding (hands on the spokes), alone at the end
  const DOC = [WH + 0.62, yD(WH + 0.62), 1.32];
  const doc = add('doctor', DOCTOR, { at: DOC, yaw: -1.3, face: 'worried' });
  doc.at(-10).lookAt([BX, 4.6, 3.6], { dur: 0.1 }).face('worried');
  doc.at(W.pirates + 0.4).lookAt([-11, yD(-9) + 1.5, 2.3], { dur: 0.8 });
  doc.at(W.doctor - 0.1).lookAt([-11, yD(-9) + 1.6, 2.3], { dur: 0.7 }).face('worried');
  doc.at(W.wheel).face('deadpan');
  // the Spanish at the Gamo's rail, looking down at Speedy (hook and fire)
  const SPAN = [[-6.5, 0], [-2.0, 1], [2.6, 2], [6.0, 3], [-10, 2]].map(([lx, k], i) => {
    const z = GZ - Gm.sideZ(lx) + 0.62, x = lx + GX;
    const r = add('spanish' + i, SPANISH[k], { at: [x, Gm.deckAt(lx, 3.5), z], yaw: Math.PI, face: 'angry' });
    r.at(-10).lookAt([x - 1, 2.6, 0.5], { dur: 0.1 });
    r.at(W.fired + 0.6 + i * 0.1).lookAt([x - 1, 9, -1], { dur: 1.2 }).face('smug');
    return r;
  });

  // ---- effects: the slam, the broadside, the shot through the sails ----
  const fx = puffs();
  g.add(fx.g);
  for (const x of [-6, -3, 0, 3, 6]) fx.burst(SLAM[1], [x, 2.2, 3.6], { count: 5, size: 0.5, color: '#c9b48a', life: 0.9, spread: 0.6, opacity: 0.5, seed: 40 + x });
  for (const f of fire) {
    const m = muzzle(f.gun);
    fx.burst(f.t, [m[0], m[1], m[2] - 0.5], { count: 9, size: 1.3, color: ['#f4f0ea', '#cfc8cc'], life: 2.6, spread: 1.6, rise: 0.25, drift: [-0.4, 0.1, -0.5], opacity: 0.8, seed: Math.round(f.t * 100), flash: 0.9 });
  }
  // the shot strikes the sails: canvas shreds puff from the topsails
  const SAILHITS = [[SP.FORE + 0.5, 9.4, 1.8], [SP.FORE + 0.5, 11.6, -0.8], [SP.MAIN + 0.5, 10.2, 1.4], [SP.MAIN + 0.5, 12.8, 0.4], [SP.MAIN + 0.5, 9.0, -1.6]];
  SAILHITS.forEach(([x, y, z], i) => fx.burst(W.fired + 0.12 + i * 0.13, [x, y, z], { count: 6, size: 0.35, color: '#efe6cc', life: 1.0, spread: 0.7, opacity: 0.8, seed: 70 + i }));
  const gunSmoke = smoke({ at: (t) => [(-14 + ((t * 9) % 30)) + GX, 4.3, GZ - 4.8], rate: 22, life: 4.5, rise: 0.35, drift: [-0.6, -0.7], size: [1.2, 5.5], color: ['#f2eeea', '#c9c2c8'], opacity: 0.55, from: W.fired + 0.05, to: W.fired + 1.1, seed: 9 });
  g.add(gunSmoke.g);
  timed.push((t) => { fx.update(t); gunSmoke.update(t); });
  // flying shot: dark balls from the muzzles over the deck into the sails (a couple of frames each)
  const balls = fire.filter((_, i) => i % 3 === 1).map((f, i) => {
    const b = M(new THREE.SphereGeometry(0.09, 10, 8), matte('#1d1c24', 0.4), { cast: false });
    b.userData.floats = true;
    PR.add(b);
    const [hx, hy, hz] = SAILHITS[i % SAILHITS.length];
    return { b, t0: f.t, a: muzzle(f.gun), z: [hx + (i - 2) * 0.6, hy + 1.0, hz - 6] };
  });
  timed.push((t) => {
    for (const { b, t0, a, z } of balls) {
      const k = (t - t0) / 0.16;
      b.visible = k > 0 && k < 1;
      if (b.visible) b.position.set(a[0] + (z[0] - a[0]) * k, a[1] + (z[1] - a[1]) * k, a[2] + (z[2] - a[2]) * k);
    }
  });

  // ---- the flights ----
  const yW = yD(WH);
  const shots = [
    // HOOK: from mid-deck by the port rail, the Gamo's wall on the left with her muzzles over Speedy's deck; push to
    // Cochrane at the wheel (frame 0's picture is this shot's first pose)
    { name: 'along: the tiny ship against the giant', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 26, pace: 'push',
      T: [CUT.s1, W.giant, CUT.s2],
      pos: [[-2.6, yW + 1.5, -2.6], [-5.2, yW + 1.35, -2.1], [-5.5, yW + 1.33, -2.05]],
      look: [[-8.6, yW + 1.7, 0.2], [-8.4, yW + 1.25, -0.6], [-8.4, yW + 1.22, -0.65]],
      fov: [48, 40, 39], focusOn: HELM.map((v, i) => v + [0, 1.4, 0][i]), K: 55, band: 0.05 },
    // FIRE: from the bow, looking aft along the gun crews: the Gamo slams in on the left, fires; the shot goes
    // through the sails overhead; the crew look up
    { name: 'along: she slams alongside and fires over the deck', from: CUT.s5, to: CUT.s6, in: 'whip', mood: SUN, shadow: 28, pace: 'push',
      T: [CUT.s5, W.tangled, W.fired, W.tore, W.high, CUT.s6],
      pos: [[8.4, yW + 1.55, 1.95], [7.6, yW + 1.5, 1.9], [7.2, yW + 1.55, 1.9], [6.9, yW + 1.65, 1.85], [6.4, yW + 1.7, 1.8], [6.2, yW + 1.72, 1.8]],
      look: [[-4, yW + 1.5, 1.3], [-4, yW + 2.2, 1.6], [-4, yW + 3.0, 1.8], [-3.5, yW + 4.8, 1.2], [-4.5, yW + 3.2, 1.0], [-4.8, yW + 3.0, 1.0]],
      fov: [48, 50, 52, 56, 54, 53], focusOn: [-1, yW + 2.2, 1.6], K: 45, band: 0.05 },
    // BOARD: looking aft from forward of the climb: the hands go up the Gamo's side, three blacken their faces at the
    // soot pot, follow; the camera pushes aft past the empty deck to the doctor alone at the wheel
    { name: 'along: every man across, the doctor alone', from: CUT.s7, to: CUT.s8, in: 'whip', mood: SUN, shadow: 26, pace: 'push',
      T: [CUT.s7, W.blackened, W.pirates, W.doctor, W.wheel, CUT.s8],
      pos: [[-12.6, yW + 1.9, 1.7], [-12.2, yW + 1.7, 1.75], [-11.8, yW + 1.6, 1.8], [-11.1, yW + 1.45, 1.95], [-10.9, yW + 1.42, 2.0], [-10.85, yW + 1.42, 2.0]],
      look: [[-3.0, yW + 2.6, 2.6], [-3.6, yW + 1.9, 1.0], [-4.2, yW + 1.7, 0.8], [-6.0, yW + 1.35, 1.1], [-6.4, yW + 1.3, 1.15], [-6.45, yW + 1.3, 1.15]],
      fov: [60, 56, 54, 50, 50, 50], focusOn: [BX - 2, yW + 1.5, 0.2], K: 50, band: 0.05 },
  ];
  shots.push(loopBack(shots[0], CUT.back, END - 1 / 30, { lead: 0.15, name: 'loop: back to Cochrane against the giant, frame 0' }));
  const labels = [
    ['BROADSIDE', { at: [-2 + GX, 5.0, GZ - 5.6], from: W.fired + 0.1, to: W.tore - 0.05, size: 0.055 }],
    ['OVER THE DECK', { at: [SP.MAIN, 9.6, 0.8], from: W.high - 0.05, to: CUT.s6 - 0.02, size: 0.055, icon: 'tick' }],
    ['BLACKENED FACES', { at: [POT[0] - 0.3, yW + 2.35, POT[1]], from: W.blackened, to: W.only - 0.1, size: 0.05 }],
    ['ONLY THE DOCTOR', { at: [WH + 0.62, yW + 2.2, 1.32], from: W.doctor - 0.05, to: CUT.s8 - 0.02, size: 0.055 }],
  ];

  const pick = (t) => (t < CUT.s2 ? 'hook' : t < CUT.s6 ? 'fire' : 'board');
  return {
    g, cast, shots, labels,
    update(gt) {
      const t = gt >= CUT.back ? gt - END : gt; // the loop shot shows this place just before frame 0
      const v = pick(t);
      const b = bob(t, 3, 0.35);
      PR.position.y = b.y;
      PR.rotation.set(b.roll, 0, b.pitch);
      ga.position.set(GX, 0, gamoZ(t));
      // the slam: a jolt through both hulls
      const j = between(t, SLAM[1], SLAM[1] + 0.5) ? Math.sin((t - SLAM[1]) * 30) * Math.exp(-(t - SLAM[1]) * 9) * 0.06 : 0;
      ga.position.z += j * 2;
      ga.rotation.x = j;
      tangle.visible = t >= SLAM[1] || t < CUT.s5 - 0.5;
      S.torn(t >= W.fired + 0.1 && t < CUT.back - 1 ? 1 : 0);
      for (const f of fire) {
        const k = t - f.t, rec = k > 0 && k < 1.6 ? Math.exp(-k * 3) * Math.min(1, k / 0.04) * 0.5 : 0;
        f.gun.position.set(f.home.x, f.home.y, f.home.z + rec);
      }
      pot.visible = ladder.visible = v === 'board';
      const show = { cochrane: true, doctor: v === 'board' };
      for (const ro of cast.roles) {
        const n = ro.name;
        const vis = n in show ? show[n] : n.startsWith('crew') || n.startsWith('spanish') ? v !== 'board' : n.startsWith('boarder') ? v === 'board' : true;
        ro.actor.g.visible = vis;
      }
      if (v === 'board') coc.actor.g.visible = true;
      for (const bd of boarders) if (bd.soot) bd.soot(v === 'board' ? (t - bd.t0) / 0.5 : 0);
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
