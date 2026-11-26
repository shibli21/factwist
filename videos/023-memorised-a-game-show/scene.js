// 023: the world is six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights, one per visit (CUT.s1 to s10 in timing.json):
//   1 studio (hook), 2 studio (1983), 3 office (five patterns), 4 Ohio street (the truck), 5 den (the VCR),
//   6 studio (May 1984, the streak), 7 control room, 8 reveal (five paths), 9 office (the lawyers), 10 studio (last line)
import { makeWorld } from '@kit/stage/world.js';
import { buildStudio } from './places/studio.js';
import { buildOffice } from './places/office.js';
import { buildOhio } from './places/ohio.js';
import { buildDen } from './places/den.js';
import { buildControl } from './places/control.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildStudio(),   // flights 1, 2, 6, 10
    buildOffice(),   // flights 3, 9
    buildOhio(),     // flight 4
    buildDen(),      // flight 5
    buildControl(),  // flight 7
    buildReveal(),   // flight 8
  ],
});
