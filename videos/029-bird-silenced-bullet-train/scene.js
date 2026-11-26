// 029: the world is five places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Eight flights, one per visit (CUT.s1 to s8 in timing.json):
//   pond (hook), mountains (1990s, tunnels everywhere), portal (the boom), pond (Nakatsu, the colleague),
//   lab (the pipe), portal (1997, the long nose), reveal (the two waves), pond (last line)
import { makeWorld } from '@kit/stage/world.js';
import { buildPond } from './places/pond.js';
import { buildMountains } from './places/mountains.js';
import { buildPortal } from './places/portal.js';
import { buildLab } from './places/lab.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildPond(), // flights 1, 4, 8
    buildMountains(), // flight 2
    buildPortal(), // flights 3, 6
    buildLab(), // flight 5
    buildReveal(), // flight 7
  ],
});
