// Timing (from the ElevenLabs narration in sentence_times.json) and the camera plan for 004-chat-moss.
import { makeCameraPlan, LIGHT } from '@kit/camera.js';

export const FPS = 30;
export const FRAMES = 2197; // 73.22 s at 30 fps

// Shot boundaries in silent gaps between sentences
export const CUTS = [
  0.00,  // 1: Hook — bog edge, boot sinking
  3.71,  // 2: Setup — surveyor's map table
  10.70,  // 3: Stakes — deep peat plank, surveyor slips
  17.25, // 4: Mockery — Parliament 1825, Francis Giles
  24.42, // 5: Escalation 1 — £270,000 warning -> Stephenson starts (location switch at 28.73)
  30.81, // 6: Escalation 2 — tipper wagons dumping earth that vanishes
  36.86, // 7: Escalation 3 — emergency board meeting on the bog
  42.91, // 8: Payoff — Jan 1830 Rocket rolls smoothly across, £28,000
  50.65, // 9: Reveal 1 — cool cutaway, tar-barrel side drains
  56.43, // 10: Reveal 2 — layered floating raft builds up
  63.38, // 11: Reveal 3 — snowshoe narrow vs wide weight test
  68.54, // 12: Last line — modern train on the same buried raft
  73.22,
];

// No fades: places change with kinetic push-through / whip cuts (see TRANSITIONS)
export const DIPS = [];
export const DIP = 0.4;

// Key word timestamps (s) from sentence_times.json
export const W = {
  railway1: 0.42,
  bog1: 1.44,
  tooSoft: 1.72,
  y1825: 4.20,
  liverpool: 7.16,
  chatMoss1: 9.74,
  fourMiles: 11.00,
  thirtyFeet: 12.90,
  slipped: 15.24,
  vanished1: 16.58,
  parliament: 17.54,
  giles: 18.80,
  mocked: 19.66,
  noEngineer: 21.14,
  cost270: 26.68,
  stephenson1: 28.93,
  started: 29.66,
  tipped: 31.70,
  wagon: 33.44,
  sank: 34.34,
  nothingRose: 35.68,
  directors: 37.54,
  quit: 40.12,
  keepGoing: 42.08,
  jan1830: 43.56,
  rocket: 46.02,
  cost28: 49.24,
  hereIsHow: 50.90,
  sideDitches: 54.10,
  tarBarrels: 55.44,
  heather: 58.02,
  branches: 58.66,
  hurdles: 59.44,
  gravel: 60.86,
  sleepers: 61.64,
  rails: 62.44,
  snowshoe: 63.78,
  wideRaft: 64.48,
  spread: 65.00,
  twoHundred: 69.02,
  trainsCross: 70.12,
  sameRaft: 72.14,
};

// Luminous atmospheric Lancashire moorland daylight (sunlit upper-left key + cool misty sky fill)
const BOG_LIGHT = {
  key: '#fff0d2', keyI: 2.05, sky: '#cde4f5', gnd: '#7c785c', hemiI: 1.5, fog: '#d4e2df', dome: '#e8f3f7',
};

// Ricks Clips camera language (research/RicksClips3000/transitions/): one long continuous 3D flight per place,
// the camera never stops, characters framed close (30-45% of frame height), and only six real cuts — each a
// kinetic push-through or whip, never a fade. Seven places = seven paths.
export const TRANSITIONS = [
  { at: 10.70, type: 'push', amp: 1.2 },  // crash into CHAT MOSS on the map -> pull out of the bog by the depth pole
  { at: 17.25, type: 'whip', dir: 1 },    // bog -> Parliament
  { at: 28.73, type: 'push', amp: 1.4 },  // crash into £270,000 -> pull out of Stephenson starting anyway
  { at: 42.91, type: 'whip', dir: -1 },   // board meeting -> January 1830
  { at: 50.65, type: 'push', amp: 1.8 },  // crash into £28,000 -> pull out of the cutaway ("here is how it worked")
  { at: 68.54, type: 'whip', dir: 1 },    // cutaway -> modern Chat Moss
];

export const PATHS = [
  {
    name: 'place 1 (shots 1-2): sinking navvy, crane over the bog, fly to the surveyor station and push onto the map',
    from: 0.00, to: 10.70,
    T: [0.00, 1.90, 3.40, 5.00, 7.16, 9.74, 10.70],
    pos: [[-1.2, 1.35, 4.0], [0.2, 1.15, 3.2], [2.6, 2.2, 4.3], [8.5, 2.6, 4.7], [11.6, 2.25, 3.6], [13.0, 2.0, 2.7], [13.55, 1.75, 2.05]],
    look: [[0.6, 1.05, 0.9], [1.05, 0.85, 1.0], [3.8, 1.2, 0.4], [11.5, 1.3, 0.2], [13.2, 1.25, 0.0], [13.9, 1.05, 0.45], [14.05, 1.0, 0.5]],
    focus: [3.6, 2.4, 4.4, 5.5, 3.9, 3.1, 1.7], K: [7, 7, 7, 6, 6, 6, 6], light: BOG_LIGHT, shadow: 18, fogD: [18, 95],
  },
  {
    name: 'place 2 (shot 3): pull out of the depth pole, swing to 30 FT DEEP, settle on Dixon, crash in on the slip',
    from: 10.70, to: 17.25,
    T: [10.70, 12.90, 14.60, 15.60, 17.25],
    pos: [[77.3, 1.3, 2.5], [78.6, 1.9, 3.7], [79.6, 1.45, 3.5], [80.1, 1.15, 2.8], [80.3, 1.0, 2.4]],
    look: [[77.9, 1.2, -0.3], [80.6, 1.6, -1.2], [80.4, 1.0, 0.4], [80.5, 0.6, 0.7], [80.6, 0.35, 0.85]],
    focus: [2.9, 5.4, 3.3, 2.3, 1.7], K: [7, 7, 7, 6, 6], light: BOG_LIGHT, shadow: 18, fogD: [18, 95],
  },
  {
    name: 'place 3 (shots 4-5a): down from the plaque onto Giles, close on the laugh, pan to the MPs, swing to the £270,000 board',
    from: 17.25, to: 28.73,
    T: [17.25, 18.80, 20.30, 21.80, 24.60, 26.68, 28.73],
    pos: [[160.0, 2.4, 3.6], [159.6, 1.75, 2.9], [159.1, 1.6, 2.4], [158.3, 1.6, 2.5], [160.2, 1.7, 2.8], [161.0, 1.65, 2.4], [161.4, 1.62, 1.7]],
    look: [[160.0, 2.6, -2.3], [159.4, 1.45, -0.35], [159.35, 1.5, -0.4], [157.4, 1.4, -1.0], [160.6, 1.55, -0.8], [161.55, 1.6, -0.95], [161.65, 1.58, -0.95]],
    focus: [6.0, 3.3, 2.8, 3.6, 3.6, 3.4, 2.7], K: [5, 5, 5, 5, 5, 5, 5], light: LIGHT.WARM, shadow: 14, fogD: [24, 90],
  },
  {
    name: 'place 4 (shots 5b-7): Stephenson starts, fly along the works to the tipping wagons and the pit, on to the board meeting',
    from: 28.73, to: 42.91,
    T: [28.73, 29.90, 30.90, 31.70, 33.44, 34.34, 35.68, 36.90, 37.54, 39.30, 40.12, 42.08, 42.91],
    pos: [[232.0, 1.35, 2.9], [232.9, 1.2, 2.6], [236.5, 2.4, 4.6], [241.8, 2.2, 5.0], [242.8, 1.9, 5.0], [243.7, 1.9, 4.9], [244.6, 1.7, 4.6],
      [250.0, 2.3, 5.2], [255.6, 1.6, 3.9], [257.6, 1.5, 3.1], [258.3, 1.45, 2.9], [259.8, 1.45, 2.8], [260.1, 1.42, 2.5]],
    look: [[232.4, 1.15, 0.4], [233.3, 0.5, 0.55], [240.5, 1.0, 0.6], [244.6, 0.9, 0.3], [244.3, 0.9, 0.9], [245.4, 0.7, 0.5], [246.3, 0.4, 0.3],
      [254.5, 1.3, 0.2], [258.0, 1.35, 0.0], [258.3, 1.3, 0.0], [258.9, 1.3, 0.1], [260.45, 1.3, 0.45], [260.6, 1.3, 0.5]],
    focus: [2.5, 2.3, 5.0, 5.4, 4.4, 4.7, 4.5, 6.5, 4.6, 3.2, 2.9, 2.4, 2.0], K: [6, 6, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6], light: BOG_LIGHT, shadow: 18, fogD: [18, 95],
  },
  {
    name: 'place 5 (shot 8): Rocket sweeps past close, passengers wave, crane up to £28,000',
    from: 42.91, to: 50.65,
    T: [42.91, 45.00, 46.50, 48.00, 49.24, 50.65],
    pos: [[312.5, 1.45, 5.4], [315.0, 1.6, 5.5], [316.5, 1.75, 5.6], [320.5, 2.1, 5.9], [322.8, 2.6, 5.4], [323.6, 2.55, 4.2]],
    look: [[311.5, 1.45, 0.0], [314.5, 1.5, 0.0], [315.5, 1.7, 0.0], [322.5, 2.2, -1.5], [324.4, 3.6, -2.3], [324.4, 3.6, -2.3]],
    focus: [5.4, 5.5, 5.6, 7.6, 8.3, 7.0], K: [8, 8, 8, 8, 8, 8], light: LIGHT.GOLD, shadow: 26, fogD: [26, 140],
  },
  {
    name: 'place 6 (shots 9-11): pull out of the drain cutaway, glide past the raft exhibit to the snowshoe tanks',
    from: 50.65, to: 68.54,
    T: [50.65, 54.10, 55.80, 57.20, 58.02, 62.44, 63.50, 64.60, 68.54],
    pos: [[395.3, 1.6, 4.4], [395.6, 2.4, 6.6], [396.4, 2.0, 5.6], [403.0, 2.6, 7.4], [406.6, 2.1, 6.6], [407.8, 1.85, 5.7], [414.5, 2.0, 7.4], [419.9, 1.6, 6.6], [421.0, 1.4, 6.0]],
    look: [[396.0, 0.2, 0.0], [396.0, 0.4, 0.0], [396.2, 0.2, 0.6], [407.0, 0.5, 0.0], [408.0, 0.55, 0.0], [408.0, 0.7, 0.0], [419.0, -0.1, 0.0], [421.0, -0.5, 0.0], [421.0, -0.6, 0.0]],
    focus: [4.7, 6.9, 5.5, 7.8, 6.9, 5.9, 8.0, 7.0, 6.4], K: [7, 7, 7, 7, 7, 6, 7, 7, 7], light: LIGHT.COOL, shadow: 18, fogD: [22, 95],
  },
  {
    name: 'place 7 (shot 12): modern train glides past, push and rest on STILL FLOATING / SINCE 1830',
    from: 68.54, to: 73.22,
    T: [68.54, 70.12, 71.30, 73.22],
    pos: [[490.6, 2.3, 8.8], [490.6, 1.85, 7.2], [491.2, 1.65, 6.2], [491.3, 1.62, 6.0]],
    look: [[491.5, 1.2, 0.8], [491.4, 1.15, 1.4], [491.8, 1.25, 1.9], [491.9, 1.25, 2.0]],
    focus: [8.0, 5.9, 4.3, 4.1], K: [7, 6, 5, 5], light: LIGHT.GOLD, shadow: 26, fogD: [26, 140],
  },
];

const plan = makeCameraPlan({ cuts: CUTS, dips: DIPS, dip: DIP, paths: PATHS, transitions: TRANSITIONS });
export const cameraAt = plan.cameraAt;
export const shotIndex = plan.shotIndex;
