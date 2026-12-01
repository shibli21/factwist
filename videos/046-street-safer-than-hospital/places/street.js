// 046 place: the STREET outside Vienna's General Hospital, 1840s. A cobbled street along x, a raised pavement at the
// back (z -4.4 to -2), the hospital's long ochre front at z = -4.4 with arched gateways, gas lamps. Three spots:
//   HOOK  x = 0    flight 1 (CUT.s1), dusk: a mother with her newborn on a cart; behind her a woman begs the porter at the gate
//   loop  x = 0    the last line (CUT.back) cuts back here and the camera flies into frame 0's pose (loopBack); the place
//                  plays at t - END there, so everything is in its state just before frame 0 (timing.json "loop": true)
//   CLUE  x = 40   flight 4 (CUT.s4), day: Semmelweis looks at a street birth; the mother and baby are well
//   GATE  x = -40  flight 9 (CUT.s9), grey, 1849: he walks out of the gate with his bag; two professors laugh
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, iron, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, crate, rng, signTex, pebbles } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, smoke } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman, makeCrowd, groundMax, boxGround } from '@kit/actor';
import { SEMMEL, MOTHERS, PORTER, PROFS, cobbleTex, plasterTex, houseFront, gasLamp, handcart, baby, cradle } from '../props.js';
import { loopBack } from '@kit/stage/flight.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const END = timing.frames / timing.fps;
const CLUE = 40, GATE = -40;
const PV = 0.15, FZ = -4.4; // pavement height, the hospital front
const DUSKY = { ...sunAt(MOOD.DUSK, 70, 14), sunI: 2.2, exposure: 1.12, envI: 0.95 };
const SUN = sunAt(MOOD.GOLDEN, 58, 26);
const GREY = sunAt(MOOD.OVERCAST, 35, 50);
const between = (t, a, b) => t >= a && t < b;

// the hospital gateway: a rusticated arch block standing proud of the front, a dark passage, open iron gates
function gateway(sign) {
  const g = new THREE.Group();
  const stone = matte('#d8c8a0', 0.8), dark = matte('#2a2420', 0.95);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 7; k++) g.add(M(rbox(0.9, 0.52, 0.7, 0.05), stone, { at: [s * 2.05, 0.28 + k * 0.56, 0.2] }));
  }
  g.add(M(rbox(5.2, 1.4, 0.8, 0.06), stone, { at: [0, 4.6, 0.2] }));
  g.add(M(new THREE.TorusGeometry(1.6, 0.22, 10, 28, Math.PI), stone, { at: [0, 3.25, 0.32] }));
  // the passage: dark walls, a lit courtyard at its end
  g.add(M(new THREE.BoxGeometry(0.2, 4.6, 5), dark, { at: [-1.7, 2.3, -2.5] }), M(new THREE.BoxGeometry(0.2, 4.6, 5), dark, { at: [1.7, 2.3, -2.5] }), M(new THREE.BoxGeometry(3.6, 0.2, 5), dark, { at: [0, 4.4, -2.5] }));
  g.add(M(new THREE.PlaneGeometry(3.4, 4.4), mapped(plasterTex('#c9b07a', 4), 0.9), { at: [0, 2.2, -4.9], cast: false }));
  g.add(M(new THREE.PlaneGeometry(3.4, 5), matte('#7a7068', 0.9), { at: [0, 0.01, -2.5], rot: [-Math.PI / 2, 0, 0], cast: false }));
  // the gates, swung open against the passage walls
  for (const s of [-1, 1]) {
    const leaf = new THREE.Group();
    for (let i = 0; i < 7; i++) leaf.add(M(cyl(0.025, 3.2, 6), iron(), { at: [s * 0.2 * i, 1.6, 0] }), M(new THREE.ConeGeometry(0.05, 0.14, 6), brass(0.3), { at: [s * 0.2 * i, 3.26, 0] }));
    for (const y of [0.3, 1.6, 2.9]) leaf.add(M(rbox(1.3, 0.05, 0.05, 0.01), iron(), { at: [s * 0.6, y, 0] }));
    leaf.position.set(s * 1.55, 0, -0.1);
    leaf.rotation.y = s * -1.45;
    g.add(leaf);
  }
  g.add(M(new THREE.PlaneGeometry(4.4, 0.8), mapped(signTex(sign, { w: 1024, h: 186, bg: '#f2e8cc', fg: '#3a2a20', border: '#3a2a20' }), 0.5), { at: [0, 4.6, 0.61], cast: false }));
  return g;
}

export function buildStreet() {
  const g = new THREE.Group(), timed = [];
  const ground = groundMax(() => 0, boxGround({ x: 0, z: (-9 - 1.89) / 2, w: 200, d: 9 - 1.89, top: PV }));
  const cast = makeCast(g, { ground });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ---- road, pavement, kerb ----
  const cob = cobbleTex(3); cob.repeat.set(200 / 1.6, 30 / 1.6);
  g.add(M(new THREE.PlaneGeometry(200, 30), new THREE.MeshPhysicalMaterial({ map: cob, roughness: 0.55, clearcoat: 0.3 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 11], cast: false }));
  const flag = plasterTex('#a8a29a', 6); flag.repeat.set(60, 1);
  g.add(M(new THREE.BoxGeometry(200, PV, Math.abs(FZ + 2)), mapped(flag, 0.8), { at: [0, PV / 2, (FZ - 2) / 2] }));
  g.add(M(rbox(200, PV, 0.22, 0.03), matte('#8a8480', 0.8), { at: [0, PV / 2, -2.0] }));
  g.add(pebbles([-90, -1.6, 90, 9], 3000, 7, ['#6b6672', '#7d7884', '#8a7a6a', '#a89a7a']));
  // straw and puddles on the cobbles
  const r = rng(5);
  const puddleM = new THREE.MeshPhysicalMaterial({ color: '#4a4f5a', roughness: 0.04, clearcoat: 1, envMapIntensity: 1.5 });
  for (const [x, z, s] of [[-1.8, 4.5, 0.9], [2.8, 6.2, 0.7], [CLUE - 2.2, 4.2, 1.0], [CLUE + 3, 6, 0.6], [GATE + 1.6, 3.2, 0.9], [GATE - 2.4, 5.4, 0.7]]) g.add(M(new THREE.CircleGeometry(s, 24), puddleM, { rot: [-Math.PI / 2, 0, 0], at: [x, 0.012, z], scale: [1.5, 1, 1], cast: false }));
  const strawM = matte('#d8b860', 0.9);
  for (let i = 0; i < 260; i++) { const x = (r() - 0.5) * 120, z = -1.4 + r() * 8; g.add(M(rbox(0.12 + r() * 0.1, 0.008, 0.012, 0.002), strawM, { at: [x, 0.01, z], rot: [0, r() * 3, 0], cast: false })); }

  // ---- the hospital front: house fronts in a row with gateways at HOOK and GATE ----
  for (let x = -80; x < 80; x += 9.5) {
    if (Math.abs(x) < 4.5 || Math.abs(x - GATE) < 4.5) continue;
    g.add(at(houseFront({ w: 9.4, h: 12, color: '#e6c47a', trim: '#f6ecd4', floors: 3, seed: 10 + Math.round(x), door: false }), x, PV, FZ));
  }
  for (const gx of [0, GATE]) {
    g.add(at(gateway(['VIENNA GENERAL HOSPITAL']), gx, PV, FZ + 0.3));
    g.add(at(houseFront({ w: 9.6, h: 12, color: '#e6c47a', trim: '#f6ecd4', floors: 3, seed: 3, door: false }), gx, PV + 5.4, FZ - 0.2));
  }
  // on CLUE: across the street, the camera sees ordinary houses (the hospital is down the road)
  // the far end of the street: more houses at an angle, and a church tower against the sky
  g.add(at(houseFront({ w: 10, h: 14, color: '#c9a07a', floors: 3, seed: 41, shop: 'BAKER' }), CLUE + 14, PV, -6, -0.5));
  g.add(M(rbox(3, 24, 3, 0.05), matte('#d8ccb4', 0.8), { at: [-20, 12, -40] }), M(new THREE.ConeGeometry(2.4, 9, 8), paint('#3f6a5a', { roughness: 0.4 }), { at: [-20, 28.5, -40] }));

  // ---- lamps, benches, barrels, crates along the pavement ----
  const lamps = [];
  for (const x of [-46, -35, -24, -12, 3.2, 14, 26, 37, 48]) { const l = gasLamp(true); at(l, x, PV, -2.4); g.add(l); lamps.push(l); }
  const barrel = (x, z, ry = 0) => at(G(M(cyl(0.3, 0.8, 16, 0.26), paint('#7a4a2a', { roughness: 0.5 }), { at: [0, 0.4, 0] }), M(new THREE.TorusGeometry(0.31, 0.02, 6, 20), iron(), { at: [0, 0.2, 0], rot: [Math.PI / 2, 0, 0] }), M(new THREE.TorusGeometry(0.31, 0.02, 6, 20), iron(), { at: [0, 0.6, 0], rot: [Math.PI / 2, 0, 0] })), x, PV, z, ry);
  const bench = (x, z) => at(G(M(rbox(1.6, 0.06, 0.4, 0.02), paint('#3f5a3a', { roughness: 0.5 }), { at: [0, 0.45, 0] }), M(rbox(1.6, 0.4, 0.05, 0.02), paint('#3f5a3a', { roughness: 0.5 }), { at: [0, 0.7, -0.18] }), ...[-0.7, 0.7].map((bx) => M(rbox(0.06, 0.45, 0.4, 0.01), iron(), { at: [bx, 0.22, 0] }))), x, PV, z);
  for (const [x, z] of [[-3.6, -3.4], [-4.3, -3.0], [5.4, -3.5], [CLUE - 3, -3.4], [CLUE + 4, -3.3], [GATE + 3.8, -3.4], [GATE - 3.6, -3.2]]) g.add(barrel(x, z, x));
  for (const [x, z] of [[-6.5, -3.6], [CLUE + 2.0, -3.6], [GATE - 6, -3.6]]) g.add(bench(x, z));
  for (const [x, z, s] of [[4.6, -3.3, 0.6], [5.2, -2.9, 0.5], [CLUE - 4.2, -3.2, 0.6], [GATE + 5, -3.3, 0.55]]) g.add(at(crate(s, Math.round(x)), x, PV, z, 0.2));
  // a parked carriage down the street (dressing, far)
  const carriage = G(M(rbox(2.2, 1.3, 1.3, 0.2), paint('#2a3a5a', { roughness: 0.3 }), { at: [0, 1.25, 0] }), M(rbox(2.3, 0.08, 1.4, 0.03), brass(0.25), { at: [0, 1.92, 0] }), ...[-0.8, 0.8].flatMap((wx) => [-0.72, 0.72].map((wz) => M(new THREE.TorusGeometry(0.42, 0.05, 8, 20), paint('#5a2a1a'), { at: [wx, 0.46, wz] }))), M(rbox(0.7, 0.6, 0.02, 0.02), matte('#1a2030', 0.2), { at: [0, 1.35, 0.66] }));
  g.add(at(carriage, -9, 0, 1.2, 0.15), at(carriage.clone(), CLUE + 8, 0, 0.8, -0.2), at(carriage.clone(), GATE - 7.5, 0, 1.4, 0.1));
  // warm lamp light at dusk on the HOOK, a lamp over the gate
  const lightGate = new THREE.PointLight('#ffcf8a', 14, 9, 2); lightGate.position.set(0, 3.2, -2.0); g.add(lightGate);
  const lightCart = new THREE.PointLight('#ffcf8a', 10, 7, 2); lightCart.position.set(3.0, 3.4, 1.4); g.add(lightCart);
  const lampGlow = M(new THREE.SphereGeometry(0.1, 12, 8), glow('#ffcf80', 3), { at: [0, 4.15, FZ + 0.9], cast: false });
  const rod = M(cyl(0.02, 0.6, 6).rotateX(Math.PI / 2), iron(), { at: [0, 4.3, FZ + 0.65] });
  lampGlow.userData.floats = rod.userData.floats = true;
  g.add(lampGlow, rod);
  // chimney smoke over the roofs
  const smokes = [[-6, 14.5], [8, 14.5], [CLUE - 3, 14.5], [GATE + 4, 14.5]].map(([x, h], i) => { const s = smoke({ at: [x, h, FZ - 2], rate: 2, life: 6, rise: 0.9, drift: [0.5, 0.1], size: [0.6, 3], color: ['#d8d2d6', '#a9a3af'], opacity: 0.3, seed: 3 + i }); g.add(s.g); return s; });
  timed.push((t) => smokes.forEach((s) => s.update(t)));

  // ================= HOOK: the woman begs; the mother and her newborn on the cart =================
  const porter = add('porter', PORTER, { at: [0.75, PV, -3.05], yaw: -0.9, face: 'stern' });
  const woman = add('woman', MOTHERS[0], { at: [-0.55, PV, -2.65], yaw: 1.05, face: 'worried' });
  woman.at(-5).reach([-0.2, 1.3, -2.45], { hand: 'R', hold: 8 }).reach([-0.22, 1.32, -2.4], { hand: 'L', hold: 8 });
  woman.at(W.rather - 0.2).shakeHead(3).face('worried');
  woman.at(W.ward + 0.2).lookAt([1.2, 1.6, -5.5], { dur: 2.5 });
  woman.at(0.4).says(3.2);
  porter.at(-5).handsOnHips({ dur: 7.4 });
  porter.at(W.enter - 0.1).point([0.2, 1.6, -7], { hand: 'R', hold: 1.8 }).face('stern');
  porter.at(-2).lookAt(woman, { dur: 10 });
  // the cart: a mother sits on it with her newborn, a neighbour stands by under the lamp
  const CART = [0.95, 0, 2.7];
  const cart1 = at(handcart(2, { open: true }), CART[0], 0, CART[2], 0.2);
  g.add(cart1);
  const mom = add('mom', MOTHERS[1], { at: [CART[0] - 0.1 + 0.06, 0, CART[2] + 0.28], yaw: 0.2, face: 'happy' });
  mom.at(-5).sit({ seat: 0.82, feet: 0.5, feetY: 0.36 });
  const b1 = baby(); g.add(b1);
  cradle(mom, b1);
  mom.at(-5).lookAt(b1, { dur: 9.6 });
  mom.at(W.safer - 0.3).lookAt([1.5, 2.2, 7], { dur: 1.2 }).face('happy');
  const neigh = add('neighbour', { ...MOTHERS[3], wrinkles: true, hair: 'bun', hairColor: '#9a9490' }, { at: [1.85, 0, 2.05], yaw: -0.7, face: 'happy' });
  neigh.at(-5).lookAt(b1, { dur: 20 });
  neigh.at(W.safer - 0.1).nod(2);

  // ================= CLUE: Semmelweis and a street birth, in daylight =================
  const CART2 = [CLUE + 0.4, 0, 0.9];
  const cart2 = at(handcart(5, { open: true }), CART2[0], 0, CART2[2], -0.35);
  g.add(cart2);
  const mom2 = add('mom2', MOTHERS[2], { at: [CART2[0] + 0.16, 0, CART2[2] + 0.4], yaw: -0.35, face: 'happy' });
  mom2.at(-5).sit({ seat: 0.82, feet: 0.5, feetY: 0.36 });
  const b2 = baby(); g.add(b2);
  cradle(mom2, b2);
  mom2.at(-5).lookAt(b2, { dur: 25 });
  const semm2 = add('semm2', SEMMEL, { at: [CLUE - 2.7, 0, 0.6], yaw: 1.2, face: 'think' });
  semm2.at(CUT.s4 - 0.6).walkTo([CLUE - 0.75, 0, -0.35], { speed: 1.2, yaw: 0.75 });
  semm2.at(CUT.s4).lookAt(b2, { dur: 3.2 });
  semm2.at(W.mothers + 0.4).lookAt(mom2, { dur: 1.6 }).face('think');
  semm2.at(W.never + 0.2).lookAt([CLUE + 0.4, 2.0, 6.5], { dur: 1.4 }).face('wide');
  mom2.at(W.mothers - 0.2).lookAt([CLUE - 1.2, 1.5, 2.6], { dur: 1.2 }).face('happy');
  mom2.at(W.never).lookAt(b2, { dur: 4 });
  // a midwife's bag and a shawl on the cart; passers-by on the pavement behind
  const crowd = makeCrowd(g, { count: 4, area: [CLUE - 3.2, CLUE + 3.4, -3.8, -2.6], lookAt: [CLUE, 1.2, 1.2], ground, seed: 7, D: 0.58, costumes: [{ kind: 'suit', jacket: '#4d5870' }, { kind: 'dress', color: '#7a5a8a' }, { kind: 'waistcoat', vest: '#635344' }, { kind: 'dress', color: '#3f6a5a' }], hats: ['topper', 'none', 'bowler', 'none'], hairStyles: ['side', 'bun', 'balding', 'long'] });

  // ================= GATE: 1849, he leaves =================
  const semm3 = add('semm3', SEMMEL, { at: [GATE + 0.1, PV, -4.6], yaw: 0.1, face: 'sad' });
  const bag = F.suitcase({ tag: 'PEST', color: '#6a4a30', w: 0.6, h: 0.4 });
  g.add(bag);
  semm3.at(-5).hold(bag, { hand: 'R', grip: { pos: [0, -0.5, 0], rot: [0, Math.PI / 2, 0] }, carry: [0.5, -0.98, 0.05] });
  semm3.at(CUT.s9 - 1.6).walkTo([GATE + 0.45, 0, 0.6], { speed: 1.1, yaw: 0.1 });
  semm3.at(CUT.s9).lookAt([GATE + 0.6, 1.7, 6], { dur: 4 }).face('sad');
  const prof1 = add('prof1', { ...PROFS[0], hat: 'topper' }, { at: [GATE - 0.7, PV, -3.2], yaw: 0.55, face: 'laugh' });
  const prof2 = add('prof2', { ...PROFS[1], hat: 'bowler' }, { at: [GATE + 0.95, PV, -3.3], yaw: -0.55, face: 'smug' });
  prof1.at(CUT.s9 - 0.3).laugh(1.6).face('laugh');
  prof1.at(CUT.s9 - 1).lookAt(semm3, { dur: 5 });
  prof2.at(W.mocked - 0.1).point(semm3, { hand: 'L', hold: 1.3 }).face('smug');
  prof2.at(W.mocked - 0.1).says(1.0);
  prof2.at(CUT.s9 - 1).lookAt(semm3, { dur: 5 });
  prof1.at(W.letgo - 0.1).laugh(1.2);

  // ---- footfall dust ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.2, color: '#b9ae9e', life: 0.55, spread: 0.2, opacity: 0.28, seed: Math.round(e.t * 100) });
  timed.push((t) => dust.update(t));

  // ---- the flights ----
  const shots = [
    // frame 0: the mother with her newborn on the cart under the lamp, the gate behind, where a woman begs the porter;
    // a slow push toward both. The closing shot (loopBack, below) flies into this same pose.
    { name: 'street: pregnant women gave birth in the street, rather than enter one ward', from: CUT.s1, to: CUT.s2, in: 'cut', mood: DUSKY, shadow: 18, pace: 'push',
      T: [CUT.s1, W.ward, CUT.s2],
      pos: [[1.45, 3.75, 8.4], [1.25, 3.45, 7.2], [1.2, 3.38, 6.9]],
      look: [[0.6, 0.45, -0.6], [0.55, 0.5, -1.0], [0.55, 0.5, -1.1]], // low, so the mother sits above the caption band
      fov: [42, 42, 42], focus: [6.2, 5.0, 4.6], K: 70, band: 0.04 },
    // daylight: Semmelweis walks up to a street birth; the camera pushes in on the mother and her baby
    { name: 'street: his strangest clue was the street', from: CUT.s4, to: CUT.s5, in: 'whip', dir: 1, mood: SUN, shadow: 20, pace: 'push',
      T: [CUT.s4, W.street2, W.way, W.fever],
      pos: [[CLUE + 0.6, 2.5, 9.2], [CLUE + 0.5, 2.3, 8.0], [CLUE + 0.4, 2.05, 6.6], [CLUE + 0.38, 2.0, 6.3]],
      look: [[CLUE - 0.25, 1.2, 0.6], [CLUE - 0.25, 1.2, 0.7], [CLUE - 0.2, 1.2, 0.8], [CLUE - 0.2, 1.2, 0.8]],
      fov: [40, 40, 38, 38], focusOn: [CLUE - 0.2, 1.2, 1.4], K: 70, band: 0.04 },
    // grey, 1849: he walks out of the gateway toward us with his bag; the two professors laugh behind him
    { name: 'street: they mocked him, and Vienna let him go', from: CUT.s9, to: CUT.s10, in: 'cut', mood: GREY, shadow: 16, pace: 'push',
      T: [CUT.s9, W.letgo, CUT.s10],
      pos: [[GATE + 0.7, 1.85, 3.3], [GATE + 0.75, 1.8, 4.1], [GATE + 0.8, 1.8, 4.4]],
      look: [[GATE + 0.2, 1.5, -1.6], [GATE + 0.3, 1.45, -1.2], [GATE + 0.3, 1.45, -1.0]],
      fov: [45, 45, 45], focus: [4.6, 4.6, 4.8], K: 60, band: 0.04 },
  ];
  shots.push(loopBack(shots[0], CUT.back, END, { lead: 1.0, name: 'loop: back to the street, frame 0' }));
  const labels = [
    ['VIENNA, 1840s', { at: [0.3, 3.3, -3.6], from: W.vienna - 0.1, to: CUT.s2 - 0.05, size: 0.05 }],
    ['SAFER', { at: [1.0, 2.0, 2.6], from: W.safer, to: CUT.s2 - 0.05, size: 0.06, icon: 'tick', rim: '#49d67c' }],
    ['NO FEVER', { at: [CLUE + 0.2, 1.75, 1.3], from: W.never, to: CUT.s5 - 0.05, size: 0.055, icon: 'tick', rim: '#49d67c' }],
    ['1849', { at: [GATE + 0.5, 2.45, 0.2], from: CUT.s9 + 0.15, to: CUT.s10 - 0.05, size: 0.06 }],
  ];

  return {
    g, cast, shots, labels,
    update(gt) {
      const t = gt >= CUT.back ? gt - END : gt; // the loop: the closing shot shows this place just before frame 0
      const hook = t < CUT.s2, clue = between(t, CUT.s4, CUT.s5), gate = between(t, CUT.s9, CUT.s10);
      const show = { porter: hook, woman: hook, mom: hook, neighbour: hook, mom2: clue, semm2: clue, semm3: gate, prof1: gate, prof2: gate };
      for (const ro of cast.roles) ro.actor.g.visible = !!show[ro.name];
      for (const ro of crowd.cast ? crowd.cast.roles : []) ro.actor.g.visible = clue;
      b1.visible = hook; b2.visible = clue;
      lightGate.intensity = hook ? 14 : 0; lightCart.intensity = hook ? 10 : 0;
      for (const f of timed) f(t);
      cast.update(t);
      crowd.update(t);
    },
  };
}
