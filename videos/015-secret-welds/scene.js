// 015: the world is six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Nine flights, one per visit: boardroom, street, office, boardroom, floor (night), floor (morning), storm room,
// reveal, street (CUT.s1 to s9 in timing.json). Joins: hard cuts, a whip into the office and into the storm room, one
// white flash into the night floor (the time jump).
import { makeWorld } from '@kit/stage/world.js';
import { buildStreet } from './places/street.js';
import { buildOffice } from './places/office.js';
import { buildBoardroom } from './places/boardroom.js';
import { buildFloor } from './places/floor.js';
import { buildWeather } from './places/weather.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildBoardroom(),                             // flights 1, 4: the bank's boardroom (the hook, then "he told the bank himself")
    buildStreet(),                                // flights 2, 9: Lexington Avenue, the tower on its stilts, the church, the news-stand
    buildOffice(),                                // flight 3: LeMessurier's office, the sums, bolted not welded, the model tips
    buildFloor(),                                 // flights 5, 6: an office floor in the tower, night (welders) and morning (tenants)
    buildWeather(),                               // flight 7: the storm room, Hurricane Ella, the evacuation plan
    buildReveal(),                                // flight 8: the x-ray tower, corner wind, the joint, the welded plates
  ],
});
