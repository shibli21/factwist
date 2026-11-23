// Timing (from the real narration, sentence_times.json) and the camera plan for
// "The Man Who Cut His Own Elevator Rope" (003-elevator-rope).
import { makeCameraPlan, LIGHT } from '@kit/camera.js';

export const FPS = 30;
export const FRAMES = 1942; // (64.23 s narration + 0.5 s) * 30

// Shot starts (s), placed on real sentence gaps from sentence_times.json
export const SH = {
  hook: 0.0,
  setup: 4.29,
  stakes: 10.79,
  idea: 16.68,
  mockery: 22.03,
  fair: 27.93,
  rise: 33.01,
  cut: 38.57,
  spring: 44.25,
  rails: 49.64,
  snap: 54.52,
  last: 59.48,
  end: 64.73,
};
export const CUTS = Object.values(SH);

// Dip to cream only on true place / time jumps (all >= 1.5 s after major hits)
export const DIPS = [SH.setup, SH.stakes, SH.idea, SH.fair, SH.spring, SH.last];
export const DIP = 0.4;

// Exact word beats (s) read from sentence_times.json
export const W = {
  platform: 1.10,
  crowd: 2.24,
  hookCut: 3.64,
  y1854: 5.12,
  five: 6.60,
  stairs: 8.48,
  hoist: 10.22,
  snapped: 11.28,
  crashed: 12.44,
  flat: 14.48,
  cheap: 15.98,
  otis: 17.96,
  yonkers: 19.20,
  cared: 21.28,
  laughed: 24.48,
  breaks: 26.12,
  falls: 27.22,
  palace: 30.20,
  stepped: 31.48,
  hauled: 33.74,
  stared: 36.06,
  shouted: 37.34,
  crazy: 37.96,
  ropeCut: 39.46,
  gasped: 40.52,
  jerked: 41.76,
  stopped: 43.38,
  worked: 45.06,
  wagonSpring: 47.08,
  pulled: 47.60,
  tight: 50.48,
  bowed: 51.16,
  catches: 52.76,
  rails: 54.10,
  slack: 55.70,
  snappedFlat: 56.60,
  jamming: 57.42,
  teeth: 58.96,
  y1857: 59.86,
  passengerLift: 61.72,
  upward: 63.62,
};

// Location X-offsets (spaced far apart so fog and shadows stay clean)
export const CX = 0;    // Crystal Palace Hall (1854)
export const SX = 80;   // 1854 New York Street
export const WX = 120;  // Warehouse Shaft Cutaway
export const YX = 160;  // Yonkers Workshop (1853)
export const MX = 240;  // Mechanism Cutaway Stage (1.5x scale, cool blue)
export const NX = 320;  // 1857 New York & Growing Skyline

const HALL = { shadow: 24, fogD: [35, 160] };
const STREET = { shadow: 30, fogD: [35, 180] };
const SHOP = { shadow: 14, fogD: [30, 140] };
const MECH = { shadow: 12, fogD: [25, 120] };

export const PATHS = [
  {
    name: 'shot 1 hook: high beside Otis on the platform, crane down to reveal height and crowd',
    from: SH.hook, to: SH.setup,
    T: [SH.hook, 1.5, 2.8, 4.1],
    pos:  [[CX + 1.65, 5.95, 3.55], [CX + 2.05, 5.4, 4.8], [CX + 2.75, 4.1, 7.1], [CX + 3.25, 3.35, 8.6]],
    look: [[CX + 0.0,  5.75, 0.0],  [CX + 0.0,  5.3, 0.0], [CX + 0.1,  4.1, 0.2], [CX + 0.15, 3.6,  0.3]],
    focus: [3.9, 5.2, 7.6, 9.1], K: [6, 7, 8, 8], light: LIGHT.WARM, ...HALL,
  },
  {
    name: 'shot 2 setup: 1854 street hoarding 5 STOREYS MAX, track to stair climber and rope hoist',
    from: SH.setup, to: SH.stakes,
    T: [SH.setup, 6.2, 8.5, 10.5],
    pos:  [[SX - 3.6, 2.15, 7.3], [SX - 2.9, 2.4, 7.6], [SX + 0.4, 3.4, 8.8], [SX + 1.8, 4.4, 9.4]],
    look: [[SX - 2.2, 2.0,  2.6], [SX - 1.5, 2.4, 1.5], [SX + 0.5, 3.8, -1.8], [SX + 1.4, 4.9, -2.0]],
    focus: [4.9, 6.2, 10.6, 11.4], K: [7, 7, 8, 8], light: LIGHT.WARM, ...STREET,
  },
  {
    name: 'shot 3 stakes: warehouse shaft cutaway — rope snaps, platform crashes through floors, pull out to flat city & CHEAP RENT',
    from: SH.stakes, to: SH.idea,
    T: [SH.stakes, 11.5, 13.3, 15.2, 16.4],
    pos:  [[WX + 1.4, 8.1, 5.5], [WX + 1.6, 7.3, 6.0], [WX + 1.8, 3.1, 7.2], [WX + 2.6, 4.1, 10.6], [WX + 3.1, 4.5, 11.8]],
    look: [[WX + 0.0, 7.9, -1.5], [WX + 0.0, 6.6, -1.5], [WX + 0.0, 2.2, -1.5], [WX + 1.5, 3.8, -1.5], [WX + 2.2, 4.0, -1.5]],
    focus: [7.1, 7.6, 8.8, 12.2, 13.4], K: [7, 7, 8, 8, 8], light: LIGHT.WARM, ...STREET,
  },
  {
    name: 'shots 4-5 Yonkers workshop: sign & Otis -> empty ledger -> glide left to laughing owner snapping rod',
    from: SH.idea, to: SH.fair,
    T: [SH.idea, 19.2, 21.4, 22.8, 25.0, 27.6],
    pos:  [[YX + 0.1, 2.35, 4.9], [YX + 0.65, 2.0, 4.1], [YX + 1.42, 1.65, 2.15], [YX - 0.8, 1.75, 3.3], [YX - 2.1, 1.62, 2.7], [YX - 2.35, 1.52, 2.35]],
    look: [[YX + 0.15, 2.25, -2.5], [YX + 0.45, 1.55, -0.8], [YX + 1.48, 1.05, -0.58], [YX - 1.6, 1.45, -0.4], [YX - 2.4, 1.4, -0.1], [YX - 2.5, 1.25, 0.0]],
    focus: [7.4, 4.9, 2.7, 3.8, 2.8, 2.4], K: [7, 6, 5, 6, 5, 5], light: LIGHT.WARM, ...SHOP,
  },
  {
    name: 'shots 6-7 Crystal Palace fair: wide hall -> Otis steps on -> crane up as steam engine lifts him & crowd/owner stare up',
    from: SH.fair, to: SH.cut,
    T: [SH.fair, 30.2, 32.8, 35.4, 37.2, 38.4],
    pos:  [[CX + 2.8, 3.9, 10.0], [CX + 2.2, 2.45, 6.8], [CX + 1.55, 1.8, 4.5], [CX + 2.6, 4.1, 6.4], [CX + 3.5, 4.8, 7.8], [CX + 3.7, 4.35, 8.1]],
    look: [[CX + 0.6, 4.1, -0.6], [CX + 0.2, 2.2, 0.0], [CX + 0.0, 1.4, 0.1], [CX + 0.2, 3.9, 0.1], [CX + 0.7, 3.6, 0.6], [CX + 1.0, 2.7, 1.2]],
    focus: [10.6, 7.1, 4.7, 6.8, 8.0, 7.8], K: [8, 7, 6, 7, 8, 8], light: LIGHT.WARM, ...HALL,
  },
  {
    name: 'shot 8 twist: tight on taut rope cut, pull back slightly to catch short drop, lock & gasping crowd',
    from: SH.cut, to: SH.spring,
    T: [SH.cut, 39.6, 41.2, 42.6, 44.0],
    pos:  [[CX + 1.45, 7.6, 3.3], [CX + 1.65, 7.3, 3.7], [CX + 2.6, 5.5, 6.5], [CX + 2.2, 5.4, 5.3], [CX + 1.9, 5.5, 4.7]],
    look: [[CX + 0.0,  7.7, 0.0], [CX + 0.0,  7.2, 0.0], [CX + 0.35, 4.6, 0.5], [CX + 0.1, 5.3, 0.1], [CX + 0.1, 5.4, 0.1]],
    focus: [3.6, 4.0, 6.8, 5.7, 5.1], K: [6, 6, 7, 6, 6], light: LIGHT.WARM, ...HALL,
  },
  {
    name: 'shots 9-11 mechanism cutaway (cool blue): wagon spring -> catches clear rails -> rope slack & snap LOCKED',
    from: SH.spring, to: SH.last,
    T: [SH.spring, 47.4, 49.6, 52.5, 54.5, 56.6, 58.6],
    pos:  [[MX + 0.75, 3.7, 5.4], [MX + 0.25, 4.35, 3.95], [MX + 0.35, 4.6, 4.3], [MX + 0.55, 5.4, 4.95], [MX + 0.45, 5.5, 4.55], [MX + 0.12, 5.25, 4.05], [MX + 0.0, 5.15, 3.85]],
    look: [[MX + 0.0,  3.5, 0.0], [MX + 0.0,  4.15, 0.0],  [MX + 0.0,  4.35, 0.0], [MX + 0.0,  5.15, 0.0], [MX + 0.0,  5.2,  0.0], [MX + 0.0,  5.0,  0.0], [MX + 0.0, 4.9,  0.0]],
    focus: [5.5, 4.0, 4.35, 5.0, 4.6, 4.05, 3.85], K: [6, 5, 5, 6, 5, 5, 5], light: LIGHT.COOL, ...MECH,
  },
  {
    name: 'shot 12 last line: 1857 NY store with OTIS PASSENGER LIFT sign, rising lift & growing skyscrapers crowning the golden sky',
    from: SH.last, to: SH.end,
    T: [SH.last, 61.4, 62.9, 64.5],
    pos:  [[NX + 2.4, 3.1, 15.6], [NX + 1.0, 4.1, 16.0], [NX + 0.2, 5.4, 16.5], [NX + 0.05, 5.8, 16.7]],
    look: [[NX + 0.0, 4.8, 2.0],  [NX + 0.0, 6.8, 0.0],  [NX + 0.0, 9.6, -4.0], [NX + 0.0, 10.2, -4.5]],
    focus: [13.5, 13.0, 12.6, 12.6], K: [7, 7, 7, 7], light: LIGHT.GOLD, ...STREET,
  },
];

const plan = makeCameraPlan({ cuts: CUTS, dips: DIPS, dip: DIP, paths: PATHS });
export const cameraAt = plan.cameraAt;
export const shotIndex = plan.shotIndex;
