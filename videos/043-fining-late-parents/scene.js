// 043: the world is four places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights, one per visit: room, street, room, office, room, office, room, office, street, reveal (CUT.s1 to s10).
import { makeWorld } from '@kit/stage/world.js';
import { buildRoom } from './places/room.js';
import { buildStreet } from './places/street.js';
import { buildOffice } from './places/office.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildRoom(),                                  // flights 1, 3, 5, 7: the playroom (the hook, 4:12, the notice, taken down)
    buildStreet(),                                // flights 2, 9: Haifa 1998; the late parents and the teacher in the window
    buildOffice(),                                // flights 4, 6, 8: the economists, the model, the tally board
    buildReveal(),                                // flight 10: the balance scale, a favour, then a price
  ],
});
