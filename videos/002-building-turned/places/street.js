// 002 place: the STREET. The Indiana Bell building on its lot in Indianapolis, autumn 1930, with the city round it.
// Five visits, one flight each (each join is a change of time):
//   s1  hook      0.00   low by the jacks and rollers, then up the front to the people working at the windows
//   s2  before    5.22   the building still on its foundation: the sign, the NEW HEADQUARTERS board, the stake line,
//                        the wrecking crane, the telephone wires that would go quiet
//   s5  the work  26.52  jacks lift it, it comes down on the rollers, the push jack starts it moving
//   s7  why       39.45  at the corner: a plumb bob over a measuring board, and a garden snail that overtakes it
//   s9  the door  47.90  the walkway swings with the door, people come and go; up high it turns 90 degrees in a
//                        time-lapse; down to the operators at the windows, still working
// The building turns about the centre of its footprint (psi). Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, canvasTex, ink, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, drum, crate, lampPole, poleLine, tree, pebbles, tufts, concreteTex, plankTex, signTex, scatter, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs, glint } from '@kit/toy/fx.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { makeBuilding, makeUnder, makeWalkway, makeHose, manhole, seatAt, onFace, B, RINGS } from '../building.js';
import { cityBlock, sedan, wreckingCrane, snail, sawhorse, hydrant, mailbox, stakeLine, billboard, monument } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const between = (t, a, b) => t >= a && t < b;

const SUN = { ...sunAt(MOOD.GOLDEN, 32, 30), exposure: 0.88 };
const SUN_HIGH = { ...sunAt(MOOD.GOLDEN, 28, 36), exposure: 0.84 };
const SUN_LOW = { ...sunAt(MOOD.GOLDEN, 50, 14), exposure: 1.08 }; // the corner shot: a low sun from behind the camera reaches under the edge
export const FINAL = -Math.PI / 2;

// the building's turn (psi, radians about +y; negative = clockwise from above) and its height on the jacks
export function psiAt(t) {
  if (t < CUT.s2) return -0.3 - 0.004 * t; // hook: the move is under way
  if (t < CUT.s5) return 0; // before
  if (t < CUT.s7) return t < W.began ? 0 : -0.006 * ease((t - W.began) / 0.6) * (t - W.began);
  if (t < CUT.s9) return -0.12 - 0.0045 * (t - CUT.s7);
  const creep = (x) => -0.2 - 0.004 * (x - CUT.s9);
  if (t < W.turned - 0.15) return creep(t);
  return lerp(creep(W.turned - 0.15), FINAL, ease((t - (W.turned - 0.15)) / 2.3));
}
const LIFT_UP = 1.55, LIFT_DOWN = 1.2, LIFT_V5 = 1.25;
function liftAt(t) {
  if (!between(t, CUT.s5, CUT.s7)) return B.LIFT;
  if (t < W.set + 0.05) return lerp(LIFT_V5, LIFT_UP, ease(seg(t, W.lifted - 0.05, W.lifted + 0.85)));
  return lerp(LIFT_UP, LIFT_DOWN, ease(seg(t, W.set + 0.1, W.onRollers)));
}
const visit = (t) => (t < CUT.s2 ? 'hook' : t < CUT.s5 ? 'before' : t < CUT.s7 ? 'work' : t < CUT.s9 ? 'why' : 'door');

// building space -> place space for a given turn and lift
const _o = new THREE.Object3D();
export function toPlace(p, psi, lift = B.LIFT, out = new THREE.Vector3()) {
  _o.position.set(0, lift, 0); _o.rotation.set(0, psi, 0); _o.updateMatrix();
  return out.set(p[0], p[1], p[2]).applyMatrix4(_o.matrix);
}

function dirtTex(seed = 6) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#7b6650'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = r(); c.fillStyle = `rgba(${90 + v * 70},${72 + v * 55},${52 + v * 40},${0.2 + r() * 0.3})`; c.beginPath(); c.ellipse(r() * w, r() * h, 1 + r() * 7, 1 + r() * 4, r() * 3, 0, TAU); c.fill(); }
    for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(50,38,30,0.18)'; c.beginPath(); c.ellipse(r() * w, r() * h, 20 + r() * 60, 6 + r() * 14, r() * 3, 0, TAU); c.fill(); } // tyre ruts
  }, { repeat: [10, 10] });
}
function tarTex(seed = 8) {
  const r = rng(seed);
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#3d3944'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const v = 50 + r() * 40; c.fillStyle = `rgba(${v},${v - 4},${v + 8},0.25)`; c.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 3); }
  }, { repeat: [40, 4] });
}
// a measuring board: cream plank with inch ticks every 1/12 of a foot and a red mark
function rulerTex() {
  return canvasTex(1024, 96, (c, w, h) => {
    c.fillStyle = '#efe2bd'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2430';
    for (let i = 0; i <= 48; i++) { const x = 8 + (i * (w - 16)) / 48; const L = i % 12 === 0 ? 0.7 : i % 6 === 0 ? 0.5 : 0.3; c.fillRect(x - 2, 0, 4, h * L); }
    c.font = '800 30px Poppins, "Arial Black", sans-serif'; c.textBaseline = 'bottom';
    for (let i = 0; i <= 4; i++) c.fillText(`${i * 12}"`, 14 + (i * (w - 16)) / 4, h - 4);
  });
}
// the operators' little switchboard on the desk: lamps and jacks, cords hanging in loops
function switchboardTex() {
  return canvasTex(256, 192, (c, w, h) => {
    c.fillStyle = '#3a2a22'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) {
      c.fillStyle = (x * 7 + y * 3) % 5 === 0 ? '#ffd36a' : '#1b1418';
      c.beginPath(); c.arc(18 + x * 27, 20 + y * 30, 6, 0, TAU); c.fill();
    }
    c.fillStyle = '#c89a3e'; c.fillRect(0, h - 26, w, 26);
  });
}

const CREW = { costume: { kind: 'overalls', denim: '#3f6fb0' }, hat: 'cap', hatOpt: { color: '#6a4a3a', band: '#3a2a22' }, hairColor: '#7a4a2a', scarf: '#c44140' };
const CREW2 = { costume: { kind: 'overalls', denim: '#5a6f8a', shirt: '#e9d9b8', kerchief: '#f0b53a' }, hat: 'cap', hairColor: '#2b2420' };
const FOREMAN = { costume: { kind: 'plain', color: '#c4703a', button: '#f4efe2' }, hat: 'fedora', hatOpt: { color: '#5a4a3c' }, moustache: true };
const CLERK = { costume: { kind: 'suit', jacket: '#4a5a7a', tie: '#c44140' }, hair: 'short', hairColor: '#3a2a20' };
const CLERK2 = { costume: { kind: 'suit', jacket: '#6a4a3a', tie: '#2e7d4f' }, hair: 'side', hairColor: '#7a4a2a', glasses: true };
const OPER = (c) => ({ costume: { kind: 'plain', color: c, button: '#fbf7ee' }, hair: 'bun', hairColor: ['#5a3a26', '#2b2420', '#a8703a'][c.length % 3] });
const PASSER = { costume: { kind: 'suit', jacket: '#3d4a66', tie: '#b5342c' }, hat: 'fedora', hatOpt: { color: '#3a3440' } };
const PASSER2 = { costume: { kind: 'plain', color: '#2e7d6f', button: '#f4efe2' }, hat: 'cap', hatOpt: { color: '#c44140' }, hair: 'bun', hairColor: '#5a3a26' };

export function buildStreet() {
  const g = new THREE.Group();
  const timed = [];
  const cast = makeCast(g);

  // ---- ground: the lot (packed dirt), sidewalks with curbs, the streets ----
  g.add(M(new THREE.PlaneGeometry(400, 400), mapped(tarTex(3), 0.82), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.02, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(34, 32.4), mapped(dirtTex(6), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.0, -0.2], cast: false }));
  const walk = (x0, x1, z0, z1) => {
    const t = concreteTex(5, 2).clone();
    t.repeat.set((x1 - x0) / 2, (z1 - z0) / 2); t.needsUpdate = true;
    g.add(M(new THREE.BoxGeometry(x1 - x0, 0.16, z1 - z0), mapped(t, 0.86), { at: [(x0 + x1) / 2, 0.08, (z0 + z1) / 2] }));
  };
  walk(-80, 80, 16.2, 19.6); walk(17, 20.4, -60, 16.2); walk(-80, 80, 31, 34.5); walk(30, 33.5, -60, 16.2); walk(-21, -17, -60, 16.2); walk(-80, 80, -21.5, -18);
  // painted centre lines
  for (let i = 0; i < 30; i++) g.add(M(new THREE.PlaneGeometry(2.4, 0.18), matte('#e9e4d8', 0.7), { rot: [-Math.PI / 2, 0, 0], at: [-70 + i * 5, 0.005, 25.3], cast: false }));
  // streetcar rails in the front street
  for (const z of [23.4, 24.8, 26.0, 27.4]) g.add(M(new THREE.BoxGeometry(200, 0.03, 0.08), steel(0.3), { at: [0, 0.012, z], cast: false }));
  // fallen leaves on the sidewalks and the lot, pebbles on the dirt
  const leaves = ['#d2873a', '#c0592e', '#e2b04a', '#a8502a', '#8a6a3a'];
  g.add(pebbles([-40, 16.3, 40, 19.5], 1600, 11, leaves), pebbles([-16, -15, 16, 15.8], 2600, 12), pebbles([-30, 31.1, 30, 34.4], 900, 13, leaves));
  g.children[g.children.length - 3].position.y = 0.16;
  g.children[g.children.length - 1].position.y = 0.16;
  g.add(tufts([-16.5, -16, 16.5, 16], 900, 4, (x, z) => Math.hypot(x, z) > 15.2 && !(x > 6 && z > 4), ['#8a8a4a', '#9a8a50', '#7a7a44']));

  // ---- the building, its undercarriage, its walkway, the curved plank walk ----
  const bld = makeBuilding({ detail: true });
  g.add(bld);
  const under = makeUnder();
  g.add(under.g);
  const ww = makeWalkway();
  bld.add(ww.g);
  const R_FOOT = Math.hypot(ww.foot[0], ww.foot[2]);
  const deckT = plankTex('#a8865a', 31, 6);
  const arcG = new THREE.Group();
  g.add(arcG);
  {
    const n = 150, a0 = 0.08, a1 = FINAL - 0.1;
    arcG.add(scatter(new THREE.BoxGeometry(1, 1, 1), mapped(deckT, 0.85), n, (i, d) => {
      const a = lerp(a0, a1, i / (n - 1));
      d.position.set(Math.sin(a) * R_FOOT, 0.06, Math.cos(a) * R_FOOT);
      d.rotation.y = a;
      d.scale.set(0.2, 0.08, 2.4);
    }, { cast: true }));
    for (const dr of [-1.22, 1.22]) {
      const pts = [];
      for (let i = 0; i <= 40; i++) { const a = lerp(a0, a1, i / 40); pts.push([Math.sin(a) * (R_FOOT + dr), 0.05, Math.cos(a) * (R_FOOT + dr)]); }
      arcG.add(M(pipe(pts, 0.05, 6, 120), matte('#6a5038', 0.85)));
    }
    // the straight path from the sidewalk to the arc
    arcG.add(M(rbox(2.2, 0.1, 3.4, 0.02), mapped(plankTex('#a8865a', 32, 8, [1, 2]), 0.85), { at: [0.2, 0.06, R_FOOT + 1.9] }));
  }
  // the plinth and front steps the building stood on before the move (s2 only)
  const plinth = new THREE.Group();
  g.add(plinth);
  {
    const st = new THREE.MeshPhysicalMaterial({ map: canvasTex(512, 128, (c, w, h) => {
      c.fillStyle = '#cdbf9f'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#3b4458'; for (let i = 0; i < 4; i++) c.fillRect(30 + i * 128, 40, 70, 50);
      c.strokeStyle = 'rgba(110,90,60,0.5)'; c.lineWidth = 4; c.strokeRect(0, 0, w, h);
    }, { repeat: [6, 1] }), roughness: 0.6 });
    plinth.add(M(new THREE.BoxGeometry(B.W + 0.3, B.LIFT, B.D + 0.3), st, { at: [0, B.LIFT / 2, 0] }));
    for (let i = 0; i < 5; i++) plinth.add(M(rbox(3.6 - i * 0.1, 0.28, 2.2 - i * 0.42, 0.02), matte('#d9cdb0', 0.7), { at: [0, 0.14 + i * 0.28, B.D / 2 + 0.15 + (2.2 - i * 0.42) / 2] }));
  }

  // ---- the push jack at the front (s5), a timber thrust block and a lug hanging off the grillage ----
  const LUG = [4.6, -0.6, B.D / 2 - 0.05];
  const lug = M(rbox(0.36, 0.6, 0.3, 0.03), paint('#7c3a2b', { roughness: 0.55 }), { at: LUG });
  bld.add(lug);
  const PJ = { x: 6.6, y: 0.62, z: B.D / 2 - 0.05 };
  const pushJ = new THREE.Group();
  g.add(pushJ);
  const jackBlue = paint('#2f6fa8', { roughness: 0.32 });
  pushJ.add(M(rbox(0.8, 0.5, 1.0, 0.03), mapped(plankTex('#9a7a52', 33, 4), 0.85), { at: [PJ.x + 0.55, 0.25, PJ.z] }), M(rbox(0.5, 0.4, 0.9, 0.03), mapped(plankTex('#8a6a46', 34, 4), 0.85), { at: [PJ.x + 0.55, 0.7, PJ.z] }));
  pushJ.add(M(cyl(0.19, 0.75, 20), jackBlue, { at: [PJ.x - 0.1, PJ.y, PJ.z], rot: [0, 0, Math.PI / 2] }), M(new THREE.TorusGeometry(0.19, 0.025, 6, 20), brass(0.25), { at: [PJ.x - 0.42, PJ.y, PJ.z], rot: [0, Math.PI / 2, 0] }));
  const pram = M(cyl(0.1, 1, 14), steel(0.18), { rot: [0, 0, Math.PI / 2] });
  pushJ.add(pram);
  const plever = new THREE.Group();
  plever.position.set(PJ.x - 0.1, PJ.y + 0.2, PJ.z);
  plever.rotation.order = 'YXZ';
  plever.rotation.y = Math.PI / 2;
  plever.add(M(cyl(0.022, 0.95, 8), steel(0.25), { at: [0, 0, 0.47], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.035, 0.18, 8), matte('#2a2026', 0.6), { at: [0, 0, 0.9], rot: [Math.PI / 2, 0, 0] }));
  pushJ.add(plever);

  // ---- the flexible lines: a water hose and a lead phone cable from the street mains to the basement ----
  const hoses = [
    makeHose({ from: [0, 0, 0], attach: [-5.2, -0.25, B.D / 2 - 0.1], color: '#2a2d36', r: 0.09, seed: 1 }),
    makeHose({ from: [0, 0, 0], attach: [-6.0, -0.2, B.D / 2 - 0.1], color: '#7a7f88', r: 0.075, seed: 2, metalic: true }),
    makeHose({ from: [0, 0, 0], attach: [-6.7, -0.3, B.D / 2 - 0.1], color: '#a8302c', r: 0.06, seed: 3 }),
  ];
  const holes = [manhole(), manhole(0.4)];
  hoses.forEach((h) => g.add(h.mesh));
  holes.forEach((h) => g.add(h));
  // the mains are where the street lines come up: a little in front of the face, wherever the face is on that visit
  const MAIN = { hook: [[-6.4, 0.06, 13.3], [-7.0, 0.06, 13.6]], work: [[-5.2, 0.06, 12.6], [-6.6, 0.06, 12.9]], why: [[-4.2, 0.06, 12.9], [-5.5, 0.06, 13.2]], door: [[-6.4, 0.06, 13.0], [-7.6, 0.06, 13.0]] };
  const visitStart = { hook: CUT.s1, work: CUT.s5, why: CUT.s7, door: CUT.s9 };

  // ---- dressing round the lot ----
  const stuff = new THREE.Group();
  g.add(stuff);
  // telephone poles along the front sidewalk, lamp posts, trees in autumn colour
  stuff.add(poleLine([-42, 0, 18.9], [54, 0, 18.9], 7, 8.2));
  for (const x of [-26, -13, 13, 26]) stuff.add(at(lampPole(4.8, false), x, 0.16, 17.0, Math.PI / 2));
  const autumn = ['#d2873a', '#c0592e', '#e2b04a', '#b8662e'];
  for (const [x, z, s] of [[-22, 17.6, 7], [-12, 17.8, 8], [30, 17.6, 9], [18.6, 4, 10], [18.6, -9, 11], [-19, -6, 12], [-19, 8, 13]]) stuff.add(at(tree(6.5, s, autumn), x, 0.16, z));
  stuff.add(at(hydrant(), 15.6, 0.16, 17.2), at(mailbox(), -15.5, 0.16, 17.4, 0.2));
  // parked sedans and one on the side street
  stuff.add(at(sedan({ color: '#2f5d8c' }), -18, 0, 21.2, 0), at(sedan({ color: '#7a2f2b' }), -6, 0, 21.2, Math.PI), at(sedan({ color: '#2e5d3e' }), 23.8, 0, -14, Math.PI / 2));
  // the move's own clutter: timber, drums, a tool chest, a rope barrier on sawhorses
  const crib = (x, z, n, s, ry = 0) => { const c = G(); for (let i = 0; i < n; i++) c.add(M(rbox(2.6, 0.18, 0.2, 0.02), mapped(plankTex('#9a7a52', s + i, 4), 0.85), { at: [0, 0.09 + Math.floor(i / 4) * 0.18, -0.36 + (i % 4) * 0.24] })); return at(c, x, 0, z, ry); };
  stuff.add(crib(-10.5, 13.6, 12, 40, 0.3), crib(13.8, 11.0, 8, 52, -0.6), crib(-14, -2, 12, 60, 1.4));
  for (const [c, x, z] of [['#c44140', 14.6, 13.4], ['#1981a0', 15.3, 13.9], ['#f0b83a', 14.9, 14.5]]) stuff.add(at(drum(c), x, 0, z, x));
  stuff.add(at(crate(0.7, 21), -12.4, 0, 14.6, 0.3), at(crate(0.5, 22), -12.3, 0.7, 14.6, -0.2));
  const chest = G(M(rbox(1.0, 0.5, 0.5, 0.04), paint('#c44140'), { at: [0, 0.25, 0] }), M(rbox(1.04, 0.06, 0.54, 0.02), steel(0.3), { at: [0, 0.5, 0] }), M(cyl(0.02, 0.4, 6), brass(0.2), { at: [0, 0.56, 0], rot: [0, 0, Math.PI / 2] }));
  stuff.add(at(chest, 12.6, 0, 13.6, -0.4));
  for (const x of [3.6, 6.8, 10.0]) stuff.add(at(sawhorse(), x, 0.16, 16.0, 0));
  stuff.add(M(pipe([[2.6, 1.05, 16.0], [5.2, 0.95, 16.0], [8.4, 0.95, 16.0], [11.0, 1.05, 16.0]], 0.015, 5, 40), matte('#c9b48e', 0.8)));
  // background city: three depth layers of blocks, chimneys smoking, the monument a few blocks away
  const blocks = new THREE.Group();
  g.add(blocks);
  const r = rng(77);
  const walls = ['#b9a58a', '#9e5a44', '#c9bca0', '#8a7a6a', '#a8846a', '#7f8a8e', '#c4a27a'];
  let x = -70;
  while (x < 70) { const w = 12 + r() * 10, h = 12 + r() * 22; blocks.add(at(cityBlock({ w, d: 12, h, wall: walls[Math.floor(r() * walls.length)], seed: Math.floor(r() * 99), tank: r() < 0.4, lit: 0.3 }), x + w / 2, 0, -30)); x += w + 1.5; }
  for (let z = -12; z < 16; ) { const w = 10 + r() * 8, h = 12 + r() * 16; blocks.add(at(cityBlock({ w, d: 12, h, wall: walls[Math.floor(r() * walls.length)], seed: Math.floor(r() * 99), tank: r() < 0.5 }), 41, 0, z + w / 2, -Math.PI / 2)); z += w + 1; }
  for (let z = -14; z < 16; ) { const w = 10 + r() * 8, h = 14 + r() * 14; blocks.add(at(cityBlock({ w, d: 12, h, wall: walls[Math.floor(r() * walls.length)], seed: Math.floor(r() * 99), tank: r() < 0.5 }), -30, 0, z + w / 2, Math.PI / 2)); z += w + 1; }
  x = -70;
  while (x < 70) { const w = 12 + r() * 10, h = 10 + r() * 16; blocks.add(at(cityBlock({ w, d: 12, h, wall: walls[Math.floor(r() * walls.length)], seed: Math.floor(r() * 99), tank: r() < 0.3, sign: r() < 0.25 ? ['HOTEL', 'DRUGS', 'BANK', 'CAFE'][Math.floor(r() * 4)] : null }), x + w / 2, 0, 42, Math.PI)); x += w + 1.5; }
  for (let i = 0; i < 16; i++) blocks.add(at(cityBlock({ w: 14 + r() * 12, d: 14, h: 26 + r() * 34, wall: '#a49a9c', seed: 200 + i, lit: 0.1 }), -110 + i * 15 + r() * 4, 0, -80 - r() * 20));
  blocks.add(at(monument(), -62, 0, -66));
  const chim = [smoke({ at: [-22, 31, -30], rate: 4, life: 5, rise: 1.2, drift: [0.7, 0.2], size: [0.8, 4], color: ['#d8d2d6', '#b9b3bf'], opacity: 0.32, seed: 4 }), smoke({ at: [26, 28, -30], rate: 4, life: 5, rise: 1.2, drift: [0.7, 0.2], size: [0.8, 4], color: ['#d8d2d6', '#b9b3bf'], opacity: 0.3, seed: 5 })];
  chim.forEach((s) => g.add(s.g));

  // ---- s2 only: the board, the stake line, the crane, the overhead cables ----
  const before = new THREE.Group();
  g.add(before);
  before.add(at(billboard(), 11.0, 0, 17.4, 0.12));
  before.add(stakeLine([-14.5, 0, 12.6], [15, 0, 12.6], 12), stakeLine([-14.5, 0, 12.6], [-14.5, 0, -13], 10), stakeLine([3.5, 0, 12.6], [3.5, 0, 8.6], 3));
  const crane = wreckingCrane({ boom: 15, angle: 0.95 });
  at(crane, 22.2, 0, 3.2, Math.PI);
  before.add(crane);
  const poleTop = [[16.0, 7.75, 18.9], [16.0, 7.6, 18.9]];
  const bracket = [12.25, 9.4, 6.4];
  before.add(M(rbox(0.3, 0.9, 0.9, 0.03), iron(), { at: bracket }));
  for (let i = 0; i < 4; i++) {
    const a = [bracket[0] + 0.1, bracket[1] - 0.3 + i * 0.18, bracket[2] - 0.3 + i * 0.2], b = [16.0 - 0.4 + i * 0.25, 7.65, 18.9];
    before.add(M(pipe([a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 0.9, (a[2] + b[2]) / 2], b], 0.035, 6, 30), matte('#1f1c24', 0.6), { cast: false }));
  }
  void poleTop;

  // ---- people ----
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const inB = (name, look, o) => { const a = makeStickman(look); bld.add(a.g); return cast.add(name, a, o); };
  const hookPsi = psiAt(0.5);
  // inside: clerks at the front windows, operators on the side that ends up facing the street
  const S = { w1: seatAt('front', 4, 1), w2: seatAt('front', 5, 1), w3: seatAt('front', 4, 2), w4: seatAt('front', 2, 1), o1: seatAt('right', 0, 1), o2: seatAt('right', 1, 1), o3: seatAt('right', 2, 1), o4: seatAt('right', 1, 2) };
  const inside = [];
  const sitAt = (name, look, s, face = 'calm') => { const r2 = inB(name, look, { at: s.pos, yaw: s.yaw, face }); r2.at(-5).sit({ seat: 0.52, lean: 0.12 }); inside.push(r2); return r2; };
  const w1 = sitAt('w1', CLERK, S.w1), w2 = sitAt('w2', CLERK2, S.w2), w3 = sitAt('w3', { ...CLERK, costume: { kind: 'suit', jacket: '#5a4a3c', tie: '#f0b83a' }, hairColor: '#2b2420' }, S.w3), w4 = sitAt('w4', { ...CLERK2, glasses: false, hair: 'short' }, S.w4);
  w1.at(-5).write(S.w1.desk, { dur: 80 });
  w3.at(-5).write(S.w3.desk, { dur: 80 });
  w4.at(-5).write(S.w4.desk, { dur: 80 });
  // the clerk on the telephone: receiver at his ear (the hand at the side of his head), talking
  const ear = (s) => [s.pos[0] + 0.26, s.pos[1] + 1.28, s.pos[2] + 0.1];
  w2.at(-5).reach(ear(S.w2), { hand: 'L' }).lookAt([S.w2.window[0], S.w2.window[1] - 0.3, S.w2.window[2] + 3]);
  for (const t0 of [0, 6, 12, 50.05, 56.08]) w2.at(t0 + 0.3).says(2.2).after(3).nod(2);
  for (const n of ['o1', 'o2', 'o3', 'o4']) S[n].pos[1] += 0.15; // seated higher so the sill clears their mouths
  const ops = ['o1', 'o2', 'o3', 'o4'].map((n, i) => sitAt(n, OPER(['#2e7d6f', '#c4703a', '#7a5aa8', '#3f6fb0'][i]), S[n], 'calm'));
  // the switchboard on each operator's desk; she plugs a cord in every couple of seconds
  const sbM = new THREE.MeshStandardMaterial({ map: switchboardTex(), roughness: 0.5, emissive: '#ffffff', emissiveMap: switchboardTex(), emissiveIntensity: 0.25 });
  ops.forEach((o, i) => {
    const s = S[o.name];
    const fy = s.pos[1];
    const p = onFace('right', 0, 0, 0); void p;
    const sb = G(M(rbox(0.7, 0.42, 0.18, 0.02), paint('#5a3a26', { roughness: 0.4 }), { at: [0, 0.21, 0] }), M(new THREE.PlaneGeometry(0.62, 0.32), sbM, { at: [0, 0.23, -0.095], rot: [0, Math.PI, 0], cast: false }), M(rbox(0.74, 0.05, 0.24, 0.01), brass(0.25), { at: [0, 0.44, 0] }));
    // put it on the desk, facing her (her +z is toward the window)
    const deskP = new THREE.Vector3(...s.desk);
    sb.position.set(deskP.x, fy + 0.85, deskP.z);
    sb.rotation.y = s.yaw;
    sb.scale.set(0.8, 0.55, 1);
    const fwd = new THREE.Vector3(Math.sin(s.yaw), 0, Math.cos(s.yaw));
    sb.position.addScaledVector(fwd, 0.1).add(new THREE.Vector3(-Math.cos(s.yaw) * 0.36, 0, Math.sin(s.yaw) * 0.36));
    bld.add(sb);
    const jack = (k) => sb.position.clone().addScaledVector(fwd, -0.1).add(new THREE.Vector3(Math.cos(s.yaw) * (k - 0.5) * 0.3, 0.13 + 0.03 * Math.sin(k * 7), -Math.sin(s.yaw) * (k - 0.5) * 0.3)).toArray();
    const times = [];
    for (let t0 = -2 + i * 0.55; t0 < 62; t0 += 1.9 + (i % 2) * 0.4) times.push(t0);
    times.forEach((tt, k) => o.at(tt - 0.3).tap(jack((k * 0.37 + i * 0.2) % 1), [tt], { hand: k % 2 ? 'L' : 'R', after: 0.25 }));
    for (let t0 = i * 1.3; t0 < 62; t0 += 4.2) o.at(t0).says(1.4);
  });
  // the crew: two on the lift jacks, one on the push jack, the foreman; a man kneels by the snail
  const J = (face, idx) => bld.userData.jacks.filter((j) => j.face === face)[idx];
  const jA = J('front', 2), jC = J('front', 1); // front jacks at x = 3 and x = -3
  const crewA = add('crewA', CREW, { at: [0, 0, 0], face: 'stern' });
  const crewB = add('crewB', CREW2, { at: [0, 0, 0], face: 'stern' });
  const crewC = add('crewC', { ...CREW, costume: { kind: 'overalls', denim: '#7a5a3a' }, scarf: '#f0b53a', hatOpt: { color: '#3f6fb0' } }, { at: [0, 0, 0], face: 'calm' });
  const foreman = add('foreman', FOREMAN, { at: [0, 0, 0], face: 'stern' });
  const gripW = (j) => (t) => { const p = j.grip(); return p.applyMatrix4(bld.matrix).toArray(); };
  const outFront = (p, psi, d) => { const n = [Math.sin(psi), Math.cos(psi)]; return [p[0] + n[0] * d, 0, p[2] + n[1] * d]; };
  // hook: crewA works the jack at x = 3 slowly
  {
    const gp = toPlace([jA.at[0], 0.77 - B.LIFT, B.D / 2 - 0.55 + 0.3 + 0.9], hookPsi).toArray();
    const tg = [Math.cos(hookPsi), -Math.sin(hookPsi)];
    const o = outFront(gp, hookPsi, 0.25);
    crewA.at(-5).stand({ at: [o[0] - tg[0] * 0.62, 0, o[2] - tg[1] * 0.62], yaw: hookPsi + Math.PI / 2 + 0.35 });
    crewA.at(-5).reach(gripW(jA), { hand: 'R' }).lookAt(() => gripW(jA)(0));
  }
  // the work: A and C pump the lift jacks; B the push jack; the foreman calls it
  {
    const gA = toPlace([jA.at[0], 0.77 - LIFT_V5, B.D / 2 - 0.55 + 1.2], 0, LIFT_V5).toArray();
    const gC = toPlace([jC.at[0], 0.77 - LIFT_V5, B.D / 2 - 0.55 + 1.2], 0, LIFT_V5).toArray();
    crewA.at(CUT.s5).stand({ at: [gA[0] + 0.62, 0, gA[2] + 0.3], yaw: 0.5 });
    crewA.at(CUT.s5).reach(gripW(jA), { hand: 'R', in: 0.01 });
    crewA.at(CUT.s5 + 0.01).lookAt([1.2, 1.4, 12.6], { dur: W.lifted - CUT.s5 - 0.2 }).after(W.lifted - CUT.s5 - 0.2).lookAt(gripW(jA), { dur: 1.0 });
    crewA.at(W.set + 0.3).lookAt([1.6, 1.2, 12.0], { dur: 1.6 }).face('happy');
    crewC.at(CUT.s5).stand({ at: [gC[0] - 0.6, 0, gC[2] + 0.32], yaw: -0.5 });
    crewC.at(CUT.s5).reach(gripW(jC), { hand: 'L', in: 0.01 });
    crewC.at(W.onRollers + 0.2).face('happy');
    crewB.at(CUT.s5).stand({ at: [PJ.x + 1.45, 0, PJ.z + 0.35], yaw: 0.4 });
    crewB.at(CUT.s5).handsOnHips().lookAt([3, 1.0, 8.3]);
    crewB.at(W.began - 0.45).reach(() => plever.localToWorld(new THREE.Vector3(0, 0, 0.9)).sub(g.position).toArray(), { hand: 'R', in: 0.3 }).lookAt(() => [PJ.x - 0.9, 0.62, PJ.z], { dur: 3 });
    crewB.at(W.began - 0.35).reach(() => plever.localToWorld(new THREE.Vector3(0, 0, 0.78)).sub(g.position).toArray(), { hand: 'L', in: 0.3 });
    foreman.at(CUT.s5).stand({ at: [-0.6, 0, 9.5], yaw: 0.45 });
    foreman.at(CUT.s5).lookAt([3, 0.8, 8.6]);
    foreman.at(W.crew - 0.15).point([3, 0.9, 8.6], { hand: 'L', hold: 1.0 }).says(0.9);
    foreman.at(W.began - 0.2).wave({ hand: 'L', dur: 1.2, high: 0.8 }).face('smug');
  }
  // why: crewC kneels by the measuring board at the corner, and watches the snail
  const cornerAt = (t) => toPlace([B.W / 2, -0.35, B.D / 2], psiAt(t)).toArray();
  const c0 = cornerAt(CUT.s7), c1 = cornerAt(CUT.s8);
  const dirB = new THREE.Vector3(c1[0] - c0[0], 0, c1[2] - c0[2]).normalize(); // the corner's way of travel
  const nrmB = new THREE.Vector3(dirB.z, 0, -dirB.x); // a right angle to it
  if (nrmB.dot(new THREE.Vector3(c0[0], 0, c0[2])) < 0) nrmB.multiplyScalar(-1); // pointing away from the building
  const BOARD0 = new THREE.Vector3(c0[0], 0.02, c0[2]).addScaledVector(dirB, -0.6).addScaledVector(nrmB, 0.05);
  const BOARD_L = 2.4;
  const board = G(M(rbox(BOARD_L, 0.04, 0.2, 0.01), mapped(rulerTex(), 0.6), { at: [BOARD_L / 2, 0.02, 0] }));
  board.position.copy(BOARD0);
  board.rotation.y = Math.atan2(-dirB.z, dirB.x);
  { // the ruler's text reads from its +z side; if that is the building side, turn the picture round
    const lz = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), board.rotation.y);
    if (lz.dot(nrmB) < 0) { const m = board.children[0].material.map; m.wrapS = m.wrapT = THREE.RepeatWrapping; m.repeat.set(-1, -1); m.needsUpdate = true; }
  }
  g.add(board);
  const bobLine = M(cyl(0.006, 1, 4), matte('#f2ece0', 0.6), { cast: false });
  const bob = G(M(new THREE.ConeGeometry(0.05, 0.12, 12), brass(0.15), { rot: [Math.PI, 0, 0] }));
  g.add(bobLine, bob);
  const SN = snail();
  g.add(SN);
  const snailPos = (t) => { const c = cornerAt(t); const k = -0.42 + 0.105 * (t - CUT.s7); return new THREE.Vector3(c[0], 0.02, c[2]).addScaledVector(dirB, k).addScaledVector(nrmB, 0.32); };
  const slime = M(new THREE.PlaneGeometry(1, 0.05), new THREE.MeshPhysicalMaterial({ color: '#c9c4cc', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.55 }), { rot: [-Math.PI / 2, 0, 0], cast: false });
  g.add(slime);
  const kneelAt = new THREE.Vector3(c0[0], 0, c0[2]).addScaledVector(dirB, 1.5).addScaledVector(nrmB, 1.55);
  crewC.at(CUT.s7).stand({ at: kneelAt.toArray(), yaw: Math.atan2(nrmB.x * 0.8 - dirB.x, nrmB.z * 0.8 - dirB.z) });
  crewC.at(CUT.s7).kneel();
  crewC.at(CUT.s7).lookAt(() => bob.position.toArray(), { dur: 3.4 }).face('think');
  crewC.at(W.snail - 0.6).lookAt(() => SN.position.toArray()).face('wide');
  crewC.at(W.faster - 0.1).laugh(1.0);
  // the door: people come and go over the walkway; onlookers on the sidewalk
  const P1 = add('p1', PASSER, { at: [0, 0, 0], face: 'calm' });
  const P3 = inB('p3', PASSER2, { at: [0, -B.LIFT, 0], face: 'happy' });
  const P2 = add('p2', { ...CLERK, hat: 'fedora', hatOpt: { color: '#5a4a3c' } }, { at: [0, 0, 0], face: 'calm' });
  {
    const foot = ww.foot, top = ww.top;
    const arcPt = (dth, dr = 0) => { const R = R_FOOT + dr; return [Math.sin(dth) * R, -B.LIFT, Math.cos(dth) * R]; };
    // P1 and P2 come out and live on the street, so the turn leaves them be; P3 goes in and rides on the building
    const p1a = toPlace(ww.along(0.4), psiAt(48.08)).toArray(), p1f = toPlace(foot, psiAt(49.37)).toArray(); p1f[1] = 0.10;
    P1.at(CUT.s9 - 1).stand({ at: p1a, yaw: psiAt(48.08) });
    P1.at(CUT.s9 + 0.05).walkTo(p1f, { speed: 1.5 }).then.walkTo([p1f[0] - 2.2, 0.10, p1f[2] - 0.2], { speed: 1.4 }).then.walkTo([p1f[0] - 5.5, 0.10, p1f[2] - 1.6], { speed: 1.4 });
    P1.at(CUT.s9 + 0.3).lookAt([3, 1.6, 19], { dur: 1.5 }).face('happy');
    P3.at(CUT.s9 - 1).stand({ at: arcPt(-0.42, 0.25), yaw: Math.PI / 2 + 0.3 });
    P3.at(W.people - 1.0).walkTo(foot, { speed: 1.4 }).then.walkTo(top, { speed: 1.5 }).then.walkTo([-0.4, 0.1, B.D / 2 - 1.4], { speed: 1.4 }).then.walkTo([-2.6, 0.1, B.D / 2 - 2.2], { speed: 1.4 });
    P3.at(W.people).lookAt(P1, { dur: 1.0 });
    const pTop = toPlace(top, psiAt(48.28)).toArray(), pFoot = toPlace(foot, psiAt(51.06)).toArray(); pFoot[1] = 0.10;
    P2.at(CUT.s9 - 1).stand({ at: [pTop[0], pTop[1], pTop[2]], yaw: psiAt(48.08) });
    P2.at(48.33).walkTo(pFoot, { speed: 1.5 }).then.walkTo([0.0, 0.10, R_FOOT + 1.0], { speed: 1.4 }).then.walkTo([0.4, 0.16, R_FOOT + 5.5], { speed: 1.4 });
    P2.at(W.door).lookAt([4, 1.6, 20], { dur: 1.2 });
    P2.at(W.came).wave({ hand: 'R', dur: 1.0 });
  }
  const on1 = add('on1', PASSER, { at: [5.2, 0.16, 17.0], yaw: Math.PI - 0.15, face: 'wide' });
  const on2 = add('on2', PASSER2, { at: [8.4, 0.16, 17.2], yaw: Math.PI + 0.25, face: 'happy' });
  const on3 = add('on3', { costume: { kind: 'plain', color: '#e9c44a' }, hat: 'cap', hairColor: '#7a4a2a' }, { at: [6.8, 0.16, 17.6], yaw: Math.PI, face: 'calm' });
  on1.at(-5).lookAt([0, 6, 6]); on2.at(-5).lookAt([0, 4, 6]); on3.at(-5).lookAt([2, 2, 8]);
  on1.at(1.2).point([2, 6, 8], { hand: 'R', hold: 1.8 }).says(1.4);
  on2.at(52.7).lookAt([0, 9, 0], { dur: 2.6 }).after(0.2).gasp(1.0);
  on3.at(53.1).cheer(1.6);
  on1.at(52.5).lookAt([0, 10, 0], { dur: 3 });

  // ---- effects ----
  const DUST = '#b9ae9e';
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step' && e.who !== 'p3') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.22, color: DUST, life: 0.5, spread: 0.2, opacity: 0.28, seed: Math.round(e.t * 100) });
  // the building settles onto the rollers: dust along the near edge
  for (let i = 0; i < 6; i++) dust.burst(W.onRollers - 0.02 + i * 0.02, [-3 + i * 1.4, 0.8, B.D / 2 - 0.2], { count: 5, size: 0.5, color: DUST, life: 1.1, spread: 0.6, opacity: 0.4, seed: 30 + i });
  const stars = glint([
    { at: () => toPlace([1.2, 3.25, B.D / 2 + 0.05], psiAt(1)).toArray(), size: 0.8, t0: 3.3 },
    { at: () => toPlace([0, B.H + 7.3, B.D / 2 - 1.2], 0).toArray(), size: 1.4, t0: 6.95 },
    { at: () => toPlace([-1.75, 2.75, B.D / 2 + 0.42], psiAt(49.07)).toArray(), size: 0.7, t0: 49.27 },
  ]);
  g.add(stars.g);

  // ---- cameras ----
  // hook: points in place space, worked out from the building's turn at that moment
  const hp = (p, t) => toPlace(p, psiAt(t)).toArray();
  const fr = (u, y, z, t) => hp(onFace('front', u, y, z).toArray(), t);
  const shots = [
    // ONE push toward the clerk on the telephone: far and low at the rollers, then in and up the facade to the window
    { name: 'street: on rollers, with six hundred inside', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 16,
      T: [CUT.s1, W.rollers, W.n600, W.working, CUT.s2],
      pos: [fr(6.3, 1.0, 14.0, 0), fr(6.4, 1.5, 12.0, 1.9), fr(6.5, 2.4, 9.5, 2.8), fr(6.6, 4.9, 6.4, 4.1), fr(6.65, 5.7, 5.0, 5.2)],
      look: [fr(6.2, 2.4, -1.0, 0), fr(6.2, 1.8, -1.0, 1.9), fr(6.4, 3.4, -1.0, 2.8), fr(6.8, 5.1, -1.4, 4.1), fr(6.85, 5.0, -1.4, 5.2)],
      fov: [58, 56, 48, 34, 30], focus: [14.0, 12.0, 10.0, 6.4, 5.5], K: [60, 60, 70, 70, 70], pace: 'push', band: 0.04 },
    // ONE push down the right-hand side of the street, staged in depth along the lens: the corner of the building and its sign
    // far off, the new-headquarters board, the stake line, the crane's ball, then the telephone wires overhead
    { name: 'street: 1930, the old one stood in the way', from: CUT.s2, to: CUT.s3, in: 'cut', mood: SUN, shadow: 34, hazeD: 0.0065,
      T: [CUT.s2, W.y1930, W.indianapolis + 0.3, W.hq, W.inTheWay, W.knock, W.phones, CUT.s3],
      pos: [[14.2, 7.4, 36], [14.2, 7.4, 34], [14.2, 7.2, 31], [13.2, 4.8, 29.5], [14.2, 4.3, 22.5], [14.2, 4.5, 19.5], [14.2, 5.0, 17.5], [14.2, 5.1, 17.0]],
      look: [[11.5, 8, 4], [11.5, 8, 4], [11.4, 4.6, 8], [11.0, 3.9, 17.4], [12.6, 3.4, 12.6], [13.2, 6.4, 3.2], [13.6, 7.8, 11.0], [13.4, 7.9, 10.5]],
      fov: [44, 42, 40, 56, 42, 36, 34, 33], focus: [33, 30, 27, 12.5, 10.0, 16.0, 6.0, 5.5], K: [50, 50, 50, 70, 60, 50, 80, 80], pace: 'push', band: 0.03 },
    // ONE push: the lift jack and the building rising on it, then along the rollers to the push jack on "began"
    { name: 'street: jacks lift it, set it on rollers, the push jack starts it', from: CUT.s5, to: CUT.s6, in: 'whip', dir: 1, mood: SUN, shadow: 14,
      T: [CUT.s5, W.lifted, W.set, W.onRollers, W.began, W.push, CUT.s6],
      pos: [[4.54, 3.04, 16.2], [4.42, 2.92, 15.6], [5.04, 2.64, 15.2], [6.58, 2.38, 14.6], [8.2, 2.2, 14.0], [8.42, 2.02, 13.5], [8.4, 2.0, 13.4]],
      look: [[3.1, 1.6, 9.0], [3.1, 1.6, 9.0], [3.8, 1.4, 9.0], [5.4, 1.2, 8.7], [7.1, 1.1, 8.5], [7.4, 1.0, 8.4], [7.4, 1.0, 8.4]],
      fov: [46, 44, 42, 42, 42, 42, 42], focus: [7.48, 6.86, 6.44, 6.13, 5.72, 5.3, 5.2], K: 70, pace: 'push', band: 0.04 },
    { name: 'street: fifteen inches an hour, and a snail', from: CUT.s7, to: CUT.s8, in: 'cut', mood: SUN_LOW, shadow: 10,
      T: [CUT.s7, W.n15, W.snail, CUT.s8],
      pos: [bv(BOARD0, dirB, nrmB, 0.2, 2.0, 4.6), bv(BOARD0, dirB, nrmB, 0.5, 1.2, 3.0), bv(BOARD0, dirB, nrmB, 0.75, 0.62, 1.75), bv(BOARD0, dirB, nrmB, 0.8, 0.55, 1.55)],
      look: [bv(BOARD0, dirB, nrmB, 1.1, 0.8, 0.2), bv(BOARD0, dirB, nrmB, 1.0, 0.45, 0.2), bv(BOARD0, dirB, nrmB, 0.85, 0.15, 0.25), bv(BOARD0, dirB, nrmB, 0.85, 0.15, 0.25)],
      fov: [38, 34, 30, 30], focus: [4.8, 2.9, 1.6, 1.4], K: [70, 90, 110, 110], band: 0.05 },
    // ONE flight: the walkway and the door on the ground, the camera backs off and rises (the turn, seen from above), then
    // comes in to the operators' windows, which face the street once the building has turned
    { name: 'street: the walkway, the turn, the operators', from: CUT.s9, to: CUT.end, in: 'cut', mood: SUN_HIGH, shadow: 16,
      T: [CUT.s9, W.door, W.people, 51.4, W.n90, W.about, W.phonesNever, W.n600b, CUT.end],
      pos: [fr(2.09, 0.67, 9.8, 48.0), fr(1.6, 0.9, 8.4, 49.9), fr(1.25, 1.05, 7.4, 50.5), [3.5, 5, 17], [4, 10, 25], [-1.5, 11, 26], [-3.1, 9.0, 24], [-3.1, 8.2, 18.5], [-3.1, 8.0, 18.0]],
      look: [fr(-0.5, 0.3, 2.4, 48.0), fr(-0.5, 0.3, 2.4, 49.9), fr(-0.5, 0.3, 2.4, 50.5), [-0.3, 3, 3], [0, 7, 2], [-1.5, 7, 8], [-3.1, 6.35, 12], [-3.1, 6.35, 12], [-3.1, 6.35, 12]],
      fov: [40, 38, 36, 44, 40, 38, 34, 34, 34], focus: [8, 7, 6, 14, 28, 22, 14, 10.5, 10], K: 60, pace: 'push', band: 0.04 },
  ];

  const labels = [
    ['11,000 TONS', { at: () => fr(4.6, 0.9, 1.6, 0.8), from: W.n11000, to: CUT.s2 - 0.05, size: 0.06, icon: 'tri' }],
    ['600 INSIDE', { at: () => fr(5.2, 6.9, 0.4, 3.0), from: W.n600, to: CUT.s2 - 0.05, size: 0.055 }],
    ['1930', { at: [10.5, 19, 9.0], from: W.y1930, to: W.hq - 0.3, size: 0.07 }],
    ['PHONES GO QUIET', { at: [13.2, 9.6, 10.0], from: W.phones, to: CUT.s3 - 0.05, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['15 INCHES AN HOUR', { at: bv(BOARD0, dirB, nrmB, 1.0, 0.22, 0.1), from: W.n15, to: CUT.s8 - 0.05, size: 0.05 }],
    ['90°', { at: [0, 13, 3], from: W.n90, to: W.phonesNever - 0.2, size: 0.08 }],
    ['ABOUT A MONTH', { at: [-3, 12.5, 8], from: W.about, to: W.phonesNever - 0.2, size: 0.05 }],
    ['600 PEOPLE', { at: [-3.1, 7.7, 11.6], from: W.n600b, to: CUT.end, size: 0.06 }],
  ];

  const show = {
    hook: ['crewA', 'on1', 'on2', 'on3'],
    before: [],
    work: ['crewA', 'crewB', 'crewC', 'foreman'],
    why: [],
    door: ['p1', 'p2', 'p3', 'on1', 'on2', 'on3'],
  };
  const insideNames = new Set(inside.map((r2) => r2.name));
  const _v = new THREE.Vector3();
  return {
    g, cast, shots, labels,
    update(t) {
      const v = visit(t), psi = psiAt(t), lift = liftAt(t);
      bld.position.set(0, lift, 0);
      bld.rotation.set(0, psi, 0);
      bld.updateMatrix();
      bld.updateMatrixWorld(true);
      const moving = v !== 'before';
      under.g.visible = moving;
      arcG.visible = ww.g.visible = moving && v !== 'work';
      plinth.visible = before.visible = !moving;
      under.g.position.y = v === 'work' ? -0.2 : 0;
      under.update(psi);
      pushJ.visible = lug.visible = v === 'work';
      for (const j of bld.userData.jacks) { j.g.visible = moving; j.setLift(lift); j.lever.rotation.x = 0.12; }
      // pumping: quick strokes on the lift jacks while it rises; on the push jack from "began"
      const pump = (t0, t1, rate) => (t >= t0 && t < t1 ? -0.3 - 0.28 * Math.cos(((t - t0) * TAU) / rate) : 0.12);
      if (v === 'hook') jA.lever.rotation.x = -0.15 - 0.2 * Math.cos((t * TAU) / 1.6);
      if (v === 'work') {
        jA.lever.rotation.x = pump(W.lifted - 0.35, W.lifted + 0.95, 0.42);
        jC.lever.rotation.x = pump(W.lifted - 0.25, W.lifted + 0.95, 0.42);
        plever.rotation.x = pump(W.began - 0.1, CUT.s7 + 1, 0.5);
        // the ram reaches the lug, wherever the building is
        _v.set(...LUG).applyMatrix4(bld.matrix);
        const tip = _v.x + 0.18, base = PJ.x - 0.45;
        pram.scale.set(1, Math.max(0.02, base - tip), 1);
        pram.position.set((tip + base) / 2, PJ.y, PJ.z);
      }
      // the mains and the lines
      const mains = MAIN[v];
      hoses.forEach((h, i) => { h.mesh.visible = !!mains; });
      holes.forEach((h, i) => { h.visible = !!mains; if (mains) h.position.set(mains[i][0], 0, mains[i][2]); });
      if (mains) {
        const psi0 = psiAt(visitStart[v]);
        const base = [mains[0], mains[0], mains[1]];
        hoses.forEach((h, i) => h.update(bld, base[i], psi0, liftAt(visitStart[v])));
      }
      // the snail and the plumb bob at the corner
      const why = v === 'why';
      board.visible = bob.visible = bobLine.visible = SN.visible = slime.visible = why;
      if (why) {
        const c = cornerAt(t);
        bob.position.set(c[0], 0.12, c[2]);
        bobLine.position.set(c[0], (c[1] + 0.12) / 2 + 0.03, c[2]);
        bobLine.scale.set(1, c[1] - 0.12, 1);
        const s = snailPos(t);
        SN.position.copy(s);
        SN.rotation.y = Math.atan2(-dirB.z, dirB.x);
        const s0 = snailPos(CUT.s7 - 2);
        slime.position.set((s.x + s0.x) / 2, 0.025, (s.z + s0.z) / 2);
        slime.rotation.set(-Math.PI / 2, 0, Math.atan2(-dirB.z, dirB.x));
        slime.scale.set(s.distanceTo(s0), 1, 1);
      }
      // the crane's ball: drawn back on "knock", swung toward the wall on "down", swaying
      if (!moving) {
        const a = t < W.knock - 0.2 ? -0.04 * Math.sin(t * 1.3) : t < W.knock + 0.35 ? lerp(-0.04, -0.38, ease(seg(t, W.knock - 0.2, W.knock + 0.35))) : -0.38 * Math.cos((t - W.knock - 0.35) * 2.2) * Math.exp(-(t - W.knock - 0.35) * 0.35);
        crane.userData.swing(a);
      }
      const on = show[v];
      for (const r2 of cast.roles) r2.actor.g.visible = insideNames.has(r2.name) || on.includes(r2.name);
      // the walkers who go in are put away once they are through the door
      if (P3.actor.g.visible && t > 55.09) P3.actor.g.visible = false;
      dust.update(t); stars.update(t); chim.forEach((s) => s.update(t));
      cast.update(t);
    },
  };
}

// a point near the measuring board: k metres along the corner's way of travel, y up, d out from the building
function bv(origin, dir, nrm, k, y, d) {
  return [origin.x + dir.x * k + nrm.x * d, y, origin.z + dir.z * k + nrm.z * d];
}
