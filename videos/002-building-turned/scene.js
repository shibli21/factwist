// 002 "The Building That Turned Around": two places, built in world coordinates as before (each at origin [0, 0, 0]).
// Everything is driven by t (seconds); story() in places/layout.js says how far the building has turned at any time.
import { makeWorld } from '@kit/stage/world.js';
import { buildSite } from './places/site.js';
import { buildOperators } from './places/operators.js';
import timing from './timing.json';

const SH = timing.CUT;
export const buildWorld = () => makeWorld({
  look: 'painted',
  places: [
    { ...buildSite(), origin: [0, 0, 0] }, // the site (the building turns about the world origin) and the boardroom at x = 80, which sees the site's ground
    { ...buildOperators(), origin: [0, 0, 0] }, // the operators' room at x = 160: the switchboards, the coffee cup
  ],
  // dip to cream only where the place or the time really changes
  joins: [SH.setup, SH.plan, SH.problem, SH.idea, SH.cup, SH.lift, SH.nothing, SH.why].map((at) => ({ at, type: 'dip', w: 0.4 })),
});
