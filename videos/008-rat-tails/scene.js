// 008: "The City That Paid for Dead Rats". Every place is built in world coordinates, so each sits at the origin.
import { makeWorld } from '@kit/stage/world.js';
import { buildOffice } from './places/office.js';
import { buildStreet } from './places/street.js';
import { buildAlley } from './places/alley.js';
import { buildFarm } from './places/farm.js';

export const buildWorld = () => makeWorld({
  look: 'painted',
  places: [
    { ...buildOffice(), origin: [0, 0, 0] }, // the bounty office (x = 0): counter, jar of tails
    { ...buildStreet(), origin: [0, 0, 0] }, // Hanoi's French quarter as a cut block (x = 100)
    { ...buildAlley(), origin: [0, 0, 0] }, // a back alley (x = 200)
    { ...buildFarm(), origin: [0, 0, 0] }, // the city limit and the rat farm (x = 300)
  ],
  joins: [
    { at: 3.90, type: 'push', amp: 1.0 }, // crash into the jar of tails -> pull out over the French quarter
    { at: 31.30, type: 'whip', dir: -1 }, // rats running past the tally -> the official's office
    { at: 43.50, type: 'push', amp: 1.2 }, // crash into the delighted official -> pull out of him on the street
    { at: 47.50, type: 'whip', dir: 1 }, // tailless rats -> the back alley
    { at: 53.90, type: 'push', amp: 1.0 }, // crash into the nest -> the cart at the city limit
    { at: 60.00, type: 'whip', dir: -1 }, // the rat farm -> back to the counter
  ],
});
