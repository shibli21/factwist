// 053 place: the FRONT, 1915. A British trench running along x (floor at y = FL, walls at z = +-1), its sandbag parapet
// facing the enemy (-z), no man's land (mud, craters, wire), and the German line 31 m away: a ruined brick house with a
// sniper's steel loophole plate set in its front. The dummy head's groove board stands against the front wall at x = 0.
// Visits:
//   s1   the hook: the head rises up the groove at one steady speed (the loop's opening pose)
//   s2   1915, the Western Front: one push from over the British line across no man's land to the ruin
//   s4   x = -12: a soldier at a periscope; a bullet kicks dust off the parapet; nothing to see
//   s7   the trap: the head goes up, a soldier smokes its cigarette through a rubber tube
//   s8   from the ruin: the head looks alive; the sniper fires
//   s9   the head snaps back and drops; the officer gloats; Hesketh-Prichard lifts it off, smiling at the hole
//   s10  the reveal: the head in x-ray, two holes, the line through them, the periscope, and the line to the loophole
//   back the loop: back to the hook (loopBack); the place plays at t - LENGTH
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, crate, ladder, pebbles, tufts, signTex, rng, plankTex, pipe } from '@kit/toy/parts.js';
import { MOOD, sunAt, dir } from '@kit/toy/env.js';
import { puffs, smoke } from '@kit/toy/fx.js';
import { xray } from '@kit/toy/labels.js';
import { makeCast, makeStickman, ease, boxGround } from '@kit/actor';
import { loopBack } from '@kit/stage/flight.js';
import { TOMMY, TOMMY3, HP, OFFICER, mudTex, brickTex, dummyHead, grooveBoard, periscope, loopholePlate, wireFence, crater, deadTree, bagRow, mug, messTin, candleBottle } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LENGTH = CUT.end;
const FL = -1.7, ZF = -1.5, ZR = 1.5; // trench floor, front and rear walls
const HZ = ZF + 0.37; // the stick's z in its groove
const TS = W.fired + 0.04; // the bullet strikes
const SL = new THREE.Vector3(-3.0, 1.02, -31.6); // the loophole's slit
const PX = -12; // the periscope post (s4)

// the reveal's light: a dark blue cutaway with a cool key, so the x-ray and the gold line glow
const CUTAWAY = {
  sunDir: dir(30, 50), sun: '#dfe8ff', sunI: 1.6,
  top: '#0e1838', hor: '#3a5090', gnd: '#0c1022', glow: 0.4, disc: 0, envI: 0.9,
  haze: '#18234a', hazeD: 0.016, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.95, exposure: 1.05, sat: 1.08,
};

// ---- the head's height (centre), a pure function of t ----
const hookY = (t) => 0.43 + 0.17 * t; // the hook and the loop: one steady rise through frame 0
const UP = 0.95; // raised in the trap (s7 to the shot)
const DOWN = -0.1; // dropped: the stick's foot on the floor
function headY(t) {
  if (t < CUT.s4) return hookY(t);
  if (t < W.raised - 0.1) return 0.35;
  if (t < TS + 0.85) return 0.35 + (UP - 0.35) * ease((t - (W.raised - 0.1)) / 1.35);
  const u = Math.min(1, (t - (TS + 0.85)) / 0.42); // the drop down the groove: it falls faster and faster
  const bounce = t > TS + 1.27 ? 0.05 * Math.exp(-(t - TS - 1.27) * 9) * Math.abs(Math.sin((t - TS - 1.27) * 16)) : 0;
  return UP + (DOWN - UP) * u * u + bounce;
}
const tilt = (t) => (t < TS ? 0 : -0.55 * ease((t - TS) / 0.12) * (1 - 0.35 * ease((t - TS - 0.9) / 0.4))); // snapped back

export function buildFront() {
  const g = new THREE.Group(), timed = [];
  const r = rng(53);

  // ================= ground: the British side, no man's land, the German side =================
  const mud = mudTex(3, '#6e5c48', [40, 30]);
  g.add(M(new THREE.PlaneGeometry(240, 160), mapped(mud, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, ZF - 80], cast: false }));
  const mud2 = mudTex(4, '#6a5a44', [40, 12]);
  g.add(M(new THREE.PlaneGeometry(240, 60), mapped(mud2, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, ZR + 30], cast: false }));
  // the trench: walls revetted with planks and posts, a floor of duckboards over mud
  const revet = mapped(plankTex('#8a6a48', 21, 7, [40, 1]), 0.85);
  for (const [z, ry] of [[ZF, 0], [ZR, Math.PI]]) g.add(M(new THREE.PlaneGeometry(120, -FL), revet, { at: [0, FL / 2, z], rot: [0, ry, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(120, 2 * ZR), mapped(mudTex(7, '#4e4236', [30, 1]), 0.6), { rot: [-Math.PI / 2, 0, 0], at: [0, FL, 0], cast: false }));
  const post = matte('#5a4430', 0.9);
  for (let x = -40; x <= 40; x += 1.6) for (const z of [ZF + 0.06, ZR - 0.06]) g.add(M(rbox(0.12, -FL + 0.1, 0.1, 0.02), post, { at: [x + (z > 0 ? 0.8 : 0), FL / 2 + 0.05, z] }));
  // duckboards: slats on two runners, in lengths
  const slat = mapped(plankTex('#a08058', 9, 1), 0.8);
  for (let x = -38; x < 38; x += 2.4) {
    const d = new THREE.Group();
    for (const z of [-1.1, -0.4, 0.4, 1.1]) d.add(M(rbox(2.3, 0.06, 0.08, 0.01), post, { at: [0, 0.03, z] }));
    d.add(M(rbox(2.34, 0.01, 2.66, 0.003), matte('#3e3226', 0.95), { at: [0, 0.07, 0], cast: false })); // (the mud packed level under the slats)
    for (let k = 0; k < 12; k++) d.add(M(rbox(0.17, 0.03, 2.7, 0.008), slat, { at: [-1.1 + k * 0.2, 0.075, 0], rot: [0, (k % 3) * 0.01, 0] }));
    g.add(at(d, x, FL, 0.0));
  }
  // the parapet (front) and the parados (rear)
  g.add(at(bagRow(110, 3, 1, { scale: 1.0, depth: 2 }), 0, 0, ZF - 0.35));
  g.add(at(bagRow(110, 2, 2, { scale: 1.0, depth: 1 }), 0, 0, ZR + 0.3));
  // sandbags lining the trench wall here and there, in short stacks
  for (const x of [-7, -3.4, 3.6, 7.5, -15, -9.2]) g.add(at(bagRow(1.8, 4, 10 + x, { scale: 0.9 }), x, FL, ZF + 0.2));

  // ================= no man's land =================
  for (const [x, z, s] of [[-6, -9, 2.2], [5, -14, 2.8], [-9, -20, 1.8], [7, -21, 2.1], [12, -7, 2.4], [-16, -12, 2.6], [9, -28, 1.6], [-14, -27, 2.0], [-1.5, -17, 1.2]]) g.add(at(crater(s, x), x, 0, z));
  // wire: a low British belt, and the German belt in front of the ruin
  g.add(at(wireFence(9, 2.6, 1), -14, 0, -5.5), at(wireFence(9, 2.6, 2), -12, 0, -26.5));
  for (const [x, z, h] of [[-9, -15, 3.2], [8, -18, 4.5], [14, -25, 3.6], [-18, -22, 5], [6, -4.5, 2.4]]) g.add(at(deadTree(h, x), x, 0, z, x));
  // behind the British line: shattered trees, a broken farm wall, all seen over the parapet in the hook
  for (const [x, z, h] of [[-2.6, 6, 5.5], [1.9, 10, 7], [4.2, 5, 4.2], [-5.5, 12, 6.5], [0.4, 18, 8]]) g.add(at(deadTree(h, x + 30), x, 0, z, x));
  g.add(M(rbox(3.2, 2.2, 0.4, 0.02), new THREE.MeshStandardMaterial({ map: brickTex('#9a5a40', 77, 8), roughness: 0.85 }), { at: [-1.2, 1.1, 14] }), M(rbox(1.2, 1.2, 0.4, 0.02), new THREE.MeshStandardMaterial({ map: brickTex('#9a5a40', 78, 8), roughness: 0.85 }), { at: [0.8, 0.6, 14] }));
  // a broken cart wheel and a rusted helmet lying in the mud, posts and a picket, tufts and stones
  const wheel = G(M(new THREE.TorusGeometry(0.5, 0.05, 6, 20), matte('#5a4030'), { rot: [Math.PI / 2 - 0.2, 0, 0] }));
  for (let k = 0; k < 6; k++) wheel.add(M(rbox(0.04, 0.95, 0.04, 0.01), matte('#5a4030'), { rot: [Math.PI / 2 - 0.2, 0, (k * Math.PI) / 6] }));
  g.add(at(wheel, 3.8, 0.12, -11));
  for (let i = 0; i < 26; i++) { const x = -20 + r() * 40, z = -3 - r() * 26, h = 0.6 + r() * 0.6, rx = (r() - 0.5) * 0.5, rz = (r() - 0.5) * 0.5; if (Math.hypot(x + 1, z + 5.3) < 3 || Math.hypot(x + 2.7, z + 29) < 3) continue; g.add(M(cyl(0.04, h, 6), post, { at: [x, 0.3, z], rot: [rx, 0, rz] })); } // (none just in front of the hook's or the ruin's lens)
  g.add(pebbles([-30, -32, 30, -2], 1600, 5, ['#6b6260', '#7d7468', '#5a5250', '#8a8070']), tufts([-30, -32, 30, -2], 700, 9, null, ['#7a7a4a', '#6a6a40', '#8a8650']));
  g.add(pebbles([-30, 1.6, 30, 20], 900, 6, ['#6b6260', '#7d7468', '#5a5250']), tufts([-30, 2, 30, 30], 900, 11, null, ['#7d8a4e', '#6a7a44', '#8f9a5a']));

  // ================= the German line: a ruined house with the sniper's loophole plate =================
  const ruin = new THREE.Group();
  g.add(ruin);
  const bt = brickTex('#a06048', 31, 12, { soot: 0.5 }), bmat = new THREE.MeshStandardMaterial({ map: bt, roughness: 0.85 });
  const wall = (x, y, w, h, z = -33.2, ry = 0) => { const t = bt.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 2, h / 2); ruin.add(M(rbox(w, h, 0.45, 0.02), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }), { at: [x, y + h / 2, z], rot: [0, ry, 0] })); };
  // the front wall, broken: a jagged top built of steps, a gap where the plate is
  wall(-8.2, 0, 3.6, 3.4); wall(-6.0, 0, 1.0, 2.6); wall(-4.6, 0, 1.0, 1.9);
  wall(-1.4, 0, 1.2, 2.2); wall(0.2, 0, 2.0, 3.0); wall(2.1, 0, 1.8, 4.2); wall(3.6, 0, 1.2, 3.1);
  wall(-3.0, 1.9, 4.0, 0.6, -33.2); // a lintel left over the gap
  wall(-10.0, 0, 0.45, 3.0, -35.2, 0); wall(5.0, 0, 0.45, 3.4, -35.4, 0);
  ruin.add(M(rbox(4.2, 0.2, 0.4, 0.03), matte('#c9bfae', 0.8), { at: [2.4, 4.3, -33.2] })); // a stone string course
  // rubble heaps of brick and stone
  for (let i = 0; i < 70; i++) { const x = -10 + r() * 15, z = -32.2 - r() * 3; ruin.add(M(rbox(0.24, 0.1, 0.12, 0.01), i % 3 ? bmat : matte('#c9bfae', 0.85), { at: [x, 0.05, z], rot: [0, r() * 3, 0] })); }
  for (const [x, z, s] of [[-6.5, -32.3, 1.3], [1.5, -32.4, 1.1], [-0.2, -34.5, 1.6]]) ruin.add(M(new THREE.SphereGeometry(s, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), matte('#7a5a48', 0.95), { at: [x, 0, z], scale: [1.3, 0.45, 1] }));
  // broken roof beams leaning
  for (const [x, a] of [[-7, 0.7], [1.2, -0.6], [3.2, 0.5]]) ruin.add(M(rbox(0.18, 4.2, 0.18, 0.02), matte('#4a3628', 0.9), { at: [x, 1.6, -34.2], rot: [0.3, 0, a] }));
  // the sniper post: sandbags in the gap and the steel plate on them, facing the British line
  ruin.add(at(bagRow(2.6, 3, 41, { scale: 0.95, depth: 2 }), -3.0, 0, -31.7));
  const plate = loopholePlate();
  at(plate, SL.x - 0.05, 0.6, SL.z + 0.0);
  plate.rotation.y = 0.1;
  ruin.add(plate);
  // the German parapet behind and either side
  ruin.add(at(bagRow(60, 3, 42, { scale: 1.0, depth: 2 }), -6, 0, -36.5));
  for (const [x, z, h] of [[-14, -38, 6], [-4, -41, 7.5], [8, -39, 5.5], [16, -42, 6.5], [-22, -40, 5]]) ruin.add(at(deadTree(h, x + 40), x, 0, z, x));
  // far: low hills under haze, a ruined church tower, smoke from the guns
  for (let i = 0; i < 7; i++) g.add(M(new THREE.SphereGeometry(40, 18, 10), matte('#7c7a78', 1), { at: [-150 + i * 50, -24, -130 - (i % 2) * 20], scale: [1.6, 0.7, 1], cast: false }));
  g.add(M(rbox(4, 14, 4, 0.1), matte('#b8ad9c', 0.8), { at: [-26, 7, -80] }), M(rbox(4.6, 1, 4.6, 0.1), matte('#8a8070', 0.8), { at: [-26, 14.3, -80] }));
  for (let i = 0; i < 8; i++) g.add(M(new THREE.SphereGeometry(30, 16, 8), matte('#6f7a5a', 1), { at: [-120 + i * 35, -20, 55 + (i % 2) * 10], scale: [1.4, 0.8, 1], cast: false }));
  const smokes = [[-40, -90], [25, -110], [60, -70]].map(([x, z], i) => { const s = smoke({ at: [x, 2, z], rate: 2, life: 9, rise: 1.4, drift: [0.8, 0.1], size: [4, 14], color: ['#cfc8c4', '#a19a9a'], opacity: 0.32, seed: 3 + i }); g.add(s.g); return s; });
  const mist = [[-6, -8], [6, -16], [-12, -24], [10, -6], [0, -28]].map(([x, z], i) => { const s = smoke({ at: [x, 0.2, z], rate: 1.2, life: 10, rise: 0.04, drift: [0.35, 0], size: [3, 7], color: ['#e8e2e6', '#d6d0d8'], opacity: 0.2, seed: 20 + i, soft: true }); g.add(s.g); return s; });
  timed.push((t) => { smokes.forEach((s) => s.update(t)); mist.forEach((s) => s.update(t)); });

  // ================= trench dressing (round the board at x = 0 and the periscope at x = -12) =================
  const sign = M(new THREE.PlaneGeometry(0.9, 0.45), mapped(signTex(['SNIPER!', 'KEEP DOWN'], { w: 512, h: 256, bg: '#e9dfc4', fg: '#7a1e1a', border: '#3a2a24' }), 0.7), { at: [-1.9, -0.5, ZF + 0.07], rot: [0, 0, 0.04], cast: false });
  g.add(sign, M(rbox(0.06, 0.06, 0.04, 0.01), iron(), { at: [-1.9, -0.25, ZF + 0.06] }));
  g.add(at(ladder(2.2, 0.45, 8), 4.4, FL, ZF + 0.22, 0), at(ladder(2.2, 0.45, 8), -5.2, FL, ZF + 0.22, 0));
  for (const L of g.children.slice(-2)) L.rotation.x = -0.2;
  // rifles leaning on the parapet wall, an ammunition box, a water can, a brazier, a coil of wire, a lantern
  const leanRifle = (x, a) => G(M(cyl(0.014, 1.15, 8), paint('#2a2a30'), { at: [0, 0.57, 0] }), M(rbox(0.06, 0.42, 0.05, 0.015), paint('#8a5a32'), { at: [0, 0.2, 0.02] }));
  for (const [x, a] of [[1.4, 0.18], [1.6, 0.22], [-2.8, 0.2]]) { const q = leanRifle(x, a); at(q, x, FL, ZF + 0.2); q.rotation.x = -a; g.add(q); }
  const ammo = G(M(rbox(0.5, 0.26, 0.28, 0.02), paint('#5a6a3e', { roughness: 0.5 }), { at: [0, 0.13, 0] }), M(rbox(0.52, 0.04, 0.3, 0.01), paint('#4a5a32'), { at: [0, 0.27, 0] }), M(rbox(0.1, 0.03, 0.02, 0.005), brass(0.3), { at: [0, 0.2, 0.15] }));
  g.add(at(ammo, 2.3, FL + 0.09, ZR - 0.3, 0.2), at(ammo.clone(), 2.35, FL + 0.09 + 0.3, ZR - 0.32, -0.1), at(ammo.clone(), -2.6, FL + 0.09, ZR - 0.3, 0.1));
  const can = G(M(rbox(0.3, 0.42, 0.16, 0.03), paint('#3f5a3a', { roughness: 0.4 }), { at: [0, 0.21, 0] }), M(cyl(0.03, 0.05, 10), brass(0.3), { at: [0.08, 0.45, 0] }), M(new THREE.TorusGeometry(0.06, 0.012, 6, 12, Math.PI), steel(0.3), { at: [-0.04, 0.42, 0] }));
  g.add(at(can, -1.3, FL + 0.09, ZR - 0.25, 0.4));
  const brazier = G(M(cyl(0.2, 0.36, 14, 0.18), iron(), { at: [0, 0.36, 0] }), M(cyl(0.02, 0.3, 6), iron(), { at: [0.12, 0.12, 0.1] }), M(cyl(0.02, 0.3, 6), iron(), { at: [-0.12, 0.12, 0.1] }), M(cyl(0.02, 0.3, 6), iron(), { at: [0, 0.12, -0.15] }), M(cyl(0.18, 0.05, 12), glow('#ff7a3a', 1.6), { at: [0, 0.52, 0], cast: false }));
  g.add(at(brazier, 3.2, FL + 0.09, ZR - 0.35));
  const coil = M(new THREE.TorusGeometry(0.28, 0.07, 8, 20), matte('#4a4440', 0.6), { rot: [Math.PI / 2, 0, 0] });
  g.add(at(coil, -3.6, FL + 0.18, ZR - 0.35));
  g.add(at(mug('#cfc8b8'), 2.25, FL + 0.09 + 0.58, ZR - 0.3), at(messTin(), -2.55, FL + 0.09 + 0.28, ZR - 0.3, 0.3), at(candleBottle(), -2.75, FL + 0.09 + 0.28, ZR - 0.25));
  g.add(at(crate(0.5, 4, '#9a7a50'), 5.4, FL + 0.09, ZR - 0.35, 0.2), at(crate(0.45, 5, '#9a7a50'), PX - 1.8, FL + 0.09, ZR - 0.35, 0.3));
  for (const x of [PX + 2.2, PX - 3.2]) g.add(at(ammo.clone(), x, FL + 0.09, ZR - 0.3, 0.3));
  // the dugout entrance in the rear wall: a timber frame and a dark doorway
  const door = G(M(new THREE.PlaneGeometry(0.9, 1.5), matte('#120e0c', 1), { at: [0, 0.75, 0], cast: false }), M(rbox(0.14, 1.6, 0.14, 0.02), post, { at: [-0.52, 0.8, 0] }), M(rbox(0.14, 1.6, 0.14, 0.02), post, { at: [0.52, 0.8, 0] }), M(rbox(1.2, 0.16, 0.16, 0.02), post, { at: [0, 1.62, 0] }));
  g.add(at(door, 6.6, FL + 0.09, ZR - 0.03, Math.PI));

  // ================= the hero: the groove board, the stick, the dummy head =================
  const board = grooveBoard(2.05);
  at(board, 0, FL + 0.09, HZ - 0.07);
  g.add(board);
  const stickM = paint('#a07a4e', { roughness: 0.5 });
  const stick = G(M(cyl(0.028, 1.3, 10), stickM, { at: [0, -0.95, 0] }), M(cyl(0.05, 0.05, 12), iron(), { at: [0, -0.32, 0] }));
  stick.userData.floats = true; // (runs in the groove; held by the hands or the stop peg)
  g.add(stick);
  const head = dummyHead();
  head.userData.floats = true;
  head.userData.carried = true; // (handled: the hands may touch it)
  g.add(head);
  // the bullet's line: from the slit through the head to the periscope behind it
  const Hs = new THREE.Vector3(0, UP, HZ), Q = Hs.clone().add(new THREE.Vector3(0, 0.06, 0));
  const uL = SL.clone().sub(Q).normalize(), far = SL.distanceTo(Q);
  const s = Math.sqrt(head.userData.R ** 2 - 0.06 ** 2);
  const frontW = Q.clone().addScaledVector(uL, s), backW = Q.clone().addScaledVector(uL, -s);
  // holes in the head's own space (its pose at the moment of the shot: rotation y = pi, no tilt)
  const toLocal = (p) => { const v = p.clone().sub(Hs); return new THREE.Vector3(-v.x, v.y, -v.z); };
  const holeF = head.userData.addHole(toLocal(frontW)), holeB = head.userData.addHole(toLocal(backW));
  // the rubber tube: from the back of the head down the stick to the smoker's hand (rebuilt each frame)
  const tubeM = matte('#2a2222', 0.45);
  const tube = new THREE.Mesh(pipe([[0, 0, 0], [0, -0.5, 0], [0, -1, 0]], 0.012, 6, 8), tubeM);
  tube.castShadow = true;
  g.add(tube);

  // ================= the people =================
  const cast = makeCast(g, { ground: boxGround({ x: 0, z: 0, w: 120, d: 2 * ZR, top: FL + 0.09 }) });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const FY = FL + 0.09;
  // the man at the stick (the hook, the trap)
  const RAISE = [0.36, FY, ZF + 0.74], RY = -2.3;
  const tom = add('tommy', TOMMY, { at: RAISE, yaw: RY, face: 'calm' });
  const stickAt = (t, y) => [0.0, y, HZ + 0.04];
  // hands on the stick: they slide up it a little slower than it rises (both pure functions of t)
  const lowHand = (t) => (t < CUT.s4 ? -0.85 + 0.07 * t : headY(t) - 1.5);
  tom.at(-10).reach((t) => stickAt(t, lowHand(t)), { hand: 'R', hold: 10 + CUT.s2 + 0.5 });
  tom.at(-10).reach((t) => stickAt(t, lowHand(t) + 0.24), { hand: 'L', hold: 10 + CUT.s2 + 0.5 });
  tom.at(-10).lookAt((t) => [0, headY(t) - 0.1, HZ], { dur: 10 + CUT.s2 + 0.5 }).face('think');
  // the trap: he raises the head, then smokes through the tube
  const TUBE_END = [0.22, -0.24, ZF + 0.57];
  const tubeEnd = (t) => {
    const k = ease((t - (W.man - 0.15)) / 0.45), drop = ease((t - TS) / 0.35);
    const lie = [0.18, FY + 0.03, ZF + 0.55];
    const p = lie.map((v, i) => v + (TUBE_END[i] - v) * k);
    return p.map((v, i) => v + (lie[i] - v) * drop);
  };
  tom.at(CUT.s7 - 1).reach((t) => stickAt(t, lowHand(t)), { hand: 'R', hold: W.man - 0.2 - (CUT.s7 - 1) });
  tom.at(CUT.s7 - 1).reach((t) => stickAt(t, lowHand(t) + 0.24), { hand: 'L', hold: W.man - 0.15 - (CUT.s7 - 1) });
  tom.at(CUT.s7 - 1).lookAt((t) => [0, headY(t), HZ], { dur: W.smoked - CUT.s7 + 0.6 }).face('calm');
  tom.at(W.man - 0.15).reach(tubeEnd, { hand: 'R', hold: TS - W.man + 0.15 });
  tom.at(W.smoked).face('whistle', 0.5);
  tom.at(W.cigarette + 0.35).face('whistle', 0.5);
  tom.at(W.mouth + 0.3).face('whistle', 0.5).lookAt([-3.5, 0.0, 0.6], { dur: 1.4 });
  tom.at(W.tube + 0.2).face('smug');
  tom.at(TS).flinch(0.6).face('shock');
  tom.at(TS + 0.9).lookAt([0, -0.3, HZ], { dur: 1.6 });
  tom.at(W.dropped + 0.3).walkTo([-0.55, FY, 1.05], { yaw: -1.3 }).then.face('worried'); // (toward us, out of Hesketh-Prichard's way)
  // Hesketh-Prichard: watches the trap, then lifts the shot head off and turns its face to us
  const HP1 = [1.45, FY, -0.45];
  const hp = add('hp', HP, { at: HP1, yaw: -1.75, face: 'calm' });
  hp.at(CUT.s7 - 1).lookAt((t) => [0, headY(t), HZ], { dur: 7 });
  hp.at(W.groove).face('smug');
  hp.at(TS).face('wide', 1.2);
  hp.at(TS + 1.5).lookAt([-3.6, -0.15, 0.8], { dur: 3 }).face('think');
  const HP2 = [0.22, FY, ZF + 0.68], HPF = -1.2; // (HPF: he turns to face the camera with the head)
  hp.at(W.there - 0.9).walkTo(HP2, { yaw: -2.3 });
  // he takes the head off the stick (both hands on its sides) and holds it up, face toward the camera (-x)
  const LIFT0 = W.pulled - 0.05, LIFT1 = W.down + 0.25, TURN1 = W.smiling + 0.15;
  const held = (t) => {
    const k = ease((t - LIFT0) / (LIFT1 - LIFT0));
    const a = [0, DOWN, HZ], b = [HP2[0] + Math.sin(HPF) * 0.46, FY + 0.55, HP2[2] + Math.cos(HPF) * 0.46];
    return a.map((v, i) => v + (b[i] - v) * k);
  };
  const headYaw = (t) => Math.PI + (HPF + 2 * Math.PI - Math.PI) * ease((t - LIFT1 + 0.1) / (TURN1 - LIFT1 + 0.1));
  // his hands grip the head on either side along his own shoulder line (he turns from the board to the camera)
  const hpYaw = (t) => -2.3 + (HPF + 2.3) * ease((t - (W.down + 0.2)) / 0.6);
  const side = (t, sgn) => { const p = held(t), y = hpYaw(t), rx = -Math.cos(y), rz = Math.sin(y); return [p[0] - sgn * rx * 0.25, p[1] - 0.03, Math.max(HZ - 0.02, p[2] - sgn * rz * 0.25)]; }; // (never behind the board)
  hp.at(W.pulled - 0.75).reach((t) => side(t, 1), { hand: 'L', in: 0.35 });
  hp.at(W.pulled - 0.75).reach((t) => side(t, -1), { hand: 'R', in: 0.35 });
  hp.at(W.pulled - 0.4).lookAt((t) => held(t), { dur: 1.6 });
  hp.at(W.down + 0.2).turnTo(HPF, { dur: 0.6 });
  hp.at(W.smiling - 0.1).face('happy').lookAt([-3.4, -0.05, 0.6], { dur: 3 }); // (he smiles at us over the hole)
  // the officer at the trench corner: arms folded, then gloats
  const off = add('officer', OFFICER, { at: [3.4, FY, 0.45], yaw: -1.75, face: 'smug' });
  off.at(-10).foldArms();
  off.at(CUT.s7).lookAt((t) => [0, headY(t), HZ], { dur: 8 });
  off.at(W.sighed - 0.1).shakeHead(2).face('sad', 0.8);
  off.at(W.youve).says(0.9).face('smug').lookAt([-3.5, -0.2, 0.7], { dur: 1.5 });
  off.at(W.still2 - 0.1).point([-4, 2.5, -14], { hand: 'R', hold: 0.9 }).says(0.8);
  off.at(W.there + 0.6).lookAt(hp, { dur: 3 }).face('stern');
  // the periscope watcher at x = -12 (s4): looks, a bullet kicks dust off the parapet, he ducks and stares
  const peri = periscope(1.2);
  at(peri, PX, -0.36, ZF + 0.16);
  g.add(peri);
  g.add(M(rbox(0.1, -0.36 - FL, 0.08, 0.01), post, { at: [PX, (FL + 0.09 - 0.36) / 2, ZF + 0.08] }));
  const watcher = add('watcher', TOMMY3, { at: [PX + 0.05, FY, ZF + 0.62], yaw: Math.PI, face: 'think' });
  watcher.at(-10).reach([PX - 0.06, -0.28, ZF + 0.24], { hand: 'L', hold: 10 + W.nobody - 0.3 });
  watcher.at(-10).reach([PX + 0.07, -0.18, ZF + 0.24], { hand: 'R', hold: 10 + W.nobody - 0.3 });
  watcher.at(W.nobody - 0.3).turnTo(1.25, { dur: 0.5 }); // (he turns from the periscope to us: nothing to see)
  watcher.at(CUT.s4 - 1).lookAt([PX, -0.25, ZF + 0.2], { dur: W.nobody - CUT.s4 + 0.7 });
  watcher.at(W.nobody - 0.2).lookAt([PX + 3.8, -0.15, ZF + 0.42], { dur: 0.8 }).face('worried').shrug(0.9);
  watcher.at(W.shots + 0.05).flinch(0.6).face('shock', 1.0);
  watcher.at(W.shots + 0.4).lookAt([PX + 3.8, -0.15, ZF + 0.42], { dur: 2 }).face('worried');
  const bullets = puffs();
  g.add(bullets.g);
  bullets.burst(W.see - 0.05, [PX + 0.9, 0.62, ZF - 0.2], { count: 6, size: 0.3, color: '#c2ae88', life: 0.9, spread: 0.35, rise: 0.4, opacity: 0.6, seed: 4 });
  bullets.burst(W.shots + 0.0, [PX - 0.5, 0.66, ZF - 0.25], { count: 7, size: 0.34, color: '#c2ae88', life: 0.9, spread: 0.4, rise: 0.5, opacity: 0.65, seed: 5 });
  // the sniper's shot (s8): a flash and a puff of smoke just under the camera, and splinters off the head
  bullets.burst(TS - 0.04, [-2.68, 1.05, -28.9], { count: 6, size: 0.25, color: '#e6e0da', life: 1.4, spread: 0.3, rise: 0.25, drift: [0.2, 0.05, 0.1], opacity: 0.5, seed: 6, flash: 0.22 });
  bullets.burst(TS, frontW.toArray(), { count: 5, size: 0.12, color: '#e8dccc', life: 0.6, spread: 0.18, opacity: 0.7, seed: 7 });
  bullets.burst(TS + 0.01, backW.toArray(), { count: 4, size: 0.1, color: '#e8dccc', life: 0.5, spread: 0.15, opacity: 0.6, seed: 8 });
  timed.push((t) => bullets.update(t));
  // the cigarette smoke: a thin stream from the tip, and a puff each time he draws on the tube
  const tipW = () => { const p = head.userData.tip.clone(); head.localToWorld(p); return g.worldToLocal(p); };
  const smokeAt = new THREE.Vector3(-head.userData.tip.x, UP + head.userData.tip.y, HZ - head.userData.tip.z);
  const cig = smoke({ at: smokeAt.toArray(), rate: 7, life: 2.6, rise: 0.32, drift: [0.12, 0.03], size: [0.04, 0.4], color: ['#f2eef0', '#c9c4cc'], opacity: 0.5, seed: 9, from: W.raised + 1.2, to: TS, soft: true });
  g.add(cig.g);
  const exhale = puffs();
  g.add(exhale.g);
  for (const [k, tt] of [W.cigarette + 0.05, W.mouth - 0.1, W.tube + 0.15, W.alive, W.sniper - 0.3].entries()) exhale.burst(tt, smokeAt.toArray(), { count: 4, size: 0.22, color: '#eeeaee', life: 1.8, spread: 0.2, rise: 0.25, drift: [0.12, 0.05, 0.02], opacity: 0.45, seed: 30 + k });
  timed.push((t) => { cig.update(t); exhale.update(t); });

  // ================= the reveal (s10): the head in x-ray, the holes, the line, the periscope =================
  const rev = new THREE.Group();
  g.add(rev);
  const xh = dummyHead();
  xh.userData.cig.visible = false;
  xray(xh, '#59d8ff', { gain: 0.9, fill: 0.05 });
  xh.position.copy(Hs);
  xh.rotation.y = Math.PI;
  xh.userData.floats = true;
  rev.add(xh);
  const ringMat = glow('#ffcf5a', 3.2);
  const holeRing = () => { const m = M(new THREE.TorusGeometry(0.05, 0.012, 8, 24), ringMat, { cast: false }); m.userData.floats = true; rev.add(m); return m; };
  const ringF = holeRing(), ringB = holeRing();
  // the line: glowing segments (a bright core and a soft halo), grown by setting their ends
  const coreM = glow('#ffd36a', 4), haloM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb84a').multiplyScalar(1.4), transparent: true, opacity: 0.28, depthWrite: false, fog: false });
  const seg = () => { const c = M(cyl(0.012, 1, 8), coreM, { cast: false }), h = M(cyl(0.04, 1, 12), haloM, { cast: false }); c.userData.floats = h.userData.floats = true; c.raycast = h.raycast = () => {}; rev.add(c, h); return [c, h]; }; // (the line leads into the slit on purpose: not a blocker)
  const setSeg = (pair, a, b) => { const d = b.clone().sub(a), L = d.length(); for (const m of pair) { m.visible = L > 0.005; m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, Math.max(L, 1e-3), 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); } };
  const upper = seg(), lower = seg(), inside = seg();
  // Hesketh-Prichard's method ("Sniping in France"): the shot head is pulled down and its stick put back in the groove
  // lower by exactly the height between a periscope's two glasses; the periscope's lower glass goes at the front hole,
  // its upper glass stands above the parapet where the front hole was, and an eye at the rear hole looks along the
  // bullet's path. D is that height.
  const D = 0.9, down = new THREE.Vector3(0, -D, 0);
  const F0 = frontW.clone(), F1 = frontW.clone().add(down), B1 = backW.clone().add(down);
  const UG = F0.clone().addScaledVector(uL, 0.07), LG = F1.clone().addScaledVector(uL, 0.07); // the two glasses, just in front of the hole
  const eye = B1.clone().addScaledVector(uL, -0.5);
  const rp = periscope(D + 0.2);
  rp.rotation.y = Math.atan2(-uL.x, -uL.z); // (its top glass faces the slit, its bottom glass the head)
  rp.userData.floats = true; // (held up against the front wall)
  rev.add(rp);
  const rpAt = (k) => rp.position.set(UG.x, UG.y - (D + 0.2 - 0.09) - 0.7 * (1 - k), UG.z - 0.05);
  const eyeBall = M(new THREE.SphereGeometry(0.035, 12, 8), glow('#ffffff', 3), { cast: false, at: eye.toArray() });
  eyeBall.userData.floats = true;
  rev.add(eyeBall);
  timed.push((t) => {
    rev.visible = t >= CUT.s10 && t < CUT.s11;
    if (!rev.visible) return;
    const pop = (w) => Math.min(1.25, Math.max(0, 1.25 * ease((t - w) / 0.18)));
    const lowK = ease((t - (W.looked - 0.2)) / 0.6), dn = down.clone().multiplyScalar(lowK); // the head goes down
    xh.position.copy(Hs).add(dn);
    for (const [r, p, w] of [[ringF, frontW, W.front], [ringB, backW, W.back2]]) { r.position.copy(p).add(dn); r.lookAt(r.position.clone().add(uL)); r.scale.setScalar(pop(w) || 1e-3); }
    const pk = ease((t - (W.looked + 0.15)) / 0.55); // the periscope slides up into place against the front wall
    rpAt(pk);
    // the line through both holes on "line"; on "looked" the lower part goes down with the head, the upper part stays
    // where it was (the periscope's top glass); on "periscope" the light runs down the periscope; on "led" the upper
    // part races to the loophole
    const grow = ease((t - (W.two2 + 0.2)) / 0.6);
    const ahead = 1.6 * grow + (far - 1.6) * ease((t - (W.line2 - 0.1)) / 1.55);
    if (lowK <= 0) {
      setSeg(upper, Q.clone().addScaledVector(uL, -0.25 * grow - 1e-4), Q.clone().addScaledVector(uL, ahead));
      setSeg(lower, Q, Q); setSeg(inside, Q, Q);
      eyeBall.visible = false;
      return;
    }
    setSeg(upper, UG, Q.clone().addScaledVector(uL, Math.max(ahead, s + 0.08)));
    setSeg(lower, Q.clone().add(dn).addScaledVector(uL, -0.25 - 0.25 * pk), Q.clone().add(dn).addScaledVector(uL, s + 0.07 * pk));
    const ik = ease((t - (W.periscope - 0.1)) / 0.35);
    setSeg(inside, UG, UG.clone().lerp(LG, ik || 1e-3));
    eyeBall.visible = ik > 0.95;
  });

  // ---- footfall dust ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.2, color: '#8a7a64', life: 0.5, spread: 0.18, opacity: 0.28, seed: Math.round(e.t * 100) });
  timed.push((t) => dust.update(t));

  // ================= the flights =================
  const DAWN = sunAt(MOOD.GOLDEN, 200, 13), DAWN2 = sunAt(MOOD.GOLDEN, 15, 20), MORN = sunAt(MOOD.GOLDEN, -75, 24), MORN2 = sunAt(MOOD.GOLDEN, 175, 22), SIDE = sunAt(MOOD.GOLDEN, 70, 20);
  const shots = [
    // the hook: from no man's land, low over the mud: the head rises over the parapet at one steady speed
    { name: 'front: the fake head rises over the parapet', from: CUT.s1, to: CUT.s2, in: 'cut', mood: DAWN, shadow: 14, pace: 'push', drift: 0.6,
      T: [CUT.s1, CUT.s2],
      pos: [[-1.05, 0.42, -5.6], [-0.9, 0.45, -4.9]],
      look: [[0.0, 0.95, HZ], [0.0, 0.98, HZ]],
      fov: [32, 31], focusOn: [0, 0.8, HZ], K: 60, band: 0.04 },
    // 1915: from over the British line, one push across no man's land to the ruin and its loophole
    { name: 'front: 1915, the Western Front, to the sniper ruin', from: CUT.s2, to: CUT.s3, in: 'cut', mood: DAWN2, shadow: 40, pace: 'push',
      T: [CUT.s2, W.snipers, W.western, CUT.s3],
      pos: [[-1.6, 3.6, 2.6], [-2.2, 4.2, -9], [-2.7, 2.6, -25.6], [-2.8, 2.4, -26.6]],
      look: [[-2.3, 0.6, -20], [-2.8, 0.6, -30], [-3.0, 1.1, -32], [-3.0, 1.1, -32.4]],
      fov: [40, 36, 34, 33], focus: [20, 22, 6.4, 5.8], K: [40, 50, 70, 70], band: 0.03 },
    // nobody could see where the shots came from: a soldier at a periscope, dust kicks off the parapet
    { name: 'front: the periscope, dust off the parapet, nothing to see', from: CUT.s4, to: CUT.s5, in: 'cut', mood: SIDE, shadow: 14, pace: 'push',
      T: [CUT.s4, W.shots, CUT.s5],
      pos: [[PX + 5.6, -0.05, ZF + 0.45], [PX + 4.2, -0.12, ZF + 0.42], [PX + 3.85, -0.15, ZF + 0.42]],
      look: [[PX - 0.2, -0.05, ZF + 0.75], [PX - 0.1, -0.15, ZF + 0.8], [PX, -0.2, ZF + 0.8]],
      fov: [36, 34, 33], focusOn: [PX, -0.3, ZF + 0.6], K: 60, band: 0.04 },
    // the trap: the head goes up the groove; he smokes it through the tube; Hesketh-Prichard and the officer watch
    { name: 'front: the head goes up, the cigarette through the tube', from: CUT.s7, to: CUT.s8, in: 'cut', mood: MORN, shadow: 16, pace: 'push',
      T: [CUT.s7, W.groove, W.cigarette, CUT.s8],
      pos: [[-5.8, -0.2, 1.05], [-5.0, 0.05, 0.85], [-4.4, 0.3, 0.7], [-4.3, 0.34, 0.68]],
      look: [[0.8, -0.5, -0.4], [0.5, -0.05, -0.75], [0.35, 0.2, -0.85], [0.33, 0.22, -0.86]],
      fov: [38, 36, 34, 34], focusOn: [0.2, 0.2, -0.8], K: 55, band: 0.04 },
    // from the ruin: across no man's land the head looks alive; the sniper fires from just below the camera
    { name: 'front: from the ruin, it looked alive; the shot', from: CUT.s8, to: CUT.s9, in: 'cut', mood: MORN2, shadow: 40, pace: 'push',
      T: [CUT.s8, W.alive, CUT.s9],
      pos: [[-2.72, 1.32, -30.2], [-2.62, 1.26, -28.4], [-2.58, 1.24, -27.8]],
      look: [[0, 0.95, HZ], [0, 0.95, HZ], [0, 0.93, HZ]],
      fov: [12, 9.5, 9], focusOn: [0, 0.9, HZ], K: 45, band: 0.03 },
    // the head snaps back and drops; the officer gloats beyond; Hesketh-Prichard lifts it off, smiling
    { name: 'front: the head drops, the officer gloats, the bullet hole', from: CUT.s9, to: CUT.s10, in: 'cut', mood: MORN, shadow: 16, pace: 'push',
      T: [CUT.s9, W.dropped, W.youve, W.pulled, W.smiling, CUT.s10],
      pos: [[-3.8, 0.0, 0.7], [-3.9, -0.12, 0.75], [-4.6, -0.1, 0.85], [-4.0, -0.15, 0.75], [-3.7, -0.05, 0.62], [-3.65, -0.05, 0.6]],
      look: [[0.0, 0.45, HZ], [0.1, -0.35, HZ], [1.4, -0.55, -0.2], [0.6, -0.7, -0.5], [0.1, -0.95, -0.6], [0.1, -0.95, -0.6]],
      fov: [36, 38, 40, 38, 36, 36], focusOn: [0.6, -0.5, -0.4], K: 50, band: 0.04 },
    // the reveal: the head in x-ray, its two holes, the line through them, the periscope, then along the line to the plate
    { name: 'front: the trick, the holes, the line, the periscope, to the loophole', from: CUT.s10, to: CUT.s11, in: 'cut', mood: CUTAWAY, shadow: 14, pace: 'push',
      T: [CUT.s10, W.back2, W.path, W.hidden, W.straight, W.place, CUT.s11],
      pos: [[1.75, 1.5, HZ + 1.9], [1.5, 1.42, HZ + 1.6], [1.6, 1.65, HZ + 2.1], [1.45, 0.95, HZ + 2.4], [0.2, 1.2, -6.0], [-2.72, 1.42, -28.3], [-2.74, 1.42, -28.5]],
      look: [[0, 0.8, HZ], [0, 0.8, HZ], [-0.1, 0.82, HZ - 0.6], [0.0, 0.42, HZ - 0.3], [-1.0, 1.02, -14], [-3.0, 1.02, -31.45], [-3.0, 1.02, -31.45]],
      fov: [34, 30, 36, 42, 36, 34, 33], focus: [2.6, 2.2, 2.9, 2.9, 7, 3.4, 3.2], K: 25, band: 0.08 },
  ];
  shots.push(loopBack(shots[0], CUT.back, CUT.end - 1 / 30, { lead: 0.6, name: 'loop: back to the head rising, frame 0' }));

  const labels = [
    ['1915 · WESTERN FRONT', { at: [-3.0, 3.6, -31], from: W.y1915, to: CUT.s3 - 0.05, size: 0.05 }],
    ['RUBBER TUBE', { at: [-0.3, -0.15, HZ + 0.1], from: W.tube - 0.05, to: CUT.s8 - 0.05, size: 0.045, icon: 'dot' }],
    ['BULLET HOLE', { at: (t) => held(t).map((v, i) => v + [0, 0.05, 0.6][i]), from: W.bullet - 0.05, to: CUT.s10 - 0.05, size: 0.05, icon: 'dot' }],
    ['TWO HOLES', { at: [0.0, 1.5, HZ], from: W.holes, to: W.two2 - 0.05, size: 0.05, icon: 'dot' }],
    ["= THE BULLET'S PATH", { at: [-0.1, 1.55, HZ - 0.9], from: W.bullets - 0.05, to: W.looked - 0.1, size: 0.045 }],
    ['PERISCOPE', { at: [0.45, 0.55, ZF + 0.1], from: W.periscope, to: W.line2 - 0.05, size: 0.045 }],
    ['SNIPER FOUND', { at: [-3.0, 1.75, -31.6], from: W.place - 0.1, to: CUT.s11 - 0.05, size: 0.055, icon: 'tick', rim: '#49d67c' }],
  ];

  return {
    g, cast, shots, labels,
    update(gt) {
      const t = gt >= CUT.back ? gt - LENGTH : gt; // the loop shot shows this place just before frame 0
      for (const f of timed) f(t);
      const hookT = t < CUT.s4, trap = t >= CUT.s7 && t < CUT.s10, rv = t >= CUT.s10 && t < CUT.s11;
      // stick and head
      const y = rv ? UP : headY(t);
      stick.visible = hookT || trap || rv;
      stick.position.set(0, (trap && t > LIFT0 ? Math.min(y, DOWN) : y), HZ);
      const lifted = trap && t >= LIFT0;
      head.visible = (hookT || trap) && !rv;
      if (lifted) {
        head.position.set(...held(t));
        head.rotation.set(0, headYaw(t), 0);
      } else {
        head.position.set(0, y, HZ);
        head.rotation.set(0, Math.PI, 0);
        head.rotateX(tilt(t));
      }
      holeF.visible = holeB.visible = trap && t >= TS;
      head.userData.cig.visible = trap && t < TS;
      // the tube: from the back of the head down the stick to its end
      tube.visible = trap && t < LIFT0 + 0.3;
      if (tube.visible) {
        const hy = head.position.y, e = tubeEnd(t);
        const pts = [[0.02, hy - 0.08, HZ + 0.2], [0.03, hy - 0.32, HZ + 0.07], [0.035, hy - 0.9, HZ + 0.06], [0.04, Math.max(FY + 0.05, hy - 1.45), HZ + 0.07], [(0.04 + e[0]) / 2, Math.min(hy - 1.45, e[1]) - 0.18, (HZ + e[2]) / 2 + 0.05], e];
        tube.geometry.dispose();
        tube.geometry = pipe(pts, 0.012, 6, 60);
        tube.geometry.computeBoundingSphere(); tube.geometry.computeBoundingBox();
      }
      const show = { tommy: hookT || trap, hp: trap, officer: trap, watcher: t >= CUT.s4 && t < CUT.s5 };
      for (const ro of cast.roles) ro.actor.g.visible = !!show[ro.name];
      cast.update(t);
      peri.visible = !rv;
    },
  };
}
