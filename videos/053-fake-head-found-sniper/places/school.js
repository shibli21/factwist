// 053 place: the SNIPING SCHOOL trials. In the foreground a dummy head up on its groove board behind a sandbag
// parapet; beyond it a field of 71 hidden sniper posts (small steel plates on stakes). On "found" a gold flag pops up
// at 67 of them in a wave; the four missed get a red cross on "71".  s11
import * as THREE from 'three';
import { paint, matte, mapped, glow, brass } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, signTex, rng, pebbles, tufts, grassTex, forestHill } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { back } from '@kit/actor';
import { dummyHead, grooveBoard, postMarker, bagRow, deadTree } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const N = 71, FOUND = 67;

export function buildSchool() {
  const g = new THREE.Group(), timed = [];
  const r = rng(71);
  g.add(M(new THREE.PlaneGeometry(300, 300), mapped(grassTex(5, '#7a8a50', [80, 80]), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, -100], cast: false }));
  g.add(at(forestHill({ w: 160, h: 26, d: 50, trees: 9000, seed: 4, size: 0.5 }), 0, -3, -95));
  g.add(pebbles([-20, -50, 20, 4], 1500, 3), tufts([-20, -50, 20, 4], 2500, 4));
  // the parapet in front, with the head up on its board
  g.add(at(bagRow(12, 3, 5), 0, 0, -0.6));
  const board = grooveBoard(1.6);
  at(board, 0.2, 0, 0.1, 0);
  g.add(board);
  const head = dummyHead();
  head.userData.cig.visible = false;
  head.userData.floats = true; // (on its stick)
  head.position.set(0.2, 1.45, 0.17);
  head.rotation.y = Math.PI;
  g.add(head);
  g.add(M(cyl(0.028, 1.0, 10), paint('#a07a4e', { roughness: 0.5 }), { at: [0.2, 0.68, 0.17] }));
  // a sign for the school, a flagpole, a hut, an instructor's table
  const sign = G(M(rbox(0.08, 1.4, 0.08, 0.01), matte('#5a4430'), { at: [-0.5, 0.7, 0] }), M(rbox(0.08, 1.4, 0.08, 0.01), matte('#5a4430'), { at: [0.5, 0.7, 0] }), M(new THREE.PlaneGeometry(1.4, 0.5), mapped(signTex(['SNIPING SCHOOL'], { w: 640, h: 220, bg: '#efe6d0', fg: '#2a2430', border: '#2a2430' }), 0.7), { at: [0, 1.25, 0.05], cast: false }));
  g.add(at(sign, -3.2, 0, -1.5, 0.35));
  const hut = G(M(rbox(4, 2.4, 3, 0.03), matte('#7a6a52', 0.8), { at: [0, 1.2, 0] }), M(rbox(4.4, 0.15, 3.4, 0.03), matte('#4a4a50', 0.6), { at: [0, 2.5, 0], rot: [0, 0, 0.05] }), M(new THREE.PlaneGeometry(0.9, 1.8), matte('#3a2a20'), { at: [0, 0.9, 1.51], cast: false }));
  g.add(at(hut, 9, 0, -6, -0.4));
  g.add(M(cyl(0.05, 8, 8), paint('#efe9da'), { at: [-7, 4, -8] }), M(new THREE.PlaneGeometry(1.4, 0.9), paint('#b5342c', { side: THREE.DoubleSide }), { at: [-6.3, 7.4, -8], cast: false }));
  for (const [x, z, h] of [[-12, -30, 5], [14, -36, 6], [-18, -44, 4]]) g.add(at(deadTree(h, x), x, 0, z));

  // ---- the 71 posts: rows across the field, staggered, a little rise toward the back ----
  const posts = [], order = [];
  for (let i = 0; i < N; i++) {
    const row = Math.floor(i / 9), col = i % 9;
    const x = (col - 4) * 2.6 + (row % 2) * 1.3 + (r() - 0.5) * 0.6, z = -6 - row * 4.2 - r() * 1.2;
    const p = postMarker();
    at(p, x, 0, z, (r() - 0.5) * 0.5);
    g.add(p);
    posts.push({ x, z });
    order.push(i);
  }
  // which four were missed, and the order the others are found in (near to far, a little shuffled)
  const missed = new Set([11, 30, 47, 62]);
  const found = order.filter((i) => !missed.has(i)).map((i) => ({ i, k: posts[i].z * -1 + r() * 6 })).sort((a, b) => a.k - b.k).map((o) => o.i);
  const flagGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.5, -0.15, 0), new THREE.Vector3(0, -0.3, 0)]);
  const flagMat = glow('#ffcf5a', 1.8), crossMat = glow('#ff4a3a', 2.2);
  const marks = [];
  const T0 = W.heads3 - 0.05, T1 = W.n67 + 0.5; // (the wave runs over 'heads found 67 snipers')
  found.forEach((i, n) => {
    const f = G(M(cyl(0.02, 1.2, 6), paint('#efe9da'), { at: [0, 0.6, 0] }), M(flagGeo, flagMat, { at: [0, 1.2, 0], cast: false }));
    f.children[1].material.side = THREE.DoubleSide;
    f.position.set(posts[i].x + 0.3, 0, posts[i].z + 0.2);
    f.userData.floats = true;
    g.add(f);
    marks.push({ m: f, t: T0 + (n / (FOUND - 1)) * (T1 - T0) });
  });
  for (const i of missed) {
    const c = G(M(rbox(0.7, 0.12, 0.05, 0.02), crossMat, { rot: [0, 0, 0.785], cast: false }), M(rbox(0.7, 0.12, 0.05, 0.02), crossMat, { rot: [0, 0, -0.785], cast: false }));
    c.position.set(posts[i].x, 1.4, posts[i].z);
    c.userData.floats = true;
    g.add(c);
    marks.push({ m: c, t: W.n71 });
  }
  timed.push((t) => { for (const { m, t: t0 } of marks) { const k = back((t - t0) / 0.25); m.visible = k > 0.001; m.scale.setScalar(Math.max(k, 0.001)); } });

  const SUN = sunAt(MOOD.GOLDEN, 25, 30);
  const shots = [
    { name: 'school: in trials, 67 snipers found out of 71', from: CUT.s11, to: CUT.back, in: 'flash', mood: SUN, shadow: 60, pace: 'push',
      T: [CUT.s11, W.found, W.n71, CUT.back],
      pos: [[0.9, 3.2, 4.6], [0.8, 5.0, 1.5], [0.6, 7.0, -2.0], [0.6, 7.1, -2.3]],
      look: [[0.2, 1.2, -6], [0.3, 0.4, -14], [0.4, 0.0, -20], [0.4, 0.0, -20.3]],
      fov: [42, 46, 50, 50], focus: [5, 12, 18, 18], K: [60, 40, 30, 30], band: 0.03 },
  ];
  const labels = [
    ['IN TRIALS', { at: [0.3, 2.0, -9], from: W.trials - 0.05, to: CUT.back - 0.05, size: 0.045 }],
    ['67 OF 71 FOUND', { at: [0.3, 3.0, -16], from: W.n67 - 0.05, to: CUT.back - 0.05, size: 0.06, icon: 'tick', rim: '#49d67c' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
