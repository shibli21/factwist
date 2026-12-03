// 055 place: HUT TWO, inside (the "infected mosquito" building): clean white boards, screened windows, and a wire
// screen wall across the room at z = 0. The near half (z 0 .. 4.6, toward the camera) gets the mosquitoes and John
// Moran's bed (head to the screen); the far half (z -3.6 .. 0) holds two men at a table, safe behind the screen.
// Two flights:
//   s7   37.1  the room and the screen; an orderly opens the jar; the mosquitoes swirl into the near half; Moran lies
//              there and one lands on his hand
//   s7b  46.1  Christmas Day: Moran flushed with fever; he recovers and sits up; the push carries on over his bed to
//              the screen and the two men behind it, breathing the same air, well
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glass, steel } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, plankTex, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { MORAN, MORAN_SICK, WELL, ORDERLY, cot, boardsTex, screenMat, specimenJar, mosquito, flap, jugStand, shelf, towelTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const X0 = -2.4, X1 = 2.4, Z0 = -3.6, Z1 = 4.6, H = 2.6, RIDGE = 3.4;
const BED = [-0.3, 0.1 + 0.95]; // Moran's cot centre, head to the screen
export const CLEAN = {
  ...MOOD.ROOM, sunDir: dir(-50, 42), sun: '#fff6e6', sunI: 2.3, top: '#b8c4cc', hor: '#f2ede2', gnd: '#6a645a', glow: 0.6, envI: 1.05,
  haze: '#e8e4da', hazeD: 0.006, charTint: '#fffaf2', charShadow: [0.68, 0.68, 0.74], bloom: 0.5, exposure: 1.08, sat: 1.04,
};
const between = (t, a, b) => t >= a && t < b;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

function room(g) {
  const box = (x0, x1, y0, y1, z0, z1, mat) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], cast: false });
  const fl = plankTex('#c8b08a', 6, 8); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(2.5, 4);
  g.add(M(new THREE.PlaneGeometry(X1 - X0 + 0.4, Z1 - Z0 + 0.4), mapped(fl, 0.5), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, (Z0 + Z1) / 2], cast: false }));
  const wt = boardsTex('#ece8de', 3, 10); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(3, 1.3);
  const wall = mapped(wt, 0.6), T = 0.12, trim = paint('#7a9aa6', { roughness: 0.4 });
  for (const z of [Z0 - T, Z1]) {
    g.add(box(X0 - T, X1 + T, 0, H, z, z + T, wall));
    const tri = new THREE.Shape([new THREE.Vector2(X0 - T, H), new THREE.Vector2(X1 + T, H), new THREE.Vector2(0, RIDGE)]);
    g.add(M(new THREE.ExtrudeGeometry(tri, { depth: T, bevelEnabled: false }), wall, { at: [0, 0, z], cast: false }));
  }
  // side walls with screened windows (sill 1.0, top 2.0): near half z 1.6 .. 2.6, far half z -2.6 .. -1.6
  const WIN = [[1.6, 2.6], [-2.6, -1.6]], sky = new THREE.MeshBasicMaterial({ color: new THREE.Color('#dcecf4').multiplyScalar(1.25) });
  for (const [x0, x1, s] of [[X0 - T, X0, -1], [X1, X1 + T, 1]]) {
    let z = Z0;
    for (const [a, b] of [...WIN].sort((p, q) => p[0] - q[0])) {
      g.add(box(x0, x1, 0, H, z, a, wall), box(x0, x1, 0, 1.0, a, b, wall), box(x0, x1, 2.0, H, a, b, wall));
      for (const pl of [M(new THREE.PlaneGeometry(b - a, 1.0), sky, { at: [s * (X1 + T + 0.03), 1.5, (a + b) / 2], rot: [0, -s * Math.PI / 2, 0], cast: false }), M(new THREE.PlaneGeometry(b - a, 1.0), screenMat([3, 3], 'rgba(60,64,70,0.9)'), { at: [s * (X1 + T / 2), 1.5, (a + b) / 2], rot: [0, -s * Math.PI / 2, 0], cast: false })]) { pl.userData.floats = true; g.add(pl); } // (the sky outside, the window screen)
      for (const zz of [a, b]) g.add(M(rbox(0.08, 1.1, 0.08, 0.01), trim, { at: [s * (X1 - 0.02), 1.5, zz] }));
      g.add(M(rbox(0.1, 0.06, b - a + 0.16, 0.01), trim, { at: [s * (X1 - 0.03), 0.98, (a + b) / 2] }));
      z = b;
    }
    g.add(box(x0, x1, 0, H, z, Z1, wall));
    g.add(box(s < 0 ? X0 : X1 - 0.03, s < 0 ? X0 + 0.03 : X1, 0, 0.9, Z0, Z1, trim)); // a painted dado
  }
  // the ceiling: two sloped panels and beams
  const slope = Math.hypot(X1 - X0, (RIDGE - H) * 2) / 2 + 0.2, ang = Math.atan2(RIDGE - H, (X1 - X0) / 2);
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(slope, 0.06, Z1 - Z0 + 0.4), mapped(wt, 0.6), { at: [s * (X1 - X0) / 4, (H + RIDGE) / 2 + 0.03, (Z0 + Z1) / 2], rot: [0, 0, -s * ang], cast: false }));
  for (const z of [-2.2, 2.2]) g.add(box(X0, X1, H - 0.08, H + 0.04, z - 0.07, z + 0.07, paint('#d8d2c4', { roughness: 0.5 })));
  // THE SCREEN WALL at z = 0: a timber frame with posts, rails, a screen door, and fine wire panes
  const post = paint('#8a6a48', { roughness: 0.45 });
  for (const x of [X0 + 0.05, -1.2, 0.0, 1.2, X1 - 0.05]) g.add(M(rbox(0.09, H, 0.09, 0.012), post, { at: [x, H / 2, 0] }));
  for (const y of [0.05, 1.0, H - 0.05]) g.add(M(rbox(X1 - X0, 0.08, 0.08, 0.012), post, { at: [0, y, 0] }));
  for (const [x0, x1] of [[X0, -1.2], [-1.2, 0], [0, 1.2], [1.2, X1]]) for (const [y0, y1] of [[0.05, 1.0], [1.0, H - 0.05]]) {
    g.add(M(new THREE.PlaneGeometry(x1 - x0 - 0.08, y1 - y0 - 0.08), screenMat([((x1 - x0) / 0.7), ((y1 - y0) / 0.7)]), { at: [(x0 + x1) / 2, (y0 + y1) / 2, 0.005], cast: false }));
  }
  g.add(M(new THREE.SphereGeometry(0.03, 10, 8), brass(0.2), { at: [1.1, 1.05, 0.06] })); // the screen door's knob
  for (const y of [0.4, 1.8]) g.add(M(rbox(0.05, 0.12, 0.03, 0.005), brass(0.25), { at: [0.06, y, 0.05] })); // its hinges
}

export function buildHut2() {
  const g = new THREE.Group(), timed = [];
  room(g);
  const cast = makeCast(g, { ground: () => 0 });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ---- Moran's clean cot, a chair, a stand; the far half's table, cots, shelf; a clock and a calendar ----
  const mc = cot({ seed: 41, stained: false, blanket: '#c9d4e0', frame: '#e9e6de' });
  at(mc, BED[0], 0, BED[1]);
  g.add(mc);
  const TOP = mc.userData.top;
  const stand = G(M(rbox(0.4, 0.72, 0.4, 0.02), paint('#e9e6de', { roughness: 0.35 }), { at: [0, 0.36, 0] }), M(cyl(0.05, 0.14, 12), glass('#d8e8f0', 0.5), { at: [0.08, 0.79, 0.04] }), M(rbox(0.16, 0.03, 0.12, 0.01), matte('#f4efe2'), { at: [-0.08, 0.735, -0.04] }));
  at(stand, -1.25, 0, 0.55);
  g.add(stand);
  for (const [x, z, yaw] of [[-1.85, -2.6, 0], [1.85, -2.6, 0]]) { const c = cot({ seed: 50 + x, stained: false, blanket: x < 0 ? '#d8c4b0' : '#c9d4e0', frame: '#e9e6de' }); at(c, x, 0, z + 0.0, yaw); c.scale.z = 0.9; g.add(c); }
  const tbl = F.smallTable({ w: 0.9, d: 0.6, h: 0.72, base: F.PINE, shelf: false });
  at(tbl, 0.25, 0, -1.25);
  g.add(tbl);
  const cardTex = (n) => F.labelTex([n], { w: 64, h: 96, bg: '#f8f4ea', fg: n.includes('♥') || n.includes('♦') ? '#b02a2a' : '#2a2430', border: '#2a2430' });
  ['A♥', '7♠', 'K♦', '3♣', '9♥'].forEach((n, i) => g.add(M(new THREE.PlaneGeometry(0.07, 0.1), mapped(cardTex(n), 0.6), { at: [0.05 + i * 0.09, 0.725 + i * 0.0005, -1.15 - (i % 2) * 0.06], rot: [-Math.PI / 2, 0, 0.2 * (i - 2)], cast: false })));
  g.add(M(rbox(0.16, 0.03, 0.22, 0.01), paint('#7a2a2a', { roughness: 0.5 }), { at: [0.55, 0.735, -1.35], rot: [0, 0.3, 0] })); // a book
  g.add(M(cyl(0.04, 0.09, 14), paint('#f4f2ec', { roughness: 0.2 }), { at: [0.0, 0.765, -1.42] })); // a cup
  for (const [x, z, yaw] of [[-0.32, -1.7, 0.35], [0.85, -1.55, -0.6]]) { const c = F.sideChair({ seat: 0.45, base: F.PINE, pad: '#7a3b34' }); at(c, x, 0, z, yaw); g.add(c); }
  const sh = shelf(8);
  at(sh, 1.2, 1.9, Z0 + 0.12);
  g.add(sh);
  g.add(at(F.wallClock(0.22), -1.2, 2.05, Z0 + 0.01));
  g.add(M(new THREE.PlaneGeometry(0.34, 0.42), mapped(signTex(['DEC', '1900'], { w: 256, h: 320, bg: '#efe6d0', fg: '#7a2a2a', border: '#2a2430' }), 0.8), { at: [-0.3, 1.9, Z0 + 0.005], cast: false }));
  const jug = jugStand();
  at(jug, 1.9, 0, 1.2, -Math.PI / 2);
  g.add(jug);
  g.add(M(rbox(0.5, 0.03, 0.03, 0.01), brass(0.25), { at: [X0 + 0.06, 1.3, 3.4], rot: [0, Math.PI / 2, 0] }), M(rbox(0.03, 0.5, 0.42, 0.01), mapped(towelTex('#2f6a9a', 4), 0.9), { at: [X0 + 0.07, 1.08, 3.4] }));
  for (const x of [-0.45, -0.18]) g.add(M(rbox(0.12, 0.05, 0.26, 0.03), paint('#6a3a2a', { roughness: 0.5 }), { at: [BED[0] + x + 0.25, 0.025, BED[1] + 1.15], rot: [0, 0.2 * x, 0] })); // slippers
  // Christmas: a sprig of greenery with a red bow on the screen post above Moran's bed (shown in s7b)
  const sprig = new THREE.Group();
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; sprig.add(M(new THREE.SphereGeometry(0.075, 10, 8), paint(i % 2 ? '#2f6a3a' : '#3f7a44', { roughness: 0.4 }), { at: [Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0] })); }
  for (const [x, y] of [[0.05, -0.1], [-0.06, -0.14], [0.12, 0.05]]) sprig.add(M(new THREE.SphereGeometry(0.03, 8, 6), paint('#c8282a', { roughness: 0.2 }), { at: [x, y, 0.07] }));
  sprig.position.set(0, 2.15, 0.08);
  g.add(sprig);

  // ================= the people =================
  // Moran reclines in his cot, his right hand on the blanket (the mosquito lands on it)
  const HANDP = [BED[0] - 0.26, TOP + 0.12, BED[1] + 0.2];
  const moran = add('moran', MORAN, { at: [BED[0], 0, BED[1] - 0.25], yaw: 0, face: 'calm' });
  moran.at(-5).sit({ seat: TOP, feetY: TOP, feet: 1.0, lean: -0.3 });
  moran.at(-5).reach(HANDP, { hand: 'R', hold: 100 });
  moran.at(CUT.s7 - 1).lookAt([1.5, 1.6, 4.4], { dur: W.mosq3 - CUT.s7 + 1 });
  moran.at(W.mosq3 + 0.4).lookAt([0.6, 1.6, 1.4], { dur: 2.4 }).face('worried');
  moran.at(W.moran - 0.3).lookAt([0.3, 1.5, 4.2], { dur: 1.4 }).face('deadpan');
  moran.at(W.bit - 0.4).lookAt(HANDP, { dur: 3 }).face('shock');
  const sick = add('sick', MORAN_SICK, { at: [BED[0], 0, BED[1] - 0.25], yaw: 0, face: 'sad' });
  sick.at(-5).sit({ seat: TOP, feetY: TOP, feet: 1.0, lean: -0.34 });
  sick.at(-5).reach(HANDP, { hand: 'R', hold: 100 });
  sick.at(CUT.s7b - 1).lookAt([0.2, 1.5, 4.2], { dur: 4 });
  sick.at(W.recovered - 0.2).sit({ seat: TOP, feetY: TOP, feet: 1.0, lean: 0.05, blend: 0.8 }).face('happy');
  sick.at(W.recovered).lookAt([0.6, 1.5, 4.0], { dur: 1.5 });
  sick.at(W.men).lookAt([0.3, 1.3, -1.3], { dur: 4 });
  // the orderly at the head of the bed, by the screen, with the jar of mosquitoes
  const ord = add('ord', { ...ORDERLY, hat: 'none' }, { at: [0.75, 0, 0.75], yaw: -0.25, face: 'deadpan' });
  const jar = specimenJar({ h: 0.24, r: 0.085 });
  g.add(jar);
  const lid = jar.children[1];
  ord.at(-5).hold(jar, { hand: 'L', grip: { pos: [0.02, 0.02, 0.08], rot: [-1.3, 0, 0] }, carry: [0.2, -0.25, 0.6] });
  ord.at(CUT.s7 - 1).lookAt([0.4, 1.5, 4.3], { dur: W.mosq3 - CUT.s7 + 0.4 });
  ord.at(W.mosq3 - 0.5).lookAt(jar, { dur: 1.2 });
  ord.at(W.mosq3 - 0.4).reach(() => { const p = jar.localToWorld(new THREE.Vector3(0, 0.26, 0)); return g.worldToLocal(p).toArray(); }, { hand: 'R', hold: 0.6 });
  cast.attach(lid, W.mosq3, ord.actor.sockets.handR, { pos: [0, 0.07, 0.02], rot: [0.4, 0, 0] }); // the gauze cover comes off in his hand
  ord.at(W.mosq3 + 0.8).lookAt([-0.4, 1.6, 2.0], { dur: 2.4 });
  ord.at(W.half).lookAt([0.3, 1.6, 4.4], { dur: 2 }).face('stern');
  // the two men in the far half at the table: cards and a book
  const w1 = add('w1', WELL[0], { at: [-0.32, 0, -1.7], yaw: 0.35, face: 'calm' });
  w1.at(-5).sit({ seat: 0.46 });
  w1.at(-5).reach([0.0, 0.76, -1.25], { hand: 'L', hold: 100 });
  w1.at(-5).lookAt([0.4, 0.75, -1.2], { dur: 100 });
  w1.at(W.same - 0.2).lookAt([0.1, 1.6, 2.0], { dur: 2.5 }).face('happy');
  const w2 = add('w2', WELL[1], { at: [0.85, 0, -1.55], yaw: -0.6, face: 'calm' });
  w2.at(-5).sit({ seat: 0.46 });
  w2.at(-5).reach([0.52, 0.77, -1.33], { hand: 'R', hold: 100 });
  w2.at(-5).lookAt([0.1, 0.8, -1.2], { dur: 100 });
  w2.at(W.stayed - 0.3).lookAt([0.1, 1.6, 2.0], { dur: 2 }).face('happy');
  w2.at(W.stayed).nod(1);

  // ================= the mosquitoes =================
  // Twelve little ones: in the jar until the lid comes off (W.mosq3), then they swirl out through the near half.
  // Number 0 lands on Moran's hand at W.bit and stays.
  const N = 12, mqs = [];
  for (let i = 0; i < N; i++) { const q = mosquito({ S: 0.13, detail: false }); g.add(q); mqs.push(q); }
  const LAND = [HANDP[0] + 0.02, HANDP[1] + 0.06, HANDP[2] + 0.02];
  const wander = (i, t) => [0.4 * Math.sin(t * (0.9 + hash(i) * 0.6) + i) + (hash(i + 7) - 0.6) * 2.2, 1.25 + 0.45 * Math.sin(t * (1.3 + hash(i + 3)) + i * 2) + 0.2 * hash(i + 9), 1.6 + 0.9 * Math.sin(t * (0.7 + hash(i + 5) * 0.5) + i * 1.3) + (hash(i + 11) - 0.5) * 1.2];
  const jarIn = (i) => { const p = jar.localToWorld(new THREE.Vector3((hash(i + 1) - 0.5) * 0.08, 0.05 + hash(i + 2) * 0.12, (hash(i + 4) - 0.5) * 0.08)); return g.worldToLocal(p); };
  const _a = new THREE.Vector3(), _b = new THREE.Vector3();
  function placeMosquitoes(t) {
    const on = between(t, CUT.s7, CUT.s7b);
    for (let i = 0; i < N; i++) {
      const q = mqs[i];
      q.visible = on;
      if (!on) continue;
      const t0 = W.mosq3 + 0.15 + i * 0.09, u = Math.min(1, Math.max(0, (t - t0) / 1.4)), e = u * u * (3 - 2 * u);
      const inJar = jarIn(i);
      _a.set(...wander(i, t));
      _b.copy(inJar).lerp(_a, e);
      let fly = u > 0 ? 1 : 0;
      if (i === 0) { // the one that bites
        const k = Math.min(1, Math.max(0, (t - (W.bit - 1.4)) / 1.3)), ek = k * k * (3 - 2 * k);
        _b.lerp(_a.set(...LAND), ek);
        if (k >= 1) fly = 0;
      }
      q.position.copy(_b);
      // face the way it flies (the direction a moment later), level
      const n = wander(i, t + 0.1), yaw = Math.atan2(n[0] - _b.x, n[2] - _b.z);
      q.rotation.set(0, i === 0 && t > W.bit - 0.3 ? -0.4 : yaw, 0);
      q.userData.floats = true;
      flap(q, t, fly, i);
    }
  }

  const shots = [
    { name: 'hut two: spotless, screened, split by a wire wall; mosquitoes into one half; Moran; they bit him', from: CUT.s7, to: CUT.s7b, in: 'cut', mood: CLEAN, shadow: 10, hazeD: 0.006, pace: 'push',
      T: [CUT.s7, W.split + 0.3, W.went, W.moran + 0.2, CUT.s7b],
      pos: [[0.35, 2.35, 4.35], [0.32, 2.15, 4.05], [0.3, 1.95, 3.7], [0.05, 1.8, 3.05], [-0.15, 1.55, 2.35]],
      look: [[0.0, 1.05, -1.6], [0.0, 1.2, -0.6], [0.2, 1.15, 0.6], [-0.15, 1.1, 0.6], [-0.3, 0.95, 0.75]],
      fov: [48, 46, 44, 42, 40], focus: [6.0, 4.6, 3.3, 2.7, 1.55], K: 55, band: 0.05 },
    { name: 'hut two, Christmas Day: fever; he recovered; the men behind the screen stayed well', from: CUT.s7b, to: CUT.s8, in: 'cut', mood: CLEAN, shadow: 10, hazeD: 0.006, pace: 'push',
      T: [CUT.s7b, W.recovered + 0.3, W.same, CUT.s8],
      pos: [[0.4, 1.75, 3.15], [0.42, 1.8, 2.8], [0.55, 1.9, 1.7], [0.57, 1.88, 1.4]],
      look: [[-0.12, 1.15, 0.6], [-0.08, 1.2, 0.5], [0.22, 1.0, -1.5], [0.22, 1.0, -1.6]],
      fov: [42, 42, 44, 44], focus: [2.6, 2.4, 3.3, 3.1], K: 45, band: 0.06 },
  ];
  const labels = [
    ['SPLIT BY A SCREEN', { at: [0.6, 2.25, 0.05], from: W.split, to: W.mosq3 - 0.1, size: 0.05 }],
    ['FED ON FEVER PATIENTS', { at: [0.7, 2.0, 0.9], from: W.bitten, to: W.volunteer - 0.1, size: 0.045, icon: 'dot', rim: '#ff6b5a' }],
    ['JOHN MORAN', { at: [BED[0], 1.82, BED[1] - 0.6], from: W.moran, to: CUT.s7b - 0.05, size: 0.05 }],
    ['CHRISTMAS DAY · FEVER', { at: [BED[0], 1.82, BED[1] - 0.55], from: W.christmas, to: W.recovered - 0.1, size: 0.045, icon: 'x', rim: '#ff6b5a' }],
    ['RECOVERED', { at: [BED[0], 1.82, BED[1] - 0.55], from: W.recovered, to: W.men - 0.1, size: 0.05, icon: 'tick', rim: '#49d67c' }],
    ['SAME AIR · STAYED WELL', { at: [0.25, 1.95, -1.45], from: W.same - 0.3, to: CUT.s8 - 0.05, size: 0.045, icon: 'tick', rim: '#49d67c' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const s7 = between(t, CUT.s7, CUT.s7b), s7b = between(t, CUT.s7b, CUT.s8);
      cast.get('moran').actor.g.visible = s7;
      cast.get('sick').actor.g.visible = s7b;
      cast.get('ord').actor.g.visible = s7;
      jar.visible = s7;
      sprig.visible = s7b;
      for (const f of timed) f(t);
      cast.update(t);
      placeMosquitoes(t);
    },
  };
}
