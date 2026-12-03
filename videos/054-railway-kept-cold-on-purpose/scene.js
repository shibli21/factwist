// 054: the world is six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights (CUT.s1 to s9, then back): the track at dusk (hook), the pass in 2001, the end of the line in 1988
// (Theroux), the ground section (thaw), Alaska, the work camp, the track at noon in 2006, the reveal in winter, the
// reveal in summer (the one flash), and the loop: back to the track at dusk, landing on frame 0's picture.
import { makeWorld } from '@kit/stage/world.js';
import { buildTrack } from './places/track.js';
import { buildPlateau } from './places/plateau.js';
import { buildSection } from './places/section.js';
import { buildAlaska } from './places/alaska.js';
import { buildCamp } from './places/camp.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildTrack(),                                 // flights 1, 7 and the loop: the pipes at dusk; July 2006 at noon
    buildPlateau(),                               // flights 2, 3: the pass in 2001; Theroux at the end of the line, 1988
    buildSection(),                               // flight 4: frozen ground under the bank thaws; the track sinks
    buildAlaska(),                                // flight 5: the roller-coaster railway
    buildCamp(),                                  // flight 6: the crew boss and the warming
    buildReveal(),                                // flights 8, 9: the pipe in winter, then in summer
  ],
});
