// 021: the world is six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights, one per visit (CUT.s1 to s10 in timing.json):
//   lab (hook), street, office, lab, street (from a window), lab, lab in 1943, reveal, workshop, ceremony
import { makeWorld } from '@kit/stage/world.js';
import { buildLab } from './places/lab.js';
import { buildStreet } from './places/street.js';
import { buildOffice } from './places/office.js';
import { buildReveal } from './places/reveal.js';
import { buildMint } from './places/mint.js';
import { buildCeremony } from './places/ceremony.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildLab(),                                   // flights 1, 4, 6, 7
    buildStreet(),                                // flights 2, 5
    buildOffice(),                                // flight 3
    buildReveal(),                                // flight 8
    buildMint(),                                  // flight 9
    buildCeremony(),                              // flight 10
  ],
});
