// 010: "The Wheel That Broke Monte Carlo". Every place is built in world coordinates, so each sits at the origin.
import { makeWorld } from '@kit/stage/world.js';
import { buildCasino } from './places/casino.js';
import { buildMill } from './places/mill.js';
import { buildHotel } from './places/hotel.js';
import { buildBlueprint } from './places/blueprint.js';

export const buildWorld = () => makeWorld({
  look: 'painted',
  places: [
    { ...buildCasino(), origin: [0, 0, 0] }, // the casino hall (x = 0): six tables, the hook area
    { ...buildMill(), origin: [0, 0, 0] }, // the Yorkshire mill floor (x = 100)
    { ...buildHotel(), origin: [0, 0, 0] }, // Jagger's hotel room (x = 200)
    { ...buildBlueprint(), origin: [0, 0, 0] }, // the cutaway wheel and chart (x = 300), the rebuilt wheel (x = 309)
  ],
  joins: [
    { at: 4.08, type: 'push', amp: 1.2 }, // crash into the brass plate -> pull out of Jagger in the mill
    { at: 11.94, type: 'whip', dir: -1 }, // mill -> casino from above
    { at: 22.35, type: 'push', amp: 1.2 }, // crash into the manager -> pull out of Jagger in the hotel room
    { at: 29.30, type: 'whip', dir: 1 }, // hotel -> table 6
    { at: 42.55, type: 'push', amp: 1.4 }, // crash into the winning pile -> pull out of the cutaway wheel
    { at: 54.40, type: 'whip', dir: -1 }, // chart -> the rebuilt wheel
  ],
});
