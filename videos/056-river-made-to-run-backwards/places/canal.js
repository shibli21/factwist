// 056 place: the OLD CANAL, 1871 (CUT.s3). A narrow stone-lined canal runs away from the camera (west, -x). The near
// stretch is pumped dry behind a timber dam: three diggers deepen its floor with picks and a shovel. Beyond the dam the
// water carries glowing flow arrows:
//   "In 1871, engineers deepened an old canal"   the diggers swing; 1871
//   "to turn the river around"                     the camera rises over them and the dam; the arrows swing round, west
//   "It worked for one season"                     ONE SEASON
//   "Then the river slid back"                     the arrows swing back east (toward the lake)
//   near   the diggers in the dry stretch, a wheelbarrow, spoil heaps on the banks
//   middle the timber dam, the water, a canal boat with its boatman
//   far    the canal running to a stone bridge, trees and farmland
// Space: the banks' top at y = 0, the water beyond the dam at y = WL, the dry floor at y = FLOOR; the canal is
// z = -HW..HW. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, iron, steel } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, crate, pebbles, tufts, tree, signTex, rng, plankTex, forestHill, grassTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { DIGGERS, brickTex, earthTex, arrowGeo, pick, PICK_GRIP, shovel, SHOVEL_GRIP, wheelbarrow, spoilHeap, fence, barrel, rod } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const HW = 7, WL = -0.8, FLOOR = -3, DRY = 30;
const SUN = { ...sunAt(MOOD.GOLDEN, 70, 30), hazeD: 0.007 };
// the arrows: +1 east (toward the camera, the lake), -1 west. They turn west on "turn", back east on "slid".
const A1 = W.turn, A2 = W.slid - 0.05, AD = 0.6;
const flowAt = (t) => 1 - 2 * ease((t - A1) / AD) + 2 * ease((t - A2) / AD);

export function buildCanal() {
  const g = new THREE.Group(), timed = [];

  // ---- the water beyond the dam ----
  const sea = makeSea({ size: 600, color: '#3f6a5e', swell: 40, ripple: 6, chop: 0.35, patches: 0.05, rough: 0.25 });
  sea.mesh.position.set(-300, WL, 0);
  g.add(sea.mesh);
  timed.push((t) => sea.update(t));
  // ---- the banks, the stone walls, the bed and the dry stretch ----
  const grass = grassTex(4, '#7a8e4a', [60, 40]);
  for (const s of [-1, 1]) {
    g.add(M(new THREE.BoxGeometry(400, 4, 200), matte('#6a5a44', 1), { at: [-140, -2, s * (HW + 100)] }));
    g.add(M(new THREE.PlaneGeometry(400, 200), mapped(grass, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [-140, 0.01, s * (HW + 100)], cast: false }));
    const st = brickTex('#9a948a', 7 + (s > 0 ? 1 : 0), 6, { mortar: '#5e5852' }); st.repeat.set(400 / 3, 1.4);
    g.add(M(new THREE.PlaneGeometry(400, 4), new THREE.MeshStandardMaterial({ map: st, roughness: 0.85 }), { at: [-140, -2, s * (HW - 0.005)], rot: [0, s > 0 ? Math.PI : 0, 0], cast: false }));
    g.add(M(rbox(400, 0.2, 0.6, 0.05), matte('#c9c2b4', 0.75), { at: [-140, 0.08, s * (HW + 0.3)] }));
    g.add(M(new THREE.PlaneGeometry(330, 0.4), matte('#3f5a3a', 0.9), { at: [-165, WL + 0.12, s * (HW - 0.01)], rot: [0, s > 0 ? Math.PI : 0, 0], cast: false }));
  }
  // the bed under the water, the dry floor (mud, puddles, picked lumps), the earth end of the dry stretch
  g.add(M(new THREE.BoxGeometry(400, 1, 2 * HW), matte('#4a3a2a', 1), { at: [-200, FLOOR - 0.7, 0] }));
  const mud = earthTex('#7a5e40', 3, { grit: '#5a4430', n: 600 }); mud.repeat.set(4, 2);
  g.add(M(new THREE.PlaneGeometry(DRY, 2 * HW), mapped(mud, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [DRY / 2, FLOOR, 0], cast: false }));
  for (const [x, z, s] of [[5, -3.5, 1.2], [18, 4, 1.6], [24, -4.6, 1.0]]) g.add(M(new THREE.CircleGeometry(s, 24), new THREE.MeshPhysicalMaterial({ color: '#5a6066', roughness: 0.05, clearcoat: 1 }), { rot: [-Math.PI / 2, 0, 0], at: [x, FLOOR + 0.012, z], scale: [1.5, 1, 1], cast: false }));
  g.add(at(G(pebbles([1, -HW + 0.5, DRY - 1, HW - 0.5], 500, 4, ['#6a5a4a', '#8a7a6a', '#5a4a3a', '#9a8a7a'])), 0, FLOOR, 0));
  g.add(M(new THREE.BoxGeometry(40, 4, 2 * HW), mapped(earthTex('#8a6a48', 5), 0.95), { at: [DRY + 20, -2, 0] }));
  // the timber dam across the canal at x = 0
  const plank = mapped(plankTex('#6a4a30', 14, 10, [1, 3]), 0.8);
  g.add(M(new THREE.BoxGeometry(0.6, 3.6, 2 * HW), plank, { at: [0, FLOOR + 1.6, 0] }));
  for (let z = -HW + 0.5; z < HW; z += 1.6) g.add(M(rbox(0.36, 4.2, 0.36, 0.04), matte('#4a3424', 0.85), { at: [0.48, FLOOR + 2.0, z] }));
  for (const y of [FLOOR + 0.6, FLOOR + 2.0, FLOOR + 3.3]) g.add(M(rbox(0.28, 0.24, 2 * HW, 0.03), iron(0.4), { at: [0.36, y, 0] }));
  g.add(M(rbox(1.4, 0.15, 2 * HW + 1.2, 0.03), mapped(plankTex('#8a6a48', 5, 8, [1, 3]), 0.8), { at: [0, 0.65, 0] }));
  // water seeping through the planks: thin glossy streaks
  for (const z of [-4.2, -0.8, 2.6, 5.1]) g.add(M(new THREE.PlaneGeometry(0.12, 2.4), new THREE.MeshPhysicalMaterial({ color: '#8ab4c4', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.6 }), { at: [0.31, FLOOR + 1.2, z], rot: [0, Math.PI / 2, 0], cast: false }));
  // a plank ramp from the floor up to the north bank, a ladder on the south wall
  const ramp = M(new THREE.BoxGeometry(9.4, 0.1, 1.0), mapped(plankTex('#9a7a52', 9, 3, [3, 1]), 0.8), { at: [22, FLOOR / 2 + 0.05, HW - 1.0], rot: [0, 0, Math.atan2(-FLOOR, 9)] });
  g.add(ramp);
  ramp.userData.floats = true; // (leaning on the bank)

  // ---- dressing: spoil heaps, barrows, tools, barrels, fences, a lock-keeper's hut, trees ----
  g.add(at(spoilHeap(5, 1.6, '#8a6a44', 1), 14, 0, HW + 4), at(spoilHeap(4, 1.2, '#7a5a3a', 2), 4, 0, -HW - 4), at(spoilHeap(6, 1.8, '#8a6a44', 3), 26, 0, -HW - 5));
  g.add(at(wheelbarrow(), 16, FLOOR, -3.6, -1.2), at(wheelbarrow('#6a5038'), 8, 0, HW + 2.4, 0.4));
  const pk = pick(); pk.rotation.set(0, 0, Math.PI / 2 - 0.2); g.add(at(pk, 19, FLOOR + 0.06, 1.8, 0.6));
  g.add(at(barrel(1, 5), 4, 0, HW + 2), at(barrel(1, 6), 4.7, 0, HW + 2.6), at(crate(0.7, 3), 6, 0, -HW - 2, 0.3));
  g.add(at(fence(30, 2), -16, 0, HW + 13), at(fence(30, 3), -16, 0, -HW - 13));
  const hut = G(M(rbox(4, 2.8, 3.4, 0.05), mapped(brickTex('#a8633e', 12, 8), 0.8), { at: [0, 1.4, 0] }), M(new THREE.CylinderGeometry(0.1, 3.0, 1.6, 4, 1), matte('#5a4a56', 0.6), { at: [0, 3.6, 0], rot: [0, Math.PI / 4, 0], scale: [1.1, 1, 0.9] }), M(rbox(0.9, 1.8, 0.1, 0.02), paint('#3f5a4c'), { at: [0, 0.9, 1.72] }), M(new THREE.PlaneGeometry(2.6, 0.6), mapped(signTex(['I & M CANAL'], { w: 512, h: 112 }), 0.6), { at: [0, 2.3, 1.72], cast: false }));
  g.add(at(hut, -12, 0, -HW - 6, 0.2));
  const tr = rng(17);
  for (let i = 0; i < 26; i++) { const s = tr() < 0.5 ? -1 : 1; g.add(at(tree(6 + tr() * 4, 30 + i, ['#6f8a4a', '#86994f', '#c9a040', '#b8742a'].slice(i % 2, i % 2 + 3)), -20 - tr() * 160, 0, s * (HW + 9 + tr() * 18))); }
  g.add(tufts([-120, HW + 1, 40, HW + 30], 1800, 5), tufts([-120, -HW - 30, 40, -HW - 1], 1800, 6));
  g.add(at(forestHill({ w: 500, h: 22, d: 90, trees: 2200, seed: 3, size: 1.3 }), -330, -4, 0, Math.PI / 2));
  // a stone road bridge over the canal far off
  const bst = brickTex('#b0a898', 21, 8, { mortar: '#6a645e' }); bst.repeat.set(4, 1);
  const bridge = new THREE.Group();
  bridge.add(M(new THREE.BoxGeometry(5, 2.4, 2 * HW + 8), new THREE.MeshStandardMaterial({ map: bst, roughness: 0.85 }), { at: [0, 2.0, 0] }));
  bridge.add(M(new THREE.CylinderGeometry(HW - 0.6, HW - 0.6, 5.2, 24, 1, false, Math.PI / 2, Math.PI), matte('#2a2424', 1), { at: [0, 0.6, 0], rot: [0, 0, Math.PI / 2], scale: [1, 1, 0.45] }));
  bridge.add(M(rbox(5.4, 0.8, 2 * HW + 8.4, 0.05), matte('#c9c2b4', 0.8), { at: [0, 3.5, 0] }));
  g.add(at(bridge, -110, 0, 0));

  // ---- a canal boat and its boatman, drifting west on the water ----
  const boat = new THREE.Group();
  boat.add(M(rbox(10, 1.1, 2.6, 0.4), paint('#3f6a4a', { roughness: 0.35 }), { at: [0, 0.2, 0] }), M(rbox(10.2, 0.16, 2.7, 0.05), paint('#d9a640'), { at: [0, 0.78, 0] }));
  boat.add(M(rbox(3, 1.3, 2.0, 0.08), paint('#e9dcc0', { roughness: 0.45 }), { at: [-2.4, 1.4, 0] }), M(rbox(3.3, 0.12, 2.3, 0.03), paint('#8a3a2a'), { at: [-2.4, 2.1, 0] }));
  for (let i = 0; i < 3; i++) boat.add(M(new THREE.SphereGeometry(0.7, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), matte('#c9a868', 0.9), { at: [1 + i * 1.4, 0.8, 0], scale: [1, 0.5, 1.1] }));
  boat.add(M(rbox(1.4, 0.08, 0.1, 0.02), matte('#6a4a30'), { at: [-5.4, 1.0, 0] }));
  boat.add(M(new THREE.PlaneGeometry(3, 0.42), mapped(signTex(['MORRIS'], { w: 512, h: 72, bg: null, fg: '#f2d48a', border: null }), 0.4, { transparent: true }), { at: [2, 0.4, 1.32], cast: false }));
  boat.userData.floats = true;
  g.add(boat);
  const boatX = (t) => -26 - 0.9 * (t - CUT.s3);
  timed.push((t) => { const b = bob(t, 5, 0.25); boat.position.set(boatX(t), WL + b.y, 3.2); boat.rotation.set(b.roll, Math.PI, b.pitch); });

  // ---- flow arrows on the water ----
  const AG = arrowGeo(2.0, 1.7, 0.5), arrows = [], SPAN = 90;
  for (let i = 0; i < 12; i++) {
    const m = M(AG, new THREE.MeshBasicMaterial({ color: new THREE.Color('#bff4ff').multiplyScalar(1.4), transparent: true, opacity: 0.8, depthWrite: false }), { cast: false });
    m.renderOrder = 3;
    m.userData.floats = true;
    g.add(m);
    arrows.push({ m, x0: (i * SPAN) / 12, z: (i % 2 ? 1 : -1) * 2.6 });
  }
  // distance drifted: the integral of the flow (pure function of t)
  const S = (t) => { let s = 0; const n = 40, a = CUT.s3 - 1; for (let i = 0; i < n; i++) { const u = a + ((t - a) * (i + 0.5)) / n; s += flowAt(u); } return (s * (t - a)) / n * 1.4; };
  timed.push((t) => {
    const s = S(t), f = flowAt(t), yaw = Math.PI * (1 - f) / 2; // f = 1: +x (0), f = -1: -x (pi)
    for (const a of arrows) {
      const xx = -2 - SPAN + ((((a.x0 + s) % SPAN) + SPAN) % SPAN);
      const edge = Math.min(1, (-2 - xx) / 6, (xx - (-2 - SPAN)) / 6);
      a.m.position.set(xx, WL + 0.05, a.z);
      a.m.rotation.y = yaw;
      a.m.material.opacity = 0.85 * Math.max(0, edge);
      a.m.visible = edge > 0.01;
    }
  });

  // ---- the people ----
  const cast = makeCast(g, { ground: (x, z) => (x > 0.5 && x < DRY && Math.abs(z) < HW ? FLOOR : 0) });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const D = [[11.4, -1.4, 1.75], [12.6, 1.0, 1.45], [9.0, 3.0, 1.9]]; // x, z, yaw (facing the camera, +x)
  const diggers = D.map(([x, z, yaw], i) => add('digger' + i, DIGGERS[i], { at: [x, FLOOR, z], yaw, face: 'calm' }));
  const p0 = pick(), p1 = pick(), sh = shovel();
  for (const p of [p0, p1, sh]) { p.userData.floats = true; g.add(p); }
  diggers[0].at(-10).hold(p0, { hand: 'R', grip: PICK_GRIP, carry: [0.4, -0.5, 0.4] });
  diggers[1].at(-10).hold(p1, { hand: 'R', grip: PICK_GRIP, carry: [0.4, -0.5, 0.4] });
  diggers[2].at(-10).hold(sh, { hand: 'R', grip: SHOVEL_GRIP, carry: [0.4, -0.55, 0.35] });
  const fwd = ([x, z, yaw], d, y) => [x + Math.sin(yaw) * d, FLOOR + y, z + Math.cos(yaw) * d];
  const hit0 = fwd(D[0], 0.7, 0.55), hit1 = fwd(D[1], 0.7, 0.55), dig2 = fwd(D[2], 0.55, 0.9);
  const T0 = [11.2, 12.1, 13.0, 13.9, 14.8, 15.7, 16.6, 17.5], T1 = [11.6, 12.55, 13.45, 14.35, 15.25, 16.15, 17.05];
  for (const s of T0) diggers[0].at(s - 0.55).swing(hit0, { at: s, wind: 0.42, both: true, hand: 'R', after: 0.3, lift: 1.0 });
  for (const s of T1) diggers[1].at(s - 0.55).swing(hit1, { at: s, wind: 0.42, both: true, hand: 'R', after: 0.3, lift: 1.0 });
  for (const s of [11.4, 12.5, 13.6, 14.7, 15.8, 16.9]) diggers[2].at(s - 0.5).swing(dig2, { at: s, wind: 0.36, both: true, hand: 'R', after: 0.3 });
  diggers[0].at(W.engineers).face('happy');
  diggers[1].at(-1).lookAt([19, 0.5, 3.4], { dur: 30 });
  diggers[2].at(W.deepened).face('smug');
  // dust and chips flying where the picks strike
  const chips = puffs();
  g.add(chips.g);
  for (const e of cast.events()) if (e.kind === 'hit') chips.burst(e.t, [e.pos[0], FLOOR + 0.1, e.pos[2]], { count: 4, size: 0.3, color: '#9a7a5a', life: 0.6, spread: 0.3, rise: 0.4, opacity: 0.45, seed: Math.round(e.t * 100) });
  timed.push((t) => chips.update(t));

  const shots = [
    { name: 'canal: 1871, the diggers deepen the old canal; the river turns for one season, then slides back', from: CUT.s3, to: CUT.s4, in: 'cut', mood: SUN, shadow: 30, pace: 'push',
      T: [CUT.s3, W.canal, W.one, W.slid, CUT.s4],
      pos: [[21.5, 0.9, 3.4], [13.5, 2.6, 2.6], [3.5, 4.0, 1.6], [-5, 4.2, 1.2], [-7, 4.2, 1.1]],
      look: [[10.6, -1.9, 0.7], [-12, 1.2, 0.4], [-45, -1.0, 0], [-60, -1.2, 0], [-62, -1.2, 0]],
      fov: [46, 38, 36, 36, 36], focus: [11, 20, 40, 50, 50], K: [45, 35, 30, 30, 30], band: 0.03 },
  ];
  const labels = [
    ['1871', { at: [11, 0.6, 0.4], from: W.y1871, to: W.turn - 0.1, size: 0.06 }],
    ['ONE SEASON', { at: [-34, 1.6, 0], from: W.one - 0.05, to: W.slid - 0.1, size: 0.05, icon: 'tick', rim: '#49d67c' }],
    ['SLID BACK', { at: [-34, 1.6, 0], from: W.slid, to: CUT.s4 - 0.05, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) { for (const f of timed) f(t); cast.update(t); },
  };
}
