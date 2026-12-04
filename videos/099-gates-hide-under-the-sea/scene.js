// 099: the MOSE barrier of Venice, a Roadwoven-style engineering explainer. Four places, six flights, five joins (timing.json CUT):
// venice (the city, the 1966 flood), inlet (a harbour mouth, the gates laid on the seabed), reveal (one gate in section),
// barrier (the whole barrier: 78 gates, then the aerial).
import { makeWorld } from '@kit/stage/world.js';
import { buildVenice } from './places/venice.js';
import { buildInlet } from './places/inlet.js';
import { buildReveal } from './places/reveal.js';
import { buildBarrier } from './places/barrier.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildVenice(),
    buildInlet(),
    buildReveal(),
    buildBarrier(),
  ],
});
