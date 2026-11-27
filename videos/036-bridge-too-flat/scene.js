// 036: the world is five places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Nine flights, one per visit: arch (the hook), river (the 1830s), river (the bridge built), boardroom, river (the
// directors on the bank), arch (the gap), storm, reveal, river (the train) (CUT.s1 to s9 in timing.json).
import { makeWorld } from '@kit/stage/world.js';
import { buildArch } from './places/arch.js';
import { buildRiver } from './places/river.js';
import { buildBoardroom } from './places/boardroom.js';
import { buildStorm } from './places/storm.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildArch(),                                  // flights 1, 6: on the staging under the first arch
    buildRiver(),                                 // flights 2, 3, 5, 9: the Thames at Maidenhead
    buildBoardroom(),                             // flight 4: the directors
    buildStorm(),                                 // flight 7: the weather takes the timber
    buildReveal(),                                // flight 8: why it stands
  ],
});
