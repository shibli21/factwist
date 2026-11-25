// 014: "Why 21 Elephants Crossed the Brooklyn Bridge". Every place is built in world coordinates, so each sits at the origin.
import { makeWorld } from '@kit/stage/world.js';
import { buildBridgePlace } from './places/bridge.js';
import { buildOffice } from './places/office.js';
import { buildBlueprint } from './places/blueprint.js';

export const buildWorld = () => makeWorld({
  look: 'painted',
  places: [
    { ...buildBridgePlace(), origin: [0, 0, 0] }, // the bridge over the river: night crossing, 1883 day, today
    { ...buildOffice(), origin: [0, 0, 0] }, // the bridge office (x = 600)
    { ...buildBlueprint(), origin: [0, 0, 0] }, // the blueprint cutaway (x = 900)
  ],
  joins: [
    { at: 4.34, type: 'push', amp: 1.2 }, // crash into the lead elephant -> pull out of the tower banner
    { at: 9.51, type: 'whip', dir: -1 }, // river bank -> the Manhattan gate
    { at: 11.32, type: 'whip', dir: 1 }, // gate -> six days later, the stairs
    { at: 22.59, type: 'push', amp: 1.4 }, // crash toward the tower -> pull out of the office door plate
    { at: 30.13, type: 'whip', dir: -1 }, // office -> the deck at night
    { at: 36.85, type: 'whip', dir: -1 }, // down the line -> the back of the line
    { at: 46.80, type: 'push', amp: 1.6 }, // crash into the main cable -> pull out of the model
    { at: 64.91, type: 'whip', dir: 1 }, // blueprint -> today
  ],
});
