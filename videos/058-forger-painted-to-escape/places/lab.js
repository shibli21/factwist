// 058 place: THE EXPERTS' LAB, 1945. A museum restoration room. One flight (CUT.s4 to CUT.s5), staged in depth along
// the camera's line, from the front left of the bench:
//   near   a fresh test panel on a slanted rest: the hot needle sinks right in
//   middle the spirit lamp (the needle heated in its flame); the "Vermeer" on a higher rest: the needle stops dead
//   far    the expert behind the bench (facing us), the officer at the back right, who taps the frame and gloats
// The needle is moved as a pure function of t; the expert's hand follows its handle.
// Local space: floor y = 0, back wall z = BACK, cameras at +z.
import * as THREE from 'three';
import { MOOD, dir } from '@kit/toy/env.js';
import { makeCast, makeStickman } from '@kit/actor';
import { puffs } from '@kit/toy/fx.js';
import {
  M, G, at, rbox, cyl, lathe, pipe, F, paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, signTex, rng, TAU, seg, sm, lerp, lerp3,
  EXPERT, OFFICER, roomShell, canalView, painting, drawWindowGirl, spiritLamp, needleTool, swab, bottle, microscope, notebook,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LAB = {
  ...MOOD.ROOM, sunDir: dir(-45, 50), sun: '#fff4e4', sunI: 2.2, top: '#a8b4c0', hor: '#e6e0d4', gnd: '#4a4a4c', envI: 1.1,
  haze: '#c8c8c4', hazeD: 0.004, charTint: '#fbf8f0', charShadow: [0.66, 0.66, 0.74], bloom: 0.5, exposure: 1.0, sat: 1.1,
};
const BACK = -2.8;
const BENCH = [-0.1, 0, -2.2], BW = 1.9, BD = 0.6, BH = 0.86; // the long bench against the back wall
const TABLE = [0.1, 0, -0.2], TH = 0.8; // the small test table in front: the fresh panel and the spirit lamp
const VE = [0.02, 0, -0.88]; // the "Vermeer" on its easel
const EXP_AT = [0.6, 0, -0.38], EXP_YAW = -0.45;
const OFF_AT = [-0.78, 0, -1.6], OFF_YAW = 0.5, OFF_TAP = [-0.58, 0, -0.78];
const GAZE = (x, y) => [x, y, 0.4]; // the expert looks at things from points in front of them (toward us)

export function buildLab() {
  const g = new THREE.Group(), timed = [];
  const room = roomShell({ x0: -3.0, x1: 3.0, back: BACK, front: 5, h: 3.5, wall: '#dcd6c8', dado: '#3e4e5a', floor: '#6a5040', windows: [{ x: -1.5, w: 1.4, y0: 1.1, y1: 3.0 }], view: canalView(7), ceiling: '#efece4', seed: 5 });
  g.add(room.g);
  g.add(F.lightShaft({ from: [-2.2, -0.8, 1.1, 3.0], dirn: [0.45, -0.6, 0.65], len: 3.8, opacity: 0.03 }).translateZ(BACK));

  // ---- the long bench at the back (bottles, the microscope, a magnifier, notes) ----
  const bench = new THREE.Group();
  bench.add(M(rbox(BW, 0.05, BD, 0.012), paint('#2a3a40', { roughness: 0.3 }), { at: [0, BH - 0.025, 0] }));
  bench.add(M(rbox(BW + 0.02, 0.012, BD + 0.02, 0.004), brass(0.3), { at: [0, BH - 0.056, 0] }));
  for (const s of [-1, 1]) bench.add(M(rbox(0.5, BH - 0.06, BD - 0.06, 0.02), paint('#d8d2c2', { roughness: 0.4 }), { at: [s * (BW / 2 - 0.28), (BH - 0.06) / 2, 0] }));
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) bench.add(M(rbox(0.12, 0.02, 0.02, 0.005), brass(0.25), { at: [s * (BW / 2 - 0.28), 0.18 + i * 0.24, BD / 2 - 0.02] }));
  at(bench, ...BENCH); g.add(bench);
  g.add(at(bottle('ALCOHOL'), BENCH[0] - 0.7, BH, BENCH[2] + 0.1), at(bottle('SPIRIT', '#3a5a3a'), BENCH[0] - 0.55, BH, BENCH[2] - 0.05), at(bottle('OIL', '#8a6a2a'), BENCH[0] - 0.42, BH, BENCH[2] + 0.12));
  g.add(at(microscope(), BENCH[0] + 0.55, BH, BENCH[2], -0.3));
  const mag = G(M(new THREE.TorusGeometry(0.06, 0.008, 8, 24), brass(0.2)), M(new THREE.CircleGeometry(0.058, 24), glass('#e6f4f8', 0.35), { cast: false }), M(cyl(0.01, 0.14, 8), F.wood('#3a2418', 2), { at: [0, -0.13, 0] }));
  mag.rotation.set(-Math.PI / 2 + 0.05, 0, 0.7); mag.position.set(BENCH[0] + 0.1, BH + 0.012, BENCH[2] + 0.1); g.add(mag);
  const pad = F.paperStack({ w: 0.2, d: 0.28, h: 0.03, seed: 11 }); at(pad, BENCH[0] - 0.15, BH, BENCH[2] + 0.05, 0.2); g.add(pad);
  // ---- the "Vermeer" on its easel ----
  const easelV = F.easel({ w: 0.6, h: 0.68, bottom: 0.78, lean: 0.08 });
  at(easelV, ...VE, 0.12); g.add(easelV);
  const verm = painting(0.5, 0.58, drawWindowGirl, { gilt: true });
  verm.position.z = 0.03;
  easelV.userData.board.add(verm);
  const facePt = (obj, x, y, z = 0.04) => { const v = new THREE.Vector3(x, y, z); obj.updateWorldMatrix(true, false); obj.localToWorld(v); g.worldToLocal(v); return v; };
  // ---- the test table: the fresh panel on a little stand, the spirit lamp, a jar of swabs ----
  const table = F.smallTable({ w: 0.5, d: 0.42, h: TH, shelf: true });
  at(table, ...TABLE); g.add(table);
  const stand = new THREE.Group();
  stand.add(M(rbox(0.05, 0.32, 0.04, 0.01), F.wood('#7a5a3a', 7), { at: [0, 0.16, -0.05], rot: [-0.16, 0, 0] }), M(rbox(0.36, 0.03, 0.08, 0.01), F.wood('#7a5a3a', 7), { at: [0, 0.015, 0.02] }));
  const fresh = new THREE.Group();
  fresh.add(M(rbox(0.32, 0.26, 0.02, 0.006), F.wood('#c8a070', 3), { at: [0, 0, 0.01] }));
  fresh.add(M(new THREE.PlaneGeometry(0.28, 0.22), new THREE.MeshPhysicalMaterial({ map: canvasTex(256, 200, (c, w, h) => { c.fillStyle = '#8a2a22'; c.fillRect(0, 0, w, h * 0.5); c.fillStyle = '#2f4f8a'; c.fillRect(0, h * 0.5, w, h * 0.5); c.fillStyle = '#e8b83a'; c.fillRect(w * 0.5, 0, w * 0.5, h * 0.5); c.fillStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < 30; i++) c.fillRect(i * 9, (i * 37) % h, 30, 3); }), roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.02 }), { at: [0, 0, 0.021], cast: false }));
  fresh.position.set(0, 0.17, 0.0); fresh.rotation.x = -0.16;
  stand.add(fresh);
  at(stand, TABLE[0] + 0.08, TH, TABLE[2] + 0.06, 0.6); g.add(stand);
  const lamp = spiritLamp(); at(lamp, TABLE[0] - 0.12, TH, TABLE[2] - 0.1); g.add(lamp);
  const FLAME = [TABLE[0] - 0.12, TH + 0.165, TABLE[2] - 0.1];
  const jar = G(M(cyl(0.04, 0.1, 16), glass('#e8f0f2', 0.4), { at: [0, 0.05, 0], cast: false }));
  for (let i = 0; i < 6; i++) { const sw0 = swab(0.14); sw0.rotation.set((i - 2.5) * 0.08, 0, (i % 3 - 1) * 0.1); sw0.position.set((i - 2.5) * 0.008, 0.01, 0); jar.add(sw0); }
  g.add(at(jar, TABLE[0] - 0.16, TH, TABLE[2] + 0.12));
  g.add(at(bottle('ALCOHOL'), TABLE[0] - 0.2, TH, TABLE[2] - 0.0));
  const S1 = facePt(fresh, 0.04, 0.03, 0.022), S2 = facePt(verm, 0.1, -0.04, 0.031);
  const CORNER = facePt(fresh, 0.1, -0.08, 0.03);
  const FQ = fresh.getWorldQuaternion(new THREE.Quaternion());
  const N1 = new THREE.Vector3(0, 0, 1).applyQuaternion(FQ).normalize();
  // the needle: posed as a pure function of t; it glows after the flame; the expert's right hand follows its handle
  const needle = needleTool(0.2); needle.userData.floats = needle.userData.carried = true; g.add(needle); // (in the expert's hand)
  const UP = new THREE.Vector3(0, 1, 0);
  const D1 = new THREE.Vector3(-0.8, -0.12, -0.45).normalize(); // into the fresh panel, from the front right
  const D2 = new THREE.Vector3(-0.6, -0.1, -0.8).normalize(); // into the "Vermeer"
  const HEAT_D = new THREE.Vector3(-0.85, -0.35, 0.3).normalize();
  const P_REST = new THREE.Vector3(EXP_AT[0] - 0.2, 1.08, EXP_AT[2] + 0.32);
  const tipAt = (S, gap, D) => new THREE.Vector3().copy(S).addScaledVector(D, -gap);
  const baseFor = (tip, D) => new THREE.Vector3().copy(tip).addScaledVector(D, -0.2);
  const F_HEAT = baseFor(new THREE.Vector3(...FLAME), HEAT_D);
  const T_HEAT0 = W.pushed - 0.3, T_HEAT1 = W.needle + 0.25;
  const FR0 = W.fresh - 0.1, FR1 = W.sinks - 0.25, FR2 = W.rightin + 0.15, FR3 = W.thisone - 0.25;
  const VM0 = W.thisone + 0.05, VM1 = W.didnt - 0.05;
  const keys = [
    [-20, P_REST, UP], [T_HEAT0 - 0.45, P_REST, UP], [T_HEAT0, F_HEAT, HEAT_D], [T_HEAT1, F_HEAT, HEAT_D],
    [FR0, baseFor(tipAt(S1, 0.06, D1), D1), D1], [FR1, baseFor(tipAt(S1, 0.0, D1), D1), D1], [FR2, baseFor(tipAt(S1, -0.03, D1), D1), D1],
    [FR3, baseFor(tipAt(S1, 0.08, D1), D1), D1],
    [VM0, baseFor(tipAt(S2, 0.07, D2), D2), D2], [VM1, baseFor(tipAt(S2, 0.0, D2), D2), D2], [VM1 + 0.12, baseFor(tipAt(S2, 0.012, D2), D2), D2], [VM1 + 0.28, baseFor(tipAt(S2, 0.0, D2), D2), D2],
    [W.tapped - 0.2, baseFor(tipAt(S2, 0.09, D2), D2), D2], [W.tapped + 0.5, P_REST, UP],
  ];
  const _b = new THREE.Vector3(), _d = new THREE.Vector3(), _q = new THREE.Quaternion();
  const poseNeedle = (t) => {
    let i = 0;
    while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
    const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
    const k = b === a ? 0 : sm(seg(t, a[0], b[0]));
    _b.copy(a[1]).lerp(b[1], k);
    _d.copy(a[2]).lerp(b[2], k).normalize();
    return [_b, _d];
  };
  const handle = (t) => { const [b, d] = poseNeedle(t); return [b.x + d.x * 0.05, b.y + d.y * 0.05, b.z + d.z * 0.05]; };
  timed.push((t) => {
    const [b, d] = poseNeedle(t);
    needle.position.copy(b);
    needle.quaternion.copy(_q.setFromUnitVectors(UP, d));
    needle.userData.setHeat(sm(seg(t, T_HEAT0 + 0.2, T_HEAT1 - 0.1)) * (1 - 0.6 * sm(seg(t, FR3, W.tapped))));
  });
  // a dark dimple where the hot needle went into the fresh paint; a spark where it stopped on the "Vermeer"
  const dimple = M(new THREE.CircleGeometry(0.012, 16), new THREE.MeshBasicMaterial({ color: '#2a0a06', transparent: true, opacity: 0 }), { cast: false });
  dimple.position.copy(S1).addScaledVector(N1, 0.002);
  dimple.quaternion.copy(FQ); dimple.userData.floats = true;
  g.add(dimple);
  timed.push((t) => { dimple.material.opacity = 0.85 * sm(seg(t, FR1, FR1 + 0.3)); });
  const fx = puffs(); g.add(fx.g);
  fx.burst(VM1, S2.toArray(), { count: 5, size: 0.04, spread: 0.03, life: 0.35, rise: 0.04, color: '#ffe0b0', opacity: 0.7, seed: 4, flash: 0.1, flashColor: '#ffd080' });
  fx.burst(FR1 + 0.1, S1.toArray(), { count: 4, size: 0.035, spread: 0.02, life: 0.6, rise: 0.12, color: '#e8e0d8', opacity: 0.45, seed: 7 });
  timed.push((t) => fx.update(t));
  const sw = swab(0.16); g.add(sw);
  const lampLight = new THREE.PointLight('#ffb860', 0.6, 1.2, 2); lampLight.position.set(...FLAME); g.add(lampLight);

  // ---- round the room: glass cabinets of bottles, a picture rack, a sink, a lamp ----
  const cabinet = (x, z, ry) => {
    const c = new THREE.Group();
    c.add(M(rbox(1.0, 2.0, 0.42, 0.02), paint('#e2dccc', { roughness: 0.4 }), { at: [0, 1.0, 0] }));
    c.add(M(new THREE.PlaneGeometry(0.86, 1.1), glass('#dceaee', 0.3), { at: [0, 1.35, 0.215], cast: false }));
    const r = rng(Math.round(x * 10 + 50));
    for (const y of [0.92, 1.3, 1.68]) {
      c.add(M(rbox(0.9, 0.02, 0.36, 0.004), paint('#c8c2b2'), { at: [0, y, 0] }));
      for (let i = 0; i < 7; i++) { const b = bottle('', ['#6a3a1e', '#3a5a3a', '#2f4a6a', '#8a6a2a'][Math.floor(r() * 4)]); b.scale.setScalar(0.7 + r() * 0.3); b.position.set(-0.38 + i * 0.125, y + 0.01, (r() - 0.5) * 0.15); c.add(b); }
    }
    for (const s of [-1, 1]) c.add(M(cyl(0.012, 0.08, 8), brass(0.2), { at: [s * 0.04, 1.0, 0.23] }));
    at(c, x, 0, z, ry); g.add(c);
  };
  cabinet(1.5, BACK + 0.25, 0); cabinet(2.65, BACK + 0.25, 0); cabinet(-2.7, -0.8, Math.PI / 2);
  // a rack of canvases waiting, a sink with a tap, a stool, a pendant lamp, an easel with a covered picture
  for (let i = 0; i < 4; i++) g.add(M(rbox(0.7 - i * 0.06, 0.85 - i * 0.08, 0.04, 0.01), matte(i % 2 ? '#d9cfb8' : '#8a6a44', 0.8), { at: [-2.75 + i * 0.07, 0.42 - i * 0.04, -2.3 + i * 0.03], rot: [0, Math.PI / 2, 0.16] }));
  const sink = G(M(rbox(0.7, 0.85, 0.5, 0.02), paint('#d8d2c2', { roughness: 0.4 }), { at: [0, 0.425, 0] }), M(rbox(0.6, 0.12, 0.4, 0.03), paint('#f4f2ec'), { at: [0, 0.86, 0] }), M(pipe([[0, 0.86, -0.22], [0, 1.15, -0.22], [0, 1.18, -0.08]], 0.015, 8, 12), brass(0.2)));
  g.add(at(sink, 2.55, 0, -0.9, -Math.PI / 2));
  const stool = G(M(cyl(0.18, 0.05, 20), F.wood('#9a6a3c', 5), { at: [0, 0.62, 0] }), ...[0, 1, 2].map((i) => M(cyl(0.016, 0.62, 8), steel(0.3), { at: [Math.cos(i * 2.1) * 0.13, 0.31, Math.sin(i * 2.1) * 0.13] })));
  g.add(at(stool, -1.2, 0, -0.9));
  const easel = F.easel({ w: 0.9, h: 0.8, bottom: 0.6 }); at(easel, -2.0, 0, -1.9, 0.5); g.add(easel);
  easel.userData.board.add(M(new THREE.PlaneGeometry(0.85, 0.78), new THREE.MeshStandardMaterial({ color: '#e8e2d4', roughness: 0.95, side: THREE.DoubleSide }), { at: [0, 0, 0.03] }));
  const pend = F.pendant({ drop: 0.95 }); at(pend, 0.1, 3.5, -0.4); g.add(pend);
  const pl = new THREE.PointLight('#fff2dc', 3.0, 5.5, 2); pl.position.set(0.1, 2.4, -0.3); g.add(pl);
  room.wall(-0.1, 2.5, at(F.wallClock(0.2), 0, 0, 0), 0.01);
  room.wall(0.6, 2.1, painting(0.55, 0.42, (c, w, h) => { c.fillStyle = '#5a6a4a'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9b47e'; c.fillRect(0, h * 0.62, w, h); c.fillStyle = '#e8e2d0'; c.beginPath(); c.arc(w * 0.25, h * 0.3, w * 0.07, 0, TAU); c.fill(); }), 0.02);

  // ---- the people ----
  const cast = makeCast(g, { ground: () => 0 });
  const ex = cast.add('expert', makeStickman(EXPERT), { at: EXP_AT, yaw: EXP_YAW, face: 'calm' });
  ex.at(-20).reach(handle, { hand: 'R', in: 0.01 });
  cast.attach(sw, -20, ex.actor.sockets.handL, 'pen');
  ex.at(-20).carry({ hand: 'L', carry: [0.5, -0.55, 0.45] });
  ex.at(W.dabbed - 0.25).reach(CORNER.toArray(), { hand: 'L', hold: 0.75, in: 0.3 });
  ex.at(-20).lookAt([0.0, 1.6, 2.5], { dur: 20 + W.dabbed - 0.4 });
  ex.at(W.and - 0.1).says(0.95);
  ex.at(W.old - 0.1).says(1.35);
  ex.at(W.dabbed - 0.3).lookAt(GAZE(CORNER.x, CORNER.y), { dur: W.alcohol - W.dabbed + 0.8 });
  ex.at(T_HEAT0 - 0.3).lookAt(GAZE(FLAME[0], FLAME[1]), { dur: T_HEAT1 - T_HEAT0 + 0.3 });
  ex.at(FR0 - 0.2).lookAt(GAZE(S1.x, S1.y), { dur: FR3 - FR0 + 0.2 }).face('think');
  ex.at(VM0 - 0.2).lookAt(GAZE(S2.x, S2.y), { dur: 1.2 });
  ex.at(W.didnt - 0.05).face('wide');
  ex.at(W.didnt + 0.6).lookAt([0.0, 1.6, 2.5], { dur: 3 }).face('worried');

  const off = cast.add('officer', makeStickman(OFFICER), { at: OFF_AT, yaw: OFF_YAW, face: 'stern' });
  off.at(-20).foldArms({ dur: 20 + W.didnt });
  off.at(-20).lookAt([0.1, 1.2, 0.2], { dur: 20 + W.tapped - 0.2 });
  off.at(W.didnt + 0.1).walkTo(OFF_TAP, { speed: 1.5, yaw: 0.5 });
  const FRAME_PT = facePt(verm, -0.27, 0.31, 0.04);
  off.at(W.tapped - 0.3).tap(FRAME_PT.toArray(), [W.tapped + 0.05, W.frame + 0.05], { hand: 'L' });
  off.at(W.tapped + 0.2).lookAt([-0.4, 1.6, 2.4], { dur: 6 }).face('smug');
  off.at(W.three - 0.05).says(1.5);

  const shots = [
    { name: 'lab: the needle test; it sinks into fresh paint, stops on the "Vermeer"; the officer gloats', from: CUT.s4, to: CUT.s5, in: 'cut', mood: LAB, shadow: 8, pace: 'push',
      T: [CUT.s4, W.hard, W.alcohol, W.needle, W.sinks, W.didnt, W.tapped + 0.4, W.three + 0.4, CUT.s5],
      pos: [[-0.6, 1.75, 2.95], [-0.52, 1.72, 2.65], [-0.08, 1.62, 2.0], [-0.06, 1.58, 1.85], [0.04, 1.52, 1.7], [-0.22, 1.56, 1.8], [-0.5, 1.7, 2.35], [-0.5, 1.72, 2.48], [-0.5, 1.72, 2.5]],
      look: [[0.05, 1.05, -0.6], [0.05, 1.05, -0.6], [0.25, 1.08, -0.35], [0.2, 1.08, -0.3], [0.25, 1.05, -0.25], [0.12, 1.15, -0.75], [-0.2, 1.2, -1.0], [-0.25, 1.25, -1.1], [-0.25, 1.25, -1.1]],
      fov: [40, 40, 40, 40, 38, 38, 40, 40, 40], focus: [3.75, 3.4, 2.4, 2.25, 2.0, 2.6, 3.4, 3.6, 3.65], K: 40, band: 0.07 },
  ];
  const labels = [
    ['OLD PAINT: ROCK HARD', { at: [VE[0], 1.75, VE[2]], from: W.rock, to: W.dabbed - 0.1, size: 0.045, rim: '#f6c35a' }],
    ['ALCOHOL', { at: [CORNER.x - 0.1, CORNER.y + 0.3, CORNER.z], from: W.alcohol, to: W.pushed, size: 0.045 }],
    ['HOT NEEDLE', { at: [FLAME[0] - 0.1, FLAME[1] + 0.3, FLAME[2]], from: W.hot - 0.05, to: W.fresh - 0.1, size: 0.05, rim: '#ff8a3a' }],
    ['FRESH: SINKS IN', { at: [S1.x - 0.05, S1.y + 0.28, S1.z], from: W.sinks, to: W.thisone - 0.1, size: 0.045, icon: 'tick', rim: '#49d67c' }],
    ['THIS ONE: STOPS', { at: [S2.x - 0.1, S2.y + 0.42, S2.z], from: W.didnt, to: W.tapped, size: 0.045, icon: 'x', rim: '#ff6b5a' }],
    ['"300 YEARS OLD"', { at: [OFF_TAP[0], 2.05, OFF_TAP[2]], from: W.three, to: CUT.s5 - 0.03, size: 0.05, rim: '#f6c35a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) { for (const f of timed) f(t); cast.update(t); },
  };
}
