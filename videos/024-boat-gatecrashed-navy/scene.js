// 024: the world is four places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Seven flights, one per visit: spithead, works, tyne, works, spithead, reveal, tyne (CUT.s1 to s7 in timing.json).
import { makeWorld } from '@kit/stage/world.js';
import { buildSpithead } from './places/spithead.js';
import { buildWorkshop } from './places/workshop.js';
import { buildTyne } from './places/tyne.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildSpithead(),                              // flights 1, 5: the hook and the Jubilee lines; the review run
    buildWorkshop(),                              // flights 2, 4: the turbine and the pistons; re-engined
    buildTyne(),                                  // flights 3, 7: the first trials; the turbine destroyer
    buildReveal(),                                // flight 6: under the water, one screw against nine
  ],
});
