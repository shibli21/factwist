// 010: the world is four places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Nine flights, one per visit (CUT.s1 to s9 in timing.json):
//   casino (hook), mill, casino (six tables), room (night), casino (wins), casino (night swap), casino (morning),
//   reveal, casino (later)
import { makeWorld } from '@kit/stage/world.js';
import { buildCasino } from './places/casino.js';
import { buildMill } from './places/mill.js';
import { buildRoom } from './places/room.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildCasino(),   // flights 1, 3, 5, 6, 7, 9: the hall, the six tables, the hero wheel
    buildMill(),     // flight 2
    buildRoom(),     // flight 4
    buildReveal(),   // flight 8
  ],
});
