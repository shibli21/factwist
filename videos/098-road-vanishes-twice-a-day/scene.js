// 098: a road that vanishes twice a day (the Passage du Gois). Three places, seven flights, six joins (timing.json CUT):
// shore, tide, caught (the causeway), tower, mud, peloton, hero (the causeway again).
import { makeWorld } from '@kit/stage/world.js';
import { buildCauseway } from './places/causeway.js';
import { buildTower } from './places/tower.js';
import { buildMud } from './places/mud.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildCauseway(), // flights 1, 2, 3 and 7
    buildTower(),    // flight 4
    buildMud(),      // flights 5 and 6
  ],
});
