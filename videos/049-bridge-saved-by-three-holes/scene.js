// 049: three places. The river (every outdoor flight: the hook, 1746, the three bridges that fell, the fourth bridge and
// the loop back), Edwards's cottage (the debts, the drawing, the doubter) and the reveal (the model of the arch).
// Nine flights, eight joins: cut, whip, cut, cut, flash, whip, cut, cut (timing.json CUT).
import { makeWorld } from '@kit/stage/world.js';
import { buildRiver } from './places/river.js';
import { buildCottage } from './places/cottage.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildRiver(),     // hook, table, flood, arch2, arch3, built, loop
    buildCottage(),   // the debts and the doubter
    buildReveal(),    // the mechanism
  ],
});
