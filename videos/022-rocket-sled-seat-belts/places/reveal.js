// 022 place: the REVEAL. A dark showroom with a glossy model of Sonic Wind on a short length of track, in ONE flight
// (CUT.s6). The sled and its rider are x-rays; the harness glows gold.
//   the model rolls along and stops dead ("when the sled stopped")
//   a red ghost of his body slides on out of the seat ("his body wanted to keep going")
//   the straps flare and pull it back: gold arrows at the shoulders, the lap and the thighs ("several strong parts")
//   the seat's mounting bolts glow green ("his seat stayed put, and so did he")
import * as THREE from 'three';
import { paint, matte, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { xray, xrayMat } from '@kit/toy/labels.js';
import { smoke, puffs } from '@kit/toy/fx.js';
import { makeStickman, makeCast, back, ease } from '@kit/actor';
import { makeSled } from '../sled.js';
import { GAUGE } from '../desert.js';
import { STAPP_54 } from '../cast.js';
import timing from '../timing.json';

const { W, CUT } = timing;

const STAGE = {
  sunDir: dir(35, 50), sun: '#dfe8ff', sunI: 3.0,
  top: '#0c1430', hor: '#30458a', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.3,
  haze: '#0b1024', hazeD: 0.012, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.95, exposure: 1.0, sat: 1.08,
};
const RT = 0.62; // rail top above the floor
const STOP_T = W.stopped3; // the model stops dead
const X0 = -2.6; // where it starts rolling from
const sx = (t) => Math.min(0, X0 + Math.max(0, t - CUT.s6) * ((0 - X0) / (STOP_T - CUT.s6)));
const GO = [W.keep - 0.25, W.going + 0.25]; // the ghost slides out of the seat
const HELD = [W.held - 0.1, W.back + 0.15]; // the straps pull it back in
const PULL = [W.several, W.strong, W.parts]; // shoulders, lap, thighs
const BOLTS_T = W.stayed - 0.1;
const clamp01 = (x) => Math.min(1, Math.max(0, x));

// a glowing arrow along +x, `len` long; its base at the origin
function arrow(len, color, gain = 3, r = 0.045) {
  const g = new THREE.Group(), m = glow(color, gain);
  g.add(M(cyl(r, len - r * 4, 12), m, { at: [(len - r * 4) / 2, 0, 0], rot: [0, 0, Math.PI / 2], cast: false }));
  g.add(M(new THREE.ConeGeometry(r * 2.6, r * 4.4, 16), m, { at: [len - r * 2.2, 0, 0], rot: [0, 0, -Math.PI / 2], cast: false }));
  return g;
}

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  // the floor: dark glossy panels that catch the glow, and a back wall
  const floor = M(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, { repeat: [40, 30] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], cast: false });
  g.add(floor);
  g.add(M(new THREE.PlaneGeometry(80, 30), matte('#0b1024', 1), { at: [0, 15, -12], cast: false }));
  // the plinth: a long glossy navy block with brass edges, and the rails on it
  g.add(M(rbox(8.4, RT - 0.12, 2.6, 0.08), paint('#22346a', { roughness: 0.2 }), { at: [0, (RT - 0.12) / 2, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(8.5, 0.05, 0.05, 0.02), brass(0.2), { at: [0, RT - 0.12, s * 1.3] }));
  for (const s of [-1, 1]) g.add(M(rbox(8.0, 0.12, 0.12, 0.02), new THREE.MeshStandardMaterial({ color: '#9fb4d8', roughness: 0.2, metalness: 1 }), { at: [0, RT - 0.06, (s * GAUGE) / 2] }));
  for (let i = 0; i < 16; i++) g.add(M(rbox(0.16, 0.04, GAUGE + 0.5, 0.01), matte('#2c3a6a', 0.6), { at: [-3.75 + i * 0.5, RT - 0.12, 0] }));
  // a brass buffer at the far end
  g.add(M(cyl(0.12, 0.3, 16), brass(0.2), { at: [3.9, RT + 0.2, 0.5], rot: [0, 0, Math.PI / 2] }), M(cyl(0.12, 0.3, 16), brass(0.2), { at: [3.9, RT + 0.2, -0.5], rot: [0, 0, Math.PI / 2] }));

  // ---- the model sled and its rider, as x-rays ----
  const sled = makeSled({ kind: 'sonic' });
  g.add(sled);
  const U = sled.userData, H = U.harness;
  const rider = makeStickman(STAPP_54);
  sled.add(rider.g);
  const stapp = cast.add('stapp', rider, { at: U.rider.at, yaw: U.rider.yaw, face: 'stern', idle: 0 });
  stapp.at(-10).sit({ seat: U.rider.seat, blend: 0 });
  stapp.at(-10).reach(U.fromRider([0.42, U.rider.seat + 0.25, 0.33]), { hand: 'L' }).reach(U.fromRider([-0.42, U.rider.seat + 0.25, 0.33]), { hand: 'R' });
  stapp.at(-10).lookAt([20, 1.6, 0]);
  stapp.at(STOP_T).nod(1);
  // the red ghost of his body, carried in its own holder so it can slide forward out of the seat and back
  const holder = new THREE.Group();
  sled.add(holder);
  const ghostA = makeStickman(STAPP_54);
  holder.add(ghostA.g);
  const ghost = cast.add('ghost', ghostA, { at: U.rider.at, yaw: U.rider.yaw, face: 'shock', idle: 0 });
  ghost.at(-10).sit({ seat: U.rider.seat, blend: 0 });
  ghost.at(-10).reach(U.fromRider([0.3, U.rider.seat + 0.55, 0.55]), { hand: 'L' }).reach(U.fromRider([-0.3, U.rider.seat + 0.55, 0.55]), { hand: 'R' });
  ghost.at(-10).lookAt([20, 1.0, 0]);
  const ghostK = (t) => back(clamp01((t - GO[0]) / (GO[1] - GO[0]))) * (1 - ease(clamp01((t - HELD[0]) / (HELD[1] - HELD[0]))));
  // turn them into x-rays (the ink hulls go; the face stays drawn on)
  const hideHulls = (root) => root.traverse((o) => { if (o.userData?.hull) o.visible = false; });
  hideHulls(sled);
  const sledMat = xray(sled, '#59d8ff', { gain: 0.75, fill: 0.03 });
  const bodyMat = xrayMat('#bfefff', { gain: 1.0, fill: 0.1 });
  rider.g.traverse((o) => { if (o.isMesh && o !== rider.skin?.face && !o.material?.map?.isCanvasTexture) o.material = bodyMat; });
  const ghostMat = xrayMat('#ff5a4a', { gain: 1.4, fill: 0.12 });
  ghostA.g.traverse((o) => { if (o.isMesh) o.material = ghostMat; });
  hideHulls(rider.g);
  hideHulls(ghostA.g);
  // the harness glows gold and flares when it takes the load
  const strapMat = glow('#ffc24a', 1.6), strapHot = glow('#ffd57a', 4.2);
  const straps = Object.values(H.straps);
  H.set(1);
  straps.forEach((m) => { m.material = strapMat; m.children.forEach((c) => { c.visible = false; }); });
  H.buckle.traverse((o) => { if (o.isMesh) o.material = glow('#ffe7a8', 3.0); });
  // the seat's four mounting bolts
  const boltMat = glow('#6cf09a', 3.5);
  const bolts = [];
  for (const x of [-0.25, 0.2]) for (const z of [-0.28, 0.28]) { const b = M(cyl(0.05, 0.1, 12), boltMat, { at: [U.rider.at[0] + x, U.rider.at[1] + 0.03, z], cast: false }); b.visible = false; sled.add(b); bolts.push(b); }

  // ---- arrows ----
  const fromR = (p) => U.fromRider(p);
  const s = U.rider.seat;
  const fwd = arrow(1.1, '#ff5a4a', 3, 0.05);
  sled.add(fwd);
  const pulls = [
    { p: fromR([0, s + 0.36, 0.3]), len: 0.55 }, // shoulders
    { p: fromR([0, s + 0.1, 0.32]), len: 0.55 },  // lap
    { p: fromR([0, s + 0.02, 0.42]), len: 0.5 },  // thighs
  ].map((o, i) => { const a = arrow(o.len, '#ffc24a', 3.4, 0.04); a.rotation.y = Math.PI; a.position.set(o.p[0] + o.len + 0.08, o.p[1], o.p[2]); sled.add(a); return { a, t0: PULL[i] }; });

  // a puff of spray off the scoop as the model stops
  const fx = puffs();
  g.add(fx.g);
  fx.burst(STOP_T, [U.scoop[0], RT + 0.1, 0], { count: 10, size: 0.7, color: ['#bfefff', '#59d8ff'], life: 1.2, spread: 0.9, rise: 0.6, drift: [1.2, 0, 0], opacity: 0.6, seed: 5 });

  timed.push((t) => {
    sled.position.set(sx(t), RT, 0);
    // the ghost slides forward and a little up, then is drawn back
    const k = ghostK(t);
    holder.position.set(0.55 * k, 0.08 * k, 0);
    ghostA.g.visible = t > GO[0] - 0.05 && t < HELD[1] + 0.1;
    ghostMat.uniforms.uOpacity.value = clamp01((t - GO[0]) / 0.15) * (1 - clamp01((t - HELD[1] + 0.15) / 0.25));
    // forward arrow: grows on "keep going", shrinks once he is held
    const fa = back(clamp01((t - GO[0]) / 0.3)) * (1 - ease(clamp01((t - HELD[1]) / 0.4)));
    fwd.visible = fa > 0.01;
    fwd.scale.set(Math.max(0.01, fa), 1, 1);
    const c = fromR([0, s + 0.3, 0.32]);
    fwd.position.set(c[0] + 0.1 + 0.55 * k, c[1] + 0.08 * k, c[2]);
    // straps flare as they take the load; each pull arrow pops on its word and pulses on "at once"
    const hot = t > HELD[0] && t < W.once + 0.6;
    straps.forEach((m) => { m.material = hot ? strapHot : strapMat; });
    const pulse = t > W.once ? 1 + 0.18 * Math.sin((t - W.once) * 14) * Math.exp(-(t - W.once) * 2) : 1;
    pulls.forEach(({ a, t0 }) => { const v = back(clamp01((t - t0) / 0.22)) * (1 - ease(clamp01((t - W.soDid) / 0.4))); a.visible = v > 0.01; a.scale.setScalar(Math.max(0.01, v) * pulse); });
    bolts.forEach((b, i) => { const v = back(clamp01((t - BOLTS_T - i * 0.06) / 0.2)); b.visible = v > 0.01; b.scale.setScalar(Math.max(0.01, v)); });
    sledMat.uniforms.uGain.value = 0.75 + 0.6 * Math.exp(-Math.max(0, t - STOP_T) * 3) * (t > STOP_T ? 1 : 0);
    bodyMat.uniforms.uGain.value = 1.0 + 0.4 * (hot ? 1 : 0);
    fx.update(t);
  });

  // ---- the flight: in from the front quarter as it rolls and stops, round to the side for the pull, back to the front ----
  const at3 = (x, y, z) => [x, y, z];
  const shots = [
    { name: 'reveal: the body keeps going; the harness holds it at several strong points; the seat holds', from: CUT.s6, to: CUT.s7, in: 'flash', mood: STAGE, shadow: 10, hazeD: 0.012,
      T: [CUT.s6, STOP_T, W.keep + 0.2, W.held + 0.2, W.parts + 0.2, W.once + 0.2, W.stayed + 0.2, CUT.s7],
      pos: [at3(3.2, 3.0, 4.6), at3(3.6, 2.6, 4.2), at3(2.4, 2.2, 4.6), at3(1.2, 2.1, 4.9), at3(1.0, 2.05, 4.4), at3(2.4, 2.4, 4.4), at3(3.8, 2.6, 3.6), at3(4.3, 2.8, 3.0)],
      look: [at3(-0.6, 1.5, 0), at3(0.6, 1.55, 0), at3(1.1, 1.6, 0), at3(0.9, 1.6, 0), at3(0.9, 1.55, 0), at3(0.9, 1.5, 0), at3(0.8, 1.35, 0), at3(0.8, 1.35, 0)],
      fov: [36, 34, 33, 32, 31, 32, 33, 33], focusOn: [0.9, 1.6, 0], K: 50, band: 0.06 },
  ];
  const lab = (p) => [p[0], p[1] + RT, p[2]];
  const labels = [
    ['KEEPS GOING', { at: () => lab(fromR([-0.1, s + 1.05, 0.15])), from: W.keep, to: HELD[1], icon: 'x', rim: '#ff6b5a', size: 0.05 }],
    ['SHOULDERS', { at: () => lab(fromR([-0.55, s + 0.62, 0.05])), from: PULL[0], to: W.soDid - 0.1, rim: '#ffc24a', size: 0.045 }],
    ['LAP', { at: () => lab(fromR([-0.6, s + 0.22, 0.1])), from: PULL[1], to: W.soDid - 0.1, rim: '#ffc24a', size: 0.045 }],
    ['THIGHS', { at: () => lab(fromR([-0.55, s - 0.15, 0.2])), from: PULL[2], to: W.soDid - 0.1, rim: '#ffc24a', size: 0.045 }],
    ['SEAT HELD', { at: () => lab(fromR([0.45, s - 0.2, -0.2])), from: W.stayed, to: CUT.s7 - 0.05, icon: 'tick', rim: '#6cf09a', size: 0.05 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
