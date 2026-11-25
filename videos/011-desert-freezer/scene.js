// 011: "The Freezer Built in a Desert". Every place is built in world coordinates, so each sits at the origin.
import { makeWorld } from '@kit/stage/world.js';
import { buildPit } from './places/pit.js';
import { buildTown } from './places/town.js';
import { buildDiagram } from './places/diagram.js';
import { buildIceHouse } from './places/icehouse.js';

export const buildWorld = () => makeWorld({
  look: 'painted',
  places: [
    { ...buildPit(), origin: [0, 0, 0] }, // the pit site (x = 0): the build, from the hook to midsummer
    { ...buildTown(), origin: [0, 0, 0] }, // the edge of Isfahan (x = 200): thermometer, Chardin
    { ...buildDiagram(), origin: [0, 0, 0] }, // the cutaway diagram (x = 400)
    { ...buildIceHouse(), origin: [0, 0, 0] }, // the finished ice house (x = 600) and the fridge (x = 640)
  ],
  joins: [
    { at: 4.20, type: 'push', amp: 1.2 }, // crash into the ICE flag -> pull out of the thermometer
    { at: 15.16, type: 'whip', dir: -1 }, // town -> the pit
    { at: 21.25, type: 'push', amp: 1.3 }, // crash into the builder in the pit -> pull out of him at the wall
    { at: 31.85, type: 'whip', dir: 1 }, // afternoon -> winter night
    { at: 36.59, type: 'push', amp: 1.2 }, // crash into the flooded pond -> pull out of the ice at dawn
    { at: 41.06, type: 'whip', dir: -1 }, // dawn -> midsummer
    { at: 45.81, type: 'push', amp: 1.4 }, // crash into the ice in the door -> pull out of the pond in the diagram
    { at: 62.13, type: 'whip', dir: 1 }, // diagram -> the finished ice house
    { at: 65.20, type: 'push', amp: 1.6 }, // crash through the door -> the fridge
  ],
});
