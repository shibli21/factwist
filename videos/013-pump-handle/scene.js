// 013: the world is six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights, one per visit (CUT.s1 to s10 in timing.json):
//   street, map room, street, vestry, street, brewery, workhouse, map room (the reveal), board of health, street.
import { makeWorld } from '@kit/stage/world.js';
import { buildStreet } from './places/street.js';
import { buildMapRoom } from './places/maproom.js';
import { buildVestry } from './places/vestry.js';
import { buildBrewery } from './places/brewery.js';
import { buildWorkhouse } from './places/workhouse.js';
import { buildBoard } from './places/board.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildStreet(),     // flights 1, 3, 5, 10: Broad Street and its pump
    buildMapRoom(),    // flights 2 and 8: the lit model of Soho with the deaths as marks, and the cutaway of the well
    buildVestry(),     // flight 4: the parish board does not believe him
    buildBrewery(),    // flight 6: beer, not water
    buildWorkhouse(),  // flight 7: its own well
    buildBoard(),      // flight 9: the General Board of Health, 1855
  ],
});
