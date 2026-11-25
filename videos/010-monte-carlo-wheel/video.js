// "The Wheel That Broke Monte Carlo". The engine registers this folder as the composition "monte-carlo-wheel".
import timing from './timing.json';
import { buildWorld } from './scene.js';

export default { look: 'painted', fps: timing.fps, frames: timing.frames, buildWorld };
