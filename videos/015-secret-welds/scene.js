// 015 "Why Welders Fixed a Skyscraper at Night": six places, each built round its own origin. The desk model is the only tower that tips.
import { makeWorld } from '@kit/stage/world.js';
import { buildNightFloor } from './places/nightfloor.js';
import { buildStreet } from './places/street.js';
import { buildOffice } from './places/office.js';
import { buildBoardroom } from './places/boardroom.js';
import { buildWeather } from './places/weather.js';
import { buildCutaway } from './places/cutaway.js';

export const buildWorld = () => makeWorld({
  look: 'painted',
  places: [
    { ...buildNightFloor(), origin: [0, 0, 0] }, // night office floor: the plywood box, the welders (shot 1)
    { ...buildStreet(), origin: [100, 0, 0] }, // the street: tower on stilts, the church; the news-stand at dawn (shots 2-3, 12b)
    { ...buildOffice(), origin: [200, 0, 0] }, // the engineer's office: the student, the desk model that tips (shots 4-7)
    { ...buildBoardroom(), origin: [300, 0, 0] }, // the bank's boardroom (shot 8)
    { ...buildWeather(), origin: [400, 0, 0] }, // the weather room: Hurricane Ella, the evacuation plan (shots 9-10)
    { ...buildCutaway(), origin: [500, 0, 0] }, // the cutaway tower: wind on a corner, the braces, the plates (shots 11-12a)
  ],
  joins: [
    { at: 7.00, type: 'push', amp: 1.3 }, // crash into the weld glare -> pull out on the street
    { at: 18.04, type: 'whip', dir: -1 }, // church -> the engineer's office
    { at: 33.36, type: 'push', amp: 1.0 }, // crash into the tipped model -> the boardroom
    { at: 36.73, type: 'whip', dir: 1 }, // boardroom -> weather room
    { at: 46.23, type: 'push', amp: 1.4 }, // crash into the storm marker -> pull out of the cutaway tower
    { at: 60.32, type: 'whip', dir: -1 }, // cutaway -> the street at dawn
  ],
});
