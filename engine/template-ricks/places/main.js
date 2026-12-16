// One place in the Ricks Clips style (2026-12-05): a saturated colour world, glossy stickmen with a cartoon gag, the
// facts written on props, and the travelling camera (research/RicksClips3000/style-study.md): long takes that
// land on their words and travel between them (swoops, cranes, orbits, a fly-in), joined by short dissolves on the move.
// The worked example of this style is the gym scene engine/src/gym/stickman-proto.video.js (its places in src/gym/proto/);
// videos/005-missing-bullet-holes/places/airfield.js shows every other part of the kit.
// Everything is a pure function of t (frames render out of order).
//
// BEFORE ANY STILL: bun tools/preflight.mjs NNN-slug   (in engine/; seconds, no render). stills.mjs and render.mjs stop
// on its findings. Stage by the rules in CLAUDE.md "Staging rules" and the findings will be few.
import { orbit } from '@kit/stage/flight.js';
import * as THREE from 'three';
import { MOOD } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { facade, planter, bench, hydrant, streetLamp, paving, tree } from '@kit/toy/town.js';
import { makeCast, makeRicksActor } from '@kit/actor';
import timing from '../timing.json';

const { W, CUT } = timing;
const LIGHT = MOOD.R_DAY; // a Ricks mood: saturated colour, strong bloom, the world's ink line, glossy characters (R_NIGHT, R_ROOM, R_COLD)

export function buildMain() {
  const g = new THREE.Group();
  // the set: paving, a row of shop fronts (facts go on their signs, not on pill labels), dressing in three depths
  g.add(paving(40, 30, '#e3935f', 3));
  ['#ffc531', '#3fb6c9', '#ff6f61', '#8e6be0'].forEach((color, i) => {
    const f = facade({ color, w: 5, h: 6 + (i % 2) * 1.2, seed: i + 2, sign: i === 1 ? 'THE FACT' : null });
    f.position.set(-7.5 + i * 5.05, 0, -5.5);
    g.add(f);
  });
  const put = (o, x, z, ry = 0) => { o.position.set(x, 0, z); o.rotation.y = ry; g.add(o); return o; };
  put(streetLamp(), -4.2, -2.4); put(streetLamp(), 4.6, -2.4);
  put(planter('#e8452c', 1), -2.9, -3.6); put(planter('#2a5fd0', 2), 3.1, -3.4);
  put(bench(), 0.4, -3.9); put(hydrant(), 3.6, 0.9);
  put(tree(5.5, 2, ['#3fa34d', '#52b85a', '#6cc86a']), -8.5, -3.5);

  // the cast: built like Ricks' people (big white head, glossy bean, ink limbs, V4 shoulders and hands), dressed for the story
  const cast = makeCast(g);
  const hero = cast.add('hero', makeRicksActor({ role: 'blue' }), { at: [-2.4, 0, 0.6], yaw: Math.PI / 2 });
  const doubter = cast.add('doubter', makeRicksActor({ role: 'senior' }), { at: [1.4, 0, 0.2], yaw: -0.19 });
  // one line per action, timed to a narration word; expressions swap in one frame on the beat
  hero.at(W.first).face('calm').walkTo([-0.6, 0, 0.6], { yaw: -0.15 });
  hero.at(W.first).lookAt([-2.8, 1.3, 6], { dur: 1.75 });
  hero.at(W.first + 2.1).face('happy').handsOnHips({ dur: 1.45 });
  doubter.at(W.first).face('smug');
  // a gag on the word that earns it (gags.js: purple, red, pale, steam, hatPop, sweat, anger, stars, alert, tremble)
  doubter.at(W.second).face('shock').gag('sweat').gag('alert');
  doubter.at(W.second + 1.85).face('worried').shrug();
  doubter.at(W.second + 3.25).face('happy').handsOnHips({ dur: 2.1 });
  hero.at(W.second + 0.3).point(doubter).face('smug');

  // dust under every footfall
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.24, color: '#c9a58a', life: 0.55, spread: 0.2, opacity: 0.32, seed: Math.round(e.t * 100) });

  // This is one ten-second take. CUT.b starts a fly continuation. Use T for arrivals and a dissolve for a real edit.
  // Frame people at 25-40% of the frame's width for a head (a 9:16 frame is narrow: about 4.5 m away at fov 30).
  const shots = [
    // a low, wide push that swings in with the hero as he walks, landing on him
    { name: 'main: the hero walks in', from: CUT.a, to: CUT.b, in: 'cut', mood: LIGHT, shadow: 16,
      T: [CUT.a, 2.0, CUT.b], pos: [[-4.6, 0.9, 7.6], [-2.6, 1.3, 5.6], [-2.2, 1.4, 5.2]], look: [[-1.6, 1.4, 0.6], [-1.0, 1.15, 0.6], [-0.9, 1.15, 0.6]],
      fov: [46, 36, 30], focusOn: [-0.9, 1.1, 0.6], K: [50, 60, 70], band: 0.03, pace: 'flow', carry: [.85,.2,.52] },
    // the camera flies on to the doubter (in: 'fly', the same world) and orbits round him as he reacts
    { name: 'main: the doubter is shocked', from: CUT.b, to: CUT.end, in: 'fly', w: 0.35, mood: LIGHT, shadow: 16,
      T: [CUT.b, W.second + 0.3, 7.0, CUT.end], ...orbit([1.4, 1.2, 0.2], { r: 4.23, y: 1.43, from: 23, to: -19, n: 4 }),
      fov: [42, 39, 37, 35], focusOn: [1.4, 1.2, 0.2], K: [60, 80, 90, 90], band: 0.03, pace: 'flow', carry: [.76,.22,.23,.6] },
  ];
  // A looping video (timing.json "loop": true; optional) ends on frame 0's picture: the opening place adds
  //   loopBack(shots[0], CUT.back, timing.frames / timing.fps)      (import { loopBack } from '@kit/stage/flight.js')
  // as its last shot, and by then its update(t) has put every actor and prop back in its t = 0 pose (node tools/loopcheck.mjs).

  return { g, cast, shots, update(t) { cast.update(t); dust.update(t); } };
}
