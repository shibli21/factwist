// 035: the world is six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Nine flights, one per visit: airport, factory (the stock), shop, street (the poster), factory (seven days),
// street (the ads), promotions office, reveal, street (the poster turns round)   (CUT.s1 to s9 in timing.json).
import { makeWorld } from '@kit/stage/world.js';
import { buildAirport } from './places/airport.js';
import { buildFactory } from './places/factory.js';
import { buildShop } from './places/shop.js';
import { buildStreet } from './places/street.js';
import { buildOffice } from './places/office.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildAirport(),                               // flight 1: the queue with vacuum cleaners, the jet outside
    buildFactory(),                               // flights 2, 5: the warehouse of unsold stock; the line, seven days
    buildShop(),                                  // flight 3: tickets on the deal; Europe, then America
    buildStreet(),                                // flights 4, 6, 9: the poster; the boxes for sale; the free gift
    buildOffice(),                                // flight 7: the letters, the complaints, Hoover owes the tickets
    buildReveal(),                                // flight 8: the balance
  ],
});
