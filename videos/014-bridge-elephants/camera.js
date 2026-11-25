// Timing (from the narration in sentence_times.json) and the camera plan for 014-bridge-elephants.
import { makeCameraPlan, LIGHT } from '@kit/camera.js';

export const FPS = 30;
export const FRAMES = 2084; // 69.47 s at 30 fps (68.96 s of narration + 0.5 s)
const END = FRAMES / FPS;

// Shot boundaries, in the silent gaps between sentences
export const CUTS = [
  0.00,  // 1: hook — the elephants come down the deck at night, Barnum waves them on
  4.34,  // 2: setup — OPENED MAY 1883, the whole bridge from the river bank, 1,595 FEET
  9.51,  // 3: doubt — the group at the Manhattan gate looks up at the cables
  11.32, // 4: MAY 30 — the packed stairs
  14.59, // 5: a woman sits down hard on a step; someone throws up both arms
  18.20, // 6: the crowd presses for the foot of the stairs, hats roll; lift to the bridge, whole
  22.59, // 7: BRIDGE OFFICE — Barnum, the elephant poster, the NO card
  27.30, // 8: 1883 flips to 1884, YES, the handshake
  30.13, // 9: the night of the crossing — elephants 21, camels 17, MANHATTAN to BROOKLYN
  36.85, // 10: JUMBO at the back, the crowd, the poster, up the ropes to a main cable
  46.80, // 11: blueprint — four cables, 5,000+ STEEL WIRES, LOAD and 6x, BAD WIRE, +150
  64.91, // 12: today — cars both ways, 100,000 A DAY
  END,
];
export const DIPS = [];

// Word times (s) that on-screen events hit
export const W = {
  marched: 0.08, elephants: 0.70, bridge: 2.22, fall: 3.68,
  may: 5.50, y1883: 5.84, opened: 7.16, longest: 7.66, world: 8.98,
  many: 9.82, trust: 10.54,
  six: 11.64, holiday: 12.56, packed: 13.08, stairs: 13.96,
  fell: 15.12, screamed: 16.34, falling: 17.42,
  crush: 18.74, twelve: 19.58, nothing: 21.38, bridge2: 21.94,
  showman: 23.08, barnum: 23.88, offered: 24.26, starElephant: 24.98, turned: 26.60, down: 26.74,
  year: 27.88, answer: 28.82, yes: 29.32,
  night: 30.90, y1884: 31.98, n21: 32.88, n17: 34.02, camels: 34.44, manhattan: 35.60, brooklyn: 36.28,
  back: 37.38, jumbo: 37.88, giant: 38.78, thousands: 39.98, broke: 41.66, advertising: 43.00, circus: 43.82, strong: 46.20,
  why: 47.38, four: 48.74, cables: 49.26, bundle: 50.82, n5000: 51.52, wires: 52.50,
  designer: 53.60, roebling: 54.40, six6: 55.54, strongAs: 56.30,
  supplier: 58.26, caught: 58.72, bad: 59.48, son: 61.30, added: 62.48, n150: 62.86, every: 64.06,
  today: 65.22, carries: 66.44, n100: 67.08, day: 68.48,
};

// Light moods
const NIGHT = { ...LIGHT.NIGHT, keyI: 1.75, hemiI: 1.35 };
const SPRING = { key: '#fff4d8', keyI: 2.15, sky: '#bce4ff', gnd: '#c4ab7e', hemiI: 1.55, fog: '#cceeff', dome: '#ffffff' };
const GREY = { key: '#f1efe8', keyI: 1.85, sky: '#cfdcec', gnd: '#aaa391', hemiI: 1.55, fog: '#d5e0ea', dome: '#dfe6ee' };
const ROOM = { key: '#ffdca6', keyI: 1.9, sky: '#ffeccc', gnd: '#8a6a52', hemiI: 1.45, fog: '#e8d4b0', dome: '#ffe9c8' };
const GOLDEN = { key: '#ffc98a', keyI: 2.15, sky: '#ffe2c0', gnd: '#a07a60', hemiI: 1.4, fog: '#f6cfa0', dome: '#ffd9b0' };

// One continuous flight per place; places change with a kinetic push or whip, never a fade.
export const TRANSITIONS = [
  { at: 4.34, type: 'push', amp: 1.2 },   // crash into the lead elephant -> pull out of the tower banner
  { at: 9.51, type: 'whip', dir: 1 },     // river bank -> the Manhattan gate
  { at: 11.32, type: 'whip', dir: -1 },   // gate -> six days later, the stairs
  { at: 22.59, type: 'push', amp: 1.4 },  // crash toward the tower -> pull out of the office door plate
  { at: 30.13, type: 'whip', dir: 1 },    // office -> the deck at night
  { at: 36.85, type: 'whip', dir: 1 },    // down the line -> the back of the line
  { at: 46.80, type: 'push', amp: 1.6 },  // crash into the main cable -> pull out of the model
  { at: 64.91, type: 'whip', dir: -1 },   // blueprint -> today
];

export const PATHS = [
  {
    name: 'place 1 (shot 1): low on the roadway at night, backing away as the elephants come on past Barnum',
    from: 0.00, to: 4.34,
    T: [0.00, 2.20, 4.34],
    pos: [[-5.6, 0.9, 6.4], [-3.6, 1.1, 6.3], [-1.6, 1.4, 6.0]],
    look: [[-12.0, 2.5, 3.9], [-9.8, 2.4, 3.9], [-7.6, 2.3, 3.8]],
    focus: [6.5, 6.0, 5.0], K: [7, 7, 7], light: NIGHT, shadow: 26, fogD: [45, 230],
  },
  {
    name: 'place 2 (shot 2): pull out of the banner on top of the Manhattan tower, down and back to the river bank; the whole bridge',
    from: 4.34, to: 9.51,
    T: [4.34, 5.60, 6.80, 8.10, 9.51],
    pos: [[-58.5, 31, 10.5], [-62, 30, 15], [-88, 6, 42], [-99.5, -6, 57.5], [-102, -7.6, 62]],
    look: [[-50, 30, 0], [-50, 29.5, 0], [-42, 14, 0], [-18, 7, 0], [-8, 5.5, 0]],
    focus: [13, 19, 50, 90, 100], K: [8, 8, 8, 8, 8], light: SPRING, shadow: 70, fogD: [90, 460],
  },
  {
    name: 'place 3 (shot 3): the group at the gate, the cables and tower above them',
    from: 9.51, to: 11.32,
    T: [9.51, 11.32],
    pos: [[-104.2, 1.25, 3.4], [-103.0, 1.45, 2.7]],
    look: [[-97, 3.4, -0.2], [-95, 4.6, -0.4]],
    focus: [4.2, 4.2], K: [7, 7], light: SPRING, shadow: 26, fogD: [90, 460],
  },
  {
    name: 'place 4 (shots 4-6): up the packed stairs, close on the fall and the scream, over the pressing crowd, lift to the bridge',
    from: 11.32, to: 22.59,
    T: [11.32, 13.00, 14.40, 15.20, 16.40, 17.90, 18.90, 20.30, 21.50, 22.59],
    pos: [[-117.5, -1.8, 1.4], [-115.5, -1.6, 1.0], [-113.5, -1.2, 1.0], [-112.0, -0.9, 0.9], [-112.2, -0.6, 0.8], [-112.6, -0.3, 0.6], [-114.0, 1.4, 1.0], [-114.8, 2.4, 1.4], [-116.5, 6.5, 3.0], [-117.5, 8.5, 4.0]],
    look: [[-107, 0.2, 0.2], [-107, 0.0, 0.3], [-108.5, -0.9, 0.3], [-108.9, -1.2, 0.3], [-108.3, -0.5, 0.4], [-108.0, -0.6, 0.3], [-109.2, -1.7, 0], [-109.4, -1.8, 0], [-70, 10, 0], [-50, 14, 0]],
    focus: [10, 8, 5, 3.2, 4, 4.6, 5.6, 6.4, 40, 66], K: [7, 7, 7, 6, 6, 6, 7, 7, 8, 8], light: GREY, shadow: 30, fogD: [90, 460],
  },
  {
    name: 'place 5 (shots 7-8): door plate, Barnum and the poster, the official and the NO card, the calendar, YES and the handshake',
    from: 22.59, to: 30.13,
    T: [22.59, 23.90, 25.20, 26.40, 27.50, 28.50, 29.30, 30.13],
    pos: [[597.3, 2.3, -0.6], [598.9, 1.7, 0.7], [599.0, 1.8, 0.3], [601.6, 1.7, 0.9], [601.65, 1.8, 0.95], [601.7, 1.85, 0.9], [601.5, 1.7, 1.4], [601.5, 1.7, 1.5]],
    look: [[596.9, 2.75, -3], [599.2, 1.75, -2.4], [598.95, 1.9, -2.6], [601.6, 1.7, -2.0], [601.65, 1.85, -2.4], [601.7, 1.9, -2.5], [601.5, 1.65, -2.0], [601.5, 1.65, -2.0]],
    focus: [2.4, 3.1, 2.9, 2.9, 3.1, 3.1, 3.4, 3.5], K: [5, 5, 5, 5, 5, 5, 5, 5], light: ROOM, shadow: 12, fogD: [30, 90],
  },
  {
    name: 'place 6 (shot 9): track back down the line at night, elephants then camels, past the counters and the signpost',
    from: 30.13, to: 36.85,
    T: [30.13, 32.90, 34.10, 35.70, 36.85],
    pos: [[24, 2.0, 6.4], [20, 2.0, 6.4], [12, 2.1, 6.4], [0, 2.2, 6.4], [-3, 2.3, 6.4]],
    look: [[17, 2.3, 2.0], [13, 2.4, 2.0], [5, 2.5, 2.0], [-7, 2.9, 2.0], [-10, 3.2, 2.0]],
    focus: [5.5, 5.5, 5.5, 5.5, 5.5], K: [7, 7, 7, 7, 7], light: NIGHT, shadow: 26, fogD: [45, 230],
  },
  {
    name: 'place 7 (shot 10): back away in front of Jumbo, rise to him and the crowd, on down the line to Barnum and the poster, up the ropes to a main cable',
    from: 36.85, to: 46.80,
    T: [36.85, 38.30, 39.50, 40.60, 41.80, 43.00, 44.20, 45.40, 46.80],
    pos: [[-40.0, 1.5, 6.4], [-38.1, 1.8, 6.5], [-36.1, 2.4, 6.5], [-34.3, 3.0, 6.5], [-32.0, 3.4, 6.4], [-22.0, 3.9, 3.9], [-21.8, 4.0, 4.0], [-21.2, 5.2, 4.6], [-21.5, 6.6, 4.6]],
    look: [[-45.0, 3.4, 3.8], [-43.3, 3.6, 3.6], [-41.7, 3.4, 3.0], [-40.1, 3.0, 2.2], [-38.0, 2.9, 2.0], [-20.4, 3.1, 0.4], [-20.4, 3.2, 0.4], [-24, 7.5, 1.4], [-27, 9.6, 1.4]],
    focus: [5.6, 5.8, 6.2, 6.8, 7.0, 3.8, 3.7, 5.5, 6.5], K: [7, 7, 7, 7, 7, 7, 7, 7, 7], light: NIGHT, shadow: 26, fogD: [45, 230],
  },
  {
    name: 'place 8 (shot 11): the model end-on with its four cables, down to the sliced cable, back for the LOAD and the gauge, in on the wires',
    from: 46.80, to: 64.91,
    T: [46.80, 48.00, 49.60, 50.90, 52.60, 54.60, 56.90, 58.60, 60.40, 62.60, 64.91],
    pos: [[896.9, 9.0, 1.2], [896.0, 9.5, 1.9], [895.9, 9.8, 1.5], [900.1, 4.9, 5.0], [900.3, 4.5, 4.8], [900.3, 2.9, 4.9], [900.35, 2.95, 4.7], [900.2, 4.4, 4.6], [900.25, 4.5, 4.5], [900.35, 4.5, 4.6], [900.3, 4.4, 4.7]],
    look: [[899.5, 8.9, 0.6], [899.5, 8.9, 0.6], [899.5, 9.3, 0.6], [900.2, 4.4, -0.4], [900.3, 4.4, -0.4], [900.3, 2.9, -0.4], [900.3, 2.95, -0.4], [900.25, 4.4, -0.4], [900.25, 4.5, -0.4], [900.3, 4.5, -0.4], [900.3, 4.45, -0.4]],
    focus: [2.4, 2.8, 2.8, 5.0, 4.3, 5.2, 5.0, 4.9, 4.8, 4.9, 5.0], K: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5], light: LIGHT.BLUEPRINT, shadow: 14, fogD: [40, 120],
  },
  {
    name: 'place 9 (shot 12): golden hour today, down between the cables over the traffic to the sign in the Brooklyn tower arch',
    from: 64.91, to: END,
    T: [64.91, 66.30, 67.50, END],
    pos: [[-22, 13, 4.4], [8, 8, 4.4], [33, 4.6, 4.4], [37, 4.2, 4.4]],
    look: [[10, 2, 3.6], [36, 5, 4.2], [47, 6.3, 4.2], [47, 6.5, 4.2]],
    focus: [30, 26, 13, 10], K: [8, 8, 8, 8], light: GOLDEN, shadow: 70, fogD: [90, 460],
  },
];

const plan = makeCameraPlan({ cuts: CUTS, dips: DIPS, paths: PATHS, transitions: TRANSITIONS });
export const cameraAt = plan.cameraAt;
export const shotIndex = plan.shotIndex;
