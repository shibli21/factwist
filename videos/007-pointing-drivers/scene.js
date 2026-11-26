// 007: the world is five places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Nine flights, one per visit (CUT.s1 to s9 in timing.json):
//   platform (hook), line (the veteran), platform (visitors, the new driver), line (the trainer), line (dawn, red),
//   reveal, the 1913 office, the 1990s test room, platform (last line)
import { makeWorld } from '@kit/stage/world.js';
import { buildPlatform } from './places/platform.js';
import { buildLine } from './places/line.js';
import { buildReveal } from './places/reveal.js';
import { buildArchive } from './places/archive.js';
import { buildLab } from './places/lab.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildPlatform(), // flights 1, 3, 9
    buildLine(), // flights 2, 4, 5
    buildReveal(), // flight 6
    buildArchive(), // flight 7
    buildLab(), // flight 8
  ],
});
