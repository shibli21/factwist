// 008 place: the REVEAL, a hunter's back yard at night. Lantern light, a trap full of rats, a basket of tails, and
// a nest under the house shown in x-ray, so we can see the rats breeding inside.
//   flight 6 (CUT.s6-s7)  "here is what was happening": the hunter holds a rat, snips the tail off with shears
//                           (the tail is a simple shape; no blood), drops it in his basket and lets the rat go; it runs
//                           to the nest; a glowing loop draws itself round the yard; young rats with fresh tails
//                           crawl out of the nest: MORE TAILS
// One push along the line from the left of the yard through the hunter to the nest: the hunter near, the rat's run and
// the loop along the line, the nest far. (The lantern post stands off the line, left of it.)
// Local space: the hunter kneels at the origin facing +z; the house wall at z = -2.4; the nest at (3.2, 0, -1.5).
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, crate, tufts, pebbles, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { puffs, smoke, glint } from '@kit/toy/fx.js';
import { xray } from '@kit/toy/labels.js';
import { makeRat, ratRun, ratTail } from '@kit/toy/animals.js';
import { makeCast, makeStickman } from '@kit/actor';
import { HUNTER, conicalHat, shears, basket, basketHeap, cage, lantern, plasterTex, pottedPalm, shutteredWindow, sack } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
export const NIGHT_YARD = { ...MOOD.NIGHT, sunDir: dir(30, 45), sun: '#9fb4e8', sunI: 1.6, top: '#1a2a5a', hor: '#4a5a8a', envI: 1.1, haze: '#2a3456', hazeD: 0.014, charTint: '#f0e4d0', charShadow: [0.62, 0.6, 0.74], bloom: 0.9, exposure: 1.3, sat: 1.1 };
const NEST = [3.2, 0, -1.55];
const BASKET = [-0.62, 0, 0.32];
const RELEASE = [0.5, 0.3, 0.7];

export function buildYard() {
  const g = new THREE.Group();
  const timed = [];
  // ---- ground and the house behind ----
  const dirt = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#6a5440'; c.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 1600; i++) { const v = 80 + r() * 50; c.fillStyle = `rgba(${v + 20},${v},${v - 20},0.35)`; c.beginPath(); c.ellipse(r() * w, r() * h, 2 + r() * 8, 2 + r() * 5, r() * 3, 0, TAU); c.fill(); } }, { repeat: [10, 10] });
  g.add(M(new THREE.PlaneGeometry(40, 40), mapped(dirt, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [1, 0, 4], cast: false }));
  g.add(pebbles([-4, -2, 6, 5], 900, 11, ['#7a6a5a', '#5a4a3e', '#8a7a68']), tufts([-6, -2.2, 8, 6], 700, 12, (x, z) => Math.hypot(x - 1.4, z + 0.3) > 2.4));
  const wallM = mapped(plasterTex('#c9b08a', 31), 0.9);
  g.add(M(new THREE.BoxGeometry(14, 6, 0.3), wallM, { at: [1, 3, -2.55] }));
  g.add(M(rbox(14.2, 0.4, 0.4, 0.02), mapped(plasterTex('#8a7a68', 32), 0.9), { at: [1, 0.2, -2.3] }));
  const roof = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#7a3a2a'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 12) { c.fillStyle = 'rgba(30,10,8,0.4)'; c.fillRect(x, 0, 3, h); } }, { repeat: [14, 1] });
  g.add(M(rbox(14.4, 0.1, 1.4, 0.02), mapped(roof, 0.6), { at: [1, 3.1, -1.9], rot: [0.4, 0, 0] }));
  const win = shutteredWindow(1.0, 1.1, { color: '#6a4a2a', lit: true });
  win.userData.floats = true; // hung on the house wall
  g.add(at(win, -1.8, 1.3, -2.38));
  g.add(M(rbox(1.0, 2.1, 0.08, 0.02), paint('#4a3426', { roughness: 0.5 }), { at: [5.2, 1.05, -2.36] }), M(new THREE.PlaneGeometry(0.2, 1.6), glow('#ffb860', 1.0), { at: [5.75, 1.0, -2.38], cast: false }));
  // bamboo fences at the sides
  for (const [x0, z0, x1, z1] of [[-5, -2.3, -5, 5], [7.5, -2.3, 7.5, 5]]) for (let i = 0; i < 30; i++) { const k = i / 29; g.add(M(cyl(0.04, 1.7 + (i % 3) * 0.1, 6), matte(['#a88a50', '#98804a', '#b8964e'][i % 3], 0.7), { at: [x0 + (x1 - x0) * k, 0.85, z0 + (z1 - z0) * k] })); }
  // yard dressing: water jars, a woodpile, a washing line, banana plants, sacks, the trap, the lantern post
  for (const [x, z, s] of [[-3.6, -1.6, 1], [-3.0, -1.9, 0.8], [6.3, -1.2, 0.9]]) g.add(at(G(M(lathe([[0, 0], [0.3, 0.05], [0.38, 0.4], [0.3, 0.7], [0.18, 0.78], [0.2, 0.82], [0, 0.8]], 20), paint('#7a4a30', { roughness: 0.4 }), { scale: s })), x, 0, z));
  const wood = new THREE.Group();
  for (let i = 0; i < 14; i++) wood.add(M(cyl(0.07, 1.1, 8), matte(['#8a6a44', '#7a5a3a', '#9a7a50'][i % 3], 0.8), { at: [-0.4 + (i % 5) * 0.16, 0.07 + Math.floor(i / 5) * 0.13, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(at(wood, -3.9, 0, 0.2, 0.3));
  g.add(M(pipe([[-4.9, 2.2, 1.6], [-1, 1.9, 1.9], [3, 2.0, 2.4], [7.4, 2.2, 2.6]], 0.006, 4, 40), matte('#d9d0c0'), { cast: false }));
  for (const [x, c] of [[-3.2, '#c44140'], [-2.6, '#e9e0c8'], [5.6, '#3e5a86']]) { const cl = M(new THREE.PlaneGeometry(0.5, 0.7), matte(c, 0.9, { side: THREE.DoubleSide }), { at: [x, 1.6, x < 0 ? 1.75 : 2.5], rot: [0, 0.1, 0] }); cl.userData.floats = true; g.add(cl); } // washing on the line
  g.add(at(pottedPalm(2.2, 41), -4.4, 0, -1.8), at(pottedPalm(2.0, 42), 6.8, 0, -1.9));
  g.add(at(sack('#a8946a'), 4.6, 0.38, -2.0), at(crate(0.6, 7), 5.6, 0, -1.9, 0.3));
  const post = G(M(cyl(0.05, 2.0, 8), matte('#5a4030'), { at: [0, 1.0, 0] }), M(pipe([[0, 1.95, 0], [0.35, 2.05, 0]], 0.02, 5, 6), iron(0.4)));
  const lan = lantern('#f0b040', true);
  lan.position.set(0.38, 2.0, 0);
  post.add(lan);
  at(post, -2.6, 0, 0.6);
  g.add(post);
  const lampL = new THREE.PointLight('#ffc070', 7, 8, 2);
  lampL.position.set(-2.22, 1.5, 0.6);
  g.add(lampL);
  const faceL = new THREE.PointLight('#ffc888', 5, 5, 2);
  faceL.position.set(0.3, 1.1, 1.4);
  g.add(faceL);
  const winL = new THREE.PointLight('#ffb060', 2.5, 6, 2);
  winL.position.set(-1.8, 1.8, -1.6);
  g.add(winL);
  // the trap with rats in it, and the basket of tails
  const trap = cage(0.6, 0.35, 0.4);
  at(trap, 0.95, 0, 0.15, -0.4);
  g.add(trap);
  const inTrap = [0, 1, 2].map((i) => { const r = makeRat({ size: 0.24, seed: 700 + i }); at(r.g, -0.18 + i * 0.18, 0.014, (i - 1) * 0.06, i * 1.9); trap.add(r.g); return r; });
  const bk = basket(0.3, 0.32, { seed: 9 });
  at(bk, ...BASKET);
  g.add(bk);
  const heap = basketHeap(0.3, 0.32, 70, 13);
  at(heap, ...BASKET);
  heap.userData.show(55);
  g.add(heap);

  // ---- the nest under the house, in x-ray: a crate on its side, stuffed with rags and rats ----
  const nest = new THREE.Group();
  at(nest, NEST[0], NEST[1], NEST[2], -0.5);
  g.add(nest);
  const box = crate(0.95, 9);
  nest.add(box);
  const nestMat = xray(box, '#59d8ff', { gain: 0.9, fill: 0.05 });
  nest.add(M(new THREE.SphereGeometry(0.4, 14, 8, 0, TAU, 0, Math.PI / 2), matte('#8a7350', 0.95), { scale: [1, 0.25, 1], cast: false }));
  const nestRats = [];
  for (let i = 0; i < 7; i++) { const small = i > 2, r = makeRat({ size: small ? 0.2 : 0.3, seed: 720 + i, fur: small ? '#a09490' : '#7f7477' }); const a = i * 0.9; at(r.g, Math.cos(a) * 0.25, 0.06, Math.sin(a) * 0.22, a + 1.5); nest.add(r.g); nestRats.push(r); }
  const nestLight = new THREE.PointLight('#59d8ff', 2.2, 3, 2);
  nestLight.position.set(NEST[0], 0.8, NEST[2] + 0.6);
  g.add(nestLight);

  // ---- the hunter ----
  const cast = makeCast(g, { ground: () => 0 });
  const hunter = cast.add('hunter', makeStickman(HUNTER[0]), { at: [0, 0, 0], yaw: -0.45, face: 'smug' });
  conicalHat(hunter.actor, '#e2cf98', 0.12);
  hunter.at(-10).kneel({ at: [0, 0, 0], yaw: -0.45 });
  const held = makeRat({ size: 0.34, seed: 710, ink: true });
  g.add(held.g);
  held.g.userData.floats = true; // in his hand, then running
  const sh = shears();
  g.add(sh);
  cast.attach(held.g, -10, hunter.actor.sockets.handL, { pos: [0.0, 0.08, 0.02], rot: [-Math.PI / 2, 0, Math.PI / 2] });
  cast.attach(sh, -10, hunter.actor.sockets.handR, { pos: [0, 0.02, 0.02] });
  hunter.at(-10).carry({ hand: 'L', carry: [0.15, -0.12, 0.62] });
  hunter.at(-10).carry({ hand: 'R', carry: [0.3, -0.35, 0.45] });
  hunter.at(-10).lookAt(() => [0.1, 0.75, 0.55]);
  // the snip: a quick close of the shears at the tail's root, then the rat is set down and let go
  const tailRoot = () => { held.g.updateWorldMatrix(true, true); const p = held.joints[0].getWorldPosition(new THREE.Vector3()); g.worldToLocal(p); return p.toArray(); };
  cast.update(W.tail2);
  g.updateMatrixWorld(true);
  const CUT_P = tailRoot();
  hunter.at(W.tail2 - 0.45).tap(CUT_P, [W.tail2], { hand: 'R', lift: 0.3, after: 0.35 });
  hunter.at(W.tail2 + 0.3).lookAt([1.6, 1.2, 4.5], { dur: 0.8 }).face('smug');
  hunter.at(W.letGo - 0.4).putDown(held.g, RELEASE, { hand: 'L', dur: 0.36, rot: [0, 0.6, 0] });
  hunter.at(W.letGo).lookAt((t) => held.g.position.toArray(), { dur: 2.2 });
  hunter.at(W.moreTails - 0.4).lookAt([1.6, 1.2, 4.5], { dur: 1.5 }).face('happy');
  hunter.at(W.moreTails - 0.2).nod(2);
  // the loose tail: falls from the shears into the basket
  const loose = ratTail({ len: 0.3, seed: 77, ink: true });
  g.add(loose);
  loose.userData.floats = true; // falls from the shears into the basket
  const FALL = 0.45;
  timed.push((t) => {
    held.setTail(t < W.tail2);
    loose.visible = t >= W.tail2;
    if (!loose.visible) return;
    const k = Math.min(1, (t - W.tail2) / FALL);
    loose.position.set(CUT_P[0] + (BASKET[0] - CUT_P[0]) * k, CUT_P[1] + (BASKET[1] + 0.34 - CUT_P[1]) * k + 0.35 * Math.sin(Math.PI * k), CUT_P[2] + (BASKET[2] - CUT_P[2]) * k);
    loose.rotation.set(0.3 * k, 2.6 * k, 1.2 * (1 - k));
  });
  // released: it runs to the nest
  const RUN_PATH = [RELEASE, [0.62, 0, 0.82], [1.6, 0, 0.6], [2.6, 0, -0.4], [NEST[0] - 0.2, 0, NEST[2] + 0.35], [NEST[0], 0, NEST[2] + 0.05]];
  const RUN_T = W.letGo + 0.2;
  // the young: three crawl out of the nest toward the hunter on "more tails"
  const young = [0, 1, 2].map((i) => { const r = makeRat({ size: 0.22, seed: 760 + i, fur: '#a09490' }); r.g.userData.floats = true; g.add(r.g); return r; });
  const YOUNG = young.map((r, i) => ({ path: [[NEST[0] + 0.02 * i, 0, NEST[2] + 0.05], [NEST[0] - 0.3 - i * 0.2, 0, NEST[2] + 0.6 + i * 0.15], [2.0 - i * 0.3, 0, 0.1 + i * 0.35]], t0: W.breed + 0.3 + i * 0.35 }));
  timed.push((t) => {
    if (t >= RUN_T) ratRun(held, t, { path: RUN_PATH, t0: RUN_T, speed: 2.2 });
    else if (t >= W.letGo) held.pose({ t });
    else held.pose({ run: 0.4, phase: t * 3, t }); // it wriggles in his hand
    young.forEach((r, i) => { r.g.visible = t >= YOUNG[i].t0; if (r.g.visible) ratRun(r, t, { path: YOUNG[i].path, t0: YOUNG[i].t0, speed: 0.9 }); });
    inTrap.forEach((r) => r.pose({ t }));
    nestRats.forEach((r) => r.pose({ t: t * 1.3 }));
    nestMat.uniforms.uGain.value = 0.9 + 0.7 * Math.exp(-Math.max(0, t - W.breed) * 1.5) * (t > W.breed ? 1 : 0);
  });

  // ---- the loop: a glowing path on the ground, drawn from the hunter to the nest and back ----
  const loopPts = [];
  for (let i = 0; i <= 64; i++) { const a = Math.PI * 0.62 - (i / 64) * TAU * 0.92; loopPts.push(new THREE.Vector3(1.55 + Math.cos(a) * 2.05, 0.03, -0.35 + Math.sin(a) * 1.35)); }
  const loopGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loopPts), 160, 0.035, 6, false);
  const loop = M(loopGeo, glow('#ffd23e', 2.6), { cast: false, receive: false });
  g.add(loop);
  const heads = [0.3, 0.62, 0.95].map((u) => { const c = M(new THREE.ConeGeometry(0.1, 0.24, 10), glow('#ffd23e', 2.6), { cast: false, receive: false }); const curve = new THREE.CatmullRomCurve3(loopPts), p = curve.getPointAt(Math.min(0.999, u)), d = curve.getTangentAt(Math.min(0.999, u)); c.position.copy(p); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); g.add(c); return { c, u }; });
  const LOOP_T = [W.letGo, W.moreTails - 0.2];
  timed.push((t) => {
    const k = Math.min(1, Math.max(0, (t - LOOP_T[0]) / (LOOP_T[1] - LOOP_T[0])));
    loop.visible = k > 0;
    loopGeo.setDrawRange(0, Math.floor((loopGeo.index.count / 6) * k) * 6);
    heads.forEach((h) => { h.c.visible = k >= h.u; });
  });

  // ---- effects: moths at the lantern, a little dust when the rat lands ----
  const dust = puffs();
  g.add(dust.g);
  dust.burst(W.letGo + 0.3, [0.62, 0.04, 0.82], { count: 3, size: 0.2, color: '#9a8a70', life: 0.5, spread: 0.18, opacity: 0.35, seed: 3 });
  const stars = glint([{ at: () => { sh.updateWorldMatrix(true, false); const p = sh.getWorldPosition(new THREE.Vector3()); g.worldToLocal(p); return [p.x, p.y + 0.1, p.z]; }, size: 0.35, t0: W.tail2 - 0.02, dur: 0.25 }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); lampL.intensity = 7 * (0.93 + 0.07 * Math.sin(t * 8)); });

  const shots = [
    // ONE push along the line left-front -> hunter -> nest: the hunter snips on "tail", the rat runs away along the line on
    // "let go" and the nest (x-ray) is the far end of the same line; the camera barely turns
    { name: 'yard: the hunter cuts off the tail, lets the rat go, it breeds', from: CUT.s6, to: CUT.s7, in: 'cut', mood: NIGHT_YARD, shadow: 10, hazeD: 0.02,
      T: [CUT.s6, W.cut, W.tail2, W.letGo, W.breed, W.moreTails, CUT.s7],
      pos: [[-4.7, 1.8, 5.0], [-4.6, 1.6, 4.7], [-4.4, 1.4, 4.4], [-4.3, 1.4, 4.2], [-4.2, 1.6, 4.1], [-4.15, 1.7, 4.0], [-4.1, 1.7, 3.95]],
      look: [[0.0, 0.7, 0.2], [0.1, 0.62, 0.3], [0.2, 0.55, 0.5], [0.9, 0.4, 0.2], [2.7, 0.5, -1.0], [2.4, 0.4, -0.7], [2.4, 0.4, -0.7]],
      fov: [36, 35, 34, 34, 34, 36, 36], focus: [7.6, 7.2, 6.7, 6.5, 9.6, 9.3, 9.2], K: [50, 50, 55, 55, 50, 46, 46], pace: 'push', band: 0.05 },
  ];
  const labels = [
    ['CUT', { at: () => [CUT_P[0] + 0.55, CUT_P[1] + 0.6, CUT_P[2]], from: W.tail2, to: W.letGo + 0.3, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ['LET GO', { at: [RELEASE[0] + 0.3, 0.6, RELEASE[2]], from: W.letGo + 0.1, to: W.breed + 0.1, size: 0.05, icon: 'tick' }],
    ['BREEDS', { at: [NEST[0], 1.35, NEST[2]], from: W.breed, to: CUT.s7 - 0.05, size: 0.05, rim: '#59d8ff' }],
    ['MORE TAILS', { at: [1.8, 0.9, 0.3], from: W.moreTails, to: CUT.s7 - 0.05, size: 0.065, icon: 'tri' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      cast.update(t);
      for (const f of timed) f(t);
    },
  };
}
