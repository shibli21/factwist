// 005: the world is four places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Seven flights, one per visit: airfield, sky, airfield, office, sky, reveal, airfield (CUT.s1 to s7 in timing.json).
import { makeWorld } from '@kit/stage/world.js';
import { buildAirfield } from './places/airfield.js';
import { buildReveal } from './places/reveal.js';
import { buildSky } from './places/sky.js';
import { buildOffice } from './places/office.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildAirfield(),                              // flights 1, 3, 7: the hero bomber, the weighbridge and row, the runway
    buildReveal(),                                // flight 6
    { ...buildSky(), origin: [0, 900, 3000] },    // flights 2, 5: high above a cloud deck
    buildOffice(),                                // flight 4
  ],
});
