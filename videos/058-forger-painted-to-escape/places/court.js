// 058 place: THE COURT, 1946 to 1947. A panelled courtroom with the scientists' table set up in front of the bench.
// One flight (CUT.s6 to CUT.s7), staged in depth:
//   near   the scientists' table: one of his old fakes on a small easel; the scientist cuts a speck of paint from it
//          and lays it on a slide by the microscope ("cut tiny samples")
//   middle Han in the dock on the right
//   far    the judge at the raised bench: "one year, for forgery", and the gavel comes down
// The camera starts low on the scalpel, then rises and pushes past the table to the bench.
// Local space: floor y = 0, back wall z = BACK, cameras at +z. Everything is a pure function of t.
import * as THREE from 'three';
import { MOOD, dir } from '@kit/toy/env.js';
import { makeCast, makeStickman, groundMax, boxGround } from '@kit/actor';
import { puffs } from '@kit/toy/fx.js';
import {
  M, G, at, rbox, cyl, F, paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, signTex, rng, TAU, seg, sm, lerp, lerp3,
  HAN, SCIENTIST, JUDGE, GUARD, WITNESS, roomShell, painting, drawWindowGirl, microscope, scalpel, gavel, soundBlock, bottle,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const COURT = {
  ...MOOD.ROOM, sunDir: dir(-35, 50), sun: '#fff0d8', sunI: 2.2, top: '#a89a8a', hor: '#e8d4b4', gnd: '#4a3a2e', envI: 1.05,
  haze: '#c8b49a', hazeD: 0.004, charTint: '#fff6e8', charShadow: [0.64, 0.62, 0.7], bloom: 0.5, exposure: 1.0, sat: 1.08,
};
const BACK = -3.6;
const TABLE = [-0.1, 0, 0.55], TW = 1.3, TD = 0.6, TH = 0.82;
const SCI = [0.84, 0, 0.62], SCI_YAW = -1.2; // at the table's right end, in front of the picture's face
const EASEL_AT = [0.22, TH, 0.5];
const DAIS = { x: 0, z: -3.0, w: 3.0, d: 1.1, top: 0.6 };
const JUDGE_AT = [0, 0, -3.05];
const DOCK = [1.15, 0, -1.2];

export function buildCourt() {
  const g = new THREE.Group(), timed = [];
  const room = roomShell({ x0: -3.4, x1: 3.4, back: BACK, front: 5, h: 4.2, wall: '#d8c8a8', dado: '#5a3a24', floor: '#6a4a30', windows: [{ x: -2.3, w: 1.2, y0: 1.6, y1: 3.6 }, { x: 2.3, w: 1.2, y0: 1.6, y1: 3.6 }], view: canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#d8e2ea'; c.fillRect(0, 0, w, h); }), seed: 9 });
  g.add(room.g);
  // tall wood panelling behind the bench, a carved crest-less pediment, a clock
  const pan = F.wood('#5a3420', 31, 0.45, 0.5);
  g.add(M(rbox(3.4, 2.6, 0.08, 0.02), pan, { at: [0, 1.3, BACK + 0.05] }));
  for (let i = 0; i < 6; i++) g.add(M(rbox(0.46, 1.9, 0.03, 0.01), F.wood('#6a4028', 32 + i, 0.45, 0.5), { at: [-1.4 + i * 0.56, 1.45, BACK + 0.1] }));
  g.add(M(rbox(3.6, 0.16, 0.16, 0.02), pan, { at: [0, 2.66, BACK + 0.1] }), M(new THREE.CylinderGeometry(0.01, 1.0, 0.5, 3, 1).rotateZ(0).rotateY(Math.PI / 2).scale(1.8, 1, 0.12), pan, { at: [0, 2.98, BACK + 0.1] }));
  room.wall(0, 3.55, at(F.wallClock(0.24), 0, 0, 0), 0.02);
  // the dais and the bench
  g.add(M(rbox(DAIS.w, DAIS.top, DAIS.d, 0.02), pan, { at: [DAIS.x, DAIS.top / 2, DAIS.z] }));
  const bench = new THREE.Group();
  bench.add(M(rbox(2.6, 0.95, 0.12, 0.02), F.wood('#6a3a22', 33, 0.4, 0.5), { at: [0, 0.475, 0] }));
  bench.add(M(rbox(2.8, 0.07, 0.55, 0.02), F.wood('#5a3018', 34, 0.35, 0.5), { at: [0, 0.98, -0.2] }));
  for (let i = 0; i < 4; i++) bench.add(M(rbox(0.5, 0.6, 0.03, 0.01), F.wood('#7a4a2a', 35 + i, 0.4, 0.5), { at: [-0.9 + i * 0.6, 0.48, 0.07] }));
  bench.add(M(rbox(2.84, 0.03, 0.06, 0.008), brass(0.25), { at: [0, 1.02, 0.06] }));
  at(bench, 0, DAIS.top, DAIS.z + 0.48); g.add(bench);
  const BTOP = DAIS.top + 1.015;
  const block = soundBlock(); at(block, 0.3, BTOP, DAIS.z + 0.22); g.add(block);
  g.add(at(F.inkwell(), -0.5, BTOP, DAIS.z + 0.3), at(F.paperStack({ w: 0.26, d: 0.34, h: 0.05, seed: 12 }), -0.15, BTOP, DAIS.z + 0.3, 0.1));
  const jchair = G(M(rbox(0.7, 1.6, 0.12, 0.04), paint('#6a1e22', { roughness: 0.5 }), { at: [0, 0.8, -0.1] }), M(rbox(0.74, 0.08, 0.14, 0.02), brass(0.25), { at: [0, 1.62, -0.1] }));
  at(jchair, JUDGE_AT[0], DAIS.top, JUDGE_AT[2] - 0.32); g.add(jchair);
  // the dock: a low wooden pen with a brass rail
  const dock = new THREE.Group();
  for (const [x, z, w, d] of [[0, 0.45, 1.1, 0.06], [-0.55, 0, 0.06, 0.9], [0.55, 0, 0.06, 0.9]]) dock.add(M(rbox(w, 1.0, d, 0.01), F.wood('#6a4028', 36, 0.45, 0.5), { at: [x, 0.5, z] }));
  dock.add(M(pipe3([[-0.55, 1.05, -0.45], [-0.55, 1.05, 0.45], [0.55, 1.05, 0.45], [0.55, 1.05, -0.45]]), brass(0.2)));
  at(dock, DOCK[0], 0, DOCK[2] + 0.05, -0.9); g.add(dock);
  // the public benches at the left, a lawyer's table at the right back, a flag-less pole, papers
  for (let i = 0; i < 2; i++) {
    const pb = G(M(rbox(1.6, 0.06, 0.4, 0.01), pan, { at: [0, 0.45, 0] }), M(rbox(1.6, 0.5, 0.05, 0.01), pan, { at: [0, 0.75, -0.2] }), M(rbox(0.06, 0.45, 0.38, 0.01), pan, { at: [-0.77, 0.225, 0] }), M(rbox(0.06, 0.45, 0.38, 0.01), pan, { at: [0.77, 0.225, 0] }));
    at(pb, -2.15, 0, -1.0 + i * 1.0, 0.25); g.add(pb);
  }
  const ltable = F.smallTable({ w: 1.2, d: 0.6, h: 0.78, shelf: false }); at(ltable, 2.3, 0, -2.4, -0.3); g.add(ltable);
  ltable.add(at(F.paperStack({ w: 0.24, d: 0.3, h: 0.08, seed: 13 }), -0.2, ltable.userData.top, 0), at(F.bankersLamp({ green: '#2f5a3a' }), 0.35, ltable.userData.top, -0.1, -0.4));
  g.add(at(F.sideChair({ seat: 0.46 }), 2.3, 0, -1.85, Math.PI - 0.3));
  // ---- the scientists' table ----
  const table = F.smallTable({ w: TW, d: TD, h: TH, shelf: true });
  at(table, ...TABLE); g.add(table);
  const mic = microscope(); at(mic, TABLE[0] - 0.38, TH, TABLE[2] + 0.02, 0.4); g.add(mic);
  const slide = M(rbox(0.07, 0.004, 0.025, 0.001), glass('#e6f4f8', 0.75), { cast: false });
  slide.position.set(TABLE[0] + 0.52, TH + 0.003, TABLE[2] + 0.2); g.add(slide);
  g.add(at(bottle('ACETONE', '#3a5a6a'), TABLE[0] - 0.55, TH, TABLE[2] - 0.15), at(F.paperStack({ w: 0.2, d: 0.26, h: 0.03, seed: 14 }), TABLE[0] - 0.05, TH, TABLE[2] - 0.12, -0.2));
  const box = G(M(rbox(0.16, 0.05, 0.1, 0.008), F.wood('#8a5a34', 6), { at: [0, 0.025, 0] }), ...[0, 1, 2, 3].map((i) => M(rbox(0.07, 0.003, 0.025, 0.001), glass('#e6f4f8', 0.6), { at: [0, 0.052, -0.035 + i * 0.024], cast: false })));
  g.add(at(box, TABLE[0] + 0.5, TH, TABLE[2] - 0.15, 0.3));
  // one of his old fakes on a little table easel, turned to the scientist and to us
  const ease = new THREE.Group();
  ease.add(M(rbox(0.05, 0.62, 0.04, 0.01), F.wood('#7a5a3a', 7), { at: [0, 0.31, -0.05], rot: [-0.18, 0, 0] }));
  ease.add(M(rbox(0.5, 0.03, 0.08, 0.01), F.wood('#7a5a3a', 7), { at: [0, 0.03, 0.02] }));
  const fake = painting(0.44, 0.5, (c, w, h) => { c.fillStyle = '#3a2a22'; c.fillRect(0, 0, w, h); c.fillStyle = '#e2b892'; c.beginPath(); c.arc(w * 0.5, h * 0.35, w * 0.12, 0, TAU); c.fill(); c.fillStyle = '#2f4f8a'; c.beginPath(); c.moveTo(w * 0.25, h); c.quadraticCurveTo(w * 0.5, h * 0.42, w * 0.75, h); c.fill(); c.fillStyle = '#e8e2d6'; c.beginPath(); c.arc(w * 0.5, h * 0.3, w * 0.13, Math.PI, TAU); c.fill(); }, { gilt: true });
  fake.position.set(0, 0.3, 0.0); fake.rotation.x = -0.18;
  ease.add(fake);
  at(ease, ...EASEL_AT, 0.65); g.add(ease);
  const faceOf = (x, y) => { const v = new THREE.Vector3(x, y, 0.035); fake.updateWorldMatrix(true, false); fake.localToWorld(v); g.worldToLocal(v); return v; };
  const CUTPT = faceOf(0.12, -0.12);
  // the speck of paint: on the scalpel's tip from the cut, laid on the slide
  const speck = M(new THREE.SphereGeometry(0.006, 8, 6), paint('#2f4f8a'), { cast: false });
  speck.userData.floats = true;
  g.add(speck);
  const sc = scalpel(); g.add(sc);

  // ---- the people ----
  const ground = groundMax(() => 0, boxGround(DAIS));
  const cast = makeCast(g, { ground });
  const sci = cast.add('sci', makeStickman(SCIENTIST), { at: SCI, yaw: SCI_YAW, face: 'think' });
  cast.attach(sc, -20, sci.actor.sockets.handR, 'pen');
  sci.at(-20).reach(() => [CUTPT.x + 0.05, CUTPT.y + 0.01, CUTPT.z + 0.05], { hand: 'R', in: 0.01, hold: 20 + W.samples - 0.1 });
  sci.at(W.samples - 0.1).reach([slide.position.x + 0.02, TH + 0.06, slide.position.z + 0.04], { hand: 'R', hold: 1.0, in: 0.45 });
  sci.at(-20).lookAt([CUTPT.x - 0.1, CUTPT.y + 0.1, CUTPT.z + 0.8], { dur: 20 + W.samples + 0.1 }); // (from in front of the picture: his face stays toward us)
  sci.at(W.samples + 0.2).lookAt([slide.position.x - 0.2, TH + 0.3, slide.position.z + 0.8], { dur: 1.0 });
  sci.at(W.charge - 0.3).lookAt([-0.4, 1.5, 2.6], { dur: 2 }).face('calm');
  // the speck: on the cut until "samples", then carried to the slide
  const S_TIP = [CUTPT.x + 0.006, CUTPT.y, CUTPT.z + 0.008], S_SLIDE = [slide.position.x, TH + 0.009, slide.position.z];
  timed.push((t) => {
    const k = sm(seg(t, W.samples - 0.05, W.samples + 0.45));
    speck.position.set(...lerp3(S_TIP, S_SLIDE, k));
    speck.position.y += 0.05 * Math.sin(Math.PI * k);
    speck.visible = t > W.cut - 0.1;
  });

  const han = cast.add('han', makeStickman(HAN), { at: DOCK, yaw: -0.9, face: 'worried' });
  han.at(-20).lookAt([0.3, 1.95, -0.6], { dur: 20 + W.charge }); // (toward the bench, from a point in front of it)
  han.at(W.dropped - 0.1).face('happy').lookAt([0.3, 1.5, 2.5], { dur: 0.9 });
  han.at(W.y1947 + 0.1).lookAt([0.3, 1.95, -0.6], { dur: 3 }).face('worried');
  han.at(W.forgery + 0.1).face('calm');

  const judge = cast.add('judge', makeStickman(JUDGE), { at: JUDGE_AT, yaw: 0, face: 'stern' });
  const gv = gavel(); g.add(gv);
  cast.attach(gv, -20, judge.actor.sockets.handR, 'tool');
  judge.at(-20).carry({ hand: 'R', carry: [0.35, -0.4, 0.55] });
  judge.at(W.y1947 - 0.2).says(2.4);
  judge.at(W.oneyear - 0.6).hammer([block.position.x - 0.02, BTOP + 0.2, block.position.z - 0.08], { hand: 'R', times: [W.oneyear + 0.02, W.forgery + 0.02], lift: 0.5, after: 0.4 });

  const guard = cast.add('guard', makeStickman(GUARD), { at: [1.85, 0, -1.6], yaw: -0.4, face: 'stern' });
  guard.at(-20).foldArms();
  // two people in the public benches
  const pub = [[-2.17, -1.06, 0.25], [-2.17, -0.06, 0.25]].map(([x, z, yaw], i) => {
    const p = cast.add('pub' + i, makeStickman(i ? WITNESS : { ...WITNESS, costume: { kind: 'suit', jacket: '#5a4a3a', tie: '#2f4a6a' }, hair: 'short', hairColor: '#3a2a20', glasses: false }), { at: [x, 0, z], yaw, face: 'calm' });
    p.at(-20).sit({ seat: 0.48, at: [x, 0, z], yaw });
    p.at(-20).lookAt([0, 1.9, -3.0], { dur: Infinity });
    return p;
  });
  void pub;

  const dust = puffs(); g.add(dust.g);
  for (const tt of [W.oneyear + 0.02, W.forgery + 0.02]) dust.burst(tt, [block.position.x, BTOP + 0.04, block.position.z], { count: 4, size: 0.06, spread: 0.06, life: 0.4, rise: 0.06, color: '#e8dccc', opacity: 0.4, seed: Math.round(tt * 10) });
  timed.push((t) => dust.update(t));

  const shots = [
    { name: 'court: the scientists cut samples; treason dropped; 1947, one year for forgery', from: CUT.s6, to: CUT.s7, in: 'cut', mood: COURT, shadow: 10, pace: 'push',
      T: [CUT.s6, W.samples, W.charge, W.y1947, W.oneyear, CUT.s7],
      pos: [[-0.15, 1.7, 3.45], [-0.12, 1.64, 3.0], [-0.12, 1.85, 2.45], [-0.1, 2.05, 1.55], [-0.05, 2.1, 0.9], [-0.05, 2.1, 0.83]],
      look: [[0.45, 1.12, 0.5], [0.42, 1.1, 0.52], [0.38, 1.4, -1.2], [0.12, 1.8, -2.8], [0.1, 1.82, -2.9], [0.1, 1.82, -2.9]],
      fov: [40, 38, 42, 42, 40, 40], focus: [3.05, 2.55, 3.9, 4.35, 3.8, 3.7], K: 40, band: 0.08 },
  ];
  const labels = [
    ['SAMPLES', { at: [CUTPT.x - 0.12, CUTPT.y + 0.32, CUTPT.z], from: W.samples - 0.05, to: W.charge - 0.2, size: 0.05, rim: '#7ab0ff' }],
    ['TREASON: DROPPED', { at: [DOCK[0] - 0.1, 2.15, DOCK[2]], from: W.dropped - 0.1, to: W.y1947 - 0.05, size: 0.045, icon: 'tick', rim: '#49d67c' }],
    ['1947', { at: [-0.75, 2.45, -2.7], from: W.y1947, to: W.oneyear - 0.1, size: 0.065, rim: '#f6c35a' }],
    ['1 YEAR: FORGERY', { at: [0.0, 2.45, -2.7], from: W.oneyear, to: CUT.s7 - 0.03, size: 0.05, rim: '#ff6b5a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) { for (const f of timed) f(t); cast.update(t); },
  };
}

function pipe3(points) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.05);
  return new THREE.TubeGeometry(curve, 40, 0.02, 8, false);
}
