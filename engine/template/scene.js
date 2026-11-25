// The world is a few places, each built in its own file (places/*.js) with its own acting, flight and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
import { makeWorld } from '@kit/stage/world.js';
import { buildMain } from './places/main.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildMain(),
    // buildNext(),                              // spaced 1500 m apart along x unless it gives an origin:
    // { ...buildSky(), origin: [0, 900, 3000] },
  ],
});
