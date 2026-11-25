// Timing of 005 (locked): from the narration in sentence_times.json. Shared by the camera, the places and the acting.
export const FPS = 30;
export const FRAMES = 1995; // 66.49 s at 30 fps (65.99 s of narration + 0.5 s)
export const LENGTH = FRAMES / FPS;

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

// Beat boundaries (seconds), each in a gap between phrases. The place changes at s3, s4, s8, s11, s12, s13, s14, s17 and s18;
// the others are beats inside one continuous flight.
export const CUT = {
  s1: 0.0,     // airfield: Wald counts the holes
  s2: 2.45,    // airfield: ...and points at the clean engine
  s3: 4.68,    // sky: 1943, the formation in flak, one plane lost
  s4: 9.02,    // airfield: armour plates on the weighbridge, TOO HEAVY
  s5: 11.97,   // airfield: officers walk the row of returned bombers
  s6: 14.6,    // airfield: red dots fill the chart
  s7: 17.0,    // airfield: steel over the clusters, ARMOUR HERE
  s8: 20.01,   // office: Wald at his desk in New York, the Vienna suitcase
  s9: 25.28,   // office: the RESTRICTED stamp
  s10: 28.2,   // office: pages snatched away
  s11: 32.02,  // office: Wald at the chart, the clean engines
  s12: 35.91,  // sky: bullets land evenly
  s13: 41.48,  // sky: the engine-hit planes never come back
  s14: 43.91,  // reveal: x-ray bomber, 78 and 39
  s15: 50.0,   // reveal: one in twenty
  s16: 54.3,   // reveal: nearly four in ten
  s17: 57.46,  // office: the memos, the model with ringed engines
  s18: 61.62,  // airfield: the riddled bomber lands; rest on its clean engine
  end: 66.49,
};
