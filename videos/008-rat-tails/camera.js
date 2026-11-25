// Timing (from the ElevenLabs narration in sentence_times.json) and the camera plan for 008-rat-tails.
import { makeCameraPlan } from '@kit/camera.js';

export const FPS = 30;
export const FRAMES = 1929; // 64.3 s at 30 fps (63.81 s of narration + 0.5 s)

// Shot boundaries, in the silent gaps between sentences
export const CUTS = [
  0.00,  // 1: hook — a coin for a tail at the bounty counter
  3.90,  // 2: setup — Hanoi 1902, the French quarter and the sewers under it
  11.90, // 3: stakes — rats in the pipes, up into a bathroom, PLAGUE
  20.60, // 4: first try — rat catchers down the manhole, 20,114
  31.30, // 5: the clever idea — 1 CENT PER RAT, tail only
  40.50, // 6: it seems to work — tails pour in
  43.50, // 7: twist — live rats with no tails
  47.50, // 8: reveal 1 — snip, release, breed
  53.90, // 9: reveal 2 — smuggled in, rat farms
  60.00, // 10: the reward is cancelled
  61.50, // 11: last line — the jar and a tailless rat
  64.30,
];
export const DIPS = [];

// Word times (s) that on-screen events hit
export const W = {
  paid: 0.26, coin: 0.62, ratTail: 1.48, moreRats: 2.96,
  y1902: 4.86, france: 6.92, quarter: 9.18, sewers: 10.76, underneath: 11.22,
  loved: 12.54, bred: 14.10, climbed: 15.20, homes: 16.22, plague: 19.52,
  hired: 22.24, sent: 23.40, oneDay: 26.14, killed: 27.76, n20k: 28.38, notEnough: 29.76,
  officials: 32.38, clever: 33.38, anyone: 34.18, oneCent: 35.38, messy: 38.20, handIn: 39.54, tail: 40.10,
  poured: 40.90, thousand: 41.72, delighted: 43.00,
  notice: 44.36, running: 44.88, noTails: 46.74,
  caught: 49.26, cut: 50.12, letGo: 51.18, breed: 52.32, moreTails: 53.38,
  smuggled: 54.46, edge: 56.70, farms: 58.00, bounty: 59.56,
  cancelled: 60.44, payFor: 61.72, getTails: 62.84,
};

// Luminous tropical daylight for the streets, a warm lamp-lit office, a shaded alley
const HANOI = { key: '#fff0cc', keyI: 2.15, sky: '#c2e6ff', gnd: '#c4a878', hemiI: 1.55, fog: '#d6eef8', dome: '#ffffff' };
const ROOM = { key: '#ffdca6', keyI: 1.9, sky: '#ffeccc', gnd: '#8a6a52', hemiI: 1.45, fog: '#e8d4b0', dome: '#ffe9c8' };
const ALLEY = { key: '#ffe2b4', keyI: 1.85, sky: '#bcd8f0', gnd: '#8a7a66', hemiI: 1.5, fog: '#cfe0e8', dome: '#eef6ff' };

// One continuous flight per place; places change with a kinetic push or whip, never a fade.
export const TRANSITIONS = [
  { at: 3.90, type: 'push', amp: 1.0 },   // crash into the jar of tails -> pull out over the French quarter
  { at: 31.30, type: 'whip', dir: 1 },    // rats running past the tally -> the official's office
  { at: 43.50, type: 'push', amp: 1.2 },  // crash into the delighted official -> pull out of him on the street
  { at: 47.50, type: 'whip', dir: -1 },   // tailless rats -> the back alley
  { at: 53.90, type: 'push', amp: 1.0 },  // crash into the nest -> the cart at the city limit
  { at: 60.00, type: 'whip', dir: 1 },    // the rat farm -> back to the counter
];

export const PATHS = [
  {
    name: 'place 1 (shot 1): the counter — coin for a tail, the jar, rats along the counter top',
    from: 0.00, to: 3.90,
    T: [0.00, 1.40, 2.70, 3.90],
    pos: [[-0.3, 1.55, 3.1], [0.2, 1.5, 2.8], [0.6, 1.45, 2.5], [0.75, 1.4, 2.3]],
    look: [[-0.2, 1.35, 0.0], [0.3, 1.3, 0.0], [0.6, 1.25, 0.0], [0.8, 1.22, 0.0]],
    focus: [3.0, 2.7, 2.4, 2.2], K: [5, 5, 5, 5], light: ROOM, shadow: 12, fogD: [30, 90],
  },
  {
    name: 'place 2 (shots 2-4): HANOI 1902, the villas, down the cut face to the sewer, the nest, up the pipe to the bathroom, back to the manhole and the tally',
    from: 3.90, to: 31.30,
    T: [3.90, 5.50, 7.60, 9.60, 11.20, 13.00, 14.60, 16.00, 17.40, 19.60, 21.60, 23.40, 25.40, 27.40, 29.00, 31.30],
    pos: [[96.6, 1.7, 4.2], [95.9, 1.75, 5.0], [98.0, 2.3, 7.4], [101.0, 1.0, 8.6], [103.0, -1.6, 7.6], [105.0, -2.0, 6.2], [107.0, -2.1, 5.8], [108.6, -0.2, 6.6],
      [109.2, 1.5, 6.3], [109.0, 1.7, 5.6], [103.5, 1.9, 6.4], [100.2, 1.6, 4.4], [100.6, 1.6, 4.4], [101.6, 1.7, 4.2], [101.9, 1.7, 3.9], [102.3, 1.2, 4.2]],
    look: [[95.5, 1.9, 0.6], [95.5, 1.9, 0.6], [100.0, 1.6, -6.0], [102.0, 0.0, 0.0], [103.5, -2.2, 2.2], [105.5, -2.4, 2.2], [107.6, -2.5, 2.2], [109.0, -0.5, 2.2],
      [109.3, 1.2, 0.6], [108.9, 1.6, 0.0], [101.0, 1.3, -0.5], [99.7, 0.9, -0.8], [100.4, 1.2, -0.6], [101.8, 1.6, -0.3], [101.8, 1.6, -0.3], [102.0, 0.6, 0.6]],
    focus: [3.8, 4.5, 13.0, 8.6, 5.4, 4.0, 3.6, 4.4, 5.7, 5.6, 7.0, 5.2, 5.0, 4.5, 4.2, 3.6], K: [7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7], light: HANOI, shadow: 22, fogD: [30, 150],
  },
  {
    name: 'place 3 (shots 5-6): pull out of the official, his notice, the smelly sack, TAIL ONLY, then the queue, the filling jar and the chart',
    from: 31.30, to: 43.50,
    T: [31.30, 33.40, 35.40, 37.70, 39.80, 41.40, 43.50],
    pos: [[2.5, 1.5, 2.9], [2.9, 1.55, 3.5], [3.4, 1.6, 3.2], [2.6, 1.4, 3.4], [3.5, 1.6, 3.0], [0.3, 1.6, 4.4], [0.5, 1.55, 4.2]],
    look: [[2.6, 1.4, 0.7], [3.0, 1.5, 0.5], [3.7, 1.7, 0.2], [2.3, 1.1, 0.9], [3.7, 1.65, 0.2], [0.1, 1.4, 0.0], [0.4, 1.4, 0.0]],
    focus: [2.2, 3.0, 3.0, 2.6, 2.8, 4.4, 4.2], K: [5, 5, 5, 5, 5, 5, 5], light: ROOM, shadow: 12, fogD: [30, 90],
  },
  {
    name: 'place 4 (shot 7): the official on the pavement; tilt down as tailless rats trot past his shoes',
    from: 43.50, to: 47.50,
    T: [43.50, 45.00, 47.50],
    pos: [[118.3, 1.5, 3.2], [118.2, 0.8, 3.7], [117.7, 0.55, 3.4]],
    look: [[118.0, 1.35, 0.2], [118.0, 0.5, 0.9], [117.7, 0.25, 1.1]],
    focus: [3.0, 2.9, 2.4], K: [7, 7, 7], light: HANOI, shadow: 22, fogD: [30, 150],
  },
  {
    name: 'place 5 (shot 8): the back alley — caught, snipped, let go; follow the rat to the nest as it fills',
    from: 47.50, to: 53.90,
    T: [47.50, 49.30, 50.60, 51.70, 53.90],
    pos: [[199.6, 1.5, 3.0], [200.1, 1.45, 2.7], [200.2, 1.35, 2.4], [201.2, 0.9, 2.8], [202.2, 0.65, 2.5]],
    look: [[200.0, 1.3, 0.0], [200.0, 1.2, 0.0], [200.1, 1.15, 0.0], [201.3, 0.4, 0.3], [202.3, 0.2, 0.4]],
    focus: [3.0, 2.7, 2.4, 2.6, 2.2], K: [7, 7, 7, 7, 7], light: ALLEY, shadow: 14, fogD: [24, 90],
  },
  {
    name: 'place 6 (shot 9): the cart of cages at the city limit, then fly out to the rat farm and the inspector',
    from: 53.90, to: 60.00,
    T: [53.90, 55.20, 56.40, 57.80, 60.00],
    pos: [[299.4, 1.5, 4.4], [298.6, 1.45, 4.2], [301.5, 2.0, 5.6], [305.2, 1.8, 5.2], [305.8, 1.65, 4.6]],
    look: [[299.0, 1.0, 0.5], [298.2, 1.0, 0.4], [302.5, 1.3, 0.0], [305.8, 1.3, 0.0], [306.0, 1.3, -0.2]],
    focus: [4.0, 3.9, 5.6, 5.2, 4.8], K: [7, 7, 7, 7, 7], light: HANOI, shadow: 22, fogD: [30, 150],
  },
  {
    name: 'place 7 (shots 10-11): the sign comes down; push in and rest on the jar and the tailless rat',
    from: 60.00, to: 64.30,
    T: [60.00, 61.30, 62.80, 64.30],
    pos: [[0.1, 1.9, 3.4], [0.3, 1.75, 3.0], [0.8, 1.45, 2.3], [0.9, 1.4, 2.0]],
    look: [[0.2, 2.2, -1.2], [0.3, 1.9, -1.0], [0.9, 1.2, 0.0], [0.95, 1.2, 0.0]],
    focus: [4.6, 4.0, 2.3, 2.0], K: [5, 5, 5, 5], light: ROOM, shadow: 12, fogD: [30, 90],
  },
];

const plan = makeCameraPlan({ cuts: CUTS, dips: DIPS, paths: PATHS, transitions: TRANSITIONS });
export const cameraAt = plan.cameraAt;
export const shotIndex = plan.shotIndex;
