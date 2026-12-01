// 045: the world is six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights, one per visit (CUT.s1 to s9, then back): river (hook), section (1807), river (the dock worker), tunnel
// (1825, the flood), river (stopped), tunnel (1834, restart), opened (1843), today (the train), reveal, and the loop:
// back to the river, landing on frame 0's picture (timing.json "loop": true).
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
    buildRiver(),                                 // flights 1, 3, 5 and the loop: the hook, the dock worker, stopped
    buildSection(),                               // flight 2: 1807 floods twice, soft ground, the river on top
    buildTunnel(),                                // flights 4, 6: 1825 and the flood; 1834, the restart
    buildOpened(),                                // flight 7: 1843 in the arches
    buildToday(),                                 // flight 8: a train today
    buildReveal(),                                // flight 9: the shipworm and the shield
  ],
});
