// Timing (from the ElevenLabs narration in sentence_times.json) and the camera plan for 005-missing-bullet-holes.
import { makeCameraPlan, LIGHT } from '@kit/camera.js';

export const FPS = 30;
export const FRAMES = 1995; // 66.49 s at 30 fps (65.99 s of narration + 0.5 s)

// Shot boundaries, in the silent gaps between sentences
export const CUTS = [
  0.00,  // 1: hook — Wald counts holes on the riddled bomber, looks at the clean engine
  4.68,  // 2: setup — 1943, formation in flak, one plane lost
  9.02,  // 3: stakes — armour plates on the weighbridge, TOO HEAVY
  11.97, // 4: the obvious plan — officers count holes onto the chart
  17.00, // 5: doubter — "it seemed obvious", steel over the clusters
  20.01, // 6: the outsider — Wald in New York, the suitcase from Vienna
  25.28, // 7: mockery — RESTRICTED stamp, pages snatched away
  32.02, // 8: turn — the chart only shows planes that came home
  35.91, // 9: reasoning — bullets land evenly
  41.48, // 10: twist — the engine-hit planes never come back
  43.91, // 11: reveal — Wald's example: 78 and 39, 1 in 20, nearly 4 in 10
  57.46, // 12: last line — the memo, then the riddled bomber lands
  66.49,
];
export const DIPS = [];

// Word times (s) that on-screen events hit
export const W = {
  counted: 0.12, danger: 2.56, missing: 4.14,
  y1943: 5.38, losing: 7.08,
  armor: 9.28, tooHeavy: 10.48,
  studied: 12.66, mostHoles: 16.44,
  obvious: 17.52, cover: 18.36, places: 18.56, bulletsLand: 19.26,
  wald: 21.20, newYork: 22.82, fled: 23.52,
  officially: 25.50, barred: 27.26, colleagues: 28.20, page: 29.72, snatched: 30.84, fromHim: 31.44,
  waldSaw: 32.14, count: 32.96, everyPlane: 34.02,
  bullets: 36.16, equally: 38.58, missing2: 39.72, neverBack: 42.80,
  example: 44.64, n78: 46.32, n39: 48.42, oneIn20: 53.04, engineHit: 55.66, fourIn10: 56.38,
  memos: 58.02, guide: 59.80, armor2: 60.86,
  land: 63.30, flyHome: 64.78,
};

// Luminous late-afternoon airfield (warm key, clean blue sky fill) and a cold high-altitude sky
const FIELD = { key: '#ffe2b0', keyI: 2.15, sky: '#c4e2ff', gnd: '#b9a070', hemiI: 1.5, fog: '#d9ecf7', dome: '#fff4e6' };
const HIGH = { key: '#f2f6ff', keyI: 2.0, sky: '#cfe4ff', gnd: '#dfe9f2', hemiI: 1.6, fog: '#e6f1fa', dome: '#dcebff' };
const ROOM = { key: '#ffdca6', keyI: 1.9, sky: '#ffeccc', gnd: '#8a6a52', hemiI: 1.45, fog: '#e8d4b0', dome: '#ffe9c8' };

// One continuous flight per place; places change with a kinetic push or whip, never a fade.
export const TRANSITIONS = [
  { at: 4.68, type: 'push', amp: 1.2 },   // crash into the clean engine -> pull out of the 1943 stencil
  { at: 9.02, type: 'whip', dir: 1 },     // sky -> weighbridge
  { at: 20.01, type: 'push', amp: 1.4 },  // crash into the armoured chart -> pull out of Wald
  { at: 35.91, type: 'whip', dir: -1 },   // office chart -> sky
  { at: 43.91, type: 'push', amp: 1.6 },  // crash into the surviving plane -> pull out of the blackboard
  { at: 57.46, type: 'whip', dir: 1 },    // blackboard -> the memo
  { at: 61.62, type: 'push', amp: 1.0 },  // crash into the desk model -> the real one comes home
];

export const PATHS = [
  {
    name: 'place 1 (shot 1): along the holed fuselage, round Wald and his tally, crane up to the clean engine',
    from: 0.00, to: 4.68,
    T: [0.00, 1.50, 3.00, 4.68],
    pos: [[-2.6, 1.5, 3.6], [-0.6, 1.2, 6.6], [2.8, 1.3, 6.3], [3.9, 1.6, 5.3]],
    look: [[-1.2, 1.8, 0.6], [0.8, 1.6, 1.5], [2.3, 1.5, 2.7], [1.9, 2.0, 2.1]],
    focus: [3.3, 5.2, 3.4, 3.8], K: [7, 7, 7, 6], light: FIELD, shadow: 20, fogD: [30, 150],
  },
  {
    name: 'place 2 (shot 2): pull out of the 1943 stencil to the formation in flak; the far plane is hit and drops',
    from: 4.68, to: 9.02,
    T: [4.68, 5.60, 7.00, 9.02],
    pos: [[198.9, 59.75, 2.6], [198.0, 60.5, 6.3], [200.8, 61.6, 10.0], [203.8, 62.6, 12.5]],
    look: [[199.05, 59.88, 0.6], [199.4, 60.0, 0.0], [199.5, 60.2, -2.5], [198.5, 60.2, -4.5]],
    focus: [2.0, 6.5, 11.0, 15.0], K: [8, 8, 8, 8], light: HIGH, shadow: 20, fogD: [40, 190],
  },
  {
    name: 'place 3 (shots 3-5): weighbridge and dial, fly along the apron to the officers\' chart, close on the officer, back to the plated chart',
    from: 9.02, to: 20.01,
    T: [9.02, 10.50, 11.70, 13.20, 14.80, 16.60, 18.10, 20.01],
    pos: [[33.8, 1.5, 7.0], [33.0, 1.65, 6.2], [35.6, 2.1, 6.9], [41.2, 2.2, 6.9], [43.6, 1.9, 6.0], [44.2, 1.95, 5.7], [45.0, 1.7, 5.0], [44.3, 1.85, 5.0]],
    look: [[31.2, 1.9, 0.4], [31.3, 1.95, 0.4], [35.0, 1.8, 0.5], [43.0, 1.8, 1.0], [44.0, 1.9, 1.3], [44.0, 2.05, 1.3], [45.1, 1.55, 2.2], [44.0, 1.8, 1.3]],
    focus: [6.5, 5.0, 6.0, 6.0, 4.7, 4.4, 2.8, 3.7], K: [7, 7, 7, 7, 6, 6, 6, 6], light: FIELD, shadow: 22, fogD: [30, 150],
  },
  {
    name: 'place 4 (shots 6-8): pull out of Wald, the skyline, down to the Vienna suitcase, the stamp, the snatched pages, across to the chart',
    from: 20.01, to: 35.91,
    T: [20.01, 21.30, 22.90, 24.30, 25.60, 27.30, 29.00, 30.90, 32.50, 33.90, 35.91],
    pos: [[399.7, 1.5, 0.7], [399.9, 1.7, 2.4], [399.6, 1.9, 2.9], [397.9, 1.2, 0.4], [398.9, 1.6, 1.5], [399.5, 1.5, 0.9], [400.2, 1.55, 1.5], [400.3, 1.5, 1.2], [401.0, 1.7, 1.6], [401.5, 1.85, 0.3], [401.75, 2.1, -0.7]],
    look: [[399.6, 1.4, -1.6], [399.5, 1.4, -1.6], [399.4, 1.9, -3.0], [397.2, 0.9, -2.3], [399.0, 1.2, -1.2], [399.6, 1.0, -1.0], [400.3, 1.3, -1.1], [400.4, 1.3, -1.0], [401.2, 1.8, -2.6], [401.6, 2.0, -2.9], [401.85, 2.3, -2.9]],
    focus: [2.3, 4.0, 5.9, 2.8, 2.8, 1.9, 2.6, 2.3, 4.2, 3.2, 2.2], K: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5], light: ROOM, shadow: 12, fogD: [30, 90],
  },
  {
    name: 'place 5 (shots 9-10): tracers land evenly on three planes; swing to the two hit in the engines as they burn and fall',
    from: 35.91, to: 43.91,
    T: [35.91, 37.40, 38.90, 40.60, 42.30, 43.91],
    pos: [[303.2, 61.2, 7.2], [303.6, 61.8, 8.4], [303.0, 62.4, 9.6], [301.8, 63.0, 8.0], [301.4, 63.6, 8.4], [302.2, 62.6, 8.6]],
    look: [[300.0, 60.0, 0.0], [300.0, 60.1, 0.0], [299.6, 60.4, -1.8], [299.8, 61.2, -5.5], [299.6, 60.0, -5.5], [300.0, 59.8, -1.0]],
    focus: [8.0, 9.0, 11.0, 14.0, 14.0, 10.0], K: [8, 8, 8, 8, 8, 8], light: HIGH, shadow: 20, fogD: [40, 190],
  },
  {
    name: 'place 6 (shot 11): the blackboard — plane diagram, 78, 39, down to the twenty, down to the ten',
    from: 43.91, to: 57.46,
    T: [43.91, 45.20, 46.50, 48.50, 50.40, 52.40, 54.40, 55.90, 57.46],
    pos: [[500.0, 5.9, 4.4], [500.0, 5.9, 5.0], [500.15, 5.6, 4.5], [499.9, 5.9, 4.5], [500.0, 4.2, 5.0], [500.0, 3.6, 4.5], [500.05, 3.3, 4.5], [500.25, 3.4, 5.3], [500.25, 3.3, 5.2]],
    look: [[500.0, 5.9, -0.5], [500.0, 5.9, -0.5], [500.15, 5.6, -0.5], [499.9, 5.9, -0.5], [500.0, 4.0, -0.5], [500.0, 3.5, -0.5], [500.05, 3.3, -0.5], [500.25, 3.3, -0.5], [500.25, 3.2, -0.5]],
    focus: [4.9, 5.5, 5.0, 5.0, 5.5, 5.0, 5.0, 5.5, 5.25], K: [5, 5, 5, 5, 5, 5, 5, 5, 5], light: LIGHT.BLUEPRINT, shadow: 12, fogD: [40, 120],
  },
  {
    name: 'place 7 (shot 12a): the memo on the desk, up past Wald, round to the model with its ringed engines',
    from: 57.46, to: 61.62,
    T: [57.46, 59.40, 61.62],
    pos: [[399.95, 1.5, 0.1], [399.7, 1.6, 0.9], [399.3, 1.5, 0.5]],
    look: [[399.85, 0.95, -0.86], [399.6, 1.15, -1.2], [399.2, 1.2, -0.95]],
    focus: [1.2, 2.2, 1.6], K: [5, 5, 5], light: ROOM, shadow: 12, fogD: [30, 90],
  },
  {
    name: 'place 8 (shot 12b): the riddled bomber lands and rolls up; rest on its untouched engine',
    from: 61.62, to: 66.49,
    T: [61.62, 63.30, 65.00, 66.49],
    pos: [[-45.5, 1.2, 6.2], [-42.8, 1.3, 5.8], [-37.4, 2.4, 6.2], [-36.5, 3.0, 5.7]],
    look: [[-52.0, 3.2, 0.0], [-45.0, 2.0, 0.3], [-39.2, 2.0, 1.2], [-38.7, 2.0, 1.5]],
    focus: [9.0, 6.0, 5.0, 4.6], K: [7, 7, 6, 6], light: LIGHT.GOLD, shadow: 22, fogD: [30, 150],
  },
];

const plan = makeCameraPlan({ cuts: CUTS, dips: DIPS, paths: PATHS, transitions: TRANSITIONS });
export const cameraAt = plan.cameraAt;
export const shotIndex = plan.shotIndex;
