// 003 "The Man Who Cut His Own Elevator Rope": six sets, each built in world coordinates (origin [0, 0, 0]).
// The dips to cream mark the true place / time jumps.
import { makeWorld } from '@kit/stage/world.js';
import { makeCast, SH } from './places/layout.js';
import { buildPalace } from './places/palace.js';
import { buildStreet } from './places/street.js';
import { buildWarehouse } from './places/warehouse.js';
import { buildWorkshop } from './places/workshop.js';
import { buildMechanism } from './places/mechanism.js';
import { buildNewYork } from './places/ny1857.js';

const O = [0, 0, 0];
export const buildWorld = () => {
  const cast = makeCast(); // the character sets, shared by the places
  return makeWorld({
    look: 'painted',
    places: [
      { ...buildPalace(cast), origin: O }, // Crystal Palace Hall 1854 (x = 0): hook, fair, rope cut
      { ...buildStreet(cast), origin: O }, // 1854 New York street (x = 80): setup
      { ...buildWarehouse(), origin: O }, // warehouse shaft cutaway (x = 120): stakes
      { ...buildWorkshop(cast), origin: O }, // Yonkers workshop 1853 (x = 160): idea, mockery
      { ...buildMechanism(), origin: O }, // mechanism cutaway, cool blue (x = 240): spring, rails, snap
      { ...buildNewYork(cast), origin: O }, // 1857 New York and skyline (x = 320): last line
    ],
    joins: [SH.setup, SH.stakes, SH.idea, SH.fair, SH.spring, SH.last].map((at) => ({ at, type: 'dip', w: 0.4 })),
  });
};
