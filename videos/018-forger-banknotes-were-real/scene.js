// 018: the world is six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Eleven flights, one per visit (CUT.s1 to s11 in timing.json):
//   press (hook), lisbon (jail, 1924), press (Waterlow), study (the forgery), lisbon (Romer's letters), ritz (the
//   suitcases), lisbon (palace and bank), porto (the night sorting), reveal (the trick), lisbon (called in), press (end)
import { makeWorld } from '@kit/stage/world.js';
import { buildPress } from './places/press.js';
import { buildLisbon } from './places/lisbon.js';
import { buildStudy } from './places/study.js';
import { buildRitz } from './places/ritz.js';
import { buildPorto } from './places/porto.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildPress(),    // flights 1, 3, 11: the press hall of Waterlow and Sons, London
    buildLisbon(),   // flights 2, 5, 7, 10: the street, the jail, Romer's post box, the palace, the bank
    buildStudy(),    // flight 4: Reis forges the orders
    buildRitz(),     // flight 6: the suitcases at the Ritz
    buildPorto(),    // flight 8: the night sorting in Porto
    buildReveal(),   // flight 9: the trick
  ],
});
