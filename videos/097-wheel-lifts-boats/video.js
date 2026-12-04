// The engine registers this folder as a composition named after it ("wheel-lifts-boats").
// `look: 'toy'` puts it on the Glossy Toy stage at 1080x1920; prepare loads the Rapier physics engine
// (the old locks are filled in with baked rubble, and the cutaway spills baked water drops).
import timing from './timing.json';
import { buildWorld } from './scene.js';
import { initPhysics } from '@kit/physics';

export default { look: 'toy', fps: timing.fps, frames: timing.frames, prepare: initPhysics, buildWorld };
