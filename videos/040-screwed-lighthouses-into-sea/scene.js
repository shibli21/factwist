// 040: the world is four places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Eight flights, one per visit: site, quay, bank, quay, site, site, site, reveal (CUT.hook to CUT.reveal in timing.json).
// The three site flights in a row are three different times (building, finished by day, lit at dusk); see script.md.
import { makeWorld } from '@kit/stage/world.js';
import { buildSite } from './places/site.js';
import { buildQuay } from './places/quay.js';
import { buildBank } from './places/bank.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildSite(),                                  // flights 1, 5, 6, 7: the building work, the finished light, the lamp lit
    buildQuay(),                                  // flights 2, 4: Mitchell on the quay; the sailor, the model, the patent
    buildBank(),                                  // flight 3: the bare bank, the probe, the wreck, the sinking tower
    buildReveal(),                                // flight 8: the cut-away model
  ],
});
