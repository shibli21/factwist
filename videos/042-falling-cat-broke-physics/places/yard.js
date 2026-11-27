// 042 place: the YARD of Marey's Station physiologique, Paris, 1894, in a low autumn sun. An open timber shed lined
// with dark slate cloth and a pale measuring grid; the operator on a wooden step in its mouth holds the cat up by its
// paws, back to the floor, over a fat striped cushion; Marey turns the crank of his camera on its tripod in front.
// Four visits, one flight each:
//   flight 1 (CUT.s1)  the hook: the operator lets go, the cat drops, NOT turning yet; the shutter disc spins
//   flight 3 (CUT.s3)  back down; the naked eye sees only the landing (a real-speed drop); the pictures, the middle
//   flight 6 (CUT.s6)  the payoff: the slow drop, the body changes shape, turns over, lands on its feet
//   flight 8 (CUT.s8)  the last line: the cat steps off the cushion and walks away
// The cat is never hurt: a soft cushion below, it lands on its feet and walks off. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, crate, ladder, pebbles, tufts, forestHill, tree, grassTex, concreteTex, plankTex, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeCat, fallPose, smooth } from '../cat.js';
import { chronoCamera, darkShed, step, cushion, beard, MAREY, OPERATOR } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;

const SUN = sunAt(MOOD.GOLDEN, -32, 30);
const SUN_B = sunAt(MOOD.GOLDEN, -20, 34);
const CAT_L = 0.7;
const D = [0, 1.25, -0.1]; // where the cat hangs, held up by its paws
const CUSH_Y = 0.2;
// the drops: release times, and how long the fall takes
const REL1 = W.dropped; // the hook: a slow drift down, no turn before the join
const REL2 = 15.8, TF2 = 0.38; // the naked eye: real speed, about 0.42 s for the 0.86 m drop
const REL3 = CUT.s6 - 0.12, LAND3 = W.landed2 + 0.12; // the payoff, slowed down
const WALK0 = CUT.s8 + 0.35; // the cat steps off and walks away
const TURN0 = W.photographed - 0.4; // Marey cranks: a pure function of t (radians of the shutter disc)
const crankRate = (t) => (t < TURN0 ? 0 : t < CUT.s3 ? 9 : t < 15.3 ? 0 : t < CUT.s4 ? 9 : t < REL3 - 0.4 ? 0 : 9);
function turn(t) { // integral of the rate, piecewise (no accumulation from frame to frame)
  const spans = [[TURN0, CUT.s3], [15.3, CUT.s4], [REL3 - 0.4, 1e9]];
  let a = 0;
  for (const [a0, a1] of spans) if (t > a0) a += 9 * (Math.min(t, a1) - a0);
  return a;
}
const between = (t, a, b) => t >= a && t < b;

export function buildYard() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const timed = [];

  // ---- ground: grass, a gravel yard in front of the shed, scatter ----
  g.add(M(new THREE.PlaneGeometry(400, 300), mapped(grassTex(4, '#7d8f52', [100, 75]), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.02, 0], cast: false }));
  const sand = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#cdb994'; c.fillRect(0, 0, w, h);
    const r = rng(17);
    for (let i = 0; i < 5000; i++) { const v = r(); c.fillStyle = v < 0.5 ? 'rgba(150,128,96,0.35)' : v < 0.85 ? 'rgba(232,218,190,0.45)' : 'rgba(110,96,84,0.4)'; c.beginPath(); c.arc(r() * w, r() * h, 1 + r() * 3.5, 0, 6.283); c.fill(); }
  }, { repeat: [5, 4] });
  const grav = M(new THREE.PlaneGeometry(16, 13), mapped(sand, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.002, 2.5], cast: false });
  g.add(grav);
  g.add(pebbles([-8, -4, 8, 9], 2600, 11, ['#8a7f72', '#a39686', '#6f665e', '#b8ab98']));
  g.add(tufts([-14, 9, 14, 16], 3000, 12), tufts([-14, -6, -8.2, 9], 1500, 13), tufts([8.2, -6, 14, 9], 1500, 14));
  // Marey's camera rails run across the yard
  for (const z of [5.6, 6.6]) g.add(M(rbox(18, 0.06, 0.07, 0.01), iron(0.5), { at: [0, 0.05, z] }));
  for (let i = 0; i < 24; i++) g.add(M(rbox(0.2, 0.05, 1.5, 0.01), F.wood('#6a4a32', 70 + (i % 4), 0.8, 0), { at: [-8.6 + i * 0.75, 0.02, 6.1] }));

  // ---- the far layer: trees of the Bois de Boulogne, a station house ----
  const hill = forestHill({ w: 140, h: 40, d: 90, trees: 22000, seed: 21, size: 0.2 });
  at(hill, 0, -4, -62);
  g.add(hill);
  for (const [x, z, h, s] of [[-9, -6, 7, 1], [9.5, -5, 8, 2], [-12, 2, 6, 3], [12, 1, 7.5, 4], [-6.5, -9, 9, 5], [7, -10, 8.5, 6]]) g.add(at(tree(h, s), x, 0, z));
  // the station house on the left: plaster walls, a slate roof, shuttered windows, a door
  const house = new THREE.Group();
  at(house, -8.5, 0, -2.5, 0.35);
  g.add(house);
  house.add(M(rbox(5, 3.2, 4, 0.04), matte('#e6d8bc', 0.9), { at: [0, 1.6, 0] }));
  const roof = new THREE.Shape();
  roof.moveTo(-2.8, 0); roof.lineTo(2.8, 0); roof.lineTo(0, 1.7); roof.closePath();
  const rg = new THREE.ExtrudeGeometry(roof, { depth: 4.4, bevelEnabled: false });
  rg.translate(0, 0, -2.2);
  house.add(M(rg, paint('#5a6278', { roughness: 0.5 }), { at: [0, 3.2, 0] }));
  for (const x of [-1.4, 1.4]) {
    house.add(M(rbox(0.8, 1.1, 0.06, 0.01), paint('#3f5a78'), { at: [x, 1.9, 2.02] }));
    for (const s of [-1, 1]) house.add(M(rbox(0.4, 1.2, 0.05, 0.01), paint('#4a7a5a'), { at: [x + s * 0.62, 1.9, 2.04] }));
  }
  house.add(M(rbox(0.9, 2.0, 0.08, 0.01), F.wood('#6a3c24', 71, 0.5, 0.4), { at: [0, 1.0, 2.02] }));
  house.add(M(cyl(0.18, 0.9, 10), matte('#9a5a42', 0.8), { at: [1.5, 4.3, 0.5] }));

  // ---- the shed, the step, the cushion ----
  g.add(at(darkShed({ w: 5.6, h: 3.5, d: 2.4 }), 0, 0, -1.3));
  g.add(at(step({ w: 1.0, d: 0.6, h: 0.45 }), 0, 0, -0.95));
  g.add(at(cushion({ w: 1.6, d: 0.9 }), 0, 0, -0.05));
  // ---- the camera on its tripod, aimed at the cat ----
  const CAM = [3.0, 0, 1.0];
  const cam = chronoCamera({ turn });
  const camYaw = Math.atan2(D[0] - CAM[0], D[2] - CAM[2]);
  at(cam.g, CAM[0], 0, CAM[2], camYaw);
  g.add(cam.g);
  timed.push((t) => cam.update(t));
  const crankWorld = (t, out = new THREE.Vector3()) => { cam.crankHandle(t, out); return out.applyAxisAngle(new THREE.Vector3(0, 1, 0), camYaw).add(new THREE.Vector3(CAM[0], 0, CAM[2])); };

  // ---- dressing: a bench, a ladder, crates, buckets, a measuring post, a hurdle, a cat basket and a bowl, pots ----
  const bench = G(M(rbox(1.8, 0.06, 0.4, 0.01), F.wood('#8a6a48', 72, 0.6, 0.2), { at: [0, 0.45, 0] }));
  for (const x of [-0.75, 0.75]) bench.add(M(rbox(0.06, 0.45, 0.36, 0.01), iron(0.5), { at: [x, 0.22, 0] }));
  g.add(at(bench, -3.6, 0, 1.8, 0.25));
  g.add(at(ladder(3.0), 3.3, 0, -1.0, -0.1));
  g.children[g.children.length - 1].rotation.x = -0.18;
  g.add(at(crate(0.6, 3, '#b08a5a'), 4.2, 0, -0.6, 0.3), at(crate(0.45, 4), 4.15, 0.6, -0.6, -0.2), at(crate(0.55, 5), -2.9, 0, 0.4, 0.6));
  const bucket = (c) => G(M(lathe([[0, 0], [0.16, 0], [0.2, 0.34], [0.19, 0.35], [0.15, 0.02]], 22), paint(c, { side: THREE.DoubleSide })), M(new THREE.TorusGeometry(0.2, 0.008, 6, 24, Math.PI), steel(), { at: [0, 0.34, 0] }));
  g.add(at(bucket('#2f8ac4'), -2.6, 0, 2.6), at(bucket('#c44140'), -2.2, 0, 2.9));
  // a striped measuring post beside the shed mouth
  const post = new THREE.Group();
  for (let i = 0; i < 8; i++) post.add(M(cyl(0.05, 0.25, 12), paint(i % 2 ? '#f2ede2' : '#c0453e'), { at: [0, 0.125 + i * 0.25, 0] }));
  post.add(M(new THREE.SphereGeometry(0.07, 12, 10), brass(0.2), { at: [0, 2.05, 0] }), M(cyl(0.14, 0.05, 16), iron(0.5), { at: [0, 0.025, 0] }));
  g.add(at(post, -2.0, 0, -1.6));
  // a hurdle and a wicker cat basket with a cushion, a water bowl
  const hurdle = G();
  for (const x of [-0.6, 0.6]) hurdle.add(M(rbox(0.06, 0.8, 0.06, 0.01), F.wood('#a8865a', 73, 0.6, 0.2), { at: [x, 0.4, 0] }));
  for (const y of [0.35, 0.7]) hurdle.add(M(rbox(1.3, 0.06, 0.04, 0.01), paint(y > 0.5 ? '#f2ede2' : '#2f8ac4'), { at: [0, y, 0] }));
  g.add(at(hurdle, -4.2, 0, 2.6, 0.4));
  const basket = G(M(lathe([[0, 0], [0.3, 0], [0.36, 0.2], [0.34, 0.22], [0.28, 0.03]], 24), mapped(canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#b8894e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a5428'; c.lineWidth = 3; for (let x = 0; x < w; x += 8) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 4, h); c.stroke(); } for (let y = 4; y < h; y += 10) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }), 0.8, { side: THREE.DoubleSide })));
  basket.add(M(cyl(0.27, 0.06, 20), paint('#3f6fb0', { roughness: 0.6 }), { at: [0, 0.07, 0] }));
  g.add(at(basket, 1.5, 0, 0.9));
  g.add(at(G(M(lathe([[0, 0], [0.12, 0], [0.14, 0.06], [0.1, 0.06], [0.09, 0.02], [0, 0.02]], 20), paint('#e9e4d8')), M(cyl(0.095, 0.01, 20), matte('#8fc0d8', 0.1), { at: [0, 0.045, 0] })), 1.15, 0, 1.4));
  for (const [x, z, c] of [[-1.9, 2.4, '#c96a3a'], [-1.6, 2.8, '#b85a34']]) {
    const pot = G(M(lathe([[0, 0], [0.14, 0], [0.18, 0.28], [0.2, 0.3], [0, 0.3]], 18), paint(c)));
    for (let k = 0; k < 6; k++) pot.add(M(new THREE.SphereGeometry(0.1, 10, 8), paint(['#4f8a3e', '#6aa04a', '#d84a5a'][k % 3], { roughness: 0.5 }), { at: [Math.cos(k) * 0.08, 0.36 + (k % 2) * 0.06, Math.sin(k) * 0.08] }));
    g.add(at(pot, x, 0, z));
  }
  // a small table by the camera with plate boxes and a notebook
  const tbl = F.smallTable({ w: 0.8, d: 0.5, h: 0.75 });
  at(tbl, 3.9, 0, 2.3, -0.5);
  g.add(tbl);
  for (let i = 0; i < 3; i++) g.add(M(rbox(0.22, 0.06, 0.16, 0.01), paint(['#3a3f58', '#7a3b34', '#2f6a5a'][i]), { at: [3.85 + i * 0.03 - 0.05, 0.78 + i * 0.06, 2.3 + (i - 1) * 0.02], rot: [0, 0.3 * i - 0.3, 0] }));
  g.add(at(F.inkwell(), 4.1, 0.75, 2.2));

  // ---- the people ----
  const op = cast.add('op', makeStickman({ ...OPERATOR, D: 0.68 }), { at: [0, 0.45, -0.78], yaw: 0, face: 'calm' });
  const marey = cast.add('marey', makeStickman(MAREY), { at: [2.86, 0, 1.78], yaw: -0.9, face: 'think' });
  beard(marey.actor);

  // ---- the cat ----
  const cat = makeCat({ L: CAT_L, ink: true });
  cat.g.rotation.y = Math.PI / 2; // nose toward +x
  g.add(cat.g);
  const HELD = { roll: Math.PI, dir: 0, bend: 0.78, tuck: 0, reach: 0, hold: 1 };
  cat.g.position.set(...D);
  cat.fall(HELD);
  g.updateWorldMatrix(true, true);
  const pawF = cat.pawIn(0, g).toArray(), pawB = cat.pawIn(2, g).toArray();
  const gripF = [pawF[0], pawF[1] + 0.03, pawF[2]], gripB = [pawB[0], pawB[1] + 0.03, pawB[2]];
  const landY = CUSH_Y + cat.standY;
  const drop = D[1] - landY;
  // the cat at time t: where it is and its pose
  function catAt(t) {
    const tw = t * 1.0;
    if (t < REL1 || between(t, CUT.s3 - 1, REL2) || between(t, CUT.s5, REL3)) { cat.g.position.set(...D); cat.fall({ ...HELD, t: tw }); return 'held'; }
    if (t < CUT.s3 - 1) { // the hook: let go, a slow drift down, not yet turning
      const u = t - REL1;
      cat.g.position.set(D[0], D[1] - 0.055 * u * u, D[2]);
      cat.fall({ ...HELD, hold: 1 - smooth(u / 0.4), t: tw });
      return 'fall';
    }
    let land;
    if (t < CUT.s5) { // the naked eye: real speed
      const u = t - REL2;
      if (u < TF2) {
        const k = u / TF2;
        cat.g.position.set(D[0], D[1] - drop * k * k, D[2]);
        const p = fallPose(smooth((u - 0.04) / (TF2 - 0.1)), tw);
        cat.fall({ ...p, hold: 1 - smooth(u / 0.08) });
        return 'fall';
      }
      land = REL2 + TF2;
    } else if (t < CUT.s8 - 1) { // the payoff: slowed down
      if (t < LAND3) {
        const k = (t - REL3) / (LAND3 - REL3);
        cat.g.position.set(D[0], D[1] - drop * k * k, D[2]);
        const p = fallPose(smooth((t - (W.changed - 0.25)) / (LAND3 - 0.3 - (W.changed - 0.25))), tw);
        cat.fall({ ...p, hold: 1 - smooth((t - REL3) / 0.3) });
        return 'fall';
      }
      land = LAND3;
    }
    if (land !== undefined) { // on its feet on the cushion: a soft squash, then it stands and looks about
      const a = t - land;
      cat.g.position.set(D[0], landY, D[2]);
      cat.stand({ t: tw, crouch: 0.9 * Math.exp(-a * 5) * Math.cos(a * 9), look: [0.5 * smooth((a - 0.4) / 0.5), -0.1] });
      return 'stand';
    }
    // the ending: it stands on the cushion, then steps off along +x and walks away
    const a = Math.max(0, t - WALK0), v = 0.55, dist = v * Math.max(0, a - 0.25 * (1 - Math.exp(-a * 4)));
    const x = D[0] + dist, edge = 0.8;
    const y = x < edge ? landY : x < edge + 0.25 ? landY - CUSH_Y * smooth((x - edge) / 0.25) : landY - CUSH_Y;
    cat.g.position.set(x, y, D[2] + 0.12 * smooth(dist / 1.2));
    cat.g.rotation.y = Math.PI / 2 - 0.2 * smooth(dist / 1.2);
    cat.stand({ walk: smooth(a / 0.3), phase: dist / cat.stride, t: tw, look: [0.35, -0.05] });
    return 'walk';
  }
  timed.push((t) => { cat.g.rotation.y = Math.PI / 2; catAt(t); });

  // ---- acting ----
  // the operator holds the cat up by its paws (left hand the front paws, right hand the back), lets go, watches it fall
  const holdTo = (t0, rel) => {
    op.at(t0).reach(gripF, { hand: 'L', hold: rel - t0, in: 0.01 });
    op.at(t0).reach(gripB, { hand: 'R', hold: rel - t0, in: 0.01 });
    op.at(rel).reach([gripF[0] + 0.12, gripF[1] + 0.12, gripF[2] - 0.05], { hand: 'L', hold: 0.7, in: 0.12 });
    op.at(rel).reach([gripB[0] - 0.12, gripB[1] + 0.12, gripB[2] - 0.05], { hand: 'R', hold: 0.7, in: 0.12 });
  };
  holdTo(-1, REL1);
  holdTo(CUT.s3 - 0.5, REL2);
  holdTo(CUT.s5 - 0.5, REL3);
  op.at(-1).lookAt(() => cat.g.position.toArray(), { dur: 3.3 + 1 });
  op.at(REL1 + 0.3).face('wide');
  op.at(CUT.s3 - 0.5).face('calm').lookAt([1.5, 1.7, 5], { dur: 3.0 });
  op.at(12.6).lookAt(() => cat.g.position.toArray(), { dur: 5.0 });
  op.at(REL2 + 0.1).face('shock', 0.9).gasp(0.8);
  op.at(17.2).lookAt([2.9, 1.4, 1.6], { dur: 2.2 }).face('happy');
  op.at(CUT.s5 - 0.5).face('calm').lookAt(() => cat.g.position.toArray(), { dur: 50 });
  op.at(LAND3 + 0.05).face('happy').cheer(1.0);
  op.at(CUT.s8 - 0.5).face('happy');
  // Marey cranks the camera (right hand on the handle) whenever the disc turns, and watches the cat
  for (const [a0, a1] of [[TURN0 - 0.25, CUT.s3], [15.05, CUT.s4], [REL3 - 0.65, CUT.s7]]) marey.at(a0).reach((t) => crankWorld(t).toArray(), { hand: 'R', hold: a1 - a0, in: 0.25 });
  marey.at(-1).lookAt(() => cat.g.position.toArray(), { dur: 100 });
  marey.at(11.2).point([0, 1.3, -0.1], { hand: 'L', hold: 1.6 }).face('calm');
  marey.at(W.back - 0.2).says(1.6);
  marey.at(W.landing - 0.3).lookAt([0.9, 1.7, 4.6], { dur: 1.8 }).face('smug');
  marey.at(CUT.s8 - 0.5).face('happy');
  marey.at(W.rules - 0.1).nod(2);

  // ---- effects ----
  const dust = puffs();
  g.add(dust.g);
  // a soft puff of cushion fluff where the cat lands (twice), nothing more
  for (const tl of [REL2 + TF2, LAND3]) dust.burst(tl, [D[0], CUSH_Y + 0.05, D[2]], { count: 7, size: 0.22, color: '#efe6d8', life: 0.6, spread: 0.45, rise: 0.15, opacity: 0.45, seed: Math.round(tl * 10) });
  const stars = glint([{ at: [CAM[0], 1.32, CAM[2]], size: 0.5, t0: 1.6 }, { at: [CAM[0], 1.32, CAM[2]], size: 0.6, t0: 17.9 }, { at: [CAM[0], 1.32, CAM[2]], size: 0.5, t0: 41.5 }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });

  // ---- flights ----
  const shots = [
    // 1: on the operator holding the cat up by its paws; the hands open and it drops, back first, not turning; we
    //    swing round to the left until Marey and his camera stand behind the falling cat, filming it
    { name: 'yard: the operator drops the cat, the camera films it', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 12,
      T: [CUT.s1, REL1 + 0.3, 2.2, CUT.s2],
      pos: [[-0.9, 2.0, 4.3], [-1.3, 1.95, 3.9], [-3.4, 1.75, 2.4], [-5.0, 1.65, 0.1]],
      look: [[0.0, 1.5, -0.3], [0.0, 1.42, -0.25], [0.2, 1.15, -0.05], [1.0, 1.2, 0.61]],
      fov: [36, 36, 37, 36], focusOn: [0, 1.2, -0.1], K: 50, band: 0.05 },
    // 3: on the cat held back-down; wider for the real-speed drop; round to the left until Marey cranks behind it
    { name: 'yard: back down; the eye sees the landing, the pictures the middle', from: CUT.s3, to: CUT.s4, in: 'whip', dir: -1, mood: SUN_B, shadow: 12,
      T: [CUT.s3, W.feet, W.floor, 16.6, W.landing, W.middle, CUT.s4],
      pos: [[-1.6, 2.0, 4.2], [-1.3, 1.95, 3.9], [-0.7, 1.7, 4.0], [-1.5, 1.65, 3.2], [-2.5, 1.55, 1.5], [-2.0, 1.55, -0.35], [-1.85, 1.55, -0.4]],
      look: [[0.0, 1.45, -0.2], [0.05, 1.42, -0.2], [0.1, 1.0, -0.1], [0.1, 0.8, -0.1], [0.1, 0.8, -0.05], [2.4, 1.4, 1.2], [2.5, 1.42, 1.25]],
      fov: [34, 34, 36, 37, 38, 36, 36], focus: [4.7, 4.3, 4.2, 3.6, 4.0, 4.9, 4.8], K: 60, band: 0.05 },
    // 6: the payoff, slowed: we drift round the falling cat as it bends, turns over and lands on its feet
    { name: 'yard: it changes shape, turns over, lands on its feet', from: CUT.s6, to: CUT.s7, in: 'flash', mood: SUN, shadow: 10,
      T: [CUT.s6, W.shape, W.turned, LAND3, CUT.s7],
      pos: [[1.5, 1.7, 3.3], [1.1, 1.5, 3.4], [0.3, 1.3, 3.5], [-0.6, 1.1, 3.3], [-0.75, 1.05, 3.2]],
      look: [[0.0, 1.25, -0.1], [0.0, 1.12, -0.1], [0.0, 0.92, -0.1], [0.05, 0.72, -0.1], [0.08, 0.7, -0.1]],
      fov: [36, 35, 35, 36, 36], focusOn: [0, 0.95, -0.1], K: 70, band: 0.05 },
    // 8: the last line: the cat steps off the cushion toward us, the operator smiles
    { name: 'yard: the cat bent, the rules held', from: CUT.s8, to: CUT.end, in: 'whip', dir: 1, mood: SUN, shadow: 12,
      T: [CUT.s8, CUT.end],
      pos: [[2.1, 1.55, 4.0], [2.3, 1.65, 4.5]],
      look: [[0.5, 0.95, -0.2], [0.7, 1.0, -0.1]],
      fov: [38, 40], focusOn: [0.7, 0.55, 0.0], K: 60, band: 0.05 },
  ];
  const labels = [
    ['BACK DOWN', { at: [0, 0.82, 0.15], from: W.back, to: W.floor + 0.3, size: 0.05 }],
    ['EYE: THE LANDING', { at: [0.2, 0.3, 0.6], from: W.landing - 0.05, to: W.pictures, size: 0.048 }],
    ['PICTURES: THE MIDDLE', { at: [CAM[0] - 0.1, 2.0, CAM[2] + 0.2], from: W.middle - 0.1, to: CUT.s4 - 0.05, size: 0.046, icon: 'tick' }],
    ['CHANGES SHAPE', { at: [0.1, 0.5, 0.35], from: W.shape, to: W.turned, size: 0.05 }],
    ['ON ITS FEET', { at: [0.1, 1.05, 0.05], from: W.feet2 - 0.1, to: CUT.s7 - 0.05, size: 0.055, icon: 'tick' }],
    ['THE RULES HELD', { at: [0.45, 1.35, 0.0], from: W.rules, to: CUT.end, size: 0.055, icon: 'tick' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
