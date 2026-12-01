// 044: the world is six places (the reveal stage twice), each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Nine flights, one per visit (CUT.s1 to s8, then back): gallery (hook), roadway (1815), engine room, roadway (October,
// the warning at the doorway), gallery (the trial), pithead (November, the lamp cabin), the x-ray lamp, the cut-open tube, and the loop: back to the
// gallery, landing on frame 0's picture (timing.json "loop": true).
import { makeWorld } from '@kit/stage/world.js';
import { buildGallery } from './places/gallery.js';
import { buildRoadway } from './places/roadway.js';
import { buildEngine } from './places/engine.js';
import { buildPithead } from './places/pithead.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildGallery(),                               // flights 1, 5 and the loop: the hook; the trial alone in the gas
    buildRoadway(),                               // flights 2, 4: miners by candlelight, firedamp; the warning
    buildEngine(),                                // flight 3: the enginewright and the lamp he built
    buildPithead(),                               // flight 6: the better lamp at the lamp cabin
    buildReveal('lamp'),                          // flight 7: air and gas in through the tubes; it burns inside
    buildReveal('tube'),                          // flight 8: the walls soak up the heat; the flame dies
  ],
});
