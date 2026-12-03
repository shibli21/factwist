// 057 place: the city's SEA WALL along the harbour (harbour.js has the set; the wall walk is at y = WALK). Three visits:
//   flight 4 (CUT.s4)  noon: a guard leans on the battlement, laughs and points out at the chain: "front door"
//   flight 6 (CUT.s6)  22 April, dawn: the same guard looks down and freezes; the camera pushes past him to the
//                      Ottoman galleys afloat inside the harbour, the chain beyond them
//   flight 8 (CUT.s8)  further in along the wall: five defenders hurry out of a tower and spread thin along it
// Everything is a pure function of t.
import * as THREE from 'three';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { makeCast, makeStickman } from '@kit/actor';
import { boxGround } from '@kit/actor';
import { at, rbox, M } from '@kit/toy/parts.js';
import { matte, glow, iron } from '@kit/toy/mat.js';
import { harbourSet, WALK, WALL_X } from '../harbour.js';
import { GUARD, DEFENDERS, bucket, rod } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const between = (t, a, b) => t >= a && t < b;
const NOON = sunAt(MOOD.DAY, 230, 46);
const DAWN = sunAt(MOOD.GOLDEN, 250, 9);
const LATE = sunAt(MOOD.GOLDEN, 240, 22);

// a spear leaning on the battlement, a hanging bell on a post, a lantern on a bracket
function wallDressing(z) {
  const g = new THREE.Group();
  g.add(rod([WALL_X - 1.1, WALK, z + 0.6], [WALL_X - 1.35, WALK + 2.4, z + 0.9], 0.03, matte('#6a4630', 0.6)), M(new THREE.ConeGeometry(0.06, 0.3, 6), iron(0.3), { at: [WALL_X - 1.36, WALK + 2.55, z + 0.92] }));
  g.add(rod([WALL_X + 1.2, WALK, z - 1.4], [WALL_X + 1.2, WALK + 2.2, z - 1.4], 0.05, matte('#4a3226', 0.6)), rod([WALL_X + 1.2, WALK + 2.2, z - 1.4], [WALL_X + 0.6, WALK + 2.2, z - 1.4], 0.04, matte('#4a3226', 0.6)));
  g.add(M(new THREE.CylinderGeometry(0.12, 0.2, 0.3, 12, 1, true), matte('#c9a24a', 0.35, { side: THREE.DoubleSide }), { at: [WALL_X + 0.65, WALK + 1.95, z - 1.4] }));
  g.add(M(rbox(0.22, 0.3, 0.22, 0.03), iron(0.4), { at: [WALL_X + 1.45, WALK + 1.6, z + 1.8] }), M(rbox(0.14, 0.2, 0.14, 0.02), glow('#ffcf80', 1.4), { at: [WALL_X + 1.45, WALK + 1.6, z + 1.8], cast: false }));
  g.add(at(bucket('#4a6a7a'), WALL_X + 0.9, WALK, z + 2.6));
  return g;
}

export function buildWall() {
  const set = harbourSet({ seed: 2 });
  const g = set.g, timed = [set.update];
  const GZ = -52; // the guard's spot on the walk
  g.add(wallDressing(GZ + 6.5), wallDressing(-124));
  const walk = boxGround({ x: WALL_X, z: -97, w: 3.0, d: 266, top: WALK });
  const cast = makeCast(g, { ground: walk });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ---- the guard and a comrade ----
  const G0 = [WALL_X - 0.75, 0, GZ];
  const guard = add('guard', GUARD, { at: G0, yaw: 1.45, face: 'smug' });
  const mate = add('mate', DEFENDERS[0], { at: [WALL_X + 0.6, 0, GZ + 3.0], yaw: -2.75, face: 'calm' });
  const MERLON = [WALL_X - 1.45, WALK + 0.55, GZ - 0.4], MERLON2 = [WALL_X - 1.1, WALK + 0.47, GZ - 0.25];
  // flight 4: leans on the battlement, laughs, turns to the comrade and points out at the chain
  guard.at(-1).over({ dur: CUT.s5 + 1, ch: ['body'], in: 0.3, fn(P, w) { P.pitch -= 0.12 * w; } }); // leaning back on the battlement
  guard.at(CUT.s4 - 1).lookAt(mate, { dur: 1.4 });
  guard.at(W.guard + 0.3).lookAt([51, 9.8, -58], { dur: 0.9 });
  guard.at(W.laughed - 0.25).laugh(1.0).face('laugh');
  guard.at(W.your - 0.2).lookAt(mate, { dur: 1.3 }).face('smug');
  guard.at(W.your).says(2.1);
  guard.at(W.boy + 0.4).point([8, 0.5, 0], { hand: 'R', hold: 1.6 }).lookAt([51, 9.8, -58], { dur: 1.4 });
  mate.at(W.laughed).laugh(1.2).face('laugh');
  mate.at(W.door).nod(2);
  // flight 6: dawn; he looks down over the battlement and freezes
  guard.at(CUT.s6 - 2).turnTo(-1.5, { dur: 0.5 });
  guard.at(CUT.s6 - 0.5).reach(MERLON2, { hand: 'R', hold: 7 });
  guard.at(CUT.s6 - 0.5).lookAt([38, 2, -62], { dur: 1.9 }).face('calm');
  guard.at(W.down - 0.2).lookAt([33, 0.5, -64], { dur: 4 }).face('wide');
  guard.at(W.froze - 0.1).gasp(1.2).face('shock');
  mate.at(CUT.s6 - 0.5).lookAt([20, 1, -30], { dur: 6 }).face('worried');

  // ---- flight 8: five defenders hurry out of the tower at z = -142 and spread along the wall to their posts ----
  const posts = [-137, -132, -127, -122.5, -119];
  const defs = DEFENDERS.map((look, i) => add('def' + i, look, { at: [WALL_X + 0.5, 0, -141.0 - i * 0.2], yaw: 0, face: 'worried' }));
  defs.forEach((d, i) => {
    const t0 = CUT.s8 - 3.5 + i * 0.25;
    d.at(t0).jogTo([WALL_X - 0.6, 0, posts[i]], { speed: 4.2, yaw: -Math.PI / 2 });
    d.at(t0 + 0.6).lookAt([20, 2, posts[i] + 4], { dur: 6 }).face('stern');
  });

  const shots = [
    { name: 'wall: the guard laughs at the chain below', from: CUT.s4, to: CUT.s5, in: 'cut', mood: NOON, shadow: 20, pace: 'push',
      T: [CUT.s4, W.laughed, W.your, W.door, CUT.s5],
      pos: [[50.9, 9.9, -58.0], [50.7, 9.85, -57.3], [50.55, 9.8, -56.8], [50.4, 9.75, -56.3], [50.4, 9.75, -56.2]],
      look: [[47.3, 9.1, -51.6], [47.35, 9.1, -51.6], [47.4, 9.1, -51.6], [47.4, 9.1, -51.6], [47.4, 9.1, -51.6]],
      fov: [34, 33, 32, 32, 32], focusOn: [WALL_X - 0.6, WALK + 1.1, GZ], K: 60, band: 0.04, hazeD: 0.004 },
    { name: 'wall: dawn, 22 April; he looks down and freezes; the galleys float inside', from: CUT.s6, to: CUT.s7, in: 'flash', mood: DAWN, shadow: 30, pace: 'push',
      T: [CUT.s6, W.n22, W.froze, W.floating, W.behind3, CUT.s7],
      pos: [[47.3, 10.0, -61.0], [47.25, 10.0, -60.2], [47.1, 10.1, -59.2], [46.4, 10.8, -56.6], [45.6, 11.2, -54.6], [45.4, 11.3, -54.0]],
      look: [[47.2, 9.5, -51.8], [47.1, 9.45, -51.6], [45.4, 8.4, -43.0], [30, 3, -30], [21, 1, -24], [19, 1, -22]],
      fov: [34, 33, 32, 36, 40, 40], focus: [9.5, 8.4, 7.0, 18, 32, 36], K: 60, band: 0.03, hazeD: 0.006 },
    { name: 'wall: defenders spread thin along a new stretch of wall', from: CUT.s8, to: CUT.s9, in: 'cut', mood: LATE, shadow: 30, pace: 'push',
      T: [CUT.s8, W.city, W.whole, W.wall, CUT.s9],
      pos: [[48.7, 9.95, -111.6], [48.65, 9.92, -112.4], [48.6, 9.9, -113.3], [48.55, 9.88, -114.0], [48.55, 9.88, -114.1]],
      look: [[47.0, 8.4, -132.0], [47.0, 8.4, -132.6], [47.0, 8.5, -133.2], [47.0, 8.5, -133.6], [47.0, 8.5, -133.7]],
      fov: [36, 36, 37, 38, 38], focusOn: [WALL_X, WALK + 1, -124], K: 60, band: 0.03, hazeD: 0.004 },
  ];
  const labels = [
    ['22 APRIL', { at: [WALL_X - 0.8, WALK + 2.6, GZ + 0.4], from: W.april - 0.05, to: W.ottoman - 0.1, size: 0.06 }],
    ['NEW FRONT', { at: [WALL_X - 1.2, WALK + 3.0, -127], from: W.stretch - 0.1, to: CUT.s9 - 0.05, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const show = { guard: t < CUT.s7, mate: t < CUT.s7 };
      for (const ro of cast.roles) ro.actor.g.visible = ro.name.startsWith('def') ? t >= CUT.s8 - 3.6 : !!show[ro.name];
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
