// The engine registers this file as the composition "closed-street". Nothing else needs editing to add a video.
import { FPS, FRAMES, cameraAt } from './camera.js';
import { buildWorld } from './scene.js';

export default { id: 'closed-street', fps: FPS, frames: FRAMES, cameraAt, buildWorld };
