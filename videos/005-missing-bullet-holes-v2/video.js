// The engine registers this file as the composition "missing-bullet-holes-v2". `look: 'toy'` puts it on the glossy-toy
// stage at 1080x1920. Words, narration and timing are those of 005 (locked); only the picture is new.
import { FPS, FRAMES, cameraAt } from './camera.js';
import { buildWorld } from './scene.js';

export default { id: 'missing-bullet-holes-v2', look: 'toy', fps: FPS, frames: FRAMES, cameraAt, buildWorld };
