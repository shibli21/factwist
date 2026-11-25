// Timing (from the ElevenLabs narration in sentence_times.json) and the camera plan for 009-glass-drop.
import { makeCameraPlan, LIGHT } from '@kit/camera.js';

export const FPS = 30;
export const FRAMES = 1958; // 65.27 s at 30 fps (64.78 s of narration + 0.5 s)

export const CUTS = [
  0.00,  // 1: hook — the hammer bounces off the glass drop
  3.20,  // 2: setup — Prince Rupert presents the tray to the king, LONDON 1660
  8.70,  // 3: close on the tray of drops
  13.40, // 4: the king sends them to the Royal Society
  17.80, // 5: mockery — the strong man swings twice, the court laughs
  26.50, // 6: twist — the tail is pinched and snapped, the drop explodes
  32.55, // 7: the puzzle — 1660 to 2017
  36.25, // 8: reveal 1 — molten glass dripped into cold water
  42.50, // 9: reveal 2 — the core shrinks, the shell is squeezed, 50 tons
  52.55, // 10: reveal 3 — a crack is pressed shut; the tail breaks, cracks race at 4,000 mph
  61.50, // 11: last line — the dented hammer and the powder
  65.27,
];
export const DIPS = [];

export const W = {
  hit: 0.24, hammer: 1.58, loses: 2.52,
  y1660: 4.02, rupert: 5.26, king: 7.62,
  tadpole: 9.14, head: 11.52, tail: 12.90,
  puzzled: 14.24, handed: 15.08, royalSociety: 16.14,
  picture: 18.00, lays: 19.60, swings: 21.24, chip: 22.96, swings2: 23.66, nothing: 24.84,
  laughs: 25.76, pinches: 27.04, snaps: 29.36, explodes: 31.10, powder: 31.98,
  y350: 32.82, explain: 35.38,
  secret: 36.82, dripping: 38.42, water: 40.26, freezes: 41.16,
  hot: 43.54, shrinks: 45.00, inward: 46.54, squeezed: 48.14, fifty: 50.18,
  crack: 52.82, tight: 55.02, weak: 56.60, breakIt: 57.12, cracksRace: 58.04, fourThousand: 59.90,
  stop: 61.84, pinch: 63.88,
};

const HALL = { key: '#ffe6bc', keyI: 2.0, sky: '#fff0d6', gnd: '#9a7a62', hemiI: 1.5, fog: '#ecd9b6', dome: '#fff1dc' };
const FORGE = { key: '#ffc98a', keyI: 1.8, sky: '#8fa4cf', gnd: '#3a3048', hemiI: 1.3, fog: '#2a2a44', dome: '#4a5a86' };

export const TRANSITIONS = [
  { at: 3.20, type: 'whip', dir: 1 },    // anvil -> the hall, 1660
  { at: 17.80, type: 'push', amp: 1.3 }, // crash into ROYAL SOCIETY -> pull out of the anvil
  { at: 36.25, type: 'whip', dir: -1 },  // hall -> the glass workshop
  { at: 42.50, type: 'push', amp: 0.9 }, // crash into the drop in the tank -> pull out of the giant cross-section
  { at: 61.50, type: 'whip', dir: 1 },   // cross-section -> back to the anvil
];

export const PATHS = [
  {
    name: 'place 1 (shot 1): close on the anvil as the hammer comes down and bounces off the drop',
    from: 0.00, to: 3.20,
    T: [0.00, 1.70, 3.20],
    pos: [[4.3, 1.5, 1.9], [3.75, 1.36, 1.5], [3.55, 1.32, 1.6]],
    look: [[3.6, 1.1, 0.2], [3.55, 1.1, 0.2], [3.5, 1.12, 0.2]],
    focus: [1.8, 1.35, 1.4], K: [6, 6, 6], light: HALL, shadow: 12, fogD: [30, 90],
  },
  {
    name: 'place 2 (shots 2-4): down from LONDON 1660 to the prince and the king, close on the tray, follow the prince to the Royal Society',
    from: 3.20, to: 17.80,
    T: [3.20, 4.40, 6.20, 8.60, 9.80, 13.20, 14.70, 16.40, 17.80],
    pos: [[0.0, 4.1, 2.6], [0.0, 4.0, 1.8], [-0.3, 1.9, 2.4], [-0.5, 1.6, 1.3], [-0.78, 1.42, -0.35], [-0.72, 1.45, -0.25], [-1.7, 1.8, 2.0], [-3.5, 1.7, 1.4], [-3.95, 1.9, 0.7]],
    look: [[0.0, 4.25, -4.0], [0.0, 4.25, -4.0], [-0.2, 1.5, -2.2], [-0.3, 1.4, -2.2], [-0.78, 1.12, -1.28], [-0.8, 1.12, -1.28], [-1.9, 1.3, -1.8], [-3.9, 1.5, -2.3], [-4.05, 2.2, -3.9]],
    focus: [6.6, 5.8, 4.6, 3.5, 1.0, 1.05, 3.9, 3.3, 3.7], K: [5, 5, 5, 5, 6, 6, 5, 5, 5], light: HALL, shadow: 14, fogD: [30, 90],
  },
  {
    name: 'place 3 (shots 5-7): the strong man swings twice, the court laughs, close on the pinch, the burst, up to the year board',
    from: 17.80, to: 36.25,
    T: [17.80, 19.40, 21.30, 22.70, 24.10, 25.90, 27.60, 29.40, 31.30, 32.70, 34.20, 36.25],
    pos: [[3.0, 1.6, 3.9], [2.8, 1.55, 3.5], [3.0, 1.45, 3.1], [3.55, 1.3, 1.7], [2.9, 1.5, 3.3], [4.0, 1.75, 3.5], [4.1, 1.38, 1.6], [4.15, 1.3, 1.75], [3.9, 1.45, 2.4], [3.7, 1.35, 1.7], [4.1, 2.4, 1.2], [4.3, 3.0, 0.2]],
    look: [[2.9, 1.25, 0.2], [2.8, 1.3, 0.2], [2.9, 1.25, 0.2], [3.5, 1.08, 0.2], [2.85, 1.3, 0.2], [3.9, 1.45, -1.2], [4.0, 1.1, 0.2], [4.0, 1.06, 0.2], [3.7, 1.2, 0.2], [3.55, 1.02, 0.2], [4.3, 2.9, -3.9], [4.3, 3.1, -3.9]],
    focus: [3.6, 3.2, 2.7, 1.6, 2.9, 4.6, 1.45, 1.1, 2.3, 1.6, 5.2, 4.1], K: [5, 5, 5, 6, 5, 5, 6, 6, 5, 6, 5, 5], light: HALL, shadow: 14, fogD: [30, 90],
  },
  {
    name: 'place 4 (shot 8): the glassmaker lets a molten drop fall into the cold-water tank; push in as its skin sets',
    from: 36.25, to: 42.50,
    T: [36.25, 38.40, 40.30, 42.50],
    pos: [[100.9, 2.0, 3.9], [100.4, 2.0, 3.1], [100.5, 1.55, 2.3], [100.4, 1.2, 1.6]],
    look: [[99.8, 1.7, 0.0], [100.1, 1.9, 0.0], [100.3, 1.35, 0.0], [100.3, 0.9, 0.0]],
    focus: [4.0, 3.1, 2.3, 1.6], K: [6, 6, 6, 6], light: FORGE, shadow: 12, fogD: [20, 70],
  },
  {
    name: 'place 5 (shots 9-10): the giant cross-section — the core shrinks, arrows squeeze, 50 TONS; a crack is pressed shut; up the tail, the break, cracks race down, pull back for 4,000 MPH',
    from: 42.50, to: 61.50,
    T: [42.50, 44.40, 46.50, 48.20, 50.20, 52.40, 53.80, 55.40, 56.70, 58.00, 59.60, 61.50],
    pos: [[200.0, 2.3, 3.6], [200.0, 2.4, 4.6], [200.2, 2.3, 4.7], [200.0, 2.1, 4.5], [200.2, 2.7, 4.9], [199.9, 2.1, 4.5], [199.85, 2.0, 4.2], [200.1, 3.8, 5.6], [200.2, 6.0, 4.6], [200.2, 6.2, 4.4], [200.2, 4.0, 6.8], [200.2, 3.4, 6.4]],
    look: [[200.0, 2.3, 0.0], [200.0, 2.4, 0.0], [200.2, 2.3, 0.0], [200.0, 2.1, 0.0], [200.2, 2.7, 0.0], [199.9, 2.1, 0.0], [199.85, 2.0, 0.0], [200.1, 3.8, 0.0], [200.2, 6.0, 0.0], [200.2, 6.2, 0.0], [200.2, 4.0, 0.0], [200.2, 3.5, 0.0]],
    focus: [3.6, 4.6, 4.7, 4.5, 4.9, 4.5, 4.2, 5.6, 4.6, 4.4, 6.8, 6.4], K: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5], light: LIGHT.BLUEPRINT, shadow: 12, fogD: [40, 120],
  },
  {
    name: 'place 6 (shot 11): back in the hall — the dented hammer on the anvil beside a heap of powder',
    from: 61.50, to: 65.27,
    T: [61.50, 63.40, 65.27],
    pos: [[4.5, 1.75, 2.5], [3.95, 1.5, 1.8], [3.8, 1.42, 1.6]],
    look: [[3.5, 1.05, 0.2], [3.5, 1.05, 0.2], [3.5, 1.05, 0.2]],
    focus: [2.6, 1.8, 1.5], K: [6, 6, 6], light: HALL, shadow: 12, fogD: [30, 90],
  },
];

const plan = makeCameraPlan({ cuts: CUTS, dips: DIPS, paths: PATHS, transitions: TRANSITIONS });
export const cameraAt = plan.cameraAt;
export const shotIndex = plan.shotIndex;
