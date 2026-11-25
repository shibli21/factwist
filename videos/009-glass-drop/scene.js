// 009 "The Glass a Hammer Can't Break": three places, each built in world coordinates (origin [0, 0, 0]),
// joined by whips and pushes.
import { makeWorld } from '@kit/stage/world.js';
import { buildHall } from './places/hall.js';
import { buildWorkshop } from './places/workshop.js';
import { buildBlueprint } from './places/blueprint.js';

const O = [0, 0, 0];
export const buildWorld = () => makeWorld({
  look: 'painted',
  places: [
    { ...buildHall(), origin: O }, // the royal hall, London 1660 (x = 0): anvil, throne, the Royal Society table
    { ...buildWorkshop(), origin: O }, // the glass workshop (x = 100): furnace, rod, cold-water tank
    { ...buildBlueprint(), origin: O }, // the blueprint stage (x = 200): the giant cross-section
  ],
  joins: [
    { at: 3.20, type: 'whip', dir: -1 }, // anvil -> the hall, 1660
    { at: 17.80, type: 'push', amp: 1.3 }, // crash into ROYAL SOCIETY -> pull out of the anvil
    { at: 36.25, type: 'whip', dir: 1 }, // hall -> the glass workshop
    { at: 42.50, type: 'push', amp: 0.9 }, // crash into the drop in the tank -> pull out of the giant cross-section
    { at: 61.50, type: 'whip', dir: -1 }, // cross-section -> back to the anvil
  ],
});
