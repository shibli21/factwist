// 003: the world is its places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
import { makeWorld } from '@kit/stage/world.js';
import { buildHall } from './places/hall.js';
import { buildStreet } from './places/street.js';
import { buildWorkshop } from './places/workshop.js';
import { buildReveal } from './places/reveal.js';
import { buildBroadway } from './places/broadway.js';
import { buildToday } from './places/today.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildHall(),                                  // shots 1 and 5: the Crystal Palace
    buildStreet(),                                // shots 2 and 3: a New York street, a warehouse
    buildWorkshop(),                              // shot 4: Otis's shop in Yonkers
    buildReveal(),                                // shot 6: the x-ray of the spring and catches
    buildBroadway(),                              // shot 7: Broadway, 1857, the first safe passenger lift
    buildToday(),                                 // shot 8: a lift today, its safety gear grabbing the rails
  ],
});
