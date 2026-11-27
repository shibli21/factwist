// 033 place: the ASWAN HIGH DAM worksite in the 1960s (flight CUT.s3). Youssef walks toward us past a water monitor
// whose jet is washing a big heap of sand away; on "seen water move earth" he looks back at it and the face slides.
// Behind: the long rock-fill dam, a lattice crane, a site hut with its sign, pipes, drums, boulders.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pipe, drum, crate, pebbles, signTex, rng, scatter } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, smoke } from '@kit/toy/fx.js';
import { waterJet } from '@kit/toy/jet.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeSandWall, slumpChunks, sandTex, palm } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.DAY, 25, 38);
const smooth = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
const JET_ON = CUT.s3 - 2.5, HEAP_TOE = -5;
const HEAP = { x: 0, w: 4.5, w1: 1.8, t0: CUT.s3 - 1.6, tb: W.earth - 0.1, t1: W.earth + 3 };
export const YOUSSEF_WORK = { costume: { kind: 'overalls', denim: '#4f6f8a', shirt: '#e9dcc0' }, hat: 'helmet', hatOpt: { color: '#e2b23a' }, hairColor: '#2b2420', glasses: true, moustache: true };

function rockTex(seed = 3) {
  const r = rng(seed);
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#9a8070'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const v = 100 + r() * 70; c.fillStyle = `rgb(${v + 10},${v},${v - 12})`; c.beginPath(); c.ellipse(r() * w, r() * h, 6 + r() * 16, 4 + r() * 10, r() * 3, 0, 6.283); c.fill(); c.strokeStyle = 'rgba(50,40,35,0.35)'; c.lineWidth = 1.5; c.stroke(); }
  }, { repeat: [40, 6] });
}

// a lattice tower crane: mast, jib, counterweight, cab, hook
function crane(h = 22, jib = 18) {
  const g = new THREE.Group(), y = paint('#e2a52c', { roughness: 0.4 });
  for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) g.add(M(cyl(0.07, h, 6), y, { at: [x, h / 2, z] }));
  for (let k = 0; k < h / 1.5; k++) for (const s of [-1, 1]) { g.add(M(cyl(0.035, 1.9, 5), y, { at: [0, 0.75 + k * 1.5, s * 0.6], rot: [0, 0, (k % 2 ? 1 : -1) * 0.68] }), M(cyl(0.035, 1.9, 5), y, { at: [s * 0.6, 0.75 + k * 1.5, 0], rot: [(k % 2 ? 1 : -1) * 0.68, 0, 0] })); }
  g.add(M(rbox(jib, 0.6, 0.6, 0.05), y, { at: [jib / 2 - 4, h + 0.4, 0] }), M(rbox(2.2, 1.4, 1.2, 0.05), matte('#7a7a80', 0.7), { at: [-4.5, h + 0.2, 0] }), M(rbox(1.4, 1.3, 1.3, 0.08), paint('#2f5d8a'), { at: [0.6, h - 0.6, 0.9] }));
  g.add(M(cyl(0.02, 8, 4), steel(0.3), { at: [jib - 6, h - 3.8, 0] }), M(rbox(0.4, 0.5, 0.3, 0.04), iron(), { at: [jib - 6, h - 7.9, 0] }));
  return g;
}
// a dump truck: cab, chassis, tipper body, six wheels
function dumpTruck(color = '#c8402f') {
  const g = new THREE.Group();
  g.add(M(rbox(5.6, 0.4, 2.2, 0.05), iron(), { at: [0, 0.9, 0] }), M(rbox(1.7, 1.6, 2.2, 0.12), paint(color), { at: [2.0, 1.9, 0] }), M(rbox(0.06, 0.7, 1.8, 0.02), matte('#3a4a5a', 0.3), { at: [2.86, 2.2, 0] }));
  g.add(M(rbox(3.6, 1.3, 2.4, 0.06), paint('#7a7a6a', { roughness: 0.5 }), { at: [-0.9, 1.75, 0] }), M(rbox(3.4, 0.6, 2.2, 0.05), matte('#cdb487', 0.95), { at: [-0.9, 2.3, 0] }));
  for (const x of [2.0, -0.6, -1.9]) for (const s of [-1, 1]) g.add(M(new THREE.TorusGeometry(0.42, 0.2, 8, 18), matte('#1c1b20', 0.8), { at: [x, 0.6, s * 1.05] }), M(cyl(0.18, 0.1, 12), steel(0.3), { at: [x, 0.6, s * 1.1], rot: [Math.PI / 2, 0, 0] }));
  return g;
}

export function buildAswan() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  // ground: sandy gravel, scatter
  g.add(M(new THREE.PlaneGeometry(600, 400), mapped(sandTex(9, '#cdb08a', [120, 80]), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));
  g.add(pebbles([-14, -6, 14, 14], 3200, 3, ['#9a8a7a', '#7d6f62', '#b5a38e', '#6a5e54']));
  // the dam: a long rock-fill ridge across the back, a road on its crest, trucks on it
  const damShape = new THREE.Shape([[-34, 0], [-3, 18.3], [3, 18.3], [26, 0]].map(([z, y]) => new THREE.Vector2(z, y)));
  const damGeo = new THREE.ExtrudeGeometry(damShape, { depth: 400, bevelEnabled: false });
  damGeo.translate(0, 0, -200);
  damGeo.rotateY(Math.PI / 2);
  const dam = M(damGeo, mapped(rockTex(4), 0.95), { at: [0, 0, -70], cast: false });
  g.add(dam);
  g.add(M(new THREE.PlaneGeometry(400, 6), matte('#8f8678', 0.9), { rot: [-Math.PI / 2, 0, 0], at: [0, 18.3, -70], cast: false }));
  for (const x of [-40, -12, 24]) g.add(at(dumpTruck(['#c8402f', '#e2a52c', '#2f5d8a'][(x + 40) % 3 | 0]), x, 18.3, -69, 0));
  g.add(at(crane(24, 20), -22, 0, -28, 0.4), at(crane(20, 16), 30, 0, -36, 2.4));
  // the heap being washed out, and the lumps that slide off its face
  const heap = makeSandWall({ x0: -9, x1: 9, toe: HEAP_TOE, H: 3.6, face: 3.2, crest: 1.4, back: 3.4, ground: 0.05, depth: 9, breaches: [HEAP], seed: 6, fine: [-9, 9] });
  g.add(heap.g);
  timed.push((t) => heap.update(t));
  const lumps = slumpChunks(heap, { x: 0, w: 1.3, tb: HEAP.tb, n: 8, seed: 12 });
  lumps.g.scale.setScalar(1); g.add(lumps.g);
  timed.push((t) => lumps.update(t));
  // slurry running off toward the channel: a muddy sheet that spreads
  const slurryM = new THREE.MeshPhysicalMaterial({ color: '#9a7a55', roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.85 });
  const sheet = M(new THREE.CircleGeometry(1, 32), slurryM, { rot: [-Math.PI / 2, 0, 0], cast: false });
  g.add(sheet);
  timed.push((t) => { const k = smooth((t - HEAP.t0) / 5); sheet.visible = k > 0; sheet.scale.set(1.2 + 3.5 * k, 1.2 + 2.6 * k, 1); sheet.position.set(0, 0.02, HEAP_TOE + 1.4 + 1.6 * k); });
  // the monitor on its skid, a hose to a pump trailer, and the worker on it
  const mon = new THREE.Group();
  mon.position.set(-0.9, 0, 1.6);
  g.add(mon);
  mon.add(M(rbox(1.2, 0.16, 1.0, 0.03), iron(), { at: [0, 0.08, 0] }), M(cyl(0.1, 0.8, 14), paint('#c8402f'), { at: [0, 0.55, 0] }), M(new THREE.TorusGeometry(0.13, 0.03, 8, 18), brass(0.2), { at: [0, 0.95, 0], rot: [Math.PI / 2, 0, 0] }));
  const barrel = G(M(cyl(0.06, 1.1, 14, 0.11), brass(0.16), { at: [0, 0.55, 0] }), M(cyl(0.07, 0.1, 12), steel(0.2), { at: [0, 1.12, 0] }), M(new THREE.TorusGeometry(0.15, 0.02, 6, 20), steel(0.3), { at: [0, 0.2, 0] }), M(rbox(0.04, 0.3, 0.04, 0.01), steel(0.3), { at: [0, 0.3, 0.17], rot: [0.5, 0, 0] }));
  barrel.position.set(0, 1.0, 0);
  barrel.rotation.x = -1.42;
  mon.add(barrel);
  const NOZ = [-0.9, 1.0 + Math.cos(1.42) * 1.17, 1.6 - Math.sin(1.42) * 1.17];
  g.add(M(pipe([[-0.9, 0.3, 2.0], [-1.2, 0.08, 3.2], [-2.4, 0.08, 4.4], [-4.0, 0.08, 4.6], [-5.2, 0.5, 4.2]], 0.09, 10, 50), matte('#b8452e', 0.6)));
  const trailer = G(M(rbox(2.4, 1.2, 1.4, 0.06), paint('#2f6a8a'), { at: [0, 1.1, 0] }), M(rbox(2.6, 0.12, 1.5, 0.02), iron(), { at: [0, 0.48, 0] }), M(cyl(0.08, 1.4, 10), iron(0.4), { at: [0.8, 2.3, 0.3] }));
  for (const s of [-1, 1]) trailer.add(M(new THREE.TorusGeometry(0.32, 0.14, 8, 18), matte('#1c1b20', 0.8), { at: [0, 0.4, s * 0.78] }));
  trailer.add(M(cyl(0.12, 0.05, 20), brass(0.2), { at: [-1.21, 1.3, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(at(trailer, -6.2, 0, 4.0, 0.3));
  const exhaust = smoke({ at: [-5.5, 3.1, 4.3], rate: 6, life: 2.4, rise: 1.0, drift: [0.5, 0.1], size: [0.2, 1.3], color: ['#7d7880', '#c9c3c8'], opacity: 0.3, seed: 2 });
  g.add(exhaust.g);
  const jet = waterJet({ from: NOZ, to: (t) => { const d = 0.5 + 1.2 * smooth((t - HEAP.t0) / 3) + 1.4 * smooth((t - HEAP.tb) / 2); const x = 0.4 * Math.sin(t * 1.3); return [x, Math.max(0.15, heap.heightAt(x, d, t) + 0.25), HEAP_TOE - d]; }, arc: 0.8, r: [0.06, 0.26], on: [JET_ON, Infinity], speed: 16, seed: 3, drops: 0 });
  g.add(jet.g);
  const worker = cast.add('worker', makeStickman({ costume: { kind: 'overalls', denim: '#6a5a4a', shirt: '#e9dcc0' }, hat: 'helmet', hatOpt: { color: '#e9e4d8' } }), { at: [-0.9, 0, 2.45], yaw: Math.PI, face: 'stern' });
  worker.at(-10).reach(barrel, { hand: 'R' });
  worker.at(-10).reach(barrel, { hand: 'L' });
  worker.at(-10).lookAt([0, 1, HEAP_TOE - 1]);
  // Youssef: walks toward us with his notebook, stops, looks back at the heap on "seen", points with his thumb
  const you = cast.add('youssef', makeStickman(YOUSSEF_WORK), { at: [2.6, 0, -0.2], yaw: -0.2, face: 'calm' });
  const book = G(ink(M(rbox(0.16, 0.22, 0.02, 0.005), matte('#2f5d8a', 0.6)), 0.008), M(new THREE.PlaneGeometry(0.14, 0.2), matte('#f4efe2', 0.7), { at: [0, 0, 0.011], cast: false }));
  g.add(book);
  cast.attach(book, -10, you.actor.sockets.handL, { pos: [0, 0.02, 0.04], rot: [-0.6, 0, 0] });
  you.at(-10).carry({ hand: 'L', carry: [0.4, -0.3, 0.5] });
  you.at(CUT.s3 - 1.6).walkTo([1.35, 0, 4.1], { speed: 1.5, yaw: -0.15 });
  you.at(W.baki - 0.3).lookAt([2.5, 1.6, 9], { dur: 2.5 }).face('calm');
  you.at(W.seen - 0.35).lookAt([0, 1.4, HEAP_TOE - 1], { dur: 1.6 }).point([0, 1.4, HEAP_TOE - 1], { hand: 'R', hold: 1.4 }).face('think');
  you.at(W.earth + 0.15).lookAt([2.2, 1.6, 9], { dur: 0.8 }).face('smug');
  // the site: a hut with the sign, pipe stacks, drums, crates, boulders, a water tank, palms by the camp
  const hut = G(M(rbox(4, 2.6, 3, 0.06), matte('#d9c9a3', 0.9), { at: [0, 1.3, 0] }), M(rbox(4.4, 0.16, 3.4, 0.03), paint('#7a5a3a'), { at: [0, 2.68, 0] }), M(rbox(0.9, 1.9, 0.05, 0.02), paint('#2f6a8a'), { at: [1.0, 0.95, 1.52] }), M(rbox(1.0, 0.7, 0.05, 0.02), matte('#3a4a5a', 0.4), { at: [-0.9, 1.6, 1.52] }));
  const sign = M(new THREE.PlaneGeometry(3.6, 0.9), mapped(signTex(['ASWAN HIGH DAM'], { w: 1024, h: 256, bg: '#f4efe2', fg: '#2a2430' }), 0.6), { at: [0, 3.25, 1.4], cast: false });
  hut.add(sign, M(rbox(3.7, 0.98, 0.06, 0.02), matte('#2a2430', 0.6), { at: [0, 3.25, 1.36] }));
  for (const s of [-1, 1]) hut.add(M(cyl(0.05, 0.9, 8), steel(0.4), { at: [s * 1.6, 2.9, 1.38] }));
  g.add(at(hut, 7.5, 0, -6.5, -0.35));
  const pipeStack = new THREE.Group();
  for (let i = 0; i < 6; i++) pipeStack.add(M(cyl(0.35, 5, 18), paint('#5f6f7a', { roughness: 0.45 }), { at: [(i % 3) * 0.72 - 0.72 + (i >= 3 ? 0.36 : 0), 0.35 + (i >= 3 ? 0.62 : 0), 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(at(pipeStack, -7.5, 0, -2.5, 0.5));
  g.add(at(drum('#c44140'), 4.4, 0, 1.6), at(drum('#2f5d8a'), 5.0, 0, 2.0), at(drum('#e2a52c'), 4.7, 0, 1.0), at(crate(0.8, 6), 5.6, 0, 0.4, 0.3), at(crate(0.6, 7), 5.5, 0.8, 0.45, -0.2), at(crate(0.7, 8), -3.6, 0, 6.8, 0.6));
  const r = rng(21), boulder = new THREE.IcosahedronGeometry(1, 1);
  g.add(scatter(boulder, matte('#8a7c70', 0.95), 26, (i, d) => { d.position.set(-14 + r() * 28, 0.2, -12 - r() * 14); d.scale.set(0.6 + r() * 1.4, 0.4 + r() * 1.0, 0.6 + r() * 1.4); d.rotation.set(r() * 3, r() * 3, r() * 3); }, { cast: true }));
  const tank = G(M(cyl(1.3, 2.4, 24), paint('#9aa6a0', { roughness: 0.4 }), { at: [0, 3.6, 0] }));
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tank.add(M(cyl(0.08, 2.4, 6), iron(), { at: [x * 0.9, 1.2, z * 0.9] }));
  g.add(at(tank, -11, 0, -9));
  [[12, -12], [15, -9], [-15, -14], [17, -16]].forEach(([x, z], i) => g.add(at(palm(6.5 + i, 30 + i), x, 0, z)));
  // effects: footfall dust, sand dust as the face slides, spray mist at the heap
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 3, size: 0.24, color: '#cdb08a', life: 0.55, spread: 0.2, opacity: 0.32, seed: Math.round(e.t * 100) });
  for (let k = 0; k < 4; k++) dust.burst(HEAP.tb + 0.15 * k, [(k - 1.5) * 0.7, 2.6 - k * 0.4, HEAP_TOE - 2 + k * 0.3], { count: 5, size: 0.9, color: '#d8c09a', life: 1.4, spread: 1.0, opacity: 0.5, rise: 0.3, seed: 70 + k });
  timed.push((t) => { dust.update(t); exhaust.update(t); jet.update(t); });

  const shots = [
    { name: 'aswan: he had seen water move earth', from: CUT.s3, to: CUT.s4, in: 'flash', mood: SUN, shadow: 26,
      T: [CUT.s3, W.baki, W.aswan, W.seen, W.earth, CUT.s4],
      pos: [[4.6, 5.0, 14.5], [3.4, 2.1, 10.6], [3.1, 2.1, 10.1], [1.8, 2.3, 8.6], [-0.1, 3.4, 7.2], [-0.2, 3.7, 6.8]],
      look: [[0.5, 1.4, -1.5], [1.4, 1.5, 4.0], [1.3, 1.6, 3.6], [0.2, 1.3, -1.0], [-0.1, 0.9, -4.2], [-0.1, 0.8, -4.6]],
      fov: [36, 32, 32, 34, 36, 36], focus: [14, 6.7, 6.3, 6.0, 11.4, 11.6], K: [40, 70, 70, 60, 50, 50], band: 0.04 },
  ];
  const labels = [
    ['BAKI ZAKI YOUSSEF', { at: [1.35, 2.35, 4.1], from: W.baki, to: W.aswan - 0.1, size: 0.048 }],
    ['ASWAN HIGH DAM', { at: [7.2, 4.6, -6], from: W.aswan, to: W.seen + 0.2, size: 0.05 }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
