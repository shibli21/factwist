// 019 place: the VALLEY. Vernal in 1916 from the air: a little grid of houses and shops among cottonwoods and green
// irrigated fields, sage flats all round, and one dirt road running south out of town to the dry mesas on the horizon,
// with no railroad anywhere. ONE flight (CUT.s2): over the town, then along the empty road.
// Local space: the town's crossroads at the origin, the road south along +z.
import * as THREE from 'three';
import { paint, matte, mapped, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, forestHill, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke } from '@kit/toy/fx.js';
import { cottonwood, sageBrush, PRESSED, dirtTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 205, 32);

function fieldsTex() {
  const r = rng(11);
  return canvasTex(2048, 2048, (c, w, h) => {
    c.fillStyle = '#a6a07a'; c.fillRect(0, 0, w, h); // sage flats
    for (let i = 0; i < 9000; i++) { c.fillStyle = r() < 0.5 ? `rgba(110,120,80,${0.08 + r() * 0.1})` : `rgba(200,180,140,${0.06 + r() * 0.08})`; c.fillRect(r() * w, r() * h, 3 + r() * 8, 3 + r() * 6); }
    // irrigated fields round the town (the town is the centre of the texture)
    const cols = ['#7f9a4e', '#93a85a', '#6f8a44', '#b8b064', '#a2b062', '#87a052', '#c7b878'];
    for (let i = 0; i < 260; i++) {
      const a = r() * 6.283, d = 60 + r() * 520, x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d * 0.9;
      if (Math.abs(x - w / 2) < 22 && y > h / 2) continue; // keep the road clear
      c.fillStyle = cols[i % cols.length];
      c.fillRect(x, y, 30 + r() * 60, 24 + r() * 50);
      c.strokeStyle = 'rgba(80,90,60,0.35)'; c.lineWidth = 2; c.strokeRect(x, y, 30 + r() * 60, 24 + r() * 50);
    }
  });
}

function house(r, big = false) {
  const g = new THREE.Group();
  const w = big ? 7 + r() * 4 : 4 + r() * 3, d = 5 + r() * 4, h = big ? 5 + r() * 3 : 3 + r() * 1.5;
  const walls = ['#d9cdb0', '#c9b58e', '#e6dcc4', '#b9a27a', '#d6c9a8', '#a8735a'][Math.floor(r() * 6)];
  const roofs = ['#6a4a3c', '#5a4a44', '#7a5a3c', '#4a4448'][Math.floor(r() * 4)];
  g.add(M(rbox(w, h, d, 0.15), paint(walls, { roughness: 0.6, clearcoat: 0.3 }), { at: [0, h / 2, 0] }));
  if (big) g.add(M(rbox(w + 0.3, 0.4, d + 0.3, 0.1), paint('#efe6d2', { roughness: 0.5 }), { at: [0, h, 0] }));
  else {
    const roof = new THREE.CylinderGeometry(0.01, d * 0.62, w + 0.4, 4, 1);
    roof.rotateZ(Math.PI / 2); roof.rotateX(Math.PI / 4);
    g.add(M(roof, paint(roofs, { roughness: 0.5 }), { at: [0, h + d * 0.22, 0], scale: [1, 0.55, 1] }));
  }
  return g;
}

export function buildValley() {
  const g = new THREE.Group(), timed = [];
  const ground = M(new THREE.PlaneGeometry(900, 900), mapped(fieldsTex(), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false });
  g.add(ground);
  // streets: Main Street along x, a cross street, and the road south to the horizon
  const road = (len, wid, x, z, ry) => g.add(M(new THREE.PlaneGeometry(len, wid), mapped(dirtTex(7, [len / 30, 1], '#b8a07c', true), 0.95), { rot: [-Math.PI / 2, 0, ry], at: [x, 0.03, z], cast: false }));
  road(260, 12, 0, 0, 0); road(180, 9, 0, -30, Math.PI / 2); road(460, 8, 0, 260, Math.PI / 2);
  // the town: shops along Main Street, houses on the side streets
  const r = rng(5);
  for (const s of [-1, 1]) for (let i = -6; i <= 6; i++) {
    if (Math.abs(i) < 1) continue;
    const b = house(r, Math.abs(i) < 4);
    at(b, i * 10 + (r() - 0.5) * 2, 0, s * (12 + r() * 2), s > 0 ? Math.PI : 0);
    g.add(b);
  }
  for (let k = 0; k < 46; k++) {
    const x = (r() - 0.5) * 220, z = -20 - r() * 70 * (r() < 0.6 ? 1 : -1.2);
    if (Math.abs(z) < 22 || (Math.abs(x) < 10 && z > 0)) continue;
    const b = house(r);
    at(b, x, 0, z, Math.floor(r() * 4) * Math.PI / 2);
    g.add(b);
  }
  // the bank on its corner: red brick, two storeys, its cream cornice
  const bank = G(M(rbox(7, 8, 12, 0.1), paint(PRESSED, { roughness: 0.35 }), { at: [0, 4, 0] }), M(rbox(7.4, 0.5, 12.4, 0.1), paint('#efe6d2', { roughness: 0.5 }), { at: [0, 7.6, 0] }));
  at(bank, 6, 0, -12);
  g.add(bank);
  // a church with a steeple
  const church = G(M(rbox(8, 6, 14, 0.1), paint('#e9e2cf', { roughness: 0.5 }), { at: [0, 3, 0] }), M(rbox(3, 14, 3, 0.1), paint('#e9e2cf', { roughness: 0.5 }), { at: [0, 7, 6] }), M(new THREE.ConeGeometry(2.2, 6, 4), paint('#5a4a44'), { at: [0, 17, 6], rot: [0, Math.PI / 4, 0] }));
  at(church, -34, 0, -44, 0.1);
  g.add(church);
  // cottonwoods along the streets and the ditches
  for (let k = 0; k < 90; k++) {
    const a = r() * 6.283, d = 18 + r() * 120, x = Math.cos(a) * d * 1.3, z = Math.sin(a) * d - 20;
    if (Math.abs(x) < 9 && z > 0) continue;
    if (Math.abs(z) < 8) continue;
    g.add(at(cottonwood(9 + r() * 6, k + 1), x, 0, z));
  }
  g.add(sageBrush([-300, 30, 300, 420], 2200, 9, (x, z) => (Math.abs(x) < 7 ? false : 0), 3.2));
  // chimney smoke from a few houses
  const smokes = [[-24, 6, -36], [14, 6, -52], [-60, 6, -28]].map((p, i) => smoke({ at: p, rate: 4, life: 5, rise: 1.4, drift: [0.8, 0.3], size: [0.8, 4], color: ['#e2dce0', '#c9c3cc'], opacity: 0.3, seed: i + 3 }));
  smokes.forEach((s) => g.add(s.g));
  timed.push((t) => smokes.forEach((s) => s.update(t)));
  // the dry mesas on the southern horizon and the Uintas behind the town
  const mesaM = new THREE.MeshStandardMaterial({ color: '#b48a6a', roughness: 1, flatShading: true });
  for (let i = 0; i < 9; i++) g.add(M(new THREE.CylinderGeometry(30 + i * 3, 46 + i * 4, 18 + (i % 3) * 7, 7), mesaM, { at: [-240 + i * 60, 6, 430 + (i % 2) * 40], rot: [0, i, 0], cast: false }));
  const sand = new THREE.MeshStandardMaterial({ color: '#b39a74', roughness: 1, flatShading: true });
  for (let i = 0; i < 7; i++) g.add(M(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), sand, { at: [-300 + i * 100, -2, 330 + (i % 2) * 30], scale: [70, 16 + (i % 3) * 6, 40], cast: false }));
  const rk = new THREE.MeshStandardMaterial({ color: '#8f8aa0', roughness: 1, flatShading: true }), snow = new THREE.MeshStandardMaterial({ color: '#eef0f6', roughness: 0.8, flatShading: true });
  [[-200, 80, 90], [-80, 100, 100], [40, 90, 90], [170, 110, 110]].forEach(([x, h, rr], i) => {
    g.add(M(new THREE.ConeGeometry(rr, h, 7), rk, { at: [x, h / 2 - 6, -330], rot: [0, i, 0], cast: false }));
    g.add(M(new THREE.ConeGeometry(rr * 0.3, h * 0.3, 7), snow, { at: [x, h * 0.85 - 6, -330], rot: [0, i, 0], cast: false }));
  });

  const shots = [
    // ONE flight: down over the roofs of Vernal, then tilting up along the road south, empty to the horizon
    { name: 'valley: Vernal, Utah, 1916, far from any railroad', from: CUT.s2, to: CUT.s3, in: 'cut', mood: SUN, shadow: 160,
      T: [CUT.s2, W.vernal, W.far, CUT.s3],
      pos: [[-6, 66, -125], [-5, 56, -92], [-3, 44, -58], [-2, 38, -36]],
      look: [[0, 0, 120], [0, 0, 150], [0, 2, 190], [0, 4, 220]],
      fov: [38, 37, 36, 35], focus: [250, 220, 235, 260], K: 25, pace: 'push', band: 0.02, hazeD: 0.0016 },
  ];
  const labels = [
    ['1916', { at: [-4, 26, -10], from: W.y1916, to: W.vernal - 0.05, size: 0.07, rim: '#f6c35a' }],
    ['VERNAL, UTAH', { at: [-14, 26, -10], from: W.vernal, to: W.far - 0.2, size: 0.06 }],
    ['NO RAILROAD', { at: [0, 2.5, 4], from: W.railroad - 0.05, to: CUT.s3 - 0.05, icon: 'x', rim: '#ff6b5a', size: 0.085 }],
  ];
  return {
    g, shots, labels,
    update(t) { for (const f of timed) f(t); },
  };
}
