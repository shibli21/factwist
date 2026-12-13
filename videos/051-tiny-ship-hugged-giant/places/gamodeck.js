// 051 place: THE GAMO'S DECK. El Gamo at the origin, bow +x; Speedy pressed against her port (-z) side, below her
// rail (only Speedy's masts and sails show over it). Four visits:
//   fire      CUT.fire..over         from forward on the port side, aft along her guns: the gunners in profile touch
//                                    off the broadside, gun after gun, point blank down at Speedy; recoil, flash, smoke
//   massed    CUT.massed..crazier    from the port rail, inboard: the Spanish crew surge toward the lens to board, belaying
//                                    pins up; the leader goes purple and steams
//   pirates   CUT.pirates..doctor    from inboard, toward the port rail: Speedy's men come over it at the top of the
//                                    boarding ladder, faces blackened like pirates, grinning; two Spanish hands recoil
//   flagdown  CUT.flagdown..final    from beyond her stern: a sooty sailor hauls the Spanish ensign down; the Spanish in
//                                    the waist, pins raised, see it come down, think their officers have struck, and
//                                    lower their arms. No blade is drawn.
// Everything is a pure function of t.
import * as THREE from 'three';
import { bob } from '@kit/toy/water.js';
import { puffs, smoke } from '@kit/toy/fx.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { groundMax } from '@kit/actor/ground.js';
import { makeSpeedy, makeGamo, cloth, spainFlagTex, redEnsignTex, sootPot, GA, SP } from '../ships.js';
import { M as Mesh } from '@kit/toy/parts.js';
import { matte } from '@kit/toy/mat.js';
import { seaSet } from '../seaset.js';
import { TAR, SPANISH, OFFICER, NOON, SMOKY, sunAt, soot, belayingPin, linstock, boardingLadder, tiny, visitOf, seg, deckGround } from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const VISITS = [['fire', CUT.fire], ['massed', CUT.massed], ['pirates', CUT.pirates], ['flagdown', CUT.flagdown]];
const SPX = -2, SPZ = -9.1; // Speedy alongside (the same lie as in along.js, seen from the Gamo)

export function buildGamoDeck() {
  const g = new THREE.Group(), timed = [];
  const sea = seaSet({ sea: { color: '#1a7fae', chop: 0.7, rough: 0.2 }, coast: [-300, 820], face: Math.PI + 0.3, boats: [[-200, 300, 0.4]], birds: [-14, 8, 0], seed: 13 });
  g.add(sea.g);
  timed.push(sea.update);
  const PR = new THREE.Group();
  g.add(PR);
  const ga = makeGamo();
  const sp = makeSpeedy({ propped: true, skylight: false });
  sp.position.set(SPX, 0, SPZ);
  PR.add(ga, sp);
  const Gm = ga.userData, S = sp.userData;
  const yD = (x, z = 0) => Gm.deckAt(x, z);
  const spEns = cloth(redEnsignTex(), { w: 1.6, h: 0.8, seed: 2 });
  spEns.rotation.y = Math.PI;
  spEns.position.set(S.ensign.x - 0.02, S.ensign.y1 - 0.45, 0);
  sp.add(spEns);
  // the Spanish ensign: at the truck, then hauled down to the rail on "tore down"
  const flag = cloth(spainFlagTex(), { w: 2.6, h: 1.6, seed: 5 });
  flag.rotation.y = Math.PI;
  ga.add(flag);
  const DOWN = [W.tore - 0.05, W.flag2 + 0.3];
  const fy = (t) => Gm.ensign.y1 - 0.8 - (Gm.ensign.y1 - 0.8 - (Gm.ensign.y0 + 0.9)) * ease(seg(t, DOWN[0], DOWN[1]));
  timed.push((t) => { flag.position.set(Gm.ensign.x, fy(t), 0); flag.userData.update(t, 1 - 0.55 * ease(seg(t, DOWN[0], DOWN[0] + 0.9))); spEns.userData.update(t + 2, 1); });
  // the boarding ladder hangs from Speedy's deck over both rails (staging; built in Speedy's space)
  const lad = boardingLadder(S.deckAt, { GX: -SPX, GZ: -SPZ, sideZ: Gm.sideZ, deckAt: Gm.deckAt }, { BX: -4.0, Z0: -0.6 });
  sp.add(lad.g);
  const ladG = (x, z) => lad.ground(x - SPX, z - SPZ);
  // the far crowd (stand-ins) along the starboard side and forward
  const crowd = new THREE.Group();
  for (let i = 0; i < 18; i++) { const lx = -12 + i * 1.6, z = Gm.sideZ(lx) - 0.6 - (i % 3 === 0 ? 0.8 : 0); const m = tiny(500 + i, '#d8262e'); m.position.set(lx, yD(lx, z), z); m.rotation.y = -0.4 + (i % 2) * 0.8; crowd.add(m); }
  ga.add(crowd);

  const deckGa = deckGround(Gm.deckMesh, PR); // (the deck as drawn)
  const cast = makeCast(PR, { ground: groundMax(deckGa, ladG) });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const pins = [];
  const pinFor = (r, t = -100) => { const p = belayingPin(); PR.add(p); cast.attach(p, t, r.actor.sockets.handR, 'tool'); pins.push([p, r]); return p; };

  // ================= FIRE =================
  const gunZ = (x) => -(Gm.sideZ(x) - 1.25);
  const NEAR = [13, 9, 5];
  const gunners = NEAR.map((px, i) => {
    const r = add('gunner' + i, SPANISH(i + 1), { at: [px - 0.8, yD(px - 0.8, gunZ(px) + 0.7), gunZ(px) + 0.7], yaw: 2.2, face: 'angry' });
    const ls = linstock(); PR.add(ls); cast.attach(ls, -100, r.actor.sockets.handR, { pos: [0, -0.1, 0], rot: [0.5, 0, 0] }); pins.push([ls, r]);
    r.at(-10).lookAt([px, yD(px) + 0.6, gunZ(px) - 0.6], { dur: 0.1 });
    r.at(-10).reach([px - 0.5, yD(px) + 1.0, gunZ(px) + 0.5], { hand: 'R', hold: 10 + 23.6 + i * 0.2 }); // (the linstock held up, clear of the deck)
    return r;
  });
  // the broadside ripples aft from the bow: gun k (port side, x = 15 - 2k) fires at FIRE(k)
  const FIRE = (k) => W.fired1 + 0.05 + k * 0.1;
  const guns = Gm.guns.neg.map((gun) => ({ gun, x: gun.position.x, home: gun.position.clone() })).sort((a, b) => b.x - a.x);
  guns.forEach((f, k) => { f.t = FIRE(k); f.gun.userData.elev(-0.09); });
  gunners.forEach((r, i) => {
    const t = guns.find((f) => Math.abs(f.x - NEAR[i]) < 0.1).t;
    r.at(t - 0.45).reach([NEAR[i] - 0.45, yD(NEAR[i]) + 1.12, gunZ(NEAR[i]) + 0.42], { hand: 'R', hold: 0.4, in: 0.18 }).face('angry');
    r.at(t + 0.02).flinch().face('shock');
    r.at(t + 0.6).face('smug').lookAt([NEAR[i] + 4, yD(NEAR[i]) + 1.5, gunZ(NEAR[i]) + 2.0], { dur: 0.5 });
    r.at(t + 0.3).reach([NEAR[i] - 0.5, yD(NEAR[i]) + 1.0, gunZ(NEAR[i]) + 0.5], { hand: 'R', hold: 30, in: 0.3 }); // (back up, clear of the deck)
  });
  const fx = puffs();
  g.add(fx.g);
  const muzzle = (x) => [x, yD(x) + 0.82 * 0.7 - 0.12, -(Gm.sideZ(x) + 0.55)];
  for (const f of guns) {
    const m = muzzle(f.x);
    fx.burst(f.t, m, { count: 9, size: 1.4, color: ['#fbf8f2', '#d6cfd4'], life: 2.4, spread: 1.6, rise: 0.3, drift: [-0.3, 0.1, -0.6], opacity: 0.85, seed: 200 + Math.round(f.x * 3), flash: 1.1 });
  }
  const bank = smoke({ at: (t) => [14 - ((t - W.fired1) * 18), yD(0) + 1.4, -(GA.B / 2 + 1.4)], rate: 18, life: 4, rise: 0.4, drift: [-0.4, -0.6], size: [1.5, 5.5], color: ['#f4f0ea', '#cfc8cc'], opacity: 0.55, from: W.fired1 + 0.05, to: W.blank + 0.3, seed: 31 });
  g.add(bank.g);
  timed.push((t) => { fx.update(t); bank.update(t); });

  // ================= MASSED =================
  const MX = [[-10.15, -1.45], [-9.1, -1.4], [-8.05, -1.45], [-9.7, -0.45], [-8.55, -0.4]];
  const massed = MX.map(([x, z], i) => {
    const r = add('mass' + i, i === 1 ? OFFICER : SPANISH(i), { at: [x, yD(x, z + 1.1), z + 1.1], yaw: Math.PI, face: 'angry' });
    pinFor(r);
    r.at(W.massed - 0.75 + (i % 3) * 0.1).walkTo([x, yD(x, z), z], { speed: 1.6, yaw: Math.PI });
    r.at(-10).lookAt([x, yD(x) + 1.2, -9], { dur: 0.1 });
    r.at(W.board - 0.2 + (i % 3) * 0.08).reach([x + 0.18, yD(x, z) + 1.42, z - 0.16], { hand: 'R', hold: 1.2 }).face('angry');
    return r;
  });
  massed[1].at(W.massed + 0.05).gag('purple', { dur: 1.3 }).gag('steam', { dur: 1.3 }).gag('tremble', { dur: 0.7 });
  massed[1].at(W.massed - 0.1).says(0.6);

  // ================= PIRATES =================
  // Speedy's men have just come down the plank onto the deck; faces blackened, they advance from the rail
  const PIR = [[[-6.0, -2.35], [-6.1, -1.45]], [[-5.15, -2.75], [-4.85, -2.0]], [[-6.85, -2.55], [-7.3, -1.75]]];
  const pirates = PIR.map(([[x0, z0], [x, z]], i) => {
    const r = add('pirate' + i, TAR(i + 2), { at: [x0, yD(x0, z0), z0], yaw: 0, face: 'angry' });
    soot(r, -50);
    const t0 = W.blackened - 0.3 + i * 0.2;
    r.at(t0).walkTo([x, yD(x, z), z], { speed: 0.9, yaw: 0 });
    r.at(-10).lookAt([-8.6, yD(-8) + 2.0, 2.4], { dur: 0.1 });
    r.at(W.pirates - 0.1 + i * 0.08).face('laugh');
    if (i === 1) r.at(W.pirates + 0.05).wave({ dur: 1.0, high: 0.95 });
    return r;
  });
  // the soot came from the galley: one carries the soot pot, one still has the sooty rag in his fist
  const pot = sootPot(); pot.scale.setScalar(0.6); pot.userData.floats = true; PR.add(pot);
  cast.attach(pot, -100, pirates[2].actor.sockets.handL, { pos: [0, -0.24, 0] });
  pins.push([pot, pirates[2]]);
  const rag = Mesh(new THREE.SphereGeometry(0.075, 10, 8), matte('#2e2629', 0.95), { scale: [1.3, 0.8, 1.0] }); rag.userData.floats = true; PR.add(rag);
  cast.attach(rag, -100, pirates[0].actor.sockets.handR, { pos: [0, -0.03, 0.02] });
  pins.push([rag, pirates[0]]);
  const shy = [[-8.2, -2.9, 0.9], [-3.9, -2.9, -0.9]].map(([x, z, yaw], i) => {
    const r = add('shy' + i, SPANISH(i + 3), { at: [x, yD(x), z], yaw, face: 'calm' });
    r.at(-10).lookAt([-6, yD(-6) + 2.8, -4.9], { dur: 0.1 });
    r.at(W.blackened + 0.1 + i * 0.1).gasp(0.7).face('shock');
    r.at(W.pirates - 0.05).walkTo([x + (i ? 0.5 : -0.5), yD(x), z + 1.0], { speed: 1.2, yaw }).face('worried');
    r.at(W.pirates).gag('pale', { dur: 1.2 }).gag('sweat', { dur: 0.9 });
    return r;
  });

  // ================= FLAGDOWN =================
  const SX = Gm.ensign.x + 0.26;
  const tar = add('flagtar', TAR(3), { at: [SX, yD(SX), -0.22], yaw: -Math.PI / 2 - 0.3, face: 'angry' });
  soot(tar, -50);
  const haul = (s) => (t) => { const y = Math.max(yD(SX) + 0.8, Math.min(fy(t) - 0.5, yD(SX) + 1.25)); return [Gm.ensign.x + 0.17, y + 0.15 * (1 + s * Math.sin(t * 10)), s * 0.09]; };
  tar.at(DOWN[0] - 0.35).reach(haul(-1), { hand: 'R', hold: DOWN[1] - DOWN[0] + 0.5 }).reach(haul(1), { hand: 'L', hold: DOWN[1] - DOWN[0] + 0.45 });
  tar.at(CUT.flagdown - 1).lookAt([-27, 6.6, -2.4], { dur: 0.3 });
  tar.at(W.tore + 0.3).lookAt([-27, 6.8, -2.4], { dur: 0.6 }).face('smug');
  tar.at(W.thought).lookAt([-7, yD(-7) + 1.5, 0], { dur: 0.9 }).face('smug');
  const b2 = add('guard', TAR(0), { at: [-13.8, yD(-13.8), 2.3], yaw: 1.9, face: 'angry' });
  soot(b2, -50);
  b2.at(-10).lookAt([-7, yD(-7) + 1.4, 0.5], { dur: 0.1 });
  b2.at(W.stopped + 0.1).face('smug');
  const SPN = [[-8.4, -2.6, 0], [-7.6, -1.65, 1], [-8.9, 1.5, 2], [-6.3, -2.2, 3], [-4.9, 0.6, 0], [-9.6, -1.4, 1]];
  const struck = SPN.map(([x, z, k], i) => {
    const r = add('sp' + i, SPANISH(k), { at: [x, yD(x, z), z], yaw: -Math.PI / 2 + (z > 0 ? 0.25 : -0.25), face: 'angry' });
    pinFor(r);
    r.at(-10).reach([x - 0.3, yD(x) + 1.45, z - 0.12], { hand: 'R', hold: W.stopped - 0.1 + 10 + i * 0.12 });
    r.at(-10).lookAt([-15, yD(-15) + 1.4, -2.4], { dur: 0.1 });
    r.at(W.flag2 - 0.3 + i * 0.1).lookAt([Gm.ensign.x, fy(W.flag2) + 0.5, 0], { dur: 0.7 }).face('wide');
    r.at(W.thought + i * 0.1).lookAt([-17, yD(-17) + 1.6, -2.5], { dur: 0.6 }).face('shock');
    r.at(W.stopped + i * 0.08).face('sad');
    if (i % 2) r.at(W.stopped + 0.1 + i * 0.08).shrug(1.1);
    return r;
  });

  // ---- flights ----
  const yM = yD(0);
  const shots = [
    // FIRE: a hard cut to the gun line: from forward on the port side, aft along the guns, gunners in profile
    { name: 'fire: the Gamo fired her broadside, point blank', from: CUT.fire, to: CUT.over, in: 'cut', mood: sunAt(NOON, 60, 44), shadow: 26, pace: 'push',
      T: [CUT.fire, W.fired1, W.broadside2, W.blank, CUT.over],
      pos: [[18.5, yD(18.2) + 1.65, -0.5], [18.3, yD(18.2) + 1.63, -0.55], [17.9, yD(18) + 1.6, -0.62], [17.5, yD(17.5) + 1.58, -0.7], [17.4, yD(17.5) + 1.58, -0.72]],
      look: [[3.0, yM + 1.1, -3.2], [3.0, yM + 1.1, -3.2], [3.0, yM + 1.15, -3.25], [3.0, yM + 1.2, -3.3], [3.0, yM + 1.2, -3.3]],
      fov: [44, 44, 45, 46, 46], focusOn: [12.2, yM + 1.4, gunZ(13) + 0.7], K: [35, 40, 40, 45, 45], band: 0.03 },
    // MASSED: from the port rail, inboard: the Spanish surge toward the lens
    { name: 'massed: still, the Spanish massed to board', from: CUT.massed, to: CUT.crazier, in: 'dissolve', mood: sunAt(SMOKY, 340, 40), shadow: 16, pace: 'push',
      T: [CUT.massed, W.massed, W.board, CUT.crazier],
      pos: [[-9.1, yD(-9.1) + 2.2, -4.35], [-9.1, yD(-9.1) + 2.1, -4.3], [-9.1, yD(-9.1) + 2.02, -4.25], [-9.1, yD(-9.1) + 2.0, -4.24]],
      look: [[-9.1, yD(-9.1) + 1.3, 0.8], [-9.1, yD(-9.1) + 1.35, 0.5], [-9.1, yD(-9.1) + 1.45, 0.3], [-9.1, yD(-9.1) + 1.45, 0.3]],
      fov: [52, 50, 50, 50], focusOn: [-9.1, yD(-9.1) + 1.4, -1.4], K: [40, 50, 55, 55], band: 0.03 },
    // PIRATES: a whip across to the Gamo's deck, looking at her port rail where the ladder tops it: the sooty boarders
    { name: 'pirates: some blackened their faces to look like pirates', from: CUT.pirates, to: CUT.doctor, in: 'whip', dir: 1, mood: sunAt(SMOKY, 20, 38), shadow: 16, pace: 'push',
      T: [CUT.pirates, W.blackened, W.pirates, CUT.doctor],
      pos: [[-8.9, yD(-8) + 2.6, 2.9], [-8.75, yD(-8) + 2.5, 2.45], [-8.55, yD(-8) + 2.35, 1.85], [-8.5, yD(-8) + 2.32, 1.75]],
      look: [[-6.0, yD(-6) + 1.6, -2.6], [-6.0, yD(-6) + 1.6, -2.6], [-6.0, yD(-6) + 1.55, -2.5], [-6.0, yD(-6) + 1.55, -2.5]],
      fov: [50, 50, 50, 50], focusOn: [-6.0, yD(-6) + 1.4, -2.3], K: [40, 50, 60, 60], band: 0.03 },
    // FLAGDOWN: from beyond her stern, high on the falling flag, pushing forward over the stern onto the Spanish faces
    { name: 'flagdown: a sailor tore down the Spanish flag; they stopped fighting', from: CUT.flagdown, to: CUT.final, in: 'dissolve', mood: sunAt(SMOKY, 280, 44), shadow: 26, pace: 'push',
      T: [CUT.flagdown, W.tore, W.flag2, W.officers, W.stopped, CUT.final],
      pos: [[-28.5, 6.0, -2.4], [-28.0, 6.0, -2.42], [-26.2, 6.2, -2.5], [-20.6, 6.2, -2.65], [-17.0, 6.1, -2.7], [-16.5, 6.05, -2.7]],
      look: [[-12.0, 7.6, -0.6], [-11.8, 7.4, -0.6], [-11.0, 6.8, -0.7], [-9.0, 5.8, -0.9], [-7.8, 5.4, -1.0], [-7.6, 5.35, -1.0]],
      fov: [58, 56, 52, 46, 42, 42], focusOn: [-12, 5.6, 0], K: 30, band: 0.03 },
  ];

  return {
    g, cast, shots,
    update(t, camPos, camera, c) {
      const v = visitOf(VISITS, t, c);
      const b = bob(t, 4, 0.35);
      PR.position.y = b.y;
      PR.rotation.set(b.roll, 0, b.pitch);
      S.torn(v === 'fire' ? 0 : 1);
      for (const f of guns) {
        const k = t - f.t, rec = v === 'fire' && k > 0 && k < 1.6 ? Math.exp(-k * 3) * Math.min(1, k / 0.04) * 0.55 : 0;
        f.gun.position.set(f.home.x, f.home.y, f.home.z + rec);
      }
      lad.g.visible = v === 'pirates' || v === 'flagdown';
      crowd.visible = v !== 'flagdown';
      const show = (n) => {
        if (n.startsWith('gunner')) return v === 'fire';
        if (n.startsWith('mass')) return v === 'massed';
        if (n.startsWith('pirate') || n.startsWith('shy')) return v === 'pirates';
        return v === 'flagdown';
      };
      for (const ro of cast.roles) ro.actor.g.visible = show(ro.name);
      for (const [p, r] of pins) p.visible = r.actor.g.visible;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
