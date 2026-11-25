// 007-pointing-drivers: "Why Japanese Train Drivers Point at Nothing". Four places, all built in world coordinates along x.
// The joins are the old whips and push (a whip's direction is negated for the new flight).
import { makeWorld } from '@kit/stage/world.js';
import { buildCabDay } from './places/cab-day.js';
import { buildPlatform } from './places/platform.js';
import { buildCabDusk } from './places/cab-dusk.js';
import { buildBoards } from './places/boards.js';

const O = [0, 0, 0];
export const buildWorld = () => makeWorld({
  look: 'painted',
  places: [
    { ...buildCabDay(), origin: O }, // the cab by day: the pointing driver, the signal, the speedometer (shots 1-3a)
    { ...buildPlatform(), origin: O }, // the platform: conductor, tourist, trainee (shots 3b-4)
    { ...buildCabDusk(), origin: O }, // the cab at dusk: the tired driver and the red signal (shots 5-6)
    { ...buildBoards(), origin: O }, // the blueprint boards: four lamps, the 1913 rulebook, the hundred-lamp test (shots 7-11)
  ],
  joins: [
    { at: 14.40, type: 'whip', dir: -1 }, // cab -> platform
    { at: 25.50, type: 'push', amp: 1.2 }, // crash into the trainee -> pull out of the tired driver
    { at: 35.75, type: 'whip', dir: 1 }, // dusk cab -> the board
  ],
});
