// 039: the world is six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights (CUT.s1 to s9, then CUT.back): home (van), kitchen (the deal), store, home (garage), kitchen (evening,
// the catch), hall, post office, home (the miles arrive), reveal, and home again, flying into frame 0 (the video loops).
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
    buildHome(),                                  // flights 1, 4, 8 and the loop: the van; the garage; the mailbox
    buildKitchen(),                               // flights 2, 5: the deal; the catch (evening)
    buildStore(),                                 // flight 3: a barcode on every cup
    buildHall(),                                  // flight 6: the volunteers peel
    buildPost(),                                  // flight 7: in the mail
    buildReveal(),                                // flight 9: paid by the barcode
  ],
});
