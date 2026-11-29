// 041 place: the HARBOUR MOUTH at first light. The Planter steams east (+x) at a steady speed; the camera rides with her
// (the flight's `adjust` adds her position). One visit, flight 5 (CUT.s5 to CUT.s6), one continuous flight:
//   the forts ahead; Smalls in the captain's coat and straw hat tugs the brim low and folds his arms like the captain;
//   he pulls the whistle cord and steam jets from the whistle; a long look at the sentry on the fort wall, who waves them
//   on; Fort Sumter slides past behind the pilothouse.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, brass, iron, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt, dir } from '@kit/toy/env.js';
import { smoke, glint, puffs } from '@kit/toy/fx.js';
import { makeSea, wake, bob } from '@kit/toy/water.js';
import { makeCast } from '@kit/actor';
import { makePlanter, makeFort, HD } from '../ships.js';
import { actor, SMALLS, SMALLS_COAT, SOLDIER, lantern, LANTERN_GRIP, strawHat, HAT_ON_HEAD, HAT_IN_HAND, glide } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;

// first light (blue, a pink rim on the east) and dawn (the sun just up, ahead of the ship)
const FIRST = {
  sunDir: dir(80, 7), sun: '#ffc6b0', sunI: 2.0,
  top: '#2d3a74', hor: '#d89aa8', gnd: '#1d2036', glow: 1.8, disc: 8, envI: 0.95,
  haze: '#5a5a8a', hazeD: 0.0045, charTint: '#f0dcf0', charShadow: [0.52, 0.52, 0.74],
  bloom: 0.8, exposure: 1.25, sat: 1.05,
};
const S5 = sunAt(FIRST, 95, 8);

const V = 6; // m/s, about 12 knots
export const shipX = (t) => V * (t - 35.87); // Fort Sumter is behind the pilothouse as 'Even Fort Sumter let them pass' is said
const FORT_X = -26, FORT_Z = -46;

export function buildHarbour() {
  const g = new THREE.Group(), timed = [];
  const r = rng(31);
  // ================= sea, shores, forts =================
  const sea = makeSea({ size: 2200, color: '#1d6070', seed: 9, swell: 36, ripple: 5, chop: 0.8 });
  sea.mesh.position.set(200, 0, 0);
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  const fort = makeFort({ side: 34, h: 13 });
  at(fort, FORT_X, 0, FORT_Z, 0.3);
  g.add(fort);
  const sentry = makeCast(fort);
  // he stands on a firing step behind the parapet, so the merlons hide only his legs
  fort.add(M(rbox(1.1, 0.5, 0.9, 0.05), matte('#c9a48a', 0.85), { at: [8, fort.userData.top + 0.25, fort.userData.R * 0.72] }));
  const sen = sentry.add('sentry', actor(SOLDIER), { at: [8, fort.userData.top + 0.5, fort.userData.R * 0.72], yaw: 0.2, face: 'stern' });
  const sl = lantern(); fort.add(sl);
  sentry.attach(sl, -10, sen.actor.sockets.handL, LANTERN_GRIP);
  sen.at(-10).carry({ hand: 'L', carry: [0.4, -0.3, 0.45] });
  const toFort = (x, y, z) => { const dx = x - FORT_X, dz = z - FORT_Z, c = Math.cos(0.3), s = Math.sin(0.3); return [dx * c - dz * s, y, dx * s + dz * c]; };
  sen.at(CUT.s5).lookAt((t) => toFort(shipX(t) + 3, 5, 0), { dur: CUT.s6 - CUT.s5 });
  sen.at(W.waved - 0.15).wave({ hand: 'R', dur: 1.3, high: 0.9 });
  // the sentry's head in place space, for the long look at him
  const SENTRY = new THREE.Vector3(8, fort.userData.top + 1.75, fort.userData.R * 0.72).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.3).add(new THREE.Vector3(FORT_X, 0, FORT_Z));
  // low far shores with trees, a second fort on the north shore, a lighthouse
  const shore = (z, len, seed, x0 = -300) => {
    const s = new THREE.Group(), rr = rng(seed);
    s.add(M(new THREE.PlaneGeometry(len, 70), matte('#5a6a4a', 1), { rot: [-Math.PI / 2, 0, 0], at: [x0 + len / 2, 0.6, 0], cast: false }));
    for (let i = 0; i < len / 7; i++) s.add(M(new THREE.IcosahedronGeometry(2.5 + rr() * 3.5, 0), new THREE.MeshStandardMaterial({ color: ['#3f5a3c', '#4c6a42', '#35503a', '#5a6a40'][i % 4], roughness: 1, flatShading: true }), { at: [x0 + i * 7 + rr() * 4, 2 + rr() * 3, (rr() - 0.5) * 40], cast: false }));
    s.position.z = z;
    g.add(s);
  };
  shore(-260, 600, 4); shore(240, 600, 5);
  const moultrie = G(M(rbox(60, 6, 18, 0.4), matte('#b8a48a', 0.9), { at: [0, 3, 0] }), M(rbox(62, 1, 20, 0.2), matte('#8a7a6a', 0.9), { at: [0, 6.5, 0] }));
  at(moultrie, -60, 0, 200, 0.1); g.add(moultrie);
  const light = G(M(cyl(1.6, 22, 12, 2.4), paint('#efe6d2'), { at: [0, 11, 0] }), M(cyl(2.0, 3, 12), paint('#c44140'), { at: [0, 23.5, 0] }), M(new THREE.SphereGeometry(1.0, 12, 8), glow('#fff0c2', 3), { at: [0, 23.5, 0], cast: false }));
  at(light, 140, 0, -250); g.add(light);
  // buoys along the channel
  const buoys = [];
  for (let i = 0; i < 10; i++) {
    const b = G(M(new THREE.ConeGeometry(0.7, 1.8, 12), paint(i % 2 ? '#2f8f58' : '#c44140'), { at: [0, 0.6, 0] }), M(cyl(0.72, 0.3, 12), paint('#efe6d2'), { at: [0, -0.1, 0] }));
    at(b, -80 + i * 28, 0, i % 2 ? 16 : -14);
    g.add(b);
    buoys.push(b);
  }
  timed.push((t) => buoys.forEach((b, i) => { const k = bob(t, 40 + i, 1.3); b.position.y = k.y; b.rotation.set(k.roll * 2, 0, k.pitch * 2); }));

  // ================= the Planter =================
  const ship = makePlanter({ seed: 1 });
  g.add(ship);
  const U = ship.userData, dy = U.deckY;
  U.setNight(0.6);
  const sc = makeCast(ship);
  const S = U.wheelSpot, HH = U.helmHands;
  // Smalls at the wheel in the captain's coat and straw hat: tugs the brim low, folds his arms, pulls the whistle cord
  // he stands on a low step at the wheel, so his folded arms show above the pilothouse sill
  const STEP = 0.32;
  ship.add(M(rbox(0.7, STEP, 0.8, 0.03), matte('#6a4a30', 0.8), { at: [S[0], HD + STEP / 2, 0] }));
  // "Smalls put on the captain's coat and straw hat": in his work shirt he lifts the captain's coat off the hook on the
  // pilothouse post and swings it onto his shoulders (the coat-wearing Smalls takes over as it lands), then lifts the
  // straw hat off the window ledge and settles it on his head
  const SWAP = W.coat - 0.14;
  const shirt = sc.add('smalls5s', actor(SMALLS), { at: [S[0], HD + STEP, 0], yaw: Math.PI / 2, face: 'deadpan' });
  const s5 = sc.add('smalls5', actor(SMALLS_COAT), { at: [S[0], HD + STEP, 0], yaw: Math.PI / 2, face: 'deadpan' });
  const fortRel = (t) => [FORT_X - shipX(t), 9, FORT_Z];
  for (const ro of [shirt, s5]) {
    ro.at(CUT.s5 - 2).reach([HH[0], HH[1] + 0.3, 0.26], { hand: 'R', hold: W.smallsPut - 0.2 - (CUT.s5 - 2) }).reach([HH[0], HH[1] + 0.3, -0.26], { hand: 'L', hold: W.arms - 0.3 - (CUT.s5 - 2) });
    ro.at(CUT.s5).lookAt(fortRel, { dur: W.smallsPut - 0.3 - CUT.s5 });
  }
  const navy = matte('#23304e', 0.7);
  const coat = G(M(rbox(0.48, 0.66, 0.2, 0.06), navy, { at: [0, -0.33, 0] }), M(rbox(0.3, 0.08, 0.22, 0.03), navy, { at: [0, -0.02, 0] }), M(rbox(0.04, 0.5, 0.21, 0.01), matte('#c9a23a', 0.4), { at: [0.0, -0.36, 0.0] }));
  const HOOK = [S[0] - 0.75, HD + 1.6, -0.6];
  coat.position.set(...HOOK);
  coat.rotation.set(0, Math.PI / 2, 0);
  ship.add(coat);
  const COAT_GRIP = { pos: [0, -0.02, 0.05], rot: [0, Math.PI / 2, 0] }, BACK = { pos: [0, -0.4, -0.06], rot: [0, 0, 0] };
  const CG = [W.smallsPut + 0.45, SWAP - 0.04];
  shirt.at(W.smallsPut - 0.3).lookAt(HOOK, { dur: 0.9 });
  shirt.at(W.smallsPut - 0.1).pickUp(coat, { hand: 'R', dur: 0.35, grip: COAT_GRIP });
  shirt.at(CG[0] - 0.1).reach([S[0] - 0.1, HD + STEP + 1.45, 0.3], { hand: 'R', hold: CG[1] - CG[0] - 0.05, in: 0.25 });
  sc.attach(coat, CG[0], null, { place: HOOK });
  sc.attach(coat, CG[1], shirt.actor.sockets.head, BACK);
  const coatOn = glide(coat, ship, [shirt.actor.sockets.handR, COAT_GRIP], [shirt.actor.sockets.head, BACK], CG[0], CG[1]);
  const hat = strawHat();
  const LEDGE = [3.72, HD + 0.99, 0.82];
  hat.position.set(LEDGE[0], LEDGE[1] + 0.01, LEDGE[2]);
  hat.rotation.set(0, 0.4, 0);
  ship.add(hat);
  const BRIM = -0.484 * 0.6 * 0.34; // the hat group sits at a head centre: on the ledge its brim rests on the ledge
  const ON = [SWAP + 0.38, W.strawHat + 0.42];
  s5.at(SWAP - 0.05).lookAt(LEDGE, { dur: 0.8 });
  s5.at(SWAP + 0.05).pickUp(hat, { hand: 'R', dur: 0.3, grip: HAT_IN_HAND });
  s5.at(SWAP + 0.22).reach([S[0] + 0.2, HD + STEP + 1.72, 0.32], { hand: 'R', hold: ON[1] - (SWAP + 0.22) + 0.05, in: 0.3 });
  sc.attach(hat, ON[0], null, { place: LEDGE });
  sc.attach(hat, ON[1], s5.actor.sockets.head, HAT_ON_HEAD);
  const hatOn = glide(hat, ship, [s5.actor.sockets.handR, HAT_IN_HAND], [s5.actor.sockets.head, HAT_ON_HEAD], ON[0], ON[1]);
  timed.push((t) => { hat.children[0].position.y = t < ON[0] ? BRIM : 0; coat.visible = t < SWAP; });
  s5.at(W.strawHat + 0.45).lookAt([20, HD + 1.2, 0], { dur: 2.0 }).face('stern');
  s5.at(W.arms - 0.25).foldArms({ dur: W.blew - 0.45 - (W.arms - 0.25) });
  s5.at(W.captain2 - 0.2).lookAt(fortRel, { dur: 1.6 });
  const CORD = [S[0] + 0.15, HD + STEP + 2.05, 0.1];
  s5.at(W.blew - 0.25).pullLever(CORD, { hand: 'R', dir: [0, -1, 0], dist: 0.32, dur: 0.35, hold: 0.55 });
  s5.at(W.guards + 0.1).foldArms({ dur: CUT.s6 - W.guards });
  s5.at(W.sentries - 0.2).lookAt(fortRel, { dur: CUT.s6 - W.sentries }).face('deadpan');

  // ---- motion, smoke, wake ----
  const ST = U.stackTops;
  const stacks = ST.map((p, i) => smoke({ at: (b) => [shipX(b) + p[0], p[1], p[2]], rate: 10, life: 4, rise: 1.2, drift: [-2, 0.5], size: [0.9, 4.6], color: ['#34303a', '#8a8694'], opacity: 0.5, seed: 21 + i }));
  stacks.forEach((s) => { g.add(s.g); timed.push((t) => s.update(t)); });
  const wakes = [
    wake({ path: (b) => [shipX(b) + 16.5, 0, 0], len: 3.6, width: (a, sp) => 1.4 + 0.32 * sp * a, style: 'arms', refSpeed: 6, opacity: 0.8, tile: 9 }),
    wake({ path: (b) => [shipX(b) - 15, 0, 0], len: 3.2, width: [2.2, 7], style: 'churn', refSpeed: 5, opacity: 0.85, tile: 7 }),
    wake({ path: (b) => [shipX(b) - 3, 0, 5.2], len: 2.6, width: [0.9, 3], style: 'churn', refSpeed: 5, opacity: 0.7, tile: 6 }),
    wake({ path: (b) => [shipX(b) - 3, 0, -5.2], len: 2.6, width: [0.9, 3], style: 'churn', refSpeed: 5, opacity: 0.7, tile: 6 }),
  ];
  wakes.forEach((w) => { g.add(w.g); timed.push((t) => w.update(t)); });
  const steam = puffs();
  g.add(steam.g);
  for (let k = 0; k < 9; k++) { const tb = W.blew + 0.05 + k * 0.09; steam.burst(tb, [shipX(tb) - 3.0, HD + 5.25, 0], { count: 4, size: 0.8 + k * 0.08, color: '#f4f2ee', life: 1.6, spread: 0.35, opacity: 0.85, seed: 70 + k }); }
  timed.push((t) => steam.update(t));
  const stars = glint([{ at: (t) => [shipX(t) + 3.3, HD + 1.9, 0.3], size: 0.45, t0: W.strawHat + 0.1 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));
  timed.push((t) => {
    const b = bob(t, 6, 0.5);
    ship.position.set(shipX(t), b.y * 0.6, 0);
    ship.rotation.set(b.roll * 0.5, 0, b.pitch * 0.5);
    U.wheels.forEach((w) => { w.rotation.z = -shipX(t) / 2.5; });
    U.sheet.visible = false; // the sheet goes up later
  });

  // ================= flights (in the ship's frame: adjust adds her position) =================
  const ride = (t, pos, look) => { const x = shipX(t); pos.x += x; look.x += x; };
  const _aim = new THREE.Vector3(), _o = new THREE.Vector3();
  const F5 = [CUT.s5, W.smallsPut + 0.34, W.coat - 0.04, W.strawHat + 0.6, W.low, W.folded + 0.4, W.eachFort, W.whistle, W.waved + 0.15, W.sumter, CUT.s6];
  // the long look at the sentry: the aim swings onto him and back, with a narrow lens (fov keyed on that point)
  // from the sentries on: the aim holds on the fort (the sentry, then Fort Sumter as she passes it), rising over 1.2 s
  const sentryLook = (t) => { const x = Math.min(1, Math.max(0, (t - (W.sentries - 1.2)) / 1.6)); return x * x * (3 - 2 * x); };
  const FORTC = SENTRY.clone().add(new THREE.Vector3(0, -0.7, 0)); // after the wave: hold on the sentry, his wall under him
  const shots = [
    { name: 'harbour: the forts; coat, hat pulled low, arms folded; the whistle; the sentry waves; Fort Sumter', from: CUT.s5, to: CUT.s6, in: 'whip', dir: -1, mood: S5, shadow: 14, pace: 'push',
      adjust: (t, pos, look) => {
        ride(t, pos, look);
        const k = sentryLook(t);
        if (k > 0) look.lerp(_aim.copy(SENTRY).lerp(FORTC, Math.min(1, Math.max(0, (t - W.waved - 0.6) / 1.5))).add(_o.set(...(self.origin || [0, 0, 0]))), k); // world space: add the place origin
      },
      T: F5,
      // after the folded arms: round the front of the pilothouse to its starboard window (Smalls stays in view), up to the whistle as it
      // blows (from forward of the starboard stack, so the stack does not hide it), then the aim turns to port onto the sentry
      pos: [[5.5, 6.15, -4.0], [5.15, 6.0, -3.75], [5.0, 5.95, -3.62], [4.9, 5.85, -3.52], [4.7, 5.75, -3.45], [4.8, 5.7, -3.6], [5.5, 6.2, 3.3], [4.2, 8.4, 5.8], [2.8, 9.0, 5.0], [2.2, 9.0, 4.6], [1.8, 9.0, 4.3]],
      look: [[3.2, 5.55, -0.1], [3.2, 5.55, -0.1], [3.2, 5.5, -0.1], [3.15, 5.45, -0.1], [3.1, 5.35, -0.1], [3.0, 5.15, -0.1], [3.0, 5.5, 0.0], [-3.0, 9.25, 0.0], [-6, 9.5, -8], [-8, 9.5, -14], [-10, 9.5, -20]],
      fov: [38, 36, 33, 31, 30, 31, 32, 22, 14, 16, 18], focus: [4.6, 4.2, 4.0, 3.8, 3.6, 3.8, 4.1, 9.3, 48, 50, 52], K: [50, 55, 60, 60, 60, 60, 55, 45, 20, 25, 30], band: 0.04 },
  ];
  const labels = [
    ["CAPTAIN'S COAT AND HAT", { at: (t) => [shipX(t) + 3.4, HD + 2.6, -0.6], from: W.coat - 0.05, to: W.pilothouse - 0.1, size: 0.046, rim: '#f6c35a' }],
    ['ARMS FOLDED', { at: (t) => [shipX(t) + 3.5, HD + STEP + 0.55, -0.75], from: W.folded, to: W.captain2 + 0.4, size: 0.046, rim: '#f6c35a' }],
    ['WHISTLE SIGNAL', { at: (t) => [shipX(t) - 3.0, HD + 6.6, 0], from: W.whistle - 0.05, to: W.guards + 0.3, size: 0.048, rim: '#f4f0e6' }],
    ['FORT SUMTER', { at: [FORT_X, 19, FORT_Z], from: W.sumter - 0.1, to: CUT.s6 - 0.05, size: 0.05, rim: '#9aa0aa' }],
  ];
  const self = {
    g, cast: sc, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      shirt.actor.g.visible = t < SWAP;
      s5.actor.g.visible = t >= SWAP;
      sc.update(t);
      coatOn(t);
      hatOn(t);
      sentry.update(t);
    },
  };
  return self; // makeWorld writes self.origin, which the flight's adjust reads
}
void brass; void iron; void rbox;
