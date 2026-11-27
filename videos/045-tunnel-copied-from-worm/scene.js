// 045: the world is six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights, one per visit: river (hook), section, river (the onlooker), tunnel (1825, the flood), river (stopped),
// tunnel (restart, the other bank), opened (1843), today (the train), opened (the stairs), reveal (CUT.s1 to s10).
import { makeWorld } from '@kit/stage/world.js';
import { buildRiver } from './places/river.js';
import { buildSection } from './places/section.js';
import { buildTunnel } from './places/tunnel.js';
import { buildOpened } from './places/opened.js';
import { buildToday } from './places/today.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildRiver(),                                 // flights 1, 3, 5: the hook, the onlooker, the works stopped
    buildSection(),                               // flight 2: soft ground, the water overhead
    buildTunnel(),                                // flights 4, 6: 1825 and the flood; the restart and the other bank
    buildOpened(),                                // flights 7, 9: 1843 in the arches; down the shaft stairs
    buildToday(),                                 // flight 8: a train today
    buildReveal(),                                // flight 10: the shipworm and the shield
  ],
});
