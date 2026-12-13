// One place: its set, its acting, its ONE camera flight and its labels. Everything is a pure function of t (frames render out of order).
// See videos/005-missing-bullet-holes/places/ for full examples (airfield.js uses every part of the kit).
// The Segment Zero Glossy Toy look (back as the house style on 2026-12-09): an older mood (GOLDEN, ROOM, DAY, DUSK,
// OVERCAST, NIGHT), no ink on the world, one long gliding flight per place. The Ricks starter is kept in
// engine/template-ricks/.
//
// BEFORE ANY STILL: bun tools/preflight.mjs NNN-slug   (in engine/; seconds, no render). stills.mjs and render.mjs stop
// on its findings. Stage by the rules in CLAUDE.md "Staging rules" and the findings will be few.
import * as THREE from 'three';
import { mapped, paint } from '@kit/toy/mat.js';
import { M, at, rbox, drum, crate, pebbles, tufts, forestHill, concreteTex, grassTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import timing from '../timing.json';

const { W, CUT } = timing;

const SUN = sunAt(MOOD.GOLDEN, 80, 24); // a low sun from camera right

export function buildMain() {
  const g = new THREE.Group();
  // ground, with scatter
  g.add(M(new THREE.PlaneGeometry(400, 400), mapped(grassTex(2, '#73894c', [100, 100]), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.03, 0], cast: false }));
  const slab = M(new THREE.PlaneGeometry(24, 16), mapped(concreteTex(4, 4), 0.86), { rot: [-Math.PI / 2, 0, 0], cast: false });
  slab.material.map.repeat.set(6, 4);
  g.add(slab, pebbles([-12, 8, 12, 9.5], 500, 7), tufts([-14, 8.2, 14, 12], 900, 5));
  g.add(at(forestHill({ w: 120, h: 60, d: 100, trees: 24000, seed: 3, size: 0.21 }), 0, -5, -70));
  // the hero prop goes here; these are dressing
  g.add(at(drum('#c44140'), 2.2, 0, -1.2), at(drum('#1981a0'), 2.9, 0, -0.9), at(crate(0.7, 2), -2.4, 0, -1.0, 0.3));
  const box = M(rbox(0.3, 0.3, 0.3, 0.03), paint('#f0b83a'), { at: [1.2, 0.85, 0.4] });
  g.add(M(rbox(0.6, 0.7, 0.5, 0.02), paint('#1981a0'), { at: [1.2, 0.35, 0.4] }), box);

  // acting: one line per action, timed to narration words
  const cast = makeCast(g);
  const hero = makeStickman({ costume: { kind: 'suit', jacket: '#3f5488', tie: '#c44140' }, hair: 'side', glasses: true });
  const r = cast.add('hero', hero, { at: [-3, 0, 1.2], yaw: 1.4 });
  r.at(W.first).walkTo([0.7, 0, 0.9], { yaw: 0.9 }).then.pickUp(box);
  r.at(W.second).lookAt([6, 1.6, 8]).face('smug').says(1.2);

  // dust under every footfall
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.24, color: '#b9ae9e', life: 0.55, spread: 0.2, opacity: 0.32, seed: Math.round(e.t * 100) });

  // ONE flight for the whole place: points the camera passes through, and the time it reaches each (T)
  const shots = [
    { name: 'main', from: CUT.a, to: CUT.end, in: 'cut', mood: SUN, shadow: 16,
      T: [CUT.a, W.second, CUT.end],
      pos: [[-1.5, 2.2, 9.5], [2.6, 2.0, 7.4], [3.4, 1.9, 5.6]],
      look: [[-1.5, 1.2, 1.0], [0.7, 1.3, 0.9], [0.8, 1.4, 0.9]],
      fov: [32, 30, 27], focus: [8.6, 6.8, 5.4], K: 70, band: 0.04 },
  ];
  // A looping video (timing.json "loop": true; optional since 2026-12-05) ends on frame 0's picture: the opening place adds
  //   loopBack(shots[0], CUT.back, timing.frames / timing.fps)      (import { loopBack } from '@kit/stage/flight.js')
  // as its last shot, and by then its update(t) has put every actor and prop back in its t = 0 pose.
  // Check the seam with: node tools/loopcheck.mjs NNN-slug
  // pill labels: numbers and verdicts that pop up beside things on their word (positions in this place's space)
  const labels = [['LABEL', { at: [0, 2.6, 0], from: W.second, to: CUT.end - 0.1, size: 0.05 }]];

  return { g, cast, shots, labels, update(t) { cast.update(t); dust.update(t); } };
}
