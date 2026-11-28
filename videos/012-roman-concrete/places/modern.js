// 012 place: MODERN concrete, on a grey day. The underside of a city car-park deck, cracked and stained, with rusty
// steel bars showing where the cover has burst off. A chunk breaks away on "crumble" and smashes at a worker's feet.
// ONE flight (flight 3). The deck, its BUILT 1975 plaque and the rest are invented to picture "a few decades".
// Local space: ground y = 0, the deck runs along x at height DECK, the camera stands at +z.
import * as THREE from 'three';
import { paint, matte, mapped, steel, iron, glass, metal, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, drum, concreteTex, signTex, scatter, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { facadeTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.DAY, 25, 22);
const DECK = 5.0;
const SPALL = [2.2, DECK - 0.32, 0.9]; // where the chunk breaks off
const FALL = W.crumble; // it lets go on "crumble"
const G9 = 9.8;

// stained, cracked concrete: rust runs down from the bars, water marks, hairline cracks
function stainTex(seed = 1, rust = true) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#8f8d90'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) { const v = 110 + r() * 60; c.fillStyle = `rgba(${v},${v - 2},${v + 4},0.12)`; c.fillRect(r() * w, r() * h, 2 + r() * 8, 2 + r() * 6); }
    for (let i = 0; i < 14; i++) { const x = r() * w; const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(60,58,66,0.35)'); g.addColorStop(1, 'rgba(60,58,66,0)'); c.fillStyle = g; c.fillRect(x, 0, 6 + r() * 26, h * (0.4 + r() * 0.6)); }
    if (rust) for (let i = 0; i < 10; i++) { const x = r() * w; const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(150,70,30,0.6)'); g.addColorStop(1, 'rgba(150,70,30,0)'); c.fillStyle = g; c.fillRect(x, 0, 3 + r() * 10, h * (0.2 + r() * 0.5)); }
    c.strokeStyle = 'rgba(40,36,44,0.6)'; c.lineWidth = 2;
    for (let i = 0; i < 7; i++) { let x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 10; k++) { x += (r() - 0.5) * 60; y += 10 + r() * 30; c.lineTo(x, y); } c.stroke(); }
  });
}

// a toy car, nose along +x
function car(color = '#c44140') {
  const g = new THREE.Group();
  g.add(M(rbox(4.0, 0.8, 1.8, 0.25), paint(color), { at: [0, 0.65, 0] }));
  g.add(M(rbox(2.2, 0.7, 1.6, 0.25), paint(color), { at: [-0.3, 1.3, 0] }));
  g.add(M(rbox(2.0, 0.55, 1.62, 0.2), glass('#2a3440', 0.85), { at: [-0.3, 1.32, 0] }));
  for (const x of [-1.3, 1.3]) for (const z of [-0.85, 0.85]) { g.add(M(cyl(0.36, 0.26, 18), matte('#1c1b20', 0.8), { at: [x, 0.36, z], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.2, 0.28, 14), steel(0.25), { at: [x, 0.36, z], rot: [Math.PI / 2, 0, 0] })); }
  for (const z of [-0.6, 0.6]) g.add(M(cyl(0.13, 0.05, 12), new THREE.MeshBasicMaterial({ color: '#fff4d0' }), { at: [2.0, 0.75, z], rot: [0, 0, Math.PI / 2], cast: false }));
  g.add(M(rbox(0.2, 0.2, 1.7, 0.05), steel(0.3), { at: [2.05, 0.4, 0] }), M(rbox(0.2, 0.2, 1.7, 0.05), steel(0.3), { at: [-2.05, 0.4, 0] }));
  return g;
}
function cone() {
  return G(M(new THREE.ConeGeometry(0.2, 0.7, 18), paint('#f06a24'), { at: [0, 0.38, 0] }), M(cyl(0.135, 0.1, 18, 0.115), paint('#f4f0e6'), { at: [0, 0.42, 0] }), M(rbox(0.5, 0.05, 0.5, 0.01), paint('#2a2a30', { roughness: 0.6 }), { at: [0, 0.025, 0] }));
}
// a rough lump of broken concrete with two rusty bar ends
function rubble(s = 0.5, seed = 1) {
  const geo = new THREE.IcosahedronGeometry(s / 2, 0);
  const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(0.75 + 0.4 * Math.abs(Math.sin(v.x * 21 + v.y * 13 + seed))); v.y *= 0.6; p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals();
  const g = G(M(geo, new THREE.MeshStandardMaterial({ color: '#8f8d92', roughness: 0.95, flatShading: true })));
  g.add(M(cyl(0.02, s * 0.9, 6), metal('#8a4a26', 0.7), { at: [0.05, 0.02, 0], rot: [0, 0, 1.4] }));
  return g;
}

export function buildModern() {
  const g = new THREE.Group(), r = rng(33);
  const cast = makeCast(g);
  const timed = [];

  // ---- ground: tarmac with parking lines ----
  const tar = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#4a4850'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = 60 + r() * 40; c.fillStyle = `rgba(${v},${v - 2},${v + 6},0.3)`; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3); } }, { repeat: [40, 40] });
  g.add(M(new THREE.PlaneGeometry(300, 300), mapped(tar, 0.85), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  for (let i = 0; i < 9; i++) g.add(M(new THREE.PlaneGeometry(0.12, 4.6), matte('#e9e4d8', 0.7), { rot: [-Math.PI / 2, 0, 0], at: [-12 + i * 2.8, 0.005, -2.0], cast: false }));
  const sidewalk = M(new THREE.BoxGeometry(80, 0.15, 4), mapped(concreteTex(9, 2), 0.85), { at: [0, 0.075, 7.5] });
  sidewalk.material.map.repeat.set(20, 1);
  g.add(sidewalk);

  // ---- the deck: slab, beams, columns; the burst patch with its rusty bars ----
  const slabMat = mapped(stainTex(2), 0.9);
  slabMat.map.wrapS = slabMat.map.wrapT = THREE.RepeatWrapping;
  slabMat.map.repeat.set(5, 2);
  g.add(M(rbox(40, 0.7, 12, 0.05), slabMat, { at: [0, DECK + 0.35, -1] }));
  for (const x of [-12, -4, 4, 12]) g.add(M(rbox(0.7, 0.8, 12, 0.03), slabMat, { at: [x, DECK - 0.4, -1] })); // cross beams
  const colMat = mapped(stainTex(5), 0.9);
  for (const x of [-12, -4, 4, 12]) g.add(M(rbox(0.8, DECK, 0.8, 0.04), colMat, { at: [x, DECK / 2, -5.5] }));
  for (const x of [-10, 12]) g.add(M(rbox(0.8, DECK, 0.8, 0.04), colMat, { at: [x, DECK / 2, 3.4] }));
  // railing along the top edge
  for (let i = 0; i < 41; i++) g.add(M(cyl(0.03, 1.0, 6), steel(0.4), { at: [-20 + i, DECK + 1.2, 4.8] }));
  g.add(M(cyl(0.05, 40, 8), steel(0.35), { at: [0, DECK + 1.7, 4.8], rot: [0, 0, Math.PI / 2] }));
  // the burst patch: a dark ragged hollow on the underside, bars across it, rust bleeding round it
  const hollow = canvasTex(256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const rr = rng(4);
    c.fillStyle = 'rgba(140,70,34,0.55)'; c.beginPath(); for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283, q = 118 * (0.75 + rr() * 0.25); c.lineTo(128 + Math.cos(a) * q, 128 + Math.sin(a) * q); } c.fill();
    c.fillStyle = '#4a4448'; c.beginPath(); for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283, q = 90 * (0.7 + rr() * 0.3); c.lineTo(128 + Math.cos(a) * q, 128 + Math.sin(a) * q); } c.fill();
  });
  g.add(M(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshStandardMaterial({ map: hollow, transparent: true, roughness: 1, depthWrite: false }), { at: [SPALL[0], DECK - 0.005, SPALL[2]], rot: [Math.PI / 2, 0, 0], cast: false }));
  const rust = metal('#8a4a26', 0.75);
  for (let k = 0; k < 4; k++) g.add(M(cyl(0.025, 2.2, 8), rust, { at: [SPALL[0] - 0.9 + k * 0.6, DECK - 0.07, SPALL[2]], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.025, 2.2, 8), rust, { at: [SPALL[0], DECK - 0.1, SPALL[2] - 0.75 + k * 0.5], rot: [0, 0, Math.PI / 2] }));
  // the chunk that falls, and two crumbs that follow it
  const pieces = [[rubble(0.7, 1), 0], [rubble(0.25, 2), 0.12], [rubble(0.18, 3), 0.2]].map(([m, d], i) => { g.add(m); return { m, d, dx: [0, 0.4, -0.35][i], dz: [0, 0.2, 0.3][i], spin: [1.3, 3, -2.5][i] }; });
  const land = (h) => Math.sqrt((2 * h) / G9);
  timed.push((t) => {
    for (const p of pieces) {
      const t0 = FALL + p.d, s = t - t0, h0 = DECK - 0.35, y1 = 0.18, tl = land(h0 - y1);
      let y = h0, x = SPALL[0] + p.dx * 0.3, z = SPALL[2] + p.dz * 0.3, rx = 0;
      if (s > 0) {
        const ss = Math.min(s, tl);
        y = h0 - 0.5 * G9 * ss * ss;
        x = SPALL[0] + p.dx * (0.3 + ss); z = SPALL[2] + p.dz * (0.3 + ss);
        rx = p.spin * ss;
        if (s > tl) { const b = s - tl; y = y1 + 0.25 * Math.abs(Math.sin(b * 9)) * Math.exp(-b * 6); x += p.dx * 0.6 * (1 - Math.exp(-b * 4)) + 0.3 * (1 - Math.exp(-b * 4)); rx = p.spin * tl + 1.2 * (1 - Math.exp(-b * 5)); }
      }
      p.m.position.set(x, y, z);
      p.m.rotation.set(rx, 0.4, rx * 0.5);
      // before it falls, only the big piece hangs in the hollow (crumbs hidden inside it)
      p.m.visible = p.d === 0 || s > 0;
    }
  });
  const thud = FALL + land(DECK - 0.35 - 0.18);

  // ---- dressing: cars, cones, barrier with CLOSED, the plaque, a skip, the city behind ----
  g.add(at(car('#c44140'), -7.5, 0, -2.2, 0.0), at(car('#1f7a8a'), 9.5, 0, -2.6, Math.PI), at(car('#e2b23a'), -14, 0, -2.4, 0));
  for (const [x, z] of [[0.2, 2.8], [4.3, 2.9], [1.0, 4.6], [3.6, 4.7]]) g.add(at(cone(), x, 0, z));
  const tape = canvasTex(256, 32, (c, w, h) => { c.fillStyle = '#f2c23a'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c1b20'; for (let x = -32; x < w; x += 32) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 16, h); c.lineTo(x + 32, 0); c.lineTo(x + 16, 0); c.fill(); } }, { repeat: [6, 1] });
  for (const [a, b] of [[[0.2, 2.8], [4.3, 2.9]], [[4.3, 2.9], [3.6, 4.7]], [[0.2, 2.8], [1.0, 4.6]]]) {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    g.add(M(new THREE.PlaneGeometry(L, 0.08), new THREE.MeshStandardMaterial({ map: tape, side: THREE.DoubleSide, roughness: 0.6 }), { at: [(a[0] + b[0]) / 2, 0.62, (a[1] + b[1]) / 2], rot: [0, -Math.atan2(dz, dx), 0], cast: false }));
  }
  const barrier = G(M(rbox(2.4, 0.3, 0.08, 0.02), mapped(tape, 0.6), { at: [0, 0.9, 0] }));
  for (const s of [-1, 1]) barrier.add(M(rbox(0.08, 1.0, 0.5, 0.02), paint('#e9e4d8'), { at: [s * 1.1, 0.5, 0] }));
  barrier.add(M(rbox(1.2, 0.6, 0.04, 0.02), mapped(signTex(['CLOSED'], { w: 512, h: 256, bg: '#d9342c', fg: '#ffffff', border: '#ffffff' }), 0.6), { at: [0, 1.45, 0.02] }));
  g.add(at(barrier, -1.8, 0, 4.0, 0.25));
  g.add(M(new THREE.PlaneGeometry(0.8, 0.4), mapped(signTex(['BUILT 1975'], { w: 512, h: 256, bg: '#c9c3b4', fg: '#2a2430' }), 0.5), { at: [4, 2.0, -5.09], cast: false }));
  g.add(M(new THREE.PlaneGeometry(1.0, 0.5), mapped(signTex(['P', { t: 'LEVEL 1', size: 0.5 }], { w: 256, h: 256, bg: '#2f5d8a', fg: '#ffffff', border: '#ffffff' }), 0.5), { at: [-4, 2.6, -5.09], cast: false }));
  const skip = G(M(rbox(3.2, 1.2, 1.6, 0.05), paint('#e2a52c', { roughness: 0.5 }), { at: [0, 0.6, 0] }));
  for (const x of [-1.2, 0, 1.2]) skip.add(M(rbox(0.1, 1.22, 1.62, 0.02), paint('#c98a1c', { roughness: 0.5 }), { at: [x, 0.6, 0] }));
  g.add(at(skip, -6.5, 0, 5.6, 0.1), at(drum('#1981a0', 0.9, 0.3), 6.4, 0.15, 6.6), at(drum('#c44140', 0.9, 0.3), 7.0, 0.15, 7.0));
  // the city behind: blocks of flats and offices
  const greys = ['#9aa3ad', '#b7b1a6', '#8f9aa6', '#c2b8a6', '#a3a7ad'];
  for (let i = 0; i < 12; i++) { const w = 10 + r() * 6, h = 18 + r() * 22; g.add(M(new THREE.BoxGeometry(w, h, 10), mapped(facadeTex(greys[i % 5], 70, Math.round(h / 3.5), Math.round(w / 2.5)), 0.85), { at: [-70 + i * 13, h / 2, -34 - r() * 10] })); }
  // shrubs in planters along the sidewalk
  for (let i = 0; i < 5; i++) { const x = -10 + i * 5; g.add(M(rbox(1.2, 0.5, 1.2, 0.05), paint('#6a6f78', { roughness: 0.6 }), { at: [x, 0.4, 8.6] }), M(new THREE.IcosahedronGeometry(0.75, 1), new THREE.MeshStandardMaterial({ color: '#5d7a44', roughness: 1, flatShading: true }), { at: [x, 1.1, 8.6] })); }

  // ---- the worker ----
  const wk = cast.add('worker', makeStickman({ costume: { kind: 'overalls', denim: '#f08a24', shirt: '#3a3a44', kerchief: '#f2c23a' }, hat: 'helmet', hatOpt: { color: '#f2c23a' }, hairColor: '#3a2a20' }), { at: [3.3, 0, 2.2], yaw: -0.5, face: 'calm' });
  wk.at(CUT.s3 - 0.5).lookAt([SPALL[0], DECK, SPALL[2]], { dur: 1.8 }).face('worried');
  wk.at(thud - 0.05).flinch(0.8);
  wk.at(thud + 0.5).turnTo(0.35, { dur: 0.35 }).lookAt([7, 1.7, 9], { dur: 1.2 });
  wk.at(thud + 0.8).shakeHead(2).face('sad');

  const dust = puffs();
  g.add(dust.g);
  dust.burst(FALL, [SPALL[0], DECK - 0.4, SPALL[2]], { count: 8, size: 0.6, color: '#b3b0b4', life: 1.2, spread: 0.6, rise: -0.4, opacity: 0.5, seed: 3 });
  dust.burst(thud, [SPALL[0] + 0.3, 0.2, SPALL[2]], { count: 12, size: 0.9, color: '#b8b4b6', life: 1.3, spread: 1.2, rise: 0.3, opacity: 0.6, seed: 5 });
  timed.push((t) => dust.update(t));

  const shots = [
    // ONE flight: low under the deck, up to the burst patch as it lets go, down with the chunk to the worker
    // depth plan: the burst patch is high and far, the worker low and near, both on the lens line (x about 3); a straight
    // push in from low, so the chunk falls down the frame to his feet
    { name: 'modern: concrete crumbles after a few decades', from: CUT.s3, to: CUT.s4, in: 'cut', mood: SUN, shadow: 16,
      T: [CUT.s3, W.modern, FALL + 0.1, thud, CUT.s4],
      pos: [[3.4, 1.5, 13.6], [3.3, 1.5, 12.0], [3.2, 1.5, 10.6], [3.2, 1.5, 9.0], [3.2, 1.5, 8.5]],
      look: [[2.7, 2.9, 1.2], [2.7, 3.0, 1.2], [2.7, 2.8, 1.3], [2.9, 2.2, 1.8], [3.0, 2.0, 1.9]],
      fov: [42, 42, 40, 36, 35], focus: [13, 11.5, 10, 7.6, 7.0], K: 80, pace: 'push', band: 0.05 },
  ];
  const labels = [['A FEW DECADES', { at: [3.0, 2.45, 2.0], from: W.decades, to: CUT.s4 - 0.05, rim: '#ff6b5a', icon: 'x', size: 0.05 }]];
  return {
    g, cast, shots, labels, thud,
    update(t) { for (const f of timed) f(t); cast.update(t); },
  };
}
