// The world is a few places, each built in its own file with its own acting and its own camera flight. This file puts
// them far apart in one scene, shows only the one on screen, and joins their flights into the camera plan.
import * as THREE from 'three';
import { makeShots } from '@kit/toy/camera.js';
import { makeLabels } from '@kit/toy/labels.js';
import { buildMain } from './places/main.js';
import { W, CUT } from './timing.js';

let plan = null;
export const cameraAt = (t) => plan.cameraAt(t);

export function buildWorld() {
  const g = new THREE.Group();
  // { p: the place, origin: where it sits, on(t): is it on screen }
  const places = [
    { p: buildMain(), origin: [0, 0, 0], on: () => true },
  ];
  for (const pl of places) {
    pl.p.g.position.set(...pl.origin);
    g.add(pl.p.g);
  }
  plan = makeShots(places.flatMap((pl) => pl.p.shots.map((s) => ({ ...s, origin: pl.origin }))).sort((a, b) => a.from - b.from));

  // pill labels: numbers and verdicts that pop up beside things, on their word
  const labels = makeLabels();
  g.add(labels.g);
  labels.add('LABEL', { at: [0, 2.6, 0], from: W.second, to: CUT.end - 0.1, size: 0.05 });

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
