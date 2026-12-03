// 055: the world is six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Twelve flights: hut one (hook), Havana (the old belief), the hall (1881), Camp Lazear (1900), hut one (the test),
// Havana (the newspaper), the camp (morning: all healthy), hut two (the mosquitoes, Moran), hut two (Christmas),
// the reveal, Havana (1901, the barrels), and the loop back into hut one (timing.json "loop": true).
import { makeWorld } from '@kit/stage/world.js';
import { buildHut } from './places/hut.js';
import { buildHavana } from './places/havana.js';
import { buildHall } from './places/hall.js';
import { buildCamp } from './places/camp.js';
import { buildHut2 } from './places/hut2.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildHut(),    // flights s1, s4 and the loop back
    buildHavana(), // flights s2, s5, s9
    buildHall(),   // flight s2b
    buildCamp(),   // flights s3, s6
    buildHut2(),   // flights s7, s7b
    buildReveal(), // flight s8
  ],
});
