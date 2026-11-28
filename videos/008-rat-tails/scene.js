// 008: the world is seven places, each built in its own file with its own acting, flights and labels.
// (the quarter is two places: the street with its bathroom, and the sewer main under it.)
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
import { makeWorld } from '@kit/stage/world.js';
import { buildOffice } from './places/office.js';
import { buildQuarter } from './places/quarter.js';
import { buildSewer } from './places/sewer.js';
import { buildStreet } from './places/street.js';
import { buildYard } from './places/yard.js';
import { buildCountry } from './places/country.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildOffice(),                                // flights 1 and 4: the hook, the clever idea, the old rat catcher
    buildQuarter(),                               // flights 2 and 5: the French quarter boulevard and the open bathroom
    buildQuarter('main'),                         // flight 3: the new sewer under the street, cut open, where the rats breed
    buildSewer(),                                 // flight 3: the sewer crews and their strike
    buildStreet(),                                // flights 5 and 8: the evening of the tailless rats; 1903
    buildYard(),                                  // flight 6: the reveal
    buildCountry(),                               // flight 7: smuggling and the rat farms
  ],
});
