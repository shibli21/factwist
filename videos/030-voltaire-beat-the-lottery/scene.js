// 030: the world is six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Nine flights, one per visit (CUT.s1 to s9 in timing.json):
//   hall (hook), street 1729, office, salon, street (buying), hall (the draws), reveal, council, salon (small print)
import { makeWorld } from '@kit/stage/world.js';
import { buildHall } from './places/hall.js';
import { buildStreet } from './places/street.js';
import { buildOffice } from './places/office.js';
import { buildSalon } from './places/salon.js';
import { buildReveal } from './places/reveal.js';
import { buildCouncil } from './places/council.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildHall(),     // flights 1, 6: the draw hall at the Hotel de Ville, the drum, the winners board
    buildStreet(),   // flights 2, 5: a Paris street with a bond seller's stall and a notary's door
    buildOffice(),   // flight 3: Desforts's office, the plan, the pot
    buildSalon(),    // flights 4, 9: La Condamine's study; Voltaire reads the small print
    buildReveal(),   // flight 7: the draw as a toy: cheap and dear tickets, one slip each, the pot topped up
    buildCouncil(),  // flight 8: the royal council finds no rule broken
  ],
});
