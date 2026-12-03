// 043: the world is four places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights, one per visit: room, street, room, office, room, office, room, office, reveal (CUT.s1 to s9), then
// the loop: room again (CUT.back), flying into frame 0.
import { makeWorld } from '@kit/stage/world.js';
import { buildRoom } from './places/room.js';
import { buildStreet } from './places/street.js';
import { buildOffice } from './places/office.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildRoom(),                                  // flights 1, 3, 5, 7 and the loop: the playroom (the hook, 4:12, the notice, taken down)
    buildStreet(),                                // flight 2: Haifa 1998, the day-care that closes at four
    buildOffice(),                                // flights 4, 6, 8: the economists, the model, the tally board
    buildReveal(),                                // flight 9: the balance scale: a favour, a price, then free
  ],
});
