// The engine registers this file as the composition "bridge-elephants". Nothing else needs editing to add a video.
import { FPS, FRAMES, cameraAt } from './camera.js';
import { buildWorld } from './scene.js';

export default { id: 'bridge-elephants', fps: FPS, frames: FRAMES, cameraAt, buildWorld };
