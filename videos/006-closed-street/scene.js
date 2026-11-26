// 006: the world is five places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
import { makeWorld } from '@kit/stage/world.js';
import { buildStreet } from './places/street.js';
import { buildOffice } from './places/office.js';
import { buildStudy } from './places/study.js';
import { buildPuzzle } from './places/puzzle.js';
import { buildSeoul } from './places/seoul.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildStreet(),                                // shots 1, 3, 4, 8: Manhattan, 42nd Street and the avenue
    buildOffice(),                                // shot 2: the transportation commissioner's office
    buildStudy(),                                 // shot 5: Braess's study, 1968
    buildPuzzle(),                                // shot 6: the two-route puzzle board (the reveal)
    buildSeoul(),                                 // shot 7: Seoul, the expressway coming down
  ],
});
