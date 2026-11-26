// 025: the world is four places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Nine flights, one per visit (CUT.s1 to s9 in timing.json):
//   van (hook), city gate, city street and bridge, riverbank (the found mine), van, van at dusk, city (intact), reveal, van
import { makeWorld } from '@kit/stage/world.js';
import { buildVan } from './places/van.js';
import { buildCity } from './places/city.js';
import { buildRiver } from './places/river.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildVan(),                                   // flights 1, 5, 6, 9
    buildCity(),                                  // flights 2, 3, 7
    buildRiver(),                                 // flight 4
    buildReveal(),                                // flight 8
  ],
});
