// 016: the world is five places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights, one per visit (CUT.s1 to s10 in timing.json):
//   1 house, 2 dmv, 3 house, 4 dmv, 5 street (crosswalk), 6 house, 7 street (meter), 8 reveal, 9 court, 10 house
import { makeWorld } from '@kit/stage/world.js';
import { buildHouse } from './places/house.js';
import { buildDMV } from './places/dmv.js';
import { buildStreet } from './places/street.js';
import { buildReveal } from './places/reveal.js';
import { buildCourt } from './places/court.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildHouse(),                                 // flights 1, 3, 6, 10: the Datsun, the mailbox, the mountain of notices
    buildDMV(),                                   // flights 2, 4: the form, the new plates, the letter
    buildStreet(),                                // flights 5, 7: the crosswalk; the officer and the plate box
    buildReveal(),                                // flight 8: the computer finds one car
    buildCourt(),                                 // flight 9: write NONE instead
  ],
});
