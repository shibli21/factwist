// 103: the world is seven places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights: tower (day, the hook), cafe (the paper, the forger), hotel (the dealers arrive), suite (the secret),
// corridor (the doubt, the confession), office (day: the payment), station (the train to Vienna; weeks later, no news),
// tower (night: the second sale and the flight), office (night: the reveal).
import { makeWorld } from '@kit/stage/world.js';
import { buildTower } from './places/tower.js';
import { buildCafe } from './places/cafe.js';
import { buildHotel } from './places/hotel.js';
import { buildSuite } from './places/suite.js';
import { buildCorridor } from './places/corridor.js';
import { buildOffice } from './places/office.js';
import { buildStation } from './places/station.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildTower(),                                 // flights 1 and 9: the hook by day, the return at night
    buildCafe(),                                  // flight 2
    buildHotel(),                                 // flight 3
    buildSuite(),                                 // flight 4
    buildCorridor(),                              // flight 5
    buildOffice(),                                // flights 6 (day) and 10 (night, the reveal)
    buildStation(),                               // flights 7 (Paris) and 8 (Vienna, weeks later)
  ],
});
