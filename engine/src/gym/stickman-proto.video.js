// Gym scene: the stickman prototype (2026-12-05). The Ricks Clips character finish and acting on our own cast, and a
// stickman who gets into a car and drives it. Two places, seven flights, 20.5 s, no sound.
//   node tools/stills.mjs gym-stickman-proto 0 60 ...        (stills: engine/out-gym/gym-stickman-proto/)
//   FACTWIST_ONLY=none bunx remotion render src/index.jsx gym-stickman-proto out-gym/stickman-proto.mp4 --gl=angle
// What it shows: the glossy character shading (mat.js CHAR.uGloss, on with every R_ mood), the gags (gags.js:
// purple + steam + tremble + anger mark, hat pop + sweat + "!", stars), the two new hats (toque, bicorne), and the
// car (toy/car.js): door on a hinge, getIn / drive / honk (actions.js), suspension, dice, a camera riding inside.
import { makeWorld } from '../kit/stage/world.js';
import { buildPlaza } from './proto/plaza.js';
import { buildStreet, ST } from './proto/street.js';

const STREET = [1500, 0, 0];

export default {
  id: 'gym-stickman-proto',
  look: 'toy',
  fps: 30,
  frames: Math.round(ST.end * 30),
  buildWorld: () => makeWorld({ look: 'toy', places: [buildPlaza(), { ...buildStreet(STREET), origin: STREET }] }),
};
