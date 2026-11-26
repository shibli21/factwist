// 004: the world is five places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
import { makeWorld } from '@kit/stage/world.js';
import { buildMoss } from './places/moss.js';
import { buildRoom } from './places/room.js';
import { buildCrossing } from './places/crossing.js';
import { buildReveal } from './places/reveal.js';
import { buildToday } from './places/today.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildMoss(),                                  // shots 1, 3, 5, 6: the bog in 1826 to 1829
    buildRoom(),                                  // shots 2, 4: the committee room, 1825
    buildCrossing(),                              // shot 7: Rocket crosses, January 1830
    buildReveal(),                                // shot 8: the cut-open bog and the floating mat
    buildToday(),                                 // shot 9: the line today
  ],
});
