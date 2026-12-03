// 039 place: HOME, a California house with its garage, driveway and curbside mailbox. Three flights and the loop:
//   s1 (CUT.s1)     the hook: the van on the driveway, hatch up, packed with cases; David holds up a cup; a jet goes over
//   s4 (CUT.s4)     inside the garage: he sets down another case; Cindy, arms folded, doubts him; the wall of cases
//   s8 (CUT.s8)     the front yard, later: the statement comes out of the mailbox; Cindy runs out and cheers
//   back (CUT.back) the loop: the last line cuts back to the hook and pushes into its first pose; the place plays at
//                   t - LENGTH, its state just before frame 0
// Local space: ground y = 0. The house front is at z = -6, the garage is x -6.4 to -1.6 and runs back to z = -14.
// The street is at +z, where the cameras stand for s1 and s9.
import * as THREE from 'three';
import { paint, matte, mapped, steel, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { pebbles, tufts, forestHill, concreteTex, grassTex, lampPole, tree } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { loopBack } from '@kit/stage/flight.js';
import {
  M, G, at, rbox, cyl, rng, TAU, seg, sm, lerp, FONT, sign, DAVID, CINDY, upright,
  puddingCup, minivan, airliner, caseStack, pcase, cupTray, peeledLabel, mailbox, statementTex, calendar, palm, plant, table, foldChair, CASE,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 32, 27);
const SUN_IN = sunAt(MOOD.GOLDEN, 14, 21);
const SUN_YARD = sunAt(MOOD.GOLDEN, 48, 30);
const VAN = [-4.0, 0, 0.5]; // the van's centre; nose toward the garage (-z)
const D1 = [-2.4, 0, 3.15]; // David at the back of the van in the hook
const D4 = [-4.25, 0, -7.15], D4A = [-4.75, 0, -8.25]; // s4: David walks in from the back left to beside the small stack
const DROP = [-4.95, 2 * (CASE[1] + 0.003), -7.25]; // top of the small stack, on his right
const CIN = [-3.3, 0, -7.45]; // s4: Cindy a metre to his left, facing us, arms folded
const MBX = [2.45, 0, 4.4]; // the mailbox, door toward +z (the lens), so it opens below David's face
const D9 = [1.95, 0, 4.5];
const PLANE = (t) => [lerp(40, -50, seg(t, 1.6, 4.6)), 26 + 2 * seg(t, 1.6, 4.6), -60];
const vis = (t, a, b) => t >= a && t < b;

function stuccoTex(base = '#efe2c8', seed = 1) {
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    const r = rng(seed); for (let i = 0; i < 900; i++) { const v = r(); c.fillStyle = v < 0.5 ? 'rgba(120,96,70,0.06)' : 'rgba(255,255,255,0.12)'; c.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
  }, { repeat: [4, 2] });
}
function tileRoofTex() {
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#b5584a'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) { c.fillStyle = 'rgba(90,30,24,0.35)'; c.fillRect(0, y + 26, w, 6); for (let x = (y / 32) % 2 ? 16 : 0; x < w; x += 32) { c.fillStyle = 'rgba(255,200,170,0.18)'; c.fillRect(x + 4, y + 4, 10, 20); c.fillStyle = 'rgba(70,20,16,0.25)'; c.fillRect(x + 28, y, 4, 28); } }
  }, { repeat: [10, 3] });
}
function bin(color) {
  const g = new THREE.Group(), m = paint(color, { roughness: 0.4 });
  g.add(M(rbox(0.6, 1.0, 0.7, 0.06), m, { at: [0, 0.55, 0] }), M(rbox(0.66, 0.06, 0.76, 0.03), m, { at: [0, 1.07, 0.02] }));
  for (const x of [-0.25, 0.25]) g.add(M(cyl(0.1, 0.06, 14), matte('#1c1b20', 0.85), { at: [x, 0.1, -0.33], rot: [0, 0, Math.PI / 2] }));
  g.add(M(cyl(0.02, 0.5, 8), steel(0.3), { at: [0, 1.0, -0.38], rot: [0, 0, Math.PI / 2] }));
  return g;
}
function hoseReel() {
  const g = new THREE.Group();
  g.add(M(new THREE.TorusGeometry(0.22, 0.07, 10, 24), paint('#3f8a5a'), { at: [0, 0.4, 0], rot: [0, Math.PI / 2, 0] }));
  for (const z of [-0.12, 0.12]) g.add(M(cyl(0.02, 0.5, 6), steel(0.3), { at: [0, 0.25, z] }));
  g.add(M(new THREE.TorusGeometry(0.15, 0.012, 6, 16), steel(0.3), { at: [0.12, 0.4, 0], rot: [0, Math.PI / 2, 0] }));
  return g;
}

export function buildHome() {
  const fl = (o) => { o.userData.floats = true; return o; }; // hung on a wall or meant to be in the air
  const g = new THREE.Group(), timed = [];

  // ---- ground: lawn, driveway, path, sidewalk, street ----
  g.add(M(new THREE.PlaneGeometry(240, 200), mapped(grassTex(4, '#7f9a4e', [120, 100]), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.02, -20], cast: false }));
  const conc = (x0, x1, z0, z1, seed, y = 0.004) => { const m = M(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mapped(concreteTex(seed, 4), 0.85), { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, y, (z0 + z1) / 2], cast: false }); m.material.map.repeat.set((x1 - x0) / 3, (z1 - z0) / 3); g.add(m); return m; };
  conc(-6.5, -1.5, -6.1, 4.6, 3);
  conc(2.6, 3.6, -6.0, 4.6, 5, 0.006);
  conc(-30, 30, 4.6, 6.0, 7, 0.008);
  const asphalt = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#4a4650'; c.fillRect(0, 0, w, h); const r = rng(8); for (let i = 0; i < 900; i++) { const v = 60 + r() * 40; c.fillStyle = `rgba(${v},${v - 4},${v + 8},0.3)`; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3); } }, { repeat: [30, 4] });
  g.add(M(new THREE.PlaneGeometry(120, 12), mapped(asphalt, 0.85), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.002, 12.2], cast: false }));
  g.add(M(rbox(120, 0.12, 0.25, 0.03), paint('#d8d2c4', { roughness: 0.7 }), { at: [0, 0.06, 6.1] }));
  for (let i = 0; i < 20; i++) g.add(M(new THREE.PlaneGeometry(2.2, 0.16), matte('#e9d27a', 0.7), { rot: [-Math.PI / 2, 0, 0], at: [-40 + i * 4.4, 0.01, 12.2], cast: false }));
  const lawn = (x, z) => !(x > -6.6 && x < -1.4 && z < 4.7) && !(x > 2.5 && x < 3.7) && z < 4.5 && z > -5.8;
  g.add(tufts([-14, -5.8, 10, -4.2], 1600, 5, lawn), tufts([-14, -5.8, -7.0, 4.5], 900, 6, lawn), tufts([7.0, -5.8, 12, 4.5], 900, 8, lawn), pebbles([-6.8, -5.8, -6.5, 4.5], 260, 7), pebbles([-1.5, -5.8, -1.2, 4.5], 260, 9));

  // ---- the house: stucco walls, a red tile roof, windows, the front door; the garage on the left ----
  const stucco = mapped(stuccoTex('#efe2c8', 2), 0.9), trimM = paint('#f7f3ea', { roughness: 0.4 });
  const box = (a, b, y0, y1, z0, z1, m, o = {}) => { const mm = M(new THREE.BoxGeometry(b - a, y1 - y0, z1 - z0), m, { at: [(a + b) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o }); g.add(mm); return mm; };
  const NC = { cast: false };
  // garage shell (no shadows from it, so the sun reaches the cases inside)
  box(-6.6, -6.4, 0, 3.0, -14.2, -6.0, stucco, NC);
  box(-1.6, -1.4, 0, 3.0, -14.2, -6.0, stucco, NC);
  box(-6.6, -1.4, 0, 3.0, -14.2, -14.0, stucco, NC);
  box(-6.6, -6.2, 0, 3.0, -6.2, -6.0, stucco, NC);
  box(-1.8, -1.4, 0, 3.0, -6.2, -6.0, stucco, NC);
  box(-6.6, -1.4, 2.5, 3.0, -6.2, -6.0, stucco, NC);
  box(-6.4, -1.6, 2.95, 3.0, -14.0, -6.2, matte('#e9e2d2', 0.9), NC);
  const gfloor = M(new THREE.PlaneGeometry(4.8, 7.8), mapped(concreteTex(11, 3), 0.7), { rot: [-Math.PI / 2, 0, 0], at: [-4.0, 0.006, -10.1], cast: false });
  g.add(gfloor);
  // the garage door, rolled up under the ceiling, and its tracks
  g.add(M(rbox(4.4, 0.06, 2.4, 0.02), paint('#f1ede4', { roughness: 0.4 }), { at: [-4.0, 2.42, -7.4], cast: false }));
  for (const x of [-6.25, -1.75]) g.add(M(rbox(0.06, 0.06, 2.6, 0.01), steel(0.3), { at: [x, 2.42, -7.4], cast: false }), M(rbox(0.06, 2.4, 0.06, 0.01), steel(0.3), { at: [x, 1.2, -6.25], cast: false }));
  g.add(M(rbox(4.5, 0.12, 0.1, 0.02), trimM, { at: [-4.0, 2.5, -5.97] }));
  g.add(M(cyl(0.12, 0.08, 16), glow('#fff2d0', 2.2), { at: [-4.0, 2.9, -9.0], cast: false }));
  // the house front
  box(-1.4, 7.4, 0, 3.0, -6.2, -6.0, stucco, NC);
  box(-1.4, 7.4, 0, 3.0, -13.0, -12.8, stucco, NC);
  box(7.2, 7.4, 0, 3.0, -13.0, -6.0, stucco, NC);
  g.add(M(rbox(8.8, 0.2, 0.08, 0.02), trimM, { at: [3.0, 0.1, -5.97] }));
  // roof: a low gable along x over the house and garage
  const rs = new THREE.Shape(); rs.moveTo(-4.6, 0); rs.lineTo(0, 1.5); rs.lineTo(4.6, 0); rs.lineTo(4.6, -0.15); rs.lineTo(0, 1.35); rs.lineTo(-4.6, -0.15); rs.closePath();
  const rg = new THREE.ExtrudeGeometry(rs, { depth: 14.6, bevelEnabled: false });
  rg.rotateY(Math.PI / 2); rg.translate(-7.0, 3.0, -9.9);
  g.add(M(rg, mapped(tileRoofTex(), 0.7, { side: THREE.DoubleSide }), { cast: false }));
  const gs = new THREE.Shape(); gs.moveTo(-4.4, 0); gs.lineTo(0, 1.4); gs.lineTo(4.4, 0); gs.closePath();
  for (const x of [-6.6, 7.4]) { const eg = new THREE.ExtrudeGeometry(gs, { depth: 0.2, bevelEnabled: false }); eg.rotateY(Math.PI / 2); eg.translate(x - 0.1, 3.0, -9.9); g.add(M(eg, stucco, NC)); }
  g.add(M(rbox(14.8, 0.14, 0.14, 0.03), trimM, { at: [0.4, 2.95, -5.35] }));
  // windows: dark glass with a white frame, shutters, a flower box
  for (const wx of [0.9, 5.5]) {
    g.add(M(new THREE.PlaneGeometry(1.5, 1.2), glass('#3a5068', 0.9), { at: [wx, 1.65, -5.98], cast: false }));
    for (const dx of [-0.78, 0, 0.78]) g.add(fl(M(rbox(0.07, 1.3, 0.06, 0.01), trimM, { at: [wx + dx, 1.65, -5.96] })));
    for (const dy of [-0.63, 0.63]) g.add(fl(M(rbox(1.62, 0.07, 0.06, 0.01), trimM, { at: [wx, 1.65 + dy, -5.96] })));
    for (const s of [-1, 1]) g.add(M(rbox(0.42, 1.3, 0.04, 0.01), paint('#3f6a8a'), { at: [wx + s * 1.02, 1.65, -5.96] }));
    g.add(M(rbox(1.5, 0.22, 0.25, 0.02), paint('#8a5a34'), { at: [wx, 0.95, -5.85] }));
    const r = rng(wx * 10);
    for (let i = 0; i < 9; i++) g.add(M(new THREE.IcosahedronGeometry(0.1, 0), paint(['#e2622c', '#f0b83a', '#c4566a'][i % 3]), { at: [wx - 0.62 + i * 0.155, 1.12 + r() * 0.05, -5.82] }));
  }
  // the front door, its step, a porch lamp
  g.add(M(rbox(1.0, 2.15, 0.08, 0.02), paint('#2e7d4f'), { at: [3.1, 1.08, -5.96] }), M(new THREE.SphereGeometry(0.045, 12, 8), steel(0.2), { at: [3.45, 1.05, -5.9] }));
  for (const dx of [-0.56, 0.56]) g.add(M(rbox(0.08, 2.3, 0.08, 0.01), trimM, { at: [3.1 + dx, 1.15, -5.94] }));
  g.add(M(rbox(1.6, 0.14, 0.7, 0.02), paint('#c9bfae', { roughness: 0.7 }), { at: [3.1, 0.07, -5.6] }));
  g.add(fl(M(rbox(0.16, 0.26, 0.16, 0.03), paint('#2a2830'), { at: [2.35, 2.0, -5.9] })), fl(M(rbox(0.1, 0.16, 0.1, 0.02), glow('#ffe0a0', 1.6), { at: [2.35, 1.98, -5.84], cast: false })));
  g.add(M(new THREE.PlaneGeometry(0.4, 0.14), mapped(sign(['1204'], { w: 256, h: 90, bg: '#f7f3ea', fg: '#2a2430', border: null }), 0.6), { at: [3.95, 2.0, -5.97], cast: false }));

  // ---- dressing: palms, trees, bins, hose, plants, fence, street lamp, neighbours, the far hills ----
  g.add(at(palm(7.5, 3), 6.4, 0, -3.0), at(palm(8.5, 7), 9.5, 0, 2.5), at(palm(6.8, 11), -9.0, 0, -2.0));
  g.add(at(tree(5.5, 4), -11.5, 0, 3.5), at(tree(6.5, 9), 14, 0, -7));
  g.add(at(bin('#3f7a44'), -0.9, 0, -5.3, 0.2), at(bin('#2f5d8a'), -0.2, 0, -5.4, -0.1), at(hoseReel(), 6.7, 0, -5.5, 0.3));
  g.add(at(plant(2, 1.3), 1.9, 0, -5.55), at(plant(5, 1.3), 4.3, 0, -5.55), at(plant(8, 1.0), 6.2, 0, -5.6));
  for (let i = 0; i < 11; i++) g.add(M(rbox(0.1, 1.2, 0.04, 0.01), paint('#f4efe2', { roughness: 0.5 }), { at: [7.7, 0.6, -5.6 + i * 0.9] }));
  g.add(M(rbox(0.06, 0.08, 9.6, 0.01), paint('#f4efe2', { roughness: 0.5 }), { at: [7.7, 0.95, -1.1] }));
  g.add(at(lampPole(4.6, false), -8.2, 0, 6.3, 0));
  const hill = forestHill({ w: 300, h: 26, d: 120, trees: 1600, seed: 5, base: '#b3a46a', size: 0.45 });
  at(hill, 0, -8, -125);
  g.add(hill);
  for (const [x, z, c] of [[-17, -10, '#e9d9b8'], [17, -11, '#f0e2c4'], [-27, -14, '#d8c7a8'], [28, -13, '#e9d9b8']]) {
    g.add(M(rbox(9, 3.2, 7, 0.05), mapped(stuccoTex(c, x), 0.9), { at: [x, 1.6, z] }));
    const nr = new THREE.ExtrudeGeometry(gs, { depth: 7.4, bevelEnabled: false }); nr.translate(0, 0, -3.7); nr.scale(1.05, 1, 1); nr.translate(x, 3.2, z);
    g.add(M(nr, mapped(tileRoofTex(), 0.7)));
  }

  // ---- the van (hook and garage) ----
  const van = minivan({ color: '#b8323a', seed: 4 });
  at(van, VAN[0], 0, VAN[2], Math.PI / 2);
  g.add(van);
  const vstars = glint([{ at: [VAN[0] + 0.6, 1.76, VAN[2] - 0.6], size: 0.4, t0: 1.2, dur: 0.4 }]);
  g.add(vstars.g);

  // ---- the garage: the wall of cases, a back stack, the small stack he adds to, Cindy's table ----
  const wallStack = caseStack(4, 8, 15, { seed: 12 });
  wallStack.position.set(-5.4, 0, -10.9);
  const backStack = caseStack(6, 8, 2, { seed: 13 });
  backStack.position.set(-3.05, 0, -13.3);
  const small = caseStack(1, 2, 2, { seed: 14 });
  small.position.set(DROP[0], 0, DROP[2]);
  g.add(wallStack, backStack, small);
  const shelves = new THREE.Group();
  shelves.add(M(rbox(0.4, 1.8, 1.4, 0.01), paint('#5f6f74', { roughness: 0.5 }), { at: [0, 0.9, 0] }));
  for (const y of [0.4, 0.9, 1.4]) for (let i = 0; i < 4; i++) shelves.add(M(cyl(0.09, 0.2, 14), paint(['#c44140', '#f0b83a', '#2f5d8a', '#e9e6de'][(i + y * 2) % 4 | 0]), { at: [0.0, y + 0.12, -0.5 + i * 0.32] }));
  g.add(at(shelves, -1.85, 0, -11.2));
  const tab = table(1.8, 0.8, 0.74, '#d9d2c2');
  at(tab, -2.0, 0, -8.6, Math.PI / 2);
  g.add(tab);
  const trays = [cupTray(4, 3, { seed: 3 }), cupTray(4, 3, { seed: 5, label: false })];
  g.add(at(trays[0], -2.0, 0.74, -9.1, Math.PI / 2), at(trays[1], -2.0, 0.74, -8.05, Math.PI / 2));
  const lpile = new THREE.Group();
  for (let i = 0; i < 18; i++) { const l = peeledLabel(); l.rotation.set(-Math.PI / 2 + 0.2 * Math.sin(i * 3), 0, i * 1.7); l.position.set(-1.82 + 0.05 * Math.sin(i * 2.3), 0.745 + i * 0.002, -8.55 + 0.06 * Math.cos(i * 1.9)); lpile.add(l); }
  g.add(lpile);
  const chair = foldChair('#c44140');
  g.add(at(chair, -1.95, 0, -9.85, -Math.PI / 2 + 0.4));
  const cal = calendar({ circle: true, crossed: 26 });
  cal.position.set(-1.62, 1.7, -7.75);
  cal.rotation.y = -Math.PI / 2;
  g.add(cal);
  g.add(at(pcase(), -2.1, 0, -6.7, 0.3), at(pcase(), -2.1, CASE[1], -6.7, 0.1));
  const broom = G(M(cyl(0.015, 1.4, 6), matte('#b08a52', 0.8), { at: [0, 0.75, 0] }), M(rbox(0.3, 0.12, 0.06, 0.02), matte('#d9b46a', 0.9), { at: [0, 0.06, 0] }));
  broom.rotation.z = 0.12;
  g.add(at(broom, -1.75, 0, -10.0));

  // ---- the mailbox ----
  const mb = mailbox({ color: '#2f5d8a' });
  mb.scale.setScalar(1.15);
  at(mb, MBX[0], 0, MBX[2], -Math.PI / 2); // the door faces +z, toward the camera; David stands to its left
  g.add(mb);
  const { door, flag } = mb.userData;

  // ---- the people ----
  const cast = makeCast(g);
  const dav = cast.add('david', makeStickman(DAVID), { at: D1, yaw: 0.3, face: 'happy' });
  const cin = cast.add('cindy', makeStickman(CINDY), { at: CIN, yaw: -0.2, face: 'deadpan' });

  // s1: he holds up a cup on "chocolate pudding", then points at the jet on "plane"
  const cup = puddingCup();
  g.add(cup);
  const CUPG = [0, 0.02, 0.05];
  cast.attach(cup, -10, dav.actor.sockets.handR, { spin: upright(dav.actor, CUPG, 0.15) });
  dav.at(-10).carry({ hand: 'R', carry: [0.35, -0.3, 0.55] });
  dav.at(0.05).lookAt([0.2, 1.7, 9.6], { dur: 1.6 });
  dav.at(W.chocolate - 0.3).carry({ hand: 'R', carry: [0.3, 0.02, 0.72] });
  dav.at(W.fly - 0.35).point(PLANE, { hand: 'L', hold: 1.6 }).lookAt([-0.2, 2.9, 9.0], { dur: 0.6 }).face('laugh');
  dav.at(W.van).nod(1);

  // s4: he walks in with a case and sets it on the small stack, side-on to us; Cindy, arms folded, watches and says
  // her line; he shrugs, points at the wall of cases and walks back out for more
  const box1 = pcase();
  g.add(box1);
  const BOXG = [0, -0.18, 0.2];
  dav.at(CUT.s4 - 0.6).stand({ at: D4A, yaw: 0.45 });
  cast.attach(box1, CUT.s4 - 0.6, dav.actor.sockets.handR, { spin: upright(dav.actor, BOXG) });
  dav.at(CUT.s4 - 0.6).carry({ hand: 'R', carry: [0.05, -0.28, 0.55], in: 0.01 }).face('happy');
  dav.at(CUT.s4 - 0.1).walkTo(D4, { speed: 1.2, yaw: -0.45 }).lookAt([-3.6, 1.6, -3.0], { dur: 0.8 });
  dav.at(W.cases - 0.5).lookAt([-4.9, 0.8, -7.2], { dur: 0.6 });
  const T_DROP = W.cases;
  dav.at(T_DROP).putDown(box1, DROP, { hand: 'R', dur: 0.4 });
  dav.at(T_DROP + 0.45).turnTo(0.2, { dur: 0.5 }).lookAt([-3.4, 1.6, -4.5], { dur: 0.6 });
  dav.at(W.david2 + 0.2).lookAt([-3.6, 1.6, -5.6], { dur: 1.6 });
  dav.at(W.but - 0.1).face('smug').shrug(0.7).lookAt([-3.75, 1.65, -3.0], { dur: 0.8 });
  dav.at(W.kept).point([-5.4, 1.6, -10.5], { hand: 'R', hold: 1.2 });
  dav.at(W.store2 + 0.3).lookAt([-3.75, 1.7, -3.0], { dur: 1.2 }).face('laugh');
  cin.at(-10).foldArms();
  cin.at(CUT.s4 - 0.5).lookAt([-4.1, 1.4, -6.0], { dur: W.cases - CUT.s4 + 0.5 });
  cin.at(W.cases).lookAt([-4.6, 1.0, -6.6], { dur: 0.9 }).after(1.0).lookAt([-4.0, 1.6, -5.0], { dur: 2.6 });
  cin.at(W.david2 - 0.05).says(W.but - W.david2).face('deadpan');
  cin.at(W.never + 0.1).shakeHead(2);
  cin.at(W.store2).lookAt([-3.5, 1.55, -2.5], { dur: 2.0 }).face('worried');
  cin.at(W.twelve - 0.2).facepalm(1.4);

  // s9: later, out front: he opens the mailbox, takes out the statement, holds it up; Cindy runs out and cheers
  const stmt = G(ink(M(new THREE.PlaneGeometry(0.26, 0.36), new THREE.MeshStandardMaterial({ map: statementTex(), roughness: 0.75, side: THREE.DoubleSide }), { cast: true }), 0.008));
  stmt.position.set(MBX[0], 1.24, MBX[2]);
  stmt.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
  g.add(stmt);
  dav.at(CUT.s8 - 0.6).stand({ at: D9, yaw: 0 }).carry({ hand: 'R', carry: [0.3, -0.45, 0.3], in: 0.01 }).face('calm');
  dav.at(CUT.s8 - 0.5).lookAt([MBX[0], 1.35, MBX[2] + 0.3], { dur: W.came - CUT.s8 + 0.5 });
  const OPEN = CUT.s8 + 0.12, GRAB = W.miles3 + 0.05;
  dav.at(OPEN - 0.25).reach([MBX[0] - 0.02, 1.42, MBX[2] + 0.33], { hand: 'L', hold: 0.5 });
  dav.at(GRAB - 0.3).pickUp(stmt, { hand: 'L', dur: 0.3, grip: { spin: upright(dav.actor, [0, 0.12, 0.06], -0.1) }, carry: [0.2, -0.05, 0.75] });
  dav.at(W.came + 0.05).turnTo(0.12, { dur: 0.4 });
  dav.at(W.came + 0.1).lookAt([2.5, 1.55, 9.4], { dur: 2.2 }).face('laugh');
  dav.at(W.million - 0.1).carry({ hand: 'L', carry: [0.55, -0.12, 0.62] });
  dav.at(W.enough).lookAt([1.2, 1.7, 9.5], { dur: 1.0 }).face('smug');
  cin.at(CUT.s8 - 0.6).stand({ at: [3.15, 0, -3.4], yaw: 0 }).face('wide');
  cin.at(CUT.s8 + 0.2).runTo([1.05, 0, 3.7], { yaw: 0.25 });
  cin.at(W.quarter).cheer(1.8).after(1.9).lookAt(dav, { dur: 1.2 }).face('laugh');

  // ---- effects: dust on footfalls, a glint on the van roof ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step' || e.kind === 'run') dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 3, size: 0.22, color: '#c9bfae', life: 0.5, spread: 0.2, opacity: 0.28, seed: Math.round(e.t * 100) });
  dust.burst(T_DROP + 0.4, [DROP[0], DROP[1] + 0.02, DROP[2]], { count: 6, size: 0.25, color: '#d9c8a2', life: 0.7, spread: 0.3, opacity: 0.35, seed: 5 });

  // ---- the jet ----
  const jet = airliner();
  jet.scale.setScalar(0.9);
  jet.rotation.y = Math.PI;
  g.add(jet);

  timed.push((t) => {
    jet.visible = t < CUT.s2;
    if (jet.visible) { const p = PLANE(t); jet.position.set(p[0], p[1], p[2]); jet.rotation.z = -0.04; }
    cup.visible = t < CUT.s2;
    van.visible = t < CUT.s8; // by the time the miles come, the van has gone back
    wallStack.visible = backStack.visible = t < CUT.s8;
    box1.visible = vis(t, CUT.s4 - 1, CUT.s8);
    stmt.visible = t >= CUT.s8 - 1;
    door.rotation.z = -1.35 * sm(seg(t, OPEN, OPEN + 0.3));
    flag.rotation.z = t >= CUT.s8 ? -1.4 * sm(seg(t, OPEN + 0.1, OPEN + 0.4)) : 0;
    dust.update(t); vstars.update(t);
  });

  const shots = [
    // the hook: on the van's open back and David with his cup, then down and up to the jet going over
    { name: 'home: a van full of pudding', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 14, pace: 'push',
      T: [CUT.s1, 2.0, CUT.s2],
      pos: [[-1.7, 1.55, 11.0], [-2.15, 1.35, 9.3], [-2.1, 1.25, 8.7]],
      look: [[-3.1, 1.85, 2.8], [-2.95, 1.85, 2.8], [-2.85, 2.25, 1.8]],
      fov: [36, 36, 37], focusOn: [-2.6, 1.3, 3.1], K: 70, band: 0.04 },
    // the garage, from the door: he sets the case down on the left, Cindy on the right; push in past them to the wall
    { name: 'home: the garage fills up', from: CUT.s4, to: CUT.s5, in: 'whip', dir: 1, mood: SUN_IN, shadow: 12, pace: 'push',
      T: [CUT.s4, W.david2, W.twelve, CUT.s5],
      pos: [[-3.7, 1.62, -2.2], [-3.7, 1.6, -2.9], [-3.8, 1.78, -3.75], [-3.8, 1.8, -3.9]],
      look: [[-3.75, 1.2, -8.0], [-3.75, 1.22, -8.2], [-3.85, 1.5, -11.5], [-3.85, 1.52, -11.6]],
      fov: [44, 44, 46, 46], focus: [4.1, 3.6, 3.0, 2.8], K: 55, band: 0.06 },
    // later, the yard: the mailbox, the statement held up, Cindy running out
    { name: 'home: the miles arrive', from: CUT.s8, to: CUT.s9, in: 'cut', mood: SUN_YARD, shadow: 14, pace: 'push',
      T: [CUT.s8, W.million, CUT.s9],
      pos: [[3.0, 1.85, 11.8], [2.4, 1.6, 9.9], [2.35, 1.55, 9.5]],
      look: [[2.3, 1.3, 3.8], [1.95, 1.4, 4.3], [1.93, 1.4, 4.3]],
      fov: [36, 36, 36], focus: [8.1, 5.4, 4.9], K: 60, band: 0.04 },
  ];
  // the loop: the last line cuts back here and pushes into flight 1's first pose, frame 0's picture
  shots.push(loopBack(shots[0], CUT.back, CUT.end - 1 / 30, { lead: 0.5, name: 'loop: back to the van, frame 0' }));
  const labels = [
    ['CHOCOLATE PUDDING', { at: [-2.95, 2.35, 2.9], from: W.chocolate, to: CUT.s2 - 0.05, size: 0.048, icon: 'dot', rim: '#c9733a' }],
    ['CINDY', { at: [CIN[0], 2.15, CIN[2]], from: W.cindy, to: W.david2 - 0.1, size: 0.05 }],
    ['ABOUT 12,000 CUPS', { at: [-4.3, 2.3, -11.4], from: W.twelve, to: CUT.s5 - 0.05, size: 0.055, rim: '#f6c35a' }],
    ['1.25 MILLION MILES', { at: [2.0, 2.35, 4.3], from: W.million, to: W.thirtyone - 0.1, size: 0.055, icon: 'tick', rim: '#49d67c' }],
    ['31 TRIPS TO EUROPE', { at: [2.3, 2.3, 4.0], from: W.thirtyone, to: CUT.s9 - 0.05, size: 0.05, icon: 'tri', rim: '#7fc4f0' }],
  ];
  return {
    g, cast, shots, labels,
    update(gt) {
      const t = gt >= CUT.back ? gt - CUT.end : gt; // the loop shot shows this place just before frame 0
      cin.actor.g.visible = (t >= CUT.s4 - 1 && t < CUT.s5) || t >= CUT.s8 - 1;
      dav.actor.g.visible = true;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
