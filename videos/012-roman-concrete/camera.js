// Timing (from the narration in sentence_times.json) and the camera plan for 012-roman-concrete.
import { makeCameraPlan, LIGHT } from '@kit/camera.js';

export const FPS = 30;
export const FRAMES = 2063; // 68.76 s at 30 fps (68.26 s of narration + 0.5 s)

// Shot boundaries, in the silent gaps between sentences
export const CUTS = [
  0.00,  // 1: hook — white lumps in the Roman wall, the scholar hangs SLOPPY
  4.88,  // 2: setup — the Pantheon, up and over the dome
  12.47, // 3: inside the dome — the year counter rolls to 1,900 YEARS
  15.07, // 4: stakes — the modern ramp cracks and a chunk drops
  18.63, // 5: the odd act — dry quicklime into the mix, steam
  25.01, // 6: mockery — the foreman, SOAK FIRST, the lumps in the fresh wall
  29.68, // 7: escalation — the ruin field, POOR MIXING on every wall
  34.29, // 8: the outsider — the researcher holds the chunk to the light, MIT
  40.46, // 9: evidence — the scanner, PRIVERNUM, the glowing lump, QUICKLIME
  48.83, // 10: payoff — two cracked cylinders, one seals and stops, one keeps leaking
  57.96, // 11: reveal — INSIDE THE WALL: crack, water, crystal
  65.11, // 12: last line — the wall at sunset, the SLOPPY tag falls off
  68.76,
];
export const DIPS = [];

// Word times (s) that on-screen events hit
export const W = {
  lumps: 1.42, experts: 2.98, sloppy: 3.76,
  pantheon: 7.66, dome: 9.70, steel: 11.42,
  stood: 12.92, y1900: 13.52, years: 14.00,
  modern: 15.86, crumble: 17.04, decades: 17.88,
  picture: 19.06, shovels: 20.98, quick: 21.70, into: 22.60, hisses: 23.62, steams: 24.30,
  doubter: 25.30, soak: 26.66, getLumps: 27.72, heGets: 28.84, lumps3: 29.04,
  centuries: 29.90, scientists: 30.90, found: 31.36, everywhere: 32.22, blamed: 33.00, lazy: 33.30, mixing: 33.54,
  bothered: 34.92, mit: 37.00, why: 37.86, careful: 38.52, careless: 39.82,
  studied: 41.24, privernum: 43.16, formed: 45.48, great: 46.04, heat: 46.30, pointed: 47.48, quicklime: 48.02,
  made: 49.60, lumpy: 50.02, cracked: 50.92, ran: 51.56, water: 51.80,
  within: 53.10, month: 53.42, sealed: 54.30, stopped: 55.32, without: 56.48, kept: 57.10, leaking: 57.36,
  hereIsWhy: 58.30, crack: 59.38, nearest: 60.18, lump: 60.40, waterIn: 61.14, dissolves: 62.00, lime: 62.48,
  hardens: 63.36, plugs: 64.26, gap: 64.68,
  never: 65.84, mistake: 66.32, repair: 67.34,
};

// Light per place
const AFTERNOON = { key: '#ffe7b8', keyI: 2.15, sky: '#c9e6ff', gnd: '#c2a474', hemiI: 1.5, fog: '#dcecf5', dome: '#fff6e6' };
const GOLDEN = { key: '#ffd08a', keyI: 2.2, sky: '#ffe2bc', gnd: '#b08a6a', hemiI: 1.4, fog: '#f6dcb4', dome: '#ffdcae' };
const DOME_IN = { key: '#ffdca0', keyI: 1.7, sky: '#ffe9c8', gnd: '#9a7654', hemiI: 1.55, fog: '#ead2a8', dome: '#fff0d2' };
const OVERCAST = { key: '#e6eaf0', keyI: 1.45, sky: '#dfe6ee', gnd: '#8f959c', hemiI: 1.65, fog: '#cdd5dc', dome: '#bcc5cf' };
const MORNING = { key: '#fff0dc', keyI: 1.95, sky: '#d6ecff', gnd: '#b9b08a', hemiI: 1.6, fog: '#e4f0f4', dome: '#eaf5ff' };
const LAB = { key: '#f4f8ff', keyI: 1.75, sky: '#eaf3ff', gnd: '#a3aebb', hemiI: 1.7, fog: '#dfe8f0', dome: '#eaf3ff' };
const DUSK = { key: '#ffb76a', keyI: 2.25, sky: '#ffd2aa', gnd: '#8a5a60', hemiI: 1.35, fog: '#f6bd8e', dome: '#ffc694' };

// One continuous flight per place; places change with a kinetic push or whip, never a fade.
export const TRANSITIONS = [
  { at: 4.88, type: 'whip', dir: 1 },      // Roman wall -> the Pantheon
  { at: 12.47, type: 'push', amp: 1.6 },   // down into the round hole -> inside the dome
  { at: 15.07, type: 'whip', dir: -1 },    // year counter -> the modern ramp
  { at: 18.63, type: 'push', amp: 1.2 },   // into the rubble -> pull out of the Roman builder
  { at: 29.68, type: 'whip', dir: 1 },     // fresh wall -> the ruin field, centuries later
  { at: 34.29, type: 'push', amp: 1.2 },   // into the stamped walls -> pull out of the researcher
  { at: 57.96, type: 'push', amp: 1.4 },   // into the leaking crack -> INSIDE THE WALL
  { at: 65.11, type: 'whip', dir: -1 },    // cutaway -> the wall at sunset
];

const at = (X, a) => a.map(([x, y, z]) => [x + X, y, z]);

export const PATHS = [
  {
    name: 'place 1 (shot 1): close along the cut-open wall and its white lumps, round to the scholar as he hangs SLOPPY',
    from: 0.00, to: 4.88,
    T: [0.00, 1.70, 3.20, 4.88],
    pos: [[-12.9, 1.85, 1.2], [-13.6, 1.8, 2.1], [-14.5, 1.7, 3.0], [-15.0, 1.75, 3.5]],
    look: [[-15.0, 1.7, -0.3], [-15.0, 1.75, -0.5], [-15.05, 1.8, -0.5], [-15.0, 1.85, -0.5]],
    focus: [2.6, 3.0, 3.6, 4.0], K: [7, 7, 6, 6], light: AFTERNOON, shadow: 18, fogD: [30, 150],
  },
  {
    name: 'place 2 (shot 2): from the visitors at the porch, back to read PANTHEON, then up and over the dome to its round hole',
    from: 4.88, to: 12.47,
    T: [4.88, 6.30, 8.00, 9.90, 11.40, 12.47],
    pos: at(100, [[1.2, 1.5, 6.0], [0.8, 2.2, 8.5], [0.3, 4.5, 10.5], [3.5, 13.5, 3.0], [3.0, 20.0, -5.5], [2.4, 21.5, -8.0]]),
    look: at(100, [[0, 2.6, 0], [0, 4.5, -3], [0, 6.6, -3.5], [0, 10.5, -17.5], [0, 13.0, -17.5], [0, 14.0, -17.5]]),
    focus: [5.0, 9.0, 13.5, 20.0, 14.0, 12.0], K: [7, 7, 7, 7, 7, 7], light: GOLDEN, shadow: 26, fogD: [50, 210],
  },
  {
    name: 'place 3 (shot 3): inside — down the beam of sun from the round hole to the stone year counter',
    from: 12.47, to: 15.07,
    T: [12.47, 13.50, 15.07],
    pos: at(170, [[1.2, 1.6, 4.6], [1.0, 1.9, 2.4], [0.7, 2.3, -0.8]]),
    look: at(170, [[-0.6, 9.5, -1.5], [0.3, 5.6, -6.5], [0.6, 4.0, -7.6]]),
    focus: [9.0, 9.0, 6.8], K: [5, 5, 5], light: DOME_IN, shadow: 14, fogD: [40, 120],
  },
  {
    name: 'place 4 (shot 4): the modern ramp — along the tape to the pier, up the crack to the chunk as it drops, down to the worker',
    from: 15.07, to: 18.63,
    T: [15.07, 16.60, 17.50, 18.63],
    pos: at(240, [[-1.3, 1.7, 6.4], [-0.3, 1.85, 7.2], [0.5, 1.9, 7.6], [0.95, 1.9, 7.5]]),
    look: at(240, [[-0.6, 2.3, 1.0], [0.0, 2.9, 1.2], [0.5, 3.0, 1.4], [0.95, 2.5, 1.6]]),
    focus: [5.4, 5.8, 5.6, 5.0], K: [6, 6, 6, 6], light: OVERCAST, shadow: 18, fogD: [30, 140],
  },
  {
    name: 'place 5 (shots 5-6): pull out of the builder, the site, the QUICKLIME sack and the steaming trough, over to the foreman and SOAK FIRST, back to the fresh wall',
    from: 18.63, to: 29.68,
    T: [18.63, 20.30, 21.90, 23.50, 24.70, 25.80, 26.80, 27.90, 28.75, 29.68],
    pos: [[-0.6, 1.5, 2.2], [-0.9, 1.9, 4.6], [-1.15, 1.5, 3.2], [0.25, 1.6, 3.3], [0.4, 1.8, 3.7], [2.9, 1.6, 3.4], [4.4, 1.75, 4.9], [4.6, 1.8, 4.5], [2.0, 1.7, 3.1], [1.3, 1.75, 2.6]],
    look: [[-0.7, 1.25, 0.2], [-0.6, 1.9, -0.8], [-1.05, 1.2, 0.1], [0.1, 1.4, 0.3], [0.15, 1.7, 0.3], [3.2, 1.4, 0.3], [4.55, 1.8, 0.0], [4.65, 1.85, 0.0], [1.7, 1.65, -1.1], [1.45, 1.7, -1.1]],
    focus: [2.0, 5.0, 3.2, 3.0, 3.4, 3.1, 4.8, 4.5, 4.0, 3.6], K: [7, 7, 7, 7, 7, 7, 7, 7, 7, 7], light: LIGHT.DAY, shadow: 18, fogD: [30, 150],
  },
  {
    name: 'place 6 (shot 7): the ruin field — past the first wall and its lumps, up to see all three as POOR MIXING lands on each',
    from: 29.68, to: 34.29,
    T: [29.68, 31.00, 32.40, 33.40, 34.29],
    pos: at(320, [[-4.2, 1.6, 3.8], [-2.6, 1.7, 3.6], [0.3, 2.5, 4.0], [0.0, 3.2, 5.6], [-0.3, 3.0, 5.0]]),
    look: at(320, [[-1.5, 1.5, 0.5], [-0.9, 1.6, 0.3], [0.4, 1.9, -2.6], [-0.2, 2.1, -2.2], [-0.3, 2.2, -2.2]]),
    focus: [4.0, 3.6, 6.0, 8.0, 8.4], K: [7, 7, 7, 7, 7], light: MORNING, shadow: 20, fogD: [30, 150],
  },
  {
    name: 'place 7 (shots 8-10): the lab — the researcher and the chunk, the MIT door, the Pantheon model; the scanner from PRIVERNUM up to the screen and QUICKLIME; the two rigs, close on the one that seals, across to the one that leaks',
    from: 34.29, to: 57.96,
    T: [34.29, 35.70, 37.20, 38.80, 40.20, 41.70, 43.40, 44.80, 46.30, 48.10, 49.90, 51.10, 53.30, 55.40, 56.60, 57.96],
    pos: at(400, [[-2.25, 1.55, 0.9], [-2.0, 1.6, 2.0], [-3.3, 1.8, 3.0], [-1.5, 1.6, 1.7], [-1.3, 1.6, 1.5], [2.6, 1.7, 1.4], [3.35, 1.75, 0.3], [3.3, 2.0, 0.5],
      [3.4, 2.7, 0.5], [3.4, 3.1, 0.3], [9.1, 1.9, 3.0], [9.15, 2.0, 2.7], [7.6, 1.9, 0.5], [7.55, 1.85, 0.2], [10.6, 1.9, 0.2], [10.75, 1.95, -0.5]]),
    look: at(400, [[-2.3, 1.45, -1.4], [-2.2, 1.6, -1.6], [-3.3, 2.1, -3.0], [-1.5, 1.5, -1.6], [-1.4, 1.45, -1.7], [2.6, 1.7, -2.1], [3.4, 1.7, -2.0], [3.4, 2.1, -2.3],
      [3.4, 3.2, -2.7], [3.4, 3.8, -2.75], [9.1, 2.0, -3.3], [9.15, 2.1, -3.3], [7.55, 1.95, -3.3], [7.5, 1.9, -3.3], [10.6, 1.9, -3.3], [10.7, 2.0, -3.3]]),
    focus: [2.3, 3.5, 5.0, 3.2, 3.1, 3.4, 2.3, 2.8, 3.2, 3.1, 6.0, 5.8, 3.7, 3.4, 3.4, 2.8], K: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5], light: LAB, shadow: 14, fogD: [30, 90],
  },
  {
    name: 'place 8 (shot 11): INSIDE THE WALL — from the heading down the crack to the lump, hold as water and crystal work, ease back to see the crack shut',
    from: 57.96, to: 65.11,
    T: [57.96, 58.90, 60.50, 62.60, 65.11],
    pos: at(500, [[0, 5.6, 3.9], [0, 5.5, 3.6], [0.15, 4.1, 2.7], [-0.1, 3.6, 3.0], [0, 3.9, 4.1]]),
    look: at(500, [[0, 5.5, -0.5], [0, 5.3, -0.5], [0.05, 3.9, -0.5], [0, 3.5, -0.5], [0, 3.9, -0.5]]),
    focus: [4.4, 4.1, 3.2, 3.5, 4.6], K: [5, 5, 5, 5, 5], light: LIGHT.BLUEPRINT, shadow: 12, fogD: [40, 120],
  },
  {
    name: 'place 9 (shot 12): the finished wall at sunset — the tag falls, push in on the builder and the lumps',
    from: 65.11, to: 68.76,
    T: [65.11, 66.60, 68.40],
    pos: [[-15.1, 1.6, 4.1], [-14.6, 1.65, 3.4], [-14.1, 1.7, 2.9]],
    look: [[-14.3, 1.85, -0.5], [-14.2, 1.8, -0.5], [-14.0, 1.75, -0.5]],
    focus: [4.4, 3.9, 3.4], K: [7, 6, 6], light: DUSK, shadow: 18, fogD: [30, 150],
  },
];

const plan = makeCameraPlan({ cuts: CUTS, dips: DIPS, paths: PATHS, transitions: TRANSITIONS });
export const cameraAt = plan.cameraAt;
export const shotIndex = plan.shotIndex;
