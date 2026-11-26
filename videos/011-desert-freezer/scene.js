// 011: the world is four places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights, one per visit: site, market, site, site (night), site (dawn), market, site (summer), reveal (night),
// reveal (day), kitchen (CUT.s1 to s10 in timing.json).
import { makeWorld } from '@kit/stage/world.js';
import { buildSite } from './places/site.js';
import { buildMarket } from './places/market.js';
import { buildReveal } from './places/reveal.js';
import { buildKitchen } from './places/kitchen.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildSite(),       // flights 1, 3, 4, 5, 7: the pit, the build, the winter night and dawn, the summer door
    buildMarket(),     // flights 2, 6: the hot street and the sweating merchant
    buildReveal(),     // flights 8, 9: the cut-open yakhchal by night and by day
    buildKitchen(),    // flight 10: the word for a fridge
  ],
});
