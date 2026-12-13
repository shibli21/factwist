// 019 v2 "The Bank That Came in the Mail" (Ricks style, the travelling camera): five places, each built in its own file
// with its own acting and takes. makeWorld puts them far apart, shows only the one on screen and joins the takes into
// one camera. Fourteen takes (CUT keys in timing.json):
//   street hook > office > map > office2 > counter > counter clerk (fly) > street piled > road (the one cut) >
//   road crash (fly) > street coming > map crow (the one flash) > map long (fly) > map postage (fly) > street payoff
import { makeWorld } from '@kit/stage/world.js';
import { buildStreet } from './places/street.js';
import { buildOffice } from './places/office.js';
import { buildCounter } from './places/counter.js';
import { buildRoad } from './places/road.js';
import { buildMap } from './places/map.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildStreet(),   // Main Street, Vernal: the bank, the post office (hook, piled, coming, payoff)
    buildOffice(),   // Coltharp's office: 1916, the pressed brick, the freight bill and the coins
    buildCounter(),  // the post office counter: ten to a crate, fifty pounds; the clerk's lines
    buildRoad(),     // the last road: the chain, the brakes, over, fire; the driver is fine
    buildMap(),      // the relief map: far from any railroad; the crow line, the long way, 54 and 75
  ],
});
