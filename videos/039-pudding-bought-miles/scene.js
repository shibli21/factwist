// 039: the world is six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights, one per visit: home (van), kitchen, store, kitchen (evening), home (garage), hall, post office,
// hall (cups go out), home (the miles arrive), reveal (CUT.s1 to s10 in timing.json).
import { makeWorld } from '@kit/stage/world.js';
import { buildHome } from './places/home.js';
import { buildKitchen } from './places/kitchen.js';
import { buildStore } from './places/store.js';
import { buildHall } from './places/hall.js';
import { buildPost } from './places/post.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildHome(),                                  // flights 1, 5, 9: the van; the garage; the mailbox
    buildKitchen(),                               // flights 2, 4: the promotion; the evening peeling
    buildStore(),                                 // flight 3: 25 cents a cup
    buildHall(),                                  // flights 6, 8: the volunteers peel; the cups go out
    buildPost(),                                  // flight 7: send them in
    buildReveal(),                                // flight 10: each barcode counted the same
  ],
});
