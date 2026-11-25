// 005: the world is four places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
import { makeWorld } from '@kit/stage/world.js';
import { buildAirfield } from './places/airfield.js';
import { buildReveal } from './places/reveal.js';
import { buildSky } from './places/sky.js';
import { buildOffice } from './places/office.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildAirfield(),                              // shots 1-2, 4-7, 18
    buildReveal(),                                // shots 14-16
    { ...buildSky(), origin: [0, 900, 3000] },    // shots 3, 12-13: high above a cloud deck
    buildOffice(),                                // shots 8-11, 17
  ],
});
