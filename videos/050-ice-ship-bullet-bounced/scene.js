// 050: six places, seven flights, six joins (timing.json CUT): office (the hook) -cut- the Atlantic -whip- the cold lab
// -flash- the Quebec conference room -cut- the planning office -cut- the reveal -cut- the office again (the loop: the
// last flight lands on frame 0's picture).
import { makeWorld } from '@kit/stage/world.js';
import { buildOffice } from './places/office.js';
import { buildAtlantic } from './places/atlantic.js';
import { buildLab } from './places/lab.js';
import { buildQuebec } from './places/quebec.js';
import { buildPlanning } from './places/planning.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildOffice(),     // the hook and the loop: the model ice carrier, Pyke
    buildAtlantic(),   // U-boats, out of range, steel short
    buildLab(),        // Pyke's idea, the shattering ice, pykrete, the officers laugh
    buildQuebec(),     // August 1943: the axe, the two shots, the ricochet
    buildPlanning(),   // the sag, the freezers, the cost, dropped
    buildReveal(),     // the mechanism
  ],
});
