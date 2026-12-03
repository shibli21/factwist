// 052: the world is six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Nine flights, one per visit: lakeshore 1921 (hook), the lake in section, the barge yard, the club room, the bridge
// in 1940, the bridge in the 1990 storm, the shore in 1990, the reveal (a pontoon cut open), and the loop back to the
// lakeshore, landing on frame 0's picture (timing.json "loop": true).
import { makeWorld } from '@kit/stage/world.js';
import { buildLakeshore } from './places/lakeshore.js';
import { buildSection } from './places/section.js';
import { buildYard } from './places/yard.js';
import { buildClub } from './places/club.js';
import { buildBridge } from './places/bridge.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildLakeshore(),                             // flight 1 and the loop: Hadley and the model boat
    buildSection(),                               // flight 2: the lake in section, 200 ft of water over soft mud
    buildYard(),                                  // flight 3: the WWI concrete barge yard; Hadley points over the lake
    buildClub(),                                  // flight 4: the club room; the rich man's pebble; HADLEY'S FOLLY
    buildBridge(),                                // flights 5, 6, 7: opening day 1940; the 1990 storm; the man on the shore
    buildReveal(),                                // flight 8: one pontoon cut open: why it floats, why it sank
  ],
});
