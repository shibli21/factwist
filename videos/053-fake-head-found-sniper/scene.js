// 053: four places, twelve flights (CUT.s1 to s11, then back): front (hook), front (1915), dugout (18 caps, the rifles),
// front (the periscope), shop (London), dugout (the officer scoffs), front (the trap), front (from the ruin: the shot),
// front (the drop and the hole), front (the reveal: holes, line, periscope, loophole), school (67 of 71), and the loop:
// back to the front, landing on frame 0's picture (timing.json "loop": true).
import { makeWorld } from '@kit/stage/world.js';
import { buildFront } from './places/front.js';
import { buildDugout } from './places/dugout.js';
import { buildShop } from './places/shop.js';
import { buildSchool } from './places/school.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildFront(),   // flights 1, 2, 4, 7, 8, 9, 10 and the loop
    buildDugout(),  // flights 3 and 6
    buildShop(),    // flight 5
    buildSchool(),  // flight 11
  ],
});
