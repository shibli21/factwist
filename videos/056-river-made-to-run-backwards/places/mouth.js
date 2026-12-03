// 056 place: the RIVER MOUTH at Chicago, where the river meets Lake Michigan. Five visits, one flight each:
//   s1   (CUT.s1)   the hook, today: from over the lake, a push into the mouth; arrows and ice floes on the river run
//                   inland, away from the lake (the river runs backwards)
//   s2   (CUT.s2)   before 1871: a woman drinks from her tin cup by the lake; the camera rises past her and out over the
//                   water: a brown plume pours from the river mouth into the lake and creeps toward the intake crib
//   s4   (CUT.s4)   1885, the storm: rain, a choppy lake; the brown surge reaches the crib (WATER FOULED)
//   s8   (CUT.s8)   January 1900: the arrows swing round, the plume is drawn back into the river (RIVER REVERSED)
//   loop (CUT.back) the closing shot flies into flight 1's first pose (loopBack); the place plays at t - LENGTH there,
//                   its state just before frame 0
// Space: the lake at x > 0, the land at x < 0 with its top at y = Q; the river runs along x in z = -RW..RW; water at
// y = 0. The intake crib stands out on the lake at CRIB. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, crate, pebbles, tufts, tree, signTex, rng, plankTex, forestHill } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs } from '@kit/toy/fx.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { loopBack } from '@kit/stage/flight.js';
import {
  WOMAN, pavingTex, brickTex, warehouse, grainElevator, swingBridge, tug, schooner, intakeCrib, arrowGeo, leaf, iceFloe,
  bollard, barrel, gasLamp, lifebuoy, rain, rod,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const END = CUT.end;
const Q = 1.6, RW = 12, BRIDGE_X = -46;
const CRIB = [150, 0, 20];
const MOUTH = [2, 0, 0];
// a clear morning (the hook and the loop), a bright day (before 1871), the 1885 storm, January 1900 (cold and clear)
const MORNING = { ...sunAt(MOOD.GOLDEN, 120, 24), top: '#6f92c6', hor: '#d9d2cc', haze: '#b4b8c4', hazeD: 0.0045, sat: 1.1 };
const DAYL = { ...sunAt(MOOD.DAY, 220, 40), hazeD: 0.004 };
const STORM = { ...sunAt(MOOD.OVERCAST, 200, 40), top: '#5d6272', hor: '#959aa6', gnd: '#4a4c54', haze: '#8a8e9c', hazeD: 0.008, sunI: 1.0, envI: 1.2 };
const WINTER = { ...sunAt(MOOD.DAY, 150, 18), sun: '#fff0e0', top: '#7ea2cc', hor: '#e4e8ee', haze: '#cdd6e2', hazeD: 0.005 };

// the flow: dir = -1 runs inland (west, -x), +1 runs into the lake. S(t) = the distance a floating thing has drifted.
const TA = W.turned - 0.05, TB = W.turned + 0.55, V = 1.6;
const dirAt = (t) => (t < CUT.s2 ? -1 : t < TA ? 1 : t < TB ? 1 - (2 * (t - TA)) / (TB - TA) : -1);
const drift = (t) => {
  if (t < CUT.s2) return -V * t;
  if (t < TA) return V * t;
  if (t < TB) return V * (TA + (t - TA) - (t - TA) ** 2 / (TB - TA));
  return V * (TA - (t - TB));
};
// how far the brown plume reaches from the mouth toward the crib (0 none .. 1 at the crib)
const plumeAt = (t) => {
  if (t < CUT.s2) return 0;
  if (t < CUT.s3) return 0.12 + 0.18 * ease((t - CUT.s2) / 2.2) + 0.55 * ease((t - W.but) / 5.2);
  if (t < CUT.s4) return 0.85;
  if (t < CUT.s5) return 0.55 + 0.47 * ease((t - CUT.s4 - 0.2) / (W.fouled - CUT.s4 - 0.1));
  return 0.75 * (1 - ease((t - W.turned + 0.1) / 0.9));
};
const old = (t) => t >= CUT.s2 && t < TB; // the river runs into the lake (brown)

// a soft round alpha mask for the plume blobs
let _soft;
const softMask = () => (_soft ||= canvasTex(128, 128, (c, w, h) => {
  const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#c8c8c8'); g.addColorStop(1, '#000000');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
}, { srgb: false }));

export function buildMouth() {
  const g = new THREE.Group(), timed = [];

  // ---- the lake and the river: one water surface at y = 0 (the land covers it where it stands) ----
  const sea = makeSea({ size: 1400, color: '#2a7590', swell: 60, ripple: 8, chop: 0.5, patches: 0.06, rough: 0.2 });
  sea.mesh.position.set(300, 0, 0);
  g.add(sea.mesh);
  timed.push((t) => {
    sea.update(t);
    const k = t >= CUT.s4 && t < CUT.s5 ? 1.5 : 0.5;
    sea.mat.normalScale.set(0.6 * k, 0.6 * k); sea.mat.clearcoatNormalScale.set(0.7 * k, 0.7 * k);
  });

  // ---- the land on both sides of the river, stone quay walls, paving ----
  const wallT = brickTex('#a8a092', 7, 6, { mortar: '#6a645e' });
  const wallM = (len) => { const t = wallT.clone(); t.needsUpdate = true; t.repeat.set(len / 3, 1); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }); };
  const pave = pavingTex('#a39888', 3); pave.repeat.set(140, 100);
  for (const s of [-1, 1]) {
    // a block from the river's edge to far inland: top at Q
    g.add(M(new THREE.BoxGeometry(420, Q + 3, 400), wallM(420), { at: [-210, (Q - 3) / 2, s * (RW + 200)] }));
    g.add(M(new THREE.PlaneGeometry(420, 400), mapped(pave, 0.7), { rot: [-Math.PI / 2, 0, 0], at: [-210, Q + 0.01, s * (RW + 200)], cast: false }));
    g.add(M(rbox(420, 0.2, 0.6, 0.05), matte('#c9c2b4', 0.7), { at: [-210, Q + 0.06, s * (RW + 0.3)] }));
    g.add(M(new THREE.PlaneGeometry(420, 0.5), matte('#3f5a3a', 0.9), { at: [-210, 0.12, s * (RW - 0.01)], rot: [0, s > 0 ? Math.PI : 0, 0], cast: false }));
    // the piers that run out into the lake from each side of the mouth
    g.add(M(new THREE.BoxGeometry(46, Q + 3, 4), wallM(46), { at: [23, (Q - 3) / 2, s * (RW + 2)] }));
    g.add(M(rbox(46, 0.2, 4.2, 0.05), matte('#c9c2b4', 0.7), { at: [23, Q + 0.06, s * (RW + 2)] }));
    for (let x = 4; x < 46; x += 8) g.add(at(bollard(), x, Q + 0.16, s * (RW + 0.8)));
  }
  // the lakefront promenade wall along x = 0 (south of the mouth, where the woman stands) is the block's face
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(190, 0.5), matte('#3f5a3a', 0.9), { at: [0.01, 0.12, s * (RW + 4 + 95)], rot: [0, Math.PI / 2, 0], cast: false }));
  // a lighthouse at the end of the north pier
  const lh = new THREE.Group();
  lh.add(M(cyl(1.6, 9, 20, 2.0), paint('#e9e1cf', { roughness: 0.4 }), { at: [0, 4.5, 0] }), M(new THREE.TorusGeometry(1.75, 0.12, 6, 24), paint('#c8202e'), { at: [0, 3, 0], rot: [Math.PI / 2, 0, 0] }));
  lh.add(M(cyl(1.3, 1.6, 12), new THREE.MeshPhysicalMaterial({ color: '#fff3d0', emissive: '#ffc060', emissiveIntensity: 0.4, roughness: 0.1 }), { at: [0, 9.8, 0] }), M(new THREE.ConeGeometry(1.7, 1.4, 12), paint('#c8202e', { roughness: 0.35 }), { at: [0, 11.3, 0] }));
  lh.add(M(cyl(1.9, 0.2, 20), iron(0.4), { at: [0, 9.0, 0] }));
  g.add(at(lh, 44, Q, RW + 2));

  // ---- warehouses along both banks, facing the river; the grain elevator; the city behind ----
  const r = rng(11);
  for (const s of [-1, 1]) for (let x = -230, i = 0; x < -8; i++) {
    const w = 10 + r() * 7, h = 9 + r() * 7;
    if (x + w > BRIDGE_X - 4 && x < BRIDGE_X + 4) { x += 10; continue; }
    const wh = warehouse({ w, h, d: 10, brick: ['#9a4a34', '#a8633e', '#8a4a3a', '#b0704a', '#c9a27a'][i % 5], roof: ['#4a4a56', '#5a4a46'][i % 2], seed: 20 + i + (s > 0 ? 40 : 0), floors: Math.round(h / 3.2), sign: i === 2 && s < 0 ? 'CHICAGO RIVER' : i === 4 && s > 0 ? 'LUMBER' : null });
    at(wh, x + w / 2, Q, s * (RW + 9.5), s > 0 ? Math.PI : 0);
    g.add(wh);
    x += w + 2.5;
  }
  g.add(at(grainElevator(3, 'ELEVATOR A'), -14, Q, RW + 34, Math.PI));
  // the city behind: blocks of brick and stone, a church spire, chimneys with smoke
  const cr = rng(31), cols = ['#a8633e', '#b9a58a', '#9a4a34', '#d6c8ae', '#8a6a54', '#c9a27a'];
  for (let i = 0; i < 70; i++) {
    const w = 8 + cr() * 10, h = 8 + cr() * 18, x = -40 - cr() * 260, z = (cr() < 0.5 ? -1 : 1) * (44 + cr() * 140);
    g.add(M(rbox(w, h, w, 0.2), paint(cols[i % 6], { roughness: 0.55, clearcoat: 0.25 }), { at: [x, Q + h / 2, z], cast: false }));
  }
  g.add(M(rbox(6, 26, 6, 0.1), matte('#c9bca8', 0.7), { at: [-120, Q + 13, -70] }), M(new THREE.ConeGeometry(4.2, 18, 4), matte('#5a5a66', 0.6), { at: [-120, Q + 35, -70], rot: [0, Math.PI / 4, 0] }));
  const chimneys = [[-90, 30, 60], [-150, 34, -40], [-60, 26, -90], [-200, 30, 90]];
  for (const [x, h, z] of chimneys) g.add(M(cyl(1.0, h, 12, 1.5), matte('#8a4a34', 0.8), { at: [x, Q + h / 2, z] }));
  const smokes = chimneys.map(([x, h, z], i) => { const s = smoke({ at: [x, Q + h, z], rate: 3, life: 8, rise: 1.4, drift: [1.6, 0.4], size: [2, 10], color: ['#cfc8cc', '#9a94a0'], opacity: 0.32, seed: 4 + i }); g.add(s.g); return s; });
  timed.push((t) => smokes.forEach((s) => s.update(t)));
  g.add(at(forestHill({ w: 900, h: 20, d: 120, trees: 2600, seed: 6, size: 1.6, base: '#4a6a44' }), -520, -6, 0, Math.PI / 2));

  // ---- the swing bridge across the river ----
  const br = swingBridge({ L: 2 * RW + 6, Wd: 6, deckY: Q + 0.55 });
  g.add(at(br, BRIDGE_X, 0, 0));

  // ---- the lakeshore south of the mouth: the promenade where the woman drinks ----
  const WZ = -20, WX = -3.4;
  for (let z = -60; z < -16; z += 9) g.add(at(gasLamp(3.4), -1.2, Q, z));
  const rail = iron(0.4);
  g.add(rod([-0.4, Q + 1.0, -80], [-0.4, Q + 1.0, -15.4], 0.04, rail), rod([-0.4, Q + 0.5, -80], [-0.4, Q + 0.5, -15.4], 0.03, rail));
  for (let z = -80; z <= -15.4; z += 1.6) g.add(rod([-0.4, Q, z], [-0.4, Q + 1.05, z], 0.025, rail));
  // a cast-iron drinking fountain beside her, a bench, a bucket, barrels and crates
  const fountain = G(M(cyl(0.22, 1.0, 14, 0.3), iron(0.35), { at: [0, 0.5, 0] }), M(cyl(0.32, 0.1, 16), iron(0.35), { at: [0, 1.05, 0] }), M(new THREE.SphereGeometry(0.14, 12, 8), paint('#2f6a8a'), { at: [0, 1.2, 0] }), M(cyl(0.035, 0.3, 8).rotateZ(Math.PI / 2), paint('#d9a640'), { at: [0.2, 1.0, 0] }));
  g.add(at(fountain, WX + 0.2, Q, WZ + 1.3));
  const bench = G(M(rbox(2.0, 0.08, 0.5, 0.02), mapped(plankTex('#9a6a3c', 5, 5), 0.6), { at: [0, 0.46, 0] }), M(rbox(2.0, 0.4, 0.06, 0.02), mapped(plankTex('#9a6a3c', 6, 3), 0.6), { at: [0, 0.75, -0.22] }), M(rbox(0.08, 0.46, 0.5, 0.01), iron(0.4), { at: [-0.9, 0.23, 0] }), M(rbox(0.08, 0.46, 0.5, 0.01), iron(0.4), { at: [0.9, 0.23, 0] }));
  g.add(at(bench, WX - 1.0, Q, WZ - 3.0, Math.PI / 2 - 0.2));
  g.add(at(barrel(1, 3), -5.5, Q, -26), at(barrel(1, 4), -6.2, Q, -25.4), at(crate(0.8, 2), -5.6, Q, -27.4, 0.3), at(lifebuoy(0.32), -0.36, Q + 0.75, -24, Math.PI / 2));
  g.add(pebbles([-14, -60, -1, -16], 900, 7, ['#6b6672', '#7d7884', '#8a7a6a', '#5a5562']));
  for (const [x, z, h, s] of [[-9, -30, 8, 2], [-12, -42, 9, 3], [-8, -52, 7, 4], [-11, -18, 7, 5]]) g.add(at(tree(h, s), x, Q, z));
  { const tf = at(G(tufts([-14, -60, -2, -16], 500, 3)), 0, Q, 0); tf.userData.floats = true; g.add(tf); } // (instanced tufts on the promenade)

  // ---- boats: a tug in the river, schooners at the south quay ----
  const tg = tug({});
  tg.userData.floats = true;
  g.add(tg);
  const tugAt = (t) => (t < CUT.s2 || t >= CUT.s8 ? [-6 - 1.4 * t, -4.5, Math.PI] : [-70, -7.5, 0]);
  const tugSmoke = smoke({ at: (b) => { const [x, z] = tugAt(b); return [x + 0.9, 5.6, z]; }, rate: 6, life: 3.5, rise: 1.6, drift: [1.0, 0.3], size: [0.6, 3.2], color: ['#5a5560', '#b8b2bc'], opacity: 0.45, seed: 9 });
  g.add(tugSmoke.g);
  timed.push((t) => { const [x, z, yaw] = tugAt(t), b = bob(t, 3, 0.4); tg.position.set(x, b.y, z); tg.rotation.set(b.roll, yaw, b.pitch); tugSmoke.update(t); });
  const sch = [{ s: schooner({ hull: '#e9e1cf', stripe: '#2f5a7a', seed: 1 }), x: -100, z: -RW + 3.2, seed: 1 }, { s: schooner({ hull: '#2a3a4a', stripe: '#d9a640', seed: 2, mast: 14 }), x: -140, z: RW - 3.2, seed: 2 }];
  for (const o of sch) { o.s.userData.floats = true; g.add(o.s); }
  timed.push((t) => sch.forEach((o) => { const b = bob(t, o.seed, 0.3); o.s.position.set(o.x, b.y, o.z); o.s.rotation.set(b.roll, 0, b.pitch); }));
  // a far steamer and a sailing boat out on the lake
  const sail = G(M(rbox(5, 1, 1.6, 0.3), paint('#e9e1cf'), { at: [0, 0.3, 0] }), M(cyl(0.08, 8, 6), matte('#6a503a'), { at: [0, 4.4, 0] }), M(new THREE.ConeGeometry(2.4, 7, 3), matte('#f4efe4', 0.7), { at: [0.9, 4.4, 0], scale: [1, 1, 0.08] }));
  sail.userData.floats = true;
  g.add(sail);
  timed.push((t) => { const b = bob(t, 11, 0.8); sail.position.set(90 + t * 0.4, b.y, -70); sail.rotation.set(b.roll, 0.3, b.pitch); });

  // ---- the intake crib, two miles out ----
  const crib = intakeCrib();
  g.add(at(crib, CRIB[0], 0, CRIB[2], -0.5));

  // ---- the brown plume (sewage) from the river mouth toward the crib, and the brown river ----
  const blobs = [], br0 = rng(5);
  for (let i = 0; i < 26; i++) {
    const k = i / 25, mat = new THREE.MeshStandardMaterial({ color: i % 3 ? '#7a5226' : '#8a6030', roughness: 0.45, transparent: true, alphaMap: softMask(), depthWrite: false, opacity: 0 });
    const m = M(new THREE.CircleGeometry(1, 32), mat, { rot: [-Math.PI / 2, 0, 0], cast: false });
    m.renderOrder = 1;
    m.userData.floats = true;
    const p = [MOUTH[0] + (CRIB[0] - MOUTH[0]) * k + (br0() - 0.5) * 8, 0.04 + i * 0.0015, MOUTH[2] + (CRIB[2] - MOUTH[2]) * k + (br0() - 0.5) * 10 * k];
    g.add(m);
    blobs.push({ m, k, p, r: 7 + 16 * Math.sqrt(k) + br0() * 5, wob: br0() * 6 });
  }
  const riverBrown = M(new THREE.PlaneGeometry(420, 2 * RW - 0.4), new THREE.MeshStandardMaterial({ color: '#7a5226', roughness: 0.45, transparent: true, opacity: 0, depthWrite: false }), { rot: [-Math.PI / 2, 0, 0], at: [-210, 0.03, 0], cast: false });
  riverBrown.userData.floats = true;
  g.add(riverBrown);
  timed.push((t) => {
    const e = plumeAt(t);
    for (const b of blobs) {
      const on = Math.min(1, Math.max(0, (e - b.k) / 0.08 + 0.4));
      b.m.visible = on > 0.01;
      const rr = b.r * (0.4 + 0.6 * on) * (1 + 0.04 * Math.sin(t * 0.7 + b.wob));
      b.m.scale.set(rr, rr * 0.75, 1);
      b.m.position.set(b.p[0] + 0.4 * Math.sin(t * 0.3 + b.wob), b.p[1], b.p[2]);
      b.m.rotation.z = b.wob;
      b.m.material.opacity = 0.85 * on;
    }
    const brown = old(t) ? 1 - ease((t - W.turned) / 0.8) : 0;
    riverBrown.visible = brown > 0.01;
    riverBrown.material.opacity = 0.75 * brown;
  });

  // ---- flow arrows, leaves and ice on the river, all drifting with the flow ----
  const AG = arrowGeo(3.2, 2.6, 0.8), arrows = [], SPAN = 150, X0 = -2;
  const wrap = (x) => X0 - ((((x % SPAN) + SPAN) % SPAN));
  for (let i = 0; i < 16; i++) {
    const m = M(AG, new THREE.MeshBasicMaterial({ color: new THREE.Color('#bff4ff').multiplyScalar(1.4), transparent: true, opacity: 0.8, depthWrite: false, fog: true }), { cast: false });
    m.renderOrder = 3;
    m.userData.floats = true;
    g.add(m);
    arrows.push({ m, x0: (i * SPAN) / 16 + (i % 2) * 3, z: (i % 2 ? 1 : -1) * 4.2 });
  }
  const floats = [];
  const lr = rng(8);
  for (let i = 0; i < 22; i++) {
    const m = leaf(['#d98a2a', '#c8582a', '#e0b04a', '#8a9a3a'][i % 4], 0.5 + lr() * 0.3);
    m.userData.floats = true;
    g.add(m);
    floats.push({ m, x0: lr() * SPAN, z: (lr() - 0.5) * (2 * RW - 4), spin: (lr() - 0.5) * 0.6, ice: false, y: 0.04 + i * 0.0012 });
  }
  for (let i = 0; i < 5; i++) {
    const m = iceFloe(2.2 + lr() * 2.2, 1.6 + lr() * 1.2, 20 + i);
    m.userData.floats = true;
    g.add(m);
    floats.push({ m, x0: i * 31 + lr() * 8, z: (lr() - 0.5) * (2 * RW - 8), spin: (lr() - 0.5) * 0.2, ice: true });
  }
  timed.push((t) => {
    const S = drift(t), d = dirAt(t);
    const yaw = d >= 0 ? 0 : Math.PI;
    const swing = t >= TA && t < TB ? Math.PI * ease((t - TA) / (TB - TA)) : yaw; // the arrows swing round on "turned"
    for (const a of arrows) {
      const x = wrap(a.x0 + S);
      const edge = Math.min(1, (X0 - x) / 10, (x - (X0 - SPAN)) / 10);
      a.m.position.set(x, 0.075, a.z);
      a.m.rotation.y = swing;
      a.m.material.opacity = 0.8 * Math.max(0, edge);
      a.m.visible = edge > 0.01;
    }
    const today = t < CUT.s2 || t >= CUT.s8;
    for (const f of floats) {
      const x = wrap(f.x0 + S * 0.9), b = bob(t, f.x0, 0.2);
      f.m.visible = !f.ice || today;
      f.m.position.set(x, f.ice ? 0.05 + b.y * 0.3 : f.y, f.z + 0.3 * Math.sin(t * 0.4 + f.x0));
      f.m.rotation.y = f.x0 + f.spin * S * 0.1;
    }
  });

  // ---- the 1885 storm: rain over the river mouth and the lake ----
  const rainA = rain({ box: [-40, 130, 0, 40, -40, 50], count: 7000, speed: 22, len: 1.3, wind: [0.2, 0.06], color: '#d8e0ea', opacity: 0.42 });
  g.add(rainA.g);
  // white caps on the lake in the storm: foam puffs breaking on a loop
  const caps = puffs();
  g.add(caps.g);
  const cr2 = rng(41);
  for (let i = 0; i < 70; i++) caps.burst(CUT.s4 + cr2() * 4, [10 + cr2() * 120, 0.2, -30 + cr2() * 70], { count: 4, size: 1.6, spread: 1.4, life: 1.2, rise: 0.2, color: '#eef2f4', opacity: 0.55, seed: 60 + i });
  timed.push((t) => { const st = t >= CUT.s4 && t < CUT.s5; rainA.g.visible = st; if (st) rainA.update(t); caps.update(t); });

  // ---- the woman (before 1871) with her tin cup ----
  const cast = makeCast(g, { ground: () => Q });
  const woman = cast.add('woman', makeStickman(WOMAN), { at: [WX, Q, WZ], yaw: -1.85, face: 'calm' });
  const tin = G(M(new THREE.CylinderGeometry(0.05, 0.042, 0.1, 14, 1, true), new THREE.MeshStandardMaterial({ color: '#c3c9cb', metalness: 1, roughness: 0.3, side: THREE.DoubleSide })), M(new THREE.CircleGeometry(0.043, 14), matte('#9aa0a4', 0.4), { at: [0, -0.049, 0], rot: [Math.PI / 2, 0, 0] }), M(new THREE.TorusGeometry(0.03, 0.006, 6, 10, Math.PI), matte('#9aa0a4', 0.4), { at: [0.05, 0, 0], rot: [0, 0, -Math.PI / 2] }));
  tin.userData.floats = true; // (held)
  g.add(tin);
  woman.at(-10).hold(tin, { hand: 'R', grip: { pos: [0, 0.03, 0.04] }, carry: [0.4, -0.15, 0.55] });
  woman.at(-10).lookAt([-9.6, 2.9, -22.4], { dur: 30 });
  woman.at(W.drank - 0.35).drink(tin, { hand: 'R', dur: 1.5, grip: { pos: [0, 0.03, 0.04] } });
  woman.at(W.but + 0.1).face('happy');
  woman.at(W.sewage - 0.2).lookAt([14, 0.5, -6], { dur: 4 }).face('worried');

  // ---- the flights ----
  const open = { name: 'mouth: the river runs inland, away from the lake (today)', from: CUT.s1, to: CUT.s2, in: 'cut', mood: MORNING, shadow: 80, pace: 'push',
    T: [CUT.s1, W.drinking, CUT.s2],
    pos: [[62, 20, 32], [50, 16.5, 25], [48, 16, 24]],
    look: [[-28, 2, -3], [-30, 2, -2.5], [-30, 2, -2.4]],
    fov: [40, 40, 40], focus: [92, 82, 80], K: 30, band: 0.02 };
  const shots = [
    open,
    { name: 'mouth: a woman drinks from the lake; the sewage pours out toward the intake', from: CUT.s2, to: CUT.s3, in: 'cut', mood: DAYL, shadow: 40, pace: 'push',
      T: [CUT.s2, W.lake, W.sewage, W.lake2 + 0.4, W.two, CUT.s3],
      pos: [[-9.6, 2.85, -22.5], [-8.9, 2.95, -22.2], [0, 9, -17], [16, 12.5, -10], [46, 14, 0], [58, 13.5, 4]],
      look: [[WX, 2.55, WZ], [WX + 0.2, 2.52, WZ + 0.05], [40, 0, 0], [90, 0, 10], [CRIB[0] - 2, 3.2, CRIB[2] - 0.6], [CRIB[0], 3, CRIB[2]]],
      fov: [36, 36, 38, 38, 36, 34], focus: [6.6, 6.0, 40, 75, 100, 92], K: [40, 40, 30, 25, 25, 25], band: 0.03 },
    { name: 'mouth: the 1885 storm; the brown surge reaches the crib', from: CUT.s4, to: CUT.s5, in: 'cut', mood: STORM, shadow: 60, pace: 'push',
      T: [CUT.s4, W.huge, W.fouled, CUT.s5],
      pos: [[-26, 16, -14], [-10, 17, -10], [18, 19, -4], [26, 19, -2]],
      look: [[30, 0, 4], [70, 0, 10], [CRIB[0] - 2, 2.6, CRIB[2] - 0.6], [CRIB[0], 2.5, CRIB[2]]],
      fov: [42, 40, 36, 36], focus: [62, 82, 135, 128], K: 25, band: 0.02 },
    { name: 'mouth: January 1900, the river turns around', from: CUT.s8, to: CUT.s9, in: 'cut', mood: WINTER, shadow: 60, pace: 'push',
      T: [CUT.s8, W.around2, CUT.s9],
      pos: [[34, 11, 17], [27, 9, 12.5], [26, 8.8, 12]],
      look: [[-24, 0, -2], [-26, 0, -2], [-26.4, 0, -2]],
      fov: [40, 40, 40], focus: [58, 55, 54], K: 30, band: 0.02 },
  ];
  shots.push(loopBack(open, CUT.back, END - 1 / 30, { lead: 0.5, name: 'loop: back to the river running inland, frame 0' }));

  const labels = [
    ['LAKE MICHIGAN', { at: [30, 5, -14], from: W.lake - 0.1, to: W.but + 0.5, size: 0.05 }],
    ['SEWAGE', { at: (t) => { const e = Math.max(0.15, plumeAt(t) * 0.5); return [MOUTH[0] + (CRIB[0] - MOUTH[0]) * e, 3, MOUTH[2] + (CRIB[2] - MOUTH[2]) * e]; }, from: W.sewage, to: W.lake2 + 0.4, size: 0.05, icon: 'dot', rim: '#c89a5a' }],
    ['INTAKE · 2 MILES OUT', { at: [CRIB[0], 14, CRIB[2]], from: W.two - 0.05, to: CUT.s3 - 0.05, size: 0.045 }],
    ['1885', { at: [40, 9, 2], from: W.y1885, to: W.fouled - 0.1, size: 0.06 }],
    ['WATER FOULED', { at: [CRIB[0], 14, CRIB[2]], from: W.fouled, to: CUT.s5 - 0.05, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['RIVER REVERSED', { at: [-14, 5, 0], from: W.turned + 0.1, to: CUT.s9 - 0.05, size: 0.05, icon: 'tick', rim: '#49d67c' }],
  ];

  return {
    g, cast, shots, labels,
    update(gt) {
      const t = gt >= CUT.back ? gt - END : gt; // the loop shot shows this place just before frame 0
      woman.actor.g.visible = t >= CUT.s2 && t < CUT.s3;
      tin.visible = woman.actor.g.visible;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
