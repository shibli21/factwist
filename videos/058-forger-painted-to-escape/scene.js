// 058: six places, nine flights, eight joins (timing.json CUT): the guarded studio (the hook) -whip- the art depot,
// 1945 -cut- the interrogation room -cut- the experts' lab -whip- the studio again, July 1945 -cut- the court with the
// scientists' table -flash- the reveal (his oven) -push- the cutaway of the paint -cut- the studio (the loop: the last
// flight lands on frame 0's picture).
import { makeWorld } from '@kit/stage/world.js';
import { buildStudio } from './places/studio.js';
import { buildStore } from './places/store.js';
import { buildOffice } from './places/office.js';
import { buildLab } from './places/lab.js';
import { buildCourt } from './places/court.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildStudio(),     // flights 1, 5 and the loop: the hook, July 1945
    buildStore(),      // flight 2: the "Vermeer" in Goring's collection, traced to the painter
    buildOffice(),     // flight 3: treason, the death penalty, "I painted the picture!"
    buildLab(),        // flight 4: the needle test, and the officer gloats
    buildCourt(),      // flight 6: the samples, the charge dropped, one year
    buildReveal(),     // flights 7 and 8: Bakelite, the oven, the cutaway
  ],
});
