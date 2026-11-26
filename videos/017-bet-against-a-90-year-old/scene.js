// 017: the world is five places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Nine flights, one per visit (CUT.s1 to s9 in timing.json):
//   street (hook), flat 1965, office 1965, street 1975, flat 1984, office 1990, street Christmas 1995, reveal, party 1997
import { makeWorld } from '@kit/stage/world.js';
import { buildStreet } from './places/street.js';
import { buildFlat } from './places/flat.js';
import { buildOffice } from './places/office.js';
import { buildReveal } from './places/reveal.js';
import { buildParty } from './places/party.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildStreet(),   // flights 1, 4, 7: her building in Arles (the hook, 1975, Christmas 1995)
    buildFlat(),     // flights 2, 5: her flat (1965, 1984)
    buildOffice(),   // flights 3, 6: Raffray's office (1965, about 1990)
    buildReveal(),   // flight 8: the life sale as a toy balance and a timeline
    buildParty(),    // flight 9: her 122nd birthday
  ],
});
