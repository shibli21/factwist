// Timing (from the ElevenLabs narration in sentence_times.json) and the camera plan for 006-closed-street.
import { makeCameraPlan, LIGHT } from '@kit/camera.js';

export const FPS = 30;
export const FRAMES = 1892; // 63.07 s at 30 fps (62.55 s of narration + 0.5 s)

// Shot boundaries, in the silent gaps between sentences
export const CUTS = [
  0.00,  // 1: hook — the barrier goes across 42nd Street, cabs stop short
  3.98,  // 2: setup — W 42 ST, EARTH DAY 1990
  9.45,  // 3: doubter — the side street fills, GRIDLOCK?
  16.58, // 4: false alarm — it flows
  21.55, // 5: turn — D. BRAESS 1968
  27.00, // 6: reveal 1 — the model: two routes, drivers split
  36.03, // 7: reveal 2 — the shortcut drops in, everyone takes it
  42.53, // 8: disaster — both narrow roads jam, SLOWER
  51.23, // 9: fix — the shortcut is lifted out
  53.90, // 10: Seoul — the elevated highway comes down
  60.20, // 11: last line — the SHORTCUT piece beside the flowing roads
  63.07,
];
export const DIPS = [];

// Word times (s) that on-screen events hit
export const W = {
  closed: 0.36, better: 3.48,
  earthDay: 4.52, y1990: 5.14, street42: 6.60,
  worst: 10.58, squeeze: 13.38, gridlock: 15.96,
  never: 16.76, flowed: 19.16,
  impossible: 21.96, braess: 24.38, y1968: 26.20,
  puzzle: 27.78, twoRoutes: 28.44, narrow: 30.84, wide: 32.62, split: 33.66,
  shortcut: 36.70, takes: 39.42, quicker: 42.04,
  pile: 43.36, jam: 46.14, slower: 47.66, nobody: 48.98,
  away: 51.90, spread: 53.06,
  seoul: 53.98, tore: 54.90, chaos: 58.12, arrive: 59.60,
  road: 60.92, trafficJam: 61.48,
};

const CITY = { key: '#fff2d6', keyI: 2.15, sky: '#c2e2ff', gnd: '#b9a58a', hemiI: 1.55, fog: '#d6ebfa', dome: '#ffffff' };
const ROOM = { key: '#ffdca6', keyI: 1.9, sky: '#ffeccc', gnd: '#8a6a52', hemiI: 1.45, fog: '#e8d4b0', dome: '#ffe9c8' };
const MODEL = { key: '#fff4dc', keyI: 2.0, sky: '#bfe0f5', gnd: '#3a4f6a', hemiI: 1.5, fog: '#1d3350', dome: '#2a456c' };

export const TRANSITIONS = [
  { at: 9.45, type: 'whip', dir: 1 },     // 42nd Street -> the street beside it
  { at: 21.55, type: 'push', amp: 1.2 },  // crash into the flowing street -> pull out of Braess
  { at: 27.00, type: 'whip', dir: -1 },   // chalkboard -> the model
  { at: 53.90, type: 'push', amp: 1.0 },  // crash into the model -> Seoul
  { at: 60.20, type: 'whip', dir: 1 },    // Seoul -> back to the model
];

export const PATHS = [
  {
    name: 'place 1 (shots 1-2): the barrier closes in front of the cabs, crane up past W 42 ST to the EARTH DAY 1990 banner',
    from: 0.00, to: 9.45,
    T: [0.00, 1.60, 3.84, 5.30, 7.40, 9.45],
    pos: [[2.6, 1.15, 6.4], [1.2, 1.2, 5.6], [-0.6, 1.4, 5.8], [-2.4, 2.7, 4.6], [-1.5, 4.4, 5.6], [-0.4, 5.2, 6.4]],
    look: [[0.6, 1.6, 0.0], [0.8, 1.7, 0.0], [0.4, 1.7, -1.0], [-4.3, 3.3, 0.6], [-1.5, 5.6, -5.0], [0.0, 6.3, -5.0]],
    focus: [5.6, 4.8, 5.2, 4.4, 10.5, 11.5], K: [7, 7, 7, 7, 8, 8], light: CITY, shadow: 22, fogD: [30, 120],
  },
  {
    name: 'place 2 (shots 3-4): the cab driver braces, cars squeeze in, GRIDLOCK?; then they flow and his jaw drops',
    from: 9.45, to: 21.55,
    T: [9.45, 10.80, 13.40, 15.90, 17.20, 19.20, 21.55],
    pos: [[56.9, 1.6, 3.6], [57.0, 1.55, 0.7], [57.6, 2.4, 2.6], [56.9, 1.5, 1.6], [57.1, 1.6, 0.6], [57.8, 2.2, 3.0], [57.3, 1.7, 1.8]],
    look: [[57.1, 1.4, -2.7], [57.1, 1.45, -2.7], [60.6, 1.0, -9.0], [56.4, 1.1, -1.9], [57.05, 1.45, -2.7], [60.8, 0.9, -8.0], [60.6, 1.0, -6.0]],
    focus: [6.6, 3.6, 12.0, 3.3, 3.4, 11.0, 8.0], K: [7, 6, 7, 6, 6, 7, 7], light: CITY, shadow: 22, fogD: [30, 120],
  },
  {
    name: 'place 3 (shot 5): pull out of Braess at his chalkboard, rise to the plaque D. BRAESS 1968',
    from: 21.55, to: 27.00,
    T: [21.55, 23.30, 25.00, 27.00],
    pos: [[120.7, 1.6, 1.3], [120.3, 1.7, 2.6], [119.9, 2.0, 2.5], [120.0, 2.4, 1.9]],
    look: [[121.3, 1.45, -1.0], [120.6, 1.6, -1.6], [120.0, 2.2, -2.0], [120.0, 2.95, -2.0]],
    focus: [2.4, 4.2, 4.5, 3.9], K: [5, 5, 5, 5], light: ROOM, shadow: 12, fogD: [30, 90],
  },
  {
    name: 'place 4 (shots 6-9): round the model — the narrow road, the wide road, the shortcut drops, the jam, SLOWER, the shortcut lifted out',
    from: 27.00, to: 53.90,
    T: [27.00, 28.60, 30.80, 32.60, 34.60, 36.70, 39.40, 42.00, 44.60, 47.70, 50.00, 52.00, 53.90],
    pos: [[180.0, 2.7, 3.5], [180.3, 2.95, 3.2], [179.2, 1.75, 2.2], [181.3, 1.85, 1.7], [180.0, 2.8, 3.1], [180.2, 1.95, 2.1], [179.5, 1.8, 2.0],
      [180.6, 2.4, 2.7], [180.9, 1.65, 1.5], [180.5, 1.9, 1.5], [179.6, 2.5, 2.9], [180.3, 2.1, 2.4], [180.0, 2.6, 3.1]],
    look: [[180.0, 0.95, 0.2], [180.0, 0.95, 0.0], [179.6, 0.95, 0.7], [180.9, 0.95, 0.3], [180.0, 0.95, 0.0], [180.0, 1.0, 0.0], [180.0, 0.95, 0.1],
      [180.0, 0.95, 0.0], [180.3, 0.95, -0.5], [181.0, 1.5, -1.1], [180.0, 0.95, 0.0], [180.0, 1.2, 0.0], [180.0, 0.95, 0.0]],
    focus: [3.8, 3.8, 1.9, 1.7, 3.6, 2.3, 2.1, 3.1, 2.2, 2.7, 3.3, 2.6, 3.5], K: [6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6], light: MODEL, shadow: 10, fogD: [30, 90],
  },
  {
    name: 'place 5 (shot 10): a deck section lifts off the elevated highway; down to the stream where people stroll',
    from: 53.90, to: 60.20,
    T: [53.90, 55.40, 57.40, 60.20],
    pos: [[238.8, 1.5, 7.2], [239.4, 1.7, 8.2], [240.6, 1.6, 6.8], [240.9, 1.5, 5.4]],
    look: [[240.0, 5.3, -1.0], [240.0, 6.6, -1.0], [240.4, 2.8, 0.0], [240.6, 1.35, 1.0]],
    focus: [9.5, 10.5, 7.0, 4.5], K: [8, 8, 7, 7], light: LIGHT.DAY, shadow: 24, fogD: [30, 130],
  },
  {
    name: 'place 6 (shot 11): push and rest on the removed SHORTCUT piece, cars flowing behind it',
    from: 60.20, to: 63.07,
    T: [60.20, 61.60, 63.07],
    pos: [[181.9, 1.6, 2.9], [181.55, 1.4, 2.45], [181.5, 1.36, 2.38]],
    look: [[181.0, 1.0, 1.1], [181.08, 1.02, 1.2], [181.09, 1.02, 1.22]],
    focus: [2.1, 1.4, 1.3], K: [6, 5, 5], light: MODEL, shadow: 10, fogD: [30, 90],
  },
];

const plan = makeCameraPlan({ cuts: CUTS, dips: DIPS, paths: PATHS, transitions: TRANSITIONS });
export const cameraAt = plan.cameraAt;
export const shotIndex = plan.shotIndex;
