// The engine registers this folder as a composition named after it ("road-vanishes-twice-a-day").
// prepare loads the Rapier physics engine (the peloton's bikes are baked in places/mud.js).
import timing from './timing.json';
import { buildWorld } from './scene.js';
import { initPhysics } from '@kit/physics';

export default { look: 'toy', fps: timing.fps, frames: timing.frames, prepare: initPhysics, buildWorld };
