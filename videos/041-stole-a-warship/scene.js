// 041: the world is six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights (CUT.s1 to s9 in timing.json): wharf (night, the hat), wharf (day, earlier), wharf (night, the officers
// go ashore), cabin, second wharf, harbour (the forts), Onward, reveal, Congress, and the loop: back to the wharf at
// night, landing on frame 0's picture (timing.json "loop": true).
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
    buildWharf(),                                 // flights 1, 2, 2b, 4 and the loop: the hat; by day; the officers; the families
    buildCabin(),                                 // flight 3: the plan and the crewman's questions
    buildHarbour(),                               // flight 5: the forts, the disguise, the whistle, Fort Sumter
    buildOnward(),                                // flight 6: the gun, the sheet, alongside, freedom
    buildReveal(),                                // flight 7: why the disguise worked
    buildCongress(),                              // flight 8: 1875
  ],
});
