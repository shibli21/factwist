// Timing (from the narration in sentence_times.json) and the camera plan for 013-pump-handle.
import { makeCameraPlan, LIGHT } from '@kit/camera.js';

export const FPS = 30;
export const FRAMES = 2139; // 71.3 s at 30 fps (70.14 s of narration + lead-out)

// Shot boundaries, in the silent gaps between sentences
export const CUTS = [
  0.00,  // 1: hook — Snow points at the pump handle, the parish officer stares, the queue pumps on
  4.97,  // 2: setup — SOHO, LONDON 1854; the camera rises along the terrace as the shutters close
  12.97, // 3: the belief — two doctors on the roof in the yellow haze, BAD AIR
  14.76, // 4: the outsider — Snow goes door to door with his list; chalk lines meet at the pump
  22.48, // 5: the ask — the vestry hall, the list goes down on the board's table
  24.85, // 6: mockery — the board laughs, a glass of water, a finger at the haze
  31.52, // 7: payoff — 8 SEPTEMBER, the handle comes off; a woman finds the pump dead; a cart leaves
  39.25, // 8: reveal 1 — the map, a black bar for each death, piled round one pump
  45.40, // 9: reveal 2 — the brewery: 70 MEN, 0
  52.03, // 10: reveal 3 — the workhouse: OWN WELL, 535, 5
  56.97, // 11: mechanism — the cesspool under number 40, the leak into the well
  64.68, // 12: last line — the Board of Health report by the pump with no handle
  71.30,
];
export const DIPS = [];

// Word times (s) that on-screen events hit
export const W = {
  asked: 0.26, handle: 1.42, pump: 2.22, outbreak: 4.22,
  y1854: 5.70, soho: 7.30, around: 8.88, fiveHundred: 10.44, died: 11.38, tenDays: 11.86,
  doctors: 13.50, bad: 13.78, air: 14.12,
  snow: 15.58, water: 16.66, list: 18.14, door1: 18.90, door2: 19.34, nearly: 20.28, bsPump: 21.94,
  told: 23.04, board: 23.54, shut: 24.14,
  picture: 25.20, theWater: 26.92, everyone: 27.84, air2: 28.92, nobody: 30.04,
  nextDay: 32.16, handleOff: 33.04, off: 33.46, fading: 35.24, snowSaid: 36.00, proof: 38.14,
  threeMonths: 39.62, mapped: 40.46, blackBar: 41.34, pileUp: 43.46, onePump: 44.26,
  spared: 46.36, brewery: 47.30, seventy: 48.64, beer: 50.08, notOne: 50.66,
  workhouse: 52.52, ownWell: 53.22, n535: 54.34, five: 56.04,
  diggers: 57.72, found: 58.00, leak: 58.36, cesspool: 59.28, three: 60.34, well: 61.34,
  nappy: 62.76, tipped: 63.62,
  wrote: 65.86, after: 66.06, noReason: 68.28, belief: 69.80,
};

// Grey London overcast (kept luminous), candle-lit hall, and dusk gold for the last shot
const GREY = { key: '#fbf3e2', keyI: 2.0, sky: '#d2deea', gnd: '#a3957f', hemiI: 1.5, fog: '#cfd6da', dome: '#c6ced6' };
const CANDLE = { key: '#ffd49a', keyI: 1.9, sky: '#ffe6bd', gnd: '#8a5f44', hemiI: 1.45, fog: '#e6c896', dome: '#ffe2b4' };
const DUSK = { key: '#ffc27a', keyI: 2.15, sky: '#f2b9a2', gnd: '#6b4c62', hemiI: 1.35, fog: '#f3b98a', dome: '#ffcf9f' };

// One continuous flight per place; places change with a kinetic push or whip, never a fade.
export const TRANSITIONS = [
  { at: 14.76, type: 'whip', dir: -1 },   // roof -> the pavement, Snow at a door
  { at: 22.48, type: 'push', amp: 1.3 },  // crash down on the pump -> pull out of the vestry door plate
  { at: 31.52, type: 'whip', dir: 1 },    // hall -> back at the corner
  { at: 39.25, type: 'push', amp: 1.2 },  // crash into the pump -> pull out of the toy pump on the map
  { at: 56.97, type: 'whip', dir: -1 },   // map -> under the street
  { at: 64.68, type: 'push', amp: 0.8 },  // crash into number 40 -> pull out of the report
];

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const path = (p) => ({ ...p, focus: p.pos.map((q, i) => dist(q, p.look[i])), K: p.pos.map(() => p.k) });

export const PATHS = [
  path({
    name: 'place 1 (shots 1-3): push past the pump to Snow and the officer, rise along the terrace as shutters close, arrive at the doctors on the roof',
    from: 0.00, to: 14.76,
    T: [0.00, 2.40, 4.70, 6.30, 8.90, 11.00, 12.60, 13.60, 14.76],
    pos: [[2.2, 1.15, 5.8], [0.5, 1.3, 5.1], [-0.3, 1.5, 3.7], [3.6, 2.8, 5.8], [7.2, 4.6, 5.6], [9.2, 6.6, 3.2], [10.7, 9.2, 0.4], [11.3, 9.75, -0.5], [11.8, 9.9, -0.8]],
    look: [[0.3, 1.5, 0.2], [-0.3, 1.5, 0.1], [-1.0, 1.55, 0.2], [7.1, 6.6, -2.4], [9.0, 5.9, -2.4], [14.0, 6.2, -2.4], [12.3, 9.3, -3.4], [12.25, 9.6, -3.6], [12.25, 9.8, -3.6]],
    k: 7, light: GREY, shadow: 24, fogD: [22, 120],
  }),
  path({
    name: 'place 1 (shot 4): close on Snow at a door, track with him door to door, crane up over the chalk lines that meet at the pump',
    from: 14.76, to: 22.48,
    T: [14.76, 17.00, 19.20, 20.60, 21.80, 22.48],
    pos: [[-6.8, 1.35, 1.5], [-6.3, 1.5, 2.0], [-2.7, 1.6, 2.9], [-1.2, 3.4, 4.6], [0.3, 5.2, 5.8], [0.4, 5.4, 5.7]],
    look: [[-7.0, 1.25, -1.5], [-6.6, 1.2, -1.5], [-2.8, 1.5, -1.4], [-1.2, 0.8, -0.2], [-0.2, 0.5, 1.2], [-0.1, 0.5, 1.1]],
    k: 7, light: GREY, shadow: 24, fogD: [22, 120],
  }),
  path({
    name: 'place 2 (shots 5-6): pull out of the door plate, down to Snow and his list, along the laughing board, the glass, the window, back to Snow',
    from: 22.48, to: 31.52,
    T: [22.48, 24.10, 25.70, 27.00, 28.90, 30.40, 31.52],
    pos: [[96.6, 2.5, 0.3], [97.9, 1.6, 2.0], [99.4, 1.55, 0.7], [100.5, 1.6, 0.6], [102.2, 1.75, 1.0], [99.1, 1.6, 1.8], [98.8, 1.55, 1.4]],
    look: [[96.3, 2.85, -4.0], [98.1, 1.15, -1.3], [99.7, 1.3, -2.25], [100.5, 1.4, -2.25], [103.0, 1.95, -3.2], [98.8, 1.3, -1.6], [98.6, 1.3, -1.6]],
    k: 5, light: CANDLE, shadow: 12, fogD: [30, 90],
  }),
  path({
    name: 'place 1 (shot 7): from the side street — the handle comes off, the woman finds the pump dead, the cart leaves; rest on the pump, the woman and Snow',
    from: 31.52, to: 39.25,
    T: [31.52, 33.50, 35.40, 37.20, 39.25],
    pos: [[1.9, 1.5, -3.6], [1.4, 1.55, -3.4], [1.3, 1.5, -3.7], [1.2, 1.55, -3.6], [1.0, 1.6, -3.5]],
    look: [[0.6, 1.5, 0.0], [0.4, 1.7, 0.0], [-0.6, 1.5, 0.0], [-0.7, 1.5, 0.1], [-0.7, 1.6, 0.1]],
    k: 7, light: GREY, shadow: 24, fogD: [22, 120],
  }),
  path({
    name: 'place 3 (shots 8-10): pull out of the toy pump to the whole map, down as the bars pile up, across to the brewery, over to the workhouse',
    from: 39.25, to: 56.97,
    T: [39.25, 41.20, 43.00, 44.80, 46.40, 48.80, 51.40, 53.20, 55.00, 56.97],
    pos: [[200.3, 1.7, 3.2], [200.4, 8.6, 7.6], [200.8, 6.0, 6.2], [200.9, 2.7, 4.3], [201.9, 3.1, 4.8], [203.0, 3.0, 4.3], [203.3, 2.8, 3.8], [198.6, 3.8, 0.6], [198.0, 3.2, -1.9], [197.9, 3.0, -2.4]],
    look: [[200.0, 0.9, 0.0], [200.2, 0.0, 2.4], [200.3, 0.3, 1.0], [200.2, 0.8, 0.0], [202.2, 0.8, -1.2], [203.2, 1.0, -1.9], [203.3, 1.1, -1.9], [198.0, 0.8, -6.5], [198.0, 0.9, -6.8], [198.0, 0.9, -6.9]],
    k: 5, light: LIGHT.BLUEPRINT, shadow: 16, fogD: [40, 140],
  }),
  path({
    name: 'place 4 (shot 11): the diggers, up to the leak between cesspool and well, up to the bucket at number 40',
    from: 56.97, to: 64.68,
    T: [56.97, 58.40, 60.40, 61.60, 63.30, 64.68],
    pos: [[299.7, -4.5, 3.4], [299.9, -4.2, 3.6], [300.5, -3.3, 4.4], [300.5, -3.2, 4.4], [299.6, 1.1, 2.7], [299.6, 1.2, 2.6]],
    look: [[299.7, -4.6, 0.0], [300.0, -4.1, 0.0], [300.5, -3.3, 0.0], [300.5, -3.2, 0.0], [299.3, 1.0, -0.4], [299.3, 1.1, -0.4]],
    k: 5, light: LIGHT.BLUEPRINT, shadow: 12, fogD: [40, 140],
  }),
  path({
    name: 'place 1 (shot 12): dusk — close over the open report propped on the pump step, then back and up to rest on the pump with no handle',
    from: 64.68, to: 71.30,
    T: [64.68, 67.60, 69.60, 71.30],
    pos: [[0.0, 1.5, 2.3], [0.05, 1.55, 2.4], [0.5, 1.5, 3.2], [0.6, 1.5, 3.4]],
    look: [[0.0, 0.15, 0.9], [0.0, 0.2, 0.9], [-0.5, 1.15, 0.2], [-0.7, 1.35, 0.0]],
    k: 6, light: DUSK, shadow: 24, fogD: [22, 120],
  }),
];

const plan = makeCameraPlan({ cuts: CUTS, dips: DIPS, paths: PATHS, transitions: TRANSITIONS });
export const cameraAt = plan.cameraAt;
export const shotIndex = plan.shotIndex;
