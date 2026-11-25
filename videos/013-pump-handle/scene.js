// 013 "The Doctor Who Blamed a Water Pump": four places, built in world coordinates as before (each at origin [0, 0, 0]).
import { makeWorld } from '@kit/stage/world.js';
import { buildCorner } from './places/street.js';
import { buildHall } from './places/hall.js';
import { buildMap } from './places/map.js';
import { buildCutaway } from './places/cutaway.js';

export const buildWorld = () => makeWorld({
  look: 'painted',
  places: [
    { ...buildCorner(), origin: [0, 0, 0] }, // the Broad Street corner at x = 0: the pump, the terraces, the side street (shots 1-4, 7, 12)
    { ...buildHall(), origin: [0, 0, 0] }, // the vestry hall at x = 100 (shots 5-6)
    { ...buildMap(), origin: [0, 0, 0] }, // the paper map at x = 200, a black bar for each death (shots 8-10)
    { ...buildCutaway(), origin: [0, 0, 0] }, // the cutaway under number 40 at x = 300 (shot 11)
  ],
  joins: [
    { at: 14.76, type: 'whip', dir: 1 }, // roof -> the pavement, Snow at a door
    { at: 22.48, type: 'push', amp: 1.3 }, // crash down on the pump -> pull out of the vestry door plate
    { at: 31.52, type: 'whip', dir: -1 }, // hall -> back at the corner
    { at: 39.25, type: 'push', amp: 1.2 }, // crash into the pump -> pull out of the toy pump on the map
    { at: 56.97, type: 'whip', dir: 1 }, // map -> under the street
    { at: 64.68, type: 'push', amp: 0.8 }, // crash into number 40 -> pull out of the report
  ],
});
