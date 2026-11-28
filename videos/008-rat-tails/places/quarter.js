// 008 place: the FRENCH QUARTER of Hanoi, 1902, built as a diorama. A boulevard of villas; the near edge of the
// world is cut away to show the new brick sewer running under the street; one villa's bathroom is open like a
// dollhouse room, with its flush toilet.
//   flights 2 and 5 (street part; the sewer part is the place the rats breed in)   the boulevard and its rickshaw (1902, ruled by France), the flush toilet, down the cut
//                           face to the sewer, rats along the ledge, the nest at the pipe, up to the bathroom as a
//                           rat climbs out of the toilet, PLAGUE
// Local space: street along x, villa fronts at z = -4, the cut face at z = +4, the sewer's axis at y = -3, z = +4.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, signTex, pebbles, tufts, forestHill, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, smoke, glint } from '@kit/toy/fx.js';
import { makeRat, ratRun } from '@kit/toy/animals.js';
import { makeCast, makeStickman } from '@kit/actor';
import { FRENCHMAN, OFFICIAL, HUNTER, conicalHat, villa, streetLamp, streetTree, rickshaw, flag, pottedPalm, cobbleTex, brickTex, tileTex, wallTileTex, earthTex, plasterTex, posterTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const SUN = { ...sunAt(MOOD.GOLDEN, 28, 30), exposure: 0.86 };
const XT = 0; // the hero villa and its bathroom
const R = 1.3, SY = -3.0, SZ = 4; // the sewer: radius, axis height, axis z (the cut runs along its axis)
const LEDGE = { y: -3.35, z: 3.05 };
const RF = 0.62; // bathroom floor (above the villa's plinth)
const BATH = { x0: XT - 1.7, x1: XT + 1.7, z0: -4, z1: -6.9 };
const TOILET = [XT + 0.15, RF, -6.45];
const MOUTH = [XT + 0.15, -2.72, 2.86]; // the house drain where it opens into the sewer

// part 'street': the boulevard, the hero villa with its open bathroom (flights 2 and 5); part 'main': the new sewer under the
// street, cut open along its length (flight 3, the place the rats breed in). Same coordinates, two places.
export function buildQuarter(part = 'street') {
  const main = part === 'main';
  const g = new THREE.Group();
  const timed = [];
  // feet: the bathroom floor (RF) inside the open room, the pavements 12 cm up, the road at 0
  const groundAt = (x, z) => (Math.abs(x - XT) <= 1.7 && z <= -4 && z >= -6.9 ? RF : Math.abs(z) >= 2.6 ? 0.12 : 0);
  const cast = makeCast(g, { ground: groundAt });
  const rats = [];
  const mk = (o) => { const r = makeRat(o); r.g.userData.floats = true; g.add(r.g); rats.push(r); return r; };
  const L = (x) => [x, LEDGE.y, LEDGE.z];
  const runs = [];

  // ---- the ground: street, pavements, and the cut face ----
  const road = mapped(canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#b3a088'; c.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 1800; i++) { const v = 130 + r() * 60; c.fillStyle = `rgba(${v},${v - 14},${v - 30},0.35)`; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3); } for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(90,70,50,0.12)'; c.fillRect(0, 60 + i * 120 + r() * 20, w, 10); } }, { repeat: [16, 2] }), 0.9);
  g.add(M(new THREE.PlaneGeometry(90, 5.2), road, { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));
  const cob = cobbleTex('#9a8e86', 3);
  cob.wrapS = cob.wrapT = THREE.RepeatWrapping; cob.repeat.set(45, 1);
  for (const [z0, z1] of [[-4, -2.6], [2.6, 4]]) {
    g.add(M(new THREE.BoxGeometry(90, 0.12, z1 - z0), mapped(cob, 0.8), { at: [0, 0.06, (z0 + z1) / 2], cast: false }));
    g.add(M(new THREE.BoxGeometry(90, 0.13, 0.12), matte('#cfc6b8', 0.7), { at: [0, 0.065, z0 < 0 ? z1 : z0], cast: false })); // kerb
  }
  g.add(M(new THREE.PlaneGeometry(90, 40), mapped(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#7f8a54'; c.fillRect(0, 0, w, h); }), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.01, -24], cast: false }));
  // the cut face: earth above and below the sewer, the paving and gravel layers at the top
  const et = earthTex(5);
  et.wrapS = et.wrapT = THREE.RepeatWrapping; et.repeat.set(30, 1.3);
  const earth = mapped(et, 0.95);
  // street part: the road runs on toward the camera (no cut face, so the high shots do not show a slab of earth)
  if (!main) g.add(M(new THREE.BoxGeometry(90, 0.12, 60), matte('#a89c8c', 0.9), { at: [0, 0.06, 34], cast: false }));
  if (main) g.add(M(new THREE.PlaneGeometry(90, -SY - R - 0.25 - 0.2), earth, { at: [0, (-0.2 + SY + R + 0.25) / 2, SZ], cast: false }));
  if (main) g.add(M(new THREE.PlaneGeometry(90, 6.4 + SY - R - 0.25), earth, { at: [0, (-6.4 + SY - R - 0.25) / 2, SZ], cast: false }));
  g.add(M(new THREE.BoxGeometry(90, 0.2, 0.04), matte('#6a6058', 0.9), { at: [0, -0.1, SZ], cast: false }));
  // the tube's cut wall: a brick band above and below the opening
  const bt = brickTex('#a0583c', 2, 4);
  bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(60, 1);
  if (main) for (const y of [SY + R + 0.125, SY - R - 0.125]) g.add(M(new THREE.PlaneGeometry(90, 0.25), mapped(bt, 0.85), { at: [0, y, SZ + 0.005], cast: false }));
  // under the diorama: a dark table
  g.add(M(new THREE.PlaneGeometry(200, 60), matte('#3a3036', 0.9), { rot: [-Math.PI / 2, 0, 0], at: [0, -6.4, 30], cast: false }));
  g.add(M(new THREE.BoxGeometry(90, 0.3, 0.6), F_wood(), { at: [0, -6.25, SZ + 0.3] }));

  // ---- the sewer: the back half of a brick tube, a ledge, foul water, the house drain ----
  if (main) {
  const tubeT = brickTex('#9a5a40', 6, 8);
  tubeT.wrapS = tubeT.wrapT = THREE.RepeatWrapping; tubeT.repeat.set(4, 40);
  const tube = new THREE.CylinderGeometry(R, R, 90, 40, 1, true, Math.PI / 2, Math.PI);
  tube.rotateZ(Math.PI / 2);
  g.add(M(tube, new THREE.MeshStandardMaterial({ map: tubeT, roughness: 0.7, side: THREE.DoubleSide }), { at: [0, SY, SZ] }));
  const half = Math.sqrt(R * R - 0.95 * 0.95);
  const water = M(new THREE.PlaneGeometry(90, half), new THREE.MeshPhysicalMaterial({ color: '#4e5a3c', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.4 }), { rot: [-Math.PI / 2, 0, 0], at: [0, SY - 0.95, SZ - half / 2], cast: false });
  g.add(water);
  const lz = SZ - Math.sqrt(R * R - (LEDGE.y - SY) ** 2);
  g.add(M(new THREE.BoxGeometry(90, 0.22, LEDGE.z + 0.22 - lz), mapped(brickTex('#8a5040', 9, 2), 0.8), { at: [0, LEDGE.y - 0.11, (lz + LEDGE.z + 0.22) / 2] }));
  // floating muck: little dark blobs on the water
  const mr = rng(7);
  for (let i = 0; i < 40; i++) g.add(M(new THREE.SphereGeometry(0.06 + mr() * 0.08, 8, 5), matte(['#3a3424', '#5a4a30', '#2e3020'][i % 3], 0.9), { at: [-30 + mr() * 60, SY - 0.95, SZ - 0.1 - mr() * (half - 0.2)], scale: [1, 0.25, 1], cast: false }));
  // the drain from the house: a glazed pipe through the wall with an iron ring
  const drain = G(M(cyl(0.2, 0.5, 20), paint('#a8573a', { roughness: 0.45 }), { rot: [Math.PI / 2, 0, 0] }), M(new THREE.CircleGeometry(0.16, 20), matte('#120e10', 1), { at: [0, 0, 0.251], cast: false }), M(new THREE.TorusGeometry(0.2, 0.03, 8, 24), iron(0.4), { at: [0, 0, 0.24] }));
  at(drain, MOUTH[0], MOUTH[1], MOUTH[2] - 0.2);
  g.add(drain);
  // more drains along the sewer, and iron rungs to a manhole shaft
  for (const x of [-9, 8, 17]) { const d = drain.clone(); d.position.x = x; g.add(d); }
  for (let i = 0; i < 6; i++) g.add(M(new THREE.TorusGeometry(0.16, 0.02, 6, 12, Math.PI), iron(0.4), { at: [-4.5, -3.1 + i * 0.3, SZ - 1.18 + i * 0.02], rot: [0, 0, Math.PI] }));
  // the nest: rags and straw on the ledge by the drain
  const nest = G(M(new THREE.SphereGeometry(0.45, 14, 8, 0, TAU, 0, Math.PI / 2), matte('#8a7350', 0.95), { scale: [1, 0.35, 0.6], cast: false }));
  for (let i = 0; i < 12; i++) nest.add(M(cyl(0.008, 0.5, 4), matte('#c9a650', 0.8), { at: [(mr() - 0.5) * 0.7, 0.06 + mr() * 0.06, (mr() - 0.5) * 0.3], rot: [Math.PI / 2, mr() * TAU, 0.3], cast: false }));
  at(nest, MOUTH[0] - 0.9, LEDGE.y, LEDGE.z - 0.05);
  g.add(nest);

  }

  if (!main) {
  // ---- the villas ----
  const hero = villa({ w: 10, d: 8, h: 7, seed: 2, hole: [BATH.x0, BATH.x1], win: 4 });
  at(hero, XT, 0.12, -4);
  g.add(hero);
  g.add(at(villa({ w: 10, d: 8, h: 7.4, color: '#efd9a8', shutter: '#2f5a6a', seed: 5, win: 4 }), XT - 12.5, 0.12, -4));
  g.add(at(villa({ w: 9, d: 8, h: 6.6, color: '#e4cfb8', shutter: '#5a6a2f', roof: '#a85036', seed: 7, win: 3 }), XT + 12, 0.12, -4));
  g.add(at(villa({ w: 9, d: 8, h: 7, color: '#f0e2c4', shutter: '#2f6a4e', seed: 9, win: 3 }), XT + 23.5, 0.12, -4), at(villa({ w: 9, d: 8, h: 7, color: '#e9d2b0', shutter: '#6a2f2f', seed: 11, win: 3 }), XT - 24, 0.12, -4));
  // garden walls with iron railings between the villas
  for (const x of [XT - 6.25, XT + 6.0, XT + 17.75, XT - 18.25]) {
    g.add(M(rbox(2.4, 0.7, 0.3, 0.02), mapped(plasterTex('#d9c9a8', 12), 0.9), { at: [x, 0.47, -3.9] }));
    for (let i = 0; i < 12; i++) g.add(M(cyl(0.012, 0.9, 4), iron(0.4), { at: [x - 1.1 + i * 0.2, 1.25, -3.9], cast: false }));
    g.add(at(streetTree(7.5, Math.round(x)), x, 0, -6));
  }
  // the far town: rooftops, the cathedral's twin towers, a hill
  const far = new THREE.Group();
  g.add(far);
  const fr = rng(21);
  for (let i = 0; i < 26; i++) {
    const w = 4 + fr() * 6, h = 5 + fr() * 6, x = -50 + i * 4 + fr() * 2, z = -16 - fr() * 18;
    far.add(M(new THREE.BoxGeometry(w, h, 5), matte(['#d9c9a8', '#e6d2b0', '#cdb898', '#e0c8a8'][i % 4], 0.9), { at: [x, h / 2, z], cast: false }));
    const rf = new THREE.ConeGeometry(w * 0.78, 2, 4); rf.rotateY(Math.PI / 4); rf.scale(1, 1, 5 / w);
    far.add(M(rf, matte(['#a8573a', '#9a4a32', '#b8603e'][i % 3], 0.8), { at: [x, h + 1, z], cast: false }));
  }
  for (const s of [-1, 1]) {
    far.add(M(new THREE.BoxGeometry(4, 22, 4), matte('#9a9696', 0.9), { at: [-8 + s * 3.4, 11, -46], cast: false }));
    far.add(M(new THREE.ConeGeometry(2.9, 5, 4), matte('#6a6466', 0.85), { at: [-8 + s * 3.4, 24.5, -46], rot: [0, Math.PI / 4, 0], cast: false }));
  }
  far.add(M(new THREE.BoxGeometry(7, 15, 12), matte('#a39e9c', 0.9), { at: [-8, 7.5, -52], cast: false }));
  far.add(at(forestHill({ w: 160, h: 26, d: 60, trees: 8000, seed: 4, size: 0.5 }), 0, -2, -90));

  // ---- the bathroom (hero prop: the flush toilet) ----
  const bath = new THREE.Group();
  g.add(bath);
  const tt = tileTex('#efeae0', '#2f4a5a', 8);
  tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(2, 1.7);
  bath.add(M(new THREE.BoxGeometry(BATH.x1 - BATH.x0, 0.18, BATH.z0 - BATH.z1), mapped(tt, 0.3, { }), { at: [XT, RF - 0.09, (BATH.z0 + BATH.z1) / 2] }));
  const wt = wallTileTex('#f4f1ea');
  wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(3, 1.2);
  const tileM = new THREE.MeshPhysicalMaterial({ map: wt, roughness: 0.2, clearcoat: 0.7 }), paper = mapped(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#9fb8a4'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9d8c4'; for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < w; x += 64) { c.beginPath(); c.arc(x + 16, y + 16, 9, 0, TAU); c.fill(); } }, { repeat: [4, 2] }), 0.9);
  const RW = BATH.x1 - BATH.x0, RD = BATH.z0 - BATH.z1, RH = 2.7;
  for (const [mat, y0, y1] of [[tileM, RF, RF + 1.3], [paper, RF + 1.3, RF + RH]]) {
    bath.add(M(new THREE.PlaneGeometry(RW, y1 - y0), mat, { at: [XT, (y0 + y1) / 2, BATH.z1 + 0.01], cast: false }));
    for (const s of [-1, 1]) bath.add(M(new THREE.PlaneGeometry(RD, y1 - y0), mat, { at: [XT + s * (RW / 2 - 0.01), (y0 + y1) / 2, (BATH.z0 + BATH.z1) / 2], rot: [0, -s * Math.PI / 2, 0], cast: false }));
  }
  bath.add(M(new THREE.BoxGeometry(RW, 0.06, 0.04), paint('#2f4a5a', { roughness: 0.3 }), { at: [XT, RF + 1.3, BATH.z1 + 0.03], cast: false }));
  bath.add(M(new THREE.BoxGeometry(RW, 0.2, RD), matte('#f0e8d6', 0.9), { at: [XT, RF + RH + 0.1, (BATH.z0 + BATH.z1) / 2] }));
  // the toilet: bowl, seat, lid, the high cistern on brackets, flush pipe, chain and handle, floor bolts
  const porc = paint('#f6f3ec', { roughness: 0.18 }), wood = paint('#6a3a22', { roughness: 0.35 });
  const toilet = new THREE.Group();
  at(toilet, ...TOILET);
  bath.add(toilet);
  toilet.add(M(lathe([[0.12, 0], [0.16, 0.02], [0.13, 0.12], [0.12, 0.22], [0.2, 0.36], [0.23, 0.41], [0.22, 0.43], [0.18, 0.42], [0.1, 0.25], [0, 0.22]], 32), porc, { scale: [1, 1, 1.22] }));
  toilet.add(M(new THREE.CircleGeometry(0.15, 24), new THREE.MeshPhysicalMaterial({ color: '#7fa4b0', roughness: 0.05, clearcoat: 1 }), { at: [0, 0.3, 0], rot: [-Math.PI / 2, 0, 0], scale: [1, 1.15, 1], cast: false }));
  const seat = M(new THREE.TorusGeometry(0.19, 0.035, 8, 28), wood, { at: [0, 0.445, 0.02], rot: [Math.PI / 2, 0, 0], scale: [1, 1.2, 0.55] });
  toilet.add(seat);
  const lidG = new THREE.Group();
  lidG.position.set(0, 0.46, -0.2);
  lidG.rotation.x = -1.35;
  lidG.add(M(new THREE.CylinderGeometry(0.21, 0.21, 0.03, 28), wood, { at: [0, 0, 0.22], scale: [1, 1, 1.15] }));
  toilet.add(lidG);
  for (const s of [-1, 1]) toilet.add(M(cyl(0.015, 0.05, 8), brass(0.2), { at: [s * 0.09, 0.46, -0.2], rot: [0, 0, Math.PI / 2] }), M(new THREE.SphereGeometry(0.018, 8, 6), brass(0.25), { at: [s * 0.14, 0.01, 0.12] }));
  const cis = new THREE.Group();
  cis.position.set(0, 2.25, -0.32);
  toilet.add(cis);
  cis.add(M(rbox(0.55, 0.3, 0.24, 0.04), paint('#2f5a4a', { roughness: 0.25 }), { at: [0, 0, 0] }));
  cis.add(M(rbox(0.6, 0.04, 0.27, 0.01), brass(0.2), { at: [0, 0.16, 0] }), M(rbox(0.6, 0.03, 0.27, 0.01), brass(0.2), { at: [0, -0.16, 0] }));
  for (const s of [-1, 1]) cis.add(M(pipe([[s * 0.2, -0.16, -0.08], [s * 0.2, -0.32, -0.1], [s * 0.2, -0.35, -0.13]], 0.016, 6, 10), iron(0.4)), M(rbox(0.04, 0.12, 0.08, 0.01), iron(0.4), { at: [s * 0.2, -0.3, -0.1] }));
  toilet.add(M(pipe([[-0.12, 2.1, -0.32], [-0.12, 1.0, -0.3], [-0.1, 0.5, -0.24], [-0.05, 0.36, -0.15]], 0.025, 8, 30), brass(0.22)));
  const CH = [0.22, 2.08, -0.25], chain = new THREE.Group();
  chain.position.set(...CH);
  toilet.add(chain);
  for (let i = 0; i < 12; i++) chain.add(M(new THREE.TorusGeometry(0.014, 0.004, 4, 8), brass(0.25), { at: [0, -i * 0.045, 0], rot: [0, (i % 2) * Math.PI / 2, 0], cast: false }));
  const handle = M(lathe([[0, 0], [0.025, 0.01], [0.03, 0.06], [0.02, 0.1], [0, 0.11]], 14), porc, { at: [0, -0.62, 0] });
  chain.add(handle);
  // the rest of the bathroom: basin on a pedestal with brass taps and a mirror, a clawfoot bath, towel rail, a window
  const basinG = G(M(lathe([[0.08, 0], [0.1, 0.05], [0.07, 0.6], [0.1, 0.72], [0.28, 0.78], [0.3, 0.84], [0.2, 0.82], [0, 0.78]], 28), porc, { scale: [1, 1, 0.8] }));
  for (const s of [-1, 1]) basinG.add(M(lathe([[0.012, 0], [0.012, 0.08], [0.03, 0.1], [0, 0.11]], 10), brass(0.15), { at: [s * 0.1, 0.84, -0.17] }));
  at(basinG, XT + 1.1, RF, BATH.z1 + 0.32);
  bath.add(basinG);
  bath.add(M(new THREE.CircleGeometry(0.3, 28), new THREE.MeshPhysicalMaterial({ color: '#cfe0e6', roughness: 0.02, metalness: 0.9 }), { at: [XT + 1.1, RF + 1.75, BATH.z1 + 0.03], scale: [0.8, 1.1, 1], cast: false }), M(new THREE.TorusGeometry(0.3, 0.03, 8, 28), brass(0.2), { at: [XT + 1.1, RF + 1.75, BATH.z1 + 0.04], scale: [0.8, 1.1, 1] }));
  const tub = G(M(new THREE.CapsuleGeometry(0.36, 0.9, 6, 20), porc, { at: [0, 0.48, 0], rot: [0, 0, Math.PI / 2], scale: [1, 1, 0.85] }));
  tub.add(M(new THREE.PlaneGeometry(1.4, 0.5), new THREE.MeshPhysicalMaterial({ color: '#9fc4d0', roughness: 0.05, clearcoat: 1 }), { at: [0, 0.7, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) tub.add(M(new THREE.SphereGeometry(0.06, 10, 8), brass(0.2), { at: [sx * 0.55, 0.06, sz * 0.2] }));
  tub.add(M(pipe([[0.75, 0.6, 0], [0.82, 0.85, 0], [0.72, 0.9, 0]], 0.02, 6, 10), brass(0.15)));
  at(tub, XT - 0.95, RF, BATH.z1 + 0.65, 0);
  bath.add(tub);
  bath.add(M(cyl(0.015, 0.7, 8), brass(0.2), { at: [XT - 1.66, RF + 1.1, -5.4], rot: [Math.PI / 2, 0, 0] }), M(rbox(0.04, 0.55, 0.45, 0.01), paint('#c44140', { roughness: 0.8, clearcoat: 0 }), { at: [XT - 1.64, RF + 0.85, -5.4] }));
  bath.add(M(new THREE.PlaneGeometry(0.7, 0.9), glow('#fbe7bf', 1.3), { at: [XT - 0.95, RF + 2.1, BATH.z1 + 0.012], cast: false }), M(rbox(0.8, 1.0, 0.04, 0.01), paint('#f6f0e0', { roughness: 0.4 }), { at: [XT - 0.95, RF + 2.1, BATH.z1 + 0.005] }));
  bath.add(at(pottedPalm(0.7, 9), XT + 1.4, RF, -4.5));
  const bl = new THREE.PointLight('#fff0d6', 2.5, 5, 2);
  bl.position.set(XT, RF + 2.6, -5.2);
  bath.add(bl);

  // ---- street furniture: lamps, a flag, a Morris column with posters, a bench, the street sign ----
  for (const x of [-15, -5, 5, 15]) g.add(at(streetLamp(3.6, false), x, 0.12, -3.0));
  for (const x of [-10, 10]) g.add(at(streetLamp(3.6, false), x, 0.12, 3.3));
  const fl = flag({ h: 5.5, w: 1.6 });
  at(fl, XT + 3.6, 0.12, -3.3, -0.3);
  g.add(fl);
  const morris = G(M(cyl(0.55, 2.6, 24), mapped(canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#e6d6b0'; c.fillRect(0, 0, w, h); const cols = ['#a3322e', '#2f4a5a', '#d9a640', '#4a6a3a']; for (let i = 0; i < 6; i++) { c.fillStyle = cols[i % 4]; c.fillRect(i * 86 + 6, 20 + (i % 2) * 20, 74, 180); c.fillStyle = '#f6efdc'; c.fillRect(i * 86 + 14, 40 + (i % 2) * 20, 58, 20); } }), 0.8), { at: [0, 1.3 + 0.2, 0] }), M(cyl(0.62, 0.2, 24), paint('#2f4a3a', { roughness: 0.3 }), { at: [0, 0.1, 0] }), M(lathe([[0.66, 0], [0.6, 0.25], [0.3, 0.5], [0, 0.62]], 24), paint('#2f4a3a', { roughness: 0.3 }), { at: [0, 2.8, 0] }), M(new THREE.SphereGeometry(0.08, 10, 8), brass(0.2), { at: [0, 3.45, 0] }));
  g.add(at(morris, XT - 8.5, 0.12, -3.1));
  const bench = G(M(rbox(1.6, 0.06, 0.4, 0.015), paint('#2f5a4a', { roughness: 0.4 }), { at: [0, 0.45, 0] }), M(rbox(1.6, 0.35, 0.04, 0.015), paint('#2f5a4a', { roughness: 0.4 }), { at: [0, 0.72, -0.18] }));
  for (const s of [-1, 1]) bench.add(M(rbox(0.06, 0.45, 0.4, 0.01), iron(0.4), { at: [s * 0.7, 0.22, 0] }));
  g.add(at(bench, XT + 3.2, 0.12, -3.2));
  const sign = G(M(cyl(0.04, 2.6, 8), iron(0.4), { at: [0, 1.3, 0] }), M(new THREE.PlaneGeometry(1.4, 0.36), mapped(signTex(['RUE PAUL BERT'], { w: 512, h: 132, bg: '#1f3a6a', fg: '#f4f1e8', border: '#f4f1e8' }), 0.5), { at: [0, 2.45, 0.05], cast: false }));
  g.add(at(sign, XT + 9.0, 0.12, 3.0, 0.1));
  for (const x of [-3, 4.4, 11.5]) g.add(at(pottedPalm(1.1, Math.round(x + 20)), x, 0.12, -3.5));
  g.add(pebbles([-30, -2.5, 30, 2.5], 1500, 5, ['#8a7a68', '#9a8a76', '#7a6a5a', '#a89880']), tufts([-40, -12, 40, -5], 2500, 6));

  // ---- the people: a rickshaw goes by with a French passenger; the man in the bathroom ----
  const puller = cast.add('puller', makeStickman(HUNTER[2]), { at: [-5, 0, -1.6], yaw: Math.PI / 2 });
  conicalHat(puller.actor);
  puller.at(CUT.s2 - 0.5).runTo([36, 0, -1.6], { speed: 3.2 });
  const rick = rickshaw();
  g.add(rick);
  const pcast = makeCast(rick); // the passenger rides in the rickshaw's own space
  const pas = pcast.add('passenger', makeStickman(OFFICIAL), { at: [0, 1.07, -0.05], yaw: 0, face: 'smug' });
  pas.at(-10).sit({ seat: 0.05, feetY: -0.45, feet: 0.42, lean: -0.05 });
  pas.at(-10).lookAt([3, 1.6, 1]);
  const SH = [0.36, 0.75]; // shaft ends, in the puller's hands
  puller.at(-10).reach((t) => { const r = puller.rootAt(t); return [r.x - 0.1, SH[1], r.z + SH[0]]; }, { hand: 'L', hold: Infinity, grip: true });
  puller.at(-10).reach((t) => { const r = puller.rootAt(t); return [r.x - 0.1, SH[1], r.z - SH[0]]; }, { hand: 'R', hold: Infinity, grip: true });
  timed.push((t) => {
    const r = puller.rootAt(t);
    rick.position.set(r.x - 1.95, 0, r.z);
    rick.rotation.y = Math.PI / 2;
    // the wheels roll
    const turn = (r.x + 5) / 0.62;
    rick.children.slice(0, 2).forEach((w) => { w.rotation.x = turn; });
    pcast.update(t);
  });
  const man = cast.add('man', makeStickman(FRENCHMAN), { at: [XT + 0.85, RF, -5.85], yaw: -0.5, face: 'calm' });
  man.at(-10).lookAt([XT + 2, 1.6, 2]);
  const lever = { t: 0 };
  man.at(W.flush - 0.35).pullLever(() => [TOILET[0] + CH[0], TOILET[1] + CH[1] - 0.66, TOILET[2] + CH[2]], { hand: 'R', dir: [0, -1, 0], dist: 0.16, dur: 0.3, hold: 0.4 });
  man.at(W.flush - 0.35).lookAt([XT + 2.2, 1.7, 2.6], { dur: 1.4 }).face('smug');
  man.at(W.toilets + 0.6).lookAt([XT + 2, 1.6, 2]).face('smug');
  man.at(W.toilets2 + 0.05).flinch(0.6).lookAt(() => [TOILET[0] + 0.1, RF + 0.2, TOILET[2] + 1.3], { dur: 2.4 });
  man.at(W.toilets2 + 0.6).walkTo([XT + 0.95, RF, -5.25], { speed: 1.2, yaw: -0.9 }).then.gasp(1.0);
  man.at(W.plague - 0.2).face('shock');
  // the chain follows his pull
  timed.push((t) => {
    const k = Math.max(0, Math.min(1, (t - (W.flush - 0.05)) / 0.3)) * Math.max(0, Math.min(1, (W.flush + 0.75 - t) / 0.25));
    chain.position.y = CH[1] - 0.16 * k;
    chain.rotation.z = 0.06 * Math.sin(t * 5) * Math.exp(-Math.max(0, t - W.flush - 0.7));
  });
  // the flush: a swirl of spray in the bowl
  const spray = puffs();
  g.add(spray.g);
  for (let i = 0; i < 4; i++) spray.burst(W.flush + 0.15 + i * 0.12, [TOILET[0], RF + 0.42, TOILET[2]], { count: 5, size: 0.14, color: '#e6f2f6', life: 0.6, spread: 0.18, rise: 0.3, opacity: 0.6, seed: 30 + i });

  // ---- rats in the bathroom: a rat climbs out of the bowl, then another ----
  for (let i = 0; i < 2; i++) {
    const r = mk({ size: 0.32, seed: 80 + i });
    const tx = TOILET[0], tz = TOILET[2];
    runs.push({ r, path: [[tx, RF + 0.18, tz - 0.02], [tx, RF + 0.33, tz + 0.08], [tx + 0.02, RF + 0.47, tz + 0.24], [tx + 0.05, RF + 0.47, tz + 0.33], [tx + 0.2, RF, tz + 0.75], [tx - 0.3 + i * 0.7, RF, tz + 1.5 + i * 0.3]], t0: W.toilets2 - 0.25 + i * (W.homes - W.toilets2 + 0.2), speed: 1.1, before: 'hide' });
  }

  // ---- effects: smoke from a chimney, a glint on the brass, dust from the puller's feet ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.05, e.pos[2]], { count: 2, size: 0.22, color: '#c9b898', life: 0.5, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
  const chim = smoke({ at: [XT + 14, 9.8, -9], rate: 4, life: 5, rise: 1.1, drift: [0.5, 0.1], size: [0.5, 2.6], color: ['#e2dcdc', '#c4bec6'], opacity: 0.3, seed: 6 });
  g.add(chim.g);
  const stars = glint([{ at: [TOILET[0] - 0.12, 1.6, TOILET[2] - 0.3], size: 0.3, t0: W.flush - 0.5 }, { at: [XT + 1.0, RF + 0.95, BATH.z1 + 0.15], size: 0.25, t0: W.homes + 0.4 }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); spray.update(t); chim.update(t); stars.update(t); fl.userData.update(t); });

  }

  if (main) {
  // ---- the sewer's rats: a stream along the ledge toward the drain; two climb into the drain; the nest's young ----
  const fr2 = rng(33);
  for (let i = 0; i < 9; i++) {
    const r = mk({ size: 0.36, seed: 40 + i, fur: ['#7f7477', '#6e6468', '#8a7c76'][i % 3] });
    const x0 = -4.5 - i * 0.35 - fr2() * 0.2, x1 = MOUTH[0] - 2.4 + i * 0.28;
    runs.push({ r, path: [L(x0), [x1, LEDGE.y, LEDGE.z - (i % 2) * 0.22]], t0: CUT.q2 + 0.1 + i * 0.1, speed: 2.0 + fr2() * 0.5 });
  }
  // two of them go up into the drain
  for (let i = 0; i < 2; i++) {
    const r = mk({ size: 0.36, seed: 60 + i });
    runs.push({ r, path: [L(MOUTH[0] + 1.7 + i * 0.8), L(MOUTH[0] + 0.15), [MOUTH[0], MOUTH[1] - 0.2, MOUTH[2] + 0.12], [MOUTH[0], MOUTH[1] - 0.15, MOUTH[2] - 0.5]], t0: W.climbed - 1.0 + i * 0.35, speed: 1.8, after: 'hide' });
  }
  // the young: they crawl out of the nest on "bred"
  for (let i = 0; i < 5; i++) {
    const r = mk({ size: 0.25, seed: 70 + i, fur: '#9a8e88' });
    const a = -0.6 + i * 0.3;
    runs.push({ r, path: [[MOUTH[0] - 0.9 + Math.cos(a) * 0.05, LEDGE.y + 0.05, LEDGE.z - 0.1], [MOUTH[0] - 0.9 + Math.sin(a) * 0.55 + 0.1, LEDGE.y, LEDGE.z + Math.cos(a) * 0.05]], t0: W.bred + i * 0.12, speed: 0.6, before: 'hide' });
  }
  }
  timed.push((t) => {
    for (const o of runs) {
      if (o.before === 'hide' && t < o.t0) { o.r.g.visible = false; continue; }
      ratRun(o.r, t, { path: o.path, t0: o.t0, speed: o.speed, before: o.before || 'wait', after: o.after || 'wait' });
    }
  });

  // ---- the flights ----
  // street: A1 (CUT.s2-q2) one push down the line x = 0.3: the boulevard and the rickshaw crossing (1902, ruled by France),
  // then in over the street to the open bathroom (the flush); A2 (CUT.q3-s3) one push toward the same bathroom for the rat
  // that climbs out of the bowl. main: the sewer cut open, one push toward the cut face (the rats cross it along the ledge).
  const shots = main ? [
    { name: 'quarter sewer: rats along the ledge, the nest, the drain', from: CUT.q2, to: CUT.q3, in: 'cut', mood: SUN, shadow: 22,
      T: [CUT.q2, W.loved, W.bred, W.climbed, CUT.q3],
      pos: [[-1.4, -2.6, 11.8], [-1.25, -2.7, 11.0], [-1.0, -2.9, 10.2], [-0.8, -3.0, 9.5], [-0.7, -3.0, 9.1]],
      look: [[-1.3, -3.3, 3.0], [-1.2, -3.3, 3.0], [-0.95, -3.3, 3.0], [-0.65, -3.3, 3.0], [-0.55, -3.3, 3.0]],
      fov: [30, 29, 28, 27, 27], focus: [8.9, 8.1, 7.3, 6.6, 6.2], K: 55, pace: 'push', band: 0.05 },
  ] : [
    { name: 'quarter: the boulevard, a rickshaw, in to the flush toilet', from: CUT.s2, to: CUT.q2, in: 'cut', mood: SUN, shadow: 22,
      T: [CUT.s2, W.y1902, W.france, W.modern, W.flush, W.miles, CUT.q2],
      pos: [[0.6, 5.8, 24.5], [0.6, 5.2, 22.8], [0.5, 3.8, 18.0], [0.4, 2.5, 12.0], [0.3, 1.8, 6.4], [0.3, 1.75, 5.0], [0.3, 1.7, 4.4]],
      look: [[0, 2.8, -4], [0, 2.6, -4], [1.4, 2.4, -4.5], [0.3, 1.7, -5.2], [0.3, 1.3, -5.8], [0.4, 1.25, -5.8], [0.4, 1.25, -5.8]],
      fov: [40, 40, 38, 37, 37, 37, 37], focus: [29, 27, 22, 17.5, 12.3, 10.8, 10.2], K: 55, pace: 'push', band: 0.04 },
    { name: 'quarter: back in the bathroom, a rat out of the bowl, the plague', from: CUT.q3, to: CUT.s3, in: 'cut', mood: SUN, shadow: 22,
      T: [CUT.q3, W.toilets2, W.homes, W.plague, CUT.s3],
      pos: [[0.3, 1.9, 6.8], [0.3, 1.8, 5.5], [0.3, 1.75, 4.7], [0.3, 1.7, 4.1], [0.3, 1.7, 3.9]],
      look: [[0.4, 1.3, -5.9], [0.3, 1.2, -5.8], [0.5, 1.25, -5.7], [0.5, 1.3, -5.6], [0.5, 1.3, -5.6]],
      fov: [38, 37, 36, 36, 36], focus: [12.7, 11.4, 10.5, 9.9, 9.7], K: 55, pace: 'push', band: 0.05 },
  ];
  const labels = main ? [
    ['NEW SEWERS', { at: [-1.0, -1.3, 3.4], from: CUT.q2 + 0.1, to: W.bred - 0.3, size: 0.055 }],
  ] : [
    ['HANOI 1902', { at: [XT - 1, 7.0, -3], from: W.y1902, to: W.modern - 0.4, size: 0.06 }],
    ['RULED BY FRANCE', { at: [XT + 3.6, 6.6, -3.3], from: W.france - 0.1, to: W.modern - 0.1, size: 0.05, rim: '#7fa6f0' }],
    ['FLUSH TOILETS', { at: [TOILET[0] - 0.6, 2.9, TOILET[2] + 0.4], from: W.toilets, to: CUT.q2 - 0.05, size: 0.055, icon: 'tick' }],
    ['PLAGUE', { at: [TOILET[0] + 0.3, 1.6, TOILET[2] + 1.0], from: W.plague - 0.55, to: CUT.s3 - 0.05, size: 0.07, icon: 'x', rim: '#ff6b5a' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      cast.update(t);
      for (const f of timed) f(t);
    },
  };
}

function F_wood() { return mapped(canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#5a3a26'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(30,18,12,0.3)'; for (let y = 4; y < h; y += 9) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + 3); c.stroke(); } }, { repeat: [40, 1] }), 0.6); }
