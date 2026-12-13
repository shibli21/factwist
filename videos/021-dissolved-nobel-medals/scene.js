// 021 (the Ricks Clips rebuild, 2026-12-05): the world is seven places, each built in its own file with its own
// acting and flights. makeWorld puts them far apart, shows only the one on screen and joins their flights into one
// camera. Thirteen flights (CUT in timing.json; the place cards are in script.md). The lab is built four times, once
// per story time, so no visit inherits another's state.
import { makeWorld } from '@kit/stage/world.js';
import { buildLab } from './places/lab.js';
import { buildOffice } from './places/office.js';
import { buildGarden } from './places/garden.js';
import { buildInstitute } from './places/institute.js';
import { buildReveal } from './places/reveal.js';
import { buildMint } from './places/mint.js';
import { buildCeremony } from './places/ceremony.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildLab('40'),                               // flights 1, 5, 6: April 1940
    buildOffice(),                                // flights 2, 3: Bohr's office
    buildGarden(),                                // flight 4: the garden
    buildInstitute(),                             // flight 7: December 1943, the troops arrive
    buildLab('43'),                               // flight 8: the search
    buildReveal(),                                // flight 9: inside the jar
    buildLab('45a'),                              // flight 10: after the war, Hevesy comes back
    buildLab('45b'),                              // flight 11: the gold pulled back out
    buildMint(),                                  // flight 12: the medals struck again
    buildCeremony(),                              // flight 13: Chicago, 1952
  ],
});
