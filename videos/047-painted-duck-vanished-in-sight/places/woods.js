// 047 place: THE WOODS' EDGE, New Hampshire hills (not named), an afternoon. Birches, ferns, a dry stone wall, a
// fence. One visit (CUT.s3): Thayer with his sketchbook watches a small brown bird on a birch branch; it shows its dark
// back, then flutters and shows its white belly; he taps the sketch: the pale belly must hide them.
// Depth plan: the bird on its branch near (upper frame), Thayer behind it (lower middle), the wood far.
// The camera pushes from the two of them to the bird, then eases back as he taps the sketch.
import * as THREE from 'three';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { pebbles, tufts, forestHill, grassTex } from '@kit/toy/parts.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  M, G, at, rbox, cyl, F, paint, matte, mapped, canvasTex, rng, TAU, seg, sm,
  THAYER, songbird, birch, fern, mushroom, stoneWall, drawSketch, plankTex,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 55, 32);
const BRANCH = [0.12, 2.0, 0.9];
const TH = [-0.45, 0, -1.3], TY = 0.42;

export function buildWoods() {
  const g = new THREE.Group(), timed = [];
  // the ground: grass with leaves, scatter
  g.add(M(new THREE.PlaneGeometry(160, 160), mapped(grassTex(4, '#6f8a4a', [60, 60]), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, -40], cast: false }));
  const r = rng(5);
  const leaf = new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide });
  for (let i = 0; i < 160; i++) g.add(M(new THREE.CircleGeometry(0.035, 6), leaf.clone(), { rot: [-Math.PI / 2, 0, r() * 6], at: [(r() - 0.5) * 8, 0.004 + i * 0.00002, -3 + r() * 6], cast: false }));
  g.children.slice(-160).forEach((m, i) => m.material.color.set(['#c98a3a', '#a8642a', '#d9b04a', '#8a5a2a'][i % 4]));
  g.add(pebbles([-6, -6, 6, 3], 400, 3), tufts([-8, -8, 8, 4], 1400, 7));
  g.add(at(forestHill({ w: 140, h: 40, d: 80, trees: 9000, seed: 4, size: 0.5 }), 0, -6, -70));
  // birches: the one with the bird's branch near the camera at right, others round about
  const near = birch(7.5, 3);
  at(near, 1.25, 0, 0.75);
  g.add(near);
  const branch = M(cyl(0.025, 1.05, 8, 0.04), matte('#d9d4ca', 0.8), { at: [BRANCH[0] + 0.45, BRANCH[1] - 0.02, BRANCH[2]], rot: [0, 0, Math.PI / 2 + 0.06] });
  g.add(branch);
  for (const [k, dx] of [[0, 0.6], [1, 0.85]]) g.add(M(new THREE.IcosahedronGeometry(0.13, 1), new THREE.MeshStandardMaterial({ color: ['#8aa64c', '#6f8f40'][k], roughness: 1, flatShading: true }), { at: [BRANCH[0] + dx, BRANCH[1] + 0.1, BRANCH[2] - 0.08 * k] }));
  for (const [x, z, h, s] of [[-2.4, -2.6, 8, 5], [2.8, -3.8, 7, 7], [-4.2, -6, 9, 9], [4.5, -7, 8, 11], [-1.2, -9, 9, 13], [1.6, -12, 10, 15], [-6, -2, 7, 17]]) g.add(at(birch(h, s), x, 0, z));
  for (const [x, z, s] of [[-1.3, -0.6, 1], [0.9, -2.2, 0.8], [-2.2, -1.0, 1.2], [1.8, -0.4, 0.9], [-0.6, 0.6, 0.7], [2.3, 1.6, 1]]) g.add(at(fern(Math.round(x * 10), s), x, 0, z));
  for (const [x, z, c] of [[-0.9, -0.9, '#c44140'], [-0.8, -0.95, '#c44140'], [0.6, -1.0, '#e0b04a'], [1.5, 0.5, '#c44140']]) g.add(at(mushroom(1.3, c), x, 0, z));
  g.add(at(stoneWall(9, 4), -0.5, 0, -2.8, 0.05));
  // a rail fence going off to the left, a fallen log, the sketching stool
  const rail = mapped(plankTex('#8a6a48', 9, 1), 0.85);
  for (let i = 0; i < 5; i++) g.add(M(rbox(0.1, 1.1, 0.1, 0.02), rail, { at: [-3.5 - i * 1.8, 0.55, -1.0 - i * 0.6] }));
  for (const y of [0.45, 0.9]) g.add(M(rbox(7.5, 0.07, 0.06, 0.02), rail, { at: [-7.1, y, -2.2], rot: [0, -0.32, 0] }));
  g.add(M(cyl(0.18, 2.2, 12), matte('#6a5040', 0.95), { at: [2.0, 0.18, -1.6], rot: [0, 0.6, Math.PI / 2] }));
  const stoolG = G(M(rbox(0.36, 0.04, 0.3, 0.01), F.wood('#9a6a3c', 3), { at: [0, 0.44, 0] }), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => M(cyl(0.015, 0.44, 6), F.wood('#7a5030', 4), { at: [a * 0.14, 0.22, b * 0.11] })));
  g.add(at(stoolG, -0.95, 0, -1.6, 0.3));
  // his satchel by the stool, a water jar
  g.add(M(rbox(0.34, 0.24, 0.12, 0.04), matte('#7a5a3a', 0.7), { at: [-0.75, 0.12, -1.9], rot: [0, 0.4, 0.05] }));

  // ---- the bird ----
  const bird = songbird(0.24);
  g.add(bird);
  bird.userData.floats = true; // (it perches on the branch; it flutters up off it)
  const hop = (t) => sm(seg(t, W.pale - 0.25, W.pale + 0.1)) * (1 - sm(seg(t, W.sure - 0.1, W.sure + 0.3)));
  timed.push((t) => {
    const k = hop(t);
    bird.position.set(BRANCH[0], BRANCH[1] + 0.025 + 0.05 * k, BRANCH[2]);
    // side-on to us, beak to the left; on "pale underneath" it flutters up and rolls its white belly toward us
    bird.rotation.set(0, -Math.PI / 2 + 0.25, 0);
    bird.userData.body.rotation.set(0, 0, 0);
    bird.userData.body.rotation.x = 0;
    bird.rotation.z = 0;
    bird.rotateOnAxis(new THREE.Vector3(0, 0, 1), 1.15 * k); // roll the belly toward the camera (+z)
    bird.userData.body.rotation.y = 0.05 * Math.sin(t * 2.3) * (1 - k);
    bird.userData.pose({ spread: k, flap: t * 3.2 });
  });

  // ---- Thayer and his sketchbook ----
  const cast = makeCast(g);
  const th = cast.add('thayer', makeStickman(THAYER), { at: TH, yaw: TY, face: 'think' });
  const book = G(M(rbox(0.3, 0.022, 0.24, 0.005), paint('#3a4a5a', { roughness: 0.5 }), { at: [0, 0, 0] }));
  const page = F.card(canvasTex(320, 256, drawSketch), 0.28, 0.22, { flat: true, rough: 0.7 });
  page.position.y = 0.0125;
  book.add(page);
  g.add(book);
  // held in the left hand in front of his chest, tipped up toward us
  cast.attach(book, -20, th.actor.sockets.handL, { pos: [0.08, 0.0, 0.05], rot: [0.9, 0.3, 0] });
  th.at(-20).carry({ hand: 'L', carry: [0.25, -0.2, 0.7] });
  th.at(CUT.s3 - 0.5).lookAt(() => [BRANCH[0], BRANCH[1] + 0.1, BRANCH[2]], { dur: W.sure - CUT.s3 + 0.3 }).face('think');
  th.at(W.dark - 0.2).face('wide');
  th.at(W.sure - 0.1).lookAt([0.6, 1.6, 4.0], { dur: 1.8 }).face('smug');
  const PAGE = () => { book.updateWorldMatrix(true, false); const v = new THREE.Vector3(0.04, 0.02, 0).applyMatrix4(book.matrixWorld); g.worldToLocal(v); return v.toArray(); };
  th.at(W.belly - 0.35).tap(PAGE, [W.belly, W.hid, W.hid + 0.32], { hand: 'R' });

  const shots = [
    { name: 'woods: the bird is dark on top and pale below', from: CUT.s3, to: CUT.s4, in: 'cut', mood: SUN, shadow: 8, pace: 'push',
      T: [CUT.s3, W.dark, W.pale, W.sure, CUT.s4],
      pos: [[0.45, 2.25, 4.4], [0.25, 2.5, 2.6], [0.22, 2.42, 2.35], [0.15, 2.2, 3.8], [0.12, 2.15, 4.1]],
      look: [[-0.05, 1.5, -0.5], [0.03, 1.96, 0.8], [0.04, 1.98, 0.8], [-0.12, 1.45, -0.8], [-0.15, 1.43, -0.9]],
      fov: [32, 30, 30, 32, 32], focus: [4.2, 1.95, 1.65, 5.0, 5.4], K: 50, band: 0.05 },
  ];
  const labels = [
    ['DARK ON TOP', { at: [BRANCH[0], BRANCH[1] + 0.32, BRANCH[2]], from: W.dark - 0.05, to: W.sure - 0.15, size: 0.05 }],
    ['PALE BELOW', { at: [BRANCH[0], BRANCH[1] - 0.22, BRANCH[2]], from: W.pale - 0.05, to: W.sure - 0.15, size: 0.05, rim: '#f6f3ec' }],
    ['PALE BELLY HIDES?', { at: [TH[0] + 0.1, 1.95, TH[2]], from: W.belly - 0.1, to: CUT.s4 - 0.05, size: 0.048, rim: '#f6c35a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
