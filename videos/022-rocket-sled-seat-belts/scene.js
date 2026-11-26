// 022: the world is five places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Seven flights, one per visit (CUT.s1 to s7 in timing.json):
//   muroc (hook), lab (the problem), muroc (the dummy; he climbs aboard and rides), lab (the wrist; the dummy's
//   dial), holloman (1954: the run and the stop), reveal (the harness), drive (later: seat belts in cars)
import { makeWorld } from '@kit/stage/world.js';
import { buildMuroc } from './places/muroc.js';
import { buildLab } from './places/lab.js';
import { buildHolloman } from './places/holloman.js';
import { buildReveal } from './places/reveal.js';
import { buildDrive } from './places/drive.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildMuroc(),      // flights 1, 3: the California track, late 1940s
    buildLab(),        // flights 2, 4: the test workshop by the track
    buildHolloman(),   // flight 5: New Mexico, December 1954
    buildReveal(),     // flight 6: the x-ray model and the harness
    buildDrive(),      // flight 7: later, a street and a convertible
  ],
});
