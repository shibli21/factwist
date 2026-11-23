// Timing (from the real narration, sentence_times.json) and the camera plan for "The Building That Turned Around".
import { makeCameraPlan, LIGHT } from '@kit/camera.js';

export const FPS = 30;
export const FRAMES = 1899; // (62.78 s narration + 0.5 s) * 30

// shot starts (s), on real sentence gaps
export const SH = {
  hook: 0, setup: 5.16, plan: 11.13, problem: 12.98, idea: 18.16, laugh: 24.08, cup: 27.45,
  lift: 33.35, push: 36.1, nothing: 38.29, why: 44.15, hoses: 49.28, door: 53.16, last: 58.5, end: 63.3,
};
export const CUTS = Object.values(SH);
// dip to cream only where the place or the time really changes
export const DIPS = [SH.setup, SH.plan, SH.problem, SH.idea, SH.cup, SH.lift, SH.nothing, SH.why];

// word beats (s): the moments on-screen events must hit
export const W = {
  y1930: 6.02, oldOne: 9.8, knock: 12.24, quiet: 17.46, dont: 21.88, turn: 22.84, laughed: 24.7, plate: 27.08,
  cup: 31.28, lifted: 35.04, began: 37.34, happened: 39.48, working: 42.56, fifteen: 46.38, snail: 48.18,
  ninety: 59.12, month: 60.4, stopped: 62.1,
};

// The building turns about its rear right corner, which is the world origin. prog 0 = front faces +z (the street),
// prog 1 = front faces -x. L() turns a point given in the building's own frame into world coordinates at that prog.
export const PHI = (prog) => (-Math.PI / 2) * prog;
export function L(prog, x, y, z) {
  const c = Math.cos(PHI(prog)), s = Math.sin(PHI(prog));
  return [x * c + z * s, y, -x * s + z * c];
}
export const BX = 80; // boardroom
export const OX = 160; // operators' room
export const P_HOOK = 0.106, P_WHY = 0.3015, P_DOOR = 0.56;
const h = (x, y, z) => L(P_HOOK, x, y, z), w = (x, y, z) => L(P_WHY, x, y, z), d = (x, y, z) => L(P_DOOR, x, y, z);
const SITE = { shadow: 30, fogD: [40, 190] }, ROOM = { shadow: 12, fogD: [40, 190] };

export const PATHS = [
  { name: 'shot 1 hook: crew at the push jacks, crane up the front to the sign and windows', from: SH.hook, to: SH.setup,
    T: [0, 2.2, 4.8],
    pos: [h(-9.9, 0.7, 14.5), h(-9.6, 1.6, 14.9), h(-8.0, 4.6, 17.4)],
    look: [h(-7.7, 0.8, 11.5), h(-7.2, 1.8, 10.8), h(-4.8, 6.5, 10)],
    focus: [3.4, 4.5, 8.5], K: [6, 6, 7], light: LIGHT.WARM, ...SITE },
  { name: 'shot 2 setup: hoarding sign, crane up and across to the old building', from: SH.setup, to: SH.plan,
    T: [5.16, 6.6, 9.6, 10.9],
    pos: [[4.5, 2.0, 18.9], [4.0, 2.2, 19.3], [-3.4, 5.2, 23.0], [-4.4, 5.8, 23.8]],
    look: [[3.2, 2.05, 14.9], [3.0, 2.1, 14.9], [-4.2, 5.2, 9.5], [-4.5, 5.8, 9]],
    focus: [4.1, 4.5, 13, 14.5], K: [7, 7, 8, 8], light: LIGHT.WARM, ...SITE },
  { name: 'shot 3 plan: push in on the table model as the block is knocked over', from: SH.plan, to: SH.problem,
    T: [11.13, 12.9],
    pos: [[BX - 0.1, 1.4, 1.9], [BX - 0.3, 1.3, 1.5]],
    look: [[BX - 0.45, 1.15, -0.6], [BX - 0.4, 1.1, -0.5]],
    focus: [2.7, 2.3], K: [6, 6], light: LIGHT.WARM, ...ROOM },
  { name: 'shot 4 problem: push along the row of switchboards', from: SH.problem, to: SH.idea,
    T: [12.98, 15.6, 17.9],
    pos: [[OX + 1.2, 1.4, 2.4], [OX + 0.7, 1.35, 2.0], [OX + 0.3, 1.3, 1.6]],
    look: [[OX - 1.4, 1.22, -0.9], [OX - 1.45, 1.2, -0.85], [OX - 1.5, 1.2, -0.8]],
    focus: [3.6, 3.0, 2.5], K: [7, 7, 7], light: LIGHT.WARM, ...ROOM },
  { name: 'shot 5 idea: track from the architect to the block he stands up and turns', from: SH.idea, to: SH.laugh,
    T: [18.16, 21.2, 23.9],
    pos: [[BX + 2.0, 1.45, 1.7], [BX + 1.5, 1.42, 1.6], [BX + 0.95, 1.4, 1.5]],
    look: [[BX + 1.0, 1.2, -0.8], [BX + 0.85, 1.15, -0.65], [BX + 0.68, 1.1, -0.5]],
    focus: [2.5, 2.2, 1.9], K: [5, 5, 5], light: LIGHT.WARM, ...ROOM },
  { name: 'shot 6 laugh: push in on the two managers and the spinning plate', from: SH.laugh, to: SH.cup,
    T: [24.08, 25.8, 27.3],
    pos: [[BX - 0.5, 1.4, 1.5], [BX - 0.7, 1.38, 1.25], [BX - 0.85, 1.35, 1.0]],
    look: [[BX - 0.9, 1.2, -0.8], [BX - 0.89, 1.16, -0.65], [BX - 0.88, 1.12, -0.5]],
    focus: [2.3, 2.0, 1.8], K: [5, 5, 5], light: LIGHT.WARM, ...ROOM },
  { name: 'shot 7 cup: push in on the operator and her coffee cup', from: SH.cup, to: SH.lift,
    T: [27.45, 30.3, 33.1],
    pos: [[OX + 0.9, 1.55, 2.3], [OX + 0.1, 1.4, 1.8], [OX - 0.72, 1.2, 1.15]],
    look: [[OX - 1.35, 1.15, -0.1], [OX - 1.4, 1.12, 0.05], [OX - 1.42, 1.1, 0.15]],
    focus: [3.3, 2.3, 1.25], K: [6, 5, 4], light: LIGHT.WARM, ...ROOM },
  { name: 'shot 8a lift: track along the jacks as the building rises off its foundation', from: SH.lift, to: SH.push,
    T: [33.35, 34.9, 36.0],
    pos: [[-10.2, 0.8, 12.9], [-9.5, 0.8, 12.6], [-9.3, 0.85, 12.7]],
    look: [[-7.8, 0.7, 10.5], [-7.6, 0.72, 10.45], [-7.5, 0.75, 10.4]],
    focus: [3.2, 2.9, 2.6], K: [6, 6, 6], light: LIGHT.WARM, shadow: 16, fogD: [40, 190] },
  { name: 'shot 8b push: low by the rollers, rise as the crew push', from: SH.push, to: SH.nothing,
    T: [36.1, 37.3, 38.2],
    pos: [[-10.2, 0.45, 13.4], [-9.8, 0.6, 14.0], [-9.2, 0.85, 14.8]],
    look: [[-7.8, 0.55, 10.6], [-7.6, 0.7, 10.8], [-7.4, 0.9, 11.0]],
    focus: [3.4, 3.8, 4.2], K: [6, 6, 6], light: LIGHT.WARM, shadow: 16, fogD: [40, 190] },
  { name: 'shot 9 nothing: the still cup, pull back to the room and the street sliding past the window', from: SH.nothing, to: SH.why,
    T: [38.29, 40.0, 42.3, 43.9],
    pos: [[OX - 0.95, 1.12, 0.95], [OX - 0.8, 1.2, 1.2], [OX + 0.9, 1.6, 2.4], [OX + 1.3, 1.7, 2.7]],
    look: [[OX - 1.5, 0.95, 0.25], [OX - 1.48, 1.0, 0.2], [OX - 1.25, 1.35, -1.3], [OX - 1.2, 1.4, -1.6]],
    focus: [0.95, 1.2, 3.6, 4.4], K: [4, 4, 7, 7], light: LIGHT.WARM, ...ROOM },
  { name: 'shot 10 why: ground level, the snail passes the building beside the measuring board', from: SH.why, to: SH.hoses,
    T: [44.15, 46.4, 49.0],
    pos: [w(-11.9, 0.42, 9.6), w(-11.5, 0.42, 9.0), w(-11.3, 0.4, 8.8)],
    look: [w(-10.1, 0.6, 8.7), w(-10.0, 0.62, 8.45), w(-10.1, 0.55, 8.35)],
    focus: [2.0, 1.8, 1.4], K: [5, 5, 4], light: LIGHT.COOL, shadow: 14, fogD: [40, 190] },
  { name: 'shot 11 hoses: look down on the hoses and cables paying out', from: SH.hoses, to: SH.door,
    T: [49.28, 51.2, 53.0],
    pos: [[-0.6, 3.0, 15.2], [-1.4, 3.6, 15.6], [-2.4, 4.3, 15.9]],
    look: [[-4.0, 0.4, 10.6], [-5.0, 0.5, 9.6], [-6.2, 0.6, 8.6]],
    focus: [6.5, 7.5, 8.8], K: [8, 8, 8], light: LIGHT.COOL, shadow: 22, fogD: [40, 190] },
  { name: 'shot 12 door: push toward the ramp and the front door', from: SH.door, to: SH.last,
    T: [53.16, 55.6, 58.3],
    pos: [d(-8.8, 1.9, 16.8), d(-8.3, 1.9, 16.2), d(-7.8, 1.9, 15.6)],
    look: [d(-4.6, 1.3, 12.4), d(-4.5, 1.4, 12.0), d(-4.5, 1.5, 11.6)],
    focus: [6.0, 5.5, 5.0], K: [6, 6, 6], light: LIGHT.COOL, shadow: 18, fogD: [40, 190] },
  { name: 'shot 13 last: high over the street as the turn finishes, down to rest on the banner', from: SH.last, to: SH.end,
    T: [58.5, 60.4, 61.5],
    pos: [[-25, 9, 7], [-24.5, 6, -1.5], [-21.3, 3.1, -3.6]],
    look: [[-6, 6, 0], [-13, 4.2, -4.2], [-16.6, 3.0, -4.5]],
    focus: [20, 13, 4.8], K: [8, 7, 5], light: LIGHT.GOLD, ...SITE },
];

const plan = makeCameraPlan({ cuts: CUTS, dips: DIPS, paths: PATHS });
export const cameraAt = plan.cameraAt;
export const shotIndex = plan.shotIndex;
