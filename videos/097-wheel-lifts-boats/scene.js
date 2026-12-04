// 097: how a boat climbs a 24 m hill. Three places: the wheel (every flight on the basin, in the wheel and at the top,
// and the loop), the lock staircase that came before it, and the reveal (the balance model of the gondolas).
// Seven flights, six joins: hillside, wheel, reveal, wheel (kettles), wheel (turn), wheel (top), wheel (hero) (timing.json CUT).
import { makeWorld } from '@kit/stage/world.js';
import { buildWheel } from './places/wheel.js';
import { buildLocks } from './places/locks.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildWheel(),   // flights 2, 4, 5, 6, 7
    buildLocks(),   // flight 1 (the hillside)
    buildReveal(),  // flight 3
  ],
});
