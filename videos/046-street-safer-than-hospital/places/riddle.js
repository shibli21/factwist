// 046 place: the RIDDLE. A dark showroom with a glossy floor: two toy dioramas on round plinths in one line of the lens,
// the STREET (near, left: a cobbled disc, a cart, a mother and her baby, a gas lamp) and WARD 1 (far, right: a parquet
// disc, two beds, a doctor), and a gold question mark turning above, between them. ONE flight (CUT.s6), a slow push.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { MOTHERS, STUDENTS, cobbleTex, handcart, baby, bed, gasLamp, questionMark } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = { ...MOOD.ROOM, sunDir: dir(30, 45), sun: '#fff0dc', sunI: 2.6, top: '#2a2840', hor: '#4a4060', gnd: '#141220', glow: 0.4, envI: 1.1, haze: '#1a1828', hazeD: 0.012, charTint: '#fff6e8', charShadow: [0.6, 0.6, 0.72], bloom: 0.85, exposure: 1.12, sat: 1.1 };
const NEAR = [-0.55, 0, 0.6], FAR = [0.75, 0, -3.6], Q = [0.1, 2.2, -1.6];
const S = 0.3; // diorama scale

export function buildRiddle() {
  const g = new THREE.Group(), timed = [];
  // the floor: dark glossy panels with a thin glowing grid
  g.add(M(new THREE.PlaneGeometry(60, 60), new THREE.MeshPhysicalMaterial({ color: '#1c1a2a', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  for (let i = -12; i <= 12; i++) {
    g.add(M(new THREE.PlaneGeometry(0.02, 40), glow('#3a4a8a', 1.4), { rot: [-Math.PI / 2, 0, 0], at: [i * 1.6, 0.003, -6], cast: false }));
    g.add(M(new THREE.PlaneGeometry(40, 0.02), glow('#3a4a8a', 1.4), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.003, -6 + i * 1.6], cast: false }));
  }
  g.add(M(new THREE.PlaneGeometry(60, 20), matte('#16142a', 0.8), { at: [0, 10, -16], cast: false }));
  // two plinths with brass rims
  const plinth = (p, top) => {
    const pl = G(M(cyl(1.0, 0.7, 40), paint('#22203a', { roughness: 0.2 }), { at: [0, 0.35, 0] }), M(new THREE.TorusGeometry(1.0, 0.03, 8, 48), brass(0.2), { at: [0, 0.7, 0], rot: [Math.PI / 2, 0, 0] }), M(new THREE.TorusGeometry(1.0, 0.03, 8, 48), brass(0.2), { at: [0, 0.02, 0], rot: [Math.PI / 2, 0, 0] }));
    pl.add(M(new THREE.CircleGeometry(0.97, 40), top, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.702, 0], cast: false }));
    pl.position.set(...p);
    g.add(pl);
    return pl;
  };
  const cob = cobbleTex(8); cob.repeat.set(3, 3);
  plinth(NEAR, new THREE.MeshPhysicalMaterial({ map: cob, roughness: 0.5, clearcoat: 0.3 }));
  const pq = F.parquetTex('#a87a48', 2); pq.repeat.set(2, 2);
  plinth(FAR, new THREE.MeshPhysicalMaterial({ map: pq, roughness: 0.3, clearcoat: 0.6 }));
  const TOP = 0.71;

  // the street diorama: a cart, a mother with her baby, a lamp, a wall
  const street = new THREE.Group();
  street.position.set(NEAR[0], TOP, NEAR[2]);
  street.scale.setScalar(S);
  g.add(street);
  street.add(at(handcart(9), 0.2, 0, 0.1, 0.4));
  street.add(at(gasLamp(true), -1.7, 0, -1.2));
  street.add(M(rbox(3.4, 2.2, 0.4, 0.05), matte('#e6c47a', 0.85), { at: [0, 1.1, -2.6] }), M(rbox(3.5, 0.2, 0.5, 0.04), matte('#f6ecd4', 0.7), { at: [0, 2.2, -2.6] }));
  const ward = new THREE.Group();
  ward.position.set(FAR[0], TOP, FAR[2]);
  ward.scale.setScalar(S);
  g.add(ward);
  for (const [x, z] of [[-1.2, -0.6], [1.2, -0.6]]) ward.add(at(bed({ seed: 4 + x }), x, 0, z));
  ward.add(M(rbox(3.6, 3.0, 0.3, 0.05), matte('#efe6cc', 0.85), { at: [0, 1.5, -2.2] }), M(rbox(3.6, 1.0, 0.32, 0.03), paint('#5f7f8a', { roughness: 0.4 }), { at: [0, 0.5, -2.18] }));
  ward.add(M(rbox(1.2, 0.3, 0.05, 0.02), matte('#f2e8cc', 0.6), { at: [0, 2.6, -2.0] }));

  // the little people (cast in each diorama's own group)
  const cs = makeCast(street, { ground: () => 0, contact: false });
  const m = cs.add('mom', makeStickman(MOTHERS[1]), { at: [0.1, 0, 0.2], yaw: 0.4, face: 'happy' });
  m.at(-5).sit({ seat: 0.82, feet: 0.55 });
  const bb = baby(); bb.position.set(0.32, 1.02, 0.64); bb.rotation.y = 0.7; street.add(bb);
  m.at(-5).reach([0.25, 1.04, 0.66], { hand: 'R' }).reach([0.42, 1.0, 0.56], { hand: 'L' });
  m.at(-5).lookAt(bb, { dur: 100 });
  const cw = makeCast(ward, { ground: () => 0, contact: false });
  const doc = cw.add('doc', makeStickman(STUDENTS[0]), { at: [0, 0, 0.9], yaw: 0.2, face: 'smug' });
  const m2 = cw.add('m2', makeStickman(MOTHERS[0]), { at: [-1.2, 0, -0.9], yaw: 0, face: 'worried' });
  m2.at(-5).sit({ seat: 0.74, feetY: 0.74, feet: 1.0 });
  doc.at(-5).lookAt(m2, { dur: 100 });

  // the question mark, turning slowly and bobbing above the line between them
  const qm = questionMark();
  qm.position.set(...Q);
  g.add(qm);
  timed.push((t) => { qm.rotation.y = 0.5 * Math.sin(t * 0.9) + 0.2; qm.position.y = Q[1] + 0.06 * Math.sin(t * 1.7); });
  // spot lamps on the plinths
  for (const [p, c] of [[NEAR, '#ffe2b8'], [FAR, '#dfe8ff']]) { const l = new THREE.PointLight(c, 10, 6, 2); l.position.set(p[0], 2.6, p[2] + 0.6); g.add(l); }
  const ql = new THREE.PointLight('#ffd27a', 8, 5, 2); ql.position.set(Q[0] + 0.6, Q[1] + 0.8, Q[2] + 1.2); g.add(ql);

  const shots = [
    { name: 'riddle: what did the first ward have that the street didn\'t?', from: CUT.s6, to: CUT.s7, in: 'push', mood: STAGE, shadow: 10, hazeD: 0.012, pace: 'push',
      T: [CUT.s6, W.riddle + 0.2, W.have, CUT.s7],
      pos: [[0.15, 2.9, 6.4], [0.12, 2.75, 5.2], [0.1, 2.6, 4.4], [0.1, 2.55, 4.1]],
      look: [[0.1, 1.55, -1.4], [0.1, 1.65, -1.5], [0.12, 1.6, -1.6], [0.12, 1.6, -1.6]],
      fov: [46, 46, 48, 48], focusOn: [0.1, 1.6, -1.2], K: 40, band: 0.03 },
  ];
  const labels = [
    ['WARD 1', { at: [FAR[0] + 0.3, 1.9, FAR[2]], from: W.firstward, to: CUT.s7 - 0.05, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['STREET', { at: [NEAR[0] - 0.25, 1.75, NEAR[2]], from: W.street3, to: CUT.s7 - 0.05, size: 0.05, icon: 'tick', rim: '#49d67c' }],
  ];
  return {
    g, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cs.update(t);
      cw.update(t);
    },
  };
}
