// 027: the world is five places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Nine flights, one per visit (CUT.s1 to s9 in timing.json):
//   1 street (hook), 2 map, 3 street (speeding, parking), 4 station (the computer), 5 map (addresses),
//   6 station (the records, the traffic division), 7 station in June (the note, the card), 8 reveal, 9 prize
// Flights 6 and 7 are the same room back to back: the time jumps to June, so a flash joins them (the only flash).
// The other joins follow Ricks Clips (research/RicksClips3000/video-review.md): hard cuts on a moving camera, two whips
// (map <-> street), and a crash push into the card on the June desk that lands on the giant card of the reveal.
import { makeWorld } from '@kit/stage/world.js';
import { buildStreet } from './places/street.js';
import { buildMap } from './places/map.js';
import { buildStation } from './places/station.js';
import { buildReveal } from './places/reveal.js';
import { buildAward } from './places/award.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildStreet(),                                // flights 1, 3: the hook ticket; speeding and parking
    buildMap(),                                   // flights 2, 5: Ireland, 2007; the addresses
    buildStation(),                               // flights 4, 6, 7: the computer; the records; June
    buildReveal(),                                // flight 8: the heading copied into the name box
    buildAward(),                                 // flight 9: the prize, the heading
  ],
});
