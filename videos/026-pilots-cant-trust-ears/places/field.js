// 026 place: CRISSY FIELD, the Army airfield in San Francisco, 1926. A grass field on the bay, wooden hangars,
// parked biplanes, the flight surgeon's hut; the water and the hills across it behind. Two spots, one flight each:
//   SURGERY  x = 0      flight 2 (CUT.s2)  crane down past the biplanes to the surgeon walking Ocker in for his test
//   HANGAR   x = HX     flight 5 (CUT.s5)  two pilots laugh at him; at his bench he puts a turn needle and a light
//                                          into a shoebox
// Local space: ground y = 0; the bay lies toward -z; every camera stands toward +z. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, drum, crate, ladder, windsock, lampPole, hangar, pebbles, tufts, forestHill, grassTex, concreteTex, plankTex, signTex, tree } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeBiplane } from '../biplane.js';
import { shoebox, turnDial, penlight, clipboard, CLIP_GRIP, smooth, TAU } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const HX = 90; // the hangar spot
const SUN_A = sunAt(MOOD.DAY, 32, 34);
const SUN_B = sunAt(MOOD.DAY, 28, 38);

const OCKER = { costume: { kind: 'flight', leather: '#6b4226' }, hat: 'flight', hairColor: '#3a2a20', scarf: '#f2efe6' };
const SURGEON = { costume: { kind: 'labcoat', shirt: '#8fb3d9', tie: '#3d4a66' }, hair: 'side', hairColor: '#4a4038', glasses: true, moustache: true };
const PILOT1 = { costume: { kind: 'flight', leather: '#4f3a2a', fur: '#d9c9a8' }, hat: 'flight', hatOpt: { color: '#3a2a20' }, scarf: '#c44140', moustache: true };
const PILOT2 = { costume: { kind: 'uniform', cloth: '#6b7243' }, hat: 'peaked', hatOpt: { color: '#5f663a' }, hairColor: '#7a4a2a' };

// the flight surgeon's hut: clapboard walls, a porch with steps, a door, windows, a sign with a red cross
function hut() {
  const g = new THREE.Group(), W0 = 7, D0 = 5, H0 = 3.2;
  const walls = mapped(plankTex('#ece6d6', 7, 18, [1.5, 1]), 0.85);
  g.add(M(rbox(W0, H0, D0, 0.05), walls, { at: [0, H0 / 2 + 0.4, 0] }));
  g.add(M(rbox(W0 + 0.2, 0.4, D0 + 0.2, 0.03), matte('#8a8478', 0.9), { at: [0, 0.2, 0] }));
  // roof: two slopes
  for (const s of [-1, 1]) g.add(M(rbox(W0 + 0.8, 0.12, D0 / 2 / Math.cos(0.5) + 0.5, 0.03), paint('#4f5f6a', { roughness: 0.5 }), { at: [0, H0 + 0.4 + 0.72, s * (D0 / 4 + 0.1)], rot: [s * 0.5, 0, 0] }));
  const gable = new THREE.Shape([new THREE.Vector2(-D0 / 2 - 0.1, 0), new THREE.Vector2(D0 / 2 + 0.1, 0), new THREE.Vector2(0, 1.35)]);
  for (const s of [-1, 1]) g.add(M(new THREE.ShapeGeometry(gable), new THREE.MeshStandardMaterial({ color: '#e6dfcc', roughness: 0.85, side: THREE.DoubleSide }), { at: [s * W0 / 2, H0 + 0.4, 0], rot: [0, Math.PI / 2, 0] }));
  g.add(M(rbox(0.6, 1.4, 0.6, 0.04), matte('#8a4a3a', 0.85), { at: [2.2, H0 + 1.6, -0.8] })); // chimney
  // porch, steps, posts, rail
  const deck = F.wood(F.OAK, 31);
  g.add(M(rbox(3.4, 0.12, 1.8, 0.02), deck, { at: [0, 0.4, D0 / 2 + 0.9] }));
  for (let i = 0; i < 2; i++) g.add(M(rbox(1.4, 0.13, 0.32, 0.02), deck, { at: [0, 0.07 + i * 0.13, D0 / 2 + 1.95 - i * 0.3] }));
  for (const x of [-1.6, 1.6]) g.add(M(rbox(0.12, 2.6, 0.12, 0.02), paint('#2f5d50'), { at: [x, 1.7, D0 / 2 + 1.7] }));
  g.add(M(rbox(3.6, 0.1, 2.1, 0.02), paint('#2f5d50'), { at: [0, 3.0, D0 / 2 + 0.95], rot: [0.12, 0, 0] }));
  // door and windows with green trim
  g.add(M(rbox(1.0, 2.2, 0.08, 0.02), paint('#2f5d50', { roughness: 0.4 }), { at: [0, 1.5, D0 / 2 + 0.03] }));
  g.add(M(new THREE.SphereGeometry(0.05, 10, 8), brass(0.2), { at: [0.35, 1.45, D0 / 2 + 0.1] }));
  for (const x of [-2.4, 2.4]) {
    g.add(M(rbox(1.2, 1.3, 0.06, 0.02), paint('#2f5d50'), { at: [x, 2.1, D0 / 2 + 0.02] }));
    g.add(M(new THREE.PlaneGeometry(1.0, 1.1), glass('#9fc0d0', 0.7), { at: [x, 2.1, D0 / 2 + 0.06], cast: false }));
    g.add(M(rbox(0.04, 1.1, 0.04, 0.01), paint('#ece6d6'), { at: [x, 2.1, D0 / 2 + 0.08] }), M(rbox(1.0, 0.04, 0.04, 0.01), paint('#ece6d6'), { at: [x, 2.1, D0 / 2 + 0.08] }));
    g.add(M(rbox(1.0, 0.08, 0.25, 0.02), F.wood(F.OAK, 33), { at: [x, 1.45, D0 / 2 + 0.12] })); // flower box
    for (let k = 0; k < 5; k++) g.add(M(new THREE.SphereGeometry(0.09, 8, 6), matte(k % 2 ? '#c4302b' : '#e8b030', 0.7), { at: [x - 0.4 + k * 0.2, 1.55, D0 / 2 + 0.12] }));
  }
  const sign = signTex([{ t: 'FLIGHT SURGEON', size: 0.8 }], { w: 1024, h: 200, bg: '#efe6d0', fg: '#2a2430' });
  g.add(M(new THREE.PlaneGeometry(3.2, 0.62), mapped(sign, 0.7), { at: [0, 3.35, D0 / 2 + 1.82], rot: [0.12, 0, 0], cast: false }));
  // a red cross board on the wall
  g.add(M(rbox(0.8, 0.8, 0.05, 0.02), paint('#f4f1e8'), { at: [-1.25, 2.4, D0 / 2 + 0.04] }));
  g.add(M(new THREE.PlaneGeometry(0.6, 0.18), paint('#c4302b'), { at: [-1.25, 2.4, D0 / 2 + 0.07], cast: false }), M(new THREE.PlaneGeometry(0.18, 0.6), paint('#c4302b'), { at: [-1.25, 2.4, D0 / 2 + 0.072], cast: false }));
  g.add(at(F.sideChair({}), 1.1, 0.46, D0 / 2 + 0.9, 0.3));
  return g;
}
// a flag of 1926 (48 stars, drawn as a field of dots) on a white pole
function flagpole(h = 11) {
  const g = new THREE.Group();
  g.add(M(cyl(0.07, h, 12, 0.05), paint('#f1ede4'), { at: [0, h / 2, 0] }), M(new THREE.SphereGeometry(0.12, 12, 10), brass(0.2), { at: [0, h + 0.05, 0] }));
  const tex = canvasTex(512, 270, (c, w, hh) => {
    for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f4f1e8' : '#b8282c'; c.fillRect(0, (i / 13) * hh, w, hh / 13 + 1); }
    c.fillStyle = '#26407e'; c.fillRect(0, 0, w * 0.4, hh * 7 / 13);
    c.fillStyle = '#f4f1e8'; for (let r = 0; r < 6; r++) for (let k = 0; k < 8; k++) { c.beginPath(); c.arc(14 + k * 24, 12 + r * 22, 4.5, 0, TAU); c.fill(); }
  });
  const geo = new THREE.PlaneGeometry(2.6, 1.4, 16, 4), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 1.3; p.setZ(i, Math.sin(x * 2.2) * 0.12 * x / 2.6); }
  geo.computeVertexNormals();
  g.add(M(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide }), { at: [1.35, h - 0.8, 0] }));
  return g;
}
function workbench() {
  const g = new THREE.Group(), top = F.wood(F.OAK, 71);
  g.add(M(rbox(2.2, 0.08, 0.85, 0.02), top, { at: [0, 0.9, 0] }));
  for (const x of [-1.0, 1.0]) for (const z of [-0.35, 0.35]) g.add(M(rbox(0.08, 0.86, 0.08, 0.01), F.wood(F.WALNUT, 72), { at: [x, 0.43, z] }));
  g.add(M(rbox(2.0, 0.04, 0.7, 0.01), F.wood(F.WALNUT, 73), { at: [0, 0.22, 0] }));
  // a vise, a hammer, a can, a box of screws, a rag
  g.add(M(rbox(0.18, 0.12, 0.14, 0.02), paint('#3f6a66'), { at: [-0.95, 1.0, 0.3] }), M(cyl(0.012, 0.3, 8), steel(0.25), { at: [-0.95, 1.02, 0.42], rot: [0, 0, Math.PI / 2] }));
  g.add(M(cyl(0.012, 0.28, 8), F.wood(F.OAK, 74), { at: [0.8, 0.955, 0.25], rot: [0, 0.5, Math.PI / 2] }), M(rbox(0.1, 0.035, 0.035, 0.008), steel(0.3), { at: [0.68, 0.955, 0.18], rot: [0, 0.5, 0] }));
  g.add(M(cyl(0.06, 0.16, 16), paint('#c44140'), { at: [0.95, 1.02, -0.2] }), M(pipe([[0.95, 1.1, -0.2], [0.95, 1.18, -0.15], [0.98, 1.22, -0.05]], 0.008, 6, 6), steel(0.3)));
  g.add(M(rbox(0.2, 0.05, 0.14, 0.01), paint('#e3b23a'), { at: [-0.6, 0.965, -0.25] }));
  g.add(M(rbox(0.26, 0.015, 0.2, 0.006), matte('#c9c1b0', 0.95), { at: [0.45, 0.947, -0.3], rot: [0, 0.4, 0] }));
  return g;
}
function toolBoard() {
  const g = new THREE.Group();
  g.add(M(rbox(2.4, 1.4, 0.05, 0.01), mapped(plankTex('#b08a5a', 75, 8), 0.85), { at: [0, 0, 0] }));
  const steelM = steel(0.3);
  for (let i = 0; i < 7; i++) {
    const x = -1.0 + i * 0.32;
    g.add(M(rbox(0.04, 0.3 + (i % 3) * 0.08, 0.02, 0.008), steelM, { at: [x, 0.15, 0.05] }), M(rbox(0.1, 0.05, 0.025, 0.008), i % 2 ? paint('#c44140') : F.wood(F.OAK, 76), { at: [x, -0.05 - (i % 3) * 0.04, 0.05] }));
  }
  g.add(M(new THREE.TorusGeometry(0.18, 0.025, 8, 24), matte('#2a2a30', 0.7), { at: [0.6, -0.4, 0.06] }));
  return g;
}

export function buildField() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const timed = [];
  const self = { g };

  // ---- ground, water, hills ----
  g.add(M(new THREE.PlaneGeometry(900, 300), mapped(grassTex(4, '#7d9450', [220, 80]), 1), { rot: [-Math.PI / 2, 0, 0], at: [40, -0.02, 80], cast: false }));
  g.add(tufts([-30, -40, 55, 30], 7000, 3), pebbles([-20, -30, 50, 20], 2000, 4));
  // the apron in front of the hangars
  const ap = M(new THREE.PlaneGeometry(60, 24), mapped(concreteTex(6, 4), 0.86), { rot: [-Math.PI / 2, 0, 0], at: [HX, 0.002, -8], cast: false });
  ap.material.map.repeat.set(15, 6);
  g.add(ap);
  // a gravel path to the hut
  g.add(M(new THREE.PlaneGeometry(2.2, 30), matte('#c9bca0', 0.95), { rot: [-Math.PI / 2, 0, -0.55], at: [4, 0.004, -2], cast: false }));
  // the bay: glossy water from z = -70, and the hills across it
  g.add(M(new THREE.PlaneGeometry(2400, 900), new THREE.MeshPhysicalMaterial({ color: '#4a7fa6', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }), { rot: [-Math.PI / 2, 0, 0], at: [40, -0.3, -520], cast: false }));
  g.add(M(new THREE.PlaneGeometry(900, 3), matte('#d9c9a0', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [40, -0.01, -71.5], cast: false })); // the beach
  for (const [x, z, w, h, seed, base] of [[-120, -560, 520, 120, 3, '#7c8a52'], [260, -620, 600, 150, 6, '#8a8a5a'], [60, -700, 500, 170, 9, '#6f7d4c']]) {
    const hill = forestHill({ w, h, d: 160, trees: 1800, seed, base, size: 1.5 });
    at(hill, x, -0.5, z);
    g.add(hill);
  }

  // ================= SURGERY =================
  const hutG = hut();
  at(hutG, -4.5, 0, -11, 0.35);
  g.add(hutG);
  g.add(at(flagpole(11), -11, 0, -6));
  g.add(at(windsock(6), 13, 0, -14, 0.5));
  // a row of parked biplanes on the grass, noses toward the camera side
  const parked = [[11, -7, -1.2, 11], [20, -10, -1.25, 12], [29, -13, -1.3, 13]];
  parked.forEach(([x, z, ry, seed], i) => { const b = makeBiplane({ parked: true, seed, detail: i === 0 }); at(b, x, 0, z, ry); g.add(b); });
  g.add(at(hangar({ w: 24, d: 20, h: 9, label: 'CRISSY FIELD', wall: '#c9b98f', roof: '#7a8a8e' }), 36, 0, -38, -0.3));
  g.add(at(hangar({ w: 22, d: 20, h: 8.5, label: 'AIR SERVICE', wall: '#bfb08a', roof: '#6f7f8c' }), 6, 0, -44, -0.1));
  // picket fence along the path, drums, a bench, trees
  for (let i = 0; i < 16; i++) g.add(M(rbox(0.09, 0.9, 0.04, 0.01), paint('#f1ede4'), { at: [-1.2 + i * 0.5, 0.45, 3.6 - i * 0.1] }));
  g.add(M(rbox(8, 0.07, 0.04, 0.01), paint('#f1ede4'), { at: [2.55, 0.7, 2.85], rot: [0, 0.2, 0] }));
  g.add(at(drum('#c44140'), 9.5, 0, -2.5), at(drum('#1981a0'), 10.1, 0, -2.0), at(drum('#f0b83a'), 9.7, 0, -1.4), at(crate(0.7, 6), 8.6, 0, -3.1, 0.4));
  g.add(at(F.sideChair({}), 0.5, 0, -4.8, 0.6));
  const tr = rng(12);
  for (let i = 0; i < 9; i++) g.add(at(tree(7 + tr() * 4, 30 + i, ['#3f6a3a', '#4f7a42', '#2f5a30']), -22 - tr() * 20, 0, -8 - i * 5 + tr() * 3, tr() * 6));
  g.add(at(lampPole(4.6, false), 1.0, 0, 4.4, 0.2));

  // the surgeon walks Ocker in from the planes along the path
  const SA = [5.0, 0, -3.8], SB = [2.6, 0, 0.0];
  const ock = add('ockA', OCKER, { at: SA, yaw: -0.6, face: 'calm' });
  const sur = add('surA', SURGEON, { at: [SA[0] - 1.0, 0, SA[2] - 0.55], yaw: -0.6, face: 'calm' });
  const cb = clipboard();
  g.add(cb);
  cast.attach(cb, -10, sur.actor.sockets.handR, CLIP_GRIP);
  sur.at(-10).carry({ hand: 'R', carry: [0.42, -0.3, 0.52] });
  const WALK0 = CUT.s2 - 1.2;
  ock.at(WALK0).walkTo(SB, { speed: 1.05, yaw: 0.3 });
  sur.at(WALK0).walkTo([SB[0] - 1.05, 0, SB[2] - 0.35], { speed: 1.05, yaw: 0.85 });
  sur.at(WALK0).lookAt(ock, { dur: 3.2 });
  ock.at(WALK0).lookAt([0, 1.6, 12], { dur: 3 });
  sur.at(W.surgeon - 0.1).says(0.9);
  sur.at(W.testing - 0.2).lookAt(cb, { dur: 1.2 }).write([SB[0] - 0.85, 1.0, SB[2] - 0.0], { hand: 'L', dur: 1.0 });
  ock.at(W.testing).lookAt(sur, { dur: 1.2 }).nod(1);
  ock.at(W.ocker - 0.1).face('smug');

  // ================= HANGAR =================
  const hb = new THREE.Group();
  hb.position.x = HX;
  g.add(hb);
  hb.add(at(hangar({ w: 26, d: 22, h: 9.5, label: 'HANGAR 2', wall: '#c9b98f', roof: '#7a8a8e' }), 0, 0, -14));
  const inPlane = makeBiplane({ parked: true, seed: 21 });
  hb.add(at(inPlane, 4.5, 0, -8.5, -Math.PI / 2 + 0.25)); // nose toward the camera, by the hangar door
  hb.add(at(workbench(), 0, 0, 0));
  hb.add(at(toolBoard(), -2.2, 1.7, -1.4));
  hb.add(M(rbox(0.1, 2.6, 0.1, 0.01), F.wood(F.WALNUT, 77), { at: [-3.5, 1.3, -1.4] }), M(rbox(0.1, 2.6, 0.1, 0.01), F.wood(F.WALNUT, 77), { at: [-0.9, 1.3, -1.4] }));
  hb.add(at(drum('#c44140'), -2.6, 0, -0.6), at(drum('#1981a0'), -3.2, 0, -0.2), at(crate(0.7, 8), -2.4, 0, 0.6, 0.3), at(crate(0.5, 9), -2.45, 0.7, 0.6, -0.2), at(ladder(2.6), 2.6, 0, -3.0, 0.4));
  hb.add(at(windsock(6), -9, 0, -4, 0.4), at(lampPole(4.6, false), 7.5, 0, 2.2, Math.PI));
  hb.add(at(F.sideChair({ pad: '#2f4a3b' }), -1.4, 0, -0.9, 0.5));
  // a spare propeller leaning on the bench end
  hb.add(at(G(M(rbox(0.05, 2.2, 0.15, 0.02), F.wood('#8a5a32', 79, 0.3, 0.8)), M(cyl(0.09, 0.1, 16), brass(0.2), { rot: [Math.PI / 2, 0, 0] })), -2.9, 1.1, 0.3, 0.3).rotateZ(0.12));

  // on the bench: the open shoebox, the turn indicator and the penlight
  const BOXP = [0.05, 0.94, 0.08];
  const box = shoebox({ open: true });
  at(box, BOXP[0], BOXP[1], BOXP[2], 0.12);
  hb.add(box);
  const lid = box.userData.lid.clone();
  lid.visible = true;
  at(lid, -0.65, 0.94, 0.15, -0.3);
  hb.add(lid);
  const dial = turnDial({ r: 0.045, lit: true });
  const DIAL0 = [HX - 0.55, 0.985, 0.25];
  dial.position.set(DIAL0[0] - HX, DIAL0[1], DIAL0[2]);
  dial.rotation.set(-1.2, 0, 0);
  hb.add(dial);
  const torch = penlight();
  const TORCH0 = [HX + 0.62, 0.955, 0.22];
  torch.position.set(TORCH0[0] - HX, TORCH0[1], TORCH0[2]);
  torch.rotation.set(0, 0.6, 0);
  hb.add(torch);

  // Ocker behind the bench, the two pilots to the right
  const ock2 = add('ockB', OCKER, { at: [HX + 0.0, 0, -0.62], yaw: 0.0, face: 'calm' });
  // the pilots stand to his left, opened out toward the camera; they glance his way
  const p1 = add('p1', PILOT1, { at: [HX + 1.4, 0, -0.1], yaw: -0.3, face: 'laugh' });
  const p2 = add('p2', PILOT2, { at: [HX + 2.3, 0, -0.5], yaw: -0.45, face: 'smug' });
  p1.at(-10).handsOnHips();
  p2.at(-10).lookAt([HX + 0.7, 1.45, 0.9]);
  p1.at(-10).lookAt([HX + 0.5, 1.45, 0.9]);
  p1.at(W.pilots - 0.3).laugh(1.4);
  p2.at(W.doubted - 0.1).laugh(1.2);
  p1.at(W.trust - 0.15).point([HX, 1.4, -0.4], { hand: 'R', hold: 1.3 }).says(1.6).face('smug');
  p1.at(W.ownBody - 0.2).lookAt([HX + 2.5, 1.6, 6], { dur: 0.9 });
  p2.at(W.needle2).shakeHead(2).face('smug');
  ock2.at(-10).lookAt(p1, { dur: Infinity });
  ock2.at(W.pilots).face('stern');
  ock2.at(W.way - 0.6).lookAt([HX + 0.6, 1.6, 6], { dur: 1.2 }).face('smug').nod(1);
  // he puts the needle, then the light, into the box (the camera is close on the bench by now)
  const IN_DIAL = [HX + BOXP[0] - 0.0, BOXP[1] + 0.07, BOXP[2] + 0.12], IN_TORCH = [HX + BOXP[0] + 0.06, BOXP[1] + 0.03, BOXP[2] - 0.04];
  ock2.at(W.put - 0.35).lookAt(DIAL0, { dur: 0.8 }).face('think');
  ock2.at(W.put - 0.2).pickUp(dial, { hand: 'R', dur: 0.35, grip: { pos: [0, 0, 0.03], rot: [0, 0, 0] } });
  ock2.at(W.turnNeedle + 0.15).lookAt(IN_DIAL, { dur: 1.0 }).putDown(dial, IN_DIAL, { hand: 'R', dur: 0.4, rot: [0, 0, 0] });
  ock2.at(W.light - 1.0).lookAt(TORCH0, { dur: 0.6 });
  ock2.at(W.light - 0.85).pickUp(torch, { hand: 'L', dur: 0.3, grip: { pos: [0, 0, 0.02], rot: [Math.PI / 2, 0, 0] } });
  ock2.at(W.light - 0.1).lookAt(IN_TORCH, { dur: 1.0 }).putDown(torch, IN_TORCH, { hand: 'L', dur: 0.35, rot: [0, Math.PI, 0] });
  const LIT = W.light + 0.3;
  ock2.at(LIT + 0.2).lookAt([HX + 0.4, 1.6, 6], { dur: 2 }).face('smug');
  timed.push((t) => {
    const k = t >= LIT ? 1 : 0;
    dial.userData.setLit(k * 0.8);
    torch.userData.setOn(k);
    box.userData.setLit(0);
    glowBox.material.opacity = 0.32 * k * (0.92 + 0.08 * Math.sin(t * 9));
  });
  const glowBox = M(new THREE.SphereGeometry(0.11, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd89a').multiplyScalar(1.6), transparent: true, opacity: 0, depthWrite: false, fog: false }), { at: [BOXP[0], BOXP[1] + 0.08, BOXP[2]], cast: false, receive: false });
  hb.add(glowBox);

  // ---- effects: dust on footfalls, glints on brass ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.22, color: '#b9ae9e', life: 0.5, spread: 0.2, opacity: 0.28, seed: Math.round(e.t * 100) });
  const stars = glint([{ at: [11 + 2.9, 2.4, -7 + 0.4], size: 0.7, t0: CUT.s2 + 1.4 }, { at: [HX + 4.4, 1.7, -5.4], size: 0.6, t0: CUT.s5 + 2.0, every: 3 }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });

  const shots = [
    { name: 'field: Crissy Field, 1926; the surgeon walks Ocker in', from: CUT.s2, to: CUT.s3, in: 'flash', mood: SUN_A, shadow: 22,
      T: [CUT.s2, W.y1926 + 0.1, W.sanFran, W.surgeon, W.ocker, CUT.s3],
      pos: [[16, 13, 22], [12, 9, 18], [8.5, 5.0, 13], [5.6, 2.4, 8.2], [4.2, 1.75, 6.1], [3.9, 1.7, 5.6]],
      look: [[8, 3, -40], [7, 2.2, -28], [5, 1.6, -10], [3.4, 1.25, -1.6], [2.3, 1.15, -0.2], [2.2, 1.15, 0]],
      fov: [40, 38, 36, 34, 33, 33], focus: [40, 30, 17, 10.3, 6.3, 5.8], K: [260, 220, 160, 110, 90, 90], band: 0.04 },
    { name: 'field: pilots laugh; he puts a needle and a light in a shoebox', from: CUT.s5, to: CUT.s6, in: 'whip', dir: -1, mood: SUN_B, shadow: 10,
      T: [CUT.s5, W.trust, W.ownBody + 0.2, W.way, W.put, W.turnNeedle + 0.5, W.light, CUT.s6],
      pos: [[HX + 1.25, 1.75, 4.7], [HX + 1.1, 1.7, 4.3], [HX + 0.7, 1.75, 3.9], [HX + 0.3, 1.85, 3.6], [HX + 0.6, 2.0, 2.6], [HX + 0.45, 2.05, 2.1], [HX + 0.38, 2.05, 1.95], [HX + 0.35, 2.05, 1.9]],
      look: [[HX + 1.5, 1.2, -0.3], [HX + 1.3, 1.2, -0.3], [HX + 0.9, 1.15, -0.4], [HX + 0.25, 1.15, -0.4], [HX + 0.05, 1.05, -0.15], [HX + 0.0, 1.02, -0.1], [HX + 0.0, 1.0, -0.1], [HX + 0.0, 1.0, -0.1]],
      fov: [38, 36, 36, 36, 34, 33, 33, 33], focus: [4.9, 4.4, 4.1, 3.9, 3.0, 2.5, 2.35, 2.3], K: [90, 90, 90, 80, 60, 50, 50, 50], band: 0.05 },
  ];
  const labels = [
    ['SAN FRANCISCO, 1926', { at: [7, 4.5, -30], from: W.y1926, to: W.surgeon - 0.2, size: 0.06 }],
    ['WILLIAM OCKER', { at: [SB[0] + 0.3, 2.25, SB[2]], from: W.ocker, to: CUT.s3 - 0.05, size: 0.05 }],
    ['TURN NEEDLE', { at: [HX - 0.45, 1.2, 0.3], from: W.turnNeedle, to: W.light - 0.3, size: 0.045 }],
    ['LIGHT', { at: [HX + 0.45, 1.12, 0.35], from: W.light, to: CUT.s6 - 0.05, size: 0.05, rim: '#f6c35a' }],
  ];

  Object.assign(self, {
    cast, shots, labels,
    update(t) {
      const b = t > (CUT.s3 + CUT.s5) / 2;
      const show = { ockA: !b, surA: !b, ockB: b, p1: b, p2: b };
      for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
      for (const f of timed) f(t);
      cast.update(t);
    },
    events: () => cast.events(),
  });
  return self;
}
