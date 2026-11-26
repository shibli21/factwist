// 028: the world is five places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Eleven flights, one per visit: camp, castle, camp, castle, hall, camp, castle, hall, reveal, round, round (CUT.s1 to s11).
import { makeWorld } from '@kit/stage/world.js';
import { buildCamp } from './places/camp.js';
import { buildCastle } from './places/castle.js';
import { buildHall } from './places/hall.js';
import { buildReveal } from './places/reveal.js';
import { buildRound } from './places/round.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildCamp(),                                  // flights 1, 3, 6: the pig pen, an engine, the king's table and the road
    buildCastle(),                                // flights 2, 4, 7: the keep from outside; the corner falls
    buildHall(),                                  // flights 5, 8: inside the keep, before and after the fall
    buildReveal(),                                // flight 9: the cut-open mine under the corner
    buildRound(),                                 // flights 10, 11: the corner rebuilt round, then today
  ],
});
