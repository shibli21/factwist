// 040: the world is four places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Eight flights and the loop: site, quay, bank, quay, site (capstan, the sailor), site (1840, dusk), reveal, and the loop
// shot back on the site (CUT.back), which flies into frame 0 (the video loops; see script.md).
import { makeWorld } from '@kit/stage/world.js';
import { buildSite } from './places/site.js';
import { buildQuay } from './places/quay.js';
import { buildBank } from './places/bank.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildSite(),                                  // the hook, the capstan and the laughing sailor, the light lit, the loop
    buildQuay(),                                  // the quay and the wreck; the model, the patent, the moorings, the plan
    buildBank(),                                  // the bare bank, the probe, the sinking tower
    buildReveal(),                                // the cut-away model
  ],
});
