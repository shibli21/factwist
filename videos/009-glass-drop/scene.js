// 009: the world is four places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
import { makeWorld } from '@kit/stage/world.js';
import { buildCourt } from './places/court.js';
import { buildSociety } from './places/society.js';
import { buildWorkshop } from './places/workshop.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildCourt(),    // shots 1, 2, 4, 7: the hook, Rupert and the king, the strong man and the pinch, the last line
    buildSociety(),  // shot 3: the Royal Society can't explain it
    buildWorkshop(), // shot 5: melted glass dripped into cold water
    buildReveal(),   // shot 6: the cutaway: squeezed skin, hot core, the crack that races to the head
  ],
});
