// 020: the world is five places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights, one per visit (CUT.s1 to s10 in timing.json):
//   office, street (1931), california (packing shed), league, street (agents), office (raid), street (crates out),
//   california (telegraph), reveal, office
import { makeWorld } from '@kit/stage/world.js';
import { buildOffice } from './places/office.js';
import { buildStreet } from './places/street.js';
import { buildCalifornia } from './places/california.js';
import { buildLeague } from './places/league.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildOffice(),                                // flights 1, 6, 10: the counter, the raid, the last line
    buildStreet(),                                // flights 2, 5, 7: the shut saloon, the agents arrive, the crates go out
    buildCalifornia(),                            // flights 3, 8: the packing shed, the telegraph office
    buildLeague(),                                // flight 4: the campaigner and the warning sheet
    buildReveal(),                                // flight 9: the law, the brick, the jug, the scales
  ],
});
