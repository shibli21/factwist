// 032: the world is five places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Nine flights, one per visit: deck, lake, tunnel, demo, deck, tunnel, deck, reveal, deck (CUT.s1 to s9).
import { makeWorld } from '@kit/stage/world.js';
import { buildDeck } from './places/deck.js';
import { buildLake } from './places/lake.js';
import { buildTunnel } from './places/tunnel.js';
import { buildDemo } from './places/demo.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildDeck(),                                  // flights 1, 5, 7, 9: the shaft head on the crib
    buildLake(),                                  // flight 2: the crib on Lake Erie from outside
    buildTunnel(),                                // flights 3, 6: the tunnel under the lake
    buildDemo(),                                  // flight 4: the demonstration the officer remembers
    buildReveal(),                                // flight 8: the hood in a fire
  ],
});
