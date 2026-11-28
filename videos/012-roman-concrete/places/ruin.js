// 012 place: the RUIN. A long broken stretch of Roman wall in a field at golden hour. Its brick-and-tuff facing has
// fallen away in places, so the concrete core shows, white lime lumps and all. Two spots along it:
//   A  x = 0     flight 1 (hook): two experts with a magnifier and a clipboard call the lumps sloppy mixing
//   B  x = -40   flight 5 (centuries later): three scientists ring lump after lump in red chalk, and agree
// Local space: the wall runs along x, its face at z = WALL_Z; cameras stand at +z. Everything is a pure function of t.
import * as THREE from 'three';
import { matte, mapped, brass, steel, paint, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, drum, crate, pebbles, tufts, forestHill, grassTex, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman, back } from '@kit/actor';
import { lumpyTex, reticTex, dirtTex, lumpsOn, lumpSpots, cypress, stonePine, columnDrum, block, magnifier, clipboard, chalk, LIME } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 58, 22);
const SUN_B = sunAt(MOOD.GOLDEN, 40, 26);
export const WALL_Z = 0.8; // the wall's face
const B = -40; // spot B

const PROF = { costume: { kind: 'suit', jacket: '#7a5638', tie: '#2f5d50', shirt: '#f2ead6' }, hat: 'fedora', hatOpt: { color: '#5a4636' }, hairColor: '#b9b4ac', glasses: true, moustache: true };
const CLERK = { costume: { kind: 'suit', jacket: '#3f5488', tie: '#c44140' }, hair: 'bun', hairColor: '#4a3020' };
const SCI = (coat, tie, hair, hairColor, glasses) => ({ costume: { kind: 'labcoat', shirt: coat, tie }, hair, hairColor, glasses });

export function buildRuin() {
  const g = new THREE.Group(), r = rng(12);
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const timed = [];

  // ---- ground: grass, a strip of trodden earth along the wall foot ----
  g.add(M(new THREE.PlaneGeometry(600, 400), mapped(grassTex(5, '#7d8a4a', [150, 100]), 1), { rot: [-Math.PI / 2, 0, 0], at: [-20, -0.02, 0], cast: false }));
  const strip = M(new THREE.PlaneGeometry(80, 2.6), mapped(dirtTex(6, '#9a8f74', [40, 1.3]), 1), { rot: [-Math.PI / 2, 0, 0], at: [-24, 0.004, WALL_Z + 1.3], cast: false });
  g.add(strip);
  g.add(pebbles([-64, WALL_Z + 0.1, 14, WALL_Z + 2.6], 3200, 3, ['#9a8a74', '#b6a68c', '#7d7062', '#c9bba0']));
  const onGrass = (x, z) => z > WALL_Z + 2.7 || z < -0.9;
  g.add(tufts([-64, WALL_Z + 2.5, 16, 16], 6500, 4, onGrass), tufts([-64, -8, 16, -0.9], 3000, 7, onGrass));

  // ---- the wall: 2 m segments of concrete core, faced with reticulatum, broken along the top ----
  const coreMat = (seed) => mapped(lumpyTex(seed, { w: 512, h: 512, base: '#a39c90', clasts: 0, rocks: 55, repeat: [2, 3], dull: true }), 0.92);
  const cores = [coreMat(21), coreMat(22), coreMat(23)];
  const reticT = reticTex(7, [1, 1]);
  const capMat = cores[0];
  const rock = new THREE.IcosahedronGeometry(0.5, 1);
  { const p = rock.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(0.8 + 0.35 * Math.abs(Math.sin(v.x * 13 + v.y * 7 + v.z * 11))); p.setXYZ(i, v.x, v.y, v.z); } rock.computeVertexNormals(); }
  const exposed = []; // [x0, x1, y0, y1]: core visible on the face, for the lumps
  for (let i = -31; i <= 6; i++) {
    const x = i * 2, near = (lo, hi) => x >= lo && x <= hi;
    const h = 2.5 + 0.9 * Math.abs(Math.sin(i * 1.7 + 0.4)) + (near(-2, 2) ? 0.5 : 0) + (near(B - 5, B + 5) ? -0.5 : 0);
    const core = M(rbox(2.04, h, 1.6, 0.05), cores[(i + 40) % 3], { at: [x, h / 2, WALL_Z - 0.8] });
    g.add(core);
    // facing: full in most places, gone over the two spots so the core and its lumps show
    let fh = h - 0.35 - 0.9 * Math.abs(Math.sin(i * 2.9));
    if (near(-2, 2)) fh = 0.55;
    if (near(B - 4, B + 4)) fh = 0.85;
    const ft = reticT.clone(); ft.repeat.set(2.0 / 0.9, fh / 0.9); ft.needsUpdate = true;
    const face = M(new THREE.BoxGeometry(2.0, fh, 0.08), mapped(ft, 0.86), { at: [x, fh / 2, WALL_Z + 0.03] });
    g.add(face);
    exposed.push([x - 1, x + 1, fh + 0.05, h - 0.1]);
    // ragged top: rough lumps of core
    for (let k = 0; k < 3; k++) {
      const s = 0.4 + r() * 0.4;
      g.add(M(rock, capMat, { scale: [s * 1.6, s, s * 1.4], at: [x - 0.7 + k * 0.7 + (r() - 0.5) * 0.3, h - 0.05 + s * 0.2 * r(), WALL_Z - 0.8 + (r() - 0.5) * 0.6], rot: [(r() - 0.5) * 0.4, r() * 3, (r() - 0.5) * 0.4] }));
    }
    // a putlog hole now and then (where the builders' scaffold poles went)
    if (i % 3 === 0 && fh > 1.2) g.add(M(rbox(0.16, 0.16, 0.05, 0.01), matte('#2a2228', 1), { at: [x + 0.4, Math.min(fh - 0.3, 1.5), WALL_Z + 0.075], cast: false }));
  }
  // lime lumps standing proud of the exposed core: thick over the two spots, a scatter elsewhere
  const spots = [];
  for (const [x0, x1, y0, y1] of exposed) {
    const hero = (x0 >= -3 && x1 <= 3) || (x0 >= B - 5 && x1 <= B + 5);
    const n = hero ? 24 : Math.round(Math.max(0, y1 - y0) * 5);
    if (y1 - y0 > 0.1) spots.push(...lumpSpots(n, (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0 - 0.1, y1 - y0, WALL_Z + 0.005, Math.round(x0 * 7 + 300), hero ? [0.03, 0.065] : [0.025, 0.05]));
  }
  g.add(lumpsOn(spots, { seed: 9 }));
  // the lump under the magnifier, and the lumps the scientists ring (exact spots)
  const KEY = [-0.3, 1.3, WALL_Z + 0.01];
  g.add(lumpsOn([[KEY[0], KEY[1], KEY[2], 0.075], [KEY[0] + 0.22, KEY[1] - 0.14, KEY[2], 0.05], [KEY[0] - 0.18, KEY[1] + 0.2, KEY[2], 0.045]], { seed: 3 }));
  const RINGED = [[B - 1.5, 1.55], [B - 0.7, 1.25], [B - 0.5, 1.62], [B + 0.3, 1.3], [B + 0.5, 1.5], [B + 1.3, 1.2]].map(([x, y]) => [x, y, WALL_Z + 0.01]);
  g.add(lumpsOn(RINGED.map(([x, y, z]) => [x, y, z, 0.06]), { seed: 5 }));

  // ---- dressing: three depth layers ----
  // far: a wooded ridge, cypresses and stone pines behind the wall
  g.add(at(forestHill({ w: 260, h: 46, d: 120, trees: 26000, seed: 8, size: 0.3, base: '#4a6034' }), -20, -6, -110));
  for (let i = 0; i < 22; i++) g.add(at(i % 4 === 0 ? stonePine(8 + r() * 3, i) : cypress(6 + r() * 4, i), -60 + i * 3.6 + r() * 2, 0, -5 - r() * 10));
  // near and middle: fallen drums and blocks, the excavators' kit
  g.add(at(columnDrum(0.42, 0.9), 3.4, 0, 4.4, 0.6), at(columnDrum(0.38, 0.7), -3.6, 0, 5.2, 1.9), at(block(0.9, 0.5, 0.6), 2.6, 0, 3.2, 0.3), at(block(0.6, 0.4, 0.5, '#c7b28a'), -2.6, 0, 3.4, -0.4));
  g.add(at(columnDrum(0.4, 0.8), B + 4.6, 0, 4.6, 0.3), at(block(0.8, 0.45, 0.6), B - 4.4, 0, 3.6, 0.5), at(block(0.5, 0.35, 0.5, '#c7b28a'), B - 1.6, 0, 4.4, 0.2), at(columnDrum(0.36, 0.6), B - 6.5, 0, 5.4, 1.2));
  // spot A: sign on a post, a toolbox, a survey pole
  const sign = G(M(cyl(0.04, 1.1, 8), matte('#6a4e36', 0.9), { at: [0, 0.55, 0] }), M(rbox(0.9, 0.45, 0.04, 0.01), mapped(signTex(['ROMAN WALL'], { w: 512, h: 256, bg: '#efe6d0' }), 0.7), { at: [0, 1.25, 0] }));
  g.add(at(sign, -2.4, 0, 2.5, 0.35));
  const box = G(M(rbox(0.6, 0.26, 0.3, 0.02), paint('#c44140'), { at: [0, 0.13, 0] }), M(rbox(0.5, 0.03, 0.04, 0.01), steel(0.3), { at: [0, 0.3, 0] }));
  for (const s of [-1, 1]) box.add(M(cyl(0.012, 0.06, 6), steel(0.3), { at: [s * 0.24, 0.29, 0] }));
  g.add(at(box, 1.9, 0, 2.6, -0.3));
  const pole = G(); for (let k = 0; k < 4; k++) pole.add(M(cyl(0.025, 0.5, 8), paint(k % 2 ? '#f1ece0' : '#d9342c'), { at: [0, 0.25 + k * 0.5, 0] }));
  g.add(at(pole, 3.1, 0, 1.6, 0), at(drum('#1981a0', 0.6, 0.22), -3.3, 0, 2.2));
  // spot B: a surveyor's tripod, crates, a bucket of chalk
  const tri = new THREE.Group();
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; tri.add(M(cyl(0.02, 1.5, 6), matte('#b08a52', 0.8), { at: [Math.sin(a) * 0.25, 0.72, Math.cos(a) * 0.25], rot: [Math.cos(a) * -0.33, 0, Math.sin(a) * 0.33] })); }
  tri.add(M(rbox(0.22, 0.16, 0.3, 0.02), paint('#e2a52c'), { at: [0, 1.5, 0] }), M(cyl(0.04, 0.24, 12), brass(0.2), { at: [0, 1.62, 0.05], rot: [Math.PI / 2, 0, 0] }));
  g.add(at(tri, B + 3.9, 0, 3.4, 0.4), at(crate(0.6, 3), B - 4.6, 0, 2.6, 0.3), at(crate(0.45, 5), B - 4.5, 0.6, 2.55, -0.2), at(drum('#f0b83a', 0.6, 0.22), B + 3.2, 0, 2.0), at(drum('#c44140', 0.6, 0.22), B - 2.2, 0, 3.6));
  const pole2 = pole.clone(); g.add(at(pole2, B - 3.8, 0, 2.5, 0));

  // ================= SPOT A: the experts =================
  const prof = add('prof', PROF, { at: [-0.95, 0, 1.6], yaw: 1.0, face: 'think' });
  const clerk = add('clerk', CLERK, { at: [0.35, 0, 2.15], yaw: -0.7, face: 'calm' });
  const mag = magnifier(), cb = clipboard('LUMPS');
  g.add(mag, cb);
  cast.attach(mag, -10, prof.actor.sockets.handR, { pos: [0, 0.02, 0.03], rot: [0, -0.8, 0] });
  cast.attach(cb, -10, clerk.actor.sockets.handL, { pos: [-0.02, 0.16, 0.05], rot: [-0.5, -0.2, -0.15] });
  clerk.at(-10).carry({ hand: 'L', carry: [0.42, -0.32, 0.5] });
  // the magnifier over the big lump, his eye on it
  prof.at(-1).reach([KEY[0] - 0.02, KEY[1] - 0.13, KEY[2] + 0.3], { hand: 'R', hold: 3.5, grip: true });
  prof.at(0).lookAt(KEY, { dur: 2.4 });
  prof.at(2.61).turnTo(0.75, { dur: 0.45 });
  prof.at(2.89).lookAt([3.5, 1.8, 9], { dur: 3.2 }).face('stern');
  prof.at(W.sloppy - 0.05).shakeHead(2);
  prof.at(W.youSee).point(KEY, { hand: 'R', hold: 1.4 });
  clerk.at(0).lookAt([-0.5, 1.5, 2.4], { dur: 2.2 }); // (at the professor: a 3/4 face to us, not the back of her head)
  clerk.at(W.experts).nod(1);
  clerk.at(W.sloppy + 0.1).laugh(1.2);
  clerk.at(4.88).lookAt([3.5, 1.8, 9], { dur: 1.4 });

  // ================= SPOT B: the scientists =================
  const LOOKS = [SCI('#8fb3d9', '#3d4a66', 'side', '#2b2420', true), SCI('#e2a0a0', '#7a2a2a', 'bun', '#6b3a22', false), SCI('#a8c99a', '#2f5d50', 'short', '#9a8a7a', true)];
  const XS = [B - 1.1, B - 0.1, B + 0.9];
  const sci = XS.map((x, i) => add('sci' + i, LOOKS[i], { at: [x - 0.9, 0, WALL_Z + 0.8], yaw: 0.6, face: 'think' }));
  const TAPS = [[25.69, W.found], [26.22, 27.08], [26.83, W.everywhere]];
  const chalks = sci.map((s) => { const c = chalk(); g.add(c); cast.attach(c, -10, s.actor.sockets.handR, { pos: [0, 0.03, 0.02], rot: [1.2, 0, 0] }); return c; });
  void chalks;
  sci.forEach((s, i) => {
    const [a, b2] = [RINGED[i * 2], RINGED[i * 2 + 1]];
    s.at(CUT.s5 - 0.5).lookAt([B + 2, 1.6, 8], { dur: 2.0 });
    s.at(TAPS[i][0] - 0.3).tap([a[0] - 0.02, a[1], a[2] + 0.05], [TAPS[i][0]], { hand: 'R', after: 0.1 });
    s.at(TAPS[i][1] - 0.3).tap([b2[0] - 0.02, b2[1], b2[2] + 0.05], [TAPS[i][1]], { hand: 'R', after: 0.15 });
    s.at(W.sided - 0.25 + i * 0.08).turnTo(0.55 - i * 0.12, { dur: 0.4 });
    s.at(W.sided + 0.15).lookAt([B + 1, 1.8, 9], { dur: 1.5 }).nod(2).face(i === 1 ? 'smug' : 'stern');
  });
  sci[0].at(W.lazy - 0.15).says(0.5);
  // red chalk rings round each lump on its tap
  const ringMat = matte('#e3473a', 0.6);
  const rings = RINGED.map(([x, y, z]) => { const m = M(new THREE.TorusGeometry(0.13, 0.014, 6, 28), ringMat, { at: [x, y, z + 0.035], cast: false }); m.visible = false; g.add(m); return m; });
  const RING_T = [TAPS[0][0], TAPS[0][1], TAPS[1][0], TAPS[1][1], TAPS[2][0], TAPS[2][1]];
  timed.push((t) => rings.forEach((m, i) => { const k = (t - RING_T[i]) / 0.18; m.visible = k > 0; m.scale.setScalar(back(Math.min(1, k)) * (1 + 0.08 * Math.sin(i))); }));

  // ---- effects: footfall dust, chalk dust on the taps, a glint on the magnifier ----
  const dust = puffs();
  g.add(dust.g);
  RING_T.forEach((tt, i) => dust.burst(tt, [RINGED[i][0], RINGED[i][1], RINGED[i][2] + 0.08], { count: 4, size: 0.1, color: '#f0d6c8', life: 0.6, spread: 0.12, rise: -0.15, opacity: 0.5, seed: 40 + i }));
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 3, size: 0.22, color: '#b9a586', life: 0.5, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
  const stars = glint([{ at: [KEY[0] - 0.02, KEY[1] + 0.1, KEY[2] + 0.34], size: 0.28, t0: 1.31 }, { at: [KEY[0], KEY[1] + 0.05, KEY[2] + 0.06], size: 0.3, t0: 3.41 }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });

  // ---- flights ----
  const shots = [
    // ONE flight: in close on the lump under the glass, out to the two experts, then up along the lumpy wall
    // depth plan: the wall is far, the two experts stand in front of it (the clerk a little nearer), the lens line runs
    // straight at the lump under the glass; one push in from wide to the lump and the professor's face
    { name: 'ruin: experts call the lumps sloppy', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 14,
      T: [CUT.s1, W.experts, W.sloppy, W.youSee, CUT.s2],
      pos: [[0.3, 1.6, 9.4], [0.0, 1.55, 8.2], [-0.2, 1.5, 7.2], [-0.3, 1.5, 6.6], [-0.35, 1.5, 6.2]],
      look: [[-0.2, 1.3, 1.5], [-0.3, 1.3, 1.4], [-0.3, 1.3, 1.3], [-0.3, 1.3, 1.3], [-0.3, 1.3, 1.3]],
      fov: [46, 45, 44, 42, 40], focus: [8.0, 6.8, 5.8, 5.3, 4.9], K: [60, 70, 80, 80, 80], pace: 'push', band: 0.05 },
    // ONE flight: tracking along the wall past the three scientists as they ring the lumps, then they turn and agree
    // depth plan: the three scientists stand shoulder to shoulder in front of the wall, ringed lumps within 2 m of them;
    // one push in along the lens, landing on "found", "everywhere" and "sided"
    { name: 'ruin: centuries later, lumps everywhere, lazy mixing', from: CUT.s5, to: CUT.s6, in: 'cut', mood: SUN_B, shadow: 14,
      T: [CUT.s5, W.found, W.everywhere, W.sided, CUT.s6],
      pos: [[B - 0.5, 1.85, 10.6], [B - 0.8, 1.8, 9.0], [B - 0.9, 1.78, 8.0], [B - 1.0, 1.75, 7.4], [B - 1.0, 1.75, 7.2]],
      look: [[B - 0.9, 1.4, 1.5], [B - 0.9, 1.4, 1.5], [B - 0.9, 1.4, 1.5], [B - 1.0, 1.45, 1.5], [B - 1.0, 1.45, 1.5]],
      fov: [44, 44, 45, 46, 46], focus: [9.1, 7.5, 6.5, 5.9, 5.7], K: 80, pace: 'push', band: 0.05 },
  ];
  const labels = [
    ['SLOPPY MIXING?', { at: [-0.4, 2.5, 1.2], from: W.sloppy, to: CUT.s2 - 0.05, rim: '#ff6b5a', icon: 'x', size: 0.05 }],
    ['LUMPS EVERYWHERE', { at: [B - 0.4, 2.55, 1.3], from: W.everywhere, to: W.sided - 0.05, rim: '#7fc4f0', icon: 'dot', size: 0.046 }],
    ['LAZY MIXING', { at: [B - 0.4, 2.55, 1.3], from: W.sided, to: CUT.s6 - 0.05, rim: '#ff6b5a', icon: 'x', size: 0.052 }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const a = t < CUT.s2;
      for (const role of cast.roles) role.actor.g.visible = role.name.startsWith('sci') ? !a : a;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
