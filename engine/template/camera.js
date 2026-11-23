// Timing (from the real narration) and the camera plan for this video.
// Fill CUTS, W and PATHS from sentence_times.json after running engine/tools/narrate.py.
import { makeCameraPlan, LIGHT } from '@kit/camera.js';

export const FPS = 30;
export const FRAMES = 150; // round((narration length + 0.5) * 30)
// shot cuts on real sentence boundaries
export const CUTS = [0, 5.0];
export const DIPS = []; // times of a 0.4 s dip to cream; only where the place or time really changes
// word beats (s): the moments on-screen events must hit, read from sentence_times.json
export const W = { sign: 1.0 };

// One path may carry several shots (no cut inside it). T = the time the camera reaches each key.
// Rules: net travel in every shot, ease in and out (the time warp does it), end at rest, stay clear of props.
// Geometry at an 80 degree vertical field of view, 9:16: frame width = 0.93 x distance, height = 1.68 x distance.
export const PATHS = [
  { name: 'shot 1: push in on the sign', from: 0, to: 5.0,
    T: [0, 2.5, 4.6],
    pos: [[1.6, 1.9, 6.5], [1.2, 1.8, 5.2], [0.9, 1.7, 4.2]],
    look: [[0, 1.5, 0], [0, 1.5, 0], [0.2, 1.5, 0]],
    focus: [6.5, 5.3, 4.3], K: [7, 7, 7], light: LIGHT.WARM, shadow: 18, fogD: [30, 170] },
];

const plan = makeCameraPlan({ cuts: CUTS, dips: DIPS, paths: PATHS });
export const cameraAt = plan.cameraAt;
export const shotIndex = plan.shotIndex;
