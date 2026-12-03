// The engine registers this folder as a composition named after it (the folder name without its number).
// `look: 'toy'` puts it on the Glossy Toy stage at 1080x1920. The bridges' falls are baked with Rapier (prepare).
import timing from './timing.json';
import { buildWorld } from './scene.js';
import { initPhysics } from '@kit/physics';

export default { look: 'toy', fps: timing.fps, frames: timing.frames, prepare: initPhysics, buildWorld };
