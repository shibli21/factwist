// 060: the world is five places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Eight flights: court (hook), shop (the rule and the layers), office (1927, 1991, biscuit), court (biscuit size, the
// giant cake, the shrug, size: biscuit), bakery (left out to go stale), reveal (cake goes hard, biscuit goes soft, the
// stale Jaffa Cake is hard), court (the ruling), and the loop back to the hook's first pose (timing.json "loop": true).
import { makeWorld } from '@kit/stage/world.js';
import { buildCourt } from './places/court.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildCourt(),                                 // flights 1, 4, 7 and the loop
  ],
});
