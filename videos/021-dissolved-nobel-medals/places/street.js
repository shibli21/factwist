// 021 place: the STREET in front of Bohr's institute, Copenhagen. Two visits:
//   flight 2 (CUT.s2)  April 1940, morning: the institute's front and its sign; in to a ground-floor window where the
//                      two deposited medals lie in their cases (Laue's, Franck's); back out to the whole building
//   flight 5 (CUT.s5)  from inside a first-floor window: a column of soldiers marches down the street, far below
//                      (plain field grey, no insignia, small in frame)
// Local space: the facade's front face at z = FZ, the street along x in front of it, cameras at +z (flight 2) or
// behind the facade (flight 5). Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, signTex, rng, tufts, pebbles, lampPole } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeMedal, medalCase, SOLDIER, TAU } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 28, 26);
const FZ = -6, WT = 0.3, FL = 3.4; // facade front, wall thickness, floor height
const HOLES = [{ x: 2.6, w: 1.3, y0: 0.9, y1: 2.6 }, { x: -3.6, w: 1.5, y0: FL + 0.8, y1: FL + 2.7 }]; // the medal window; the window we look out of
const RENDER = '#e9d9a8', TRIM = '#f4efe2';

function cobbleTex() {
  const r = rng(31);
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#6e6a6a'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const v = 110 + r() * 50;
      c.fillStyle = `rgb(${v},${v - 6},${v - 10})`;
      c.beginPath(); c.roundRect(x * 32 + (y % 2) * 16 + 2, y * 32 + 2, 28, 28, 7); c.fill();
    }
  }, { repeat: [40, 6] });
}
// the facade wall with two real openings, the rest as boxes
function facade(g) {
  const mat = matte(RENDER, 0.85), x0 = -9, x1 = 9, top = FL * 3;
  const box = (a, b, c0, d) => g.add(M(new THREE.BoxGeometry(b - a, d - c0, WT), mat, { at: [(a + b) / 2, (c0 + d) / 2, FZ - WT / 2] }));
  const hs = [...HOLES].sort((p, q) => p.x - q.x);
  let x = x0;
  for (const h of hs) {
    const a = h.x - h.w / 2, b = h.x + h.w / 2;
    box(x, a, 0, top); box(a, b, 0, h.y0); box(a, b, h.y1, top);
    x = b;
  }
  box(x, x1, 0, top);
  // plinth course, floor bands, cornice
  g.add(M(new THREE.BoxGeometry(18.2, 0.7, 0.12), matte('#b9a98a', 0.8), { at: [0, 0.35, FZ + 0.06] }));
  for (const y of [FL, FL * 2]) g.add(M(new THREE.BoxGeometry(18.2, 0.16, 0.14), matte(TRIM, 0.7), { at: [0, y, FZ + 0.07] }));
  g.add(M(new THREE.BoxGeometry(18.6, 0.4, 0.5), matte(TRIM, 0.7), { at: [0, top, FZ + 0.1] }));
  // a red tiled roof
  const roof = new THREE.Shape(); roof.moveTo(-9.4, 0); roof.lineTo(9.4, 0); roof.lineTo(8, 3.2); roof.lineTo(-8, 3.2); roof.closePath();
  const rg = new THREE.ExtrudeGeometry(roof, { depth: 3.5, bevelEnabled: false });
  const rf = M(rg, matte('#a4503a', 0.7), { at: [0, top + 0.2, FZ - 3.6], rot: [0, 0, 0] });
  rf.scale.z = 1;
  g.add(rf);
  // a sloped roof face toward the street
  g.add(M(new THREE.BoxGeometry(18.6, 0.12, 4.2), matte('#a4503a', 0.7), { at: [0, top + 1.7, FZ - 1.6], rot: [0.75, 0, 0] }));
  for (const dx of [-5, 0, 5]) { const d = G(M(new THREE.BoxGeometry(1.2, 1.1, 1.0), matte(RENDER, 0.85), { at: [0, 0.55, 0] }), M(new THREE.PlaneGeometry(0.6, 0.7), matte('#3a4460', 0.4), { at: [0, 0.5, 0.51] }), M(new THREE.BoxGeometry(1.4, 0.1, 1.2), matte('#a4503a', 0.7), { at: [0, 1.15, 0], rot: [0.3, 0, 0] })); at(d, dx, top + 0.9, FZ - 0.9); g.add(d); }
  // window rows: frames and glass on the face (where there is no real opening)
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#4a5e7a', roughness: 0.08, clearcoat: 1, envMapIntensity: 1.6 });
  for (let f = 0; f < 3; f++) for (let i = 0; i < 7; i++) {
    const wx = -7.2 + i * 2.4, y0 = f * FL + (f ? 0.8 : 0.9), y1 = f * FL + 2.6 + (f ? 0.1 : 0);
    if (Math.abs(wx) < 0.8 && f === 0) continue; // the door
    const hole = HOLES.find((h) => Math.abs(h.x - wx) < 1 && h.y0 > f * FL - 0.1 && h.y0 < (f + 1) * FL);
    const w = 1.3, hh = y1 - y0, cy = (y0 + y1) / 2;
    if (!hole) {
      g.add(M(new THREE.PlaneGeometry(w - 0.12, hh - 0.12), glassM, { at: [wx, cy, FZ + 0.012], cast: false }));
      g.add(M(new THREE.BoxGeometry(0.05, hh - 0.1, 0.04), matte(TRIM, 0.6), { at: [wx, cy, FZ + 0.03] }), M(new THREE.BoxGeometry(w - 0.1, 0.05, 0.04), matte(TRIM, 0.6), { at: [wx, cy + hh * 0.18, FZ + 0.03] }));
    }
    for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.1, hh + 0.1, 0.08), matte(TRIM, 0.6), { at: [wx + s * w / 2, cy, FZ + 0.04] }));
    g.add(M(new THREE.BoxGeometry(w + 0.3, 0.12, 0.2), matte(TRIM, 0.6), { at: [wx, y0 - 0.06, FZ + 0.1] }), M(new THREE.BoxGeometry(w + 0.2, 0.18, 0.1), matte(TRIM, 0.6), { at: [wx, y1 + 0.09, FZ + 0.05] }));
  }
  // the door with steps, lamps and the sign
  g.add(M(rbox(1.4, 2.6, 0.12, 0.03), F.wood('#5a3420', 301), { at: [0, 1.3 + 0.36, FZ + 0.02] }));
  g.add(M(new THREE.BoxGeometry(1.8, 3.2, 0.16), matte(TRIM, 0.6), { at: [0, 1.6 + 0.3, FZ + 0.0] }));
  for (const [i, w] of [[0, 2.6], [1, 2.2], [2, 1.9]]) g.add(M(rbox(w, 0.12, 0.5 - i * 0.12, 0.02), matte('#b9b2a6', 0.7), { at: [0, 0.06 + i * 0.12, FZ + 0.3 - i * 0.06] }));
  g.add(M(cyl(0.03, 0.04, 12), brass(0.2), { at: [0.45, 1.5, FZ + 0.1], rot: [Math.PI / 2, 0, 0] }));
  const sign = M(new THREE.PlaneGeometry(4.6, 0.6), mapped(signTex(['INSTITUT FOR TEORETISK FYSIK'], { w: 1536, h: 200, bg: '#2a3a52', fg: '#f2d89a', border: '#c9a24a' }), 0.5), { at: [0, 3.95 - 0.55, FZ + 0.1], cast: false });
  g.add(sign);
  for (const s of [-1, 1]) g.add(at(G(M(cyl(0.02, 0.4, 8), steel(0.3), { at: [0, 0, 0.2], rot: [Math.PI / 2, 0, 0] }), M(lathe([[0.001, 0], [0.12, 0.05], [0.12, 0.3], [0.06, 0.36], [0.001, 0.37]], 16), new THREE.MeshPhysicalMaterial({ color: '#fff2c8', emissive: '#ffd890', emissiveIntensity: 0.7, roughness: 0.2 }), { at: [0, -0.18, 0.4] })), s * 1.2, 2.6, FZ));
}

export function buildStreet() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);

  // ---- ground: cobbled street, pavements, kerbs, grass strip with scatter ----
  g.add(M(new THREE.PlaneGeometry(80, 13), mapped(cobbleTex(), 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 2.0], cast: false }));
  for (const [z, d] of [[-4.3, 3.4], [9.6, 2.2]]) g.add(M(new THREE.BoxGeometry(80, 0.14, d), matte('#b5ada2', 0.85), { at: [0, 0.07, z] }));
  for (const z of [-2.6, 8.5]) g.add(M(new THREE.BoxGeometry(80, 0.16, 0.2), matte('#8f8a84', 0.8), { at: [0, 0.08, z] }));
  g.add(M(new THREE.PlaneGeometry(80, 1.2), matte('#6f8a4a', 0.9), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.145, -5.3], cast: false }));
  g.add(tufts([-9, -5.85, 9, -4.75], 2600, 4), pebbles([-30, -2.4, 30, 8.3], 1500, 6));
  g.add(M(new THREE.PlaneGeometry(200, 120), matte('#7c7a6e', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.02, -20], cast: false }));

  // ---- the institute, neighbours, trees, lamps, bicycles, a car ----
  const inst = new THREE.Group();
  facade(inst);
  g.add(inst);
  const r = rng(4);
  for (const [nx, col, h] of [[-15.5, '#c4664e', 11], [15.2, '#9fb7a0', 10.5], [-24, '#d9a85a', 12], [23.5, '#e3c9a0', 11]]) {
    const n = G(M(new THREE.BoxGeometry(5, h, 6), matte(col, 0.85), { at: [0, h / 2, -3] }));
    for (let f = 0; f < 3; f++) for (let i = 0; i < 2; i++) n.add(M(new THREE.PlaneGeometry(1.0, 1.6), matte('#40506a', 0.35), { at: [-1.2 + i * 2.4, 1.8 + f * 3.3, 0.01] }), M(new THREE.PlaneGeometry(1.2, 1.8), matte(TRIM, 0.6), { at: [-1.2 + i * 2.4, 1.8 + f * 3.3, 0.005] }));
    n.add(M(new THREE.BoxGeometry(5.4, 0.15, 6.4), matte('#a4503a', 0.7), { at: [0, h + 1.2, -3.4], rot: [0.5, 0, 0] }));
    at(n, nx, 0, FZ);
    g.add(n);
  }
  const tree = (s) => { const t = G(M(cyl(0.2, 4.2, 8), matte('#6a5442', 0.8), { at: [0, 2.1, 0] })); for (let k = 0; k < 7; k++) t.add(M(new THREE.SphereGeometry(1.3 + r() * 0.6, 14, 10), matte(['#6f8a4a', '#7d9a4e', '#5d7a44'][k % 3], 0.85), { at: [(r() - 0.5) * 2.4, 4.6 + r() * 1.8, (r() - 0.5) * 1.6] })); t.scale.setScalar(s); return t; };
  for (const [tx, tz, s] of [[-6.5, -3.4, 1.0], [6.8, -3.4, 0.95], [-11, 9.8, 1.05], [10, 9.8, 1.0], [-1.5, 10.2, 0.9]]) g.add(at(tree(s), tx, 0.14, tz));
  for (const lx of [-9, 4.8, 13]) g.add(at(lampPole(4.2, false), lx, 0.14, -2.9, Math.PI));
  // bicycles leaning on the railing (Copenhagen)
  const bike = (col) => {
    const b = new THREE.Group(), fr = paint(col), tyre = matte('#1d1c22', 0.8);
    for (const x of [-0.5, 0.5]) b.add(M(new THREE.TorusGeometry(0.32, 0.025, 8, 28), tyre, { at: [x, 0.34, 0] }), M(cyl(0.03, 0.05, 10), steel(0.2), { at: [x, 0.34, 0], rot: [Math.PI / 2, 0, 0] }));
    for (const [a, c] of [[[-0.5, 0.34], [0, 0.34]], [[0, 0.34], [0.35, 0.8]], [[-0.5, 0.34], [-0.1, 0.8]], [[-0.1, 0.8], [0.35, 0.8]], [[0, 0.34], [-0.1, 0.8]], [[0.5, 0.34], [0.35, 0.8]]]) {
      const A = new THREE.Vector3(a[0], a[1], 0), B = new THREE.Vector3(c[0], c[1], 0), d = B.clone().sub(A);
      const m = M(cyl(0.018, d.length(), 6), fr); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); b.add(m);
    }
    b.add(M(rbox(0.2, 0.05, 0.1, 0.02), matte('#3a2a22', 0.6), { at: [-0.1, 0.86, 0] }), M(cyl(0.012, 0.4, 6), steel(0.2), { at: [0.38, 0.92, 0], rot: [Math.PI / 2, 0, 0] }));
    b.add(M(rbox(0.3, 0.12, 0.22, 0.02), matte('#8a5a34', 0.7), { at: [0.52, 0.7, 0] }));
    return b;
  };
  [['#2f5a8a', -4.2], ['#a3322e', -3.4], ['#2e7d4f', 4.1]].forEach(([c, bx], i) => g.add(at(bike(c), bx, 0.14, -2.95 - i * 0.05, 0.02)));
  const car = makeCar({ color: '#2f3a52' });
  g.add(at(car, -11, 0, 0.8, 0));
  g.add(at(makeCar({ color: '#7a2f2b' }), 9.5, 0, 6.8, Math.PI));
  // a street-name sign on the railing post
  const ss = G(M(cyl(0.03, 2.4, 8), steel(0.3), { at: [0, 1.2, 0] }), M(new THREE.PlaneGeometry(1.1, 0.3), mapped(signTex(['BLEGDAMSVEJ'], { w: 512, h: 140, bg: '#f4efe2', fg: '#27344f', border: '#27344f' }), 0.6), { at: [0, 2.3, 0.04], cast: false }));
  g.add(at(ss, -2.4, 0.14, -2.9));
  // the low railing along the garden strip
  for (let i = 0; i < 40; i++) g.add(M(cyl(0.02, 0.8, 6), matte('#2a2a32', 0.5), { at: [-9 + i * 0.46, 0.54, -4.7] }));
  g.add(M(cyl(0.025, 18.4, 6), matte('#2a2a32', 0.5), { at: [0, 0.94, -4.7], rot: [0, 0, Math.PI / 2] }));
  // houses across the street (behind the flight 2 camera, in view in flight 5)
  const across = new THREE.Group();
  let ax = -26;
  const COLS = ['#d9a85a', '#c4664e', '#e7d28e', '#9fb7a0', '#d98c6a', '#b8c4cf'];
  while (ax < 26) {
    const w = 4 + r() * 3, h = 9 + r() * 3, col = COLS[Math.floor(r() * COLS.length)];
    const hs = G(M(new THREE.BoxGeometry(w, h, 4), matte(col, 0.85), { at: [0, h / 2, 0] }));
    for (let f = 0; f < 3; f++) for (let i = 0; i < Math.round(w / 1.6); i++) hs.add(M(new THREE.PlaneGeometry(0.8, 1.3), matte(r() < 0.3 ? '#f6d892' : '#40506a', 0.4), { at: [-w / 2 + 0.9 + i * 1.6, 1.8 + f * 3, -2.01], rot: [0, Math.PI, 0] }));
    at(hs, ax + w / 2, 0, 13);
    across.add(hs);
    ax += w;
  }
  g.add(across);

  // ---- behind the medal window: a little room with the two cases on a desk ----
  const room = new THREE.Group();
  const RX = HOLES[0].x, RZ = FZ - WT;
  room.add(M(new THREE.BoxGeometry(4, 3.2, 0.1), matte('#b9c4b4', 0.9), { at: [RX, 1.6, RZ - 2.4] }));
  for (const s of [-1, 1]) room.add(M(new THREE.BoxGeometry(0.1, 3.2, 2.4), matte('#b9c4b4', 0.9), { at: [RX + s * 2, 1.6, RZ - 1.2] }));
  room.add(M(new THREE.PlaneGeometry(4, 2.4), F.wood('#8a5a34', 311), { rot: [-Math.PI / 2, 0, 0], at: [RX, 0.02, RZ - 1.2] }));
  const bc = F.bookcase({ w: 1.6, h: 2.2, seed: 7 });
  bc.position.set(RX + 0.6, 0, RZ - 2.35);
  room.add(bc);
  const dsk = F.desk({ w: 1.3, d: 0.6, h: 0.78 });
  dsk.position.set(RX, 0, RZ - 0.55);
  dsk.rotation.y = Math.PI;
  room.add(dsk);
  const cases = [medalCase('#7a2a2e'), medalCase('#2a3a5a')];
  const CASE_AT = [[RX - 0.22, 0.78, RZ - 0.42], [RX + 0.22, 0.78, RZ - 0.42]];
  cases.forEach((c, i) => { at(c, ...CASE_AT[i], i ? -0.15 : 0.15); c.scale.setScalar(1.7); room.add(c); const md = makeMedal({ r: 0.05 }); md.rotation.x = -Math.PI / 2 + 0.95; md.position.copy(c.userData.bed).add(new THREE.Vector3(0, 0.01, 0)); c.add(md); });
  room.add(at(F.bankersLamp(), RX - 0.5, 0.78, RZ - 0.75, 0.6), at(F.paperStack({ w: 0.25, d: 0.3, h: 0.05, seed: 3 }), RX + 0.5, 0.78, RZ - 0.6, -0.2));
  const rl = new THREE.PointLight('#ffe2b0', 2.2, 4, 2);
  rl.position.set(RX, 2.2, RZ - 0.9);
  room.add(rl);
  g.add(room);
  const mw = F.sashWindow({ w: HOLES[0].w, sill: HOLES[0].y0, top: HOLES[0].y1, blind: HOLES[0].y1 - 0.05, wall: WT, color: TRIM, curtain: '#2f5a4a', rows: 1, cols: 1 });
  mw.position.set(RX, 0, FZ - WT);
  mw.rotation.y = Math.PI; // its room face looks into the room, at -z
  g.add(mw);
  // hmm: the sash window's glass and bars sit inside the wall; seen from the street it reads as a window either way

  // ---- the room we look out of in flight 5 (first floor), and its window ----
  const up = new THREE.Group(), UX = HOLES[1].x, UY = FL;
  up.add(M(new THREE.PlaneGeometry(6, 4), F.wood('#7a4a2e', 321), { rot: [-Math.PI / 2, 0, 0], at: [UX, UY + 0.01, FZ - WT - 2] }));
  for (const s of [-1, 1]) up.add(M(new THREE.BoxGeometry(0.1, 3.2, 4), matte('#c9c0a8', 0.9), { at: [UX + s * 2.6, UY + 1.6, FZ - WT - 2] }));
  up.add(M(new THREE.BoxGeometry(5.4, 0.1, 4), matte('#e2dccb', 0.9), { at: [UX, UY + 3.2, FZ - WT - 2] }));
  const uw = F.sashWindow({ w: HOLES[1].w, sill: HOLES[1].y0 - UY, top: HOLES[1].y1 - UY, blind: HOLES[1].y1 - UY - 0.05, wall: WT, color: TRIM, curtain: '#6e3632', rows: 1, cols: 1 });
  uw.position.set(UX, UY, FZ - WT);
  uw.rotation.y = Math.PI;
  up.add(uw);
  up.add(at(F.radiator({ w: 1.2 }), UX, UY, FZ - WT - 0.12, Math.PI));
  const plant = G(M(lathe([[0, 0], [0.07, 0], [0.095, 0.14], [0.1, 0.16], [0, 0.15]], 16), paint('#b5633c', { roughness: 0.5 })));
  for (let i = 0; i < 10; i++) plant.add(M(new THREE.SphereGeometry(0.05 + r() * 0.03, 8, 6), matte(['#4f7a3c', '#6a8f45'][i % 2], 0.8), { at: [(r() - 0.5) * 0.15, 0.2 + r() * 0.12, (r() - 0.5) * 0.15] }));
  up.add(at(plant, UX + 0.5, HOLES[1].y0 + 0.02, FZ - WT - 0.1));
  g.add(up);

  // ---- the column: two files of six, marching left to right along the far side of the street ----
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  for (let i = 0; i < 12; i++) {
    const row = Math.floor(i / 2), z = 1.3 + (i % 2) * 1.0;
    const m = add('m' + i, SOLDIER, { at: [-9 - row * 1.5, 0, z], yaw: Math.PI / 2, face: 'stern', idle: 0 });
    m.at(CUT.s5 - 2).stand({ at: [-1.6 - row * 1.5, 0, z], yaw: Math.PI / 2 }).then.walkTo([18 - row * 1.5, 0, z], { speed: 1.5 });
  }
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step' && e.t > CUT.s5 - 0.5 && e.t < CUT.s6 + 0.3) dust.burst(e.t, [e.pos[0], 0.05, e.pos[2]], { count: 2, size: 0.25, color: '#b9ae9e', life: 0.5, spread: 0.15, opacity: 0.25, seed: Math.round(e.t * 100) + e.pos[2] * 10 });
  timed.push((t) => dust.update(t));

  const shots = [
    { name: 'street: April 1940, the institute; the two medals behind a window', from: CUT.s2, to: CUT.s3, in: 'whip', dir: 1, mood: SUN, shadow: 16, band: 0.03,
      T: [CUT.s2, W.y1940 + 0.2, W.physicists + 0.2, W.laue, W.franck + 0.3, W.institute - 0.3, CUT.s3],
      pos: [[-4.5, 1.9, 9.5], [-2.0, 2.2, 7.0], [1.8, 1.6, -0.5], [RX, 1.42, -4.35], [RX + 0.05, 1.4, -4.5], [1.9, 2.0, 1.0], [1.0, 2.6, 6.0]],
      look: [[0.0, 4.2, -6], [0.3, 3.8, -6], [RX, 1.1, -6.5], [RX, 0.9, RZ - 0.4], [RX, 0.9, RZ - 0.4], [0.4, 3.4, -6], [0.0, 3.8, -6]],
      fov: [36, 36, 33, 30, 30, 36, 38], focus: [16, 14, 6.5, 2.5, 2.4, 7.5, 12.2], K: [30, 30, 35, 45, 45, 30, 28] },
    { name: 'street: from the room with the medals, soldiers march past outside the window', from: CUT.s5, to: CUT.s6, in: 'whip', dir: -1, mood: SUN, shadow: 18, band: 0.03,
      T: [CUT.s5, CUT.s6],
      pos: [[RX - 0.25, 1.5, RZ - 2.05], [RX - 0.1, 1.45, RZ - 1.8]],
      look: [[RX + 0.2, 1.0, 2.0], [RX + 0.45, 1.0, 2.0]],
      fov: [36, 35], focus: [9.8, 9.5], K: 28 },
  ];
  const labels = [
    ['APRIL 1940', { at: [-1.5, 6.2, -5.5], from: W.april, to: W.physicists + 0.4, size: 0.06, rim: '#f6c35a' }],
    ['MAX VON LAUE', { at: [CASE_AT[0][0] + 0.05, CASE_AT[0][1] + 0.42, CASE_AT[0][2] + 0.4], from: W.laue - 0.05, to: W.institute - 0.4, size: 0.042 }],
    ['JAMES FRANCK', { at: [CASE_AT[1][0] - 0.05, CASE_AT[1][1] + 0.3, CASE_AT[1][2] + 0.4], from: W.franck - 0.05, to: W.institute - 0.4, size: 0.042 }],
    ["BOHR'S INSTITUTE", { at: [0, 5.2, -5.5], from: W.institute - 0.1, to: CUT.s3 - 0.02, size: 0.055, rim: '#f6c35a' }],
  ];
  function update(t) {
    const march = t >= CUT.s5 - 0.3 && t < CUT.s6 + 0.3;
    for (const rr of cast.roles) rr.actor.g.visible = march;
    for (const f of timed) f(t);
    if (march) cast.update(t);
  }
  return { g, update, shots, labels };
}
