// Timing (from the ElevenLabs narration in sentence_times.json) and the camera plan for 007-pointing-drivers.
import { makeCameraPlan, LIGHT } from '@kit/camera.js';

export const FPS = 30;
export const FRAMES = 1944; // 64.81 s at 30 fps (64.31 s of narration + 0.5 s)

// Shot boundaries, in the silent gaps between sentences
export const CUTS = [
  0.00,  // 1: hook — a driver points at empty air and talks to himself
  4.68,  // 2: setup — he points at the signal and calls its colour
  12.15, // 3a: he points at the speedometer
  14.40, // 3b: platform — the conductor points along the whole train
  18.85, // 4: mockery — the tourist snickers, the trainee feels silly
  25.50, // 5: imagine a tired driver who skips it
  31.05, // 6: his brain sees what it expects: green
  35.75, // 7: reveal 1 — a glance uses only your eyes
  41.45, // 8: reveal 2 — arm, mouth, ears: four checks
  48.75, // 9: the 1913 rulebook
  54.25, // 10: the test — two and a half mistakes in a hundred
  60.25, // 11: last line — almost 85 percent fewer
  64.81,
];
export const DIPS = [];

// Word times (s) that on-screen events hit
export const W = {
  point1: 1.04, talk: 2.64, allDay: 3.32,
  glance: 6.66, signal: 7.32, raises: 8.08, points: 9.74, says: 10.78, colour: 11.30,
  speedo: 12.48, callsSpeed: 13.52,
  conductor: 15.80, along: 16.50, clear: 18.48,
  visitor: 19.28, ridiculous: 20.00, newStaff: 21.08, silly: 21.80, nothing: 23.02, nobody: 24.46,
  imagine: 25.90, tired: 26.46, skips: 27.58, eyes1: 29.36, red: 30.52,
  brain: 31.44, thousandth: 32.22, sees: 33.64, green: 35.34,
  hereIsWhy: 36.00, glance2: 37.78, eyes2: 39.06, tiredEyes: 39.82, autopilot: 41.00,
  arm: 42.64, mouth: 43.94, ears: 45.08, four: 46.04, agree: 48.42,
  wrote: 49.66, rulebook: 51.04, y1913: 51.80, added: 53.26, pointing: 53.76,
  test: 55.90, neither: 56.98, two: 57.80, half: 58.32, hundred: 59.42,
  together: 61.58, cut: 62.04, pct: 63.02,
};

const DAY = { key: '#fff2d2', keyI: 2.15, sky: '#c4e4ff', gnd: '#b9a878', hemiI: 1.55, fog: '#d6ecf8', dome: '#ffffff' };
const DUSK = { key: '#ffb46a', keyI: 2.0, sky: '#e8a8b4', gnd: '#6b4f66', hemiI: 1.4, fog: '#f0a882', dome: '#ffc8a4' };

// One continuous flight per place; places change with a kinetic whip or push, never a fade.
export const TRANSITIONS = [
  { at: 14.40, type: 'whip', dir: 1 },    // cab -> platform
  { at: 25.50, type: 'push', amp: 1.2 },  // crash into the trainee -> pull out of the tired driver
  { at: 35.75, type: 'whip', dir: -1 },   // dusk cab -> the board
];

export const PATHS = [
  {
    name: 'place 1 (shots 1-3a): close on the pointing driver, pull back and round to the signal ahead, GREEN!, then down to the speedometer',
    from: 0.00, to: 14.40,
    T: [0.00, 2.40, 4.60, 7.30, 9.80, 11.30, 12.90, 14.40],
    pos: [[-0.5, 2.5, 2.5], [-1.1, 2.6, 3.0], [-1.6, 2.7, 3.6], [-1.9, 2.8, 4.0], [-1.1, 2.75, 3.6], [0.6, 2.9, 3.9], [0.7, 2.6, 2.6], [0.85, 2.5, 2.0]],
    look: [[0.25, 2.35, -0.3], [0.6, 2.4, -0.4], [1.4, 2.5, -0.8], [2.6, 2.8, -1.2], [2.4, 2.8, -1.0], [3.2, 3.0, -1.3], [0.95, 2.3, -0.4], [1.05, 2.3, -0.5]],
    focus: [2.9, 3.6, 4.6, 6.0, 5.0, 5.2, 3.0, 2.5], K: [6, 6, 6, 6, 6, 6, 6, 6], light: DAY, shadow: 16, fogD: [30, 150],
  },
  {
    name: 'place 2 (shots 3b-4): the conductor points along the train, round to the snickering tourist, across to the blushing trainee',
    from: 14.40, to: 25.50,
    T: [14.40, 16.50, 18.50, 19.70, 20.90, 22.30, 23.90, 25.50],
    pos: [[80.6, 1.5, 2.6], [79.9, 1.6, 3.2], [80.0, 1.7, 3.6], [81.7, 1.5, 3.8], [82.0, 1.5, 3.6], [78.5, 1.5, 3.5], [78.8, 1.65, 4.0], [78.3, 1.55, 3.3]],
    look: [[79.7, 1.35, -0.3], [79.2, 1.5, -0.6], [79.6, 1.55, -0.3], [82.3, 1.3, 0.6], [82.4, 1.3, 0.6], [77.6, 1.3, 0.4], [78.5, 1.45, 0.1], [77.6, 1.35, 0.4]],
    focus: [3.1, 3.9, 3.9, 3.3, 3.1, 3.2, 3.9, 3.0], K: [6, 6, 6, 6, 6, 6, 6, 6], light: DAY, shadow: 16, fogD: [30, 150],
  },
  {
    name: 'place 3 (shots 5-6): pull out of the tired driver, round to the red signal ahead, back to him as the thought bubble shows green and the red signal slides by',
    from: 25.50, to: 35.75,
    T: [25.50, 27.50, 30.60, 33.30, 35.75],
    pos: [[160.1, 2.5, 2.0], [159.2, 2.6, 3.0], [158.6, 2.8, 3.9], [159.5, 3.0, 4.0], [159.9, 3.1, 4.3]],
    look: [[160.15, 2.35, -0.3], [160.4, 2.4, -0.4], [162.6, 2.9, -1.2], [160.5, 3.0, -0.2], [160.7, 3.2, 0.2]],
    focus: [2.4, 3.6, 6.0, 4.3, 4.3], K: [6, 6, 6, 6, 6], light: DUSK, shadow: 16, fogD: [26, 130],
  },
  {
    name: 'place 4 (shots 7-11): the four-lamp board, fly to the 1913 rulebook, fly on to the hundred-lamp test and rest on -85%',
    from: 35.75, to: 64.81,
    T: [35.75, 37.80, 41.00, 43.00, 45.30, 48.60, 50.30, 51.90, 54.20, 55.90, 58.50, 60.40, 63.10, 64.81],
    pos: [[240.0, 4.3, 5.2], [240.0, 4.6, 4.7], [240.1, 4.4, 5.1], [239.9, 4.0, 5.0], [240.0, 3.9, 5.2], [240.1, 3.5, 5.4], [245.4, 2.5, 4.8], [246.85, 2.15, 2.7], [247.4, 2.2, 3.0], [252.6, 3.7, 5.8], [254.0, 4.0, 5.3], [254.1, 3.8, 5.4], [254.1, 3.2, 5.3], [254.1, 3.0, 5.0]],
    look: [[240.0, 4.3, -0.5], [240.0, 4.6, -0.5], [240.1, 4.4, -0.5], [239.9, 4.0, -0.5], [240.0, 3.9, -0.5], [240.1, 3.5, -0.5], [246.8, 1.6, 0.0], [247.0, 1.4, 0.0], [247.1, 1.45, 0.0], [253.8, 3.8, -0.5], [254.0, 4.0, -0.5], [254.1, 3.8, -0.5], [254.1, 3.1, -0.5], [254.1, 2.9, -0.5]],
    focus: [5.7, 5.2, 5.6, 5.5, 5.7, 5.9, 5.0, 2.8, 3.1, 6.3, 5.8, 5.9, 5.8, 5.5], K: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5], light: LIGHT.BLUEPRINT, shadow: 12, fogD: [40, 120],
  },
];

const plan = makeCameraPlan({ cuts: CUTS, dips: DIPS, paths: PATHS, transitions: TRANSITIONS });
export const cameraAt = plan.cameraAt;
export const shotIndex = plan.shotIndex;
