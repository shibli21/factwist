// 034: the world is eight places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Twelve flights (CUT.s1 to s11, then CUT.back): lab, Perth, pathology, meeting room, animal room, meeting room, lab
// (1984), lab (days later), endoscopy, reveal, the prize, and the lab again, flying into frame 0 (the video loops).
import { makeWorld } from '@kit/stage/world.js';
import { buildLab } from './places/lab.js';
import { buildPerth } from './places/perth.js';
import { buildPathology } from './places/pathology.js';
import { buildSeminar } from './places/seminar.js';
import { buildPiggery } from './places/piggery.js';
import { buildEndo } from './places/endo.js';
import { buildReveal } from './places/reveal.js';
import { buildNobel } from './places/nobel.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildLab(),                                   // flights 1, 7, 8 and the loop: the brew; 1984; days later
    buildPerth(),                                 // flight 2: outside Royal Perth Hospital
    buildPathology(),                             // flight 3: Warren's microscope, Marshall joins
    buildSeminar(),                               // flights 4 and 6: the sceptic laughs; the critics double down
    buildPiggery(),                               // flight 5: rejected letters and the piglets
    buildEndo(),                                  // flight 9: the second look
    buildReveal(),                                // flight 10: mucus, spirals, acid, heal and relapse
    buildNobel(),                                 // flight 11: 2005
  ],
});
