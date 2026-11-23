// Timing (from the real narration in sentence_times.json) and the camera plan for 004-chat-moss.
import { makeCameraPlan, LIGHT } from '@kit/camera.js';

export const FPS = 30;
export const FRAMES = 1917; // 63.90 s at 30 fps

// Shot boundaries in silent gaps between sentences
export const CUTS = [
  0.00,  // 1: Hook — bog edge, boot sinking
  3.31,  // 2: Setup — surveyor's map table
  9.24,  // 3: Stakes — deep peat plank, surveyor slips
  15.44, // 4: Mockery — Parliament 1825, Francis Giles
  21.66, // 5: Escalation 1 — £270,000 warning -> Stephenson starts (location switch at 25.43)
  27.26, // 6: Escalation 2 — tipper wagons dumping earth that vanishes
  32.95, // 7: Escalation 3 — emergency board meeting on the bog
  38.01, // 8: Payoff — Jan 1830 Rocket rolls smoothly across, £28,000
  44.60, // 9: Reveal 1 — cool cutaway, tar-barrel side drains
  49.95, // 10: Reveal 2 — layered floating raft builds up
  54.80, // 11: Reveal 3 — snowshoe narrow vs wide weight test
  59.40, // 12: Last line — modern train on the same buried raft
  63.90,
];

// Dip to cream only where place or time changes
export const DIPS = [15.44, 25.43, 38.01, 44.60, 59.40];
export const DIP = 0.4;

// Key word timestamps (s) from sentence_times.json
export const W = {
  railway1: 0.54,
  bog1: 1.34,
  tooSoft: 1.52,
  y1825: 3.92,
  liverpool: 6.18,
  chatMoss1: 8.52,
  fourMiles: 9.48,
  thirtyFeet: 11.32,
  slipped: 13.72,
  vanished1: 14.76,
  parliament: 15.86,
  giles: 16.82,
  mocked: 17.42,
  noEngineer: 18.64,
  cost270: 23.50,
  stephenson1: 25.82,
  started: 26.14,
  tipped: 28.32,
  wagon: 29.74,
  sank: 30.62,
  nothingRose: 31.80,
  directors: 33.74,
  quit: 35.50,
  keepGoing: 37.20,
  jan1830: 38.72,
  rocket: 40.46,
  cost28: 43.36,
  hereIsHow: 44.94,
  sideDitches: 48.02,
  tarBarrels: 48.98,
  heather: 51.04,
  branches: 51.42,
  hurdles: 51.96,
  gravel: 53.04,
  sleepers: 53.56,
  rails: 54.14,
  snowshoe: 55.44,
  wideRaft: 56.16,
  spread: 56.52,
  twoHundred: 59.94,
  trainsCross: 61.10,
  sameRaft: 62.64,
};

// Moody misty daylight for the Lancashire bog
const BOG_LIGHT = {
  key: '#f5dfc0', keyI: 1.85, sky: '#dce6e8', gnd: '#6b6a58', hemiI: 1.4, fog: '#d7ddd4', dome: '#e4ece8',
};

export const PATHS = [
  {
    name: 'shot 1: bog edge, signpost and sinking boot',
    from: 0.00, to: 3.31,
    T: [0.00, 1.52, 3.25],
    pos: [[-2.3, 1.55, 6.0], [-0.8, 1.42, 5.2], [0.55, 1.32, 4.35]],
    look: [[-1.4, 1.32, 1.7], [0.1, 1.12, 1.1], [1.1, 0.85, 0.95]],
    focus: [4.4, 4.3, 3.5], K: [7, 7, 6], light: BOG_LIGHT, shadow: 20, fogD: [18, 95],
  },
  {
    name: 'shot 2: surveyor table, Stephenson and route map',
    from: 3.31, to: 9.24,
    T: [3.31, 6.18, 8.52, 9.18],
    pos: [[12.4, 2.55, 4.9], [13.2, 2.35, 4.15], [13.85, 2.20, 3.55], [13.95, 2.18, 3.45]],
    look: [[14.0, 1.38, 0.15], [14.0, 1.30, 0.25], [14.0, 1.24, 0.35], [14.0, 1.22, 0.35]],
    focus: [5.0, 4.1, 3.4, 3.3], K: [6, 6, 5, 5], light: BOG_LIGHT, shadow: 16, fogD: [18, 95],
  },
  {
    name: 'shot 3: deep peat plank and sinking surveyor',
    from: 9.24, to: 15.44,
    T: [9.24, 11.32, 13.72, 15.35],
    pos: [[78.4, 1.80, 6.9], [79.1, 1.72, 6.2], [80.0, 1.58, 5.1], [80.4, 1.52, 4.7]],
    look: [[79.4, 1.28, 0.0], [79.8, 1.20, 0.2], [80.4, 1.05, 0.45], [80.55, 0.92, 0.5]],
    focus: [7.0, 6.1, 4.7, 4.2], K: [7, 7, 6, 6], light: BOG_LIGHT, shadow: 20, fogD: [18, 95],
  },
  {
    name: 'shots 4-5a: Parliament 1825, Francis Giles mocking and £270,000 board',
    from: 15.44, to: 25.43,
    T: [15.44, 17.42, 21.66, 23.50, 25.35],
    pos: [[158.9, 1.65, 4.7], [159.4, 1.60, 4.35], [160.1, 1.58, 4.25], [160.85, 1.58, 4.15], [161.05, 1.58, 4.05]],
    look: [[159.8, 1.55, -0.6], [159.9, 1.50, -0.55], [160.4, 1.50, -0.75], [161.15, 1.52, -1.0], [161.25, 1.52, -1.0]],
    focus: [5.4, 4.9, 5.0, 5.1, 5.0], K: [5, 5, 5, 5, 5], light: LIGHT.WARM, shadow: 14, fogD: [24, 90],
  },
  {
    name: 'shot 5b: Stephenson starts anyway with patten-boot navvy',
    from: 25.43, to: 27.26,
    T: [25.43, 26.25, 27.20],
    pos: [[231.4, 1.48, 5.2], [232.1, 1.42, 4.65], [232.5, 1.38, 4.3]],
    look: [[232.6, 1.18, 0.2], [232.65, 1.12, 0.3], [232.7, 1.06, 0.35]],
    focus: [5.1, 4.4, 4.0], K: [6, 6, 6], light: BOG_LIGHT, shadow: 16, fogD: [18, 95],
  },
  {
    name: 'shot 6: tipper wagons dumping earth that sinks out of sight',
    from: 27.26, to: 32.95,
    T: [27.26, 29.74, 31.80, 32.88],
    pos: [[242.5, 2.30, 6.8], [243.4, 2.15, 6.4], [244.4, 2.02, 6.0], [244.7, 1.98, 5.85]],
    look: [[244.7, 0.90, 0.0], [245.1, 0.85, 0.0], [245.5, 0.80, -0.1], [245.6, 0.78, -0.1]],
    focus: [7.1, 6.6, 6.2, 6.0], K: [7, 7, 7, 7], light: BOG_LIGHT, shadow: 20, fogD: [18, 95],
  },
  {
    name: 'shot 7: emergency board meeting on the bog',
    from: 32.95, to: 38.01,
    T: [32.95, 35.20, 36.60, 37.95],
    pos: [[257.6, 1.72, 6.0], [258.4, 1.65, 5.6], [259.3, 1.58, 5.25], [259.7, 1.55, 5.05]],
    look: [[258.3, 1.35, -0.15], [258.7, 1.32, 0.0], [259.6, 1.28, 0.2], [259.9, 1.26, 0.3]],
    focus: [6.2, 5.6, 5.1, 4.8], K: [6, 6, 6, 6], light: BOG_LIGHT, shadow: 18, fogD: [18, 95],
  },
  {
    name: 'shot 8: Jan 1830 Rocket rolls smoothly across and £28,000 sign',
    from: 38.01, to: 44.60,
    T: [38.01, 40.46, 42.32, 43.50, 44.52],
    pos: [[313.8, 2.15, 7.8], [317.8, 2.08, 7.3], [321.2, 2.15, 7.2], [323.4, 2.32, 7.1], [324.0, 2.38, 6.8]],
    look: [[315.2, 1.35, 0.0], [319.4, 1.45, 0.0], [322.5, 1.75, -0.8], [324.2, 2.35, -2.0], [324.4, 2.48, -2.2]],
    focus: [7.9, 7.5, 8.1, 9.1, 9.0], K: [8, 8, 8, 8, 8], light: LIGHT.GOLD, shadow: 26, fogD: [26, 140],
  },
  {
    name: 'shot 9: cutaway reveal 1 — tar-barrel side drains',
    from: 44.60, to: 49.95,
    T: [44.60, 48.02, 49.88],
    pos: [[394.4, 2.75, 7.8], [395.3, 2.40, 7.0], [395.8, 2.20, 6.4]],
    look: [[396.0, 0.50, 0.0], [396.0, 0.45, 0.0], [396.0, 0.42, 0.0]],
    focus: [8.2, 7.3, 6.6], K: [7, 7, 7], light: LIGHT.COOL, shadow: 18, fogD: [22, 95],
  },
  {
    name: 'shot 10: cutaway reveal 2 — layered floating raft',
    from: 49.95, to: 54.80,
    T: [49.95, 51.96, 53.56, 54.72],
    pos: [[406.5, 2.15, 7.4], [407.2, 1.95, 6.7], [407.7, 1.80, 6.1], [407.9, 1.75, 5.8]],
    look: [[408.0, 0.52, 0.0], [408.0, 0.56, 0.0], [408.0, 0.62, 0.0], [408.0, 0.65, 0.0]],
    focus: [7.7, 6.9, 6.2, 5.9], K: [7, 7, 6, 6], light: LIGHT.COOL, shadow: 18, fogD: [22, 95],
  },
  {
    name: 'shot 11: cutaway reveal 3 — snowshoe narrow vs wide load test',
    from: 54.80, to: 59.40,
    T: [54.80, 56.16, 57.72, 59.32],
    pos: [[419.8, 2.15, 8.6], [420.4, 1.95, 7.9], [420.9, 1.80, 7.4], [421.0, 1.75, 7.2]],
    look: [[421.0, 0.10, 0.0], [421.0, 0.00, 0.0], [421.0, -0.05, 0.0], [421.0, -0.05, 0.0]],
    focus: [8.9, 8.1, 7.6, 7.4], K: [7, 7, 7, 7], light: LIGHT.COOL, shadow: 18, fogD: [22, 95],
  },
  {
    name: 'shot 12: modern train over Chat Moss, push and rest on STILL FLOATING sign',
    from: 59.40, to: 63.90,
    T: [59.40, 61.10, 62.20, 63.90],
    pos: [[487.8, 2.25, 8.6], [489.8, 1.85, 7.1], [491.1, 1.65, 6.2], [491.3, 1.62, 6.0]],
    look: [[489.9, 1.05, 0.4], [491.1, 1.15, 1.2], [491.8, 1.25, 1.9], [491.9, 1.25, 2.0]],
    focus: [8.5, 6.1, 4.4, 4.1], K: [7, 6, 5, 5], light: LIGHT.GOLD, shadow: 26, fogD: [26, 140],
  },
];

const plan = makeCameraPlan({ cuts: CUTS, dips: DIPS, dip: DIP, paths: PATHS });
export const cameraAt = plan.cameraAt;
export const shotIndex = plan.shotIndex;
