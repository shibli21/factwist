// 027 place: an Irish town's main street at golden hour, 2007. Painted terrace fronts on the north side, parked cars,
// double yellow lines, a speed camera. Two spots along one street, each with its own flight:
//   HOOK   x = 0    flight 1 (CUT.s1)  an officer writes a ticket and sticks it on a car window: NAME  PRAWO JAZDY
//   SPEED  x = 30..46  flight 3 (CUT.s3)  an officer writes up a driver; a car is flashed speeding; a car parked on the lines
// Local space: road along x, the north kerb at z = -4.5 (fronts at z = -7.5, facing +z), the south kerb at z = 3.5.
// Every camera stands on the road or the south side and looks north. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, pebbles, tufts, forestHill, concreteTex, signTex, lampPole } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeStickman, makeCast } from '@kit/actor';
import { terraceFront, speedCamera, ticketBook, slipTex, slip, pen, ADDRS } from '../props.js';
import { COP, COP2 } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const between = (t, a, b) => t >= a && t < b;
const clamp01 = (x) => Math.min(1, Math.max(0, x));

const SUN = sunAt(MOOD.GOLDEN, 38, 30);
const KN = -4.5, KS = 3.5, PAV = 0.14, FRONT = -7.5; // kerbs, pavement height, house line
const LANE_N = -1.3, PARK = -3.62; // a moving lane and the parking strip on the north side
const SX = 38; // the speed camera
const FLASH = W.speeding; // the speeding car passes the camera on "speeding"
const CARV = 21; // m/s
const speederX = (t) => SX - 1.2 + CARV * (t - FLASH);
// the windscreen of makeCar (nose +x) runs from (0.92, 0.94) to (0.34, 1.56) in car space; its outward normal:
const GLASS_A = Math.atan2(0.58, 0.62);
const onGlass = (carX, carZ, zOff) => [carX + 0.63 + Math.cos(GLASS_A) * 0.012, 1.25 + Math.sin(GLASS_A) * 0.012, carZ + zOff];
const GLASS_ROT = [0, Math.PI / 2, GLASS_A, 'ZYX'];

export function buildStreet() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ---- ground: tarmac, kerbs, pavements, lines ----
  const tar = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#4a4650'; c.fillRect(0, 0, w, h);
    const r = rng(8);
    for (let i = 0; i < 1100; i++) { const v = 58 + r() * 44; c.fillStyle = `rgba(${v},${v - 4},${v + 8},0.3)`; c.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 3); }
  }, { repeat: [60, 4] });
  g.add(M(new THREE.PlaneGeometry(240, KS - KN), mapped(tar, 0.78), { rot: [-Math.PI / 2, 0, 0], at: [20, 0, (KS + KN) / 2], cast: false }));
  const white = matte('#ece6d8', 0.7), yellow = matte('#e8b52e', 0.6);
  for (let i = 0; i < 40; i++) g.add(M(new THREE.PlaneGeometry(3, 0.14), white, { rot: [-Math.PI / 2, 0, 0], at: [-100 + i * 6, 0.006, 0.15], cast: false }));
  for (const z of [KN + 0.18, KN + 0.36, KS - 0.18, KS - 0.36]) g.add(M(new THREE.PlaneGeometry(240, 0.1), yellow, { rot: [-Math.PI / 2, 0, 0], at: [20, 0.007, z], cast: false }));
  const slabs = concreteTex(3, 1.2);
  const pav = (z0, z1) => { const m = M(new THREE.PlaneGeometry(240, z1 - z0), mapped(slabs.clone(), 0.86), { rot: [-Math.PI / 2, 0, 0], at: [20, PAV, (z0 + z1) / 2], cast: false }); m.material.map.repeat.set(240 / 1.2, (z1 - z0) / 1.2); m.material.map.needsUpdate = true; return m; };
  g.add(pav(FRONT, KN), pav(KS, 9));
  const kerbM = matte('#b4ada4', 0.7);
  // the kerb stones stand 12 mm proud of the pavement: a top face level with the pavement plane z-fought (the flicker
  // along the kerb in the first QA, 2026-11-27)
  const KH = PAV + 0.012;
  g.add(M(new THREE.BoxGeometry(240, KH, 0.22), kerbM, { at: [20, KH / 2, KN - 0.11] }), M(new THREE.BoxGeometry(240, KH, 0.22), kerbM, { at: [20, KH / 2, KS + 0.11] }));
  g.add(M(new THREE.PlaneGeometry(400, 300), matte('#5f7a48', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [20, -0.02, 150], cast: false }));
  // grit in the gutters, weeds at the house line
  g.add(pebbles([-30, KN + 0.05, 70, KN + 0.5], 2600, 3), pebbles([-30, KS - 0.5, 70, KS - 0.05], 2000, 5));
  g.add(tufts([-30, FRONT + 0.02, 70, FRONT + 0.25], 1400, 6), tufts([-30, 8.6, 70, 9.0], 900, 7));

  // ---- the north side: painted fronts, shop signs ----
  const FRONTS = [
    [5.2, '#d9443a', '#2f5a8a', "O'DWYER'S BAR", '#1f3a2e'], [4.4, '#f2c12e', '#c44140', null], [5.0, '#3f7fbf', '#f4efe2', 'CHEMIST', '#2f6f73'],
    [4.6, '#2f8a5c', '#f2c12e', null], [5.4, '#e2862c', '#1f3a6e', 'NEWSAGENT', '#7a2a2a'], [4.2, '#e9e0cc', '#2f8a4c', null],
    [5.0, '#c44a8a', '#f4efe2', 'CAFE', '#3a2a4a'], [4.6, '#5f9ab8', '#c44140', null], [5.2, '#d9b04a', '#2f5a8a', 'HARDWARE', '#2a3a5a'],
    [4.4, '#a8443a', '#f2c12e', null], [5.0, '#4a8a6a', '#e9e0cc', 'BOOKS', '#5a2a2a'], [4.8, '#f0a0a8', '#2f5a8a', null],
  ];
  let fx = -24;
  for (let rep = 0; rep < 2; rep++) FRONTS.forEach(([w, color, door, sign, bg], i) => {
    const f = terraceFront({ w, floors: i % 3 === 2 ? 3 : 2, color, door, sign, signBg: bg, seed: i + rep * 20 + 1 });
    at(f, fx + w / 2, 0, FRONT);
    g.add(f);
    fx += w;
  });
  // the far layer: a forested hill behind the roofs, a church spire
  const hill = forestHill({ w: 220, h: 40, d: 60, trees: 9000, seed: 4, size: 0.5 });
  at(hill, 20, -2, -70);
  g.add(hill);
  const spire = G(M(rbox(3, 12, 3, 0.1), matte('#9a948c', 0.8), { at: [0, 6, 0] }), M(new THREE.ConeGeometry(2.1, 9, 4), matte('#5a5e6a', 0.6), { at: [0, 16.5, 0], rot: [0, Math.PI / 4, 0] }), M(cyl(0.05, 1.6, 6), brass(0.3), { at: [0, 21.8, 0] }));
  g.add(at(spire, 26, 0, -30));
  // south side: a low stone wall with railings, then grass toward the camera's back
  g.add(M(rbox(240, 0.6, 0.4, 0.05), matte('#a49a8a', 0.85), { at: [20, PAV + 0.3, 8.9] }));
  const rails = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.015, 0.015, 0.8, 6), iron(0.45), 400);
  const mm = new THREE.Matrix4();
  for (let i = 0; i < 400; i++) { mm.makeTranslation(-80 + i * 0.4, PAV + 1.0, 8.9); rails.setMatrixAt(i, mm); }
  rails.castShadow = true;
  g.add(rails, M(cyl(0.02, 160, 6).rotateZ(Math.PI / 2), iron(0.45), { at: [0, PAV + 1.36, 8.9] }));

  // ---- street dressing (both spots) ----
  const r = rng(31);
  const postBox = () => G(M(lathe([[0, 0], [0.26, 0], [0.26, 0.08], [0.22, 0.1], [0.22, 1.25], [0.26, 1.3], [0.24, 1.38], [0.1, 1.5], [0, 1.52]], 24), paint('#2f7a4a')), M(rbox(0.26, 0.04, 0.06, 0.01), matte('#1c1a20', 0.5), { at: [0, 1.08, 0.22], cast: false }), M(rbox(0.16, 0.12, 0.01, 0.01), paint('#f2c12e'), { at: [0, 0.82, 0.222], cast: false }));
  const bin = () => G(M(lathe([[0, 0], [0.24, 0], [0.26, 0.85], [0.28, 0.9], [0, 0.92]], 20), paint('#2a3a5a')), M(new THREE.TorusGeometry(0.27, 0.025, 8, 24), steel(0.25), { at: [0, 0.88, 0], rot: [Math.PI / 2, 0, 0] }));
  const bollard = () => G(M(lathe([[0, 0], [0.1, 0], [0.09, 0.8], [0.11, 0.85], [0.06, 0.95], [0, 0.97]], 16), paint('#1c1a20')), M(cyl(0.095, 0.06, 16), brass(0.2), { at: [0, 0.7, 0] }));
  const tub = (seed) => { const t = G(M(lathe([[0, 0], [0.32, 0], [0.38, 0.5], [0.4, 0.55], [0, 0.55]], 18), paint('#7a5a3a', { roughness: 0.5 }))); const rr = rng(seed); for (let i = 0; i < 12; i++) t.add(M(new THREE.SphereGeometry(0.07, 8, 6), matte(['#e2382c', '#f2c12e', '#e85a9c', '#ffffff', '#4f7a3c', '#4f7a3c'][i % 6], 0.7), { at: [(rr() - 0.5) * 0.5, 0.6 + rr() * 0.15, (rr() - 0.5) * 0.5], cast: false })); return t; };
  const bench = () => G(M(rbox(1.6, 0.06, 0.4, 0.02), matte('#8a5a34', 0.6), { at: [0, 0.45, 0] }), M(rbox(1.6, 0.3, 0.05, 0.02), matte('#8a5a34', 0.6), { at: [0, 0.7, -0.2], rot: [-0.15, 0, 0] }), ...[-0.7, 0.7].map((x) => M(rbox(0.06, 0.45, 0.4, 0.02), iron(0.4), { at: [x, 0.22, 0] })));
  const limitSign = () => G(M(cyl(0.04, 2.4, 8), steel(0.3), { at: [0, 1.2, 0] }), M(cyl(0.3, 0.03, 32).rotateX(Math.PI / 2), paint('#d2322a'), { at: [0, 2.3, 0.02] }), M(new THREE.CircleGeometry(0.24, 32), mapped(signTex(['50'], { w: 256, h: 256, bg: '#ffffff', fg: '#1c1a20', border: null }), 0.5), { at: [0, 2.3, 0.04], cast: false }), M(rbox(0.36, 0.14, 0.02, 0.01), mapped(signTex(['km/h'], { w: 256, h: 96, bg: '#ffffff', fg: '#1c1a20', border: '#1c1a20' }), 0.5), { at: [0, 1.95, 0.03] }));
  const streetSign = (txt) => M(rbox(1.6, 0.36, 0.04, 0.01), mapped(signTex([txt], { w: 512, h: 116, bg: '#f4efe2', fg: '#1f3a2e', border: '#1f3a2e' }), 0.5));
  const basket = (seed) => { const b = G(M(pipe([[0, 0.5, 0], [0, 0.5, 0.45], [0, 0.35, 0.45]], 0.012, 6, 10), iron(0.4)), M(new THREE.SphereGeometry(0.24, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), matte('#3a2a20', 0.8), { at: [0, 0.2, 0.45] })); const rr = rng(seed); for (let i = 0; i < 14; i++) b.add(M(new THREE.SphereGeometry(0.06, 8, 6), matte(['#e2382c', '#e85a9c', '#4f7a3c', '#f2c12e'][i % 4], 0.7), { at: [0.0 + (rr() - 0.5) * 0.4, 0.18 + rr() * 0.12, 0.45 + (rr() - 0.5) * 0.4], cast: false })); return b; };
  for (let x = -20; x < 66; x += 13) g.add(at(lampPole(5.2, false), x, PAV, KN - 0.45, 0));
  for (let x = -14; x < 66; x += 17) g.add(at(lampPole(5.2, false), x + 4, PAV, KS + 0.5, Math.PI));
  g.add(at(postBox(), 4.6, PAV, -6.9), at(bin(), 6.2, PAV, -5.0), at(bollard(), 3.2, PAV, KN - 0.35), at(bollard(), -1.8, PAV, KN - 0.35), at(tub(3), -3.4, PAV, -6.9), at(bench(), 9.0, PAV, -7.0));
  g.add(at(streetSign('MAIN STREET'), -1.0, 3.4, FRONT + 0.03), at(basket(5), 1.9, 3.3, FRONT), at(basket(6), 7.2, 3.3, FRONT));
  g.add(at(bin(), 33.6, PAV, -5.0), at(bollard(), 35.2, PAV, KN - 0.35), at(bollard(), 41.0, PAV, KN - 0.35), at(tub(8), 47.5, PAV, -6.9), at(postBox(), 28.2, PAV, -6.9), at(bench(), 44.0, PAV, -7.0), at(limitSign(), 36.2, PAV, KN - 0.5, 0.15), at(basket(7), 33.0, 3.3, FRONT), at(basket(9), 42.5, 3.3, FRONT));
  g.add(at(bench(), 36, PAV, 8.3, Math.PI), at(tub(11), 30, PAV, 8.3), at(bin(), 42, PAV, 8.2));
  // parked cars along the north kerb, two in the south
  const PARKED = [[-12, '#c9c4b8'], [-6.5, '#c44140'], [7.0, '#2f6f73'], [13.5, '#e9e4d8'], [20.0, '#7a3b6c'], [54.0, '#3f5488'], [60.5, '#f2c12e']];
  for (const [x, c] of PARKED) g.add(at(makeCar({ color: c }), x, 0, PARK, 0));
  g.add(at(makeCar({ color: '#5a6f8a' }), 18, 0, KS - 0.9, Math.PI), at(makeCar({ color: '#e2862c', kind: 'sedan' }), 49, 0, KS - 0.9, Math.PI));

  // ================= HOOK (x = 0) =================
  const HCAR = [0, PARK];
  const hcar = makeCar({ color: '#3f7fbf' });
  at(hcar, HCAR[0], 0, HCAR[1], 0);
  g.add(hcar);
  // the officer writes facing up the pavement (toward the camera), turns, and sticks the slip on the side window
  const cop = add('cop', COP, { at: [-1.1, PAV, -5.0], yaw: Math.PI, face: 'stern' }); // beside the window (screen right: +x is screen left here), facing us
  const book = ticketBook(), penH = pen();
  g.add(book, penH);
  cop.at(-10).hold(book, { hand: 'L', grip: { pos: [0, 0.05, 0.03], rot: [-1.0, 0, 0] }, carry: [0.3, -0.28, 0.55] });
  cast.attach(penH, -10, cop.actor.sockets.handR, { pos: [0, 0, 0.02], rot: [-0.5, 0, 0] });
  const writeAt = (t) => { const rr = cop.rootAt(t), s = Math.sin(rr.yaw), c = Math.cos(rr.yaw); return [rr.x + s * 0.4 + c * 0.04, PAV + 0.98, rr.z + c * 0.4 - s * 0.04]; };
  const T_TEAR = 1.65, T_STEP = 1.71, T_REACH = 2.19, T_ON = 2.61; // x1.066: the narration was slowed to 222 wpm
  cop.at(-0.6).write(writeAt, { hand: 'R', dur: T_TEAR + 0.6 }); // already writing on the first frame (a start at 0 eased in with a one-frame jerk)
  cop.at(-1).lookAt([-0.75, 1.6, -7.1], { dur: 1.55, eyes: 1 }); // a stern glance at us while he writes: the face reads from frame 0
  cop.at(T_STEP).walkTo([-1.0, PAV, -4.85], { speed: 1.2, yaw: 2.75 }); // a half step, three-quarters to us (face still showing), reaching for the glass
  const HSLIP = [-0.55, 1.2, -4.405];
  cop.at(T_REACH).reach(HSLIP, { hand: 'R', hold: T_ON - T_REACH + 0.1 }).lookAt([-0.9, 1.6, -7.0], { dur: 1.0 }); // slaps it on without looking, still glaring at us
  cop.at(T_ON + 0.05).walkTo([-2.6, PAV, -5.3], { speed: 1.9, yaw: -Math.PI / 2 }); // off screen right: the slip is left alone
  cop.at(T_ON + 1.2).face('smug');
  // the slip: torn off the book into his hand, then flat on the glass
  const hslip = slip(slipTex({ addr: '41 Green Rd, Dublin', offence: 'PARKING', date: '11/07', seed: 4 }), 0.16);
  g.add(hslip);
  hslip.visible = false;
  cast.attach(hslip, T_TEAR, cop.actor.sockets.handR, { pos: [0, -0.05, 0.03], rot: [-1.2, 0, 0] });
  cast.attach(hslip, T_ON, null, { place: HSLIP, rot: [0, Math.PI, 0], stage: g });
  timed.push((t) => { hslip.visible = t >= T_TEAR; });

  // ================= SPEED (x = 30 .. 46) =================
  // an officer writes up a driver at the kerb; the speed camera flashes a car; a car sits on the lines with a ticket
  const scam = speedCamera();
  at(scam, SX, PAV, KN - 0.4, -1.15);
  g.add(scam);
  const stopped = makeCar({ color: '#c9a23a' });
  at(stopped, 34.0, 0, PARK, Math.PI); // (facing us, so the driver in it faces us too) pulled over: a roadside stop, the officer and the driver in the road beside it
  g.add(stopped);
  const cop2 = add('cop2', COP2, { at: [33.85, 0, -2.3], yaw: Math.PI, face: 'stern' } /* at the driver's door, side-on to us */);
  const driver = add('driver', { costume: { kind: 'plain', color: '#e2622c', button: '#f4efe2' }, hair: 'short', hairColor: '#2b2420' }, { at: [33.75, 0, -3.25], yaw: -Math.PI / 2, face: 'worried' } /* in the driver's seat, facing us */);
  const book2 = ticketBook(), pen2 = pen();
  g.add(book2, pen2);
  cop2.at(-10).hold(book2, { hand: 'L', grip: { pos: [0, 0.05, 0.03], rot: [-1.0, 0, 0] }, carry: [0.3, -0.28, 0.55] });
  cast.attach(pen2, -10, cop2.actor.sockets.handR, { pos: [0, 0, 0.02], rot: [-0.5, 0, 0] });
  const write2 = (t) => { const rr = cop2.rootAt(t), s = Math.sin(rr.yaw), c = Math.cos(rr.yaw); return [rr.x + s * 0.4 + c * 0.04, 0.98, // (in the road)
    rr.z + c * 0.4 - s * 0.04]; };
  cop2.at(CUT.s3 - 0.5).write(write2, { hand: 'R', dur: FLASH - CUT.s3 + 0.1 });
  cop2.at(CUT.s3 - 0.5).lookAt(driver, { dur: FLASH - CUT.s3 + 0.2 });
  cop2.at(FLASH - 0.1).lookAt(() => [speederX(FLASH + 0.6), 1.0, LANE_N], { dur: 1.2 });
  driver.at(-10).sit({ seat: 0.5, lean: -0.05 });
  driver.at(CUT.s3 - 0.5).lookAt(cop2, { dur: 1.8 });
  driver.at(W.written - 0.1).shrug(1.0, { face: 'worried' }).says(0.9);
  driver.at(FLASH).lookAt(() => [speederX(FLASH + 0.5), 1.0, LANE_N], { dur: 1.2 }).face('shock');
  // the speeding car
  const speeder = makeCar({ color: '#d2322a' });
  g.add(speeder);
  // the badly parked car: two wheels up on the kerb, across the lines, a ticket on the glass
  const BAD = [46.0, KN + 0.25]; // far down the street: the push ends on it
  const bad = makeCar({ color: '#2f8a4c' });
  at(bad, BAD[0], 0.07, BAD[1], 0.12);
  bad.rotation.x = -0.035;
  g.add(bad);
  const bslip = slip(slipTex({ addr: '3 Quay Rd, Galway', offence: 'PARKING', date: '04/07', seed: 6 }), 0.16);
  g.add(bslip);
  bslip.position.set(...onGlass(0, 0, -0.55));
  const bsw = new THREE.Group();
  bsw.add(bslip);
  bslip.rotation.set(0, Math.PI / 2, GLASS_A, 'ZYX');
  at(bsw, BAD[0], 0.07, BAD[1], 0.12);
  bsw.rotation.x = -0.035;
  g.add(bsw);

  // ---- effects: dust, flash, glints ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 2, size: 0.16, color: '#c9c0b4', life: 0.45, spread: 0.12, opacity: 0.25, seed: Math.round(e.t * 100) });
  const grit = puffs();
  g.add(grit.g);
  for (let k = 0; k < 10; k++) grit.burst(FLASH - 0.3 + k * 0.08, [speederX(FLASH - 0.3 + k * 0.08) - 1.8, 0.15, LANE_N], { count: 3, size: 0.5, color: '#b8b0a6', life: 0.8, spread: 0.4, opacity: 0.22, seed: 60 + k });
  const stars = glint([{ at: [2.2, 1.0, PARK + 0.9], size: 0.5, t0: 0.6 }, { at: [SX - 0.1, 3.9, KN + 0.1], size: 0.7, t0: FLASH + 0.05 }, { at: (t) => [speederX(t) + 1.3, 1.0, LANE_N + 0.88], size: 0.5, t0: FLASH - 0.6 }]);
  g.add(stars.g);

  timed.push((t) => {
    const x = speederX(t);
    speeder.visible = between(t, CUT.s3, CUT.s4) && x > 0 && x < 110;
    speeder.position.set(x, 0, LANE_N);
    speeder.userData.roll(x);
    const f = t - FLASH;
    scam.userData.flash(f < 0 ? 0 : f < 0.06 ? 1 : Math.exp(-(f - 0.06) * 9));
    dust.update(t); grit.update(t); stars.update(t);
  });

  // ---- flights (positions in this place's own space) ----
  const shots = [
    // ONE flight, a straight push: he writes right in front of the car window, glaring at us; he turns, presses the slip
    // on the glass and steps away to the right, and the push lands on the slip (no turn: the Ricks Clips camera)
    { name: 'street: he writes the ticket; NAME: PRAWO JAZDY', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 16,
      T: [CUT.s1, T_STEP - 0.3, T_STEP + 0.35, W.fifty + 0.4, CUT.s2],
      pos: [[-0.95, 1.62, -7.15], [-0.9, 1.6, -7.0], [-0.66, 1.5, -6.5], [-0.56, 1.33, -5.62], [-0.55, 1.3, -5.48]],
      look: [[-0.98, 1.42, -5.0], [-0.92, 1.4, -5.0], [-0.62, 1.27, -4.6], [-0.55, 1.2, -4.42], [-0.55, 1.19, -4.405]],
      fov: [46, 45, 38, 31, 30], focus: [2.1, 1.95, 1.9, 1.2, 1.08], K: [55, 55, 60, 60, 60], pace: 'push', band: 0.08 },
    // ONE flight down the street, staged in depth: a roadside stop near (the officer writing up a driver beside the car
    // they pulled over), the speed camera on the left, a car parked on the lines far off; the speeder whooshes past the
    // officer through the middle of the picture; on "bad parking" the camera pushes down the street (no pan)
    { name: 'street: speeding and bad parking', from: CUT.s3, to: CUT.s4, in: 'whip', dir: -1, mood: SUN, shadow: 24,
      T: [CUT.s3, W.written + 0.3, FLASH + 0.2, W.parking + 0.1, CUT.s4],
      pos: [[25.6, 1.75, -2.45], [26.0, 1.75, -2.45], [27.4, 1.95, -1.0], [29.4, 3.0, 0.6], [29.7, 3.05, 0.65]],
      look: [[40.0, 1.3, -2.95], [40.0, 1.3, -2.95], [40.0, 1.4, -3.0], [46.0, 1.0, -4.2], [46.2, 1.0, -4.25]],
      fov: [40, 40, 40, 34, 33], focus: [8.6, 8.2, 7.0, 14.6, 14.0], K: 55, pace: 'push', band: 0.05 },
  ];
  const labels = [
    ['50+ IDENTITIES', { at: [-0.55, 1.36, -4.42], from: W.fifty, to: CUT.s2 - 0.02, size: 0.058, rim: '#f6c35a' }],
    ['SPEEDING', { at: [SX - 0.9, 2.9, KN + 0.6], from: FLASH + 0.04, to: CUT.s4 - 0.6, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ['BAD PARKING', { at: [BAD[0] + 0.3, 2.2, BAD[1]], from: W.parking - 0.1, to: CUT.s4 - 0.02, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const hook = t < CUT.s2 + 0.5;
      const show = { cop: hook, cop2: !hook, driver: !hook };
      for (const ro of cast.roles) ro.actor.g.visible = !!show[ro.name];
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
