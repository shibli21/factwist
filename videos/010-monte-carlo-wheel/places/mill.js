// 010 place: a YORKSHIRE textile MILL, in daylight. One flight (CUT.s2 to s3):
//   Jagger checks a spinning frame and shakes his head on "no gambler"; the camera sweeps the frames and the workers on
//   "machines", rises to the YORKSHIRE MILL board, then follows him to the big flywheel, which wobbles as it turns:
//   he points at the wobble on "no spinning wheel is perfect".
// Local space: floor y = 0, back wall (brick, tall windows) at z = -5, the camera side is +z. Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, glass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, band, scatter, tufts, plankTex, signTex, drum, crate, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, glint, puffs } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ZB = -5, X0 = -8, X1 = 7;
const FLY = { x: 2.9, y: 1.55, z: -0.7, r: 1.25 }; // the flywheel

function brickTex() {
  return canvasTex(512, 512, (c, w, h) => {
    const r = rng(17);
    c.fillStyle = '#c9b89a'; c.fillRect(0, 0, w, h);
    const bh = 32, bw = 96;
    for (let y = 0; y < h; y += bh) for (let x = -(y / bh % 2) * bw / 2; x < w; x += bw) {
      const v = r();
      c.fillStyle = `rgb(${150 + v * 40},${70 + v * 22},${52 + v * 16})`;
      c.fillRect(x + 3, y + 3, bw - 6, bh - 6);
    }
  }, { repeat: [8, 3] });
}
function burlap() {
  return canvasTex(128, 128, (c, w, h) => {
    c.fillStyle = '#c8b48a'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(120,96,60,0.35)'; c.lineWidth = 2;
    for (let i = 0; i < w; i += 6) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); }
    c.fillStyle = '#7a3530'; c.fillRect(20, 50, 88, 16);
  });
}
// a spinning frame: an iron bed with a row of spindles and cotton bobbins, a roller beam and its threads
function spinningFrame(len = 6, seed = 1) {
  const g = new THREE.Group(), n = Math.floor(len / 0.22);
  const ironM = paint('#3a4a5a', { roughness: 0.35 });
  g.add(M(rbox(len, 0.12, 0.7, 0.03), ironM, { at: [0, 0.82, 0] }), M(rbox(len, 0.08, 0.5, 0.02), ironM, { at: [0, 1.55, -0.05] }));
  for (const x of [-len / 2 + 0.2, 0, len / 2 - 0.2]) g.add(M(rbox(0.14, 1.6, 0.6, 0.03), ironM, { at: [x, 0.8, 0] }), M(cyl(0.12, 0.05, 16), brass(0.25), { at: [x, 1.2, 0.31], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(cyl(0.05, len, 16), steel(0.2), { at: [0, 1.66, 0.12], rot: [0, 0, Math.PI / 2] }));
  g.add(scatter(cyl(0.012, 0.46, 6), steel(0.25), n, (i, d) => d.position.set(-len / 2 + 0.2 + i * 0.22, 1.08, 0.18)));
  g.add(scatter(lathe([[0.012, 0], [0.06, 0.03], [0.07, 0.16], [0.05, 0.24], [0.014, 0.27]], 14), matte('#f4efe4', 0.7), n, (i, d) => d.position.set(-len / 2 + 0.2 + i * 0.22, 0.98, 0.18)));
  g.add(scatter(cyl(0.003, 0.4, 4), matte('#f6f2ea', 0.6), n, (i, d) => { d.position.set(-len / 2 + 0.2 + i * 0.22, 1.43, 0.15); d.rotation.x = 0.1; }, { cast: false }));
  // a gear train at the end
  for (const [r0, y, z] of [[0.28, 1.25, 0.36], [0.15, 0.95, 0.38]]) {
    const ge = new THREE.Group();
    ge.add(M(cyl(r0, 0.05, 24), brass(0.25), { rot: [Math.PI / 2, 0, 0] }));
    ge.add(scatter(new THREE.BoxGeometry(0.05, 0.05, 0.05), brass(0.25), Math.round(r0 * 60), (i, d) => { const a = (i / Math.round(r0 * 60)) * 6.283; d.position.set(Math.cos(a) * r0, Math.sin(a) * r0, 0); d.rotation.z = a; }));
    ge.position.set(len / 2 + 0.05, y, z);
    ge.userData.r = r0;
    g.add(ge);
    (g.userData.gears ||= []).push(ge);
  }
  return g;
}
// the big flywheel on its A-frame: axle along z, iron rim and six spokes, brass hub
function flywheel(r) {
  const g = new THREE.Group(), wheel = new THREE.Group();
  const rimM = paint('#8a2e26', { roughness: 0.3 });
  wheel.add(M(new THREE.TorusGeometry(r, 0.09, 12, 64), rimM), M(new THREE.TorusGeometry(r - 0.1, 0.03, 8, 64), brass(0.2)));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; wheel.add(M(cyl(0.035, r - 0.05, 8), rimM, { at: [Math.cos(a) * r / 2, Math.sin(a) * r / 2, 0], rot: [0, 0, a - Math.PI / 2] })); }
  wheel.add(M(cyl(0.16, 0.24, 24), brass(0.15), { rot: [Math.PI / 2, 0, 0] }), M(new THREE.SphereGeometry(0.07, 14, 10), brass(0.1), { at: [0, 0, 0.14] }));
  // a white chalk mark on the rim, so the wobble reads
  wheel.add(M(rbox(0.06, 0.2, 0.2, 0.01), matte('#f4efe4', 0.6), { at: [r, 0, 0] }));
  g.add(wheel);
  const fr = paint('#3a4a5a', { roughness: 0.35 });
  for (const z of [-0.32, 0.32]) for (const s of [-1, 1]) g.add(M(rbox(0.12, r * 1.75, 0.12, 0.03), fr, { at: [s * 0.45, -r * 0.42, z], rot: [0, 0, s * 0.35] }));
  g.add(M(cyl(0.05, 0.8, 12), steel(0.2), { rot: [Math.PI / 2, 0, 0] }));
  g.add(M(rbox(1.6, 0.14, 0.9, 0.03), fr, { at: [0, -r * 1.22, 0] }));
  g.userData.wheel = wheel;
  return g;
}

export function buildMill() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const box = (x0, x1, y0, y1, z0, z1, mat) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  // floor of worn planks, walls of brick with tall windows
  g.add(M(new THREE.PlaneGeometry(X1 - X0, 14), mapped(plankTex('#9a7a56', 4, 8, [6, 6]), 0.6), { rot: [-Math.PI / 2, 0, 0], at: [(X0 + X1) / 2, 0, 2], cast: false }));
  const brick = mapped(brickTex(), 0.85);
  g.add(box(X0, X1, 0, 6, ZB - 0.3, ZB, brick), box(X0 - 0.3, X0, 0, 6, ZB, 8, brick));
  for (const x of [-5.5, -2.5, 0.5, 3.5]) {
    g.add(M(new THREE.PlaneGeometry(1.4, 2.8), glow('#f6ecd0', 1.1), { at: [x, 3.3, ZB + 0.01], cast: false }));
    g.add(box(x - 0.78, x + 0.78, 1.82, 1.92, ZB, ZB + 0.18, matte('#b9a98a', 0.8)));
    for (const xx of [-0.7, 0, 0.7]) g.add(box(x + xx - 0.03, x + xx + 0.03, 1.9, 4.7, ZB, ZB + 0.06, iron(0.5)));
    for (const yy of [2.6, 3.3, 4.0, 4.7]) g.add(box(x - 0.7, x + 0.7, yy - 0.025, yy + 0.025, ZB, ZB + 0.06, iron(0.5)));
  }
  const board = M(new THREE.PlaneGeometry(3.4, 0.8), mapped(signTex(['YORKSHIRE MILL'], { w: 1024, h: 240, bg: '#1d3a2c', fg: '#f2d27a', border: '#f2d27a' }), 0.5), { at: [1.0, 4.6, ZB + 0.06], cast: false });
  g.add(board);
  // cast iron columns, an overhead line shaft with pulleys and belts down to the frames and the flywheel
  for (const x of [-6.5, -3.4, -0.3, 4.9]) for (const z of [-3.9, 1.2]) g.add(at(G(M(cyl(0.1, 4.6, 12), paint('#3a4a5a', { roughness: 0.4 }), { at: [0, 2.3, 0] }), M(cyl(0.2, 0.1, 16), paint('#3a4a5a'), { at: [0, 0.05, 0] }), M(cyl(0.18, 0.12, 16), brass(0.3), { at: [0, 4.55, 0] })), x, 0, z));
  g.add(M(cyl(0.06, X1 - X0, 12), steel(0.2), { at: [(X0 + X1) / 2, 4.3, -1.5], rot: [0, 0, Math.PI / 2] }));
  const pulleys = [];
  for (const x of [-4.5, -1.6, FLY.x]) { const p = M(cyl(0.3, 0.16, 24), paint('#8a2e26'), { at: [x, 4.3, -1.5], rot: [0, 0, Math.PI / 2] }); g.add(p); pulleys.push(p); }
  const belt = matte('#5a3a26', 0.7);
  for (const [x, y, z] of [[-4.5, 1.25, -1.5], [-1.6, 1.25, -3.2]]) g.add(M(pipe([[x, 4.3, -1.5], [x, (4.3 + y) / 2, (z - 1.5) / 2], [x, y, z]], 0.03, 6, 8), belt, { cast: false }));
  g.add(M(pipe([[FLY.x, 4.3, -1.5], [FLY.x + FLY.r * 0.4, 3.0, -1.1], [FLY.x + FLY.r * 0.98, FLY.y + 0.3, FLY.z]], 0.04, 6, 10), belt, { cast: false }));
  // two spinning frames, and the flywheel
  const frames = [spinningFrame(6.4, 1), spinningFrame(6.4, 2)];
  at(frames[0], -2.4, 0, -1.5); at(frames[1], -2.8, 0, -3.2);
  g.add(...frames);
  const fw = flywheel(FLY.r);
  fw.position.set(FLY.x, FLY.y, FLY.z);
  g.add(fw);
  // dressing: bales, baskets of bobbins, a workbench, drums, crates, an oil can, sacks, a clock, a lamp
  const bale = mapped(burlap(), 0.9);
  for (const [x, y, z, ry] of [[-6.6, 0.4, 1.6, 0.1], [-6.5, 1.2, 1.5, -0.1], [-5.5, 0.4, 2.2, 0.3], [5.8, 0.4, -3.6, 0.2]]) g.add(M(rbox(1.0, 0.8, 0.8, 0.12), bale, { at: [x, y, z], rot: [0, ry, 0] }));
  for (const [x, z] of [[-4.8, 1.6], [-0.4, 1.9], [5.6, 1.6]]) {
    const bk = G(M(cyl(0.3, 0.45, 18, 0.25), matte('#a8803e', 0.8), { at: [0, 0.22, 0] }));
    bk.add(scatter(lathe([[0.012, 0], [0.05, 0.02], [0.055, 0.12], [0.012, 0.14]], 10), matte('#f4efe4', 0.7), 9, (i, d) => { d.position.set(((i % 3) - 1) * 0.12, 0.42, (Math.floor(i / 3) - 1) * 0.12); d.rotation.set(1.3, i, 0); }));
    g.add(at(bk, x, 0, z));
  }
  const bench = G(M(rbox(2.0, 0.08, 0.7, 0.02), F.wood('#8a6a44', 501), { at: [0, 0.9, 0] }));
  for (const x of [-0.9, 0.9]) for (const z of [-0.28, 0.28]) bench.add(M(rbox(0.08, 0.9, 0.08, 0.01), F.wood('#6a4a2c', 502), { at: [x, 0.45, z] }));
  bench.add(M(rbox(0.2, 0.14, 0.12, 0.02), paint('#2f4a6a'), { at: [-0.7, 1.01, 0.1] }), M(cyl(0.07, 0.2, 12), paint('#c44140'), { at: [0.5, 1.04, 0.0] }), M(pipe([[0.5, 1.14, 0], [0.62, 1.2, 0.0], [0.7, 1.16, 0]], 0.012, 6, 8), brass(0.2)));
  bench.add(M(rbox(0.4, 0.03, 0.06, 0.01), steel(0.3), { at: [0, 0.96, 0.15] }), M(rbox(0.3, 0.02, 0.2, 0.01), matte('#efe6cf', 0.8), { at: [0.1, 0.95, -0.1], rot: [0, 0.3, 0] }));
  g.add(at(bench, 5.2, 0, -1.8, -0.3));
  g.add(at(drum('#2f6a8a', 0.9, 0.3), 6.1, 0, 0.4), at(drum('#c44140', 0.9, 0.3), 6.4, 0, 1.0), at(crate(0.7, 8, '#a9855a'), -6.0, 0, -0.6, 0.2), at(crate(0.6, 9, '#a9855a'), -6.0, 0.7, -0.55, -0.2));
  const clock = F.wallClock(0.35);
  clock.position.set(3.5, 5.2, ZB + 0.02);
  g.add(clock);
  const lamp = G(M(pipe([[0, 0, 0], [0, 0.1, 0.3], [0, 0, 0.45]], 0.015, 6, 8), brass(0.2)), M(lathe([[0, 0.1], [0.12, 0], [0.04, -0.12], [0, -0.13]], 14), glass('#f6e6b0', 0.6), { at: [0, -0.12, 0.45] }), M(new THREE.SphereGeometry(0.05, 10, 8), glow('#ffe2a0', 2.5), { at: [0, -0.1, 0.45], cast: false }));
  for (const x of [-4.0, 2.0]) g.add(at(lamp.clone(), x, 3.0, ZB));
  // cotton fluff on the floor
  const fr = rng(23);
  g.add(scatter(new THREE.SphereGeometry(0.025, 6, 4), matte('#f6f2ea', 0.9), 260, (i, d) => { d.position.set(X0 + 0.5 + fr() * (X1 - X0 - 1), 0.01, -4.5 + fr() * 9); d.scale.set(1 + fr(), 0.4, 1 + fr()); }, { cast: false }));
  const sun = new THREE.PointLight('#ffe8c0', 3, 9, 2);
  sun.position.set(-1, 3.5, 2.5);
  g.add(sun);

  // ---- people ----
  const JAG = { costume: { kind: 'suit', jacket: '#7a5234', tie: '#2e5f8a', shirt: '#f4efe2' }, hair: 'side', moustache: true, hairColor: '#6a4a30' };
  const jag = cast.add('jagger', makeStickman(JAG), { at: [0.9, 0, -0.55], yaw: 0.3, face: 'calm' });
  const w1 = cast.add('w1', makeStickman({ costume: { kind: 'overalls', denim: '#6a5a8a', shirt: '#efe2c8' }, hair: 'bun', hairColor: '#7a4a2a' }), { at: [-3.4, 0, -0.75], yaw: 0.15, face: 'calm' });
  const w2 = cast.add('w2', makeStickman({ costume: { kind: 'overalls', denim: '#3f6fb0', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#5a4a3a' }, hairColor: '#3a2a20' }), { at: [-1.6, 0, -2.4], yaw: 0.15, face: 'calm' });
  // Jagger: hand on a spindle, turns to us and shakes his head on "no gambler", walks to the flywheel and points
  jag.at(CUT.s2).reach([0.75, 1.1, -1.32], { hand: 'R', hold: 1.0 }).lookAt([0.75, 1.1, -1.3], { dur: 0.9 });
  jag.at(W.joseph - 0.2).lookAt([-0.9, 1.8, 5], { dur: 1.6 }).face('smug');
  jag.at(W.gambler - 0.25).shakeHead(2);
  const T_AT = jag.at(W.machines - 0.3).walkTo([1.0, 0, 0.3], { speed: 1.4, yaw: 0.45 }).then.t;
  jag.at(W.machines).lookAt(frames[0], { dur: 1.2 }).face('calm');
  jag.at(T_AT - 0.2).lookAt([FLY.x - 0.6, FLY.y + 0.5, FLY.z + 1.2], { dur: 1.2 }).face('think');
  jag.at(W.spinning - 0.2).lookAt([2.2, 1.9, 6.8], { dur: 1.6 });
  jag.at(W.spinning - 0.35).point([FLY.x - FLY.r * 0.5, FLY.y + 0.9, FLY.z + 0.1], { hand: 'L', hold: 1.6 });
  jag.at(W.perfect - 0.15).face('smug');
  // workers mind the frames
  w1.at(CUT.s2).reach([-3.4, 1.05, -1.32], { hand: 'R', hold: 1.4 }).lookAt([-3.4, 1.05, -1.3], { dur: 2 });
  w1.at(W.machines - 0.2).walkTo([-2.3, 0, -0.75], { speed: 1.0, yaw: 0.1 }).then.reach([-2.3, 1.05, -1.32], { hand: 'L', hold: 2 });
  w2.at(W.yorkshire).lookAt(jag, { dur: 2 }).nod(1);

  // ---- motion: the flywheel turns and wobbles, the line shaft and gears turn, a little lint drifts ----
  const lint = smoke({ at: [-2.5, 1.6, -1.6], rate: 3, life: 5, rise: 0.15, drift: [0.12, 0.05], size: [0.04, 0.16], color: '#fbf6ea', opacity: 0.4, soft: true, seed: 2 });
  g.add(lint.g);
  const stars = glint([{ at: [FLY.x, FLY.y, FLY.z + 0.16], size: 0.5, t0: W.perfect - 0.05 }, { at: [1.0, 4.6, ZB + 0.2], size: 0.6, t0: W.yorkshire + 0.2 }]);
  g.add(stars.g);
  function update(t) {
    const wh = fw.userData.wheel, a = t * 2.4;
    wh.rotation.set(0.09 * Math.sin(a), 0.11 * Math.cos(a), -a, 'XYZ'); // turns about its axle and wobbles: not perfect
    for (const p of pulleys) p.rotation.x = t * 4;
    for (const fr of frames) for (const ge of fr.userData.gears) ge.rotation.z = (t * 0.9) / ge.userData.r;
    lint.update(t); stars.update(t);
    cast.update(t);
  }
  // Depth plan (ricks-camera): the camera stands in front and pushes along z: Jagger and the spinning frame near, the board
  // and the flywheel behind. It rises to the board on "mills" (a tilt of about 15 degrees a second, no sideways move), comes
  // back down and ends on Jagger by the flywheel. He crosses the frame on "machines"; the camera does not chase him.
  const shots = [{
    name: 'mill: no gambler, the machines, no spinning wheel is perfect', from: CUT.s2, to: CUT.s3, in: 'cut', mood: sunAt(MOOD.GOLDEN, -20, 42), shadow: 14, hazeD: 0.008, pace: 'push',
    T: [CUT.s2, W.gambler, W.machines + 0.2, W.mills, W.knew, W.perfect, CUT.s3],
    pos: [[1.0, 2.2, 9.0], [1.0, 2.15, 8.6], [1.1, 2.1, 8.1], [1.2, 2.05, 7.5], [1.5, 1.95, 6.0], [1.8, 1.85, 4.6], [1.9, 1.85, 3.9]],
    look: [[0.9, 2.4, -0.6], [0.9, 2.35, -0.6], [0.9, 2.3, -0.6], [1.0, 2.3, -0.7], [1.3, 1.9, -0.6], [1.5, 1.6, -0.5], [1.6, 1.55, -0.5]],
    fov: [44, 44, 43, 42, 38, 36, 35], focus: [9.6, 9.2, 8.7, 8.1, 6.6, 5.2, 4.5], K: [60, 60, 60, 60, 55, 55, 55], band: 0.04,
  }];



  const labels = [
    ['JOSEPH JAGGER', { at: [0.9, 2.35, -0.55], from: W.joseph, to: W.machines - 0.2, size: 0.055 }],
    ['NEVER PERFECT', { at: [FLY.x - 0.35, FLY.y + 0.85, FLY.z + 0.3], from: W.perfect - 0.6, to: CUT.s3 - 0.05, icon: 'x', rim: '#ff6b5a', size: 0.055 }],
  ];
  return { g, cast, shots, labels, update };
}
