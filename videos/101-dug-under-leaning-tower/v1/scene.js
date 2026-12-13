// The world: four places, each built in its own file with its own acting and flights.
// The piazza holds most of the story (day, frost and night); the office, the cafe and the cut-away are the others.
import { makeWorld } from '@kit/stage/world.js';
import { buildPiazza } from './places/piazza.js';
import { buildOffice } from './places/office.js';
import { buildCafe } from './places/cafe.js';
import { buildSection } from './places/section.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [buildPiazza(), buildOffice(), buildCafe(), buildSection()],
});
