// 037 place: A STREET IN EAST GERMANY, 1978, and the border beyond the fields. One flight (CUT.s2):
//   the Strelzyks at their gate, the Wetzels at theirs, the four children together between them, then up over the
//   roofs and away across the fields to the guarded border: two fences, a raked strip, lamps and a watchtower.
// The distance is squeezed (a toy map): the real border was far from their town.
// Local space: ground y = 0, the street along x at z = 5, the houses' fronts at z = -1, the border at z = BZ.
import * as THREE from 'three';
import { paint, matte, mapped, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, tree, tufts, pebbles, lampPole, poleLine, grassTex, concreteTex, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeCast, makeStickman } from '@kit/actor';
import { TAU, PETER, DORIS, FRANK, ANDREAS, GUNTER, PETRA, PETER_W, ANDI, GUARD, house, watchtower, borderFence } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 28, 24);
const BZ = -100;

function picket(len, color = '#efe8d6') {
  const g = new THREE.Group(), m = paint(color, { roughness: 0.5 });
  g.add(M(rbox(len, 0.06, 0.04, 0.01), m, { at: [0, 0.55, 0] }), M(rbox(len, 0.06, 0.04, 0.01), m, { at: [0, 0.25, 0] }));
  for (let x = -len / 2 + 0.06; x <= len / 2; x += 0.16) g.add(M(rbox(0.07, 0.8, 0.03, 0.01), m, { at: [x, 0.4, 0.03] }));
  return g;
}
function washLine(seed = 1) {
  const g = new THREE.Group(), r = rng(seed);
  for (const x of [-1.6, 1.6]) g.add(M(cyl(0.04, 1.9, 8), matte('#8a8078', 0.8), { at: [x, 0.95, 0] }));
  g.add(M(new THREE.BoxGeometry(3.2, 0.01, 0.01), matte('#efe8d6', 0.9), { at: [0, 1.82, 0], cast: false }));
  for (let i = 0; i < 4; i++) g.add(M(new THREE.PlaneGeometry(0.5 + r() * 0.3, 0.6 + r() * 0.3), matte(['#efe8d6', '#8ab0d8', '#e8a0a0', '#f2d06a'][i], 0.9, { side: THREE.DoubleSide }), { at: [-1.1 + i * 0.75, 1.45, 0] }));
  return g;
}
function bench() {
  const g = new THREE.Group(), wd = paint('#3f6a4a', { roughness: 0.5 }), ir = matte('#2a2a30', 0.6);
  for (let k = 0; k < 3; k++) g.add(M(rbox(1.6, 0.04, 0.12, 0.01), wd, { at: [0, 0.45, -0.15 + k * 0.14] }));
  for (let k = 0; k < 2; k++) g.add(M(rbox(1.6, 0.12, 0.04, 0.01), wd, { at: [0, 0.65 + k * 0.16, -0.24] }));
  for (const x of [-0.7, 0.7]) g.add(M(rbox(0.06, 0.45, 0.4, 0.01), ir, { at: [x, 0.22, 0] }));
  return g;
}
function letterbox() {
  return G(M(cyl(0.04, 1.0, 8), matte('#5a5e66', 0.7), { at: [0, 0.5, 0] }), M(rbox(0.36, 0.42, 0.26, 0.04), paint('#e2b23a'), { at: [0, 1.2, 0] }), M(rbox(0.22, 0.03, 0.02, 0.005), matte('#1c1b20', 0.6), { at: [0, 1.32, 0.135] }));
}
function fieldTex(seed) {
  const r = rng(seed), cols = ['#8a9a4c', '#b8a65a', '#6f8a44', '#a39050', '#7f9450', '#c2b06a'];
  return canvasTex(512, 512, (c, w, h) => {
    let x = 0;
    while (x < w) { const bw = 40 + r() * 90; c.fillStyle = cols[Math.floor(r() * cols.length)]; c.fillRect(x, 0, bw, h); c.strokeStyle = 'rgba(60,50,30,0.18)'; c.lineWidth = 2; for (let y = 0; y < h; y += 7) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + bw, y); c.stroke(); } x += bw; }
  });
}
function church() {
  const g = new THREE.Group(), wall = matte('#e8e0cc', 0.9), roof = matte('#8a4a3a', 0.8);
  g.add(M(rbox(8, 6, 14, 0.05), wall, { at: [0, 3, 0] }), M(new THREE.ConeGeometry(6.2, 4, 4), roof, { at: [0, 8, 0], rot: [0, Math.PI / 4, 0], scale: [1, 1, 1.6] }));
  g.add(M(rbox(3.4, 14, 3.4, 0.05), wall, { at: [0, 7, 8] }), M(new THREE.ConeGeometry(2.6, 6, 8), paint('#3f6a5a', { roughness: 0.5 }), { at: [0, 17, 8] }));
  return g;
}

export function buildTown() {
  const g = new THREE.Group(), timed = [];
  // ---- ground: grass, the street, pavement, fields, the strip ----
  g.add(M(new THREE.PlaneGeometry(1400, 1400), mapped(grassTex(3, '#6f8a4a', [350, 350]), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.02, -200], cast: false }));
  const tar = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#4a4650'; c.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 900; i++) { const v = 60 + r() * 40; c.fillStyle = `rgba(${v},${v - 4},${v + 6},0.3)`; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3); } }, { repeat: [60, 2] });
  g.add(M(new THREE.PlaneGeometry(240, 5.5), mapped(tar, 0.85), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.004, 5.6], cast: false }));
  for (let i = 0; i < 30; i++) g.add(M(new THREE.PlaneGeometry(2, 0.14), matte('#e9e4d8', 0.7), { rot: [-Math.PI / 2, 0, 0], at: [-60 + i * 4, 0.008, 5.6], cast: false }));
  const pave = mapped(concreteTex(6, 1.5), 0.85);
  pave.map.repeat.set(240 / 1.5, 1);
  g.add(M(new THREE.PlaneGeometry(240, 1.9), pave, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.03, 2.0], cast: false }), M(new THREE.BoxGeometry(240, 0.12, 0.14), matte('#9a948e', 0.9), { at: [0, 0.06, 2.95] }));
  const fields = M(new THREE.PlaneGeometry(400, 80), mapped(fieldTex(7), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.006, -52], cast: false });
  fields.material.map.wrapS = fields.material.map.wrapT = THREE.RepeatWrapping;
  fields.material.map.repeat.set(4, 1);
  g.add(fields);
  g.add(tufts([-14, 0.4, 14, 2.0], 1800, 3, (x) => Math.abs(x) > 0.6), pebbles([-12, 2.95, 12, 3.2], 700, 5));

  // ---- the street: two houses with gardens, the dressing ----
  const hA = house({ w: 7, d: 6, h: 5.6, wall: '#d8c8a0', roof: '#8a4a3a', seed: 1, door: '#3f6a66' });
  const hB = house({ w: 7, d: 6, h: 5.6, wall: '#c9c2b0', roof: '#6a5a5a', seed: 2, door: '#8a3a3a' });
  g.add(at(hA, -4.8, 0, -4), at(hB, 4.8, 0, -4));
  g.add(at(house({ w: 6, d: 6, h: 5, wall: '#b8b4a8', roof: '#7a4a3a', seed: 5 }), -13.5, 0, -4.5), at(house({ w: 6, d: 6, h: 5, wall: '#d2c8b4', roof: '#5a5050', seed: 6 }), 13.5, 0, -4.5));
  for (const [x, len] of [[-6.6, 3.6], [-2.2, 1.6], [2.2, 1.6], [6.6, 3.6], [-11.5, 3.6], [11.5, 3.6]]) g.add(at(picket(len), x, 0, 0.9));
  g.add(at(washLine(3), -4.6, 0, -9.5), at(washLine(7), 4.2, 0, -9.8, 0.1));
  g.add(at(letterbox(), -2.6, 0, 1.4), at(letterbox(), 2.7, 0, 1.4), at(bench(), 9.6, 0, 1.8));
  g.add(at(lampPole(4.6, false), -9, 0, 2.6, 0), at(lampPole(4.6, false), 9, 0, 2.6, Math.PI));
  g.add(at(makeCar({ color: '#9fb8b0', roof: '#e9e4d8' }), -11.5, 0, 6.6, 0), at(makeCar({ color: '#d8c86a', roof: '#efe8d6' }), 15, 0, 4.4, Math.PI));
  for (const [x, z, s] of [[-9.5, -1.0, 6], [9.5, -1.2, 7], [-17, -2, 8], [17.5, -1.5, 7]]) g.add(at(tree(s, Math.round(x + z), ['#5d7a44', '#6f8a4a', '#86994f']), x, 0, z));
  for (let k = 0; k < 6; k++) g.add(M(new THREE.SphereGeometry(0.18, 8, 6), paint(['#d9342c', '#f2c33c', '#e98ab0'][k % 3], { roughness: 0.6 }), { at: [-6.4 + (k % 3) * 0.5 + (k >= 3 ? 9.8 : 0), 0.18, 0.3], cast: false }));
  g.add(at(poleLine([-70, 0, -15], [70, 0, -15], 8, 6.5), 0, 0, 0));
  // farms and tree lines across the fields
  for (let i = 0; i < 12; i++) if (Math.abs(-70 + i * 13 + (i % 2) * 4) > 12) g.add(at(tree(8 + (i % 3) * 2, i + 20, ['#4f6e3c', '#5d7a44', '#6f8a4a']), -70 + i * 13 + (i % 2) * 4, 0, -40 - (i % 3) * 3));
  g.add(at(house({ w: 9, d: 7, h: 4.5, wall: '#c9b89a', roof: '#7a4a3a', seed: 9 }), -40, 0, -70, 0.3), at(house({ w: 7, d: 6, h: 4, wall: '#d8cdb5', roof: '#6a5050', seed: 11 }), 45, 0, -66, -0.2));

  // ---- the border ----
  const sand = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#cdbf9f'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,100,70,0.35)'; c.lineWidth = 3; for (let y = 4; y < h; y += 10) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, { repeat: [120, 3] });
  g.add(M(new THREE.PlaneGeometry(1200, 8), mapped(sand, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.01, BZ - 4], cast: false }));
  g.add(M(new THREE.PlaneGeometry(1200, 3), matte('#8a8884', 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.012, BZ + 2.5], cast: false }));
  g.add(at(borderFence(-600, 600), 0, 0, BZ + 4.5), at(borderFence(-600, 600), 0, 0, BZ - 8.5));
  for (let x = -200; x <= 200; x += 24) g.add(at(lampPole(5, false), x, 0, BZ + 5.5, Math.PI / 2));
  const tower = watchtower(9);
  at(tower, 6, 0, BZ - 1, 0);
  g.add(tower, at(watchtower(9), -110, 0, BZ - 1, 0), at(watchtower(9), 120, 0, BZ - 1, 0));
  const sign = M(new THREE.PlaneGeometry(1.8, 1.0), mapped(signTex(['HALT!', 'STAATSGRENZE'], { w: 512, h: 288, bg: '#f1ece0', fg: '#b5241c', border: '#b5241c' }), 0.6), { at: [-3, 1.7, BZ + 8] });
  g.add(sign, M(cyl(0.05, 1.7, 6), matte('#e9e4d8', 0.6), { at: [-3, 0.85, BZ + 7.96] }));
  // the West: green fields, a village with a church
  const west = M(new THREE.PlaneGeometry(1200, 400), mapped(fieldTex(13), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.005, BZ - 220], cast: false });
  west.material.map.wrapS = west.material.map.wrapT = THREE.RepeatWrapping;
  west.material.map.repeat.set(8, 3);
  g.add(west);
  g.add(at(church(), 20, 0, BZ - 140, 0.4));
  for (let i = 0; i < 9; i++) g.add(at(house({ w: 6, d: 6, h: 5, wall: ['#efe6d2', '#e8d8b8', '#d8e0e0'][i % 3], roof: ['#b5463c', '#a8553c', '#8a4a3a'][i % 3], seed: 30 + i }), -20 + (i % 5) * 11, 0, BZ - 125 - Math.floor(i / 5) * 14, (i % 3) * 0.3));
  for (let i = 0; i < 10; i++) g.add(at(tree(9, 50 + i, ['#4f7a3c', '#5d8a44', '#6f9a4a']), -60 + i * 14, 0, BZ - 40 - (i % 2) * 8));

  // ---- the people ----
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const pet = add('pet', PETER, { at: [-5.25, 0, 3.0], yaw: 0.15, face: 'calm' });
  const dor = add('dor', DORIS, { at: [-4.3, 0, 2.85], yaw: -0.15, face: 'worried' });
  const gun = add('gun', GUNTER, { at: [4.15, 0, 3.0], yaw: 0.15, face: 'calm' });
  const ptr = add('ptr', PETRA, { at: [5.1, 0, 2.85], yaw: -0.15, face: 'worried' });
  const fra = add('fra', FRANK, { at: [-0.72, 0, 3.85], yaw: 0.2, face: 'calm' });
  const and = add('and', ANDREAS, { at: [-0.2, 0, 4.3], yaw: 0.05, face: 'happy' });
  const pw = add('pw', PETER_W, { at: [0.3, 0, 4.4], yaw: -0.05, face: 'happy' });
  const andi = add('andi', ANDI, { at: [0.7, 0, 4.05], yaw: -0.25, face: 'happy' });
  pet.at(CUT.s2 - 0.5).lookAt([-4.6, 1.6, 10], { dur: 2.7 }).after(2.7).lookAt([0, 1, 4], { dur: 2 });
  dor.at(CUT.s2).lookAt(pet, { dur: 1.2 });
  pet.at(W.wanted).nod(1);
  gun.at(W.wetzels - 0.2).lookAt([4.6, 1.6, 10], { dur: 1.4 }).face('think');
  ptr.at(W.wetzels + 0.3).lookAt(gun, { dur: 1.4 });
  gun.at(W.leave).point([0, 3, -60], { hand: 'L', hold: 1.2 });
  fra.at(CUT.s2).lookAt(and, { dur: 4 });
  and.at(W.four - 0.4).wave({ hand: 'R', dur: 1.1 });
  pw.at(W.four - 0.2).lookAt([0, 1.4, 12], { dur: 2 }).after(0.2).cheer(0.9);
  andi.at(W.children - 0.1).lookAt(pw, { dur: 2 });
  // border troops: one watches from the tower's foot through binoculars, one walks the patrol road
  const gu1 = add('gu1', GUARD, { at: [9.5, 0, BZ + 1.8], yaw: 0.2, face: 'stern' });
  const gu2 = add('gu2', GUARD, { at: [-14, 0, BZ + 2.4], yaw: Math.PI / 2, face: 'stern' });
  const binoc = G(M(cyl(0.07, 0.22, 12), matte('#2a2a30', 0.5), { at: [-0.07, 0, 0], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.07, 0.22, 12), matte('#2a2a30', 0.5), { at: [0.07, 0, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(binoc);
  gu1.at(-1).hold(binoc, { hand: 'R', grip: { pos: [0.06, 0.04, 0.08] } });
  gu1.at(W.guarded - 1.2).binoculars(3.5);
  gu2.at(W.border - 1.4).walkTo([2, 0, BZ + 2.4], { speed: 1.2 });

  const shots = [
    // ONE flight: the Strelzyks, across to the Wetzels, back to see both houses and the children, then up and away
    // over the fields to the border
    { name: 'town: 1978, two families, four children, a guarded border', from: CUT.s2, to: CUT.s3, in: 'whip', dir: 1, mood: SUN, shadow: 30, hazeD: 0.004,
      T: [CUT.s2, W.strelzyks, W.wetzels + 0.15, W.east, W.children, 8.9, W.guarded + 0.3, W.west, CUT.s3],
      pos: [[-4.75, 1.6, 10.2], [-4.75, 1.65, 9.8], [4.65, 1.7, 9.6], [0.4, 3.6, 15.5], [0.0, 1.5, 10.6], [0, 9, 6], [2.0, 20, -40], [3.0, 7.5, -80], [3.2, 7.2, -82]],
      look: [[-4.75, 1.15, 3.0], [-4.75, 1.15, 3.0], [4.65, 1.15, 3.0], [0, 2.6, 0], [0, 0.85, 4.2], [0, 6, -30], [6, 5, -100], [8, 5, -110], [8, 5, -112]],
      fov: [38, 38, 38, 42, 40, 44, 44, 42, 42], focus: [7.2, 6.8, 6.6, 15.5, 6.5, 30, 60, 30, 31], K: [70, 70, 70, 120, 70, 500, 1200, 600, 600], band: 0.02 },
  ];
  const labels = [
    ['1978', { at: [-4.3, 2.85, 2.9], from: W.y1978, to: W.wetzels - 0.15, size: 0.07 }],
    ['THE STRELZYKS', { at: [-4.75, 2.25, 3.2], from: W.strelzyks, to: W.wetzels - 0.15, size: 0.052 }],
    ['THE WETZELS', { at: [4.65, 2.25, 3.2], from: W.wetzels + 0.05, to: W.east - 0.3, size: 0.052 }],
    ['EAST GERMANY', { at: [0, 4.4, 0.5], from: W.east, to: W.four - 0.1, size: 0.06 }],
    ['4 CHILDREN', { at: [0, 1.75, 4.2], from: W.four, to: 8.75, size: 0.058 }],
    ['GUARDED BORDER', { at: [6, 12.8, BZ - 1], from: W.guarded, to: W.west - 0.3, size: 0.058, icon: 'x', rim: '#ff6b5a' }],
    ['THE WEST', { at: [10, 8.5, BZ - 60], from: W.west - 0.25, to: CUT.s3 - 0.02, size: 0.06 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
