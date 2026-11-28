// 002 place: the CUTAWAY. A dark stage with the building as a glowing x-ray model a quarter of full size, its
// runways and rollers underneath, and the lines that fed it from the street: water, gas, steam and the phone cables.
// One visit (s8, 44.08 to 47.90): on "longer" the lines grow loops of slack, on "flexible" they flex, and as the
// building turns they pay the slack out and stretch. An engineer points them out.
import * as THREE from 'three';
import { matte, canvasTex, glow } from '@kit/toy/mat.js';
import { M, G, cyl, lathe, rbox } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { xray } from '@kit/toy/labels.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { makeBuilding, makeUnder, makeHose, B } from '../building.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const S = 0.25; // the model's scale

const STAGE = {
  sunDir: dir(30, 50), sun: '#dfe8ff', sunI: 3.0,
  top: '#0c1430', hor: '#30458a', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.3,
  haze: '#0b1024', hazeD: 0.02, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8],
  bloom: 0.95, exposure: 1.0, sat: 1.08,
};
export const turnAt = (t) => -0.42 * ease(seg(t, W.cables, CUT.s9 + 0.3));

export function buildCutaway() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  g.add(M(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#18224a'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(140,180,240,0.45)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  }, { repeat: [40, 30] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(80, 30), matte('#0b1024', 1), { at: [0, 15, -16], cast: false }));

  const model = new THREE.Group();
  model.scale.setScalar(S);
  g.add(model);
  const under = makeUnder({ seed: 9 });
  model.add(under.g);
  const bld = makeBuilding({ detail: false, seed: 4 });
  bld.position.y = B.LIFT;
  model.add(bld);
  xray(bld, '#59d8ff', { gain: 0.45, fill: 0.015 });
  // the mains: glowing stubs in the floor; the lines run to the basement wall at the front
  const LINES = [
    { from: [-7.5, 0.1, 15.5], attach: [-6.5, -0.25, B.D / 2 - 0.1], color: '#3aa8ff', r: 0.32 },
    { from: [-3.0, 0.1, 16.5], attach: [-3.0, -0.25, B.D / 2 - 0.1], color: '#ffd23e', r: 0.28 },
    { from: [2.0, 0.1, 16.5], attach: [1.8, -0.25, B.D / 2 - 0.1], color: '#ff6a3c', r: 0.3 },
    { from: [6.5, 0.1, 15.5], attach: [5.5, -0.25, B.D / 2 - 0.1], color: '#5cff9a', r: 0.36 },
    { from: [8.2, 0.1, 14.8], attach: [7.0, -0.25, B.D / 2 - 0.1], color: '#5cff9a', r: 0.26 },
  ];
  const lines = LINES.map((l, i) => {
    const mat = new THREE.MeshStandardMaterial({ color: '#10141c', emissive: l.color, emissiveIntensity: 1.6, roughness: 0.4 });
    const h = makeHose({ attach: l.attach, r: l.r, coil: 0.6, seed: i * 1.7 + 0.5, mat });
    model.add(h.mesh);
    model.add(M(cyl(0.7, 0.3, 20), glow(l.color, 1.4), { at: [l.from[0], 0.15, l.from[2]], cast: false }), M(cyl(0.95, 0.12, 24), matte('#2a3050', 0.6), { at: [l.from[0], 0.06, l.from[2]], cast: false }));
    return { h, l };
  });

  // an engineer in front, pointing the lines out
  const eng = cast.add('eng', makeStickman({ costume: { kind: 'labcoat', shirt: '#8fb3d9', tie: '#3d4a66' }, hair: 'side', hairColor: '#4a3020', glasses: true }), { at: [1.8, 0, 4.9], yaw: -0.4, face: 'calm' });
  eng.at(CUT.s8 - 1).lookAt([0.2, 0.5, 3.6]);
  eng.at(W.cables - 0.3).point([-0.2, 0.3, 3.5], { hand: 'R', hold: 1.6 }).says(1.3);
  eng.at(W.flexible).lookAt([0, 0.4, 3.4], { dur: 0.8 }).after(0.8).lookAt([0.2, 1.6, 6.5], { dur: 2 }).face('smug');
  eng.at(W.stretched).nod(2);

  function update(t) {
    const psi = turnAt(t);
    bld.rotation.y = psi;
    under.update(psi);
    // the lines: short and tight at first; on "longer" they grow loops; on "flexible" they wave; then they pay out
    const grow = 1.04 + 1.0 * ease(seg(t, W.longer - 0.15, W.longer + 0.5));
    const flex = Math.sin(seg(t, W.flexible - 0.1, W.flexible + 0.7) * Math.PI);
    lines.forEach(({ h, l }, i) => {
      const from = [l.from[0], l.from[1] + 0.25 * flex * Math.sin(t * 9 + i), l.from[2]];
      h.update(bld, from, 0, B.LIFT, grow);
      h.mesh.material.emissiveIntensity = 1.3 + 1.2 * Math.exp(-Math.max(0, t - W.longer) * 2) * (t > W.longer ? 1 : 0);
    });
    cast.update(t);
  }
  update(CUT.s8);

  const shots = [
    { name: 'cutaway: longer and flexible, so they stretched', from: CUT.s8, to: CUT.s9, in: 'flash', mood: STAGE, shadow: 9, hazeD: 0.02,
      T: [CUT.s8, W.longer, W.flexible, W.stretched, CUT.s9],
      pos: [[2.6, 2.75, 9.4], [2.2, 2.5, 8.4], [1.96, 2.35, 7.8], [2.84, 2.9, 10.0], [3.16, 3.1, 10.8]],
      look: [[-0.2, 1.0, 2.4], [-0.2, 1.0, 2.4], [-0.2, 1.0, 2.4], [-0.2, 1.0, 2.4], [-0.2, 1.0, 2.4]],
      fov: [42, 40, 40, 44, 44], focus: [7.0, 6.0, 5.4, 7.6, 8.4], K: 60, pace: 'push', band: 0.05 },
  ];
  const labels = [
    ['MADE LONGER', { at: [-1.3, 1.0, 3.4], from: W.longer, to: CUT.s9 - 0.05, size: 0.05 }],
    ['FLEXIBLE', { at: [-0.2, 0.55, 3.6], from: W.flexible, to: CUT.s9 - 0.05, size: 0.05, rim: '#5cff9a' }],
  ];
  return { g, cast, shots, labels, update };
}
