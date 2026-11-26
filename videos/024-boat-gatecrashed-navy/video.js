// "The Little Boat That Outran the Navy". The engine registers this folder as the composition "boat-gatecrashed-navy".
// `look: 'toy'` puts it on the Glossy Toy stage at 1080x1920.
import timing from './timing.json';
import { buildWorld } from './scene.js';

export default { look: 'toy', fps: timing.fps, frames: timing.frames, buildWorld };
