// 014: the world is four places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Eight flights: promenade, manhattan, manhattan, office, promenade, reveal, reveal, promenade (CUT.s1 to s8).
// Two back-to-back pairs share a place because the time jumps: manhattan (opening day, then six days later) and
// reveal (the design, then 1878).
import { makeWorld } from '@kit/stage/world.js';
import { buildPromenade } from './places/promenade.js';
import { buildManhattan } from './places/manhattan.js';
import { buildOffice } from './places/office.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildPromenade(),   // flights 1, 5, 8: the night of 17 May 1884 on the promenade
    buildManhattan(),   // flights 2, 3: May 1883 by day, the ferry, then the stairs
    buildOffice(),      // flight 4: the offer, NO, a year later YES
    buildReveal(),      // flights 6, 7: the cables and wires, then 1878's bad wire
  ],
});
