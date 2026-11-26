// 025 place: the RIVERBANK under a stone bridge, where the unexploded mine was dug out. One visit:
//   flight 4 (CUT.s4)  two sappers kneel by the pit at the bridge's foot; one lifts the lid of the steel case: a radio
//                      receiver inside (valves, a coil, three tuned reeds, batteries); they look up, uneasy; the camera
//                      rises over the bridge to a far ridge where a mast sends out red rings: somewhere they can't see
// Local space: the river runs along x (water at y = WY, banks at |z| = 7.5), the bridge along z at x = 0, its deck
// about y = 3; the pit on the near bank at x = 3.5, z = 10. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex, glass } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, crate, sandbags, drum, pebbles, tufts, forestHill, tree, grassTex, scatter, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { archBridge, water, radioMine, rubberBag, rings, bicycle, SAPPER, SAPPER2 } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 12, 26);
const WY = -0.8, BANK = 7.5, DECK = 2.6;
const CASE = [3.5, 0.02, 10.0];
const LID_T = W.found - 0.05; // the lid comes up
const MAST = [-24, 60, -190]; // the far transmitter on the ridge

export function buildRiver() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const r = rng(52);

  // ---- ground: two banks, the slopes down to the water, the river ----
  const grass = (seed) => mapped(grassTex(seed, '#6f8a4a', [50, 18]), 1);
  g.add(M(new THREE.PlaneGeometry(200, 60), grass(3), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, BANK + 30], cast: false }));
  g.add(M(new THREE.PlaneGeometry(200, 120), grass(4), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, -BANK - 60], cast: false }));
  const th = Math.atan2(-WY + 0.1, 1.6), sl = Math.hypot(-WY + 0.1, 1.6);
  const mud = matte('#7a6a52', 0.95);
  g.add(M(new THREE.PlaneGeometry(200, sl), mud, { rot: [-Math.PI / 2 - th, 0, 0], at: [0, (WY - 0.1) / 2, BANK - 0.8], cast: false }));
  g.add(M(new THREE.PlaneGeometry(200, sl), mud, { rot: [-Math.PI / 2 + th, 0, 0], at: [0, (WY - 0.1) / 2, -BANK + 0.8], cast: false }));
  const wat = water(200, 2 * BANK, { color: '#5a7a88', seed: 8 });
  wat.position.set(0, WY, 0);
  g.add(wat);
  g.add(tufts([-40, BANK + 0.2, 40, 30], 9000, 3, (x, z) => !(Math.abs(x) < 3.8 && z > 12.5) && Math.hypot(x - CASE[0], z - CASE[2]) > 1.6 && !(x > 2.5 && x < 8 && z > 10.5 && z < 17)), tufts([-60, -40, 60, -BANK - 0.2], 9000, 4));
  g.add(pebbles([-20, BANK - 1.6, 20, BANK + 3], 1800, 5, ['#6b6672', '#8a8278', '#5a5562', '#9a9084']));
  // reeds along the water's edge
  const reedGeo = cyl(0.012, 1.2, 4);
  reedGeo.translate(0, 0.6, 0);
  const reedMat = new THREE.MeshStandardMaterial({ roughness: 0.9 });
  for (const side of [1, -1]) g.add(scatter(reedGeo, reedMat, 900, (i, d) => {
    const x = (r() - 0.5) * 70; if (Math.abs(x) < 3) return false;
    d.position.set(x, WY + 0.05, side * (BANK - 1.5 + r() * 0.9));
    d.rotation.set((r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3);
    d.scale.set(1, 0.6 + r() * 0.8, 1);
  }, { colors: ['#8a9a50', '#a3a45a', '#6f8040', '#b8a868'] }));
  // stones at the water line
  for (let i = 0; i < 40; i++) { const x = (r() - 0.5) * 40, s = 0.15 + r() * 0.35; g.add(M(new THREE.IcosahedronGeometry(s, 0), matte(['#7d7884', '#6b6672', '#8a8590'][i % 3], 0.9), { at: [x, WY + s * 0.3, (i % 2 ? 1 : -1) * (BANK - 1.7 + r() * 0.5)], rot: [r() * 6, r() * 6, r() * 6] })); }

  // ---- the bridge: two stone arches on the river, earth ramps up to it on each bank ----
  const br = archBridge({ x0: -13, x1: 13, wd: 5, wy: WY - DECK, arches: 2, seed: 21, lamps: false });
  br.rotation.y = Math.PI / 2;
  br.position.y = DECK;
  g.add(br);
  const ramp = new THREE.Shape();
  ramp.moveTo(12.9, 0); ramp.lineTo(12.9, DECK + 0.36); ramp.lineTo(16, DECK + 0.36); ramp.lineTo(28, 0); ramp.closePath();
  const rg = new THREE.ExtrudeGeometry(ramp, { depth: 6, bevelEnabled: false });
  rg.rotateY(-Math.PI / 2);
  rg.translate(3, 0, 0);
  for (const s of [1, -1]) { const m = M(rg, matte('#7a6e5a', 0.95, { side: THREE.DoubleSide })); m.scale.z = s; g.add(m); }
  // a bicycle on the deck, a sentry box, telegraph poles along the road
  g.add(at(bicycle('#2f5a8a'), 1.9, DECK + 0.36, -3, Math.PI / 2));
  const box = G(M(rbox(1.2, 2.3, 1.2, 0.04), F.wood(F.PINE, 61), { at: [0, 1.15, 0] }), M(rbox(1.5, 0.12, 1.5, 0.03), paint('#4f6a5e', { roughness: 0.4 }), { at: [0, 2.36, 0] }), M(new THREE.PlaneGeometry(0.7, 1.6), matte('#2a2026', 0.8), { at: [0, 1.0, 0.61], cast: false }));
  g.add(at(box, -4.5, 0, 16, Math.PI * 0.9));
  for (let i = 0; i < 5; i++) { const z = 20 + i * 14; g.add(M(cyl(0.09, 7, 8, 0.06), matte('#5a4638', 0.9), { at: [-4.2, 3.5, z] }), M(rbox(1.3, 0.09, 0.09, 0.01), matte('#5a4638', 0.9), { at: [-4.2, 6.4, z] })); }

  // ---- the pit at the bridge foot: earth, the charge's crates under a tarp, tools, the case on a ground sheet ----
  g.add(M(new THREE.CircleGeometry(1.5, 28), matte('#4a3c2e', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [2.1, 0.01, 10.6], cast: false }));
  const mound = new THREE.Group();
  for (let i = 0; i < 7; i++) mound.add(M(new THREE.SphereGeometry(0.5 + r() * 0.3, 12, 8), matte(['#6a5440', '#5d4a38', '#7a6450'][i % 3], 0.95), { at: [(r() - 0.5) * 1.6, 0.05, (r() - 0.5) * 0.8], scale: [1, 0.42, 1] }));
  g.add(at(mound, 1.2, 0, 12.6, 0.3));
  g.add(at(crate(0.6, 61), 1.6, -0.25, 10.3, 0.2), at(crate(0.6, 62), 2.3, -0.25, 10.5, -0.1), at(crate(0.6, 63), 2.0, 0.3, 10.4, 0.4));
  const tarp = M(new THREE.PlaneGeometry(1.8, 1.4, 10, 8), new THREE.MeshStandardMaterial({ color: '#5f6648', roughness: 0.9, side: THREE.DoubleSide }), { rot: [-Math.PI / 2, 0, 0.4] });
  const tp = tarp.geometry.attributes.position;
  for (let i = 0; i < tp.count; i++) tp.setZ(i, 0.6 * Math.max(0, 1 - Math.hypot(tp.getX(i) / 0.9, tp.getY(i) / 0.7)) + 0.03 * Math.sin(tp.getX(i) * 9));
  tarp.geometry.computeVertexNormals();
  at(tarp, 1.0, 0.05, 10.0);
  tarp.rotation.x = -Math.PI / 2;
  g.add(tarp);
  // ground sheet, rubber bag, the case
  g.add(M(new THREE.PlaneGeometry(1.6, 1.3), matte('#c9b48a', 0.9), { rot: [-Math.PI / 2, 0, 0.15], at: [CASE[0], 0.012, CASE[2]], cast: false }));
  const bag = rubberBag(5);
  at(bag, CASE[0] - 0.15, 0.03, CASE[2] + 0.05);
  bag.rotation.x = -Math.PI / 2;
  g.add(bag);
  const mine = radioMine({ lidOpen: 0 });
  mine.scale.setScalar(1.3);
  at(mine, CASE[0], CASE[1], CASE[2], Math.PI / 2);
  g.add(mine);
  const { lid, valveMats, reeds } = mine.userData;
  // a marker on the lid's front edge for the sapper's hand
  const lidEdge = new THREE.Object3D();
  lidEdge.position.set(0, 0.03, mine.userData.D - 0.02);
  lid.add(lidEdge);
  // tools: a shovel in the earth, a pick, a lantern, a toolbox, a spool of wire, a field telephone
  const shovel = G(M(cyl(0.02, 1.1, 8), F.wood(F.PINE, 64), { at: [0, 0.55, 0] }), M(rbox(0.12, 0.04, 0.03, 0.01), F.wood(F.PINE, 64), { at: [0, 1.1, 0] }), M(rbox(0.24, 0.3, 0.02, 0.02), steel(0.4), { at: [0, -0.1, 0] }));
  shovel.rotation.z = 0.25;
  g.add(at(shovel, 0.7, 0.2, 12.4, 0.5));
  const pick = G(M(cyl(0.022, 0.9, 8), F.wood(F.OAK, 65), { at: [0, 0.45, 0] }), M(new THREE.TorusGeometry(0.32, 0.025, 6, 16, 1.6), iron(0.4), { at: [0, 0.9, 0], rot: [0, 0, 0.8] }));
  pick.rotation.z = -1.25;
  g.add(at(pick, 5.2, 0.05, 9.0, 0.9));
  const lantern = G(M(cyl(0.09, 0.03, 14), iron(0.4), { at: [0, 0.015, 0] }), M(cyl(0.07, 0.18, 14), glass('#fff2c8', 0.4), { at: [0, 0.12, 0] }), M(new THREE.SphereGeometry(0.03, 10, 8), glow('#ffcf7a', 3), { at: [0, 0.12, 0], cast: false }), M(new THREE.ConeGeometry(0.09, 0.08, 14), iron(0.4), { at: [0, 0.25, 0] }), M(new THREE.TorusGeometry(0.06, 0.008, 6, 14, Math.PI), steel(0.3), { at: [0, 0.3, 0] }));
  g.add(at(lantern, 4.6, 0.02, 10.9));
  const tbx = G(M(rbox(0.5, 0.22, 0.24, 0.02), paint('#b3262a', { roughness: 0.35 }), { at: [0, 0.11, 0] }), M(pipe2(), steel(0.25), { at: [0, 0.22, 0] }));
  g.add(at(tbx, 2.6, 0, 9.0, 0.3));
  const spool = G(M(cyl(0.18, 0.03, 18), F.wood(F.PINE, 66), { at: [0, 0.18, -0.1], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.18, 0.03, 18), F.wood(F.PINE, 66), { at: [0, 0.18, 0.1], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.12, 0.18, 18), copper(), { at: [0, 0.18, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(at(spool, 5.0, 0, 11.6, 0.7));
  g.add(at(F.telephone(), 4.9, 0.36, 12.3, -0.6), at(crate(0.36, 67), 4.9, 0, 12.3, 0.1));
  g.add(at(sandbags(5, 2, 8), 6.4, 0, 10.5, 1.2), at(drum('#4f6a3a', 0.8, 0.26), 6.8, 0, 12.4));
  // a rowing boat pulled up in the reeds
  const boat = new THREE.Group();
  const hull = new THREE.Shape();
  hull.moveTo(-1.6, 0.2); hull.quadraticCurveTo(-1.2, -0.35, 0, -0.38); hull.quadraticCurveTo(1.3, -0.35, 1.7, 0.25); hull.lineTo(-1.6, 0.25); hull.closePath();
  const hg = new THREE.ExtrudeGeometry(hull, { depth: 1.0, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 });
  hg.translate(0, 0, -0.5);
  boat.add(M(hg, paint('#2f5a8a', { roughness: 0.4 })), M(rbox(3.2, 0.06, 0.9, 0.02), F.wood(F.PINE, 67), { at: [0, 0.2, 0] }), M(rbox(0.25, 0.04, 0.95, 0.01), F.wood(F.OAK, 68), { at: [0.2, 0.28, 0] }));
  boat.rotation.z = 0.12;
  g.add(at(boat, 9.5, WY + 0.3, BANK - 1.2, 0.2));
  // trees on the near bank and the far bank; forested hills; the far ridge with the mast
  for (const [x, z, s] of [[11, 13, 1.1], [-9, 12, 1.0], [14, 19, 1.2], [-14, -11, 1.1], [9, -12, 0.9], [-8, 22, 1.0], [18, -14, 1.2]]) g.add(at(tree(7 * s, Math.round(x * 7 + z)), x, 0, z));
  const hill = forestHill({ w: 240, h: 8, d: 70, trees: 9000, seed: 2, size: 0.5 });
  at(hill, 0, 0, -75);
  g.add(hill);
  const ridge = forestHill({ w: 420, h: 30, d: 120, trees: 9000, seed: 9, size: 1.0 });
  at(ridge, -20, 0, -200);
  g.add(ridge);
  const mast = new THREE.Group();
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; mast.add(M(cyl(0.18, 26, 6, 0.06), iron(0.4), { at: [Math.cos(a) * 1.2, 13, Math.sin(a) * 1.2], rot: [Math.sin(a) * 0.045, 0, -Math.cos(a) * 0.045] })); }
  for (let k = 0; k < 9; k++) mast.add(M(new THREE.TorusGeometry(1.2 - k * 0.11, 0.06, 4, 3), iron(0.4), { at: [0, 2 + k * 2.8, 0], rot: [Math.PI / 2, 0, 0] }));
  mast.add(M(new THREE.SphereGeometry(0.9, 12, 8), glow('#ff4a3a', 3), { at: [0, 26.5, 0], cast: false }));
  at(mast, MAST[0], MAST[1] - 26.5, MAST[2]);
  g.add(mast);
  const rr = rings({ at: MAST, from: W.danger - 0.2, every: 0.55, life: 2.6, r0: 1.5, r1: 34, color: '#ff5a3a', count: 6 });
  g.add(rr.g);

  // ---- the sappers ----
  const s1 = add('s1', SAPPER, { at: [CASE[0], 0, CASE[2] - 0.7], yaw: 0, face: 'calm' });
  const s2 = add('s2', SAPPER2, { at: [CASE[0] + 1.15, 0, CASE[2] - 0.35], yaw: -0.6, face: 'calm' });
  s1.at(-10).kneel({ at: [CASE[0], 0, CASE[2] - 0.7], yaw: 0 });
  s1.at(CUT.s4 - 0.5).lookAt(() => [CASE[0], 0.6, CASE[2] + 0.4], { dur: 3.6 });
  s1.at(LID_T - 0.4).reach(lidEdge, { hand: 'L', hold: 1.0 });
  s1.at(W.exploded).lookAt([CASE[0] + 1.6, 1.4, CASE[2] + 3.2], { dur: 1.1 }).face('wide');
  s1.at(W.radioInside - 0.15).point(() => [CASE[0], 0.35, CASE[2]], { hand: 'R', hold: 1.0 }).lookAt(() => [CASE[0], 0.3, CASE[2]], { dur: 1.0 });
  s1.at(W.danger).lookAt([CASE[0] - 2.5, 3.5, CASE[2] + 3], { dur: 3 }).face('worried');
  s2.at(-10).handsOnHips();
  s2.at(CUT.s4 - 0.5).lookAt(() => [CASE[0], 0.4, CASE[2]], { dur: 3.4 }).face('think');
  s2.at(W.inside).gasp(1.0);
  s2.at(W.danger + 0.3).lookAt([CASE[0] + 3, 4, CASE[2] + 2.5], { dur: 3 }).face('worried');
  s2.at(W.somewhere).lookAt([CASE[0] + 0.5, 5, CASE[2] + 4], { dur: 2 });

  // ---- props driven by time: the lid, the valves warming, the reeds trembling ----
  timed.push((t) => {
    lid.rotation.x = -1.85 * ease((t - LID_T) / 0.55);
    const warm = Math.min(1, Math.max(0, (t - W.radioInside + 0.4) / 0.8));
    valveMats.forEach((m, i) => m.color.setRGB(1.6 * (0.3 + 0.7 * warm), 0.9 * (0.3 + 0.7 * warm), 0.4 * (0.3 + 0.7 * warm)));
    reeds.forEach((rd, i) => { rd.rotation.z = 0.02 * warm * Math.sin(t * (23 + i * 5)); });
    rr.update(t);
  });
  const dust = puffs();
  g.add(dust.g);
  dust.burst(LID_T + 0.5, [CASE[0] - 0.4, 0.5, CASE[2]], { count: 5, size: 0.25, color: '#c9b9a0', life: 0.9, spread: 0.3, opacity: 0.35, seed: 4 });
  const stars = glint([{ at: [CASE[0] + 0.2, 0.5, CASE[2] + 0.1], size: 0.3, t0: W.radioInside + 0.1 }, { at: [CASE[0] - 0.3, 0.38, CASE[2] - 0.15], size: 0.25, t0: W.inside + 0.5 }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });

  const shots = [
    // ONE flight: on the sappers; the lid comes up; down into the case; up again as they look round; up over the
    // bridge to the far ridge and its mast
    { name: 'river: the mine that did not go off; a radio inside; from somewhere unseen', from: CUT.s4, to: CUT.s5, in: 'whip', dir: -1, mood: SUN, shadow: 14,
      T: [CUT.s4, W.found + 0.3, W.exploded, W.radioInside, W.danger + 0.2, W.somewhere, CUT.s5],
      pos: [[5.3, 0.95, 13.1], [5.0, 1.0, 12.8], [4.8, 1.5, 12.4], [4.1, 1.5, 11.3], [5.4, 1.2, 13.2], [4.4, 5.0, 14.4], [3.9, 6.2, 14.2]],
      look: [[3.8, 0.8, 9.6], [3.7, 0.75, 9.6], [3.6, 0.45, 9.95], [3.5, 0.28, 9.95], [3.9, 0.95, 9.6], [2.4, 8.9, 0.0], [1.9, 10.0, -0.2]],
      fov: [40, 40, 36, 30, 40, 34, 30], focus: [4.0, 3.6, 2.6, 1.8, 3.4, 60, 120], K: [60, 60, 70, 80, 60, 25, 20], band: 0.03 },
  ];
  const labels = [
    ['RADIO INSIDE', { at: [CASE[0] + 0.55, 0.62, CASE[2] + 0.45], from: W.radioInside - 0.05, to: W.danger + 0.4, size: 0.055, icon: 'dot' }],
  ];
  function update(t) {
    for (const f of timed) f(t);
    cast.update(t);
  }
  return { g, update, shots, labels };
}
function pipe2() {
  return new THREE.TorusGeometry(0.1, 0.012, 6, 14, Math.PI);
}
function copper() {
  return new THREE.MeshStandardMaterial({ color: '#c9602c', roughness: 0.35, metalness: 1 });
}
