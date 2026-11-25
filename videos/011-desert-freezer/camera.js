// Timing (from the narration in sentence_times.json) and the camera plan for 011-desert-freezer.
import { makeCameraPlan, LIGHT } from '@kit/camera.js';

export const FPS = 30;
export const FRAMES = 2063; // 68.77 s at 30 fps (68.27 s of narration + 0.5 s)

// Shot boundaries, in the silent gaps between sentences
export const CUTS = [
  0.00,  // 1: hook — the builder waist-deep in the pit, the ICE flag
  4.20,  // 2: setup — Isfahan, the thermometer climbs past 100°F
  8.74,  // 3: setup 2 — Jean Chardin sketches, 1600s
  15.16, // 4: mockery — the merchant laughs and lets sand run through his hand
  21.25, // 5: the odd build — the wall rises, E and W, 30 FT
  26.10, // 6: escalation — shadow on the north side, the ponds are dug, the merchant laughs louder
  31.85, // 7: winter night — the sluice lifts, water floods the ponds
  36.59, // 8: payoff — dawn, the ponds are ice, slabs go down into the pit
  41.06, // 9: twist — midsummer, the door opens, the pit still holds ice
  45.81, // 10: reveal 1 — heat escapes to the cold night sky
  53.50, // 11: reveal 2 — the wall keeps the sun off; the dome, 6 FT thick
  62.13, // 12: last line — YAKHCHAL over the door, then on a fridge
  68.77,
];
export const DIPS = [];

// Word times (s) that on-screen events hit
export const W = {
  dug: 0.30, pit: 0.62, said: 1.96, ice: 2.60, summer: 3.38,
  persia: 5.58, top: 7.00, hundred: 7.20, fahrenheit: 7.94,
  nobody: 9.22, french: 10.96, chardin: 11.98, watched: 12.66, isfahan: 13.30, y1600: 14.02,
  picture: 15.46, merchant: 16.86, laughs: 17.06, iceNot: 18.94, grow: 19.48, sand: 19.98,
  raises: 21.86, wall: 22.52, east: 23.30, west: 23.72, thirty: 24.96, high: 25.40,
  shadow: 26.70, north: 27.38, digs: 28.28, ponds: 29.22, laughs2: 30.72, louder: 31.06,
  coldest: 32.96, floods: 34.36, pondsFill: 34.94, channel: 35.80,
  dawn: 37.02, isIce: 38.42, workers: 39.54, pile: 39.70, pit2: 40.48,
  midsummer: 41.68, opens: 42.70, door: 43.12, still: 44.26, holdsIce: 44.86,
  secret: 46.98, desertAir: 48.12, clear: 49.20, night: 50.34, heat: 50.96, escapes: 51.50, up: 52.26, coldSky: 52.92,
  wallSun: 53.82, sun: 54.90, allDay: 55.48, over: 56.46, dome: 57.90, surviving: 59.10, six: 60.52, thick: 61.08, base: 61.54,
  persians: 62.50, yakhchal: 63.26, icePit: 64.28, iran: 65.64, word: 67.08, fridge: 67.62,
};

// Light moods of the story
const NOON = { key: '#fff3d6', keyI: 2.3, sky: '#cfe8ff', gnd: '#d9bd86', hemiI: 1.6, fog: '#e6ecea', dome: '#ffffff' };
const AFTERNOON = { key: '#ffdca0', keyI: 2.2, sky: '#d9e6ff', gnd: '#c9a070', hemiI: 1.5, fog: '#f0dfc6', dome: '#fff0dc' };
const NIGHT = { key: '#b8ccff', keyI: 1.5, sky: '#7f9fe0', gnd: '#2a3558', hemiI: 1.35, fog: '#16213f', dome: '#2c3f70' };
const DAWN = { key: '#ffc6a8', keyI: 1.9, sky: '#f6bfd0', gnd: '#9a7a86', hemiI: 1.5, fog: '#f3c8c4', dome: '#ffc9c4' };
const SUMMER = { key: '#fffaf0', keyI: 2.5, sky: '#e4f2ff', gnd: '#ead2a0', hemiI: 1.7, fog: '#f2f0e4', dome: '#ffffff' };
const GOLD = { key: '#ffcf8a', keyI: 2.2, sky: '#ffe2c0', gnd: '#b98a5a', hemiI: 1.45, fog: '#f6cf9c', dome: '#ffd9a8' };

// One continuous flight per place and time of day; they change with a kinetic push or whip, never a fade.
export const TRANSITIONS = [
  { at: 4.20, type: 'push', amp: 1.2 },   // crash into the ICE flag -> pull out of the thermometer
  { at: 15.16, type: 'whip', dir: 1 },    // town -> the pit
  { at: 21.25, type: 'push', amp: 1.3 },  // crash into the builder in the pit -> pull out of him at the wall
  { at: 31.85, type: 'whip', dir: -1 },   // afternoon -> winter night
  { at: 36.59, type: 'push', amp: 1.2 },  // crash into the flooded pond -> pull out of the ice at dawn
  { at: 41.06, type: 'whip', dir: 1 },    // dawn -> midsummer
  { at: 45.81, type: 'push', amp: 1.4 },  // crash into the ice in the door -> pull out of the pond in the diagram
  { at: 62.13, type: 'whip', dir: -1 },   // diagram -> the finished ice house
  { at: 65.20, type: 'push', amp: 1.6 },  // crash through the door -> the fridge
];

const TX = 200, DX = 400, IX = 600, FX = 640;
const at = (ox, a) => a.map(([x, y, z]) => [x + ox, y, z]);

export const PATHS = [
  {
    name: 'pit 1 (shot 1): round the pit to the builder waist-deep in it, close on him and the ICE flag',
    from: 0.00, to: 4.20,
    T: [0.00, 1.60, 2.60, 4.20],
    pos: [[-1.3, 1.3, 11.2], [-0.6, 1.2, 11.3], [0.85, 1.5, 13.2], [0.9, 1.45, 12.9]],
    look: [[-0.15, 0.2, 9.2], [-0.1, 0.3, 9.2], [0.85, 0.8, 9.4], [0.85, 0.85, 9.4]],
    focus: [2.4, 2.3, 3.8, 3.5], K: [7, 7, 7, 6], light: NOON, shadow: 18, fogD: [40, 190],
  },
  {
    name: 'town (shots 2-3): pull out of the thermometer to the wall, ISFAHAN and the blue dome; track along to Chardin, his tag and the 1600s banner',
    from: 4.20, to: 15.16,
    T: [4.20, 6.00, 8.30, 10.20, 11.60, 13.20, 15.16],
    pos: at(TX, [[0.25, 2.5, 2.2], [0.4, 2.2, 4.2], [0.4, 1.9, 5.0], [2.6, 1.7, 4.6], [5.0, 1.5, 4.3], [5.8, 1.45, 4.0], [6.0, 1.45, 3.8]]),
    look: at(TX, [[0.3, 2.6, 0], [0.3, 2.45, 0], [0.2, 2.25, 0], [2.6, 1.9, 0.3], [5.3, 1.55, 0.8], [5.75, 1.6, 0.9], [5.8, 1.62, 0.9]]),
    focus: [2.2, 4.2, 5.0, 4.5, 3.6, 3.2, 3.0], K: [6, 6, 6, 6, 6, 6, 6], light: NOON, shadow: 16, fogD: [40, 170],
  },
  {
    name: 'pit 2 (shot 4): the merchant and his donkey, round to the builder working in the pit, the sand run',
    from: 15.16, to: 21.25,
    T: [15.16, 17.00, 18.90, 20.40, 21.25],
    pos: [[-1.8, 1.5, 14.4], [-1.4, 1.45, 14.0], [-1.0, 1.6, 14.0], [-1.1, 1.5, 13.8], [-1.05, 1.5, 13.6]],
    look: [[-2.8, 1.0, 10.0], [-2.0, 1.05, 10.0], [-1.15, 0.7, 9.6], [-1.2, 0.8, 9.8], [-1.1, 0.7, 9.6]],
    focus: [4.5, 4.0, 4.2, 4.0, 3.8], K: [7, 7, 7, 6, 6], light: NOON, shadow: 18, fogD: [40, 190],
  },
  {
    name: 'pit 3 (shots 5-6): the wall rises with the builder on the scaffold, crane up to 30 FT, over the top to the shadow and the ponds, down to the merchant',
    from: 21.25, to: 31.85,
    T: [21.25, 22.60, 24.00, 25.20, 26.30, 27.60, 29.20, 30.60, 31.85],
    pos: [[3.4, 1.6, 5.4], [3.2, 1.8, 6.6], [3.1, 2.0, 7.3], [3.3, 9.3, 6.3], [4.6, 11.2, 0.9], [8.4, 7.0, -8.0], [7.6, 7.4, -9.6], [7.6, 1.9, -10.8], [7.3, 1.6, -10.4]],
    look: [[3.1, 1.3, 1.5], [3.1, 1.9, 1.5], [3.1, 2.3, 1.5], [4.0, 8.9, 1.0], [3.2, 5.5, -2.0], [1.0, 1.5, -3.4], [2.6, 0.0, -4.0], [6.2, 1.0, -7.6], [6.2, 1.0, -7.4]],
    focus: [4.0, 5.1, 5.8, 4.9, 8.0, 10.0, 9.5, 3.5, 3.2], K: [7, 7, 7, 7, 8, 8, 8, 7, 6], light: AFTERNOON, shadow: 24, fogD: [40, 190],
  },
  {
    name: 'pit 4 (shot 7): winter night at the tunnel mouth, the sluice lifts, follow the water along the ponds',
    from: 31.85, to: 36.59,
    T: [31.85, 33.40, 34.80, 36.59],
    pos: [[-7.3, 1.5, -6.5], [-7.6, 1.6, -6.2], [-6.4, 2.0, -7.4], [-1.6, 2.6, -8.6]],
    look: [[-9.9, 1.0, -3.2], [-9.9, 1.0, -3.2], [-8.6, 0.5, -3.6], [-4.2, 0.3, -3.6]],
    focus: [4.2, 4.0, 4.6, 5.8], K: [7, 7, 7, 7], light: NIGHT, shadow: 24, fogD: [40, 190],
  },
  {
    name: 'pit 5 (shot 8): dawn on the ice, the workers lever up slabs, follow a carrier through the wall door, look down into the pit',
    from: 36.59, to: 41.06,
    T: [36.59, 38.40, 39.40, 40.00, 40.50, 41.06],
    pos: [[4.4, 1.7, -8.4], [3.4, 1.8, -8.0], [0.75, 2.0, -4.2], [0.65, 2.1, -0.2], [0.6, 2.9, 2.6], [0.5, 3.1, 3.1]],
    look: [[2.6, 0.8, -5.2], [2.2, 0.7, -5.0], [0.5, 1.5, 0.0], [0.4, 0.6, 4.6], [0.1, -1.8, 6.6], [0.0, -2.0, 6.8]],
    focus: [3.8, 3.6, 4.2, 5.0, 5.8, 6.0], K: [7, 7, 7, 7, 7, 7], light: DAWN, shadow: 24, fogD: [40, 190],
  },
  {
    name: 'pit 6 (shot 9): midsummer at the south door of the dome; it opens on ice; the merchant holds out a coin',
    from: 41.06, to: 45.81,
    T: [41.06, 42.70, 44.00, 45.81],
    pos: [[1.3, 1.9, 17.6], [0.6, 1.7, 16.6], [0.5, 1.6, 16.2], [0.45, 1.55, 16.0]],
    look: [[0.0, 1.9, 12.0], [-0.1, 1.5, 12.0], [-0.05, 1.3, 12.2], [0.0, 1.25, 12.2]],
    focus: [5.6, 4.6, 4.0, 3.8], K: [7, 7, 6, 6], light: SUMMER, shadow: 18, fogD: [40, 190],
  },
  {
    name: 'diagram (shots 10-11): pond at night, heat rises to COLD SKY; day, the sun stops on the wall; slide to the cut dome and in to the 6 FT wall base',
    from: 45.81, to: 62.13,
    T: [45.81, 47.40, 49.60, 51.40, 53.20, 54.20, 56.40, 58.00, 59.60, 60.90, 62.13],
    pos: at(DX, [[2.6, 1.4, 4.2], [2.5, 1.9, 5.0], [2.5, 2.4, 5.6], [2.5, 2.9, 6.0], [2.4, 3.0, 6.2], [0.2, 3.3, 8.2], [-1.5, 3.2, 8.8], [-6.5, 2.8, 8.8], [-5.2, 1.6, 6.0], [-3.9, 1.0, 3.9], [-3.8, 0.95, 3.6]]),
    look: at(DX, [[2.3, 0.6, 0], [2.4, 1.3, 0], [2.5, 2.4, 0], [2.5, 3.0, 0], [2.4, 3.1, 0], [0.0, 3.3, 0], [-2.0, 3.2, 0], [-6.6, 2.6, 0], [-5.0, 1.4, 0], [-4.0, 0.95, 0], [-3.95, 0.9, 0]]),
    focus: [4.2, 5.2, 5.8, 6.4, 6.6, 8.4, 8.8, 8.8, 6.0, 3.9, 3.6], K: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5], light: LIGHT.BLUEPRINT, shadow: 16, fogD: [60, 160],
  },
  {
    name: 'ice house (shot 12a): the finished dome and wall at golden hour, in to YAKHCHAL over the door',
    from: 62.13, to: 65.20,
    T: [62.13, 63.30, 64.40, 65.20],
    pos: at(IX, [[2.4, 1.6, 20.6], [1.2, 1.7, 17.4], [0.6, 1.6, 16.2], [0.3, 1.5, 15.4]]),
    look: at(IX, [[0.0, 3.6, 10.5], [0.0, 2.6, 12.0], [0.0, 2.2, 12.2], [0.0, 1.6, 12.3]]),
    focus: [10.0, 5.5, 4.2, 3.2], K: [7, 7, 7, 6], light: GOLD, shadow: 20, fogD: [40, 190],
  },
  {
    name: 'fridge (shot 12b): pull out of a small fridge in the sand with the same word on it; rest as its door opens on a tray of ice',
    from: 65.20, to: 68.77,
    T: [65.20, 66.70, 68.40],
    pos: at(FX, [[0.95, 1.2, 3.3], [0.6, 1.0, 2.3], [0.45, 0.95, 1.85]]),
    look: at(FX, [[0.0, 0.85, 0], [0.0, 0.82, 0], [0.02, 0.8, 0]]),
    focus: [3.4, 2.4, 1.9], K: [6, 6, 5], light: GOLD, shadow: 14, fogD: [40, 190],
  },
];

const plan = makeCameraPlan({ cuts: CUTS, dips: DIPS, paths: PATHS, transitions: TRANSITIONS });
export const cameraAt = plan.cameraAt;
export const shotIndex = plan.shotIndex;
