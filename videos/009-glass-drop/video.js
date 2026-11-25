// The engine registers this file as the composition "glass-drop". Nothing else needs editing to add a video.
import { FPS, FRAMES, cameraAt } from './camera.js';
import { buildWorld } from './scene.js';

export default { id: 'glass-drop', fps: FPS, frames: FRAMES, cameraAt, buildWorld };
