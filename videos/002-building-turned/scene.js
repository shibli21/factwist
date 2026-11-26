// 002: the world is four places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
import { makeWorld } from '@kit/stage/world.js';
import { buildStreet } from './places/street.js';
import { buildBoardroom } from './places/boardroom.js';
import { buildOffice } from './places/office.js';
import { buildCutaway } from './places/cutaway.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildStreet(),                                // s1 hook, s2 before, s5 the work, s7 the snail, s9 the door and the turn
    buildBoardroom(),                             // s3
    buildOffice(),                                // s4, s6
    buildCutaway(),                               // s8
  ],
});
