// 009 place: a GLASSHOUSE at night, the reveal's first step. One flight (shot 5, CUT.s5-s6): the glassmaker lets a
// drop of melted glass fall from his iron into a jar of cold water; its outside sets clear at once while the inside
// still glows. Local space: floor y = 0, the furnace at the back (z = -2.6), the camera at +z. Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, pebbles, sandbags, crate, plankTex, scatter, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { fire, smoke, puffs, sparks, glint } from '@kit/toy/fx.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { dropGeo, makeDrop, F } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));

export const FORGE = {
  ...MOOD.NIGHT, sunDir: dir(-35, 42), sun: '#ffc48a', sunI: 1.5,
  top: '#2a1a1e', hor: '#7a4630', gnd: '#1c1214', glow: 0.5, disc: 0, envI: 0.75,
  haze: '#3e2620', hazeD: 0.02, charTint: '#ffe0c0', charShadow: [0.56, 0.46, 0.52], bloom: 0.95, exposure: 1.05, sat: 1.1,
};
const JAR = { x: 0.45, z: -0.35, y0: 0.5, r: 0.2, h: 0.55 }; // the jar of water on its stool
const WATER = JAR.y0 + JAR.h - 0.07;
const T_DRIP = 36.94, T_HIT = 37.17, T_FREEZE = W.freezes; // the drip lets go; it hits the water; its skin sets
const R = 0.032, LEN = 0.22, CURL = 0.03;

// brick texture for the furnace and the floor
function brickTex(seed = 1, base = '#8a4a32', rows = 10, repeat = [1, 1]) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#3a2a26'; c.fillRect(0, 0, w, h);
    const bh = h / rows, bw = bh * 2.1;
    for (let j = 0; j < rows; j++) for (let x = -(j % 2) * bw / 2; x < w; x += bw) {
      col.set(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.12);
      c.fillStyle = '#' + col.getHexString();
      c.fillRect(x + 3, j * bh + 3, bw - 6, bh - 6);
      c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x + 3, j * bh + bh - 9, bw - 6, 6);
    }
  }, { repeat });
}
function barrel(h = 0.8, r = 0.3, seed = 1) {
  const g = new THREE.Group();
  g.add(M(lathe([[0, 0], [r * 0.86, 0], [r, h * 0.5], [r * 0.86, h], [0, h]], 24), mapped(plankTex('#8a6240', seed, 14, [1, 1]), 0.8)));
  for (const y of [0.08, 0.3, 0.7, 0.92]) { const rr = r * (0.86 + 0.14 * Math.sin(Math.PI * y)) + 0.006; g.add(M(new THREE.TorusGeometry(rr, 0.012, 6, 28), iron(0.4), { at: [0, y * h, 0], rot: [Math.PI / 2, 0, 0] })); }
  return g;
}

export function buildWorkshop() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  // ---- floor, walls ----
  g.add(M(new THREE.PlaneGeometry(14, 12), mapped(brickTex(3, '#6a4a3a', 12, [7, 6]), 0.85), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));
  const wallT = brickTex(5, '#7a4430', 10, [5, 2]);
  g.add(M(new THREE.PlaneGeometry(14, 5), mapped(wallT, 0.9), { at: [0, 2.5, -4.2], cast: false }));
  g.add(M(new THREE.PlaneGeometry(10, 5), mapped(brickTex(6, '#7a4430', 10, [4, 2]), 0.9), { at: [-4.5, 2.5, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  g.add(pebbles([-2.4, -2.0, 2.4, 1.6], 500, 11, ['#9fd0c8', '#6a8a7a', '#c8e0d8', '#4a5a52'])); // broken glass (cullet) on the bricks
  g.add(pebbles([-3, -3, 3, 2.5], 700, 12));
  // ---- the furnace: a brick beehive with a glowing mouth and a chimney ----
  const fur = new THREE.Group();
  fur.position.set(-0.8, 0, -2.6);
  g.add(fur);
  fur.add(M(new THREE.SphereGeometry(1.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mapped(brickTex(7, '#8a4a32', 9, [3, 1.2]), 0.9), { scale: [1, 1.05, 1] }));
  fur.add(M(cyl(1.35, 0.5, 32), mapped(brickTex(8, '#7a4030', 4, [4, 0.6]), 0.9), { at: [0, -0.0, 0] }));
  fur.add(M(cyl(0.3, 2.6, 16), mapped(brickTex(9, '#7a4030', 10, [1, 3]), 0.9), { at: [0, 2.3, -0.5] }));
  for (const [a, y] of [[-0.5, 0.75], [0.5, 0.75], [0, 0.4]]) {
    const mouth = M(new THREE.CircleGeometry(0.2, 20), glow('#ffb040', 3.2), { at: [Math.sin(a) * 1.29, y, Math.cos(a) * 1.29], rot: [0, a, 0], cast: false });
    fur.add(mouth, M(new THREE.TorusGeometry(0.21, 0.04, 8, 20), iron(0.4), { at: [Math.sin(a) * 1.3, y, Math.cos(a) * 1.3], rot: [0, a, 0] }));
  }
  const flame = fire({ at: [-0.8 + Math.sin(-0.5) * 1.33, 0.75, -2.6 + Math.cos(-0.5) * 1.33], size: 0.22, drift: [0.05, 0.1], rise: 0.4, smoke: false, seed: 3 });
  const flame2 = fire({ at: [-0.8 + Math.sin(0.5) * 1.33, 0.75, -2.6 + Math.cos(0.5) * 1.33], size: 0.2, drift: [0.05, 0.1], rise: 0.4, smoke: false, seed: 5 });
  g.add(flame.g, flame2.g);
  const chim = smoke({ at: [-0.8, 3.7, -3.1], rate: 4, life: 4, rise: 0.8, drift: [0.2, 0.05], size: [0.4, 2], color: ['#5a4a48', '#3a3032'], opacity: 0.4, seed: 2 });
  g.add(chim.g);
  const glowL = new THREE.PointLight('#ff9a40', 9, 7, 2);
  glowL.position.set(-0.6, 0.9, -1.1);
  g.add(glowL);
  const fill = new THREE.PointLight('#ffd0a0', 2.2, 6, 2);
  fill.position.set(1.4, 2.0, 1.2);
  g.add(fill);
  // ---- the marver, tools, barrels, logs, shelves of bottles, sand ----
  const marver = M(rbox(1.0, 0.08, 0.5, 0.01), steel(0.2), { at: [1.6, 0.82, -1.6] });
  marver.userData.floats = true; // on its four iron legs
  g.add(marver);
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(cyl(0.03, 0.8, 8), iron(0.4), { at: [1.6 + x * 0.42, 0.4, -1.6 + z * 0.18] }));
  const rack = new THREE.Group();
  rack.position.set(2.6, 0, -2.4);
  g.add(rack);
  rack.add(M(rbox(0.06, 1.6, 0.06, 0.01), F.wood('#5a3a22', 71, 0.6, 0.1), { at: [-0.5, 0.8, 0] }), M(rbox(0.06, 1.6, 0.06, 0.01), F.wood('#5a3a22', 71, 0.6, 0.1), { at: [0.5, 0.8, 0] }), M(rbox(1.1, 0.06, 0.12, 0.01), F.wood('#5a3a22', 71, 0.6, 0.1), { at: [0, 1.4, 0] }));
  for (let i = 0; i < 6; i++) rack.add(M(cyl(0.012, 1.5, 6), iron(0.35), { at: [-0.4 + i * 0.16, 0.75, 0.08], rot: [0.12, 0, 0.04 * (i - 3)] }));
  g.add(at(barrel(0.85, 0.3, 4), -2.6, 0, -1.4), at(barrel(0.75, 0.28, 5), -2.1, 0, -2.0), at(barrel(0.8, 0.3, 6), 2.7, 0, -0.6, 0.4));
  const logs = new THREE.Group();
  for (let i = 0; i < 9; i++) { const row = i < 4 ? 0 : i < 7 ? 1 : 2, k = i - (row === 0 ? 0 : row === 1 ? 4 : 7); logs.add(M(cyl(0.08, 0.9, 10), F.wood('#6a4a30', 72 + i, 0.8, 0.05), { at: [(k - (row === 0 ? 1.5 : row === 1 ? 1 : 0.5)) * 0.17, 0.08 + row * 0.145, 0], rot: [Math.PI / 2, 0, 0] })); }
  logs.position.set(-2.2, 0, 0.4);
  logs.rotation.y = 0.3;
  g.add(logs);
  const shelf = new THREE.Group();
  shelf.position.set(-3.0, 0, -3.9);
  shelf.userData.floats = true; // wall shelves
  g.add(shelf);
  for (const y of [0.9, 1.5, 2.1]) shelf.add(M(rbox(1.8, 0.04, 0.32, 0.008), F.wood('#5a3a22', 73, 0.6, 0.1), { at: [0, y, 0] }));
  const br = rng(15);
  for (const y of [0.92, 1.52, 2.12]) for (let i = 0; i < 6; i++) { const h = 0.16 + br() * 0.14, col = ['#6fae8a', '#3f7a9a', '#b8d8c8', '#a35a3a'][i % 4]; shelf.add(M(lathe([[0, 0], [0.05, 0], [0.055, h * 0.6], [0.02, h * 0.85], [0.018, h], [0, h]], 14), glass(col, 0.55), { at: [-0.75 + i * 0.3, y + 0.02, 0], cast: false })); }
  g.add(at(sandbags(4, 2, 7), 1.9, 0, 0.9, -0.4), at(crate(0.55, 8, '#8a6a4a'), 2.2, 0, -1.3, 0.3));
  const bucket = G(M(lathe([[0, 0], [0.16, 0], [0.19, 0.3], [0.18, 0.31]], 20), mapped(plankTex('#7a5a3a', 9, 10), 0.85, { side: THREE.DoubleSide })), M(new THREE.TorusGeometry(0.175, 0.01, 6, 20), iron(0.4), { at: [0, 0.22, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(at(bucket, -0.2, 0, 0.6));
  // ---- the stool, the jar of cold water ----
  const stool = new THREE.Group();
  stool.position.set(JAR.x, 0, JAR.z);
  g.add(stool);
  stool.add(M(cyl(0.3, 0.05, 20), F.wood('#6a4a30', 74, 0.6, 0.1), { at: [0, JAR.y0 - 0.025, 0] }));
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; stool.add(M(cyl(0.025, JAR.y0, 8), F.wood('#5a3a22', 75, 0.6, 0.1), { at: [Math.cos(a) * 0.2, JAR.y0 / 2, Math.sin(a) * 0.2], rot: [Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12] })); }
  const jar = M(lathe([[0, 0], [JAR.r, 0], [JAR.r + 0.01, 0.02], [JAR.r + 0.01, JAR.h - 0.04], [JAR.r - 0.01, JAR.h - 0.02], [JAR.r + 0.02, JAR.h]], 40), new THREE.MeshPhysicalMaterial({ color: '#cfe8f2', roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.22, envMapIntensity: 2.4, depthWrite: false, side: THREE.DoubleSide }), { at: [JAR.x, JAR.y0, JAR.z], cast: false });
  jar.renderOrder = 12;
  g.add(jar);
  const water = M(cyl(JAR.r - 0.005, WATER - JAR.y0 - 0.01, 40), new THREE.MeshPhysicalMaterial({ color: '#3f8fb0', roughness: 0.1, transparent: true, opacity: 0.3, depthWrite: false, envMapIntensity: 1.5 }), { at: [JAR.x, (WATER + JAR.y0) / 2, JAR.z], cast: false });
  water.renderOrder = 11;
  const surf = M(new THREE.CircleGeometry(JAR.r - 0.005, 40), new THREE.MeshPhysicalMaterial({ color: '#7fc0da', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.45, depthWrite: false, envMapIntensity: 2 }), { rot: [-Math.PI / 2, 0, 0], at: [JAR.x, WATER, JAR.z], cast: false });
  surf.renderOrder = 11;
  g.add(water, surf);
  // ---- the glassmaker and his iron ----
  const maker = cast.add('maker', makeStickman({ costume: { kind: 'overalls', denim: '#6b4a30', shirt: '#e9d9b8', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#4a3a2c', band: '#2a1d18' }, hairColor: '#2a1d18', moustache: true }), { at: [-0.45, 0, -0.4], yaw: Math.PI / 2, face: 'calm' });
  const rod = new THREE.Group(); // the iron: a long rod with a wooden grip and a glowing gather at its tip (tip at +y)
  rod.add(ink(M(cyl(0.018, 0.3, 8), matte('#5a3a22', 0.7), { at: [0, 0.0, 0] }), 0.007), ink(M(cyl(0.01, 1.0, 8), iron(0.35), { at: [0, 0.6, 0] }), 0.006));
  const gather = M(new THREE.SphereGeometry(0.05, 18, 12), glow('#ff9a30', 3.4), { at: [0, 1.12, 0], cast: false });
  rod.add(gather);
  g.add(rod);
  const TIP = new THREE.Vector3(JAR.x, WATER + 0.33, JAR.z); // where the gather hangs over the jar
  const GRIP = new THREE.Vector3(-0.15, 1.0, -0.38); // where his hands are
  maker.at(-10).reach(GRIP.toArray(), { hand: 'L', in: 0.01 }).reach([GRIP.x - 0.25, GRIP.y - 0.06, GRIP.z + 0.03], { hand: 'R', in: 0.01 });
  maker.at(-10).lookAt(TIP.toArray());
  maker.at(T_DRIP - 0.4).face('think');
  maker.at(T_FREEZE + 0.2).face('smug');
  maker.at(T_FREEZE + 0.2).lookAt([JAR.x, 0.75, JAR.z], { dur: 2 });
  timed.push((t) => {
    // the iron points from his hands to the tip; a little tap upward when the drip lets go
    const tap = Math.exp(-Math.max(0, t - T_DRIP) * 8) * (t > T_DRIP ? 0.02 : 0);
    const tip = TIP.clone(); tip.y += tap;
    const d = tip.clone().sub(GRIP);
    rod.position.copy(GRIP).addScaledVector(d.clone().normalize(), -0.05);
    rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    rod.scale.set(1, (tip.distanceTo(GRIP) + 0.05) / 1.12, 1);
    gather.scale.set(1, 1 / rod.scale.y, 1);
  });

  // ---- the drop: a glowing blob stretches off the gather, falls, and sinks; its skin turns clear at once ----
  const blob = new THREE.Group();
  blob.userData.floats = true; // falls through the air and sinks in the water
  g.add(blob);
  const geo = dropGeo(R, LEN, CURL, { seg: 28, rings: 60 });
  const hotMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff8a28').multiplyScalar(3.2), transparent: true, opacity: 1, depthWrite: false });
  const hot = M(geo, hotMat, { cast: false });
  hot.renderOrder = 6;
  const clear = makeDrop({ R, len: LEN, curl: CURL });
  const core = new THREE.Group(); // the inside: still glowing after the skin has set
  const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff7a20').multiplyScalar(3.0), transparent: true, opacity: 1, depthWrite: false });
  core.add(M(new THREE.SphereGeometry(R * 0.62, 18, 12), coreMat, { cast: false }));
  core.add(M(dropGeo(R * 0.55, LEN * 0.85, CURL * 0.8, { seg: 16, rings: 40 }), coreMat, { cast: false }));
  core.children.forEach((m) => { m.renderOrder = 5; });
  blob.add(core, clear, hot);
  // the falling drop hangs head down, tail up (the tail is drawn out as it falls)
  const yAt = (t) => {
    if (t < T_DRIP) return TIP.y - 0.05;
    if (t < T_HIT) { const k = (t - T_DRIP) / (T_HIT - T_DRIP); return TIP.y - 0.05 - (TIP.y - 0.05 - WATER) * k * k; }
    const s = t - T_HIT; return WATER - 0.3 * (1 - Math.exp(-s * 1.6)) - 0.02 * s; // slowed by the water
  };
  timed.push((t) => {
    blob.visible = t >= T_DRIP - 0.5;
    blob.position.set(TIP.x, yAt(t), TIP.z);
    blob.rotation.set(0, 0.4, -Math.PI / 2 + 0.06 * Math.sin(t * 3)); // head (+x) turned down
    const stretch = t < T_DRIP ? 0.25 + 0.75 * ease(seg(t, T_DRIP - 0.5, T_DRIP)) : 1;
    blob.scale.set(stretch, 1, 1);
    // the skin sets at once: the glow drains from the outside in a blink, the core stays hot and dims slowly
    const k = ease(seg(t, T_FREEZE - 0.1, T_FREEZE + 0.25));
    hotMat.opacity = 1 - k;
    hot.visible = k < 1;
    clear.visible = k > 0;
    const cool = seg(t, T_FREEZE, CUT.s6 + 0.5);
    coreMat.color.setRGB(3.0 - 1.4 * cool, 1.4 - 0.9 * cool, 0.35 - 0.2 * cool);
    core.visible = t > T_HIT - 0.05;
  });
  // splash, droplets, steam, bubbles
  const sp = sparks({ gain: 2.2 }), pf = puffs(), stars = glint([{ at: () => [TIP.x, yAt(T_FREEZE + 0.1), TIP.z + 0.02], size: 0.12, t0: T_FREEZE + 0.05 }, { at: [JAR.x + 0.16, JAR.y0 + 0.4, JAR.z + 0.12], size: 0.16, t0: 35.6 }]);
  sp.burst(T_HIT, [TIP.x, WATER + 0.01, TIP.z], { count: 22, speed: 1.6, life: 0.55, gravity: 7, streak: 0.04, width: 0.006, dir: [0, 1, 0], cone: 0.55, color: ['#e8f6ff', '#9fd0e8'], seed: 4 });
  pf.burst(T_HIT, [TIP.x, WATER + 0.03, TIP.z], { count: 6, size: 0.12, spread: 0.1, life: 0.6, rise: 0.2, color: '#e6f2f6', opacity: 0.5, seed: 5 });
  g.add(sp.g, pf.g, stars.g);
  const steam = smoke({ at: [JAR.x, WATER + 0.03, JAR.z], from: T_HIT, to: T_HIT + 3.5, rate: 9, life: 2.2, rise: 0.35, drift: [0.05, 0.02], size: [0.06, 0.45], color: ['#f0f0f2', '#c8c8d0'], opacity: 0.4, seed: 6, soft: true });
  const bubbles = smoke({ at: (b) => [TIP.x, yAt(b), TIP.z], from: T_HIT, to: T_FREEZE + 0.6, rate: 22, life: 0.7, rise: 0.45, drift: [0.0, 0.0], size: [0.012, 0.022], color: ['#ffffff', '#d8f0ff'], opacity: 0.6, seed: 7, soft: true, spread: 1.4 });
  g.add(steam.g, bubbles.g);
  timed.push((t) => { flame.update(t); flame2.update(t); chim.update(t); sp.update(t); pf.update(t); stars.update(t); steam.update(t); bubbles.update(t); });

  const shots = [
    { name: 'workshop: a drop of melted glass into cold water', from: CUT.s5, to: CUT.s6, in: 'whip', dir: 1, mood: FORGE, shadow: 5,
      T: [CUT.s5, W.dripping, T_HIT + 0.2, W.cold, W.freezes, CUT.s6],
      pos: [[2.3, 1.75, 3.3], [1.5, 1.5, 1.9], [1.05, 1.2, 1.05], [0.85, 0.98, 0.72], [0.7, 0.86, 0.48], [0.66, 0.84, 0.42]],
      look: [[-0.2, 1.05, -0.8], [0.2, 1.08, -0.5], [0.42, 0.98, -0.4], [0.45, 0.88, -0.38], [0.45, 0.8, -0.36], [0.45, 0.79, -0.36]],
      fov: [36, 34, 32, 30, 28, 28], focus: [4.2, 2.6, 1.6, 1.2, 0.86, 0.8], K: 34, band: 0.15 },
  ];
  const labels = [
    ['COLD WATER', { at: [JAR.x + 0.08, JAR.y0 + 0.34, JAR.z + 0.2], from: W.cold, to: W.freezes - 0.6, size: 0.05, rim: '#7fc4f0' }],
    ['SKIN SETS', { at: () => [TIP.x + 0.1, yAt(W.freezes) + 0.08, TIP.z + 0.1], from: W.freezes + 0.05, to: CUT.s6 - 0.05, size: 0.05, icon: 'tick' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      cast.update(t);
      for (const f of timed) f(t);
    },
  };
}
