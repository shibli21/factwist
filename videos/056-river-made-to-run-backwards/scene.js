// 056: the world is six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Eleven flights, one per visit: the river mouth today (hook), the mouth before 1871 (the woman, the sewage, the
// intake), the old canal in 1871, the mouth in the 1885 storm, the great cut (1892, the farmer), St. Louis (Missouri
// objects), the canal gates (January 1900), the mouth as the river turns, St. Louis in 1906, the reveal (the land in
// section), and the loop back to the mouth, landing on frame 0's picture (timing.json "loop": true).
import { makeWorld } from '@kit/stage/world.js';
import { buildMouth } from './places/mouth.js';
import { buildCanal } from './places/canal.js';
import { buildCut } from './places/cut.js';
import { buildStLouis } from './places/stlouis.js';
import { buildGates } from './places/gates.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildMouth(),                                 // flights 1, 2, 4, 8 and the loop
    buildCanal(),                                 // flight 3: 1871
    buildCut(),                                   // flight 5: the great cut and the farmer
    buildStLouis(),                               // flights 6 and 9: Missouri, 1900 and 1906
    buildGates(),                                 // flight 7: January 1900
    buildReveal(),                                // flight 10: the land cut in half
  ],
});
