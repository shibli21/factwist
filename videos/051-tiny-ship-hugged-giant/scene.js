// 051: the world is five places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights (CUT.s1 to s9, then back): alongside (hook), Speedy's deck (May 1801, the pockets), the open sea (the
// Gamo comes out), Speedy's deck (the American flag, "Sir..."), alongside (the slam and the broadside), the open sea
// (pull away, fire, close: the one flash), alongside (every man across, the doctor), the Gamo's deck (the flag comes
// down), the reveal (the cutaway of both hulls), and the loop: back alongside, landing on frame 0's picture.
import { makeWorld } from '@kit/stage/world.js';
import { buildAlong } from './places/along.js';
import { buildSpeedy } from './places/speedy.js';
import { buildSea } from './places/sea.js';
import { buildGamoDeck } from './places/gamodeck.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildAlong(),                                 // flights 1, 5, 7 and the loop
    buildSpeedy(),                                // flights 2, 4
    buildSea(),                                   // flights 3, 6
    buildGamoDeck(),                              // flight 8
    buildReveal(),                                // flight 9
  ],
});
