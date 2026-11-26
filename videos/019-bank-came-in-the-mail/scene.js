// 019 "The Bank That Came in the Mail": six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Nine flights, one per visit (CUT.s1 to s9 in timing.json):
//   street (hook), valley, office, counter, street (the stacks), road (the crash), street (the front goes up), map, street (the end)
import { makeWorld } from '@kit/stage/world.js';
import { buildStreet } from './places/street.js';
import { buildValley } from './places/valley.js';
import { buildOffice } from './places/office.js';
import { buildCounter } from './places/counter.js';
import { buildRoad } from './places/road.js';
import { buildMap } from './places/map.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildStreet(),   // flights 1, 5, 7, 9: Main Street, Vernal (the bank, the post office)
    buildValley(),   // flight 2: Vernal from the air, no railroad
    buildOffice(),   // flight 3: Coltharp's office: pressed brick, the freight bill, the parcel-post notice
    buildCounter(),  // flight 4: the post office counter: the first crate on the scale
    buildRoad(),     // flight 6: the last road: chain, brakes, over, fire
    buildMap(),      // flight 8: the relief map: as the crow flies, the long way round
  ],
});
