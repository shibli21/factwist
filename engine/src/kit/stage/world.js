// The World: a video's places, put far apart in one scene, with their flights joined into one camera.
//
//   export const buildWorld = () => makeWorld({ look: 'toy', places: [buildAirfield(), buildOffice(), { ...buildSky(), origin: [0, 900, 3000] }] });
//
// A place is { g, update(t, camPos, camera, c), shots, labels?, origin? }, built in its own coordinates.
//   shots    its flights (see flight.js); positions are relative to the place
//   labels   [[text, opts], ...] pill labels (Glossy Toy); opts.at is relative to the place, a point or a function of t
//   origin   where the place sits in the world. Left out, places are spaced SPACING apart along x in list order.
// A place is shown, and updated, only while one of its own shots is on screen.
// `joins` adds joins that are not a shot's `in` (a dip or a push); see flight.js.
// continuous: true (2026-12-06, the Ricks Clips camera): the places are neighbouring parts of ONE world, placed at their
//   `origin`s, all shown and updated together, so a shot can fly in from any of them (`in: 'fly'`). A place marked
//   `apart: true` (a cutaway stage, an analogy) stays its own world: shown only while its shots are on screen, and
//   reached by a dissolve or a cut.
// Returns { g, update(t, camPos, camera, c), cameraAt(t), shots }: everything the stage needs.
import * as THREE from 'three';
import { makeFlight } from './flight.js';
import { makeLabels } from '../toy/labels.js';
import { separateCoplanar } from './coplanar.js';

export const SPACING = 1500;

export function makeWorld({ look = 'toy', places, joins = [], continuous = false }) {
  if (!places?.length) throw new Error('makeWorld needs at least one place');
  const g = new THREE.Group();
  let auto = 0;
  const shots = [];
  places.forEach((p, i) => {
    if (!p.g || !p.shots?.length) throw new Error(`Place ${i} needs a group (g) and at least one shot`);
    const origin = p.origin || [SPACING * auto++, 0, 0];
    p.g.position.set(...origin);
    g.add(p.g);
    for (const s of p.shots) shots.push({ ...s, origin, place: i });
    p.origin = origin;
    separateCoplanar(p.g); // flat surfaces built in one plane would z-fight (flicker): one is moved 1.5 mm off
  });
  const inWorld = (i) => continuous && !places[i].apart;
  const flight = makeFlight(shots, { look, joins, canFly: (a, b) => a.place === b.place || (inWorld(a.place) && inWorld(b.place)) });

  const withLabels = places.filter((p) => p.labels?.length);
  const labels = withLabels.length ? makeLabels() : null;
  if (labels) {
    g.add(labels.g);
    for (const p of withLabels) for (const [text, o] of p.labels) {
      const [x, y, z] = p.origin, a = o.at;
      const shift = (v) => [v[0] + x, v[1] + y, v[2] + z];
      labels.add(text, { ...o, at: typeof a === 'function' ? (t) => shift(a(t)) : shift(a) });
    }
  }

  return {
    g,
    places, // (for checks such as tools/spatialcheck.mjs: each place's g, cast and shots)
    shots: flight.shots,
    cameraAt: flight.cameraAt,
    blendAt: flight.blendAt,
    update(t, camPos, camera, c, ref) { // (ref: the frame's own { t, camera } under motion blur, for the labels)
      const on = flight.shots[c?.shot ?? flight.shotIndex(t)].place; // (c.shot: a dissolve draws its shots in turn)
      places.forEach((p, i) => {
        p.g.visible = i === on || (inWorld(i) && inWorld(on));
        if (p.g.visible) p.update(t, camPos, camera, c);
      });
      if (labels) labels.update(t, camera, c ? c.focus : 8, ref);
    },
  };
}
