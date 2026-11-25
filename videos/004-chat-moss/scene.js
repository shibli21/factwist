// 004-chat-moss: "The Railway That Floats on a Swamp". Five places, all built in world coordinates along x.
// The joins are the old kinetic pushes and whips (a whip's direction is negated for the new flight).
import { makeWorld } from '@kit/stage/world.js';
import { buildBog } from './places/bog.js';
import { buildParliament } from './places/parliament.js';
import { buildWorks } from './places/works.js';
import { buildMuseum } from './places/museum.js';
import { buildModern } from './places/modern.js';

const O = [0, 0, 0];
export const buildWorld = () => makeWorld({
  look: 'painted',
  places: [
    { ...buildBog(), origin: O }, // the bog: sinking navvy, surveyor's map table, the catwalk slip (shots 1-3)
    { ...buildParliament(), origin: O }, // Parliament 1825, Giles mocks, the £270,000 board (shots 4-5a)
    { ...buildWorks(), origin: O }, // Stephenson starts, tipper wagons, board meeting; Rocket in January 1830 (shots 5b-8)
    { ...buildMuseum(), origin: O }, // museum cutaways: drains, layered raft, snowshoe test (shots 9-11)
    { ...buildModern(), origin: O }, // the modern line on the same raft (shot 12)
  ],
  joins: [
    { at: 10.70, type: 'push', amp: 1.2 }, // crash into CHAT MOSS on the map -> out of the bog by the depth pole
    { at: 17.25, type: 'whip', dir: -1 }, // bog -> Parliament
    { at: 28.73, type: 'push', amp: 1.4 }, // crash into £270,000 -> out of Stephenson starting anyway
    { at: 42.91, type: 'whip', dir: 1 }, // board meeting -> January 1830
    { at: 50.65, type: 'push', amp: 1.8 }, // crash into £28,000 -> out of the cutaway
    { at: 68.54, type: 'whip', dir: -1 }, // cutaway -> modern Chat Moss
  ],
});
