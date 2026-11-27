// 029 place: the POND. A reedy pond on a golden morning, a dead branch over the water where a kingfisher sits, a
// stone lantern and a bench on the far bank where Nakatsu stands, and behind him the line on its viaduct.
// Three visits, one flight each:
//   flight 1 (CUT.s1)  hook        the kingfisher dives; pull back across the water to Nakatsu lowering his binoculars
//                                  as the long-nosed train slides along the viaduct behind him ("saw the nose of a train")
//   flight 4 (CUT.s4)  1990s       Nakatsu watches birds (EIJI NAKATSU); the dive, HARDLY A SPLASH; the colleague walks
//                                  up, shakes his head and says his line, thumbing at the blunt test train on the viaduct
//   flight 8 (CUT.s8)  last line   low over the water: the bird dives while the long nose passes behind
// Local space: the pond is round the origin; the far bank (people, bench, lantern) at -z; the viaduct along x at VZ;
// the cameras stand on the near side (+z) and look north (-z), with the sun behind them.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, steel, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pipe, scatter, tufts, pebbles, tree, poleLine, grassTex, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import { makeKingfisher, kingfisherDive } from '@kit/toy/animals.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeBulletTrain } from '../train.js';
import { viaduct, masts, house, tunnelHill, binoculars, BINO_GRIP } from '../props.js';
import { NAKATSU, COLLEAGUE } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const SUN = sunAt(MOOD.GOLDEN, 18, 24);
const SUN_LOW = sunAt(MOOD.GOLDEN, 30, 17);
const VH = 4.8, RAIL = VH + 0.12 + 0.55; // the viaduct deck and its rail top
const LINE = { at: [-9.5, 0, -40], rot: 0.3 }; // the viaduct runs through this point, turned so it recedes to the right
const lineXZ = (s) => [LINE.at[0] + Math.cos(LINE.rot) * s, LINE.at[2] - Math.sin(LINE.rot) * s];
const WATER_Y = 0.03;
const PERCH = [-3.6, 1.36, -2.3], PERCH_YAW = 0.75; // the kingfisher sits on the tip of the branch, facing the water
const SPOT = [[-2.35, WATER_Y, -0.95], [-2.45, WATER_Y, -1.05], [-2.2, WATER_Y, -0.9]];
const NAK_AT = [-2.6, 0, -7.6];
// the three dives: beak into the water on these times
export const ENTRY = [W.saw + 0.05, W.water, W.beak3 - 0.05];
const between = (t, a, b) => t >= a && t < b;

function waterTex() {
  return canvasTex(512, 512, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2);
    g.addColorStop(0, '#3f8fae'); g.addColorStop(0.8, '#2f7590'); g.addColorStop(1, '#3d6a5a');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    const r = rng(5);
    c.strokeStyle = 'rgba(220,240,255,0.16)'; c.lineWidth = 2;
    for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, l = 10 + r() * 40; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y + (r() - 0.5) * 3); c.stroke(); }
  });
}

export function buildPond() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);

  // ---- ground: grass, a mud rim, the water, a gravel path along the far bank ----
  g.add(M(new THREE.PlaneGeometry(500, 400), mapped(grassTex(6, '#6f8a48', [140, 110]), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.02, 0], cast: false }));
  g.add(M(new THREE.CircleGeometry(1, 64), matte('#6b5a44', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.005, 0], scale: [9.6, 6.6, 1], cast: false }));
  g.add(M(new THREE.CircleGeometry(1, 64), new THREE.MeshPhysicalMaterial({ map: waterTex(), roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.7 }), { rot: [-Math.PI / 2, 0, 0], at: [0, WATER_Y, 0], scale: [9, 6, 1], cast: false }));
  const path = canvasTex(256, 256, (c, w, h) => { const r = rng(9); c.fillStyle = '#b5a68a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const v = 140 + r() * 70; c.fillStyle = `rgba(${v},${v - 12},${v - 30},0.6)`; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3); } }, { repeat: [30, 1] });
  g.add(M(new THREE.PlaneGeometry(120, 1.8), mapped(path, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.008, -8.6], cast: false }));
  const offWater = (x, z) => (x / 9.9) ** 2 + (z / 6.9) ** 2 > 1 && Math.abs(z + 8.6) > 1.0;
  g.add(tufts([-30, -20, 30, 16], 9000, 3, offWater), pebbles([-20, -9.6, 20, -7.6], 1500, 4));
  const r = rng(11);
  // stones round the rim, reeds and rushes, lily pads with flowers on the water
  g.add(scatter(new THREE.IcosahedronGeometry(0.28, 1), matte('#8a8590', 0.85), 70, (i, d) => {
    const a = (i / 70) * TAU + r() * 0.05, k = 1.02 + r() * 0.08;
    d.position.set(Math.cos(a) * 9.2 * k, 0.05, Math.sin(a) * 6.2 * k);
    d.scale.set(0.7 + r() * 0.9, 0.45 + r() * 0.4, 0.7 + r() * 0.9);
    d.rotation.set(r(), r() * 6, r());
  }, { cast: true, colors: ['#8a8590', '#77727e', '#9a958c', '#6f6a74'] }));
  // reed clumps at these angles round the rim (none in front of the perch, the people or the near-side cameras)
  const CLUMPS = [-0.15, 0.25, -2.9, -0.55, 2.6, 3.3, -2.45];
  const reedGeo = new THREE.ConeGeometry(0.035, 1.6, 5);
  reedGeo.translate(0, 0.8, 0);
  g.add(scatter(reedGeo, matte('#6f8d42', 0.9), 840, (i, d) => {
    const a = CLUMPS[i % CLUMPS.length] + (r() - 0.5) * 0.3, k = 0.92 + r() * 0.16;
    d.position.set(Math.cos(a) * 9 * k, 0, Math.sin(a) * 6 * k);
    d.scale.set(1, 0.6 + r() * 0.8, 1);
    d.rotation.set((r() - 0.5) * 0.25, 0, (r() - 0.5) * 0.25);
  }, { colors: ['#6f8d42', '#86a24c', '#5d7a38', '#9aa85a'] }));
  g.add(scatter(new THREE.CylinderGeometry(0.05, 0.05, 0.28, 8), matte('#6a4430', 0.8), 70, (i, d) => {
    const a = CLUMPS[i % CLUMPS.length] + (r() - 0.5) * 0.25, k = 0.94 + r() * 0.1;
    d.position.set(Math.cos(a) * 9 * k, 1.2 + r() * 0.5, Math.sin(a) * 6 * k);
  }));
  const pad = new THREE.CircleGeometry(0.34, 16, 0.3, TAU - 0.6);
  pad.rotateX(-Math.PI / 2);
  g.add(scatter(pad, paint('#4e8a3a', { roughness: 0.4, clearcoat: 0.5 }), 30, (i, d) => {
    const a = r() * TAU, k = 0.3 + r() * 0.6;
    const x = Math.cos(a) * 9 * k + 1.0, z = Math.sin(a) * 6 * k + 0.6;
    if (Math.hypot(x - SPOT[0][0], z - SPOT[0][2]) < 1.5) return false;
    d.position.set(x, WATER_Y + 0.01, z);
    d.rotation.y = r() * 6;
    d.scale.setScalar(0.7 + r() * 0.8);
  }, { colors: ['#4e8a3a', '#5d9a44', '#3f7a34'] }));
  for (const [x, z, c] of [[2.4, 1.2, '#f4b8c8'], [3.6, -0.4, '#ffffff'], [0.4, 2.8, '#f4b8c8'], [-0.6, 0.9, '#ffffff']]) g.add(M(new THREE.SphereGeometry(0.12, 10, 6, 0, TAU, 0, 1.2), paint(c, { roughness: 0.4 }), { at: [x, WATER_Y + 0.05, z] }), M(new THREE.SphereGeometry(0.05, 8, 6), paint('#f0c23a'), { at: [x, WATER_Y + 0.1, z] }));

  // ---- the dead branch over the water (the perch), with a forked twig and a root stump ----
  const bark = matte('#6a5242', 0.85);
  g.add(M(pipe([[-7.0, -0.1, -5.6], [-6.0, 0.55, -4.7], [-4.7, 1.05, -3.3], [-3.55, 1.3, -2.25]], 0.085, 8, 30), bark));
  g.add(M(pipe([[-5.1, 0.9, -3.75], [-5.0, 1.5, -3.9], [-5.1, 1.95, -4.2]], 0.035, 6, 14), bark));
  g.add(M(pipe([[-6.0, 0.55, -4.7], [-6.6, 1.2, -4.6]], 0.04, 6, 10), bark));
  g.add(M(new THREE.IcosahedronGeometry(0.4, 1), matte('#5a4a3c', 0.9), { at: [-7.1, 0.05, -5.7], scale: [1.4, 0.7, 1.1] }));

  // ---- the far bank: stone lantern, bench with a notebook and a thermos, a sign, a bird box on a post ----
  const stone = paint('#a8a29a', { roughness: 0.65, clearcoat: 0.1 });
  const lantern = G(
    M(cyl(0.38, 0.18, 6), stone, { at: [0, 0.09, 0] }), M(cyl(0.12, 0.7, 10), stone, { at: [0, 0.53, 0] }),
    M(cyl(0.34, 0.14, 6), stone, { at: [0, 0.95, 0] }), M(rbox(0.46, 0.4, 0.46, 0.04), stone, { at: [0, 1.22, 0] }),
    M(new THREE.ConeGeometry(0.52, 0.32, 6), stone, { at: [0, 1.6, 0] }), M(new THREE.SphereGeometry(0.09, 10, 8), stone, { at: [0, 1.82, 0] }),
    M(rbox(0.22, 0.2, 0.05, 0.01), matte('#2a2424', 0.9), { at: [0, 1.22, 0.215], cast: false }),
  );
  g.add(at(lantern, 1.8, 0, -7.4, 0.2));
  const bench = new THREE.Group();
  const wood = paint('#9a6a3c', { roughness: 0.5, clearcoat: 0.4 });
  for (let i = 0; i < 4; i++) bench.add(M(rbox(1.8, 0.05, 0.11, 0.015), wood, { at: [0, 0.45, -0.2 + i * 0.13] }));
  for (let i = 0; i < 2; i++) bench.add(M(rbox(1.8, 0.11, 0.04, 0.015), wood, { at: [0, 0.7 + i * 0.16, -0.27], rot: [-0.15, 0, 0] }));
  for (const x of [-0.75, 0.75]) bench.add(M(rbox(0.06, 0.45, 0.5, 0.01), steel(0.35), { at: [x, 0.22, -0.02] }), M(rbox(0.06, 0.5, 0.05, 0.01), steel(0.35), { at: [x, 0.65, -0.3] }));
  bench.add(M(rbox(0.22, 0.03, 0.16, 0.01), paint('#2f6fb3', { roughness: 0.4 }), { at: [-0.35, 0.49, 0.0], rot: [0, 0.3, 0] }));
  bench.add(M(cyl(0.05, 0.26, 12), paint('#c8312c'), { at: [0.45, 0.6, 0.0] }), M(cyl(0.052, 0.04, 12), steel(0.25), { at: [0.45, 0.75, 0.0] }));
  bench.add(M(rbox(0.36, 0.3, 0.2, 0.06), paint('#5a6a3a', { roughness: 0.6 }), { at: [0.05, 0.62, 0.05] })); // a rucksack
  g.add(at(bench, -6.0, 0, -9.3, 0.15));
  const sign = G(M(rbox(0.1, 1.3, 0.1, 0.02), wood, { at: [0, 0.65, 0] }), M(rbox(1.2, 0.6, 0.05, 0.02), wood, { at: [0, 1.4, 0] }), M(new THREE.PlaneGeometry(1.08, 0.5), mapped(signTex(['WILD BIRDS', { t: 'PLEASE BE QUIET', size: 0.5 }], { w: 512, h: 240, bg: '#f2ead6', fg: '#2a3a2a', border: '#4a6a3a' }), 0.6), { at: [0, 1.4, 0.03], cast: false }));
  g.add(at(sign, 4.6, 0, -8.0, -0.25));
  const birdbox = G(M(cyl(0.05, 2.0, 8), wood, { at: [0, 1.0, 0] }), M(rbox(0.32, 0.4, 0.3, 0.03), paint('#6a8a5a', { roughness: 0.5 }), { at: [0, 2.15, 0] }), M(rbox(0.42, 0.05, 0.4, 0.01), paint('#c8312c', { roughness: 0.4 }), { at: [0, 2.39, 0], rot: [0, 0, 0.12] }), M(cyl(0.05, 0.05, 12), matte('#1c1b20', 1), { at: [0, 2.2, 0.15], rot: [Math.PI / 2, 0, 0] }));
  g.add(at(birdbox, -9.0, 0, -6.2, 0.6));
  // trees round the pond (mid layer), a fence behind the path
  for (const [x, z, h, s] of [[-12, -4, 8, 1], [-15, 3, 7, 2], [11, -5.5, 9, 3], [14.5, 1.5, 7.5, 4], [-15, -13, 6.5, 5], [9, -13, 7, 6], [19, -3, 8, 7], [-20, -8, 9, 8]]) g.add(at(tree(h, s), x, 0, z));
  const fence = new THREE.Group();
  for (let i = 0; i < 26; i++) fence.add(M(rbox(0.08, 0.9, 0.08, 0.01), wood, { at: [-25 + i * 2, 0.45, 0] }));
  for (const y of [0.4, 0.75]) fence.add(M(rbox(50, 0.05, 0.04, 0.01), wood, { at: [0, y, 0] }));
  g.add(at(fence, 0, 0, -10.2));
  // near side: a few stones and reeds in the foreground, a fishing float sign post
  g.add(at(G(M(cyl(0.05, 1.0, 8), wood, { at: [0, 0.5, 0] }), M(new THREE.SphereGeometry(0.1, 12, 8), paint('#e0453a'), { at: [0, 1.05, 0] })), 4.8, 0, 5.7));

  // ---- behind: fields, houses, the viaduct with its masts, a pole line, forested hills ----
  for (const [x, z, s, ry] of [[-28, -18, 3, 0.1], [-40, -21, 5, -0.15], [20, -18, 7, 0.2], [32, -22, 8, -0.1]]) g.add(at(house(s), x, 0, z, ry));
  const line = new THREE.Group();
  line.position.set(...LINE.at);
  line.rotation.y = LINE.rot;
  g.add(line);
  line.add(viaduct(-200, 200, VH, { seed: 4, step: 20 }));
  line.add(masts(-190, 190, { step: 50, z: 4.2, y: VH + 0.12 }));
  g.add(poleLine([-60, 0, -14], [60, 0, -14], 7, 7));
  for (const [x, z, w, h, s] of [[-70, -120, 150, 46, 1], [60, -140, 170, 56, 2], [-10, -185, 240, 70, 3]]) g.add(at(tunnelHill({ w, h, d: w * 0.6, trees: 2600, seed: s, size: 0.6 }), x, -2, z));

  // ---- the trains on the viaduct: the long nose in the hook and the last line, the blunt test train in the 1990s ----
  const longT = makeBulletTrain({ nose: 'long', cars: 4 });
  const testT = makeBulletTrain({ nose: 'blunt', cars: 4 });
  line.add(longT, testT);
  // positions along the line (s): the nose comes into view from the left on "nose", and behind the bird on "beak"
  const longX = (t) => (t < CUT.s4 ? -4 + 13 * (t - W.noseOf) : -14 + 14 * (t - W.beak3));
  const testX = (t) => 5 + 10 * (t - W.building);
  timed.push((t) => {
    longT.visible = t < CUT.s2 || t >= CUT.s8;
    if (longT.visible) { const x = longX(t); longT.position.set(x, RAIL, 0); longT.userData.roll(x); }
    testT.visible = between(t, CUT.s4, CUT.s5);
    if (testT.visible) { const x = testX(t); testT.position.set(x, RAIL, 0); testT.userData.roll(x); }
  });
  const onLine = (s, y, dz = 0) => { const [x, z] = lineXZ(s); return [x - Math.sin(LINE.rot) * dz, y, z - Math.cos(LINE.rot) * dz]; };

  // ---- the kingfisher and its (small) splashes ----
  const kf = makeKingfisher({ size: 0.34 });
  g.add(kf.g);
  const ripples = [], drops = puffs();
  g.add(drops.g);
  ENTRY.forEach((te, i) => {
    const p = SPOT[i];
    for (let k = 0; k < 3; k++) {
      const m = M(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: '#e8f6ff', transparent: true, opacity: 0, depthWrite: false }), { rot: [-Math.PI / 2, 0, 0], at: [p[0], WATER_Y + 0.008, p[2]], cast: false });
      g.add(m);
      ripples.push({ m, t0: te + k * 0.22, grow: 1.1 - k * 0.15 });
    }
    drops.burst(te + 0.02, [p[0], WATER_Y + 0.05, p[2]], { count: 5, size: 0.07, color: '#f2fbff', life: 0.45, spread: 0.16, rise: 0.35, opacity: 0.85, seed: 30 + i });
    drops.burst(te + 0.5, [p[0], WATER_Y + 0.05, p[2]], { count: 4, size: 0.06, color: '#f2fbff', life: 0.35, spread: 0.12, rise: 0.4, opacity: 0.8, seed: 40 + i });
  });
  timed.push((t) => {
    const i = t < CUT.s4 ? 0 : t < CUT.s8 ? 1 : 2;
    kingfisherDive(kf, t, { perch: PERCH, yaw: PERCH_YAW, water: SPOT[i], entry: ENTRY[i] });
    for (const rp of ripples) {
      const a = t - rp.t0, on = a > 0 && a < 1.6;
      rp.m.visible = on;
      if (!on) continue;
      rp.m.scale.setScalar(0.05 + rp.grow * Math.sqrt(a) * 0.85);
      rp.m.material.opacity = 0.75 * (1 - a / 1.6);
    }
    drops.update(t);
  });

  // ---- people ----
  const nak = cast.add('nakatsu', makeStickman(NAKATSU), { at: NAK_AT, yaw: 0.45, face: 'calm' });
  const col = cast.add('colleague', makeStickman(COLLEAGUE), { at: [6.5, 0, -8.3], yaw: -1.6, face: 'deadpan' });
  const bino = binoculars();
  g.add(bino);
  cast.attach(bino, -10, nak.actor.sockets.handR, BINO_GRIP);
  // flight 1: watching the bird through the binoculars, lowering them on "saw" with a smile
  nak.at(-1).carry({ hand: 'R', carry: [0.3, -0.3, 0.45] });
  nak.at(-1).binoculars(W.saw + 0.9).lookAt(PERCH, { dur: W.saw + 1 });
  nak.at(W.saw).lookAt(() => kf.head, { dur: 1.8 }).face('happy');
  // flight 4: binoculars up at the bird; lowers them to watch the dive; turns to the colleague
  nak.at(CUT.s4 - 0.5).binoculars(W.dive - CUT.s4 + 0.3).lookAt(PERCH, { dur: W.dive - CUT.s4 + 0.6 }).face('calm');
  nak.at(W.dive - 0.2).carry({ hand: 'R', carry: [0.3, -0.3, 0.45] });
  nak.at(W.dive + 0.1).lookAt(() => kf.head, { dur: W.splash - W.dive + 0.4 }).face('wide');
  nak.at(W.splash).face('happy');
  nak.at(W.shook - 0.25).lookAt(col, { dur: CUT.s5 - W.shook + 0.5 });
  nak.at(W.train2 - 0.2).shrug(0.9, { face: 'smug' });
  // flight 8: watching again
  nak.at(CUT.s8 - 0.5).lookAt(() => kf.head, { dur: 3 }).face('happy');
  // the colleague walks along the path while the camera watches the dive, and stops beside Nakatsu, facing him
  const COL_AT = [-1.3, 0, -7.35];
  col.at(W.dive - 2.95).walkTo(COL_AT, { speed: 1.7, yaw: -0.75 });
  col.at(W.shook - 0.3).lookAt(nak, { dur: 1.5 });
  col.at(W.shook).shakeHead(2).face('deadpan');
  col.at(W.aBird - 0.3).shrug(0.85, { face: 'smug' }).says(0.6).lookAt([1.5, 1.6, 4], { dur: 0.9 });
  col.at(W.aBird + 0.45).point(() => onLine(testX(W.building) - 6, RAIL + 2), { hand: 'R', hold: 1.2 }).says(1.0).lookAt(nak, { dur: 1.5 });

  // ---- dust on footfalls, glints on the train and the bird ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.2, color: '#c9b99a', life: 0.5, spread: 0.18, opacity: 0.3, seed: Math.round(e.t * 100) });
  const stars = glint([
    { at: (t) => onLine(longX(t) - 6, RAIL + 3.0, 1.3), size: 1.4, t0: W.noseOf + 0.5 },
    { at: (t) => onLine(longX(t) - 7, RAIL + 2.9, 1.3), size: 1.2, t0: W.beak3 + 0.1 },
    { at: [PERCH[0] + 0.05, PERCH[1] + 0.2, PERCH[2] + 0.1], size: 0.18, t0: 0.4 },
  ]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });

  // ---- flights ----
  const shots = [
    // ONE flight: close on the bird; it dives; back across the water to Nakatsu, the long nose sliding along behind him
    { name: 'pond: he looked at a kingfisher and saw the nose of a train', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 22,
      T: [CUT.s1, ENTRY[0] - 0.62, ENTRY[0] - 0.32, ENTRY[0] - 0.02, W.noseOf + 0.25, CUT.s2],
      pos: [[-2.75, 1.58, -0.85], [-2.6, 1.6, -0.55], [-2.1, 1.6, 0.2], [-1.4, 1.3, 0.6], [-0.9, 1.0, 0.4], [-0.7, 0.9, 0.8]],
      look: [[-3.55, 1.45, -2.3], [-3.45, 1.55, -2.2], [-3.0, 1.45, -1.9], [-2.35, 0.35, -1.0], [-2.6, 1.5, -7.6], [-2.7, 1.55, -8.6]],
      fov: [26, 27, 30, 32, 37, 38], focus: [1.7, 1.75, 2.3, 2.0, 8.0, 9.4], K: [40, 40, 45, 50, 90, 100], band: 0.04 },
    // ONE flight: Nakatsu with binoculars, across to the dive, back to the two of them and the test train
    { name: 'pond: Nakatsu watched birds; a colleague shook his head', from: CUT.s4, to: CUT.s5, in: 'flash', mood: SUN, shadow: 22,
      T: [CUT.s4, W.birds, W.dive - 0.25, W.water - 0.35, W.water + 0.1, W.splash + 0.25, W.shook + 0.25, W.building, CUT.s5],
      pos: [[-1.7, 1.65, -1.4], [-1.85, 1.65, -1.6], [-1.7, 1.55, 0.3], [-1.5, 1.45, 0.6], [-1.2, 1.2, 0.8], [-0.8, 1.3, 1.5], [-1.4, 1.65, -0.5], [-1.5, 1.75, 0.4], [-1.5, 1.8, 0.8]],
      look: [[-2.6, 1.45, -7.6], [-2.6, 1.45, -7.6], [-3.5, 1.4, -2.25], [-3.1, 1.35, -1.8], [-2.45, 0.5, -1.05], [-2.4, 0.5, -1.3], [-1.95, 1.3, -7.5], [-2.0, 1.75, -8.0], [-2.0, 1.85, -8.4]],
      fov: [30, 29, 33, 33, 30, 32, 32, 34, 34], focus: [6.3, 6.1, 3.2, 2.8, 2.2, 3.4, 7.0, 8.4, 8.8], K: [70, 70, 60, 55, 50, 60, 80, 90, 90], band: 0.04 },
    // ONE flight: low over the water, the bird dives as the long nose passes on the viaduct
    { name: 'pond: the bang was beaten by a beak', from: CUT.s8, to: CUT.end, in: 'flash', mood: SUN_LOW, shadow: 22,
      T: [CUT.s8, W.beaten, CUT.end],
      pos: [[-2.35, 1.3, -0.4], [-2.1, 1.35, 0.3], [-1.8, 1.32, 0.9]],
      look: [[-3.65, 1.62, -2.4], [-3.5, 1.45, -2.25], [-2.9, 0.95, -1.6]],
      fov: [34, 38, 40], focus: [2.4, 2.9, 3.0], K: 24, band: 0.06 },
  ];

  const labels = [
    ['KINGFISHER', { at: () => [kf.g.position.x, kf.g.position.y + 0.45, kf.g.position.z], from: W.kingfisher - 0.1, to: ENTRY[0] - 0.3, size: 0.05 }],
    ['EIJI NAKATSU', { at: [NAK_AT[0], 2.3, NAK_AT[2]], from: W.eiji, to: W.dive - 0.5, size: 0.05 }],
    ['HARDLY A SPLASH', { at: [SPOT[1][0], 0.55, SPOT[1][2]], from: W.hardly, to: W.colleague - 0.05, size: 0.048, icon: 'tick' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      col.actor.g.visible = between(t, CUT.s4, CUT.s5);
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
