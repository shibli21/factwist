// 041 place: the USS ONWARD at the blockade, at dawn. She lies with her bow along +x; her port side (+z) faces the
// open water the Planter comes out of. Two visits:
//   flight 6 (CUT.s6)  the gun crew runs the gun out, the officer watches through his glass; the camera follows the
//                      gun's aim out to a dark steamer in the morning haze (too far and too hazy to make anything out)
//   flight 8 (CUT.s8)  the officer lowers the glass and points: a white sheet on the steamer's mast; the gun crew stands
//                      back; the Planter comes alongside; Smalls takes off the hat and hands her over; the families cheer
// The Planter's people are in her own cast. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, brass, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, glint, puffs } from '@kit/toy/fx.js';
import { makeSea, wake, bob } from '@kit/toy/water.js';
import { makeCast } from '@kit/actor';
import { makePlanter, makeOnward, carriageGun, farShip, HD } from '../ships.js';
import { actor, SMALLS_COAT, CREW, WOMEN, KIDS, UNION_OFF, SAILOR, SAILOR2, SAILOR3, strawHat, HAT_ON_HEAD, HAT_IN_HAND, telescope, SCOPE_GRIP, glide } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;

const DAWN = { ...MOOD.GOLDEN, sun: '#ffc48a', sunI: 3.3, top: '#7a86b8', hor: '#f0c4a8', haze: '#c8b0bc', hazeD: 0.0075, exposure: 1.05 };
const S6 = sunAt({ ...DAWN, hazeD: 0.0088 }, 25, 10);
const S8 = sunAt({ ...DAWN, hazeD: 0.004 }, 35, 13);

// the Planter's way in: far off in the haze (flight 6), then a curve in to lie alongside, stopping at STOP (flight 8)
const STOP = 46.0;
const curve = new THREE.CatmullRomCurve3([[15, 0, 31], [10, 0, 21], [4, 0, 15.6], [-1, 0, 13.7], [-2.5, 0, 13.6]].map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.5);
const CL = curve.getLength();
function planterAt(t) {
  if (t < CUT.s7) { // far out, coming straight in
    const z = 196 - 4.5 * (t - CUT.s6);
    return { x: 28, z, yaw: Math.PI / 2, v: 4.5 };
  }
  const T0 = CUT.s8, u = Math.min(1, Math.max(0, (t - T0) / (STOP - T0)));
  const s = 1 - (1 - u) ** 2; // decelerating to a stop
  const p = curve.getPointAt(Math.min(1, s * (CL - 1.5) / CL));
  const d = curve.getTangentAt(Math.min(0.999, s * (CL - 1.5) / CL));
  return { x: p.x, z: p.z, yaw: Math.atan2(-d.z, d.x), v: (2 * (1 - u) * CL) / (STOP - T0) };
}
// a point in the Planter's own space -> this place's space, at time t
function onPlanter(t, [lx, ly, lz]) {
  const p = planterAt(t), c = Math.cos(p.yaw), s = Math.sin(p.yaw);
  return [p.x + lx * c + lz * s, ly, p.z - lx * s + lz * c];
}

export function buildOnward() {
  const g = new THREE.Group(), timed = [];
  const r = rng(51);
  // ================= sea and the blockade =================
  const sea = makeSea({ size: 2400, color: '#236a78', seed: 13, swell: 40, ripple: 5, chop: 0.9 });
  sea.mesh.position.set(0, 0, 200);
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  const fleet = [[-180, 120, 0.4], [210, 60, -0.3], [-320, -40, 0.1], [380, 260, 0.6]].map(([x, z, ry], i) => { const f = farShip({ seed: i }); at(f, x, 0, z, ry); g.add(f); return f; });
  timed.push((t) => fleet.forEach((f, i) => { const b = bob(t, 70 + i, 0.6); f.position.y = b.y; }));
  // the low coast far behind the Planter (the harbour she came out of)
  const coast = new THREE.Group();
  for (let i = 0; i < 90; i++) coast.add(M(new THREE.IcosahedronGeometry(4 + r() * 5, 0), new THREE.MeshStandardMaterial({ color: ['#4c5a50', '#5a6a58', '#46544a'][i % 3], roughness: 1, flatShading: true }), { at: [-500 + i * 12 + r() * 6, 1.5 + r() * 2, 620 + r() * 30], cast: false }));
  coast.add(M(new THREE.PlaneGeometry(1200, 80), matte('#5a6a58', 1), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.5, 640], cast: false }));
  g.add(coast);

  // ================= the Onward, her gun and her people =================
  const on = makeOnward({ heroPortX: 1.5 });
  g.add(on);
  const OU = on.userData, ody = OU.deckY;
  for (const f of OU.flags) timed.push((t) => f.userData.update(t, 1));
  const gun = carriageGun();
  on.add(gun);
  const GX = 1.5, GZ_IN = 2.05, GZ_OUT = 2.75;
  const RUN = [W.prepared - 0.15, W.prepared + 0.65];
  const gunZ = (t) => { const k = Math.min(1, Math.max(0, (t - RUN[0]) / (RUN[1] - RUN[0]))); return GZ_IN + (GZ_OUT - GZ_IN) * k * k * (3 - 2 * k); };
  timed.push((t) => { at(gun, GX, ody(GX), gunZ(t), -Math.PI / 2); });
  const oc = makeCast(on);
  const officer = oc.add('officer', actor(UNION_OFF), { at: [0.1, ody(0.1), 3.95], yaw: 0.1, face: 'stern' });
  const scope = telescope();
  on.add(scope);
  oc.attach(scope, -10, officer.actor.sockets.handR, SCOPE_GRIP);
  officer.at(-10).carry({ hand: 'R', carry: [0.36, -0.5, 0.3] });
  const farPlanter = (t) => { const p = onPlanter(t, [0, 6, 0]); return [p[0], p[1], p[2] - 0]; };
  officer.at(CUT.s6 + 0.3).binoculars(5.6, { face: 'stern' }).lookAt(farPlanter, { dur: 6 });
  officer.at(CUT.s8 - 0.6).binoculars(W.spotted - CUT.s8 + 0.7, { face: 'stern' }).lookAt(farPlanter, { dur: 1.4 });
  // the glass: at his eye, pointing at the steamer, while he looks through it; hanging from his hand otherwise
  const EYE = [[CUT.s6 + 0.35, CUT.s6 + 5.75], [CUT.s8 - 0.45, W.spotted + 0.1]];
  for (const [a0, a1] of EYE) { oc.attach(scope, a0, null, { place: [0, 0, 0] }); oc.attach(scope, a1, officer.actor.sockets.handR, SCOPE_GRIP); }
  const _h = new THREE.Vector3(), _t = new THREE.Vector3(), _Y = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion();
  const scopeAtEye = (t) => {
    if (!EYE.some(([a0, a1]) => t >= a0 && t < a1)) return;
    officer.actor.sockets.head.updateWorldMatrix(true, false);
    officer.actor.sockets.head.getWorldPosition(_h);
    _t.set(...farPlanter(t));
    g.updateWorldMatrix(true, false);
    g.localToWorld(_t);
    _t.sub(_h).normalize();
    _h.addScaledVector(_t, 0.2).y -= 0.03;
    on.updateWorldMatrix(true, false);
    on.worldToLocal(_h);
    scope.position.copy(_h);
    on.getWorldQuaternion(_q).invert();
    scope.quaternion.copy(_q.multiply(new THREE.Quaternion().setFromUnitVectors(_Y, _t)));
  };
  officer.at(W.spotted + 0.05).face('wide').point((t) => onPlanter(t, [8.6, 13.9, 0]), { hand: 'L', hold: 1.6 }).lookAt((t) => onPlanter(t, [8.6, 13.9, 0]), { dur: 2.2 });
  officer.at(W.mast + 0.1).wave({ hand: 'L', dur: 1.0, high: 0.95 }).face('stern');
  officer.at(W.smalls3 - 0.4).lookAt((t) => onPlanter(t, [2.4, HD + 1.3, 3.0]), { dur: 3 }).face('calm');
  officer.at(W.handed + 0.55).nod(2);
  officer.at(W.sixteen2 + 0.2).face('happy');
  // the gun crew: hands on the carriage as it runs out; they stand back when the sheet is seen
  const g1 = oc.add('gun1', actor(SAILOR), { at: [GX - 0.6, ody(GX), 2.75], yaw: 0.2, face: 'stern' });
  const g2 = oc.add('gun2', actor(SAILOR2), { at: [GX + 0.6, ody(GX), 2.8], yaw: -0.2, face: 'stern' });
  const g3 = oc.add('gun3', actor(SAILOR3), { at: [GX + 1.2, ody(GX + 1.2), 3.75], yaw: -0.3, face: 'stern' });
  const carr = (dx, dy2) => (t) => [GX + dx, ody(GX) + dy2, gunZ(t) + 0.45];
  g1.at(RUN[0] - 0.4).reach(carr(-0.32, 0.6), { hand: 'L', hold: 1.6 }).reach(carr(-0.32, 0.6), { hand: 'R', hold: 1.6 });
  g2.at(RUN[0] - 0.4).reach(carr(0.32, 0.6), { hand: 'R', hold: 1.6 }).reach(carr(0.32, 0.6), { hand: 'L', hold: 1.6 });
  g1.at(RUN[0]).lookAt((t) => onPlanter(t, [0, 4, 0]), { dur: 8 });
  g2.at(RUN[0] + 0.2).lookAt((t) => onPlanter(t, [0, 4, 0]), { dur: 8 });
  g3.at(CUT.s6).lookAt((t) => onPlanter(t, [0, 4, 0]), { dur: 9 });
  g1.at(W.white).walkTo([GX - 1.0, ody(GX), 2.3], { speed: 0.8, yaw: 0.4 }).face('wide');
  g2.at(W.white + 0.15).walkTo([GX + 1.0, ody(GX), 2.35], { speed: 0.8, yaw: -0.3 }).face('wide');
  g3.at(W.bedsheet).gasp(0.8);
  for (const s of [g1, g2, g3]) s.at(CUT.s8).lookAt((t) => onPlanter(t, [8, 9, 0]), { dur: 4 });
  g3.at(W.sixteen2).wave({ hand: 'R', dur: 1.6, high: 0.9 }).face('happy');
  g1.at(W.sixteen2 + 0.2).face('happy').lookAt((t) => onPlanter(t, [7, 2.6, 0]), { dur: 2 });

  // ================= the Planter =================
  const ship = makePlanter({ seed: 1, sheet: true });
  g.add(ship);
  const U = ship.userData, dy = U.deckY;
  U.setNight(0);
  const sc = makeCast(ship);
  const S = U.wheelSpot, HH = U.helmHands;
  // Smalls steers her in, then crosses to the rail on the Onward's side, takes off the hat and hands her over
  const sm = sc.add('smalls', actor(SMALLS_COAT), { at: [S[0], HD, 0], yaw: Math.PI / 2, face: 'stern' });
  const hat = strawHat();
  ship.add(hat);
  sc.attach(hat, -10, sm.actor.sockets.head, HAT_ON_HEAD);
  sm.at(CUT.s8 - 2).reach([HH[0], HH[1] + 0.3, 0.26], { hand: 'R', hold: 2 + W.mast - 0.3 - CUT.s8 }).reach([HH[0], HH[1] + 0.3, -0.26], { hand: 'L', hold: 2 + W.mast - 0.3 - CUT.s8 });
  sm.at(CUT.s8).lookAt([-30, HD, 10], { dur: 3 });
  const RAIL = [2.2, HD, 3.05];
  sm.at(W.mast - 0.2).walkTo([1.55, HD, 0.1], { speed: 1.6 }).then.walkTo(RAIL, { speed: 1.6, yaw: 0 });
  const offHead = () => { const p = new THREE.Vector3(); officer.headStage(0, p); return p; };
  void offHead;
  const toShip = (t, [x, y, z]) => { const p = planterAt(t), c = Math.cos(p.yaw), s = Math.sin(p.yaw), dx = x - p.x, dz = z - p.z; return [dx * c - dz * s, y, dx * s + dz * c]; };
  const officerPos = (t) => toShip(t, [0.1, ody(0.1) + 1.3, 3.95]);
  sm.at(W.smalls3 - 0.25).lookAt(officerPos, { dur: 3.4 }).face('calm');
  // off comes the hat: the hand goes up to it, the hat glides from the head into the hand, the hand lowers it to his side
  const OFF = [W.smalls3 - 0.32, W.smalls3 + 0.02];
  sm.at(W.smalls3 - 0.6).reach([RAIL[0] - 0.38, HD + 1.5, RAIL[2] + 0.02], { hand: 'R', hold: 0.5, in: 0.25 });
  sc.attach(hat, OFF[0], null, { place: [0, 0, 0] });
  sc.attach(hat, OFF[1], sm.actor.sockets.handR, HAT_IN_HAND);
  const hatOff = glide(hat, ship, [sm.actor.sockets.head, HAT_ON_HEAD], [sm.actor.sockets.handR, HAT_IN_HAND], OFF[0], OFF[1]);
  sm.at(W.smalls3 - 0.05).carry({ hand: 'R', carry: [0.75, -0.62, 0.12], in: 0.35 });
  sm.at(W.handed).reach((t) => { const o = officerPos(t); return [RAIL[0] + (o[0] - RAIL[0]) * 0.12, HD + 1.0, RAIL[2] + 0.55]; }, { hand: 'L', hold: 1.3, in: 0.3 });
  sm.at(W.handed + 0.3).face('happy');
  sm.at(W.sixteen2).face('happy').lookAt([7, 2.4, 0], { dur: 2 });
  // the families and crew on the foredeck, facing the Onward (her port side, +z here)
  const deck = [
    ['w0', WOMEN[0], [6.4, 0.9]], ['k0', KIDS[0], [7.0, 1.4]], ['w1', WOMEN[1], [5.5, 0.1]], ['k1', KIDS[1], [6.2, -0.2]],
    ['w2', WOMEN[2], [7.9, 0.5]], ['w3', WOMEN[3], [5.0, 1.5]], ['k2', KIDS[2], [8.4, 1.3]], ['w4', WOMEN[4], [7.2, -0.6]],
    ['cA', CREW[0], [8.9, -0.2]], ['cB', CREW[2], [4.6, -0.5]], ['cC', CREW[3], [9.6, 0.9]],
  ];
  const fam = {};
  deck.forEach(([name, look, [x, z]], i) => {
    const ro = sc.add(name, actor(look), { at: [x, dy(x), z], yaw: (i % 3 - 1) * 0.25, face: 'worried' });
    ro.at(CUT.s8 - 1).lookAt((t) => toShip(t, [0, 4.5, 4]), { dur: 6 });
    ro.at(W.sixteen2 - 0.1 + (i % 4) * 0.09).cheer(1.5 + (i % 3) * 0.2).face('happy');
    fam[name] = ro;
  });
  fam.w0.at(W.reached + 0.2).reach((t) => { const p = new THREE.Vector3(); fam.k0.headStage(t, p); return [p.x, p.y + 0.12, p.z]; }, { hand: 'L', hold: 1.2 });

  // ---- motion, smoke, wakes ----
  timed.push((t) => {
    const p = planterAt(t), b = bob(t, 8, 0.5);
    ship.position.set(p.x, b.y * 0.6, p.z);
    ship.rotation.set(b.roll * 0.5, p.yaw, b.pitch * 0.5);
    U.wheels.forEach((w) => { w.rotation.z = -(t < CUT.s7 ? (t - CUT.s6) * 1.8 : (1 - (1 - Math.min(1, (t - CUT.s8) / (STOP - CUT.s8))) ** 2) * CL / 2.5); });
    U.sheet.visible = t >= CUT.s8; // flight 6 never shows her masthead clearly: too far and too hazy
    U.sheet.userData.update(t, 0.9);
    const ob = bob(t, 2, 0.25);
    on.position.y = ob.y;
    on.rotation.set(ob.roll, 0, ob.pitch);
  });
  const ST = U.stackTops;
  const stacks = ST.map((q, i) => smoke({ at: (b) => onPlanter(b, [q[0], q[1], q[2]]), rate: 9, life: 4, rise: 1.3, drift: [1.2, 1.6], size: [0.8, 4.4], color: ['#34303a', '#8a8694'], opacity: (b) => (b < STOP ? 0.5 : 0.3), seed: 31 + i, from: CUT.s7 }));
  // flight 6: far off, a following wind lays her smoke out ahead of her, a dark veil over her bow and foremast
  stacks.push(...ST.map((q, i) => smoke({ at: (b) => onPlanter(b, [q[0], q[1], q[2]]), rate: 7, life: 6, rise: 0.4, drift: [0.4, -6.2], size: [2.5, 11], color: ['#2e2a34', '#6a6672'], opacity: 0.6, seed: 41 + i, to: CUT.s7 })));
  stacks.forEach((s) => { g.add(s.g); timed.push((t) => s.update(t)); });
  const wakes = [
    wake({ path: (b) => onPlanter(b, [16.5, 0, 0]), len: 3, width: (a, sp) => 1.3 + 0.3 * sp * a, style: 'arms', refSpeed: 5, opacity: 0.8, tile: 9 }),
    wake({ path: (b) => onPlanter(b, [-15, 0, 0]), len: 3, width: [2.0, 6], style: 'churn', refSpeed: 4, opacity: 0.8, tile: 7 }),
  ];
  wakes.forEach((w) => { g.add(w.g); timed.push((t) => w.update(t)); });
  const stars = glint([{ at: (t) => onPlanter(t, [3.0, HD + 2.7, 0]), size: 0.6, t0: W.ships + 0.3 }, { at: [GX, 3.4, 4.9], size: 0.7, t0: RUN[1] - 0.1 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  // ================= flights =================
  const F6 = [CUT.s6, W.union2, W.prepared + 0.3, 31.6, W.feared, W.followed + 0.3, W.people, CUT.s7];
  const F8 = [CUT.s8, W.spotted, 42.5, W.bedsheet, W.mast, W.ships + 0.2, W.alongside + 0.3, W.handed, W.planter2, W.sixteen2 + 0.3, W.freedom, CUT.s9];
  const sheetW = (t) => onPlanter(t, [8.6, 13.9, 0]);
  const smallsW = (t) => onPlanter(t, [2.4, HD + 1.25, 3.05]);
  const shots = [
    { name: 'onward: a Union ship readies a gun; out in the haze, a steamer', from: CUT.s6, to: CUT.s7, in: 'flash', mood: S6, shadow: 16,
      T: F6,
      pos: [[3.0, 4.35, 10.0], [2.7, 4.3, 9.4], [2.3, 4.25, 8.8], [2.0, 4.3, 8.3], [1.2, 5.0, 7.2], [0.8, 5.8, 6.2], [1.0, 5.8, 5.8], [1.1, 5.8, 5.7]],
      look: [[1.0, 3.75, 3.4], [1.0, 3.75, 3.4], [1.1, 3.7, 3.5], [0.8, 3.8, 3.6], [0.1, 3.95, 4.0], [6, 4.2, 40], [26, 4.0, 160], [28, 4.0, 166]],
      fov: [34, 33, 32, 32, 32, 26, 20, 20], focus: [7.0, 6.3, 5.5, 4.9, 3.6, 30, 150, 160], K: [80, 80, 80, 80, 80, 40, 20, 20], band: 0.03 },
    { name: 'onward: the white sheet is seen; alongside; Smalls hands her over; free', from: CUT.s8, to: CUT.s9, in: 'whip', dir: -1, mood: S8, shadow: 22,
      T: F8,
      pos: [[0.5, 4.4, 6.7], [0.4, 4.45, 6.5], [0.8, 4.7, 6.4], [1.3, 5.8, 5.8], [1.6, 6.4, 5.4], [-9, 10, -4], [-6, 8.5, -1], [0.9, 5.35, 5.2], [0.7, 5.4, 5.4], [-3.0, 7.0, 5.4], [-4.2, 7.2, 5.4], [-4.3, 7.2, 5.5]],
      look: [[0.1, 3.95, 3.95], [0.1, 3.95, 3.95], onPlanter(42.5, [3, 3.5, 0]), sheetW(W.bedsheet), sheetW(W.mast), [-2, 2.5, 10], [-2.5, 4, 10.2], smallsW(W.handed), smallsW(W.planter2), [-6.6, 2.4, 12.2], [-7.2, 2.2, 12.6], [-7.3, 2.2, 12.7]],
      fov: [32, 32, 34, 30, 30, 38, 36, 30, 30, 34, 34, 34], focus: [2.9, 2.7, 15, 13, 12.5, 16, 12, 6.0, 5.8, 7.6, 8.5, 8.6], K: [55, 55, 50, 50, 50, 30, 40, 70, 70, 70, 70, 70], band: 0.035 },
  ];
  const labels = [
    ['USS ONWARD', { at: [-6, 9.5, 4.2], from: W.union2, to: W.danger - 0.1, size: 0.05, rim: '#7fc4f0' }],
    ['READY TO FIRE', { at: [GX - 0.3, 4.45, 4.9], from: W.prepared + 0.1, to: W.feared, size: 0.046, rim: '#ff6b5a', icon: 'x' }],
    ['WHITE BEDSHEET', { at: (t) => onPlanter(t, [8.6, 15.7, 0]), from: W.bedsheet - 0.05, to: W.ships - 0.1, size: 0.05, rim: '#f4f0e6' }],
    ['HANDED OVER', { at: (t) => onPlanter(t, [2.0, HD + 2.4, 3.0]), from: W.handed, to: W.sixteen2 - 0.1, size: 0.05, rim: '#49d67c', icon: 'tick' }],
    ['16 PEOPLE FREE', { at: [-6.6, 3.9, 12.2], from: W.sixteen2 + 0.05, to: CUT.s9 - 0.05, size: 0.052, rim: '#f6c35a', icon: 'tick' }],
  ];
  return {
    g, cast: oc, shots, labels,
    update(t) {
      const f8 = t >= CUT.s8;
      for (const ro of sc.roles) ro.actor.g.visible = f8;
      hat.visible = f8;
      for (const f of timed) f(t);
      oc.update(t);
      sc.update(t);
      hatOff(t);
      scopeAtEye(t);
    },
  };
}
void paint; void matte; void brass; void glow; void rbox; void cyl; void G; void puffs;
