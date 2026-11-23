// The engine registers this file as the composition "building-turned". Nothing else needs editing to add a video.
import { FPS, FRAMES, cameraAt } from './camera.js';
import { buildWorld } from './scene.js';

export default { id: 'building-turned', fps: FPS, frames: FRAMES, cameraAt, buildWorld };
