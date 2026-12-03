// 059 place: the VILLAGE at dusk (flight 4, CUT.s4). An elder kneels by the fire in front of a boat-shaped house and tells
// three children the story: the statues walked. A little wooden moai in his hand rocks and steps across the ground on
// "walked". The camera pushes in on the little figure. Everything is a pure function of t.
import * as THREE from 'three';
import { matte, mapped, paint, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pebbles, tufts, rng, plankTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { fire, smoke } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { ELDER, KIDS, moai, gaitAt, walkRig, boatHouse, firePit, rock, bush, terrain, smooth, mergeGeometries, placed } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const DUSKY = sunAt(MOOD.DUSK, 100, 10);

export function buildVillage() {
  const g = new THREE.Group(), timed = [];
  const land = terrain([-60, -80, 60, 30], (x, z) => 0.02 * Math.max(0, -z - 8) ** 1.5 * smooth(8, 30, -z) + 0.3 * Math.sin(x * 0.2) * smooth(6, 20, Math.abs(x)), { n: 110, col: (x, z) => (Math.hypot(x, z) < 4 ? '#8a7a5a' : Math.sin(x * 0.3) + Math.cos(z * 0.2) > 0.5 ? '#7d9450' : '#6f8a46'), seed: 31 });
  g.add(land);
  // a mat of woven pandanus under the elder and the children
  const mat = M(new THREE.CircleGeometry(1.6, 28), mapped(plankTex('#c9a86a', 41, 14), 0.9), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.015, 0.2], scale: [1.3, 1, 1], cast: false });
  g.add(mat);
  // the houses behind, the fire, the stone chicken house and the earth oven
  g.add(at(boatHouse({ L: 9, w: 2.8, h: 2.2, seed: 3 }), -0.5, 0, -5.5));
  g.add(at(boatHouse({ L: 7, w: 2.4, h: 1.9, seed: 7 }), 8.5, 0, -9, -0.5));
  g.add(at(boatHouse({ L: 8, w: 2.6, h: 2.0, seed: 9 }), -10, 0, -11, 0.4));
  const pit = firePit(0.42, 5);
  g.add(at(pit, 1.45, 0, 0.9));
  const flame = fire({ at: [1.45, 0.1, 0.9], size: 0.55, drift: [0.15, -0.05], rise: 0.6, smokeLife: 3, seed: 3 });
  g.add(flame.g);
  timed.push((t) => flame.update(t));
  const glowLight = new THREE.PointLight('#ff9a4a', 6, 7, 1.6);
  glowLight.position.set(1.45, 0.7, 0.9);
  g.add(glowLight);
  timed.push((t) => { glowLight.intensity = 6 + 1.2 * Math.sin(t * 13) + 0.8 * Math.sin(t * 7.3); });
  const hareMoa = [], rr = rng(13);
  for (let i = 0; i < 26; i++) hareMoa.push(placed(new THREE.DodecahedronGeometry(0.26, 0), [-5.4 + (i % 13) * 0.42, 0.2 + Math.floor(i / 13) * 0.32, 1.8 + (rr() - 0.5) * 0.2], [rr(), rr(), rr()], [1.2, 0.8, 1.1]));
  g.add(M(mergeGeometries(hareMoa), new THREE.MeshStandardMaterial({ color: '#4a4650', roughness: 0.9, flatShading: true })));
  g.add(M(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), matte('#6a5a44', 1), { at: [4.6, 0, 2.6], scale: [1.0, 0.35, 0.8] }));
  for (let i = 0; i < 6; i++) g.add(at(rock(0.16, 40 + i, '#3a3640'), 4.6 + Math.cos(i) * 1.05, 0.08, 2.6 + Math.sin(i) * 0.85));
  // gourds, baskets, a tapa cloth on a frame, a woodpile, banana plants
  const gourd = (c) => G(M(lathe([[0, 0], [0.12, 0.03], [0.15, 0.12], [0.1, 0.22], [0.05, 0.28], [0.06, 0.36], [0, 0.37]], 16), paint(c, { roughness: 0.4 })));
  g.add(at(gourd('#c9a050'), -1.9, 0, -0.4), at(gourd('#a8803a'), -2.2, 0, -0.1), at(gourd('#d9b060'), 2.6, 0, -1.6));
  const basket = () => G(M(lathe([[0, 0], [0.2, 0.01], [0.24, 0.2], [0.23, 0.21], [0.19, 0.03], [0, 0.03]], 14), mapped(plankTex('#b8904a', 52, 10), 0.9)));
  g.add(at(basket(), -2.6, 0, 0.6), at(basket(), 2.9, 0, -0.9));
  const tapa = G(M(new THREE.PlaneGeometry(1.5, 1.1), mapped(plankTex('#efe2c4', 61, 3), 0.9, { side: THREE.DoubleSide }), { at: [0, 1.2, 0] }));
  for (const s of [1, -1]) tapa.add(M(cyl(0.035, 1.9, 6), matte('#5a3a26', 0.8), { at: [s * 0.8, 0.95, 0] }));
  tapa.add(M(cyl(0.03, 1.7, 6).rotateZ(Math.PI / 2), matte('#5a3a26', 0.8), { at: [0, 1.78, 0] }));
  g.add(at(tapa, -4.2, 0, -2.2, 0.5));
  const wood = [];
  for (let i = 0; i < 7; i++) wood.push(placed(cyl(0.06, 1.1, 7).rotateZ(Math.PI / 2), [0, 0.06 + Math.floor(i / 4) * 0.11, (i % 4) * 0.13], [0, (rr() - 0.5) * 0.2, 0]));
  g.add(at(M(mergeGeometries(wood), matte('#6a4a30', 0.9)), 3.2, 0, 0.2, 0.4));
  const banana = (s) => { const b = G(M(cyl(0.07, 1.6 * s, 7), matte('#7a8a4a', 0.8), { at: [0, 0.8 * s, 0] })); for (let i = 0; i < 6; i++) b.add(M(new THREE.PlaneGeometry(0.35 * s, 1.2 * s), matte(['#5a8a3a', '#6a9a44'][i % 2], 0.7, { side: THREE.DoubleSide }), { at: [Math.cos(i) * 0.4 * s, 1.6 * s, Math.sin(i) * 0.4 * s], rot: [0.9, i, 0] })); return b; };
  for (const [x, z, s] of [[-6.5, -2.5, 1.2], [-7.4, -1.2, 1.0], [6.2, -3.5, 1.3], [7.0, -2.4, 1.0], [-5.8, -4.2, 0.9]]) g.add(at(banana(s), x, 0, z, x));
  for (let i = 0; i < 10; i++) g.add(at(bush(0.6 + rr() * 0.5, 80 + i), (i % 2 ? -1 : 1) * (9 + rr() * 14), 0, -6 - rr() * 14));
  g.add(tufts([-14, -4, 14, 8], 1800, 33), pebbles([-3, -1, 3, 3], 300, 34));
  // far off on the dusk coast: a platform of moai against the sky
  for (let i = 0; i < 5; i++) g.add(at(moai({ h: 5, base: false, eyes: true, seed: 140 + i }), -18 + i * 2.4, 1.6 + 0.3, -46, 0));
  g.add(M(rbox(13, 1.8, 2.5, 0.1), matte('#4a4650', 0.9), { at: [-13.2, 0.9 + 0.3, -46] }));

  // ---- the elder, the children and the little moai ----
  const cast = makeCast(g, { ground: () => 0.015 });
  const elder = cast.add('elder', makeStickman(ELDER), { at: [0, 0, 0], yaw: 0.05, face: 'calm' });
  elder.at(-10).kneel();
  const kids = [
    cast.add('kid0', makeStickman(KIDS[0]), { at: [-1.15, 0, -0.25], yaw: 0.95, face: 'wide' }),
    cast.add('kid1', makeStickman(KIDS[1]), { at: [1.05, 0, -0.45], yaw: -1.0, face: 'calm' }),
    cast.add('kid2', makeStickman(KIDS[2]), { at: [-0.55, 0, -1.25], yaw: 0.45, face: 'wide' }),
  ];
  kids[0].at(-10).kneel();
  kids[1].at(-10).kneel();
  // the little wooden moai: it rocks and steps across in front of him (along +x), held by its head
  const toy = moai({ h: 0.34, base: true, seed: 151, stone: '#8a5a34' });
  const rig = walkRig(toy, { lean: 0.08 });
  rig.g.rotation.order = 'YXZ';
  const holder = new THREE.Group();
  holder.position.set(-0.32, 0.015, 0.55);
  holder.rotation.y = Math.PI / 2; // walking toward +x
  holder.add(rig.g);
  g.add(holder);
  holder.traverse((o) => { o.userData.floats = true; }); // (held in his hand: it lifts off one edge as it steps)
  const T0 = W.islanders2 - 0.1, TG = { P: 0.72, A: 0.2, Y: 0.36, hw: 0.068 };
  const toyState = (t) => { const tt = Math.max(0, Math.min(t, W.there + 0.2) - T0); const s = gaitAt(tt - TG.P / 4, TG); return { ...s, z: s.z - gaitAt(-TG.P / 4, TG).z }; };
  const headPt = (t) => { rig.set(toyState(t)); holder.updateMatrix(); const p = rig.toPlace([0, 0.36, -0.01]); const v = new THREE.Vector3(...p).applyMatrix4(holder.matrix); return [v.x, v.y, v.z]; };
  elder.at(-10).reach(headPt, { hand: 'R' });
  elder.at(-10).lookAt((t) => headPt(t), { dur: 100 });
  elder.at(T0 - 0.3).says(W.there + 0.3 - T0);
  elder.at(W.walked2).face('smug');
  for (const k of kids) k.at(-10).lookAt((t) => headPt(t), { dur: 100 });
  kids[2].at(W.walked2 + 0.1).face('smile');
  // embers
  const embers = smoke({ at: [1.45, 0.3, 0.9], rate: 6, life: 1.6, rise: 1.1, drift: [0.1, 0], size: [0.04, 0.02], color: ['#ffb04a', '#ff6a2a'], opacity: 0.9, soft: true, seed: 9 });
  g.add(embers.g);
  timed.push((t) => embers.update(t));

  const shots = [
    { name: 'village: the stories said the statues walked there', from: CUT.s4, to: CUT.s5, in: 'cut', mood: DUSKY, shadow: 14, pace: 'push',
      T: [CUT.s4, W.walked2, CUT.s5],
      pos: [[0.55, 1.45, 4.3], [0.35, 1.05, 2.75], [0.32, 1.0, 2.55]],
      look: [[0.0, 0.75, 0.0], [0.0, 0.55, 0.3], [0.0, 0.55, 0.35]],
      fov: [42, 38, 38], focusOn: [0, 0.6, 0.4], K: 70, band: 0.05 },
  ];
  const labels = [['THEY WALKED', { at: [0, 0.95, 0.6], from: W.walked2, to: CUT.s5 - 0.05, size: 0.055, rim: '#ffd25a' }]];

  return {
    g, cast, shots, labels,
    update(t) {
      rig.set(toyState(t));
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
