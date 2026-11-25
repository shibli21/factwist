// Timing (from the ElevenLabs narration in sentence_times.json) and the camera plan for 010-monte-carlo-wheel.
import { makeCameraPlan, LIGHT } from '@kit/camera.js';

export const FPS = 30;
export const FRAMES = 1788; // 59.6 s at 30 fps (59.11 s of narration + 0.5 s)

// Shot boundaries, in the gaps between sentences
export const CUTS = [
  0.00,  // 1: hook — Jagger pays six clerks
  4.08,  // 2: setup — the mill, no spinning wheel is perfect
  11.94, // 3: the plan — six tables, six clerks noting every result
  17.60, // 4: mockery — the casino lets them be
  22.35, // 5: discovery — the lists at night, table 6
  29.30, // 6: payoff — he wins and keeps winning
  33.05, // 7: escalation — the wheels are moved, he starts losing
  38.50, // 8: twist — the scratch, he wins again
  42.55, // 9: reveal 1 — a wheel is a machine: tilted spindle, worn pocket
  51.25, // 10: reveal 2 — one spin shows nothing, thousands show everything
  54.40, // 11: last line — the rebuilt wheel, rearranged every night
  59.60,
];
export const DIPS = [];

// Word times (s) that on-screen events hit
export const W = {
  paid: 0.12, jagger: 4.82, machines: 7.34, knew: 9.80, noWheel: 10.32,
  sixTables: 12.98, noting: 16.54, letBe: 18.26, notebook: 20.28,
  read: 22.90, five: 24.48, sixth: 25.86, few: 26.38, bet: 28.70,
  won: 29.84, kept: 30.38, fortune: 32.50, fought: 33.62, moved: 35.40, tables: 36.38, losing: 37.86,
  scratch: 39.66, wonAgain: 41.80,
  machine: 45.22, tilted: 46.10, worn: 47.54, sameWay: 49.38, oneSpin: 51.48, thousands: 53.38,
  rebuilt: 55.48, rearranged: 57.34,
};

// Chandelier-lit casino, daylight mill, lamp-lit hotel room
const CASINO = { key: '#ffe0a8', keyI: 2.0, sky: '#fff0cf', gnd: '#a8604a', hemiI: 1.5, fog: '#f0d9b0', dome: '#fff0d2' };
const MILL = { key: '#fff0d2', keyI: 2.05, sky: '#dcebf5', gnd: '#a88a6a', hemiI: 1.5, fog: '#e6dcc8', dome: '#f4efe2' };
const HOTEL = { key: '#ffcf7d', keyI: 1.7, sky: '#8fa6c8', gnd: '#3a3550', hemiI: 1.3, fog: '#26344f', dome: '#354b78' };

// One continuous flight per place; places change with a kinetic push or whip, never a fade.
export const TRANSITIONS = [
  { at: 4.08, type: 'push', amp: 1.2 },   // crash into the brass plate -> pull out of Jagger in the mill
  { at: 11.94, type: 'whip', dir: 1 },    // mill -> casino from above
  { at: 22.35, type: 'push', amp: 1.2 },  // crash into the manager -> pull out of Jagger in the hotel room
  { at: 29.30, type: 'whip', dir: -1 },   // hotel -> table 6
  { at: 42.55, type: 'push', amp: 1.4 },  // crash into the winning pile -> pull out of the cutaway wheel
  { at: 54.40, type: 'whip', dir: 1 },    // chart -> the rebuilt wheel
];

export const PATHS = [
  {
    name: 'place 1 (shot 1): along the row as Jagger tosses a coin to each of six clerks, ending on MONTE CARLO',
    from: 0.00, to: 4.08,
    T: [0.00, 1.40, 2.80, 4.08],
    pos: [[-2.0, 1.5, 11.8], [-0.4, 1.5, 12.2], [1.4, 1.6, 11.6], [2.6, 1.8, 10.8]],
    look: [[-1.4, 1.2, 9.3], [0.0, 1.2, 8.9], [1.4, 1.25, 8.2], [2.7, 1.8, 7.4]],
    focus: [2.6, 3.3, 3.4, 3.4], K: [6, 6, 6, 6], light: CASINO, shadow: 16, fogD: [30, 90],
  },
  {
    name: 'place 2 (shot 2): pull out of Jagger, up to YORKSHIRE MILL and the frame, in on the one wobbling spindle',
    from: 4.08, to: 11.94,
    T: [4.08, 5.60, 7.60, 9.60, 11.94],
    pos: [[101.4, 1.5, 2.2], [101.0, 1.7, 3.6], [99.6, 2.2, 5.0], [100.4, 1.7, 2.8], [100.75, 1.6, 1.7]],
    look: [[101.25, 1.35, -0.1], [101.0, 1.4, -0.3], [99.8, 2.9, -3.0], [100.6, 1.4, -0.9], [100.7, 1.4, -0.9]],
    focus: [2.3, 3.9, 8.0, 3.7, 2.6], K: [6, 6, 6, 6, 6], light: MILL, shadow: 14, fogD: [30, 90],
  },
  {
    name: 'place 3 (shots 3-4): down over the six tables to the clerk at table 6, across to the smirking manager',
    from: 11.94, to: 22.35,
    T: [11.94, 13.70, 15.20, 17.20, 18.60, 20.40, 22.35],
    pos: [[0.0, 5.0, 11.2], [0.0, 4.2, 9.6], [1.6, 2.2, 5.8], [1.9, 1.65, 4.6], [0.9, 1.65, 4.6], [0.5, 1.6, 4.3], [0.5, 1.55, 3.9]],
    look: [[0.0, 0.8, -3.0], [0.0, 0.9, -2.5], [2.7, 1.2, 1.6], [2.85, 1.25, 1.5], [0.9, 1.35, 1.5], [0.5, 1.4, 1.5], [0.45, 1.4, 1.55]],
    focus: [14.0, 12.0, 4.4, 3.2, 3.1, 2.8, 2.4], K: [7, 7, 6, 6, 6, 6, 6], light: CASINO, shadow: 18, fogD: [30, 90],
  },
  {
    name: 'place 4 (shot 5): pull out of Jagger, across the six pinned lists, in on list 6 as its numbers are ringed',
    from: 22.35, to: 29.30,
    T: [22.35, 23.90, 25.30, 26.80, 28.30, 29.30],
    pos: [[202.2, 1.5, 0.9], [200.3, 1.9, 2.9], [199.9, 2.0, 2.6], [201.3, 2.0, 1.0], [201.8, 1.75, 0.9], [202.1, 1.6, 0.7]],
    look: [[202.3, 1.4, -1.3], [199.9, 2.0, -2.0], [199.7, 2.0, -2.0], [201.4, 2.0, -2.0], [201.8, 1.7, -1.7], [202.25, 1.5, -1.3]],
    focus: [2.2, 4.9, 4.6, 3.0, 2.6, 2.0], K: [5, 5, 5, 5, 5, 5], light: HOTEL, shadow: 12, fogD: [30, 90],
  },
  {
    name: 'place 5 (shots 6-8): Jagger wins at table 6, the manager sweats, porters swap the wheels, he loses, crosses to the scratch, wins again',
    from: 29.30, to: 42.55,
    T: [29.30, 31.00, 32.60, 33.90, 35.40, 36.60, 37.90, 39.00, 39.90, 41.00, 42.55],
    pos: [[3.4, 1.9, 5.6], [3.2, 1.8, 5.0], [2.4, 1.7, 5.0], [1.2, 1.6, 4.6], [0.0, 2.7, 8.0], [0.0, 2.6, 7.6], [3.0, 1.8, 5.4], [0.6, 1.9, 5.2], [-1.45, 1.85, 3.55], [-1.5, 1.8, 3.7], [-0.9, 1.8, 5.0]],
    look: [[3.3, 1.1, 2.7], [3.4, 1.15, 2.7], [2.2, 1.2, 2.2], [0.6, 1.4, 1.6], [0.0, 1.2, 2.8], [0.0, 1.2, 2.8], [3.4, 1.15, 2.7], [0.5, 1.2, 2.6], [-1.62, 0.95, 2.6], [-1.6, 0.95, 2.5], [-0.9, 1.15, 2.4]],
    focus: [3.0, 2.4, 2.9, 3.1, 5.4, 5.0, 2.8, 2.7, 1.3, 1.5, 2.7], K: [6, 6, 6, 6, 7, 7, 6, 6, 5, 5, 6], light: CASINO, shadow: 16, fogD: [30, 90],
  },
  {
    name: 'place 6 (shots 9-10): the cutaway wheel — tilted spindle, worn pocket, the ball settling the same way — then up to the bar chart',
    from: 42.55, to: 54.40,
    T: [42.55, 44.20, 46.30, 48.00, 50.00, 51.60, 53.50, 54.40],
    pos: [[300.0, 3.0, 3.6], [300.0, 3.1, 5.4], [299.3, 3.5, 4.6], [300.7, 2.6, 4.6], [300.0, 2.9, 5.4], [300.0, 5.9, 4.4], [300.0, 6.2, 4.2], [300.3, 6.1, 4.4]],
    look: [[300.0, 2.8, 0.0], [300.0, 2.9, 0.0], [299.6, 3.3, 0.0], [300.5, 2.3, 0.3], [300.0, 2.7, 0.0], [300.0, 6.1, -1.2], [300.0, 6.2, -1.2], [300.2, 6.1, -1.2]],
    focus: [3.6, 5.4, 4.6, 4.4, 5.4, 5.6, 5.4, 5.6], K: [5, 5, 5, 5, 5, 5, 5, 5], light: LIGHT.BLUEPRINT, shadow: 12, fogD: [40, 120],
  },
  {
    name: 'place 7 (shot 11): the rebuilt wheel on the bench, pockets lifted and reordered; rest on NEW ORDER EVERY NIGHT',
    from: 54.40, to: 59.60,
    T: [54.40, 56.20, 58.00, 59.60],
    pos: [[309.2, 2.3, 4.6], [308.9, 2.2, 3.9], [309.0, 2.3, 3.7], [309.0, 2.35, 3.6]],
    look: [[309.0, 1.7, 0.0], [308.9, 1.7, 0.0], [309.0, 2.0, -0.3], [309.0, 2.1, -0.4]],
    focus: [4.6, 3.9, 3.9, 3.9], K: [5, 5, 5, 5], light: LIGHT.BLUEPRINT, shadow: 12, fogD: [40, 120],
  },
];

const plan = makeCameraPlan({ cuts: CUTS, dips: DIPS, paths: PATHS, transitions: TRANSITIONS });
export const cameraAt = plan.cameraAt;
export const shotIndex = plan.shotIndex;
