// 057 place: the MOUTH of the harbour (harbour.js has the set). Three visits:
//   flight 3 (CUT.s3)  the chain on its logs between the two towers, the city's ships safe inside; the galleys force it
//                      and bounce off ("It held"); four tall ships come in through the swung-open end of the boom
//   flight 5 (CUT.s5)  dusk: Mehmed on the Galata shore outside the chain stops looking at the water and turns to the
//                      hill behind Galata
//   flight 7 (CUT.s7)  22 April: the guard runs out onto the quay at the city's chain tower and grips the chain: whole
// Everything is a pure function of t.
import * as THREE from 'three';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { groundMax, boxGround } from '@kit/actor';
import { harbourSet, galataH, QUAY } from '../harbour.js';
import { MEHMED, JANISSARY, GUARD, rock, bush } from '../props.js';
import { at } from '@kit/toy/parts.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const between = (t, a, b) => t >= a && t < b;
const NOON = sunAt(MOOD.DAY, 150, 40);
const DUSK = sunAt(MOOD.DUSK, 110, 12);
const MORN = sunAt(MOOD.GOLDEN, 70, 24);

export function buildMouth() {
  const set = harbourSet({ seed: 1 });
  const g = set.g, timed = [set.update];

  // ---- the lookout: the Galata shore outside the chain, north of the town. Mehmed faces the water (east), then turns
  // through the camera (north) to the hill (west); Galata and its tower are beyond him to the south-west ----
  const ML = [-49.0, 0, 48.0];
  g.add(at(rock(1.6, 3, '#8a8274'), -44.6, 1.0, 46.4, 0.4), at(rock(1.1, 4, '#958c7c'), -44.0, 0.6, 50.6, 1.2), at(bush(1.1, 5), -50.5, galataH(-50.5, 44), 44), at(bush(0.9, 6), -52, galataH(-52, 51), 51));
  const quay = boxGround({ x: 40.2, z: -10.5, w: 12.4, d: 13, top: QUAY });
  const ground = groundMax(galataH, quay);
  const cast = makeCast(g, { ground });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  const mehmed = add('mehmed', MEHMED, { at: ML, yaw: 1.55, face: 'stern' }); // facing the water (east)
  const aide = add('aide', JANISSARY[0], { at: [-49.6, 0, 44.2], yaw: 0.5, face: 'calm' });
  mehmed.at(-1).lookAt([-20, 1.5, 40], { dur: 27.2 });
  mehmed.at(W.stopped - 0.05).turnTo(-1.5, { dur: 1.1 }).face('think');
  mehmed.at(W.stopped + 0.15).lookAt([-46.5, 4.2, 54], { dur: 0.9 });
  mehmed.at(W.looked - 0.1).lookAt([-120, 18, 44], { dur: 3 }).face('smug');
  mehmed.at(W.hill2 - 0.15).point([-120, 16, 44], { hand: 'L', hold: 1.5 });
  aide.at(-1).lookAt(mehmed, { dur: 40 });

  // ---- the quay at the city's chain tower: the guard runs to the chain and grips it ----
  const GA = [45.6, 0, -12.0], GB = [40.32, 0, -6.55];
  const guard = add('guard', GUARD, { at: GA, yaw: -0.67, face: 'shock' });
  const LINK = [39.86, 2.29, -7.02];
  guard.at(CUT.s7 - 0.3).jogTo([42.7, 0, -6.9], { speed: 3.6 }).then.jogTo(GB, { speed: 3.0, yaw: -2.32 }); // (round the winch's corner)
  guard.at(W.ships2).says(1.0);
  guard.at(CUT.s7 - 0.2).lookAt([44, 3.2, -6], { dur: 1.8 });
  guard.at(W.ran - 0.2).lookAt(LINK, { dur: 3.0 }).face('worried');
    guard.at(W.check + 0.2).reach(LINK, { hand: 'R', hold: 2.3 });
  guard.at(W.link + 0.1).lookAt([35.4, 3.2, -0.8], { dur: 1.4 }).face('shock');

  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step' && e.t > CUT.s7 - 1) dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.2, color: '#c9bca4', life: 0.5, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
  timed.push((t) => dust.update(t));

  const shots = [
    { name: 'mouth: the chain, the city ships, the galleys force it, four ships slip in', from: CUT.s3, to: CUT.s4, in: 'whip', mood: NOON, shadow: 60, pace: 'push',
      T: [CUT.s3, W.chain, W.logs, W.towers, W.safe, W.held, W.four, W.slipped, CUT.s4],
      pos: [[60, 21, 12], [44, 9.5, 9.5], [31, 3.2, 5.4], [25, 3.8, 5.6], [24, 10, 7], [36, 15, 22], [44, 18, 30], [50, 21, 36], [51, 21.5, 37.5]],
      look: [[10, 1.0, -2], [16, 1.2, 0.5], [10, 0.9, 0.4], [-20, 2, -1], [-14, 1.5, -6], [-6, 1.5, 8], [16, 9, 14], [30.2, 9, 1.8], [30.2, 9, -8.2]],
      fov: [36, 34, 32, 34, 36, 38, 40, 42, 42], focus: [50, 30, 16, 20, 26, 30, 34, 36, 36], K: 50, band: 0.03, hazeD: 0.004 },
    { name: 'mouth: dusk on the Galata shore, Mehmed turns from the water to the hill', from: CUT.s5, to: CUT.s6, in: 'whip', mood: DUSK, shadow: 24, pace: 'push',
      T: [CUT.s5, W.stopped, W.looked, W.galata, CUT.s6],
      pos: [[-44.9, 4.0, 55.0], [-45.4, 4.05, 54.8], [-45.8, 4.2, 54.4], [-45.95, 4.35, 54.0], [-46.0, 4.4, 53.9]],
      look: [[-50.5, 3.2, 44.0], [-50.5, 3.25, 43.6], [-49.8, 3.8, 41], [-52, 4.6, 37], [-52.6, 4.8, 36]],
      fov: [34, 34, 35, 36, 36], focusOn: [-49.0, 3.0, 48.0], K: 70, band: 0.04, hazeD: 0.005 },
    { name: 'mouth: the guard runs out to the chain: not one link broken', from: CUT.s7, to: CUT.s8, in: 'cut', mood: MORN, shadow: 30, pace: 'push',
      T: [CUT.s7, W.ran, W.notone, W.link, CUT.s8],
      pos: [[31.0, 5.2, 4.0], [32.4, 4.5, 2.4], [34.4, 3.6, 0.4], [35.4, 3.1, -0.6], [35.8, 2.95, -1.1]],
      look: [[46.0, 2.6, -12.0], [42.6, 2.4, -8.2], [40.6, 2.0, -6.4], [40.2, 2.0, -6.0], [40.2, 2.0, -6.0]],
      fov: [38, 38, 38, 38, 40], focusOn: [39.4, 2.0, -5.0], K: 60, band: 0.03, hazeD: 0.004 },
  ];
  const labels = [
    ['IRON CHAIN', { at: [16, 1.6, 0], from: W.iron, to: W.behind - 0.05, size: 0.055 }],
    ['20 APRIL', { at: (t) => { const p = set.four[0].s.position; return [p.x, 9, p.z]; }, from: W.four, to: CUT.s4 - 0.05, size: 0.055 }],
    ['GALATA', { at: [-84, 24, -18], from: W.galata - 0.05, to: CUT.s6 - 0.05, size: 0.055 }],
    ['CHAIN: UNBROKEN', { at: [37.6, 2.6, -2.0], from: W.link, to: CUT.s8 - 0.05, size: 0.05, icon: 'tick', rim: '#49d67c' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const show = { mehmed: between(t, CUT.s5, CUT.s6), aide: between(t, CUT.s5, CUT.s6), guard: t >= CUT.s7 - 0.5 };
      for (const ro of cast.roles) ro.actor.g.visible = !!show[ro.name];
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
