// 031: the world is six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights, one per visit (CUT.s1 to s10): Boston 1806, pond, Martinique, Boston 1806, Martinique, prison,
// Boston 1833, Calcutta, reveal, Calcutta.
import { makeWorld } from '@kit/stage/world.js';
import { buildBoston } from './places/boston.js';
import { buildPond } from './places/pond.js';
import { buildMartinique } from './places/martinique.js';
import { buildPrison } from './places/prison.js';
import { buildCalcutta } from './places/calcutta.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildBoston(),                                // flights 1, 4, 7: the wharf in 1806 (snow) and 1833
    buildPond(),                                  // flight 2: the frozen pond at Rockwood
    buildMartinique(),                            // flights 3, 5: the café, the quay where the ice melts
    buildPrison(),                                // flight 6: the debtors' prison
    buildCalcutta(),                              // flights 8, 10: the Tuscany arrives; the glass with ice
    buildReveal(),                                // flight 9: the cut-open hold
  ],
});
