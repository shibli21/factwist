// 037: the world is five places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights, one per visit (CUT.s1 to s10 in timing.json): workshop, town, test clearing, workshop, July night,
// workshop, September night, landing, reveal, landing at dawn.
import { makeWorld } from '@kit/stage/world.js';
import { buildWorkshop } from './places/workshop.js';
import { buildNight } from './places/night.js';
import { buildTown } from './places/town.js';
import { buildLanding } from './places/landing.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildWorkshop(),                              // flights 1, 4, 6: the sewing, the warning, the bigger balloon
    buildTown(),                                  // flight 2: 1978, the street, the border
    buildNight(),                                 // flights 3, 5, 7: the first design; July; September
    buildLanding(),                               // flights 8, 10: down in the dark; dawn in Bavaria
    buildReveal(),                                // flight 9: why hot air lifts
  ],
});
