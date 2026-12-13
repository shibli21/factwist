// 051 (the Ricks rebuild, 2026-12-05): four places, fifteen flights. makeWorld puts the places far apart, shows only the
// one on screen and joins their flights into one camera.
//   along     Speedy with the Gamo (astern in the hook, abeam for the odds, closing and alongside after): flights 1, 4,
//             6, 8, 11, 13, 15
//   deck      Speedy alone (the boatswain's cry, the golden morning and the pockets, the American flag): flights 2, 3, 5
//   gamodeck  the Gamo's own deck (the broadside, the Spanish mass, the pirates arrive, the flag comes down): 7, 10, 12, 14
//   reveal    the cutaway of both hulls on a cool blue stage: flight 9
import { makeWorld } from '@kit/stage/world.js';
import { buildAlong } from './places/along.js';
import { buildDeck } from './places/deck.js';
import { buildGamoDeck } from './places/gamodeck.js';
import { buildReveal } from './places/reveal.js';

export const buildWorld = () => makeWorld({
  look: 'toy',
  places: [buildAlong(), buildDeck(), buildGamoDeck(), buildReveal()],
});
