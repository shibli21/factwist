// 033: the world is five places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights, one per visit: meeting (hook), canal, Aswan, meeting, commanders, canal (1973), meeting (memory),
// canal (the cannons), reveal, canal (the gap). CUT.s1 to s10 in timing.json.
import { makeWorld } from '@kit/stage/world.js';
import { buildCanal } from './places/canal.js';
import { buildMeeting } from './places/meeting.js';
import { buildHQ } from './places/hq.js';
import { buildAswan } from './places/aswan.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildCanal(),     // flights 2, 6, 8, 10: the sand wall, the crossing, the water cannons, the gap
    buildMeeting(),   // flights 1, 4, 7: the jug, "That's a wall", the model standing tall
    buildHQ(),        // flight 5: the commanders decide to try it
    buildAswan(),     // flight 3: water moving earth at the High Dam
    buildReveal(),    // flight 9: the river bend
  ],
});
