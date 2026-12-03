// 047: the world is six places, each built in its own file with its own acting, flight and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Nine flights: mud (hook), studio (angels), woods (the bird), mud (the 1896 test), studio (flamingos), study
// (Roosevelt, 1911: the one flash), Cott's desk (1940), the reveal, and the loop back to the mud, landing on frame 0's
// picture (timing.json "loop": true).
import { makeWorld } from '@kit/stage/world.js';
import { buildMud } from './places/mud.js';
import { buildStudio } from './places/studio.js';
import { buildWoods } from './places/woods.js';
import { buildStudy } from './places/study.js';
import { buildCott } from './places/cott.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildMud(),                                   // flights 1, 4 and the loop: the hook, the 1896 test
    buildStudio(),                                // flights 2, 5: the angel; every animal hides, the flamingos
    buildWoods(),                                 // flight 3: the bird, dark on top and pale below
    buildStudy(),                                 // flight 6: Roosevelt scoffs, 1911
    buildCott(),                                  // flight 7: Cott, 1940
    buildReveal(),                                // flight 8: the mechanism
  ],
});
