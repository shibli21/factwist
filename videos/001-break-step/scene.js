// 001: the world is three places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
import { makeWorld } from '@kit/stage/world.js';
import { buildOrders } from './places/orders.js';
import { buildBroughton } from './places/broughton.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildOrders(),      // shots 1 and 6: the order, the bridge that stays up
    buildBroughton(),   // shots 2, 3 and 5: the road, the deck, the shallows
    buildReveal(),      // shot 4: the beat and the swing
  ],
});
