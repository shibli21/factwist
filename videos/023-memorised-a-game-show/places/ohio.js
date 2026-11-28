// 023 place: a snowy street in OHIO in winter. One flight (CUT.s4):
//   the ice-cream truck sits under snow at the kerb with a CLOSED FOR WINTER sign; Larson comes down his drive in a cap
//   and scarf, pats the truck, looks up at the snow, and shrugs: out of work.
// Local space: ground y = 0; the road runs along x at z = 0.6 to 7; houses behind it at z < -2; the camera side is +z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, glass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, scatter, rng, lampPole, poleLine } from '@kit/toy/parts.js';
import { dir, sunAt } from '@kit/toy/env.js';
import { smoke, puffs, snowfall } from '@kit/toy/fx.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeStickman, makeCast } from '@kit/actor';
import { makeTruck } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const WINTER = {
  sunDir: dir(-35, 30), sun: '#fff0e0', sunI: 1.9,
  top: '#8c97b6', hor: '#d6d9e6', gnd: '#6a6e80', glow: 0.8, disc: 4, envI: 1.15,
  haze: '#c4c8d8', hazeD: 0.014, charTint: '#f6f6ff', charShadow: [0.66, 0.68, 0.82],
  bloom: 0.55, exposure: 0.98, sat: 1.08,
};
const LARSON = { costume: { kind: 'plain', color: '#a3322e', button: '#f4efe2' }, hair: 'side', hairColor: '#4a3020', hat: 'cap', hatOpt: { color: '#2f5d8a', band: '#f4efe2' }, scarf: '#2f8ac0' };
const TRUCK = [0.4, 0, 2.3];
const snowMat = new THREE.MeshPhysicalMaterial({ color: '#f2f4fa', roughness: 0.6, sheen: 0.6, sheenColor: '#dfe8ff', clearcoat: 0.15 });

function snowTex() {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#e9ecf4'; c.fillRect(0, 0, w, h);
    const r = rng(12);
    for (let i = 0; i < 2600; i++) { const v = 215 + r() * 40; c.fillStyle = `rgba(${v - 8},${v - 4},${v + 6},0.35)`; c.beginPath(); c.arc(r() * w, r() * h, 1 + r() * 4, 0, 6.283); c.fill(); }
  }, { repeat: [16, 16] });
}
function roadTex() {
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#7c7f8c'; c.fillRect(0, 0, w, h);
    const r = rng(14);
    for (let i = 0; i < 1500; i++) { const v = 100 + r() * 60; c.fillStyle = `rgba(${v},${v},${v + 10},0.3)`; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2); }
    // two snowy wheel ruts are dark, the rest has a skin of snow
    c.fillStyle = 'rgba(236,240,248,0.75)'; c.fillRect(0, 0, w, h * 0.18); c.fillRect(0, h * 0.42, w, h * 0.16); c.fillRect(0, h * 0.82, w, h * 0.18);
    c.fillStyle = 'rgba(236,240,248,0.35)'; for (let i = 0; i < 300; i++) c.fillRect(r() * w, r() * h, 6 + r() * 20, 2);
  }, { repeat: [12, 1] });
}
function house({ w = 7, d = 6, h = 3.2, wall = '#c9b48e', roof = '#5a4a5a', door = '#a3322e', seed = 1 } = {}) {
  const g = new THREE.Group(), wm = paint(wall, { roughness: 0.5, clearcoat: 0.3 });
  g.add(M(rbox(w, h, d, 0.05), wm, { at: [0, h / 2, 0] }));
  // siding lines
  const side = canvasTex(64, 64, (c, W2, H2) => { c.fillStyle = wall; c.fillRect(0, 0, W2, H2); c.fillStyle = 'rgba(0,0,0,0.08)'; for (let y = 0; y < H2; y += 8) c.fillRect(0, y, W2, 2); }, { repeat: [w, h * 2] });
  g.add(M(new THREE.PlaneGeometry(w - 0.1, h - 0.1), mapped(side, 0.6), { at: [0, h / 2, d / 2 + 0.006], cast: false }));
  // gable roof with snow
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2 - 0.35, 0); shape.lineTo(0, 2.1); shape.lineTo(w / 2 + 0.35, 0); shape.lineTo(-w / 2 - 0.35, 0);
  const roofG = new THREE.ExtrudeGeometry(shape, { depth: d + 0.6, bevelEnabled: false });
  g.add(M(roofG, paint(roof, { roughness: 0.5 }), { at: [0, h, -d / 2 - 0.3] }));
  const sn = new THREE.Shape();
  sn.moveTo(-w / 2 - 0.3, 0.05); sn.lineTo(0, 2.2); sn.lineTo(w / 2 + 0.3, 0.05); sn.lineTo(w / 2 + 0.1, 0.2); sn.lineTo(0, 2.0); sn.lineTo(-w / 2 - 0.1, 0.2);
  g.add(M(new THREE.ExtrudeGeometry(sn, { depth: d + 0.7, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }), snowMat, { at: [0, h + 0.02, -d / 2 - 0.35] }));
  // windows that glow warm, a door, a chimney
  const winM = glow('#ffd590', 1.5);
  for (const x of [-w / 2 + 1.2, w / 2 - 1.2]) {
    g.add(M(new THREE.PlaneGeometry(1.0, 0.9), winM, { at: [x, 1.6, d / 2 + 0.02], cast: false }));
    g.add(M(rbox(1.12, 0.06, 0.08, 0.02), matte('#f4efe2'), { at: [x, 1.6, d / 2 + 0.04] }), M(rbox(0.06, 0.95, 0.08, 0.02), matte('#f4efe2'), { at: [x, 1.6, d / 2 + 0.04] }));
    for (const s of [-1, 1]) g.add(M(rbox(0.32, 1.0, 0.04, 0.01), paint('#2f5d50'), { at: [x + s * 0.68, 1.6, d / 2 + 0.03] }));
    g.add(M(rbox(1.2, 0.12, 0.3, 0.04), snowMat, { at: [x, 1.1, d / 2 + 0.12] }));
  }
  g.add(M(rbox(0.95, 2.05, 0.08, 0.02), paint(door), { at: [0, 1.03, d / 2 + 0.03] }), M(new THREE.SphereGeometry(0.04, 10, 8), brass(0.15), { at: [0.3, 1.0, d / 2 + 0.09] }));
  g.add(M(rbox(1.6, 0.18, 1.0, 0.04), matte('#9a9aa2', 0.8), { at: [0, 0.09, d / 2 + 0.5] }));
  g.add(M(rbox(0.6, 1.6, 0.6, 0.03), paint('#8a4a3a', { roughness: 0.6 }), { at: [w / 4, h + 1.6, -0.6] }), M(rbox(0.7, 0.1, 0.7, 0.03), snowMat, { at: [w / 4, h + 2.42, -0.6] }));
  return g;
}
function bareTree(hgt = 6, seed = 1) {
  const r = rng(seed), g = new THREE.Group(), bark = matte('#4a3a34', 0.95);
  g.add(M(cyl(0.12, hgt * 0.55, 8, 0.2), bark, { at: [0, hgt * 0.275, 0] }));
  const branch = (from, len, yaw, pitch, rad, depth) => {
    const to = [from[0] + Math.sin(yaw) * Math.cos(pitch) * len, from[1] + Math.sin(pitch) * len, from[2] + Math.cos(yaw) * Math.cos(pitch) * len];
    g.add(M(pipe([from, to], rad, 6, 2), bark));
    if (depth > 0) for (let i = 0; i < 2; i++) branch(to, len * 0.68, yaw + (r() - 0.5) * 1.6, pitch + (r() - 0.3) * 0.5, rad * 0.62, depth - 1);
    else g.add(M(new THREE.SphereGeometry(rad * 3, 6, 4), snowMat, { at: to, scale: [1.6, 0.6, 1.6] }));
  };
  for (let i = 0; i < 4; i++) branch([0, hgt * 0.5, 0], hgt * 0.28, i * 1.6 + r(), 0.7 + r() * 0.4, 0.07, 3);
  return g;
}
function snowman() {
  const g = new THREE.Group(), sn = paint('#f4f6fb', { roughness: 0.45 });
  g.add(M(new THREE.SphereGeometry(0.42, 24, 16), sn, { at: [0, 0.38, 0] }), M(new THREE.SphereGeometry(0.3, 24, 16), sn, { at: [0, 0.98, 0] }), M(new THREE.SphereGeometry(0.21, 24, 16), sn, { at: [0, 1.42, 0] }));
  g.add(M(new THREE.ConeGeometry(0.04, 0.22, 10), paint('#f07a2a'), { at: [0, 1.42, 0.28], rot: [Math.PI / 2, 0, 0] }));
  for (const x of [-0.07, 0.07]) g.add(M(new THREE.SphereGeometry(0.025, 8, 6), matte('#1c1b22'), { at: [x, 1.5, 0.19] }));
  for (const y of [0.9, 1.05]) g.add(M(new THREE.SphereGeometry(0.03, 8, 6), matte('#1c1b22'), { at: [0, y, 0.29] }));
  g.add(M(new THREE.TorusGeometry(0.2, 0.05, 8, 20), paint('#c8262c'), { at: [0, 1.24, 0], rot: [Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) g.add(M(pipe([[s * 0.25, 1.0, 0], [s * 0.55, 1.2, 0.05], [s * 0.7, 1.35, 0]], 0.018, 5, 6), matte('#4a3a34')));
  g.add(M(cyl(0.14, 0.24, 18), matte('#1c1b22', 0.5), { at: [0, 1.68, 0] }), M(cyl(0.22, 0.03, 18), matte('#1c1b22', 0.5), { at: [0, 1.57, 0] }));
  return g;
}
function mailbox() {
  return G(M(cyl(0.05, 1.05, 8), matte('#4a3a34'), { at: [0, 0.52, 0] }), M(rbox(0.26, 0.24, 0.5, 0.1), paint('#2f5d8a'), { at: [0, 1.15, 0] }), M(rbox(0.03, 0.18, 0.06, 0.01), paint('#c8262c'), { at: [0.15, 1.22, -0.1] }), M(rbox(0.3, 0.07, 0.52, 0.03), snowMat, { at: [0, 1.3, 0] }));
}
function hydrant() {
  return G(M(lathe([[0.14, 0], [0.12, 0.08], [0.1, 0.1], [0.1, 0.5], [0.13, 0.55], [0.08, 0.68], [0, 0.72]], 18), paint('#e8b02a')), M(cyl(0.05, 0.3, 10), paint('#e8b02a'), { at: [0, 0.38, 0], rot: [0, 0, Math.PI / 2] }), M(new THREE.SphereGeometry(0.1, 12, 8), snowMat, { at: [0, 0.72, 0], scale: [1, 0.5, 1] }));
}
function fence(n = 10) {
  const g = new THREE.Group(), wd = paint('#f4efe2', { roughness: 0.45 });
  for (let i = 0; i < n; i++) g.add(M(rbox(0.09, 0.9, 0.04, 0.015), wd, { at: [i * 0.2, 0.45, 0] }), M(new THREE.ConeGeometry(0.065, 0.1, 4), wd, { at: [i * 0.2, 0.95, 0], rot: [0, Math.PI / 4, 0] }));
  for (const y of [0.3, 0.7]) g.add(M(rbox(n * 0.2, 0.06, 0.03, 0.01), wd, { at: [(n - 1) * 0.1, y, -0.03] }));
  g.add(M(rbox(n * 0.2, 0.05, 0.12, 0.02), snowMat, { at: [(n - 1) * 0.1, 0.73, -0.02] }));
  return g;
}

export function buildOhio() {
  const g = new THREE.Group();
  // ground: snow with the road through it, kerb banks of piled snow
  g.add(M(new THREE.PlaneGeometry(220, 160), mapped(snowTex(), 0.6), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.01, -20], cast: false }));
  g.add(M(new THREE.PlaneGeometry(120, 6.4), mapped(roadTex(), 0.55), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.005, 3.8], cast: false }));
  const r = rng(21);
  g.add(scatter(new THREE.SphereGeometry(1, 10, 8), snowMat, 160, (i, d) => { const s = i % 2; d.position.set(-40 + (i >> 1) * 1.0 + r() * 0.5, 0.02, s ? 0.45 : 7.15); d.scale.set(0.6 + r() * 0.4, 0.2 + r() * 0.16, 0.45 + r() * 0.2); }, { cast: true }));
  // the sidewalk (shovelled) and the drive
  g.add(M(new THREE.PlaneGeometry(120, 1.5), matte('#a9acb8', 0.8), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.006, -0.6], cast: false }));
  g.add(M(new THREE.PlaneGeometry(2.6, 5), matte('#9a9daa', 0.8), { rot: [-Math.PI / 2, 0, 0], at: [-3.4, 0.007, -3.2], cast: false }));

  // the truck: the hero prop
  const truck = makeTruck({ snow: true });
  at(truck, ...TRUCK, 0);
  g.add(truck);
  // houses behind, his in the middle
  const H1 = house({ wall: '#c9b48e', roof: '#5a4a5a', seed: 1 }), H2 = house({ w: 6.4, wall: '#8fb0c8', roof: '#4a3a3a', door: '#2f5d50', seed: 2 }), H3 = house({ w: 7.4, wall: '#d9c0c8', roof: '#3a4a5a', door: '#2f5d8a', seed: 3 });
  at(H1, -3.4, 0, -8.6, 0); at(H2, 6.6, 0, -9.4, 0); at(H3, -13.4, 0, -9.0, 0);
  g.add(H1, H2, H3);
  const chim = smoke({ at: [-3.4 + 7 / 4, 6.9, -9.2], rate: 4, life: 5, rise: 1.0, drift: [0.5, 0.15], size: [0.5, 2.6], color: ['#e8eaf2', '#c8ccd8'], opacity: 0.4, seed: 6 });
  g.add(chim.g);
  // trees, fences, mailbox, hydrant, snowman, a lamp, poles, a parked car
  for (const [x, z, h, s] of [[-7.6, -4.2, 6.5, 2], [3.2, -4.8, 7, 5], [11, -5.2, 6, 8], [-18, -5, 7.5, 11], [16, -12, 8, 13], [-10, -14, 8, 17]]) g.add(at(bareTree(h, s), x, 0, z, s));
  g.add(at(fence(14), -9.8, 0, -1.8, 0), at(fence(16), 1.6, 0, -1.8, 0));
  g.add(at(mailbox(), -2.0, 0, -0.2, 0.2), at(hydrant(), 4.6, 0, -0.1, 0), at(snowman(), -6.2, 0, -3.4, 0.5));
  g.add(at(lampPole(4.4, true), 7.8, 0, 0.1, Math.PI / 2));
  g.add(poleLine([-40, 0, -1.4], [40, 0, -1.4], 6, 7));
  const car = makeCar({ color: '#5a7a9a' });
  at(car, -9.4, 0, 4.4, 0);
  car.add(M(rbox(1.4, 0.14, 1.5, 0.06), snowMat, { at: [-0.26, 1.58, 0] }));
  g.add(car);
  g.add(scatter(new THREE.SphereGeometry(1, 8, 6), snowMat, 40, (i, d) => { d.position.set(-14 + r() * 28, 0, -1.2 - r() * 6); d.scale.set(0.3 + r() * 0.5, 0.12 + r() * 0.12, 0.3 + r() * 0.5); }, { cast: true }));
  for (const [x, z] of [[7.8 + 0.55, 0.1], [-3.4, -5.4]]) { const pl = new THREE.PointLight('#ffd8a0', 0.8, 5, 2); pl.position.set(x, x > 0 ? 4.2 : 1.6, z); g.add(pl); } // lamp and porch (every place has two point lights)
  const snow = snowfall({ box: [-10, 10, 0, 9, -6, 12], count: 1400, size: 0.06, speed: 0.8, drift: [0.35, 0.1], seed: 5 });
  g.add(snow.g);

  // ---- Larson ----
  const cast = makeCast(g);
  const larson = cast.add('larson', makeStickman(LARSON), { at: [-2.9, 0, 1.0], yaw: 0.6, face: 'calm' });
  const STOP = [-1.25, 0, 3.72]; // (close enough to the truck that his hand gets to it)
  // down the drive, round the back of the truck, along its side to the rear wheel (a straight line went through the truck)
  larson.at(CUT.s4 - 0.6).walkTo([-2.75, 0, 3.85], { speed: 1.9 }).then.walkTo(STOP, { speed: 1.6, yaw: 0.3 });
  larson.at(CUT.s4).lookAt([0.5, 1.6, 10], { dur: 1.6 });
  larson.at(W.truck - 0.4).tap([-1.35, 1.2, 3.41], [W.truck + 0.05, W.truck + 0.3], { hand: 'L', after: 0.3 }).lookAt([-0.6, 1.9, 3.3], { dur: 1.0 });
  larson.at(W.winter - 0.1).lookAt([1.2, 6, 8], { dur: 0.8 }).face('sad');
  larson.at(W.outOfWork - 0.2).lookAt([0.8, 1.7, 10], { dur: 1.5 }).shrug(1.1, { face: 'sad' });
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.2, color: '#ffffff', life: 0.6, spread: 0.2, opacity: 0.5, seed: Math.round(e.t * 100) });

  const SUN = sunAt(WINTER, -35, 30);
  const shots = [{
    name: 'Ohio: the truck under snow; out of work', from: CUT.s4, to: CUT.s5, in: 'whip', dir: 1, mood: SUN, shadow: 18,
    T: [CUT.s4, W.drove, W.truck, W.outOfWork, CUT.s5],
    pos: [[3.6, 5.4, 15.5], [2.6, 3.6, 12.2], [0.9, 2.4, 9.6], [-0.3, 2.0, 8.8], [-0.5, 1.95, 8.5]],
    look: [[-0.4, 2.2, 1.0], [-0.6, 1.9, 2.4], [-0.9, 1.45, 3.4], [-1.1, 1.3, 3.8], [-1.15, 1.3, 3.9]],
    fov: [36, 34, 32, 30, 30], focus: [15, 10.5, 6.6, 5.0, 4.6], K: 60, band: 0.05,
  }];
  const labels = [
    ['OHIO', { at: [-3.4, 7.4, -8.6], from: W.ohio - 0.05, to: W.truck, size: 0.065 }],
    ['OUT OF WORK', { at: [-1.25, 2.3, 3.72], from: W.outOfWork - 0.05, to: CUT.s5 - 0.05, icon: 'x', rim: '#ff6b5a', size: 0.058 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      snow.update(t); chim.update(t); dust.update(t);
      cast.update(t);
    },
    events: () => cast.events(),
  };
}
