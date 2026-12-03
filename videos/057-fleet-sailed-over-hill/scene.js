// 057: the world is four places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten shots (CUT.s1 to s9, then back): hill (hook), camp (1453), mouth (the chain, the four ships), wall (the guard
// laughs), mouth (dusk: Mehmed turns to the hill), wall (22 April: galleys inside), mouth (the chain is whole),
// wall (a new front), hill (the reveal), and the loop: back to the hill, landing on frame 0's picture.
import { makeWorld } from '@kit/stage/world.js';
import { buildHill } from './places/hill.js';
import { buildCamp } from './places/camp.js';
import { buildMouth } from './places/mouth.js';
import { buildWall } from './places/wall.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildHill(),  // flights 1 and 9, and the loop
    buildCamp(),  // flight 2
    buildMouth(), // flights 3, 5, 7
    buildWall(),  // flights 4, 6, 8
  ],
});
