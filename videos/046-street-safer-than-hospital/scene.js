// 046: the world is five places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Eleven flights: street (hook), hospital (the two wards), ward (1846), street (the clue), hospital (Jakob), riddle,
// hospital (the walk with the dead on their hands), ward 2 (the midwives), ward (chlorine, 1847), street (1849), today.
import { makeWorld } from '@kit/stage/world.js';
import { buildStreet } from './places/street.js';
import { buildHospital } from './places/hospital.js';
import { buildWard } from './places/ward.js';
import { buildRiddle } from './places/riddle.js';
import { buildToday } from './places/today.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildStreet(),   // flights 1, 4, 9: the hook at dusk; the clue in daylight; 1849, he leaves
    buildHospital(), // flights 2, 5, 7: the corridor and its two wards; Jakob is cut; the students walk to the mothers
    buildWard(),     // flights 3, 7b, 8: 1846 at the register; ward 2's midwives; 1847, chlorine
    buildRiddle(),   // flight 6: the riddle
    buildToday(),    // flight 10: today
  ],
});
