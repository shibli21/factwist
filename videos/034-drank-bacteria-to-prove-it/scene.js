// 034: the world is seven places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Nine flights, one per visit: lab, Perth, pathology, meeting room, lab (1984), lab (days later), endoscopy, reveal,
// the prize (CUT.s1 to s9 in timing.json).
import { makeWorld } from '@kit/stage/world.js';
import { buildLab } from './places/lab.js';
import { buildPerth } from './places/perth.js';
import { buildPathology } from './places/pathology.js';
import { buildSeminar } from './places/seminar.js';
import { buildEndo } from './places/endo.js';
import { buildReveal } from './places/reveal.js';
import { buildNobel } from './places/nobel.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildLab(),                                   // flights 1, 5, 6: the brew; 1984; days later
    buildPerth(),                                 // flight 2: outside Royal Perth Hospital
    buildPathology(),                             // flight 3: Warren's microscope, Marshall joins
    buildSeminar(),                               // flight 4: the sceptic
    buildEndo(),                                  // flight 7: the second look
    buildReveal(),                                // flight 8: mucus, spirals, acid, inflammation
    buildNobel(),                                 // flight 9: 2005
  ],
});
