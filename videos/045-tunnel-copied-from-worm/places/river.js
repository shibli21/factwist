// 045 place: the RIVERSIDE at Rotherhithe, on the Thames. A paved quay with bollards, casks and a hand crane, brick
// warehouses behind, the river with moored brigs, the far bank (Wapping) across the water. Three spots, three visits:
//   HOOK  x = 0     flight 1 (CUT.s1)  Brunel holds a worm-bored timber (the worm noses out on "worm"), then points out
//                                      over the river (1820s)
//   TALK  x = -36   flight 3 (CUT.s3)  years before: he shows the holes and the shipworm's two shells; a dock worker laughs
//   SHAFT x = 44    flight 5 (CUT.s5)  overcast: the works are shut for years; the dock worker shrugs, "Told you."
//   loop  x = 0     CUT.back           the video loops (timing.json "loop": true): the last line cuts back to the hook and
//                                      flies into flight 1's first pose (loopBack); the place plays at t - LENGTH, its
//                                      state just before frame 0 (the worm inside its hole, Brunel smug at us)
// Space: the river is at z < -2 (water at y = 0), the quay top at y = 1.6. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, iron, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, band, crate, lampPole, pebbles, tufts, signTex, rng, plankTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, smoke } from '@kit/toy/fx.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { loopBack } from '@kit/stage/flight.js';
import { BRUNEL, DOCKER, MINERS, brickTex, pavingTex, boredTimber, brig, warehouse, bollard, barrel, ropeCoil, derrick } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const Q = 1.6; // quay top
const TALK = -36, SHAFT = 44;
const SUN = sunAt(MOOD.GOLDEN, 70, 22);
const SUN2 = sunAt(MOOD.GOLDEN, 40, 24);
const GREY = sunAt(MOOD.OVERCAST, 30, 55);
const between = (t, a, b) => t >= a && t < b;

export function buildRiver() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ---- the river and the quay ----
  const sea = makeSea({ size: 900, color: '#3f6a62', swell: 30, ripple: 6, chop: 0.8, patches: 0.08 });
  sea.mesh.position.set(0, 0, -250);
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  const stone = brickTex('#9a948a', 7, 6, { mortar: '#6a645e' }); stone.repeat.set(300 / 3, 1);
  g.add(M(new THREE.BoxGeometry(300, Q + 2, 0.6), new THREE.MeshStandardMaterial({ map: stone, roughness: 0.8 }), { at: [0, (Q - 2) / 2, -2.3] }));
  const pave = pavingTex('#a39888', 3); pave.repeat.set(300 / 3, 40 / 3);
  g.add(M(new THREE.PlaneGeometry(300, 40), mapped(pave, 0.7), { rot: [-Math.PI / 2, 0, 0], at: [0, Q, 18], cast: false }));
  g.add(M(rbox(300, 0.22, 0.6, 0.05), matte('#c9c2b4', 0.7), { at: [0, Q + 0.05, -1.75] }));
  // timber fenders down the quay wall, green weed at the waterline
  for (let x = -148; x < 150; x += 4) g.add(M(rbox(0.25, Q + 1.4, 0.25, 0.03), mapped(plankTex('#5a4030', 4 + (x & 7), 1), 0.8), { at: [x, (Q - 1.4) / 2, -2.65] }));
  g.add(M(new THREE.PlaneGeometry(300, 0.5), matte('#3f5a3a', 0.9), { at: [0, 0.1, -2.62], cast: false }));
  g.add(pebbles([-140, 2, 140, 14], 2600, 7, ['#6b6672', '#7d7884', '#8a7a6a', '#5a5562']), tufts([-140, 10, 140, 16], 1600, 5));

  // ---- warehouses along the back of the quay, a lane between ----
  const r = rng(11);
  for (let x = -130, i = 0; x < 130; i++) {
    const w = 11 + r() * 6, h = 9 + r() * 6;
    const wh = warehouse({ w, h, d: 10, brick: ['#9a4a34', '#a8633e', '#8a4a3a', '#b0704a'][i % 4], roof: ['#4a4a56', '#5a4a46'][i % 2], seed: 20 + i, floors: Math.round(h / 3.2) });
    at(wh, x + w / 2, Q, 21, Math.PI);
    if (x + w < SHAFT - 14 || x > SHAFT + 20) g.add(wh);
    x += w + 2.5;
  }
  // dressing along the quay edge
  for (let x = -120; x < 120; x += 9) g.add(at(bollard(), x + 0.5, Q, -1.2));
  for (let x = -110; x < 120; x += 23) g.add(at(lampPole(4.2, false), x, Q, 6));
  const heap = (x, z, seed) => {
    const h = new THREE.Group(), rr = rng(seed);
    for (let i = 0; i < 5; i++) h.add(at(barrel(1, seed + i), (rr() - 0.5) * 2.2, 0, (rr() - 0.5) * 1.6, rr() * 3));
    h.add(at(barrel(1, seed + 9), 0.2, 0.64, 0.1, 1), at(crate(0.8, seed), 1.8, 0, 0.5, 0.4), at(crate(0.6, seed + 1), 1.9, 0.8, 0.5, 0.1), at(ropeCoil(), -1.9, 0, 1.0));
    return at(h, x, Q, z);
  };
  g.add(heap(5.5, 3.2, 3), heap(-4.8, 4.8, 9), heap(TALK + 5.5, 3.8, 15), heap(TALK - 6, 2.6, 21), heap(SHAFT - 9, 3.5, 27));
  g.add(at(derrick(6.5, 3.2), -9, Q, -0.4, -0.9), at(derrick(6, 3), TALK + 9, Q, -0.5, -0.6));
  // a hand cart, sacks and timber baulks
  const cart = G(M(rbox(1.6, 0.12, 0.9, 0.03), mapped(plankTex('#9a7048', 8, 5), 0.7), { at: [0, 0.6, 0] }), M(new THREE.TorusGeometry(0.42, 0.06, 8, 18), paint('#5a3a26'), { at: [0, 0.42, 0.52] }), M(new THREE.TorusGeometry(0.42, 0.06, 8, 18), paint('#5a3a26'), { at: [0, 0.42, -0.52] }), M(rbox(1.4, 0.05, 0.05, 0.01), paint('#5a3a26'), { at: [1.4, 0.75, 0.3] }), M(rbox(1.4, 0.05, 0.05, 0.01), paint('#5a3a26'), { at: [1.4, 0.75, -0.3] }));
  for (const [x, z, y] of [[TALK - 2.5, 5.5, 0.4], [7.5, 6.4, -0.8]]) g.add(at(cart.clone(), x, Q, z, y));
  for (const [x, z] of [[TALK + 2.8, 6.0], [-2.2, 6.2], [SHAFT - 4, 5]]) for (let k = 0; k < 3; k++) g.add(M(rbox(3.2, 0.32, 0.32, 0.03), mapped(plankTex('#8a6a44', 30 + k, 1), 0.8), { at: [x, Q + 0.16 + k * 0.32, z + (k % 2) * 0.34], rot: [0, 0.04 * k, 0] }));

  // ---- on the water: brigs at their moorings, a rowing wherry, the far bank ----
  const ships = [
    { s: brig({ name: 'BETSY', hull: '#2a2830', stripe: '#e0b04a', seed: 1 }), x: -18, z: -34, yaw: 0.12, seed: 1 },
    { s: brig({ name: 'WILLIAM', hull: '#2f3f5a', stripe: '#e9dcc0', seed: 2, mast: 12 }), x: 24, z: -52, yaw: -0.1, seed: 2 },
    { s: brig({ name: 'HOPE', hull: '#4a2a26', stripe: '#d9b25a', seed: 3 }), x: -60, z: -78, yaw: 0.25, seed: 3 },
    { s: brig({ name: 'MARY', hull: '#2a3a34', stripe: '#e0b04a', seed: 4, mast: 11 }), x: 62, z: -110, yaw: -0.2, seed: 4 },
  ];
  for (const o of ships) g.add(o.s);
  const wherry = G(M(rbox(4.2, 0.5, 1.2, 0.2), paint('#2f6a8a', { roughness: 0.35 }), { at: [0, 0.15, 0] }), M(rbox(4.0, 0.08, 1.0, 0.03), mapped(plankTex('#c9a874', 7, 5), 0.7), { at: [0, 0.38, 0] }), M(cyl(0.03, 3.4, 6).rotateZ(Math.PI / 2 - 0.3), paint('#b88a52'), { at: [0.2, 0.6, 0.7] }), M(cyl(0.03, 3.4, 6).rotateZ(Math.PI / 2 + 0.3), paint('#b88a52'), { at: [0.2, 0.6, -0.7] }));
  g.add(wherry);
  timed.push((t) => {
    for (const o of ships) { const b = bob(t, o.seed, 0.6); o.s.position.set(o.x, b.y, o.z); o.s.rotation.set(b.roll, o.yaw, b.pitch); }
    const b = bob(t, 9, 1);
    wherry.position.set(10 - (t % 400) * 0.6, b.y, -9);
    wherry.rotation.set(b.roll, 0.1, b.pitch);
  });
  const farBank = new THREE.Group();
  farBank.position.z = -300;
  g.add(farBank);
  farBank.add(M(new THREE.BoxGeometry(900, 4, 30), matte('#7a7068', 0.9), { at: [0, 0, -12] }));
  const fr = rng(31);
  for (let x = -300, i = 0; x < 300; i++) {
    const w = 14 + fr() * 14, h = 10 + fr() * 14;
    const wh = warehouse({ w, h, d: 12, brick: ['#9a5a44', '#a8735a', '#8a5a4a', '#b8846a'][i % 4], roof: '#5a5a66', seed: 50 + i, floors: Math.round(h / 3.6) });
    at(wh, x + w / 2, 2, -8);
    farBank.add(wh);
    x += w + 1 + fr() * 4;
  }
  // a church spire and far masts at the Wapping wharves
  farBank.add(M(rbox(6, 22, 6, 0.1), matte('#c9bca8', 0.7), { at: [40, 13, -20] }), M(new THREE.ConeGeometry(4, 16, 4), matte('#6a6a76', 0.6), { at: [40, 32, -20], rot: [0, Math.PI / 4, 0] }));
  for (let i = 0; i < 14; i++) farBank.add(M(cyl(0.25, 18 + fr() * 6, 6), paint('#8a6a44'), { at: [-200 + i * 30 + fr() * 10, 9, 6] }));
  // haze-softened hills beyond, for a far layer
  for (let i = 0; i < 6; i++) farBank.add(M(new THREE.SphereGeometry(60, 18, 10), matte('#8a8a90', 1), { at: [-300 + i * 120, -30, -140], scale: [1.6, 0.6, 1], cast: false }));
  // chimney smoke over the far bank
  const smokes = [[-60, 26], [20, 30], [110, 24]].map(([x, h], i) => { const s = smoke({ at: [x, h, -305], rate: 3, life: 7, rise: 1.2, drift: [1.0, 0.1], size: [2, 9], color: ['#d8d2d6', '#a9a3af'], opacity: 0.3, seed: 5 + i }); g.add(s.g); return s; });
  timed.push((t) => smokes.forEach((s) => s.update(t)));

  // ---- the shaft (only from 1825): a round brick shaft head, the engine house and its chimney, boarded up ----
  const shaft = new THREE.Group();
  shaft.position.set(SHAFT, Q, 13);
  g.add(shaft);
  const sb = brickTex('#a35a3c', 41, 10, { soot: 0.6 }); sb.repeat.set(16, 2);
  shaft.add(M(new THREE.CylinderGeometry(7.6, 7.6, 3.2, 48, 1, true), new THREE.MeshStandardMaterial({ map: sb, roughness: 0.75, side: THREE.DoubleSide }), { at: [0, 1.6, 0] }));
  shaft.add(M(new THREE.TorusGeometry(7.6, 0.22, 8, 48), matte('#c9c2b4', 0.7), { at: [0, 3.2, 0], rot: [Math.PI / 2, 0, 0] }));
  shaft.add(M(new THREE.CircleGeometry(7.4, 40), matte('#16110e', 1), { rot: [-Math.PI / 2, 0, 0], at: [0, 2.2, 0], cast: false }));
  // a timber headframe over it, idle, with a rope and an empty bucket
  const wood = paint('#6a4a30', { roughness: 0.6 });
  for (const s of [-1, 1]) shaft.add(M(rbox(0.4, 9, 0.4, 0.04), wood, { at: [s * 4, 4.5 + 2.6, -1], rot: [0, 0, s * 0.12] }));
  shaft.add(M(rbox(9, 0.45, 0.45, 0.04), wood, { at: [0, 11.6, -1] }), M(cyl(0.6, 0.3, 18).rotateX(Math.PI / 2), paint('#c44140'), { at: [0, 11.2, -0.6] }));
  shaft.add(M(cyl(0.02, 6.5, 4), matte('#2a2228'), { at: [0, 8.0, -0.6] }), at(barrel(1.1, 77), 0, 4.2, -0.6));
  // the engine house with its tall chimney
  const eh = warehouse({ w: 8, h: 7, d: 7, brick: '#8a4a34', seed: 61, floors: 1 });
  at(eh, 11, 0, -2, -Math.PI / 2);
  shaft.add(eh);
  const ch = brickTex('#8a4a34', 62, 10); ch.repeat.set(3, 10);
  shaft.add(M(cyl(0.9, 22, 16, 1.4), new THREE.MeshStandardMaterial({ map: ch, roughness: 0.8 }), { at: [14.5, 11, 3] }), M(band(0.95, 0.6, 0.12, 16), matte('#3a2a26'), { at: [14.5, 21.6, 3] }));
  // the hoarding round the front of the shaft, its gate chained, a notice; weeds and puddles
  const hoard = mapped(plankTex('#7a6448', 70, 10, [4, 1]), 0.85);
  for (let i = -3; i <= 3; i++) shaft.add(M(rbox(2.2, 2.4, 0.12, 0.02), hoard, { at: [i * 2.25, 1.2, -8.3], rot: [0, (i % 2) * 0.02, (i % 3) * 0.01] }));
  shaft.add(M(rbox(2.4, 0.12, 0.2, 0.02), iron(), { at: [0, 1.4, -8.42] }), M(new THREE.TorusGeometry(0.12, 0.03, 6, 12), iron(), { at: [0.3, 1.2, -8.45] }), M(new THREE.TorusGeometry(0.12, 0.03, 6, 12), iron(), { at: [0.48, 1.12, -8.45], rot: [0, 0.8, 0] }));
  shaft.add(M(new THREE.PlaneGeometry(2.4, 1.4), mapped(signTex(['THAMES TUNNEL', 'WORKS STOPPED'], { w: 512, h: 300, bg: '#efe6d0', fg: '#3a2430', border: '#3a2430' }), 0.6), { at: [-2.4, 1.6, -8.42], rot: [0, Math.PI, 0.04], cast: false }));
  shaft.add(tufts([-8, -9.6, 8, -7.6], 600, 31, null, ['#6a7a4a', '#5f6e40', '#7d8a54']));
  for (const [x, z, s] of [[-3, -10.5, 1.4], [2.5, -11.2, 1.0], [-6, -12, 0.8]]) shaft.add(M(new THREE.CircleGeometry(s, 24), new THREE.MeshPhysicalMaterial({ color: '#5a5f66', roughness: 0.05, clearcoat: 1, envMapIntensity: 1.4 }), { rot: [-Math.PI / 2, 0, 0], at: [x, 0.012, z], scale: [1.4, 1, 1], cast: false }));
  const shaftLamp = G(M(cyl(0.12, 0.3, 8), glow('#ffcf80', 1.4), { at: [0, 0, 0], cast: false }), M(new THREE.ConeGeometry(0.16, 0.12, 8), iron(), { at: [0, 0.21, 0] }));
  at(shaftLamp, -4.2, 2.2, -8.5);
  shaft.add(shaftLamp);

  // ================= HOOK: Brunel and the timber =================
  const B1 = [0, Q, 1.2], B1Y = 1.0;
  const brunel = add('brunel', BRUNEL, { at: B1, yaw: B1Y, face: 'think' });
  const tim1 = boredTimber();
  tim1.userData.floats = true; // held in his hands
  g.add(tim1);
  const fwd = (yaw, d) => [Math.sin(yaw) * d, Math.cos(yaw) * d];
  // the timber in front of his chest, then lowered to his side when he points
  const tim1At = (t) => {
    const low = ease((t - (W.wanted - 0.55)) / 0.5), [fx, fz] = fwd(B1Y, 0.4 - 0.16 * low), [sx, sz] = fwd(B1Y - Math.PI / 2, 0.14 + 0.06 * low);
    return [B1[0] + fx + sx, Q + 0.88 - 0.16 * low, B1[2] + fz + sz];
  };
  const tipL = (t) => { const p = tim1At(t), [sx, sz] = fwd(B1Y + Math.PI / 2, 0.25); return [p[0] + sx, p[1], p[2] + sz]; };
  const tipR = (t) => { const p = tim1At(t), [sx, sz] = fwd(B1Y - Math.PI / 2, 0.25); return [p[0] + sx, p[1], p[2] + sz]; };
  brunel.at(-10).reach(tipR, { hand: 'R' });
  brunel.at(-10).reach(tipL, { hand: 'L', hold: 12.6 });
  brunel.at(-1).lookAt([1.6, 2.9, 2.4], { dur: 1.6 }).face('smug');
  brunel.at(W.worm - 0.35).lookAt(() => tim1At(W.worm), { dur: 1.2 }).face('calm');
  brunel.at(W.thames - 0.2).lookAt([3.0, 3.3, 5.4], { dur: 1.6 }).face('smug');
  // "a tunnel under London's river": he points out over the water
  const ACROSS = [26, 3.5, -46];
  brunel.at(W.wanted + 0.1).point(ACROSS, { hand: 'L', hold: 1.4 }).lookAt([4.5, 3.4, 3.0], { dur: 1.0 }).face('smug');
  brunel.at(W.londons + 0.1).lookAt([1.8, 3.6, 8.2], { dur: 1.2 });
  timed.push((t) => {
    const p = tim1At(t);
    tim1.position.set(...p);
    tim1.rotation.set(0, B1Y, 0.06 * ease((t - (W.wanted - 0.55)) / 0.5));
    // the worm noses out of its hole on "worm" and back in by "you see" (inside at frame 0 and in the loop shot)
    const out = ease((t - (W.worm - 0.35)) / 0.5) * (1 - ease((t - (W.yousee - 0.4)) / 0.6));
    tim1.userData.holder.position.z = tim1.userData.d / 2 - 0.15 + 0.1 * out;
    tim1.userData.worm.userData.rasp(0.35 * Math.sin(t * 9) * out);
  });

  // ================= TALK: the holes, the two shells, and the dock worker =================
  const B2 = [TALK - 0.55, Q, 0.4], B2Y = 0.3, O2 = [TALK + 0.6, Q, 0.75];
  const brunel2 = add('brunel2', BRUNEL, { at: B2, yaw: B2Y, face: 'calm' });
  const onl = add('onlooker', DOCKER, { at: [TALK + 6.5, Q, 1.0], yaw: -1.4, face: 'calm' }); // (off-frame until the camera widens: QA r1-4)
  const tim2 = boredTimber();
  tim2.userData.floats = true; // held in his hands
  g.add(tim2);
  // he lifts the timber up to show it (toward us), taps the holes, then holds it out to the onlooker
  const tim2At = (t) => {
    const up = ease((t - (CUT.s3 - 0.3)) / 0.4), give = ease((t - (W.dock - 0.1)) / 0.5);
    const [fx, fz] = fwd(B2Y + 0.25 * give, 0.4 + 0.1 * give);
    return [B2[0] + fx + 0.12 * give, Q + 0.8 + 0.1 * up - 0.04 * give, B2[2] + fz];
  };
  const t2L = (t) => { const p = tim2At(t), [sx, sz] = fwd(B2Y + Math.PI / 2, 0.25); return [p[0] + sx, p[1], p[2] + sz]; };
  const t2R = (t) => { const p = tim2At(t), [sx, sz] = fwd(B2Y - Math.PI / 2, 0.25); return [p[0] + sx, p[1], p[2] + sz]; };
  brunel2.at(-10).reach(t2L, { hand: 'L' });
  brunel2.at(-10).reach(t2R, { hand: 'R' });
  brunel2.at(CUT.s3 - 1).lookAt(() => tim2At(W.holes), { dur: 3.0 });
  // the right hand taps the holes (it lets go of the timber for it)
  const HOLE = (t) => { const p = tim2At(t), [fx, fz] = fwd(B2Y, 0.08), [sx, sz] = fwd(B2Y - Math.PI / 2, 0.02); return [p[0] + fx + sx, p[1] + 0.03, p[2] + fz + sz]; };
  brunel2.at(W.holes - 0.35).tap(HOLE, [W.holes, W.holes + 0.32, W.holes + 0.64], { hand: 'R', after: 0.2 });
  brunel2.at(W.shipworm - 0.1).lookAt([TALK + 1.2, 3.0, 5.5], { dur: 1.4 }).face('smug');
  brunel2.at(W.dock).lookAt(onl, { dur: 3.2 }).face('calm');
  brunel2.at(W.worm2 + 0.3).face('stern');
  brunel2.at(W.head2).lookAt([TALK + 1.4, 3.0, 5.8], { dur: 1.2 });
  // the onlooker strolls up, laughs, points at the worm, then "holds up a river"
  onl.at(W.dock - 3.3).walkTo(O2, { speed: 1.8, yaw: -0.25 });
  onl.at(W.dock - 2.1).lookAt(() => tim2At(W.dock), { dur: 2.0 });
  onl.at(W.dock - 0.1).laugh(1.0).face('laugh');
  onl.at(W.worm2 - 0.12).point(() => tim2At(W.worm2), { hand: 'R', hold: 0.95 }).lookAt([TALK + 1.4, 3.0, 5.8], { dur: 1.0 }).face('smug');
  onl.at(W.worm2 - 0.1).says(1.0);
  onl.at(W.youve + 0.05).point([TALK + 7, 2.2, -14], { hand: 'L', hold: 0.7 }).lookAt(brunel2, { dur: 0.7 });
  onl.at(W.head2 - 0.15).handsUp(0.9, { face: 'smug', high: 1 }).lookAt([TALK + 1.4, 3.0, 5.8], { dur: 0.8 });
  onl.at(W.youve).says(1.3);
  timed.push((t) => {
    const p = tim2At(t);
    tim2.position.set(...p);
    tim2.rotation.set(0, B2Y + 0.25 * ease((t - (W.dock - 0.1)) / 0.5), 0);
    const out = ease((t - (W.shipworm - 0.4)) / 0.6) * (1 - 0.6 * ease((t - (W.dock + 0.6)) / 0.6));
    tim2.userData.holder.position.z = tim2.userData.d / 2 - 0.15 + 0.1 * out;
    tim2.userData.worm.userData.rasp(0.4 * Math.sin(t * 10) * out);
    tim2.userData.worm.rotation.z = 0.2 * Math.sin(t * 4) * out;
  });

  // ================= SHAFT: the works stopped =================
  const onl3 = add('onlooker3', DOCKER, { at: [SHAFT - 7.5, Q, 1.4], yaw: Math.PI / 2, face: 'smug' });
  const guard = add('guard', MINERS[2], { at: [SHAFT + 1.2, Q, 3.6], yaw: Math.PI + 0.35, face: 'sad' });
  onl3.at(CUT.s5 - 0.8).walkTo([SHAFT - 4.6, Q, 1.2], { speed: 1.6, yaw: Math.PI - 0.35 });
  onl3.at(W.stopped + 0.2).lookAt([SHAFT - 2.4, Q + 1.6, 4.6], { dur: 1.1 });
  onl3.at(W.dock2 - 0.1).lookAt([SHAFT - 4.0, 3.2, -5.0], { dur: 3 }).face('smug');
  onl3.at(W.shrugged - 0.1).shrug(1.1);
  onl3.at(W.told).says(1.3);
  onl3.at(W.rivers - 0.1).point([SHAFT - 2.4, Q + 2.4, 4.6], { hand: 'R', hold: 0.6 });
  onl3.at(W.worms).laugh(0.9).face('laugh');
  guard.at(-10).handsOnHips();
  guard.at(CUT.s5).lookAt(onl3, { dur: 6 });
  guard.at(W.worms + 0.1).shakeHead(1.2);

  // ---- effects: footfall dust ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.22, color: '#b9ae9e', life: 0.55, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
  timed.push((t) => dust.update(t));

  // ---- the flights ----
  const shots = [
    // the worm in the timber and Brunel's face, then back and round as he points out over the Thames
    { name: 'river: the engineer and the worm, and the river to tunnel under', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 22,
      T: [CUT.s1, W.thames, W.brunel, W.londons, CUT.s2],
      pos: [[2.52, 2.95, 2.81], [3.2, 3.1, 4.6], [2.2, 3.3, 7.0], [1.8, 3.6, 8.2], [1.7, 3.7, 8.6]],
      look: [[0.25, 2.8, 1.35], [0.3, 2.7, 0.9], [-1.0, 2.5, -3.0], [-0.9, 2.4, -5], [-0.9, 2.4, -5.4]],
      fov: [30, 30, 32, 34, 34], focusOn: [0.2, 2.7, 1.3], K: [55, 60, 80, 90, 90], band: 0.04 },
    // the holes and the worm, close; then out to the onlooker laughing; then the river behind them
    { name: 'river: the holes and the shells, and the dock worker laughs', from: CUT.s3, to: CUT.s4, in: 'cut', mood: SUN2, shadow: 22,
      T: [CUT.s3, W.holes + 0.3, W.shells, W.laughed, W.plank, W.thames2, CUT.s4],
      pos: [[TALK + 0.15, 2.85, 4.8], [TALK + 0.2, 2.83, 4.4], [TALK + 0.2, 3.0, 5.4], [TALK + 0.3, 3.0, 7.6], [TALK + 0.45, 3.05, 7.9], [TALK + 0.6, 3.15, 8.2], [TALK + 0.7, 3.2, 8.4]],
      look: [[TALK - 0.42, 2.62, 0.75], [TALK - 0.42, 2.62, 0.75], [TALK - 0.1, 2.6, 0.6], [TALK + 0.05, 2.55, 0.6], [TALK + 0.05, 2.55, 0.6], [TALK, 2.5, -1], [TALK - 0.1, 2.5, -2]],
      fov: [28, 26, 28, 32, 32, 33, 33], focusOn: [TALK, 2.6, 0.7], K: [50, 50, 70, 90, 90, 100, 100], band: 0.04 },
    // years later, a grey day: the boarded shaft; the onlooker walks up and shrugs
    { name: 'river: the works stopped for years', from: CUT.s5, to: CUT.s6, in: 'flash', mood: GREY, shadow: 30,
      T: [CUT.s5, W.dock2, W.told, CUT.s6],
      // (QA r1-7: the sign in the back left and the dock worker in the middle right stay in one frame; the camera pushes)
      pos: [[SHAFT - 3.5, 3.5, -7.8], [SHAFT - 3.5, 3.3, -6.6], [SHAFT - 3.6, 3.1, -5.4], [SHAFT - 3.6, 3.05, -5.0]],
      look: [[SHAFT - 3.4, 2.8, 2.6], [SHAFT - 3.5, 2.75, 2.2], [SHAFT - 3.7, 2.7, 1.8], [SHAFT - 3.7, 2.7, 1.7]],
      fov: [40, 38, 36, 36], focusOn: [SHAFT - 3.2, 2.6, 1.0], K: 80, band: 0.04 },
  ];
  // the loop: the last line cuts back here and flies into flight 1's first pose, frame 0's picture
  shots.push(loopBack(shots[0], CUT.back, CUT.end - 1 / 30, { lead: 0.15, name: 'loop: back to the engineer and the worm, frame 0' }));
  const labels = [
    ['1820s', { at: [0.9, 4.0, 0.2], from: W.y1820s, to: W.londons - 0.1, size: 0.06 }],
    ['THE THAMES', { at: [6, 4.5, -14], from: W.londons - 0.2, to: CUT.s2 - 0.05, size: 0.05 }],
    ['MARC BRUNEL', { at: [-0.9, 3.9, 0.6], from: W.brunel - 0.1, to: W.wanted + 0.9, size: 0.05 }],
    ['SHIPWORM', { at: (t) => { const p = tim2At(t); return [p[0] + 0.55, p[1] + 0.12, p[2] + 0.1]; }, from: W.shipworm, to: W.shells - 0.05, size: 0.05, icon: 'dot' }],
    ['HARD SHELLS', { at: (t) => { const p = tim2At(t); return [p[0] + 0.55, p[1] + 0.12, p[2] + 0.1]; }, from: W.shells, to: W.dock - 0.05, size: 0.05, icon: 'dot' }],
    ['WORK STOPPED', { at: [SHAFT - 2.4, 3.95, 4.4], from: W.stopped, to: W.dock2 + 0.6, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
  ];

  return {
    g, cast, shots, labels,
    update(gt) {
      const t = gt >= CUT.back ? gt - CUT.end : gt; // the loop shot shows this place just before frame 0
      const hook = t < CUT.s2, talk = between(t, CUT.s3, CUT.s4), late = t >= CUT.s5;
      shaft.visible = late;
      tim1.visible = hook;
      tim2.visible = talk;
      const show = { brunel: hook, brunel2: talk, onlooker: talk, onlooker3: late, guard: late };
      for (const ro of cast.roles) ro.actor.g.visible = !!show[ro.name];
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
