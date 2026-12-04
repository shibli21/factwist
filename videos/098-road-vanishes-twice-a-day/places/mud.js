// 098 place: THE MUD. A dry stretch of causeway after the tide has gone. Two flights (timing.json CUT):
//   mud       28.43  "even when the road is dry, the retreating tide leaves a layer of mud and sediment, and the surface turns slippery":
//                    a glossy brown film spreads over the asphalt, weed is left behind, puddles shine
//   peloton   34.21  "In 1999, twenty-five riders crashed here in the Tour de France": a peloton of 25 toy bicycles (no riders)
//                    rolls onto the mud and skids and tumbles (baked with Rapier: bakePhysics, prepare: initPhysics in video.js)
import * as THREE from 'three';
import { paint, matte, steel, iron, mapped, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lampPole, forestHill, signTex, pebbles, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { bakePhysics } from '@kit/physics';
import { sm, ROAD_Y, RW, makeSandSheet, makeRoadChunk, makePost, makeBike, makeGull, makeLighthouse, makeHouse, makeFishingBoat, seaweed } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const day = (az, el, hazeD = 0.0012) => ({ ...sunAt(MOOD.DAY, az, el), sunI: 2.7, haze: '#cfe0ec', gnd: '#bcd3e2', hazeD });
const T0 = CUT.peloton; // the bikes exist from the start of their flight
const T_MUD = W.mud - 0.4, T_MUD_FULL = W.slippery + 0.2;

let _film;
const filmTex = () => _film || (_film = canvasTex(1024, 128, (c, w, h) => {
  c.clearRect(0, 0, w, h);
  const r = rng(12);
  for (let i = 0; i < 90; i++) { // overlapping brown smears, long along the road
    const x = r() * w, y = r() * h, rx = 40 + r() * 140, ry = 10 + r() * 36;
    c.fillStyle = `rgba(${86 + r() * 30 | 0},${62 + r() * 24 | 0},${38 + r() * 18 | 0},${0.35 + r() * 0.4})`;
    for (const ox of [-w, 0, w]) { c.beginPath(); c.ellipse(x + ox, y, rx, ry, 0, 0, 6.283); c.fill(); }
  }
}, { repeat: [3.5, 1] }));

export function buildMud() {
  const g = new THREE.Group(), timed = [];
  g.add(makeSandSheet(900, 900, 0, 9));
  const road = makeRoadChunk(700);
  road.position.set(0, ROAD_Y, 0);
  g.add(road);
  for (let x = -330; x <= 330; x += 15) for (const s of [-1, 1]) { const p = makePost(3.6); at(p, x, ROAD_Y + 0.2, s * (RW / 2 + 0.9)); g.add(p); }
  for (const x of [-30, 90, 160]) { const lp = lampPole(5, true); at(lp, x, ROAD_Y, RW / 2 + 1.5, Math.PI); g.add(lp); }
  const sign = G(M(cyl(0.07, 2.8, 8), iron(0.4), { at: [0, 1.4, 0] }), M(rbox(2.4, 1.2, 0.1, 0.04), mapped(signTex(['SLIPPERY', 'ROAD'], { w: 512, h: 256, bg: '#f2c12e', fg: '#1b1b24', border: '#1b1b24' }), 0.5), { at: [0, 3.0, 0] }));
  g.add(at(sign, 52, ROAD_Y, -(RW / 2 + 1.4), 0));
  const sign2 = G(M(cyl(0.07, 2.8, 8), iron(0.4), { at: [0, 1.4, 0] }), M(rbox(2.4, 1.2, 0.1, 0.04), mapped(signTex(['TOUR', 'DE FRANCE'], { w: 512, h: 256, bg: '#f6e04a', fg: '#27406b', border: '#27406b' }), 0.5), { at: [0, 3.0, 0] }));
  g.add(at(sign2, 136, ROAD_Y, -(RW / 2 + 1.4), 0));

  // ---- the mud: a glossy film on the asphalt, heaps of sediment along the kerbs, weed, puddles ----
  const filmMat = new THREE.MeshPhysicalMaterial({ map: filmTex(), transparent: true, opacity: 0, roughness: 0.6, metalness: 0, clearcoat: 0, envMapIntensity: 0.25, depthWrite: false });
  const film = M(new THREE.PlaneGeometry(700, RW - 0.5), filmMat, { rot: [-Math.PI / 2, 0, 0], at: [0, ROAD_Y + 0.018, 0], cast: false });
  film.material.map.repeat.set(700 / 90, 1);
  g.add(film);
  const heapMat = new THREE.MeshPhysicalMaterial({ color: '#6a5238', roughness: 0.18, clearcoat: 0.8, clearcoatRoughness: 0.1 });
  const heaps = new THREE.Group();
  const R = rng(3);
  for (let i = 0; i < 260; i++) {
    const x = -300 + R() * 600, s = R() < 0.5 ? -1 : 1, z = s * (RW / 2 - 0.5 + R() * 0.55), sc = 0.22 + R() * 0.4;
    heaps.add(M(new THREE.SphereGeometry(1, 10, 8), heapMat, { at: [x, 0.02, z], scale: [sc * (1.5 + R()), sc * 0.3, sc], cast: false }));
  }
  heaps.position.y = ROAD_Y;
  g.add(heaps);
  const weed = seaweed([-300, -RW / 2 + 0.6, 300, RW / 2 - 0.6], 150, 21, 0.03);
  weed.position.y = ROAD_Y;
  g.add(weed);
  const puddles = new THREE.Group();
  const pm = new THREE.MeshPhysicalMaterial({ color: '#7fb7c8', roughness: 0.02, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.55, envMapIntensity: 2.2, depthWrite: false });
  for (let i = 0; i < 40; i++) puddles.add(M(new THREE.CircleGeometry(0.5, 18), pm, { rot: [-Math.PI / 2, 0, 0], at: [-60 + R() * 220, ROAD_Y + 0.024, (R() - 0.5) * (RW - 1.4)], scale: [1.6 + R() * 3, 0.5 + R() * 1.0, 1], cast: false }));
  g.add(puddles);
  timed.push((t) => {
    const k = sm((t - T_MUD) / (T_MUD_FULL - T_MUD));
    filmMat.opacity = 0.92 * k;
    heaps.visible = k > 0.02; heaps.scale.set(1, Math.max(0.01, k), 1); 
    weed.visible = k > 0.1; weed.scale.set(1, 0.3 + 0.7 * k, 1);
    puddles.visible = k > 0.5; pm.opacity = 0.55 * sm((k - 0.5) * 2);
  });

  // ---- the peloton: 25 toy bicycles, no riders, rolling in at 11 m/s and skidding on the mud ----
  const bikes = [], bodies = [], impulses = [];
  const palette = ['#d4503f', '#2f6fa8', '#f0b83a', '#4aa86a', '#e8742a', '#7a4fb0', '#1f9aa8', '#d9548a'];
  const rr = rng(9);
  let n = 0;
  for (let row = 0; row < 5; row++) for (let col = 0; col < 5; col++) {
    const x = 108 + row * 3.0 + (col % 2) * 0.8, z = (col - 2) * 1.1 + (rr() - 0.5) * 0.25;
    const b = makeBike(palette[(row * 5 + col) % palette.length]);
    b.userData.floats = true; // baked bodies: in the air while they tumble
    b.position.set(x, ROAD_Y + 0.58, z);
    b.scale.setScalar(1.25);
    b.visible = false;
    g.add(b);
    bikes.push({ b, x0: x });
    const id = 'b' + n++;
    bodies.push({ id, mesh: b, shape: 'box', size: [2.1, 1.12, 0.5], at: [x, ROAD_Y + 0.58, z], mass: 12, friction: 0.04, restitution: 0.15, vel: [-11, 0, 0], linearDamping: 0.02, angularDamping: 0.25 });
    const tc = 1.25 + row * 0.14 + rr() * 0.2; // the front rows slip first, the rest pile in behind
    const roll = (rr() < 0.5 ? -1 : 1) * (5.5 + rr() * 3);
    impulses.push({ t: tc, body: id, impulse: [16 + rr() * 22, 0, (rr() - 0.5) * 14], torque: [roll, (rr() - 0.5) * 5, (rr() - 0.4) * 9] });
  }
  const colliders = [
    { shape: 'box', size: [900, 0.4, RW + 6], at: [0, ROAD_Y - 0.2, 0], friction: 0.03 }, // the road, slick with mud
    { shape: 'box', size: [900, 0.4, 900], at: [0, -0.2, 0], friction: 0.6 },
    ...[-1, 1].map((s) => ({ shape: 'box', size: [900, 0.3, 0.5], at: [0, ROAD_Y + 0.06, s * (RW / 2 + 0.05)], friction: 0.3 })),
  ];
  const sim = bakePhysics({ duration: CUT.hero - T0 + 0.3, fps: 60, colliders, bodies, impulses });
  timed.push((t) => {
    const on = t >= T0 - 0.01;
    bikes.forEach(({ b }) => { b.visible = on; });
    if (!on) return;
    sim.apply(Math.max(0, t - T0));
    for (const { b, x0 } of bikes) for (const w of b.userData.wheels) w.rotation.z = -(b.position.x - x0) / 0.36;
  });

  // ---- dressing: gulls, boats on the flats, a lighthouse, houses and hills in the distance ----
  const gulls = [];
  for (let i = 0; i < 5; i++) { const gl = makeGull(); gl.scale.setScalar(1.5); g.add(gl); gulls.push(gl); }
  timed.push((t) => gulls.forEach((gl, i) => {
    const a = t * (0.25 + 0.04 * i) + i * 2.3, Rr = 26 + i * 12;
    gl.position.set(30 + i * 24 + Math.cos(a) * Rr, 12 + 3 * Math.sin(i + t * 0.4), Math.sin(a) * Rr * 0.6 - 30);
    gl.rotation.y = -a - Math.PI / 2; gl.rotation.z = 0.2; gl.userData.flap(t, i);
  }));
  [[20, 42, 0.5, '#2f6fa8'], [95, -50, 2.4, '#e8742a'], [-50, -40, 1.0, '#2f7d5b']].forEach(([x, z, ry, col]) => {
    const b = makeFishingBoat({ hull: col });
    b.position.set(x, 0.1, z); b.rotation.set(0.05, ry, 0.12, 'YXZ');
    g.add(b);
  });
  g.add(seaweed([-250, -120, 250, 120], 1400, 4), pebbles([-250, -120, 250, 120], 2600, 5, ['#8a8078', '#a59a8e', '#6f665c', '#c8bda6']));
  const lh = makeLighthouse(34);
  at(lh, 260, 0.1, -160, 0);
  g.add(lh);
  for (let i = 0; i < 7; i++) { const h = makeHouse({ wall: ['#f1e8d2', '#f6dcc0', '#e4ecf2'][i % 3], roof: ['#c2553d', '#27406b', '#a0452f'][i % 3] }); at(h, -180 + i * 70, 0.1, -240 - (i % 2) * 20, 0.2 * i); g.add(h); }
  g.add(at(forestHill({ w: 800, h: 44, d: 120, trees: 16000, seed: 4, size: 2.4, base: '#4a6a44' }), 0, -6, -420, 0));
  g.add(at(forestHill({ w: 500, h: 30, d: 100, trees: 10000, seed: 7, size: 2.2, base: '#587448' }), 380, -6, 120, -Math.PI / 2));

  const shots = [
    { name: 'mud: the tide leaves a glossy film of mud, weed and puddles; the road turns slippery', from: CUT.mud, to: CUT.peloton, in: 'cut', mood: day(-75, 34), shadow: 40, hazeD: 0.0011,
      T: [CUT.mud, 30.5, 32.3, CUT.peloton],
      pos: [[-60, 9, 5], [-32, 5.2, 2.5], [-10, 3.2, 1.2], [6, 2.4, 0.8]],
      look: [[40, 0.4, -0.5], [40, 0.4, 0], [50, 0.4, 0], [60, 0.4, 0]],
      fov: [38, 38, 36, 36], focus: [70, 45, 45, 50], K: 30, band: 0.008, pace: 'push', drift: 0.2 },
    { name: 'peloton: 25 toy bikes skid on the mud and tumble', from: CUT.peloton, to: CUT.hero, in: 'cut', mood: day(-75, 34), shadow: 50, hazeD: 0.0011,
      T: [CUT.peloton, 35.5, 36.6, CUT.hero],
      pos: [[66, 2.8, 3.2], [68, 2.5, 2.7], [70, 3.7, 3.2], [72, 5.6, 4.6]],
      look: [[100, 0.8, 0], [96, 0.7, 0], [92, 0.6, 0], [90, 0.4, 0]],
      fov: [38, 38, 38, 40], focus: [36, 28, 22, 18], K: 40, band: 0.012, pace: 'push', drift: 0.2 },
  ];
  const labels = [
    ['SLIPPERY', { at: [30, 3, 0], from: W.slippery, to: CUT.peloton - 0.05, size: 0.062, rim: '#f2b24a', icon: 'dot' }],
    ['1999', { at: [96, 4, 0], from: W.y1999, to: W.riders - 0.03, size: 0.07, rim: '#f2b24a' }],
    ['25 RIDERS', { at: [94, 4, 0], from: W.riders, to: CUT.hero - 0.05, size: 0.07, rim: '#ff6b5a', icon: 'x' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); } };
}
