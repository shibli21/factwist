// 041: the world is six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights, one per visit: wharf (night), wharf (day, earlier), cabin, second wharf, harbour (Fort Sumter), Onward,
// harbour (at sea), Onward, reveal, Congress (CUT.s1 to s10 in timing.json).
import { makeWorld } from '@kit/stage/world.js';
import { buildWharf } from './places/wharf.js';
import { buildCabin } from './places/cabin.js';
import { buildHarbour } from './places/harbour.js';
import { buildOnward } from './places/onward.js';
import { buildReveal } from './places/reveal.js';
import { buildCongress } from './places/congress.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildWharf(),                                 // flights 1, 2, 4: the hat; the Planter by day; the families
    buildCabin(),                                 // flight 3: the plan and the crewman's questions
    buildHarbour(),                               // flights 5, 7: past Fort Sumter; out at sea
    buildOnward(),                                // flights 6, 8: the gun; the sheet, alongside, freedom
    buildReveal(),                                // flight 9: why the sheet mattered
    buildCongress(),                              // flight 10: 1875
  ],
});
