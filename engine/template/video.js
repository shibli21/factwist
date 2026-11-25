// The engine registers this file as the composition "__ID__". `look: 'toy'` puts it on the Glossy Toy stage at 1080x1920.
import { FPS, FRAMES } from './timing.js';
import { buildWorld, cameraAt } from './scene.js';

export default { id: '__ID__', look: 'toy', fps: FPS, frames: FRAMES, cameraAt, buildWorld };
