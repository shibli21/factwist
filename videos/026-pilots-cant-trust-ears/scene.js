// 026: the world is four places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Nine flights, one per visit: exam, field, sky (cloud), exam, field, exam, sky (1930), reveal, exam (CUT.s1 to s9).
import { makeWorld } from '@kit/stage/world.js';
import { buildExam } from './places/exam.js';
import { buildField } from './places/field.js';
import { buildSky } from './places/sky.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildExam(),                                  // flights 1, 4, 6, 9: the spinning chair
    buildField(),                                 // flights 2, 5: the surgeon's hut, the hangar bench
    buildSky([0, 0, 6000]),                       // flights 3, 7: the cloud (years before) and the plains (1930)
    buildReveal(),                                // flight 8: the inner ear
  ],
});
