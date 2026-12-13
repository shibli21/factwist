// The world: ten places, each built in its own file with its own acting and flights (places/*.js).
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
import { makeWorld } from '@kit/stage/world.js';
import { buildTownhall } from './places/townhall.js';
import { buildCell } from './places/cell.js';
import { buildPolice } from './places/police.js';
import { buildShop } from './places/shop.js';
import { buildStreet } from './places/street.js';
import { buildStation } from './places/station.js';
import { buildMayor } from './places/mayor.js';
import { buildPost } from './places/post.js';
import { buildTreasury } from './places/treasury.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [buildTownhall(), buildCell(), buildPolice(), buildShop(), buildStreet(), buildStation(), buildMayor(), buildPost(), buildTreasury(), buildReveal()],
});
