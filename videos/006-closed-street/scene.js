// 006-closed-street: "Why Closing a Road Makes Traffic Faster". Five places, all built in world coordinates along x.
// The joins are the old whips and pushes (a whip's direction is negated for the new flight).
import { makeWorld } from '@kit/stage/world.js';
import { buildStreet } from './places/street.js';
import { buildSide } from './places/side.js';
import { buildStudy } from './places/study.js';
import { buildModel } from './places/model.js';
import { buildSeoul } from './places/seoul.js';

const O = [0, 0, 0];
export const buildWorld = () => makeWorld({
  look: 'painted',
  places: [
    { ...buildStreet(), origin: O }, // 42nd Street: the barrier, the cabs, EARTH DAY 1990 (shots 1-2)
    { ...buildSide(), origin: O }, // the street beside it: the cab driver, GRIDLOCK?, the traffic flows (shots 3-4)
    { ...buildStudy(), origin: O }, // Braess at his chalkboard (shot 5)
    { ...buildModel(), origin: O }, // the tabletop model (shots 6-9, and 11 at the end)
    { ...buildSeoul(), origin: O }, // Seoul: the elevated highway comes down (shot 10)
  ],
  joins: [
    { at: 9.45, type: 'whip', dir: -1 }, // 42nd Street -> the street beside it
    { at: 21.55, type: 'push', amp: 1.2 }, // crash into the flowing street -> pull out of Braess
    { at: 27.00, type: 'whip', dir: 1 }, // chalkboard -> the model
    { at: 53.90, type: 'push', amp: 1.0 }, // crash into the model -> Seoul
    { at: 60.20, type: 'whip', dir: -1 }, // Seoul -> back to the model
  ],
});
