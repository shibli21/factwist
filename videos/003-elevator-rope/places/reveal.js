// 003 place: the REVEAL. A dark showroom where the top of Otis's platform stands between two toothed rails, life
// size, the platform drawn as an x-ray so the spring and the catches show.
//   shot 6 (39.3 to 51.0), ONE flight: the bent spring held by the tight rope; the rope goes slack; the spring snaps
//   flat and pushes the two catches out; the platform sinks onto the next tooth and locks.
// Local space: floor y = 0, the rails at x = +-RAILX, z = 0; the camera side is +z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex, metal } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { sparks, glint, puffs } from '@kit/toy/fx.js';
import { xray, xrayMat } from '@kit/toy/labels.js';
import { wood } from '@kit/toy/furniture.js';
import { makeStickman, makeCast, ease, back } from '@kit/actor';
import { makePlatform, makeRope, rack, RAILX, CH, TOOTH_P } from '../hoist.js';
import timing from '../timing.json';

const { W, CUT } = timing;

const STAGE = {
  sunDir: dir(25, 52), sun: '#dfe8ff', sunI: 3.0,
  top: '#18244e', hor: '#4a60a8', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.3,
  haze: '#141c3c', hazeD: 0.008, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.95, exposure: 1.35, sat: 1.08,
};
const Y0 = 0.7, SINK = 0.16; // the platform's height, and how far it sinks to the tooth
const SLACK = W.slack, FLAT = W.snappedFlat, SINK0 = 47.75, SINK1 = W.teeth;
const platYAt = (t) => (t < SINK0 ? Y0 : t < SINK1 ? Y0 - SINK * ((t - SINK0) / (SINK1 - SINK0)) ** 2 : Y0 - SINK + 0.01 * Math.sin((t - SINK1) * 40) * Math.exp(-(t - SINK1) * 12));
const bendAt = (t) => (t < FLAT ? 1 : Math.max(0, 1 - back((t - FLAT) / 0.12)));

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  // floor of dark glossy panels, a back drop
  g.add(M(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#2a3a78'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, { repeat: [40, 30] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(80, 30), matte('#1c2a5c', 1), { at: [0, 15, -9], cast: false }));
  // a plinth under the rails
  g.add(M(rbox(4.6, 0.4, 1.6, 0.05), paint('#22346a', { roughness: 0.2 }), { at: [0, 0.2, 0] }));
  g.add(M(rbox(4.7, 0.05, 1.7, 0.01), brass(0.2), { at: [0, 0.42, 0] }));
  // two rail sections with their racks: solid oak and iron
  const ledge1 = Y0 - SINK + CH - 0.05, ledges = [];
  for (let y = ledge1 - Math.floor((ledge1 - 0.8) / TOOTH_P) * TOOTH_P; y < 6.2; y += TOOTH_P) ledges.push(+y.toFixed(4));
  const toothMat = new THREE.MeshStandardMaterial({ color: '#d8dde2', emissive: '#59606a', roughness: 0.3, metalness: 0.3 });
  for (const s of [-1, 1]) {
    g.add(M(rbox(0.26, 6.4, 0.34, 0.025), wood('#9a6a3c', 4, 0.5, 0.35), { at: [s * RAILX, 3.2 + 0.4, 0] }));
    for (const y of [1.6, 3.8, 6.0]) g.add(M(rbox(0.3, 0.07, 0.38, 0.01), brass(0.22), { at: [s * RAILX, y, 0] }));
    const rk = rack(s, ledges, { mat: toothMat });
    g.add(rk);
  }
  // the platform as an x-ray: cyan frame, a gold spring, hot orange catches
  const plat = makePlatform();
  g.add(plat.g);
  xray(plat.g, '#59d8ff', { gain: 0.75, fill: 0.04 });
  const springMat = xrayMat('#ffd27a', { gain: 1.6, fill: 0.25 }), catchMat = xrayMat('#ff7a3c', { gain: 1.8, fill: 0.3 });
  plat.leafSegs.flat().forEach((m) => { m.material = springMat; });
  plat.clamp.material = springMat;
  plat.catches.forEach((c) => c.traverse((o) => { if (o.isMesh) o.material = catchMat; }));
  plat.links.forEach((l) => { l.material = catchMat; });
  // the rope: a bright white line
  const rope = makeRope(28, 0.035);
  rope.g.traverse((o) => { if (o.isMesh) o.material = glow('#f4efe2', 1.6); });
  g.add(rope.g);
  timed.push((t) => {
    const y = platYAt(t), b = bendAt(t);
    plat.g.position.y = y;
    plat.set({ bend: b });
    const e = plat.ropeEye(b), eye = [e[0], e[1] + y, e[2]];
    if (t < SLACK) rope.set([eye, [0, 9.5, 0]], { smooth: false });
    else {
      // slack: the rope loosens and falls into loops over the crosshead
      const s = Math.min(1, (t - SLACK) / 0.7), k = ease(s), pts = [];
      for (let i = 0; i <= 8; i++) {
        const u = i / 8, h = (9.5 - eye[1]) * u * (1 - 0.55 * k);
        pts.push([eye[0] + 0.35 * k * Math.sin(u * 9 + 1) * u, eye[1] + h, 0.25 * k * Math.cos(u * 7) * u]);
      }
      rope.set(pts, { smooth: true });
    }
    springMat.uniforms.uGain.value = 1.6 + 1.6 * Math.exp(-Math.max(0, t - W.spring) * 2.5) * (t > W.spring ? 1 : 0) + 1.6 * Math.exp(-Math.max(0, t - FLAT) * 3) * (t > FLAT ? 1 : 0);
    catchMat.uniforms.uGain.value = 1.8 + 2.0 * Math.exp(-Math.max(0, t - W.catches) * 2.5) * (t > W.catches ? 1 : 0) + 2.4 * Math.exp(-Math.max(0, t - SINK1) * 3) * (t > SINK1 ? 1 : 0);
  });
  // Otis beside the model
  const OTIS = { costume: { kind: 'suit', jacket: '#2b3550', tie: '#c44140', square: '#f4efe2' }, hat: 'topper', hatOpt: { color: '#1d1c24', band: '#7c2530' }, hair: 'side', hairColor: '#3a2a20' };
  const otis = cast.add('otis', makeStickman(OTIS), { at: [-1.55, 0, 1.75], yaw: 0.45, face: 'calm' });
  otis.at(CUT.s6 - 1).lookAt([0, 3.4, 0]);
  otis.at(39.5).says(0.6).face('smug');
  otis.at(W.spring - 0.3).point([-0.3, 3.4, 0], { hand: 'L', hold: 1.6 });
  otis.at(W.slack - 0.2).lookAt([0, 4.6, 0], { dur: 1.4 });
  otis.at(W.catches - 0.3).point([-1.2, 3.2, 0], { hand: 'R', hold: 1.4 }).lookAt([-1.2, 3.2, 0], { dur: 2 });
  otis.at(W.falling).lookAt([0.4, 3.4, 8.8], { dur: 2 }).face('happy');
  // effects: sparks where the catches bite, glints on the brass
  const sp = sparks();
  g.add(sp.g);
  for (const s of [-1, 1]) sp.burst(SINK1, [s * 1.25, Y0 - SINK + CH, 0.1], { count: 18, speed: 3, life: 0.4, streak: 0.05, dir: [-s * 0.3, 0.6, 1], cone: 0.7, seed: 11 + s });
  const stars = glint([{ at: [0, Y0 + CH + 0.5, 0.15], size: 0.5, t0: W.spring + 0.05 }, { at: [1.27, Y0 - SINK + CH, 0.12], size: 0.6, t0: SINK1 + 0.02 }, { at: [-1.27, Y0 - SINK + CH, 0.12], size: 0.6, t0: SINK1 + 0.06 }]);
  g.add(stars.g);
  timed.push((t) => { sp.update(t); stars.update(t); });

  const shots = [
    { name: 'reveal: the spring, the slack rope, the catches, the teeth', from: CUT.s6, to: CUT.s7, in: 'flash', mood: STAGE, shadow: 10,
      T: [CUT.s6, W.spring, W.tight, W.slack + 0.2, W.flat, W.shoved, W.teeth, W.falling + 0.3, CUT.s7],
      pos: [[1.6, 3.8, 9.6], [0.9, 4.0, 4.6], [0.5, 4.6, 4.4], [0.9, 4.3, 4.8], [1.0, 3.8, 4.4], [0.9, 3.5, 3.0], [0.95, 3.3, 2.4], [0.4, 3.4, 8.8], [0.2, 3.5, 9.6]],
      look: [[-0.6, 2.8, 0], [0, 3.4, 0], [0, 4.0, 0], [0.3, 3.7, 0], [0.6, 3.3, 0], [1.2, 3.2, 0], [1.22, 3.05, 0], [-0.5, 2.6, 0], [-0.6, 2.6, 0]],
      fov: [34, 31, 31, 32, 32, 30, 28, 34, 34], focus: [9.8, 4.7, 4.5, 4.8, 4.2, 2.8, 2.6, 8.9, 9.7], K: [60, 70, 70, 70, 70, 70, 70, 60, 60], band: 0.06 },
  ];
  const labels = [
    ['WAGON SPRING', { at: [-0.25, Y0 + CH + 0.8, 0.3], from: W.spring, to: SLACK - 0.1, size: 0.05, rim: '#ffd27a' }],
    ['TIGHT ROPE', { at: [0.2, Y0 + CH + 1.6, 0], from: W.tight, to: SLACK - 0.1, size: 0.05, icon: 'tick' }],
    ['SLACK', { at: [0.2, Y0 + CH + 1.5, 0], from: SLACK + 0.05, to: 46.3, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
    ['CATCHES', { at: [0.7, Y0 + CH + 0.45, 0.2], from: W.catches, to: W.rails - 0.05, size: 0.05, rim: '#ff9a5a' }],
    ['LOCKED', { at: [0.5, Y0 - SINK + CH - 0.55, 0.3], from: W.rails, to: W.falling + 0.1, size: 0.06, icon: 'tick', rim: '#49d67c' }],
    ['FALLING SETS THE BRAKE', { at: [-0.2, Y0 + CH + 1.7, 0], from: W.switched, to: CUT.s7 - 0.05, size: 0.042, rim: '#ffd27a' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
