// Timing (from the narration in sentence_times.json) and the camera plan for 015-secret-welds.
import { makeCameraPlan, LIGHT } from '@kit/camera.js';

export const FPS = 30;
export const FRAMES = 1989; // 66.29 s at 30 fps (65.79 s of narration + 0.5 s)

// Shot boundaries, in the silent gaps between sentences
export const CUTS = [
  0.00,  // 1: hook — night office floor, welders step into the glowing plywood box
  7.00,  // 2: setup — street, up one stilt to the tower with the slanted top
  12.90, // 3: setup 2 — round to the overhanging corner and the church under it
  18.04, // 4: doubt — the student on the inset stage, the engineer pats his model
  23.20, // 5: turn — he runs the sums again, the toy fan
  25.25, // 6: escalation 1 — WELDED and BOLTED sheets
  28.60, // 7: escalation 2 — a joint pops on the desk model and it tips against his hand
  33.36, // 8: the choice — he tells the bank
  36.73, // 9: disaster looms — Hurricane Ella on the wall map
  40.69, // 10: payoff — the evacuation plan; the storm turns out to sea
  46.23, // 11: reveal — the cutaway tower, wind on a corner, +40%, +160%
  56.40, // 12: fix and last line — the plate is welded on, 200+ joints; then the street at dawn, 1995
  66.30,
];
export const DIPS = [];

// Word times (s) that on-screen events hit
export const W = {
  night: 0.40, welders: 1.74, inside: 2.36, never: 5.72, danger: 6.34,
  y1978: 7.88, newYork: 9.80, four: 10.62, stilts: 10.92, nine: 11.62,
  middle: 13.78, corners: 15.14, church: 16.14, corner: 16.96,
  student: 18.76, design: 19.64, engineer: 20.62, william: 21.20, sure: 22.10, safe: 22.60,
  still: 23.54, sums: 24.42,
  joints: 25.86, bolted: 26.56, welded: 27.28, drawn: 28.14,
  numbers: 29.06, storm: 30.02, tear: 30.74, apart: 31.32, bring: 31.78, down: 32.64,
  quiet: 34.20, instead: 35.02, told: 35.50, bank: 35.90,
  september: 37.14, hurricane: 37.68, ella: 37.96, moved: 38.34, coast: 38.98, unfinished: 39.90,
  plan: 41.24, empty: 41.94, tower: 42.36, streets: 43.12,
  storm2: 44.54, turned: 44.80, sea: 45.52,
  flaw: 47.22, wind: 48.14, corner2: 48.40, pushes: 48.62, twoWalls: 48.94,
  forty: 51.48, braces: 53.06, oneSixty: 53.96, bolts: 55.82,
  twoInch: 56.86, plates: 57.72, weldedOver: 58.24, twoHundred: 59.08, joints2: 59.40,
  newspapers: 61.02, strike: 61.72, publicW: 62.34, y1995: 64.24,
};

// Light per place
const NIGHTFLOOR = { key: '#a9c4ff', keyI: 1.5, sky: '#7f9be0', gnd: '#2a3560', hemiI: 1.35, fog: '#1c2a52', dome: '#2c4070' };
const OFFICE = { key: '#ffdca6', keyI: 1.9, sky: '#ffeccc', gnd: '#8a6a52', hemiI: 1.45, fog: '#e8d4b0', dome: '#ffe9c8' };
const BOARD = { key: '#e6eeff', keyI: 1.9, sky: '#dfeaff', gnd: '#7484a0', hemiI: 1.5, fog: '#cbd9e2', dome: '#b9cfee' };
const STORM = { key: '#dfe6f2', keyI: 1.75, sky: '#c2d2e8', gnd: '#62708a', hemiI: 1.5, fog: '#aebccc', dome: '#8fa0b8' };
const DAWN = { key: '#ffdcb0', keyI: 2.1, sky: '#ffeede', gnd: '#b0907a', hemiI: 1.45, fog: '#ffe4cc', dome: '#fff1e4' };

// One continuous flight per place; places change with a kinetic push or whip, never a fade.
export const TRANSITIONS = [
  { at: 7.00, type: 'push', amp: 1.3 },   // crash into the weld glare -> pull out on the street
  { at: 18.04, type: 'whip', dir: 1 },    // church -> the engineer's office
  { at: 33.36, type: 'push', amp: 1.0 },  // crash into the tipped model -> the boardroom
  { at: 36.73, type: 'whip', dir: -1 },   // boardroom -> weather room
  { at: 46.23, type: 'push', amp: 1.4 },  // crash into the storm marker -> pull out of the cutaway tower
  { at: 60.32, type: 'whip', dir: 1 },    // cutaway -> the street at dawn
];

// Each place is built round its own origin; X shifts the local key points to the place's x offset.
const at = (X, pts) => pts.map(([x, y, z]) => [x + X, y, z]);

export const PATHS = [
  {
    name: 'place 1 (shot 1): the 8 PM clock over empty desks, along the aisle with the welders, down to the sparks under the plywood box',
    from: 0.00, to: 7.00,
    T: [0.00, 1.60, 3.20, 5.00, 7.00],
    pos: at(0, [[-3.7, 1.55, 0.3], [-1.9, 1.5, 1.2], [-0.4, 1.5, 1.9], [1.5, 1.35, 1.7], [2.2, 0.95, 0.9]]),
    look: at(0, [[-3.2, 2.05, -3.6], [-1.0, 1.4, -2.9], [0.3, 1.35, -2.9], [1.9, 1.25, -2.0], [2.1, 0.8, -1.8]]),
    focus: [4.0, 4.2, 4.4, 3.8, 2.8], K: [5, 5, 5, 5, 5], light: NIGHTFLOOR, shadow: 12, fogD: [30, 90],
  },
  {
    name: 'place 2 (shots 2-3): people under the banner, up the stilt, out to the whole tower, round to the hanging corner, in to the church',
    from: 7.00, to: 18.04,
    T: [7.00, 8.60, 10.40, 12.60, 14.60, 16.20, 18.04],
    pos: at(100, [[2.8, 1.5, 14.6], [3.4, 2.2, 15.8], [6.0, 6.0, 25.0], [8.0, 14.0, 46.0], [-9.0, 7.0, 35.0], [-15.0, 4.6, 25.0], [-11.0, 3.4, 20.5]]),
    look: at(100, [[1.6, 2.7, 10.0], [1.2, 4.6, 8.5], [0.5, 12.0, 6.0], [0.0, 30.0, 0.0], [-3.0, 13.0, 3.0], [-6.5, 7.2, 8.0], [-6.4, 4.7, 10.0]]),
    focus: [4.6, 7.5, 20.0, 50.0, 34.0, 19.0, 11.0], K: [7, 7, 8, 8, 8, 8, 7], light: LIGHT.DAY, shadow: 44, fogD: [70, 330],
  },
  {
    name: 'place 3 (shots 4-7): the student on the inset stage, across to the engineer and his model, down to the pad and fan, the two sheets, the model tips',
    from: 18.04, to: 33.36,
    T: [18.04, 19.80, 20.90, 23.20, 24.60, 26.40, 28.40, 30.40, 32.20, 33.36],
    pos: at(200, [[-2.35, 2.15, -0.55], [-2.3, 2.15, -0.85], [0.35, 1.6, 0.95], [0.8, 1.6, 1.0], [0.8, 1.8, 0.9], [-0.2, 2.05, 0.45], [-0.15, 1.95, 0.25], [1.1, 1.55, 1.0], [0.75, 1.55, 0.7], [0.7, 1.5, 0.5]]),
    look: at(200, [[-2.4, 2.2, -3.0], [-2.4, 2.2, -3.0], [0.8, 1.5, -1.8], [0.7, 1.45, -1.7], [0.75, 1.1, -1.0], [-0.2, 1.0, -1.0], [-0.2, 1.0, -1.0], [0.8, 1.3, -1.1], [0.7, 1.35, -1.2], [0.6, 1.4, -1.3]]),
    focus: [2.4, 2.2, 3.1, 2.9, 2.0, 1.8, 1.6, 2.2, 1.9, 1.8], K: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5], light: OFFICE, shadow: 12, fogD: [30, 90],
  },
  {
    name: 'place 4 (shot 8): close on the engineer, pull back and round as he lays the pad before the bankers under the CITICORP sign',
    from: 33.36, to: 36.73,
    T: [33.36, 34.70, 35.80, 36.73],
    pos: at(300, [[0.3, 1.5, -0.4], [-0.3, 1.65, 1.3], [-0.4, 1.8, 2.0], [-0.4, 1.8, 1.7]]),
    look: at(300, [[-1.0, 1.45, -1.5], [0.3, 1.65, -2.6], [0.38, 1.72, -3.0], [0.4, 1.76, -3.0]]),
    focus: [1.8, 3.0, 4.2, 4.0], K: [5, 5, 6, 6], light: BOARD, shadow: 12, fogD: [30, 90],
  },
  {
    name: 'place 5 (shots 9-10): the wall map as Ella climbs the coast, down to the evacuation table, back up as the storm turns out to sea',
    from: 36.73, to: 46.23,
    T: [36.73, 38.40, 40.69, 42.00, 43.60, 45.00, 46.23],
    pos: at(400, [[0.5, 2.7, 1.9], [0.3, 2.8, 1.6], [0.1, 2.9, 1.3], [0.3, 2.4, 1.7], [-0.3, 2.25, 1.4], [0.0, 3.05, 1.4], [-0.05, 3.1, 1.2]]),
    look: at(400, [[0.1, 2.9, -3.0], [0.1, 3.0, -3.0], [0.05, 3.05, -3.0], [0.0, 1.0, -0.6], [0.0, 1.0, -0.7], [0.05, 3.4, -3.0], [0.0, 3.5, -3.0]]),
    focus: [4.9, 4.6, 4.3, 2.6, 2.4, 4.5, 4.3], K: [6, 6, 6, 5, 5, 6, 6], light: STORM, shadow: 12, fogD: [30, 90],
  },
  {
    name: 'place 6 (shots 11-12a): pull out of the cutaway tower, the wind on its corner, the red braces, in to the bolted joint, the plate, out to all the joints',
    from: 46.23, to: 60.32,
    T: [46.23, 47.60, 49.20, 51.40, 52.90, 54.10, 56.20, 58.30, 59.25, 60.32],
    pos: at(500, [[11.0, 13.0, 11.0], [16.0, 19.0, 16.0], [17.5, 21.0, 13.0], [14.5, 19.0, 14.0], [13.0, 17.5, 14.5], [3.6, 9.3, 8.6], [3.0, 9.1, 7.9], [3.5, 8.9, 8.6], [14.0, 15.0, 15.0], [15.0, 16.0, 16.5]]),
    look: at(500, [[0.5, 15.0, 0.5], [0.0, 16.0, 0.0], [0.5, 15.5, 0.5], [1.0, 16.5, 1.0], [1.2, 16.0, 1.5], [2.0, 8.9, 4.0], [2.1, 8.9, 4.0], [2.4, 8.7, 4.0], [0.5, 15.5, 0.5], [0.3, 16.0, 0.3]]),
    focus: [15.0, 23.0, 21.0, 19.0, 18.0, 4.8, 4.0, 4.6, 19.0, 21.0], K: [8, 8, 8, 8, 8, 6, 6, 6, 8, 8], light: LIGHT.BLUEPRINT, shadow: 30, fogD: [60, 220],
  },
  {
    name: 'place 7 (shot 12b): the shut news-stand ON STRIKE, along the pavement with the office workers, in to the stilt and 1995',
    from: 60.32, to: 66.30,
    T: [60.32, 61.90, 63.40, 64.60, 66.30],
    pos: at(100, [[7.7, 1.7, 17.8], [6.5, 1.7, 18.0], [4.6, 1.7, 13.6], [1.8, 1.9, 14.4], [0.8, 1.9, 14.2]]),
    look: at(100, [[7.0, 1.65, 13.0], [6.7, 1.7, 13.0], [3.2, 1.9, 9.5], [0.2, 3.2, 8.0], [0.0, 3.5, 8.0]]),
    focus: [4.2, 4.4, 4.0, 6.5, 6.2], K: [7, 7, 7, 7, 7], light: DAWN, shadow: 40, fogD: [70, 330],
  },
];

const plan = makeCameraPlan({ cuts: CUTS, dips: DIPS, paths: PATHS, transitions: TRANSITIONS });
export const cameraAt = plan.cameraAt;
export const shotIndex = plan.shotIndex;
