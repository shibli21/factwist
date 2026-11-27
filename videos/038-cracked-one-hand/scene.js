// 038: the world is five places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Nine flights, one per visit: study (hook, 1998), kitchen (childhood), den (the rule), kitchen (adulthood),
// den (fifty years, the check), theatre (2009), study (the report), reveal (the MRI), den (the last word)
// (CUT.s1 to s9 in timing.json).
import { makeWorld } from '@kit/stage/world.js';
import { buildStudy } from './places/study.js';
import { buildKitchen } from './places/kitchen.js';
import { buildDen } from './places/den.js';
import { buildTheatre } from './places/theatre.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildStudy(),                                 // flights 1, 7: the hook and 1998; the report
    buildKitchen(),                               // flights 2, 4: childhood; years later
    buildDen(),                                   // flights 3, 5, 9: the two giant hands
    buildTheatre(),                               // flight 6: 2009
    buildReveal(),                                // flight 8: the joint and the MRI
  ],
});
