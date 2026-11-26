// 001 place: THE ORDER (after 1831). A barracks by a canal, a small chain bridge, a notice on a board.
//   shot 1  0.00-4.22    the hook: a sergeant by the notice; a squad marches up in step and breaks step on the bridge
//   shot 6  51.83-55.53  the last line: they cross out of step, any old how, and the bridge stays up
// Bridge space: the deck runs along x (-9 to 9) with its top at y = 0; the canal runs along z; camera side +z.
import * as THREE from 'three';
import { paint, matte, mapped } from '@kit/toy/mat.js';
import { M, at, drum, crate, pebbles, tufts, forestHill, tree, grassTex, lampPole, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import { makeStickman, makeCast } from '@kit/actor';
import { makeBridge, stoneTex } from '../bridge.js';
import { castSquad } from '../squad.js';
import { REDCOAT, SERGEANT, dirtTex, makeWater, cottage, barracks, sentryBox, flagpole, noticeBoard, fieldGun, drumKit, stoneWall, duck } from '../dressing.js';
import timing from '../timing.json';

const { W, CUT } = timing;

const SUN = sunAt(MOOD.DAY, 40, 40);
const SPAN = 18, HH = SPAN / 2, WL = -2.4, BED = -3.0;
const LATER = 45; // hidden time: the squad is moved back for the last shot
// out of step: each man his own pace and his own start
const PACE = [0.78, 0.95, 0.7, 1.02, 0.88, 0.74, 1.05, 0.82, 0.92, 0.69, 0.99, 0.85];
const DELAY = [0.0, 0.31, 0.12, 0.44, 0.2, 0.05, 0.37, 0.26, 0.09, 0.4, 0.17, 0.33];

export function buildOrders() {
  const g = new THREE.Group(), r = rng(4);
  const cast = makeCast(g);

  // ---- ground, canal, quays ----
  const grass = mapped(grassTex(6, '#7a9150', [70, 70]), 1);
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(200, 300), grass, { rot: [-Math.PI / 2, 0, 0], at: [s * (HH + 3.1 + 100), -0.01, 0], cast: false }));
  const quay = mapped(stoneTex(8, '#b7aa95', [24, 1], 4), 0.9);
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(3.2, 3.3, 300), quay, { at: [s * (HH + 1.5), -1.65, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(2 * HH, 300), matte('#4c5a5a', 1), { rot: [-Math.PI / 2, 0, 0], at: [0, BED, 0], cast: false }));
  const water = makeWater(2 * HH + 0.5, 300, { color: '#4f7a86', seed: 5 });
  water.mesh.position.set(0, WL, 0);
  g.add(water.mesh);
  const road = mapped(dirtTex(9, [30, 1], '#a89274'), 0.95);
  g.add(M(new THREE.PlaneGeometry(120, 4.8), road, { rot: [-Math.PI / 2, 0, 0], at: [-HH - 3 - 60, 0.004, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(120, 4.8), road, { rot: [-Math.PI / 2, 0, 0], at: [HH + 3 + 60, 0.004, 0], cast: false }));
  const parade = M(new THREE.PlaneGeometry(26, 14), mapped(dirtTex(10, [6, 3], '#b3a184'), 0.95), { rot: [-Math.PI / 2, 0, 0], at: [-25, 0.003, -8], cast: false });
  g.add(parade);
  g.add(tufts([-60, -30, -HH - 3.2, 30], 8000, 3, (x, z) => Math.abs(z) > 2.7 && !(x > -38 && x < -12 && z < -1 && z > -15)), tufts([HH + 3.2, -30, 50, 30], 6000, 4, (x, z) => Math.abs(z) > 2.7));
  g.add(pebbles([-40, 2.2, -HH - 3, 2.9], 700, 5), pebbles([-40, -2.9, -HH - 3, -2.2], 700, 6));

  // ---- the bridge ----
  const bridge = makeBridge({ span: SPAN, top: 4.4, low: 1.9, back: 4.6, seed: 6, pierDepth: 3.2 });
  g.add(bridge.g);

  // ---- dressing ----
  g.add(at(noticeBoard(['BY ORDER', { t: 'TROOPS WILL', size: 0.6 }, { t: 'BREAK STEP', size: 0.9, color: '#b0283a' }, { t: 'ON ALL BRIDGES', size: 0.6 }]), -12.6, 0, 3.7, 0.25));
  g.add(at(sentryBox(), -13.2, 0, -3.9, 0.3));
  const flag = flagpole(9);
  at(flag.g, -17.5, 0, -6.2);
  g.add(flag.g);
  g.add(at(barracks({ seed: 3 }), -26, 0, -19, 0), at(fieldGun(), -20.5, 0, 4.6, -0.4), at(drumKit(), -14.6, 0, 4.3, 0.6));
  g.add(at(drum('#24345e'), -16.2, 0, -4.2), at(drum('#c23a33'), -15.6, 0, -4.6), at(crate(0.7, 5), -16.9, 0, -4.8, 0.3));
  g.add(at(lampPole(4.2, false), -11.6, 0, -3.5, 0), at(lampPole(4.2, false), 11.8, 0, 3.5, Math.PI));
  g.add(stoneWall([-48, 3.3], [-22, 3.3], 0.8, 7), stoneWall([HH + 4, 3.3], [40, 3.3], 0.8, 8), stoneWall([HH + 4, -3.3], [40, -3.3], 0.8, 9));
  g.add(at(cottage({ seed: 41, wall: '#efe3c9', door: '#7a3b34' }), 18, 0, -9, 0), at(cottage({ seed: 42, stone: true }), 27, 0, -10, 0), at(cottage({ seed: 43, wall: '#e6dcc6', door: '#24345e' }), 22, 0, 10, Math.PI));
  for (const [x, z, h, s] of [[-9, -12, 8, 21], [14, -16, 9, 22], [30, 12, 8, 23], [-36, 9, 8, 24], [-44, -8, 9, 25], [16, 14, 7, 26], [-30, 12, 7, 27]]) g.add(at(tree(h, s), x, 0, z));
  for (const [x, z, h, s] of [[0, -130, 5, 320], [-150, 40, 6, 160], [140, 40, 7, 160]]) g.add(at(forestHill({ w: h === 5 ? 320 : 160, h: 40, d: 90, trees: 14000, seed: s % 9, size: 0.3 }), x, -3, z));
  const ducks = [[-3, 6, 1], [-2.2, 6.8, 2], [3, -7, 3]].map(([x, z, s]) => { const d = duck(s); g.add(d); return { d, x, z, s }; });

  // ---- people ----
  const sq = castSquad(cast, g, { name: 'o', rows: 3, cols: 4, front: [-13.0, 0, 0], look: REDCOAT, seed: 5 });
  // the hook: in step up the road, then on "but only on bridges" each man falls into his own pace
  sq.march(-1.0, 30, { speed: 0.88 });
  sq.list.forEach((s, i) => {
    const p = s.role.rootAt(3.3 + DELAY[i] * 0.4);
    s.role.at(3.3 + DELAY[i] * 0.4).walkTo([p.x + 12, 0, p.z + (r() - 0.5) * 0.3], { speed: PACE[i] });
  });
  // the last shot: moved back while the place is off screen, then across any old how
  sq.list.forEach((s, i) => {
    s.role.at(LATER).stand({ at: [-10.0 - s.row * 1.15 + (r() - 0.5) * 0.4, 0, s.home[2] + (r() - 0.5) * 0.25], yaw: Math.PI / 2, blend: 0 });
    const p = s.role.rootAt(LATER);
    s.role.at(50.4 + DELAY[i]).walkTo([p.x + 22, 0, p.z + (r() - 0.5) * 0.5], { speed: PACE[i] });
    s.role.at(LATER).face(i % 3 ? 'calm' : 'happy');
  });
  sq.at(0, 1).at(53.5).lookAt([-1, 1.6, 9], { dur: 1.6 }).face('smug', 1.6);
  sq.at(1, 3).at(53.62).wave({ hand: 'R', dur: 1.1 });
  const sarge = cast.add('sarge', makeStickman(SERGEANT), { at: [-11.1, 0, 3.05], yaw: -1.2, face: 'stern' });
  sarge.at(0.2).point([-12.6, 1.9, 3.75], { hand: 'R', hold: 1.3 }).lookAt([-12.6, 1.9, 3.7], { dur: 1.2 });
  sarge.at(1.45).lookAt(sq.at(0, 2), { dur: 2.8 }).says(1.4);
  sarge.at(W.stop - 0.1).wave({ hand: 'L', dur: 1.0, high: 0.9 });
  sarge.at(W.only - 0.2).point([-4, 0.6, 0], { hand: 'R', hold: 0.9 });
  // in the last shot he stands at the far end and watches them come
  sarge.at(LATER).stand({ at: [11.2, 0, 2.9], yaw: -1.3, blend: 0 });
  sarge.at(LATER + 0.01).handsOnHips().face('calm');
  sarge.at(52.0).lookAt(sq.at(0, 2), { dur: 3.5 });
  sarge.at(W.stays).nod(2).face('smug');

  // ---- effects ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step' && ((e.t > -0.5 && e.t < CUT.s2) || (e.t > CUT.s6 - 0.5)) && e.pos[0] < -HH - 1) dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 2, size: 0.22, color: '#c2b49a', life: 0.5, spread: 0.18, opacity: 0.26, seed: Math.round(e.t * 100) + Math.round(e.pos[2] * 10) });
  const stars = glint([{ at: [-bridge.xc, 4.75, bridge.zc], size: 0.8, t0: 3.6 }, { at: [bridge.xc, 4.75, bridge.zc], size: 0.8, t0: 54.6 }, { at: [-bridge.xc, 4.75, bridge.zc], size: 0.6, t0: 55.1 }]);
  g.add(stars.g);

  const MID = (t) => sq.roles.reduce((a, ro) => a + ro.rootAt(t).x, 0) / sq.roles.length; // the middle of the squad
  const shots = [
    { name: 'orders: the notice, the squad in step, and off step on the bridge', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 18, hazeD: 0.0045,
      T: [CUT.s1, 1.6, 2.9, CUT.s2],
      pos: [[-10.0, 1.8, 8.4], [-10.6, 2.1, 9.6], [-13.5, 2.6, 10.4], [-12.5, 3.6, 11.5]],
      look: [[-12.4, 1.7, 3.7], [-12.0, 1.2, 1.4], [-11.0, 1.0, 0.4], [-7.0, 0.8, 0]],
      fov: [32, 33, 34, 35], focus: [5.3, 8.4, 10.3, 12.4], K: 80, band: 0.04 },
    { name: 'orders: across out of step, and the bridge stays up', from: CUT.s6, to: CUT.end, in: 'flash', mood: SUN, shadow: 18, hazeD: 0.0045,
      T: [CUT.s6, 53.6, CUT.end],
      pos: [[MID(CUT.s6) + 2.2, 1.0, 6.2], [MID(53.6) + 1.6, 2.2, 8.5], [MID(CUT.end) + 4.0, 5.0, 14.5]],
      look: [[MID(CUT.s6) + 1.0, 0.75, 0], [MID(53.6) + 0.6, 0.9, 0], [MID(CUT.end) + 1.5, 1.2, 0]],
      fov: [32, 34, 36], focus: [6.2, 8.6, 14.8], K: 80, band: 0.04 },
  ];
  const labels = [
    ['BREAK STEP', { at: () => { const p = sq.at(1, 1).rootAt(2.1); return [p.x, 2.35, p.z]; }, from: W.stop + 0.3, to: CUT.s2 - 0.05, size: 0.06, rim: '#ff6b5a', icon: 'x' }],
    ['ONLY ON BRIDGES', { at: [-7.4, 2.5, 0], from: W.only, to: CUT.s2 - 0.05, size: 0.05 }],
    ['NEVER IN STEP', { at: (t) => { const p = sq.at(1, 1).rootAt(t); return [p.x, 2.45, p.z]; }, from: W.never, to: 54.3, size: 0.055, rim: '#ff6b5a', icon: 'x' }],
    ['STAYS UP', { at: [-1.5, 3.6, 0], from: W.stays, to: CUT.end, size: 0.065, icon: 'tick' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      cast.update(t);
      water.update(t);
      flag.update(t);
      dust.update(t);
      stars.update(t);
      ducks.forEach(({ d, x, z, s }) => d.position.set(x + 0.3 * Math.sin(t * 0.3 + s), WL + 0.06 + 0.02 * Math.sin(t * 2 + s), z + 0.5 * Math.sin(t * 0.2 + s * 2)));
    },
  };
}
