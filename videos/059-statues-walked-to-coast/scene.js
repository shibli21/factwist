// 059: the world is seven places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights, one per visit: field (hook), island coast, quarry, village, camp, 1986 trial, old road, yard, field
// (reveal), and the loop: back to the field, landing on frame 0's picture (timing.json "loop": true).
import { makeWorld } from '@kit/stage/world.js';
import { buildField } from './places/field.js';
import { buildIsland } from './places/island.js';
import { buildVillage } from './places/village.js';
import { buildCamp } from './places/camp.js';
import { buildTrial } from './places/trial.js';
import { buildRoad } from './places/road.js';
import { buildYard } from './places/yard.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildField(),   // flights 1 and 9, and the loop: eighteen people walk the concrete copy
    buildIsland(),  // flights 2 and 3: the moai on the coast; the quarry
    buildVillage(), // flight 4: the elder's story
    buildCamp(),    // flight 5: the archaeologist and the logs
    buildTrial(),   // flight 6: 1986, twisting it upright, chipped
    buildRoad(),    // flight 7: the old road, fallen on their backs and faces
    buildYard(),    // flight 8: the copy, the scientists, the expert
  ],
});
