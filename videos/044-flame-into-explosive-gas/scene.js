// 044: the world is six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
// Ten flights, one per visit: gallery, roadway, engine room, pithead, gallery, pithead (lamp cabin), Davy's lab,
// roadway, reveal, gallery (CUT.s1 to s10 in timing.json).
import { makeWorld } from '@kit/stage/world.js';
import { buildGallery } from './places/gallery.js';
import { buildRoadway } from './places/roadway.js';
import { buildEngine } from './places/engine.js';
import { buildPithead } from './places/pithead.js';
import { buildDavy } from './places/davy.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [
    buildGallery(),                               // flights 1, 5, 10: the blower; the trial; the better lamp
    buildRoadway(),                               // flights 2, 8: miners by candlelight, firedamp; two lamps
    buildEngine(),                                // flight 3: the enginewright and his lamp
    buildPithead(),                               // flights 4, 6: the pitman's warning and the descent; the lamp cabin
    buildDavy(),                                  // flight 7: Davy's laboratory
    buildReveal(),                                // flight 9: the narrow metal tube
  ],
});
