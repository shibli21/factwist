// The engine registers this file as the composition "pump-handle". Nothing else needs editing to add a video.
import { FPS, FRAMES, cameraAt } from './camera.js';
import { buildWorld } from './scene.js';

export default { id: 'pump-handle', fps: FPS, frames: FRAMES, cameraAt, buildWorld };
