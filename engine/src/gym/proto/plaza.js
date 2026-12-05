// Prototype place 1: a sunny toy plaza in the Ricks Clips colours, four characters built like Ricks' cast, each doing
// one of its gags. The camera looks toward -z; the characters stand round z = 0.
import * as THREE from 'three';
import { MOOD } from '../../kit/toy/env.js';
import { makeCast, makeStickman } from '../../kit/actor/index.js';
import { facade, planter, bench, hydrant, mailbox, cafeTable, streetLamp, paving, tree, crate } from './town.js';

export const PT = { rage: 0.45, point: 1.3, shock: 2.75, laugh: 3.35, walk: 4.55, trip: 5.85, stars: 6.35, end: 7.0 };

export function buildPlaza() {
  const g = new THREE.Group();
  g.add(paving(40, 30, '#e3935f', 3));
  // a row of shop fronts behind, a second row further back and higher for depth
  const row = [
    { color: '#ffc531', shutter: '#2f8f7a', sign: 'BAKERY', awning: ['#e8452c', '#fff4dc'] },
    { color: '#3fb6c9', shutter: '#e8452c', sign: 'CAFE', awning: ['#ffd23a', '#2a5fd0'], signBg: '#e8452c', signFg: '#fff4dc' },
    { color: '#ff6f61', shutter: '#1e2a6e', sign: 'HATS', awning: ['#2f8f7a', '#fff4dc'], signBg: '#fff4dc', signFg: '#1e2a6e' },
    { color: '#8e6be0', shutter: '#ffd23a', sign: null, awning: ['#ff8fb8', '#fff4dc'] },
  ];
  row.forEach((o, i) => { const f = facade({ ...o, w: 5, h: 6 + (i % 2) * 1.2, seed: i + 2 }); f.position.set(-7.5 + i * 5.05, 0, -5.5); g.add(f); });
  for (let i = 0; i < 4; i++) { const f = facade({ color: ['#f29a3a', '#5ec27a', '#f2d34a', '#e85d8a'][i], w: 6, h: 9, seed: 10 + i }); f.position.set(-9 + i * 6.1, 0, -12); g.add(f); }
  // dressing: lamps, planters, a bench, cafe tables, a hydrant, a mailbox, crates of fruit, trees
  const put = (o, x, z, ry = 0) => { o.position.set(x, 0, z); o.rotation.y = ry; g.add(o); return o; };
  put(streetLamp(), -4.2, -2.4); put(streetLamp(), 4.6, -2.4);
  put(planter('#e8452c', 1), -2.9, -3.6); put(planter('#2a5fd0', 2), 3.1, -3.4); put(planter('#ffd23a', 3), 6.2, -1.2);
  put(bench(), 0.4, -3.9); put(cafeTable(), -5.6, -1.4); put(cafeTable('#3fb6c9'), 6.0, -3.6);
  put(hydrant(), 3.6, 0.9); put(mailbox(), -3.9, 0.2, 0.3);
  const fruit = (x, z) => { const c = crate(0.5, 3, '#c98a4e'); c.position.set(x, 0, z); g.add(c); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshPhysicalMaterial({ color: ['#e8322d', '#ff9a1f', '#ffd23a'][i % 3], roughness: 0.25, clearcoat: 1 })); m.position.set(x - 0.15 + (i % 3) * 0.15, 0.55, z - 0.08 + Math.floor(i / 3) * 0.16); m.castShadow = true; g.add(m); } };
  fruit(-1.9, -4.4); fruit(-1.3, -4.5);
  put(tree(5.5, 2, ['#3fa34d', '#52b85a', '#6cc86a']), -8.5, -3.5); put(tree(6, 5, ['#3fa34d', '#52b85a', '#6cc86a']), 8.8, -3.2);

  // the cast, dressed after Ricks' characters (our own drawings, not copies): a bowler-hatted boss in a yellow
  // waistcoat, a sea captain in a bicorne, a chef in a toque, a young man in an orange hoodie and cap
  const cast = makeCast(g);
  const boss = cast.add('boss', makeStickman({ costume: { kind: 'waistcoat', vest: '#f2b52a', shirt: '#ffffff', tie: '#1e1c22', chain: '#ffd23a' }, hat: 'bowler', hatOpt: { color: '#2a2630' }, moustache: { style: 'walrus', color: '#3a2a22' }, hair: 'short', hairColor: '#5a5a62' }), { at: [-1.25, 0, 0.1], yaw: 0.25 });
  const capt = cast.add('capt', makeStickman({ costume: { kind: 'uniform', cloth: '#2546a8', shirt: '#ffffff', tie: '#e8322d' }, hat: 'bicorne', moustache: { style: 'handlebar', color: '#5a3820' } }), { at: [0.85, 0, 0.25], yaw: -0.2 });
  const chef = cast.add('chef', makeStickman({ costume: { kind: 'labcoat', coat: '#fbfaf6', shirt: '#ffffff', tie: '#e8322d' }, hat: 'toque' }), { at: [1.95, 0, -0.15], yaw: -0.45 });
  const kid = cast.add('kid', makeStickman({ costume: { kind: 'plain', color: '#ff7a1a' }, hat: 'cap', hatOpt: { color: '#2a5fd0' }, hairColor: '#4a2f1c' }), { at: [-3.9, 0, 1.6], yaw: Math.PI / 2 });

  // 1. the boss goes purple: steam, a rage shake, gritted teeth, then he points the blame at the captain
  boss.at(0).face('stern');
  boss.at(PT.rage).face('angry').gag('purple', { dur: 2.0 }).gag('steam', { dur: 2.0 }).gag('tremble', { dur: 0.9 }).gag('anger', { dur: 1.6 });
  boss.at(PT.point).point(capt, { hold: 1.0 });
  // 2. the captain is shocked: his hat jumps off, sweat flies, a "!" pops; the chef smirks, then laughs
  capt.at(0).face('calm');
  capt.at(PT.shock).face('shock').gag('hatPop').gag('alert').gag('sweat', { dur: 0.9 });
  capt.at(PT.shock).flinch();
  chef.at(0).face('smug');
  chef.at(PT.laugh).face('laugh').laugh();
  // 3. the kid walks in, trips flat on his face, and sees stars
  kid.at(0).face('happy');
  kid.at(PT.walk).walkTo([-2.5, 0, 1.6], { speed: 1.2 }).then.fall({ dur: 0.45 });
  kid.at(PT.trip).face('shock');
  kid.at(PT.stars).gag('stars', { dur: 1.2 });

  const M_ = MOOD.R_DAY;
  const shots = [
    { name: 'plaza: the boss goes purple', from: 0, to: 2.35, in: 'cut', mood: M_, shadow: 14,
      T: [0, PT.rage + 0.2, 2.35], pos: [[-0.2, 1.65, 6.4], [-0.65, 1.5, 5.0], [-0.8, 1.45, 4.6]], look: [[-1.15, 1.1, 0], [-1.2, 1.12, 0], [-1.2, 1.14, 0]],
      fov: [32, 30, 30], focusOn: [-1.25, 1.3, 0.1], K: [60, 80, 90], band: 0.03, pace: 'push' },
    { name: 'plaza: the captain is shocked, the chef laughs', from: 2.35, to: 4.6, in: 'dissolve', mood: M_, shadow: 14,
      T: [2.35, PT.shock + 0.15, 4.6], pos: [[2.4, 1.75, 7.6], [1.8, 1.6, 6.3], [1.7, 1.55, 6.0]], look: [[1.4, 1.1, 0], [1.38, 1.15, 0], [1.38, 1.15, 0]],
      fov: [32, 32, 32], focusOn: [1.3, 1.35, 0.1], K: [60, 80, 90], band: 0.03, pace: 'push' },
    { name: 'plaza: the kid trips and sees stars', from: 4.6, to: PT.end, in: 'dissolve', mood: M_, shadow: 14,
      T: [4.6, PT.trip, PT.end], pos: [[-1.0, 2.2, 7.4], [-1.5, 2.1, 5.9], [-1.6, 2.0, 5.3]], look: [[-3.1, 0.7, 1.5], [-2.0, 0.45, 1.6], [-1.85, 0.4, 1.6]],
      fov: [36, 36, 36], focusOn: [-1.8, 0.4, 1.6], K: [50, 70, 90], band: 0.03, pace: 'push' },
  ];
  return { g, cast, shots, update(t) { cast.update(t); } };
}
