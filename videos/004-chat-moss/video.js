// The engine registers this file as the composition "chat-moss". Nothing else needs editing to add a video.
import { FPS, FRAMES, cameraAt } from './camera.js';
import { buildWorld } from './scene.js';
import { setStroke } from '@kit/kit.js';

export default { id: 'chat-moss', fps: FPS, frames: FRAMES, cameraAt, buildWorld: () => { setStroke('clean'); return buildWorld(); } };
