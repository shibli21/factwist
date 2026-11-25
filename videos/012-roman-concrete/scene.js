// 012 "Why Rome's Lumpy Concrete Heals Itself": seven places, joined by whips and pushes (no fades).
import { makeWorld } from '@kit/stage/world.js';
import { makeShared } from './places/layout.js';
import { buildSite } from './places/site.js';
import { buildPantheon } from './places/pantheon.js';
import { buildDome } from './places/dome.js';
import { buildRamp } from './places/ramp.js';
import { buildRuins } from './places/ruins.js';
import { buildLab } from './places/lab.js';
import { buildCutaway } from './places/cutaway.js';

export const buildWorld = () => {
  const S = makeShared(); // the people and the shared concrete and brick materials
  return makeWorld({
    look: 'painted',
    places: [
      { ...buildSite(S), origin: [0, 0, 0] }, // the Roman site: the finished wall (hook, last line) and the building site
      { ...buildPantheon(S), origin: [100, 0, 0] }, // the Pantheon from the square
      { ...buildDome(S), origin: [170, 0, 0] }, // inside the dome, the year counter
      { ...buildRamp(S), origin: [240, 0, 0] }, // the modern car ramp
      { ...buildRuins(S), origin: [320, 0, 0] }, // the ruin field
      { ...buildLab(S), origin: [400, 0, 0] }, // the lab: chunk, MIT door, scanner, the two cracked cylinders
      { ...buildCutaway(S), origin: [500, 0, 0] }, // cutaway INSIDE THE WALL
    ],
    joins: [
      { at: 4.88, type: 'whip', dir: -1 }, // Roman wall -> the Pantheon
      { at: 12.47, type: 'push', amp: 1.6 }, // down into the round hole -> inside the dome
      { at: 15.07, type: 'whip', dir: 1 }, // year counter -> the modern ramp
      { at: 18.63, type: 'push', amp: 1.2 }, // into the rubble -> pull out of the Roman builder
      { at: 29.68, type: 'whip', dir: -1 }, // fresh wall -> the ruin field, centuries later
      { at: 34.29, type: 'push', amp: 1.2 }, // into the stamped walls -> pull out of the researcher
      { at: 57.96, type: 'push', amp: 1.4 }, // into the leaking crack -> INSIDE THE WALL
      { at: 65.11, type: 'whip', dir: 1 }, // cutaway -> the wall at sunset
    ],
  });
};
