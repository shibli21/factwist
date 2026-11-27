// 042: the world is five places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Eight flights, one per visit: yard, workshop, yard, café, academy, yard, reveal, yard (CUT.s1 to s8 in timing.json).
import { makeWorld } from '@kit/stage/world.js';
import { buildYard } from './places/yard.js';
import { buildWorkshop } from './places/workshop.js';
import { buildCafe } from './places/cafe.js';
import { buildAcademy } from './places/academy.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildYard(),                                  // flights 1, 3, 6, 8: the drop, back down, the payoff, the walk off
    buildWorkshop(),                              // flight 2: Paris, 1894, Marey and his camera
    buildCafe(),                                  // flight 4: the sceptic and the spinning block
    buildAcademy(),                               // flight 5: the pictures shown to the Academy
    buildReveal(),                                // flight 7: the bending model
  ],
});
