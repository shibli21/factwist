// 011 place: the MARKET street of a town in central Persia, at a blazing noon. Two visits:
//   flight 2 (CUT.s2)  down the street under the sign: people wilting in the shade, 100°F, the merchant at his stall
//   flight 6 (CUT.s6)  summer: the merchant sweats at his stall and fans himself
// The street runs along -z; mud-brick shops on both sides (x = +-3.6), a turquoise dome at the far end.
import * as THREE from 'three';
import { matte, mapped, paint, glow, canvasTex, copper, brass } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pebbles, rng, scatter, signTex, plankTex } from '@kit/toy/parts.js';
import { rug } from '@kit/toy/furniture.js';
import { sunAt } from '@kit/toy/env.js';
import { smoke, sparks, puffs } from '@kit/toy/fx.js';
import { makeStickman, makeCast } from '@kit/actor';
import { sandTex, mudMat, jar, basket, strawScatter, fan, palm } from '../yakhchal.js';
import { MERCHANT } from './site.js';
import { HOT } from '../moods.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TOWNS = [{ costume: { kind: 'robe', color: '#4a6a9a', sash: '#d9a441', trim: '#efe4cc' }, hat: 'turban', hatOpt: { color: '#f1e6cf' }, hairColor: '#2b2018' },
  { costume: { kind: 'plain', color: '#c9874a' }, hat: 'cap', hatOpt: { color: '#6a4a3a', band: '#3a2a22' }, hairColor: '#2b2018', moustache: true },
  { costume: { kind: 'robe', color: '#7a5a8a', sash: '#e0c060', trim: '#e9dcc0' }, hair: 'bun', hairColor: '#241812' }];

// a shop front: an arched recess with a dark inside, a wooden frame, and a striped awning
function shopFront(w = 2.4, h = 2.6, stripe = ['#c0453a', '#efe4cc']) {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true); s.lineTo(w / 2, 0); s.closePath();
  g.add(M(new THREE.ShapeGeometry(s, 16), matte('#24170f', 1), { at: [0, 0, 0.02], cast: false }));
  const frame = new THREE.Shape();
  frame.moveTo(-w / 2 - 0.22, 0); frame.lineTo(-w / 2 - 0.22, h - w / 2); frame.absarc(0, h - w / 2, w / 2 + 0.22, Math.PI, 0, true); frame.lineTo(w / 2 + 0.22, 0); frame.lineTo(w / 2, 0); frame.lineTo(w / 2, h - w / 2); frame.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); frame.lineTo(-w / 2, 0); frame.closePath();
  g.add(M(new THREE.ExtrudeGeometry(frame, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, curveSegments: 14 }), mudMat(31, [0.5, 0.5], '#c9a47e')));
  const aw = canvasTex(256, 64, (c, W2, H2) => { for (let i = 0; i < 8; i++) { c.fillStyle = stripe[i % 2]; c.fillRect((i * W2) / 8, 0, W2 / 8 + 1, H2); } c.fillStyle = stripe[0]; for (let x = 0; x < W2; x += 32) { c.beginPath(); c.arc(x + 16, H2, 16, Math.PI, 0); c.fill(); } });
  const awning = M(new THREE.PlaneGeometry(w + 1.0, 1.4), mapped(aw, 0.85, { side: THREE.DoubleSide }), { at: [0, h + 0.15, 0.62], rot: [-1.05, 0, 0] });
  g.add(awning);
  // (no diagonal awning struts: they crossed the people's faces in the push)
  return g;
}
// a block of mud-brick building facing +z, with a parapet, small latticed windows, and optionally a wind tower
function building(w, h, d, { seed = 1, tower = false, shop = true, color = '#d4b48c', stripe } = {}) {
  const g = new THREE.Group();
  g.add(M(new THREE.BoxGeometry(w, h, d), mudMat(seed, [w / 2, h / 2], color), { at: [0, h / 2, -d / 2] }));
  g.add(M(rbox(w + 0.2, 0.35, d + 0.2, 0.08), mudMat(seed + 1, [w / 2, 0.2], '#b8936c'), { at: [0, h + 0.1, -d / 2] }));
  for (let i = 0; i < Math.max(1, Math.floor(w / 2.4)); i++) {
    const x = -w / 2 + (i + 0.5) * (w / Math.max(1, Math.floor(w / 2.4)));
    if (h > 4.2) {
      g.add(M(new THREE.PlaneGeometry(0.7, 0.9), matte('#2a1c14', 1), { at: [x, h - 1.3, 0.01], cast: false }));
      g.add(M(rbox(0.86, 0.08, 0.2, 0.02), matte('#7a5236', 0.9), { at: [x, h - 1.8, 0.06] }));
      for (let k = 0; k < 3; k++) g.add(M(rbox(0.03, 0.9, 0.04, 0.005), matte('#7a5236', 0.9), { at: [x - 0.2 + k * 0.2, h - 1.3, 0.04] }));
    }
  }
  if (shop) g.add(at(shopFront(Math.min(2.6, w * 0.5), 2.7, stripe), 0, 0, 0.01));
  if (tower) {
    const t = new THREE.Group();
    t.add(M(new THREE.BoxGeometry(1.8, 4.5, 1.8), mudMat(seed + 2, [1, 2.2], color), { at: [0, 2.25, 0] }));
    for (let side = 0; side < 4; side++) for (let k = 0; k < 3; k++) {
      const a = (side * Math.PI) / 2, slit = M(new THREE.PlaneGeometry(0.22, 1.6), matte('#24170f', 1), { cast: false });
      slit.position.set(Math.sin(a) * 0.91 + Math.cos(a) * (k - 1) * 0.5, 3.4, Math.cos(a) * 0.91 - Math.sin(a) * (k - 1) * 0.5);
      slit.rotation.y = a;
      t.add(slit);
    }
    t.add(M(rbox(2.0, 0.25, 2.0, 0.06), mudMat(seed + 3, [1, 0.2], '#b8936c'), { at: [0, 4.6, 0] }));
    t.position.set(w * 0.2, h, -d * 0.4);
    g.add(t);
  }
  return g;
}
// produce heaps: many small spheres in a mound
function heap(color, r = 0.07, n = 40, seed = 1, w = 0.6, dep = 0.45) {
  const rr = rng(seed);
  return scatter(new THREE.SphereGeometry(r, 10, 8), paint(color, { roughness: 0.4 }), n, (i, d) => {
    const u = rr(), v = rr(), k = 1 - Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2;
    d.position.set((u - 0.5) * w, r + k * r * 3.2 * rr(), (v - 0.5) * dep);
    d.scale.setScalar(0.85 + rr() * 0.3);
  }, { cast: true });
}
function spiceCone(color) {
  return G(M(lathe([[0.2, 0], [0.22, 0.08], [0.2, 0.09], [0.16, 0.09]], 18), matte('#a8794a', 0.8)), M(new THREE.ConeGeometry(0.17, 0.26, 18), matte(color, 0.95), { at: [0, 0.21, 0] }));
}
function stall(seed = 1) {
  const g = new THREE.Group(), wood = mapped(plankTex('#9a6a3c', seed, 6), 0.8);
  g.add(M(rbox(2.2, 0.08, 1.0, 0.02), wood, { at: [0, 0.82, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(rbox(0.08, 0.82, 0.08, 0.01), wood, { at: [x * 1.0, 0.41, z * 0.42] }));
  g.add(M(rbox(2.2, 0.36, 0.05, 0.01), wood, { at: [0, 0.62, 0.5] }));
  g.add(at(heap('#b8262c', 0.06, 46, seed), -0.65, 0.86, -0.1));
  g.add(at(heap('#e8c43a', 0.045, 40, seed + 1, 0.45), 0.05, 0.86, 0.18));
  for (let i = 0; i < 3; i++) g.add(M(new THREE.SphereGeometry(0.16, 16, 12), paint(['#5f8a3c', '#7a9a44', '#4f7a34'][i], { roughness: 0.5 }), { at: [0.55 + (i % 2) * 0.3, 1.0, -0.2 + i * 0.18], scale: [1.2, 0.95, 0.95] }));
  ['#c8402a', '#e8a32a', '#7a8a3a', '#a0522d'].forEach((c, i) => g.add(at(spiceCone(c), -0.8 + i * 0.5, 0.86, 0.36)));
  g.add(at(G(M(lathe([[0, 0], [0.12, 0], [0.2, 0.12], [0.2, 0.22], [0.14, 0.28], [0.15, 0.3]], 20), copper(0.3))), 0.85, 0.86, 0.3));
  return g;
}

export function buildMarket() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  // the street: packed earth with straw and stones
  const st = sandTex(51, '#cfae84', [1, 1]);
  st.repeat.set(1 / 5, 1 / 5);
  const ground = new THREE.PlaneGeometry(200, 200);
  ground.attributes.uv.array.forEach((v, i, a) => { a[i] = v * 200; });
  g.add(M(ground, mapped(st, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, -40], cast: false }));
  g.add(pebbles([-3.2, -40, 3.2, 12], 2600, 4, ['#a08466', '#8a7058', '#b89a78', '#7a624e']), strawScatter([-3, -30, 3, 10], 500, 6));
  // both sides of the street
  const W2 = 3.6;
  const rowSpec = [
    [[6.0, 5.4, { seed: 2, tower: true, stripe: ['#2f7a8a', '#efe4cc'] }], [5.0, 4.4, { seed: 4, stripe: ['#c0453a', '#efe4cc'] }], [6.4, 6.2, { seed: 6, tower: true }], [5.2, 4.8, { seed: 8 }], [6.0, 5.6, { seed: 10, stripe: ['#d9a441', '#6a3a2a'] }], [5.5, 4.6, { seed: 12 }]],
    [[5.6, 4.6, { seed: 3, stripe: ['#3f6a9a', '#efe4cc'] }], [6.2, 6.0, { seed: 5, tower: true }], [5.0, 4.4, { seed: 7, stripe: ['#c0453a', '#e9dcc0'] }], [6.0, 5.2, { seed: 9, tower: true }], [5.4, 4.8, { seed: 11 }], [6.2, 5.8, { seed: 13 }]],
  ];
  rowSpec.forEach((row, side) => {
    let z = 8;
    for (const [w, h, o] of row) {
      const b = building(w, h, 7, { ...o, color: ['#d4b48c', '#cfa983', '#dbbd96'][o.seed % 3] });
      const s = side ? 1 : -1;
      b.position.set(s * (W2 + 0.0), 0, z - w / 2);
      b.rotation.y = -s * Math.PI / 2;
      g.add(b);
      z -= w + 0.05;
    }
  });
  // shade cloths stretched across the street between the roofs
  const clothT = canvasTex(128, 32, (c, w, h) => { c.fillStyle = '#efe0c0'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(160,110,60,0.25)'; c.fillRect(0, h * 0.4, w, h * 0.2); });
  for (const z of [-6.5, -12.5, -19]) g.add(M(new THREE.PlaneGeometry(2 * W2, 1.6, 8, 1), mapped(clothT, 0.9, { side: THREE.DoubleSide }), { at: [0, 4.3, z], rot: [-Math.PI / 2 + 0.05, 0, 0] }));
  // the entrance arch with the sign
  const arch = new THREE.Group();
  for (const s of [-1, 1]) arch.add(M(rbox(0.8, 5.2, 0.8, 0.06), mudMat(41, [0.4, 2.6], '#c9a47e'), { at: [s * (W2 - 0.2), 2.6, 0] }));
  arch.add(M(rbox(2 * W2 + 0.4, 0.8, 0.9, 0.08), mudMat(42, [3, 0.4], '#c09a72'), { at: [0, 5.4, 0] }));
  arch.add(M(new THREE.PlaneGeometry(4.2, 0.9), mapped(signTex(['CENTRAL PERSIA'], { w: 1024, h: 220, bg: '#2f6f7a', fg: '#f4e6c4', border: '#e0b050' }), 0.6), { at: [0, 4.65, 0.46], cast: false }));
  arch.position.z = 7.5;
  g.add(arch);
  // the turquoise dome and its minarets at the end of the street
  const mosque = new THREE.Group();
  const tile = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#2f9fb4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f2e6c8'; c.lineWidth = 5; for (let i = -8; i < 16; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 128, h); c.stroke(); c.beginPath(); c.moveTo(i * 32 + 128, 0); c.lineTo(i * 32, h); c.stroke(); } c.fillStyle = '#1f6f94'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((i % 8) * 32 + 16, Math.floor(i / 8) * 64 + 32, 7, 0, 6.28); c.fill(); } }, { repeat: [6, 3] });
  mosque.add(M(cyl(7.4, 4, 40), mudMat(43, [6, 2], '#d8bc94'), { at: [0, 2, 0] }));
  mosque.add(M(cyl(6.2, 4, 40), mapped(tile, 0.4), { at: [0, 6, 0] }));
  mosque.add(M(lathe([[6.4, 0], [6.7, 1.5], [6.3, 4.4], [4.6, 7.2], [2.0, 8.8], [0.3, 9.4], [0, 9.5]], 48), new THREE.MeshPhysicalMaterial({ map: tile, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.4 }), { at: [0, 8, 0] }));
  mosque.add(M(cyl(0.12, 2.4, 8), brass(0.2), { at: [0, 18.6, 0] }), M(new THREE.SphereGeometry(0.4, 16, 10), brass(0.2), { at: [0, 18.4, 0] }));
  for (const s of [-1, 1]) {
    mosque.add(M(cyl(1.0, 20, 20, 1.2), mudMat(44, [2, 6], '#d4b48c'), { at: [s * 10, 10, 2] }));
    mosque.add(M(cyl(1.5, 0.5, 20), mapped(tile, 0.4), { at: [s * 10, 16, 2] }));
    mosque.add(M(new THREE.ConeGeometry(1.1, 2.4, 20), mapped(tile, 0.3), { at: [s * 10, 21.2, 2] }));
  }
  mosque.position.set(0, 0, -50);
  g.add(mosque);
  g.add(at(palm(8, 3), -6, 0, -40), at(palm(7, 5), 7, 0, -42));
  // dressing along the street
  const merchStall = stall(3);
  at(merchStall, 2.1, 0, -2.6, -Math.PI / 2);
  g.add(merchStall);
  g.add(at(stall(7), -2.2, 0, -10.5, Math.PI / 2));
  g.add(at(jar(0.8, '#b8623a'), 2.9, 0, -0.9), at(jar(0.6, '#c47a48'), 3.1, 0, -0.4), at(jar(0.7, '#9e4e30', 1), -2.9, 0, -8.6), at(jar(0.9, '#b05a34'), -3.0, 0, -12.6));
  g.add(at(basket(0.32, 0.3), 2.8, 0, -4.4), at(basket(0.26, 0.26, '#a07a44'), 2.5, 0, -4.9), at(basket(), -2.8, 0, -14));
  const sackM = ['#d8c49a', '#c9b085', '#e2d2a8'].map((c) => matte(c, 0.95));
  [[3.0, -5.6], [2.7, -6.1], [-3.0, -3.6]].forEach(([x, z], i) => g.add(M(new THREE.SphereGeometry(0.34, 14, 10), sackM[i % 3], { at: [x, 0.25, z], scale: [1, 0.85, 0.85] })));
  const r1 = rug(1.6, 2.4, { seed: 2, field: '#8a2f2a', border: '#1f3a5a' });
  r1.rotation.set(Math.PI / 2, 0, -Math.PI / 2);
  r1.position.set(3.55, 2.1, -7.4);
  g.add(r1);
  const r2 = rug(1.4, 2.0, { seed: 5, field: '#2f4a6a', border: '#7a2f2a' });
  r2.rotation.set(Math.PI / 2, 0, Math.PI / 2);
  r2.position.set(-3.55, 2.2, -5.2);
  g.add(r2);
  // a bench in the shade on the left
  const bench = G(M(rbox(2.0, 0.08, 0.5, 0.02), mapped(plankTex('#8a5a34', 4, 4), 0.8), { at: [0, 0.46, 0] }));
  for (const x of [-0.85, 0.85]) bench.add(M(rbox(0.1, 0.46, 0.45, 0.02), matte('#6e4b30', 0.9), { at: [x, 0.23, 0] }));
  at(bench, 2.5, 0, 9.0, Math.PI / 2);
  g.add(bench);
  // hanging copper pots and a lantern by the merchant's shop
  for (let i = 0; i < 4; i++) g.add(M(lathe([[0, 0], [0.14, 0.02], [0.2, 0.14], [0.17, 0.26]], 16), copper(0.3), { at: [3.3, 2.7 - (i % 2) * 0.2, -4.0 - i * 0.45], rot: [Math.PI, 0, 0] }));
  g.add(M(rbox(0.1, 0.1, 2.2, 0.02), matte('#6e4b30', 0.9), { at: [3.3, 3.2, -4.9] }));
  for (let i = 0; i < 4; i++) g.add(M(cyl(0.012, 0.5 + (i % 2) * 0.2, 6), matte('#3a2a20', 0.6), { at: [3.3, 2.95 - (i % 2) * 0.1, -4.0 - i * 0.45] }));

  // ---- people ----
  const m = cast.add('merchant', makeStickman(MERCHANT), { at: [2.9, 0, -2.6], yaw: -0.6, face: 'worried' });
  const f1 = cast.add('f1', makeStickman(TOWNS[0]), { at: [2.45, 0, 9.55], yaw: -1.1, face: 'deadpan' });
  const f2 = cast.add('f2', makeStickman(TOWNS[1]), { at: [2.45, 0, 8.45], yaw: -1.0, face: 'worried' });
  const f3 = cast.add('f3', makeStickman(TOWNS[2]), { at: [-1.2, 0, -14], yaw: 0.2, face: 'calm' });
  f1.at(-10).sit({ seat: 0.5, lean: -0.1 });
  f2.at(-10).sit({ seat: 0.5, lean: -0.05 });
  f1.at(W.summerDays - 0.3).facepalm(1.4);
  f2.at(-1).lookAt([0, 6, 12], { dur: 9 });
  const water = jar(0.5, '#b8623a');
  g.add(water);
  f3.at(-10).hold(water, { hand: 'L', grip: { pos: [0, 0.02, 0.06] }, carry: [0.55, 0.62, 0.15] });
  f3.at(CUT.s2).walkTo([0.8, 0, -4.0], { speed: 0.9, yaw: 0.6 });
  f3.at(CUT.s6 - 0.1).stand({ at: [-1.5, 0, -12], yaw: 0.3 });
  f3.at(CUT.s6).walkTo([-0.2, 0, -8.5], { speed: 0.8 });
  const fn = fan();
  g.add(fn);
  m.at(-10).hold(fn, { hand: 'R', grip: { pos: [0, 0, 0.03], rot: [0, 0, 0] }, carry: [0.3, 0.1, 0.5] });
  m.at(W.persia).wave({ hand: 'R', dur: 2.6, high: 0.35 });
  m.at(W.fahrenheit - 0.3).lookAt([0, 1.6, 0], { dur: 1.2 });
  m.at(CUT.s6).wave({ hand: 'R', dur: 2.4, high: 0.4 }).face('worried');
  m.at(CUT.s6 + 0.2).lookAt([0.8, 1.6, 1.0], { dur: 2.4 });
  m.at(W.sweating - 0.2).face('sad');

  // ---- effects: heat shimmer over the street, sweat ----
  const heat = smoke({ at: [0.3, 0.2, -6], rate: 6, life: 2.4, rise: 1.2, drift: [0.05, 0], size: [1.2, 3.4], color: ['#fff4dc', '#ffe8c4'], opacity: 0.08, spread: 1.6, soft: true, seed: 2 });
  const sweat = sparks({ gain: 1.4 });
  for (let i = 0; i < 9; i++) sweat.burst(W.summerArr + i * 0.24, [2.9 - 0.15 + (i % 3) * 0.12, 2.0, -2.6 + 0.12], { count: 3, speed: 1.2, life: 0.55, gravity: 6, color: ['#d6f0ff', '#a8d8f0'], streak: 0.06, width: 0.02, dir: [0.2, 1, 0.4], cone: 0.6, seed: 40 + i });
  for (let i = 0; i < 4; i++) sweat.burst(W.fahrenheit - 0.6 + i * 0.4, [2.85, 2.0, -2.5], { count: 2, speed: 1.0, life: 0.5, gravity: 6, color: ['#d6f0ff', '#a8d8f0'], streak: 0.06, width: 0.02, dir: [0.2, 1, 0.4], cone: 0.6, seed: 20 + i });
  const dust = puffs();
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 3, size: 0.22, color: '#d2b48a', life: 0.55, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
  g.add(heat.g, sweat.g, dust.g);

  const SUN = sunAt(HOT, 30, 58);
  const shots = [
    // ONE push down the street: the sign and the townsmen on the bench in the first frame, then straight on to the merchant
    { name: 'market: central Persia, a hundred degrees, the merchant at his stall', from: CUT.s2, to: CUT.s3, in: 'whip', dir: -1, mood: SUN, shadow: 18,
      T: [CUT.s2, W.persia + 0.2, W.summerDays + 0.2, W.f100 + 0.2, W.fahrenheit + 0.1, CUT.s3],
      pos: [[1.6, 2.7, 22.0], [1.4, 2.6, 18.0], [1.0, 2.3, 13.5], [0.9, 2.0, 7.0], [1.2, 1.85, 2.6], [1.5, 1.8, 1.4]],
      look: [[0.6, 3.2, 7.5], [0.9, 2.9, 7.5], [2.2, 1.4, 6.0], [2.7, 1.5, 0.0], [2.9, 1.4, -2.6], [2.9, 1.4, -2.6]],
      fov: [44, 42, 38, 34, 33, 32], focus: [14.5, 11, 8, 7.2, 5.4, 4.2], K: 60, pace: 'push', band: 0.05 },
    { name: 'market: summer, the merchant sweats', from: CUT.s6, to: CUT.s7, in: 'whip', dir: 1, mood: SUN, shadow: 14,
      T: [CUT.s6, W.sweating, CUT.s7],
      pos: [[-0.6, 1.9, 1.2], [0.4, 1.75, 0.1], [0.9, 1.7, -0.5]],
      look: [[2.7, 1.3, -2.6], [2.8, 1.35, -2.6], [2.8, 1.35, -2.6]],
      fov: [32, 30, 29], focus: [5.0, 3.6, 2.9], K: 60, pace: 'push', band: 0.05 },
  ];
  const labels = [
    ['100°F', { at: [1.9, 2.55, -4.4], from: W.f100, to: CUT.s3 - 0.05, rim: '#ff8a4a', size: 0.075 }],
    ['100°F', { at: [2.2, 2.4, -2.9], from: W.summerArr + 0.05, to: CUT.s7 - 0.05, rim: '#ff8a4a', size: 0.06 }],
  ];
  return {
    g, shots, labels,
    update(t) {
      for (const r of cast.roles) r.actor.g.visible = true;
      cast.update(t);
      heat.update(t); sweat.update(t); dust.update(t);
    },
  };
}
