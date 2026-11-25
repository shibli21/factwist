// 005-v2: the world is four places, each built in its own file with its own acting and its own shots. This file puts
// them far apart in one scene, shows only the one on screen, and joins their shots into the camera plan.
import * as THREE from 'three';
import { makeShots } from '@kit/toy/camera.js';
import { makeLabels } from '@kit/toy/labels.js';
import { buildAirfield } from './places/airfield.js';
import { buildReveal } from './places/reveal.js';
import { buildSky } from './places/sky.js';
import { buildOffice } from './places/office.js';
import { W, CUT } from './timing.js';

let plan = null;
export const cameraAt = (t) => plan.cameraAt(t);

export function buildWorld() {
  const g = new THREE.Group();
  const sky = buildSky();
  const places = [
    { p: buildAirfield(), origin: [0, 0, 0], on: (t) => t < CUT.s3 || (t >= CUT.s4 && t < CUT.s8) || t >= CUT.s18 },
    { p: buildReveal(), origin: [-1200, 0, 0], on: (t) => t >= CUT.s14 && t < CUT.s17 },
    { p: sky, origin: [0, 900, 3000], on: (t) => (t >= CUT.s3 && t < CUT.s4) || (t >= CUT.s12 && t < CUT.s14) },
    { p: buildOffice(), origin: [2400, 0, 0], on: (t) => (t >= CUT.s8 && t < CUT.s12) || (t >= CUT.s17 && t < CUT.s18) },
  ];
  for (const pl of places) {
    pl.p.g.position.set(...pl.origin);
    g.add(pl.p.g);
  }
  const shots = places.flatMap((pl) => pl.p.shots.map((s) => ({ ...s, origin: pl.origin }))).sort((a, b) => a.from - b.from);
  plan = makeShots(shots);

  // pill labels (the only words on screen besides signs and captions)
  const labels = makeLabels();
  g.add(labels.g);
  labels.add('TOO HEAVY', { at: [-116 + 7.2, 5.3, 4.9], from: W.tooHeavy, to: 12.1, rim: '#ff6b5a', icon: 'x', size: 0.052 });
  for (const pl of places) for (const [text, o] of pl.p.labels || []) {
    const a = o.at, org = pl.origin;
    labels.add(text, { ...o, at: typeof a === 'function' ? (t) => { const v = a(t); return [v[0] + org[0], v[1] + org[1], v[2] + org[2]]; } : [a[0] + org[0], a[1] + org[1], a[2] + org[2]] });
  }
  labels.add('1943', { at: [sky.labelAt.y1943[0], sky.labelAt.y1943[1] + 900, sky.labelAt.y1943[2] + 3000], from: W.y1943, to: CUT.s4 - 0.05, size: 0.07 });
  labels.add('ARMOUR HERE', { at: [-100 + 11.62, 2.5, 7.1], from: 19.52, to: CUT.s8 - 0.05, icon: 'tick', size: 0.05 });

  return {
    g,
    update(t, camPos, camera, c) {
      for (const pl of places) {
        pl.p.g.visible = pl.on(t);
        if (pl.p.g.visible) pl.p.update(t, camPos, camera);
      }
      labels.update(t, camera, c ? c.focus : 8);
    },
  };
}
