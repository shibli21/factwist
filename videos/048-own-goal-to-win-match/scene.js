// 048: two places. The football ground (places/stadium.js) holds nine visits, each one flight: the hook behind goal A,
// 2-0, Grenada's 83rd-minute goal, the own goal, the Grenada bench, the pitch from above, nobody scores, the golden goal
// in extra time (the one flash), the coach on the touchline. Then the rule as a marble run (places/reveal.js), and the
// loop: back behind goal A's net, landing on frame 0's picture (timing.json "loop": true).
import { makeWorld } from '@kit/stage/world.js';
import { buildStadium } from './places/stadium.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildStadium(), // flights s1 to s9 and the loop
    buildReveal(), // flight s10
  ],
});
