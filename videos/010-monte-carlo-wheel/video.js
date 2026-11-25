// The engine registers this file as the composition "monte-carlo-wheel". Nothing else needs editing to add a video.
import { FPS, FRAMES, cameraAt } from './camera.js';
import { buildWorld } from './scene.js';

export default { id: 'monte-carlo-wheel', fps: FPS, frames: FRAMES, cameraAt, buildWorld };
