// 058 place: THE GUARDED STUDIO, Amsterdam, 1945. A tall canal-house room: the easel by the window, a guard at the
// door, two court witnesses with notebooks; for the July flight, two reporters with flash cameras as well.
// Three visits:
//   s1    (CUT.s1)    the hook: he paints a stroke on the half-done picture; the guard folds his arms on "police"
//   s5    (CUT.s5)    July 1945: wider, the reporters' flashes, the witnesses writing (the picture just begun)
//   back  (CUT.back)  the loop: lands on frame 0's picture (loopBack); the place plays at t - LENGTH
// Local space: floor y = 0, back wall z = BACK, cameras at +z. Han stands right of the easel, three-quarter to us, and
// reaches across to the canvas, so his face shows while he paints. Everything is a pure function of t.
import * as THREE from 'three';
import { MOOD, dir } from '@kit/toy/env.js';
import { makeCast, makeStickman } from '@kit/actor';
import { loopBack } from '@kit/stage/flight.js';
import { placeOn } from '@kit/toy/anchors.js';
import {
  M, G, at, rbox, cyl, lathe, F, paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, signTex, rng, TAU, seg, sm, lerp,
  HAN, GUARD, WITNESS, WITNESS2, REPORTER, REPORTER2, roomShell, canalView, painting, liveCanvas, drawDoctors, drawWindowGirl,
  palette, brush, brushJar, paintPot, paintTube, rag, mahlStick, notebook, pressCamera, bakeliteJar,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const STUDIO = {
  ...MOOD.ROOM, sunDir: dir(-35, 40), sun: '#ffe2b8', sunI: 2.3, top: '#b8b0a8', hor: '#efd8b4', gnd: '#5a4636', envI: 1.0,
  haze: '#d8c4a4', hazeD: 0.004, charTint: '#fff4e0', charShadow: [0.68, 0.64, 0.7], bloom: 0.5, exposure: 0.98, sat: 1.1,
};
const BACK = -3.2;
const EASEL = [-0.25, 0, -1.1], EASEL_YAW = 0.15, EY = 0.55; // (EY: the board's bottom ledge height)
const HAN_AT = [0.55, 0, -0.85], HAN_YAW = -0.15;
const GAZE = [0.15, 1.28, -0.2]; // he looks at the canvas from a point in front of it, so his face stays within ~30 degrees of the lens
const GUARD_AT = [-0.5, 0, -2.6];
const WIT1 = [-1.05, 0, -2.3], WIT2 = [0.32, 0, -2.85];
const REP1 = [-1.0, 0, -1.75], REP2 = [1.35, 0, -2.1];
const LEN = CUT.end;

export function buildStudio() {
  const g = new THREE.Group(), timed = [];
  const room = roomShell({ x0: -3.6, x1: 3.6, back: BACK, front: 5.5, h: 3.6, wall: '#cbbd9c', dado: '#5a3e2a', floor: '#7a5434', windows: [{ x: -2.0, w: 1.7, y0: 1.0, y1: 3.1 }], view: canalView(4), seed: 3 });
  g.add(room.g);
  g.add(at(F.rug(3.0, 2.2, { seed: 5, field: '#6a2e2a', border: '#24344f' }), -0.1, 0.004, -0.6));
  // light through the window
  g.add(F.lightShaft({ from: [-2.85, -1.15, 1.0, 3.1], dirn: [0.45, -0.55, 0.7], len: 4.2, opacity: 0.035 }).translateZ(BACK));

  // ---- the easel and the picture he is painting ----
  const easel = F.easel({ w: 0.86, h: 0.76, bottom: EY, lean: 0.1 });
  at(easel, ...EASEL, EASEL_YAW);
  g.add(easel);
  const live = liveCanvas(0.8, 0.7, drawDoctors);
  const pic = painting(0.8, 0.7, null, { gilt: null, canvas: live.tex });
  pic.position.z = 0.022;
  easel.userData.board.add(pic);
  const board = new THREE.Vector3();
  const onCanvas = (dx, dy) => () => { easel.updateWorldMatrix(true, true); board.set(dx, dy, 0.09); easel.userData.board.localToWorld(board); g.worldToLocal(board); return board.toArray(); };
  // how far the picture is: the hook shows it half done; July shows it just begun
  timed.push((t) => live.setDone(t >= CUT.s5 && t < CUT.s6 ? 0.08 + 0.3 * sm(seg(t, W.painted2 - 0.5, CUT.s6)) : 0.55));
  // pictures on the walls (a Vermeer-style one among them)
  const hang = (x, y, w, h, draw, gilt = true) => room.wall(x, y, painting(w, h, draw, { gilt }), 0.02);
  hang(1.9, 2.35, 0.8, 0.95, drawWindowGirl);
  hang(-0.7, 2.55, 0.6, 0.5, (c, w, h) => { c.fillStyle = '#5a6a7a'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9b48e'; c.fillRect(0, h * 0.6, w, h * 0.4); c.fillStyle = '#e8e2d0'; c.beginPath(); c.arc(w * 0.7, h * 0.3, w * 0.1, 0, TAU); c.fill(); });
  hang(3.0, 1.75, 0.5, 0.65, (c, w, h) => { c.fillStyle = '#3a2a22'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8b07a'; c.beginPath(); c.ellipse(w * 0.5, h * 0.45, w * 0.22, h * 0.26, 0, 0, TAU); c.fill(); });
  // ---- the door at the back, the guard in front of it ----
  const door = new THREE.Group();
  door.add(M(rbox(1.1, 2.3, 0.06, 0.01), F.wood('#5a3a24', 21, 0.5, 0.5), { at: [0, 1.15, 0.03] }));
  for (const y of [0.55, 1.6]) door.add(M(rbox(0.8, 0.7, 0.03, 0.01), F.wood('#6a4a30', 22, 0.5, 0.5), { at: [0, y, 0.07] }));
  door.add(M(new THREE.SphereGeometry(0.04, 12, 8), brass(0.2), { at: [0.42, 1.05, 0.1] }));
  for (const s of [-1, 1]) door.add(M(rbox(0.1, 2.45, 0.1, 0.01), paint('#efe8d8', { roughness: 0.4 }), { at: [s * 0.6, 1.22, 0.05] }));
  door.add(M(rbox(1.3, 0.1, 0.1, 0.01), paint('#efe8d8', { roughness: 0.4 }), { at: [0, 2.45, 0.05] }));
  room.wall(-0.5, 0, door, 0.0);
  // ---- round the room ----
  // the round iron stove with its pipe, a coal scuttle
  const stove = G(M(lathe([[0.001, 0], [0.26, 0], [0.26, 0.08], [0.22, 0.12], [0.24, 0.7], [0.18, 0.82], [0.06, 0.86], [0.06, 1.0]], 24), iron(0.45), { at: [0, 0.12, 0] }),
    M(cyl(0.06, 2.4, 12), iron(0.45), { at: [0, 2.3, 0] }), M(new THREE.TorusGeometry(0.245, 0.02, 8, 24), brass(0.25), { rot: [Math.PI / 2, 0, 0], at: [0, 0.6, 0] }),
    ...[0, 1, 2].map((i) => M(cyl(0.025, 0.12, 8), iron(), { at: [Math.cos(i * 2.1) * 0.18, 0.06, Math.sin(i * 2.1) * 0.18] })),
    M(rbox(0.14, 0.1, 0.02, 0.01), glow('#ff8a3a', 1.6), { at: [0, 0.42, 0.24], cast: false }));
  g.add(at(stove, 2.7, 0, -2.4), at(G(M(cyl(0.14, 0.25, 14, 0.1), iron(0.5), { at: [0, 0.125, 0] }), M(cyl(0.12, 0.04, 14), matte('#1a1a1e', 0.9), { at: [0, 0.24, 0] })), 2.2, 0, -2.1));
  // a work table by the window: the brush jar, paint pots, tubes, a rag, the jar of resin, bottles
  const table = F.smallTable({ w: 1.1, d: 0.55, h: 0.78 });
  at(table, -2.2, 0, -1.4, 0.15);
  g.add(table);
  const TT = table.userData.top;
  const onT = (o, x, z, ry = 0) => { at(o, x, TT, z, ry); table.add(o); return o; };
  onT(brushJar(2), -0.35, 0.05); onT(paintPot('#2f4f8a', 1), -0.12, -0.12); onT(paintPot('#e8b83a', 2), 0.02, -0.15); onT(rag('#d9cfb8', 4), 0.22, 0.08, 0.4);
  for (let i = 0; i < 4; i++) onT(paintTube(['#c44140', '#2f4f8a', '#e8b83a', '#f4f1ea'][i], i), -0.1 + i * 0.07, 0.15, i * 0.5);
  onT(bakeliteJar(0.6), 0.38, -0.12);
  const bot = (c) => G(M(lathe([[0.001, 0], [0.035, 0.002], [0.036, 0.14], [0.012, 0.18], [0.012, 0.22], [0.001, 0.22]]), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.85 })));
  onT(bot('#3a6a3a'), 0.42, 0.14); onT(bot('#6a3a1e'), 0.32, 0.18);
  // a second table, behind Han: the palette knives, a lamp, books
  const side = F.smallTable({ w: 0.8, d: 0.5, h: 0.75, shelf: true });
  at(side, 1.55, 0, -0.55, -0.3);
  g.add(side);
  const lamp = F.bankersLamp({ green: '#2f6a4a' }); at(lamp, -0.2, side.userData.top, -0.05, 0.6); side.add(lamp);
  side.add(at(G(...[0, 1, 2].map((i) => M(rbox(0.26, 0.05, 0.19, 0.006), paint(['#7a2a2a', '#2f4a6a', '#3f5a3a'][i], { roughness: 0.5 }), { at: [0, 0.025 + i * 0.05, 0], rot: [0, i * 0.2, 0] }))), 0.18, side.userData.top, 0.05));
  const lampLight = new THREE.PointLight('#ffd49a', 2.2, 4.5, 2); lampLight.position.set(1.4, 1.25, -0.6); g.add(lampLight);
  // canvases leaning on the wall, a stretcher frame, the coat stand, chairs, a pendant lamp
  for (let i = 0; i < 4; i++) g.add(M(rbox(0.9 - i * 0.1, 1.0 - i * 0.1, 0.04, 0.01), matte(i % 2 ? '#d9cfb8' : '#a8865c', 0.8), { at: [-3.1 + i * 0.04, 0.5 - i * 0.05, -0.5 + i * 0.08], rot: [0, Math.PI / 2, 0.16] }));
  g.add(at(F.coatStand({ coat: '#3a3a44', scarf: '#8a2a2a', hat: '#2a2a30' }), 1.75, 0, -2.75));
  const ch1 = F.sideChair({ seat: 0.46 }); at(ch1, -1.9, 0, -2.6, 0.6); g.add(ch1);
  const ch2 = F.sideChair({ seat: 0.46 }); at(ch2, 2.55, 0, -0.9, -1.1); g.add(ch2);
  const pend = F.pendant({ drop: 0.9 }); at(pend, 0.2, 3.6, -1.2); g.add(pend);
  const pl = new THREE.PointLight('#ffe0b0', 3.0, 6, 2); pl.position.set(0.2, 2.6, -1.2); g.add(pl);
  room.wall(-0.1, 2.85, at(F.wallClock(0.18), 0, 0, 0), 0.01);
  // a low crate by the easel with the spare palette
  const box = G(M(rbox(0.5, 0.3, 0.36, 0.02), F.wood('#9a7048', 12), { at: [0, 0.15, 0] }));
  at(box, -0.95, 0, -0.45, 0.3); g.add(box);
  const pal2 = palette(); placeOn(pal2, box, -0.95, -0.45, { yaw: 0.4 }); g.add(pal2);

  // ---- the people ----
  const cast = makeCast(g, { ground: () => 0 });
  const han = cast.add('han', makeStickman(HAN), { at: HAN_AT, yaw: HAN_YAW, face: 'think' });
  const pal = palette(); g.add(pal);
  cast.attach(pal, -20, han.actor.sockets.handL, { pos: [0.02, -0.02, 0.06], rot: [0.3, 0, 0.2] });
  han.at(-20).carry({ hand: 'L', carry: [0.55, -0.3, 0.55] });
  const br = brush(0.28, '#8a2a22'); g.add(br);
  cast.attach(br, -20, han.actor.sockets.handR, { grip: 'point', pos: [0, 0.02, 0] });
  // hook (and the loop's end): painting, eyes on the canvas; a stroke that lands on "forged"
  han.at(-8).write(onCanvas(0.3, 0.1), { hand: 'R', dur: 8 + CUT.s2 + 0.2 });
  han.at(-8).lookAt(GAZE, { dur: 8 + CUT.s2 + 0.2 });
  // July: painting, a glance to us on "brand new Vermeer"
  han.at(CUT.s5 - 1).write(onCanvas(0.3, 0.16), { hand: 'R', dur: W.brand - CUT.s5 + 0.6 });
  han.at(CUT.s5 - 1).lookAt(GAZE, { dur: W.brand - CUT.s5 + 0.8 });
  han.at(W.brand + 0.1).lookAt([0.5, 1.6, 4.0], { dur: 1.4 }).face('smug');
  han.at(W.reporters + 0.2).write(onCanvas(0.32, 0.08), { hand: 'R', dur: 3 }).lookAt(GAZE, { dur: 3 }).face('think');

  const guard = cast.add('guard', makeStickman(GUARD), { at: GUARD_AT, yaw: 0.3, face: 'stern' });
  guard.at(W.police - 0.3).foldArms();
  guard.at(-20).lookAt(han, { dur: Infinity });
  guard.at(CUT.s5 - 2).foldArms();

  const wit = [[WIT1, 0.55, WITNESS, '#5a2a2a'], [WIT2, 0.2, WITNESS2, '#2f4a6a']].map(([p, yaw, look, col], i) => {
    const r = cast.add('wit' + i, makeStickman(look), { at: p, yaw, face: 'think' });
    const nb = notebook(col); g.add(nb);
    cast.attach(nb, -20, r.actor.sockets.handL, { pos: [0, 0.02, 0.03], rot: [-0.9, 0.3, 0.2] });
    r.at(-20).carry({ hand: 'L', carry: [0.25, -0.42, 0.62] });
    const pen = M(cyl(0.004, 0.12, 6), paint('#1a1a22'), { at: [0, 0.06, 0] }); g.add(pen);
    cast.attach(pen, -20, r.actor.sockets.handR, 'pen');
    const page = [p[0] + Math.sin(yaw) * 0.26 + Math.cos(yaw) * 0.05, 1.05, p[2] + Math.cos(yaw) * 0.26 - Math.sin(yaw) * 0.05]; // (in front of the chest, where the notebook is held)
    r.at(-20).lookAt(han, { dur: Infinity });
    for (let k = 0; k < 14; k++) {
      const t0 = -8 + k * 5.2 + i * 2.1;
      r.at(t0).write(page, { hand: 'R', dur: 1.8 });
    }
    return r;
  });

  // the reporters, July only (each with a press camera, flashing on "reporters")
  const reps = [[REP1, 0.95, REPORTER, W.reporters - 0.05], [REP2, -0.6, REPORTER2, W.reporters + 0.5]].map(([p, yaw, look, tf], i) => {
    const r = cast.add('rep' + i, makeStickman(look), { at: p, yaw, face: 'calm' });
    const cam = pressCamera(); g.add(cam);
    cast.attach(cam, -20, r.actor.sockets.handR, { pos: [0.02, 0.06, 0.05], rot: [-Math.PI / 2, 0, 0] });
    r.at(-20).carry({ hand: 'R', carry: [0.15, 0.1, 0.62] });
    r.at(-20).lookAt(han, { dur: Infinity });
    for (const k of [0, 1.7]) timed.push((t) => { if (t >= CUT.s5 && t < CUT.s6) cam.userData.setFlash(Math.max(0, 1 - Math.abs(t - tf - k) / 0.12) * (t >= tf + k - 0.03 ? 1 : 0.3)); else cam.userData.setFlash(0); });
    return { r, cam };
  });
  // a flash lights the room for a moment
  const flashL = new THREE.PointLight('#f4f8ff', 0, 7, 2); flashL.position.set(0, 2, 0.5); g.add(flashL);
  timed.push((t) => {
    let k = 0;
    if (t >= CUT.s5 && t < CUT.s6) for (const tf of [W.reporters - 0.05, W.reporters + 1.65, W.reporters + 0.5, W.reporters + 2.2]) k = Math.max(k, Math.max(0, 1 - Math.abs(t - tf) / 0.12));
    flashL.intensity = 12 * k;
  });

  // ---- the flights ----
  const shots = [
    // the hook: over his shoulder line, the canvas at three-quarters; a slow push in; the guard at the door behind
    { name: 'studio: he forges a Vermeer in front of police', from: CUT.s1, to: CUT.s2, in: 'cut', mood: STUDIO, shadow: 8, pace: 'push',
      T: [CUT.s1, CUT.s2],
      pos: [[0.47, 1.82, 3.55], [0.45, 1.8, 3.3]],
      look: [[0.0, 1.15, -1.3], [0.0, 1.15, -1.3]],
      fov: [40, 40], focus: [4.4, 4.15], K: 40, band: 0.08 },
    // July 1945: wide from the front, the reporters' flashes, in on the painter
    { name: 'studio: July 1945, the new Vermeer under guard', from: CUT.s5, to: CUT.s6, in: 'whip', mood: STUDIO, shadow: 10, pace: 'push',
      T: [CUT.s5, W.brand, W.reporters, CUT.s6],
      pos: [[0.4, 2.05, 5.4], [0.38, 1.9, 4.5], [0.36, 1.85, 4.2], [0.35, 1.82, 4.0]],
      look: [[-0.05, 1.1, -1.3], [0.05, 1.15, -1.2], [0.0, 1.15, -1.3], [0.0, 1.15, -1.3]],
      fov: [44, 42, 42, 42], focus: [6.2, 5.4, 5.1, 4.9], K: 40, band: 0.08 },
  ];
  shots.push(loopBack(shots[0], CUT.back, CUT.end - 1 / 30, { lead: 1.2, name: 'loop: back to the guarded studio, frame 0' }));
  const labels = [
    ['POLICE GUARD', { at: [GUARD_AT[0], 2.05, GUARD_AT[2]], from: W.police, to: CUT.s2 - 0.05, size: 0.045, rim: '#7ab0ff' }],
    ['JULY 1945', { at: [-0.3, 2.15, -1.0], from: W.july, to: W.brand - 0.1, size: 0.065, rim: '#f6c35a' }],
    ['A NEW "VERMEER"', { at: [-0.3, 2.15, -1.0], from: W.brand, to: W.reporters - 0.1, size: 0.05, rim: '#f6c35a' }],
    ['REPORTERS', { at: [REP1[0] + 0.1, 1.95, REP1[2]], from: W.reporters, to: CUT.s6 - 0.05, size: 0.045 }],
    ['COURT WITNESSES', { at: [WIT2[0] + 0.3, 2.35, WIT2[2]], from: W.witnesses - 0.1, to: CUT.s6 - 0.05, size: 0.045 }],
  ];

  return {
    g, cast, shots, labels,
    update(gt) {
      const t = gt >= CUT.back ? gt - LEN : gt; // the loop shot shows this place just before frame 0
      const july = t >= CUT.s5 && t < CUT.s6;
      for (const { r, cam } of reps) { r.actor.g.visible = july; cam.visible = july; }
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
