// 041 place: the USS ONWARD at the blockade, at dawn. She lies with her bow along +x; her port side (+z) faces the
// open water the Planter comes out of. One visit, flight 6 (CUT.s6 to CUT.s7), one continuous flight: the gun crew runs
// the gun out at a dark steamer racing out of the haze; the officer's glass; a sailor's point: a white sheet on her mast;
// the gun crew stands back; the Planter comes alongside; Smalls takes off the hat and hands her over; the families cheer.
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
const S8 = sunAt({ ...DAWN, hazeD: 0.004 }, 35, 13);

// the Planter's way in: far off in the haze (flight 6), then a curve in to lie alongside, stopping at STOP (flight 8)
const STOP = 47.06;
// one continuous approach (flight 6 is one shot now): out of the haze, decelerating, to a stop alongside the Onward
const curve = new THREE.CatmullRomCurve3([[26, 0, 70], [20, 0, 45], [15, 0, 31], [10, 0, 21], [4, 0, 15.6], [-1, 0, 13.7], [-2.5, 0, 13.6]].map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.5);
const CL = curve.getLength();
const along = (t) => { const u = Math.min(1, Math.max(0, (t - CUT.s6) / (STOP - CUT.s6))); return 1 - (1 - u) ** 1.6; };
function planterAt(t) {
  const k = Math.min(0.999, along(t) * (CL - 1.5) / CL);
  const p = curve.getPointAt(k), d = curve.getTangentAt(k);
  return { x: p.x, z: p.z, yaw: Math.atan2(-d.z, d.x) };
}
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
  const RUN = [W.ran - 0.15, W.ran + 0.65];
  const gunZ = (t) => { const k = Math.min(1, Math.max(0, (t - RUN[0]) / (RUN[1] - RUN[0]))); return GZ_IN + (GZ_OUT - GZ_IN) * k * k * (3 - 2 * k); };
  timed.push((t) => { at(gun, GX, ody(GX), gunZ(t), -Math.PI / 2); });
  const oc = makeCast(on);
  const officer = oc.add('officer', actor(UNION_OFF), { at: [0.1, ody(0.1), 3.95], yaw: 0.1, face: 'stern' });
  const scope = telescope();
  on.add(scope);
  oc.attach(scope, -10, officer.actor.sockets.handR, SCOPE_GRIP);
  officer.at(-10).carry({ hand: 'R', carry: [0.36, -0.5, 0.3] });
  const farPlanter = (t) => { const p = onPlanter(t, [0, 6, 0]); return [p[0], p[1], p[2] - 0]; };
officer.at(CUT.s6 - 1).lookAt([GX, 3.6, 2.6], { dur: W.racing - 0.3 - CUT.s6 + 1 });
  officer.at(W.racing - 0.2).binoculars(W.spotted - W.racing + 0.3, { face: 'stern' }).lookAt(farPlanter, { dur: W.spotted - W.racing + 0.3 });
  const EYE = [[W.racing - 0.15, W.spotted + 0.1]];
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
  // then he walks to the port rail to meet the steamer (feet on his deck all the way)
  const RAILO = [-3.4, ody(-3.4), 4.35];
  officer.at(W.spotted + 1.75).walkTo(RAILO, { speed: 1.8, yaw: 0.2 }).face('stern');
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
  g1.at(W.held - 0.1).walkTo([GX - 1.0, ody(GX), 2.3], { speed: 0.8, yaw: 0.4 }).face('wide');
  g2.at(W.held + 0.05).walkTo([GX + 1.0, ody(GX), 2.35], { speed: 0.8, yaw: -0.3 }).face('wide');
  g3.at(W.bedsheet).gasp(0.8);
  for (const s of [g1, g2, g3]) s.at(W.smalls3 - 0.3).lookAt((t) => onPlanter(t, [8, 9, 0]), { dur: 4 });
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
  sm.at(CUT.s6 - 2).reach([HH[0], HH[1] + 0.3, 0.26], { hand: 'R', hold: 2 + W.mast - 0.3 - CUT.s6 }).reach([HH[0], HH[1] + 0.3, -0.26], { hand: 'L', hold: 2 + W.mast - 0.3 - CUT.s6 });
  sm.at(CUT.s6).lookAt([-30, HD, 10], { dur: W.mast - CUT.s6 });
  const RAIL = [2.2, HD, 3.05];
  sm.at(W.mast - 0.2).walkTo([1.55, HD, 0.1], { speed: 1.6 }).then.walkTo(RAIL, { speed: 1.6, yaw: 0 });
  const offHead = () => { const p = new THREE.Vector3(); officer.headStage(0, p); return p; };
  void offHead;
  const toShip = (t, [x, y, z]) => { const p = planterAt(t), c = Math.cos(p.yaw), s = Math.sin(p.yaw), dx = x - p.x, dz = z - p.z; return [dx * c - dz * s, y, dx * s + dz * c]; };
  const officerPos = (t) => toShip(t, [-3.4, ody(-3.4) + 1.3, 4.35]);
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
    ro.at(CUT.s6 - 1).lookAt((t) => toShip(t, [0, 4.5, 4]), { dur: 9 });
    ro.at(W.sixteen2 - 0.1 + (i % 4) * 0.09).cheer(1.5 + (i % 3) * 0.2).face('happy');
    fam[name] = ro;
  });
  fam.w0.at(W.free - 0.4).reach((t) => { const p = new THREE.Vector3(); fam.k0.headStage(t, p); return [p.x, p.y + 0.12, p.z]; }, { hand: 'L', hold: 1.2 });

  // ---- motion, smoke, wakes ----
  timed.push((t) => {
    const p = planterAt(t), b = bob(t, 8, 0.5);
    ship.position.set(p.x, b.y * 0.6, p.z);
    ship.rotation.set(b.roll * 0.5, p.yaw, b.pitch * 0.5);
    U.wheels.forEach((w) => { w.rotation.z = -along(t) * CL / 2.5; });
    U.sheet.visible = t >= W.sailor - 0.4; // up before the sailor spots it (out of shot until then)
    U.sheet.userData.update(t, 0.9);
    const ob = bob(t, 2, 0.25);
    on.position.y = ob.y;
    on.rotation.set(ob.roll, 0, ob.pitch);
  });
  const ST = U.stackTops;
  const stacks = ST.map((q, i) => smoke({ at: (b) => onPlanter(b, [q[0], q[1], q[2]]), rate: 9, life: 4, rise: 1.3, drift: [1.2, 1.6], size: [0.8, 4.4], color: ['#34303a', '#8a8694'], opacity: (b) => (b < STOP ? 0.5 : 0.3), seed: 31 + i, from: CUT.s6 - 4 }));
  // flight 6: far off, a following wind lays her smoke out ahead of her, a dark veil over her bow and foremast

  stacks.forEach((s) => { g.add(s.g); timed.push((t) => s.update(t)); });
  const wakes = [
    wake({ path: (b) => onPlanter(b, [16.5, 0, 0]), len: 3, width: (a, sp) => 1.3 + 0.3 * sp * a, style: 'arms', refSpeed: 5, opacity: 0.8, tile: 9 }),
    wake({ path: (b) => onPlanter(b, [-15, 0, 0]), len: 3, width: [2.0, 6], style: 'churn', refSpeed: 4, opacity: 0.8, tile: 7 }),
  ];
  wakes.forEach((w) => { g.add(w.g); timed.push((t) => w.update(t)); });
  const stars = glint([{ at: (t) => onPlanter(t, [3.0, HD + 2.7, 0]), size: 0.6, t0: W.held }, { at: [GX, 3.4, 4.9], size: 0.7, t0: RUN[1] - 0.1 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  // ================= flights =================
  const F6 = [CUT.s6, W.racing, W.ran + 0.3, W.spotted + 0.3, W.bedsheet, W.held - 0.2, W.held + 0.3, W.handed + 0.3, W.planter2 + 0.3, W.sixteen2 + 0.3, W.free, CUT.s7];
  // the handover: over the officer's shoulder at the Onward's rail, Smalls at the Planter's rail beyond him
  const OY = ody(-3.4), OH = [-3.4, OY + 1.5, 4.35];
  const meet = (t) => { const m = smallsW(t); return [OH[0] + (m[0] - OH[0]) * 0.55, OH[1] + (m[1] - OH[1]) * 0.55, OH[2] + (m[2] - OH[2]) * 0.55]; };
  // the camera: behind the officer on the line from Smalls through him, stepped 0.7 m to the side and up, so both fit
  const behind = (t) => { const m = smallsW(t); return [OH[0] + (OH[0] - m[0]) * 0.35 - 0.7, OH[1] + 0.55, OH[2] + (OH[2] - m[2]) * 0.35]; };
  const sheetW = (t) => onPlanter(t, [8.6, 13.9, 0]);
  const smallsW = (t) => onPlanter(t, [2.4, HD + 1.25, 3.05]);
  const shots = [
    { name: 'onward: a Union gun runs out at a steamer; the white sheet; the guns hold; Smalls hands her over; free', from: CUT.s6, to: CUT.s7, in: 'whip', dir: 1, mood: S8, shadow: 20,
      T: F6,
      // the run-out: the aim stays on the steamer and tips down, so the gun and its crew rise into the foot of the frame; the sighting from behind the officer, so his
      // pointing arm and the sheet on her mast are in one frame
      pos: [[2.4, 4.6, -0.6], [2.0, 5.6, 0.0], [2.3, 6.0, -0.5], [-0.9, 4.6, 2.4], [-0.8, 4.7, 2.6], [1.8, 6.4, 0.4], [1.8, 6.35, 0.45], behind(W.handed + 0.3), behind(W.planter2 + 0.3), [-3.0, 7.0, 5.4], [-4.2, 7.2, 5.4], [-4.3, 7.2, 5.5]],
      look: [[1.3, 3.7, 3.2], onPlanter(W.racing, [0, 4, 0]), onPlanter(W.ran + 0.3, [0, -9, 0]), onPlanter(W.spotted + 0.3, [8.6, 11.5, 0]), onPlanter(W.bedsheet, [9.0, 13.5, 0]), [1.6, 4.2, 4.5], [1.6, 4.2, 4.55], meet(W.handed + 0.3), meet(W.planter2 + 0.3), [-6.6, 2.4, 12.2], [-7.2, 2.2, 12.6], [-7.3, 2.2, 12.7]],
      fov: [36, 32, 42, 38, 34, 40, 40, 40, 40, 34, 34, 34], focus: [4.0, 30, 12, 18, 20, 4.6, 4.6, 4.6, 4.6, 7.6, 8.5, 8.6], K: [80, 30, 15, 22, 22, 60, 60, 50, 50, 70, 70, 70], band: 0.035 },
  ];
  const labels = [
    ['USS ONWARD', { at: [-6, 9.5, 4.2], from: W.union2, to: W.racing - 0.1, size: 0.05, rim: '#7fc4f0' }],
    ['READY TO FIRE', { at: [GX - 0.3, 4.45, 4.9], from: W.ran + 0.1, to: W.sailor - 0.1, size: 0.046, rim: '#ff6b5a', icon: 'x' }],
    ['WHITE BEDSHEET', { at: (t) => onPlanter(t, [8.6, 15.7, 0]), from: W.bedsheet - 0.05, to: W.held + 0.3, size: 0.05, rim: '#f4f0e6' }],
    ['HANDED OVER', { at: (t) => onPlanter(t, [2.0, HD + 2.4, 3.0]), from: W.handed, to: W.sixteen2 - 0.1, size: 0.05, rim: '#49d67c', icon: 'tick' }],
    ['16 PEOPLE FREE', { at: [-6.6, 3.9, 12.2], from: W.sixteen2 + 0.05, to: CUT.s7 - 0.05, size: 0.052, rim: '#f6c35a', icon: 'tick' }],
  ];
  return {
    g, cast: oc, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      oc.update(t);
      sc.update(t);
      hatOff(t);
      scopeAtEye(t);
    },
  };
}
void paint; void matte; void brass; void glow; void rbox; void cyl; void G; void puffs;
