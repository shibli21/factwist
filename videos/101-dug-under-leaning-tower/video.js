// The engine registers this folder as a composition named after it (the folder name without its number).
// `look: 'toy'` puts it on the Glossy Toy stage at 1080x1920.
import timing from './timing.json';
import { buildWorld } from './scene.js';

// camera: 'travel' (2026-12-06): made for the travelling camera, so flightcheck's STATIC and LAND block a render.
export default { look: 'toy', camera: 'travel', fps: timing.fps, frames: timing.frames, buildWorld };
