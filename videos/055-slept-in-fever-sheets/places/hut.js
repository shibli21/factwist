// 055 place: HUT ONE, inside (Camp Lazear's "infected clothing" building). A plank room, x -3..3, z -2.6 (far wall,
// the bed heads) .. 3.2 (near wall); the door in the far wall at the right, a window in the left wall; cots A (x -1.9)
// and B (x 0) heads to the far wall, cot C along the right wall; the stove between A and B, the oil lamp on a crate
// between B and the door.
// Three flights:
//   s1    0.0  the hook: a volunteer sits up in bed B and pulls the stained blanket up to his chin; push to his face
//   s4   22.1  the test: bedding everywhere, three men; one shakes out a sheet; one gags and runs out of the door
//   back 64.1  loopBack(s1): lands on frame 0's picture (update() plays the opening's acting at t - LENGTH)
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, plankTex, signTex } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { crate } from '@kit/toy/parts.js';
import { loopBack } from '@kit/stage/flight.js';
import { makeCast, makeStickman } from '@kit/actor';
import { VOLS, cot, linenHeap, openBox, stove, oilLamp, jugStand, bucket, shelf, boardsTex, linenTex, towelTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LENGTH = timing.frames / timing.fps;
const X0 = -3, X1 = 3, Z0 = -2.6, Z1 = 3.2, H = 2.6, RIDGE = 3.5;
const BEDX = [-1.9, 0], BEDZ = Z0 + 0.05 + 0.95; // cot centres (length 1.9)
const BEDC = [2.4, 1.0]; // cot C, head to the near wall
const DOOR = { x: 2.1, z: Z0, w: 0.95, h: 2.05 };
// Lamp-lit night: the key comes from the lamp side (camera right), warm; deep brown shadows
export const LAMPLIT = {
  sunDir: dir(55, 38), sun: '#ffd8ae', sunI: 1.9,
  top: '#5a4030', hor: '#b08a64', gnd: '#3a2a20', glow: 0.4, disc: 0, envI: 0.75,
  haze: '#6a4a34', hazeD: 0.01, charTint: '#ffe8c8', charShadow: [0.6, 0.55, 0.6], bloom: 0.7, exposure: 1.2, sat: 0.98,
};
const between = (t, a, b) => t >= a && t < b;

function room(g) {
  const box = (x0, x1, y0, y1, z0, z1, mat) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], cast: false });
  const fl = plankTex('#8a6a48', 3, 8); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(3, 3);
  g.add(M(new THREE.PlaneGeometry(X1 - X0 + 0.4, Z1 - Z0 + 0.4), mapped(fl, 0.75), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, (Z0 + Z1) / 2], cast: false }));
  const wt = boardsTex('#9a8668', 5, 10); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(3, 1.3);
  const wall = mapped(wt, 0.85), T = 0.12;
  // the near wall, and the far wall with the door opening; both with the gable up to the ridge
  g.add(box(X0 - T, X1 + T, 0, H, Z1, Z1 + T, wall));
  const dx0 = DOOR.x - DOOR.w / 2, dx1 = DOOR.x + DOOR.w / 2;
  g.add(box(X0 - T, dx0, 0, H, Z0 - T, Z0, wall), box(dx1, X1 + T, 0, H, Z0 - T, Z0, wall), box(dx0, dx1, DOOR.h, H, Z0 - T, Z0, wall));
  for (const z of [Z0 - T, Z1]) {
    const tri = new THREE.Shape([new THREE.Vector2(X0 - T, H), new THREE.Vector2(X1 + T, H), new THREE.Vector2(0, RIDGE)]);
    g.add(M(new THREE.ExtrudeGeometry(tri, { depth: T, bevelEnabled: false }), wall, { at: [0, 0, z], cast: false }));
  }
  // left wall with a window (sill 1.1, top 1.9, z 0.4 .. 1.4); the right wall plain
  const WZ0 = 0.4, WZ1 = 1.4;
  g.add(box(X0 - T, X0, 0, H, Z0, WZ0, wall), box(X0 - T, X0, 0, H, WZ1, Z1, wall), box(X0 - T, X0, 0, 1.1, WZ0, WZ1, wall), box(X0 - T, X0, 1.9, H, WZ0, WZ1, wall));
  g.add(box(X1, X1 + T, 0, H, Z0, Z1, wall));
  const night = M(new THREE.PlaneGeometry(WZ1 - WZ0, 0.8), new THREE.MeshBasicMaterial({ color: '#1c2a4a' }), { at: [X0 - T - 0.02, 1.5, (WZ0 + WZ1) / 2], rot: [0, Math.PI / 2, 0], cast: false });
  night.userData.floats = true; // (the night outside the window)
  g.add(night);
  const trim = paint('#d9c9a4', { roughness: 0.5 });
  for (const z of [WZ0, WZ1]) g.add(M(rbox(0.08, 0.9, 0.08, 0.01), trim, { at: [X0 + 0.02, 1.5, z] }));
  g.add(M(rbox(0.12, 0.06, 1.1, 0.01), trim, { at: [X0 + 0.03, 1.08, 0.9] }), M(rbox(0.04, 0.03, 1.0, 0.005), trim, { at: [X0 + 0.0, 1.5, 0.9] }));
  // the door frame; the leaf stands open into the room, back against the far wall
  for (const x of [dx0, dx1]) g.add(M(rbox(0.08, DOOR.h + 0.05, 0.1, 0.01), trim, { at: [x, DOOR.h / 2, Z0 + 0.03] }));
  g.add(M(rbox(DOOR.w + 0.16, 0.08, 0.1, 0.01), trim, { at: [DOOR.x, DOOR.h + 0.04, Z0 + 0.03] }));
  g.add(M(rbox(DOOR.w - 0.06, DOOR.h - 0.04, 0.05, 0.01), paint('#6a4a30', { roughness: 0.55 }), { at: [dx1 + 0.08, DOOR.h / 2, Z0 + 0.45], rot: [0, Math.PI / 2 - 0.35, 0] }));
  // outside the door: the night (a ground and a dark sky wall well beyond the doorway)
  g.add(M(new THREE.PlaneGeometry(6, 6), matte('#2a3020', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [DOOR.x, 0, Z0 - 3.13], cast: false }));
  g.add(M(new THREE.PlaneGeometry(9, 5), new THREE.MeshBasicMaterial({ color: '#1a2644' }), { at: [DOOR.x, 2, Z0 - 6], cast: false }));
  // the roof inside: two sloped boards panels and three cross beams
  const slope = Math.hypot(X1 - X0, (RIDGE - H) * 2) / 2 + 0.2, ang = Math.atan2(RIDGE - H, (X1 - X0) / 2);
  const rt = boardsTex('#8a6a44', 8, 12); rt.wrapS = rt.wrapT = THREE.RepeatWrapping; rt.repeat.set(2, 2);
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(slope, 0.06, Z1 - Z0 + 0.4), mapped(rt, 0.85), { at: [s * (X1 - X0) / 4, (H + RIDGE) / 2 + 0.03, (Z0 + Z1) / 2], rot: [0, 0, -s * ang], cast: false }));
  for (const z of [-1.4, 0.6, 2.4]) g.add(box(X0, X1, H - 0.08, H + 0.04, z - 0.07, z + 0.07, mapped(boardsTex('#7a5a3a', 9, 2), 0.8)));
  // pegs on the far wall with coats hanging, a calendar, a shelf
  for (const [x, col] of [[-2.75, '#5a6a4a'], [2.8, '#7a6a4a']]) {
    g.add(M(cyl(0.02, 0.12, 6).rotateX(Math.PI / 2), paint('#5a3a22'), { at: [x, 1.75, Z0 + 0.06] }));
    g.add(M(rbox(0.42, 0.75, 0.1, 0.05), matte(col, 0.85), { at: [x, 1.35, Z0 + 0.1] }));
  }
  g.add(M(new THREE.PlaneGeometry(0.34, 0.42), mapped(signTex(['NOV', '1900'], { w: 256, h: 320, bg: '#efe6d0', fg: '#7a2a2a', border: '#2a2430' }), 0.8), { at: [1.35, 1.75, Z0 + 0.005], cast: false }));
  // behind bed B: a peg rail with a shirt and a towel hanging, a framed notice
  g.add(M(rbox(1.1, 0.06, 0.04, 0.01), paint('#6a4a30'), { at: [0.0, 1.85, Z0 + 0.03] }));
  for (const x of [-0.35, 0.0, 0.35]) g.add(M(cyl(0.015, 0.1, 6).rotateX(Math.PI / 2), brass(0.3), { at: [x, 1.85, Z0 + 0.08] }));
  g.add(M(rbox(0.36, 0.55, 0.05, 0.03), mapped(linenTex('#d8cdb4', 61, true), 0.9), { at: [-0.35, 1.55, Z0 + 0.1] }), M(rbox(0.26, 0.42, 0.03, 0.01), mapped(towelTex('#a83a32', 8), 0.9), { at: [0.35, 1.62, Z0 + 0.09] }));
  const sh = shelf(4);
  at(sh, -1.9, 1.95, Z0 + 0.12);
  g.add(sh);
}

export function buildHut() {
  const g = new THREE.Group(), timed = [];
  room(g);
  const cast = makeCast(g, { ground: () => 0 });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ---- the three cots ----
  const cots = [[BEDX[0], BEDZ, 0], [BEDX[1], BEDZ, 0], [BEDC[0], BEDC[1], Math.PI]].map(([x, z, yaw], i) => {
    const c = cot({ seed: 3 + i * 5, stained: true, blanket: ['#8f8270', '#7a7a6a', '#9a8a72'][i], pillowHeap: true });
    at(c, x, 0, z, yaw);
    g.add(c);
    return c;
  });
  const TOP = cots[0].userData.top;
  // bedding heaped on bed A and C's feet, and on the floor
  for (const [x, z, s, onBed] of [[-1.9, -0.95, 7, 1], [2.4, 1.45, 9, 1], [-0.85, -0.15, 11, 0], [0.4, 1.6, 13, 0]]) {
    const h = linenHeap(s, { w: 0.8, d: 0.55, h: 0.3 });
    at(h, x, onBed ? TOP : 0, z, s * 0.7);
    g.add(h);
  }
  // a towel over bed B's foot rail
  g.add(M(rbox(0.36, 0.42, 0.03, 0.01), mapped(towelTex('#3a6a9a', 2), 0.9), { at: [0.2, 0.6, -0.62] }), M(rbox(0.36, 0.03, 0.1, 0.01), mapped(towelTex('#3a6a9a', 2), 0.9), { at: [0.2, 0.8, -0.65] }));
  // ---- the stove, the lamp on a crate, boxes, a jug, a bucket ----
  const st = stove({ pipeH: 2.8 });
  at(st, -0.95, 0, -2.15);
  g.add(st);
  const lampCrate = crate(0.5, 4, '#9a7a4e');
  at(lampCrate, 0.9, 0, -2.2, 0.2);
  g.add(lampCrate);
  const lamp = oilLamp();
  at(lamp, 0.9, 0.5, -2.15);
  g.add(lamp);
  for (const [x, z, y, s] of [[-2.0, 1.0, 0.4, 3], [1.45, 0.25, -0.3, 5], [-1.0, 2.2, 0.9, 7]]) { const b = openBox(s); at(b, x, 0, z, y); g.add(b); }
  const jug = jugStand();
  at(jug, -2.6, 0, 0.0);
  g.add(jug);
  const bk = bucket();
  at(bk, -1.2, 0, -0.3);
  g.add(bk);
  g.add(at(G(M(cyl(0.015, 1.3, 6), paint('#9a7a4a'), { at: [0, 0.65, 0] }), M(rbox(0.3, 0.2, 0.06, 0.02), matte('#c9a86a', 0.9), { at: [0, 0.1, 0] })), -2.8, 0, 2.6)); // a broom
  g.lookup = { cots };

  // the light: the lamp's flame and the fire's glow, flickering (pure functions of t)
  const lampL = new THREE.PointLight('#ffc47a', 3.2, 7, 1.6);
  lampL.position.set(0.9, 0.95, -2.0);
  const fireL = new THREE.PointLight('#ff8a3a', 2.4, 5, 1.8);
  fireL.position.set(-0.95, 0.5, -1.75);
  g.add(lampL, fireL);
  timed.push((t) => {
    lampL.intensity = 3.2 * (0.93 + 0.05 * Math.sin(t * 9.1) + 0.03 * Math.sin(t * 23.7));
    fireL.intensity = 2.4 * (0.85 + 0.1 * Math.sin(t * 6.3) + 0.06 * Math.sin(t * 17.9 + 1));
    lamp.userData.flame.scale.set(1, 1.8 + 0.15 * Math.sin(t * 13.3), 1);
  });

  // ================= s1 and back: the hook =================
  // The volunteer sits up in bed B and pulls the stained blanket up at one steady speed (chest at t = 0, chin by the cut)
  const HIP = [0, 0, BEDZ - 0.25];
  const hero = add('hero', VOLS[0], { at: HIP, yaw: 0, face: 'wide' });
  hero.at(-10).sit({ seat: TOP, feetY: TOP, feet: 1.0, lean: -0.3 });
  hero.at(-10).lookAt([0.2, 1.5, 2.5], { dur: 40 });
  const bl = mapped(linenTex('#8f8270', 21, true), 0.92);
  const legs = M(rbox(0.8, 0.1, 0.95, 0.04), bl, { at: [0, TOP + 0.07, BEDZ + 0.5] });
  const pivot = new THREE.Group();
  pivot.position.set(0, TOP + 0.1, HIP[2] + 0.3);
  pivot.rotation.x = -0.3;
  // the pulled-up part: a sheet of the stained linen, curved round his body, its top edge in his fists
  const pg = new THREE.PlaneGeometry(0.64, 1, 12, 1);
  { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 0.32; p.setZ(i, -0.13 * x * x); } pg.computeVertexNormals(); }
  const panel = M(pg, mapped(linenTex('#e6dcc6', 23, true), 0.9, { side: THREE.DoubleSide }), { at: [0, 0.5, 0] });
  pivot.add(panel);
  panel.userData.noCollide = legs.userData.noCollide = true; // (soft bedding: his legs lie under it)
  g.add(legs, pivot);
  for (const s of [-1, 1]) g.add(M(rbox(0.02, 0.24, 0.95, 0.01), bl, { at: [s * 0.42, TOP - 0.03, BEDZ + 0.5] }));
  const len = (tl) => Math.min(0.46, Math.max(0.06, 0.22 + 0.06 * tl));
  const edge = (tl, dx) => { const L = len(tl); return [dx, pivot.position.y + Math.cos(0.3) * L, pivot.position.z - Math.sin(0.3) * L + 0.045]; };
  hero.at(-10).reach((tl) => edge(tl, 0.13), { hand: 'L', hold: 40, in: 0.01 }).reach((tl) => edge(tl, -0.13), { hand: 'R', hold: 40, in: 0.01 });
  const bBlanket = cots[1].children.filter((m) => m.material === cots[1].userData.blanketMat); // (bed B's own blanket: only in s4)
  // the other two in beds A and C, uneasy
  const a = add('volA', VOLS[1], { at: [BEDX[0], 0, BEDZ - 0.25], yaw: 0, face: 'worried' });
  a.at(-10).sit({ seat: TOP, feetY: TOP, feet: 1.0, lean: -0.25 });
  a.at(-10).lookAt([-0.3, 1.2, -1.6], { dur: 40 });
  const c = add('volC', VOLS[2], { at: [BEDC[0], 0, BEDC[1] + 0.25], yaw: Math.PI, face: 'deadpan' });
  c.at(-10).sit({ seat: TOP, feetY: TOP, feet: 1.0, lean: -0.25 });
  c.at(-10).lookAt([0.3, 1.2, -0.6], { dur: 40 });

  // ================= s4: the test =================
  // m1 shakes out a sheet; m2 spreads a blanket on bed A; m3 gags at the stink and runs out of the door
  const m1 = add('m1', VOLS[1], { at: [-0.3, 0, 0.15], yaw: 0.15, face: 'deadpan' });
  const SH = { x: -0.3 + Math.sin(0.15) * 0.4, z: 0.15 + Math.cos(0.15) * 0.4 };
  const shY = (t) => 1.22 + 0.06 * Math.sin(t * 2 * Math.PI * 1.3);
  const corner = (s) => (t) => [SH.x + s * 0.36 * Math.cos(0.15), shY(t), SH.z - s * 0.36 * Math.sin(0.15)];
  m1.at(CUT.s4 - 1).reach(corner(1), { hand: 'L', hold: 20 }).reach(corner(-1), { hand: 'R', hold: 20 });
  m1.at(W.three + 0.3).face('sad');
  const sheetGeo = new THREE.PlaneGeometry(0.76, 0.95, 10, 12);
  const sheet = M(sheetGeo, mapped(linenTex('#ece5d2', 31), 0.9, { side: THREE.DoubleSide }), { cast: true });
  g.add(sheet);
  const base = sheetGeo.attributes.position.array.slice();
  timed.push((t) => {
    const on = between(t, CUT.s4, CUT.s5);
    sheet.visible = on;
    if (!on) return;
    const p = sheetGeo.attributes.position.array, y0 = shY(t);
    for (let i = 0; i < p.length; i += 3) {
      const x = base[i], down = 0.475 - base[i + 1]; // 0 at the top edge
      const wv = 0.07 * (down / 0.95) * Math.sin(down * 7 - t * 8.2) + 0.03 * Math.sin(x * 9 + t * 5);
      p[i] = x; p[i + 1] = -down * (0.97 - 0.05 * Math.sin(t * 8.2)); p[i + 2] = wv;
    }
    sheetGeo.attributes.position.needsUpdate = true;
    sheetGeo.computeVertexNormals();
    sheet.position.set(SH.x, y0 + 0.01, SH.z + 0.04);
    sheet.rotation.set(0, 0.15, 0);
  });
  const m2 = add('m2', VOLS[2], { at: [-0.95, 0, -1.15], yaw: 0.3, face: 'deadpan' });
  const towel = G(M(rbox(0.34, 0.5, 0.02, 0.01), mapped(towelTex('#a83a32', 6), 0.9), { at: [0.12, -0.24, 0] }));
  g.add(towel);
  m2.at(CUT.s4 - 1).hold(towel, { hand: 'L', grip: { pos: [0, 0.03, 0.02], rot: [0, 0, 0] }, carry: [0.45, 0.0, 0.75] });
  m2.at(CUT.s4 - 1).lookAt(towel, { dur: W.stink - CUT.s4 + 1 });
  m2.at(W.stink + 0.2).lookAt([0.7, 1.4, 0.3], { dur: 2.2 }).face('worried');
  const m3 = add('m3', VOLS[0], { at: [0.55, 0, -0.1], yaw: -0.3, face: 'calm' });
  m3.at(CUT.s4 - 1).lookAt(sheet, { dur: 5.5 });
  m3.at(W.three - 0.2).lookAt([0.2, 1.8, 3.0], { dur: 1.6 });
  m3.at(W.stink - 0.05).face('worried');
  const mouth = (t) => { const h = m3.headStage(t, new THREE.Vector3()), r = m3.rootAt(t); return [h.x + Math.sin(r.yaw) * 0.3, h.y - 0.12, h.z + Math.cos(r.yaw) * 0.3]; };
  m3.at(W.stink + 0.1).reach(mouth, { hand: 'R', hold: 30, in: 0.25 });
  m3.at(W.run - 0.1).jogTo([DOOR.x, 0, Z0 + 0.7], { speed: 3.0 }).then.jogTo([DOOR.x - 0.2, 0, Z0 - 2.6], { speed: 3.0 });

  // dust under the runner's feet
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step' && e.t > CUT.s4) dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 2, size: 0.16, color: '#b9a88e', life: 0.45, spread: 0.12, opacity: 0.22, seed: Math.round(e.t * 100) });

  // ---- the flights ----
  const open = {
    name: 'hut one at night: volunteers slept in bedding from yellow fever patients, on purpose', from: CUT.s1, to: CUT.s2, in: 'cut', mood: LAMPLIT, shadow: 9, hazeD: 0.01, pace: 'push',
    T: [CUT.s1, CUT.s2],
    pos: [[0.32, 1.85, 2.05], [0.2, 1.68, 1.2]],
    look: [[0.0, 1.1, -1.9], [0.0, 1.2, -1.95]],
    fov: [42, 40], focusOn: [0, 1.25, BEDZ - 0.35], K: 55, band: 0.04,
  };
  const shots = [
    open,
    { name: 'hut one: sheets, clothes and towels; three volunteers, twenty nights; one man runs out', from: CUT.s4, to: CUT.s5, in: 'cut', mood: LAMPLIT, shadow: 10, hazeD: 0.01, pace: 'push',
      T: [CUT.s4, W.three, W.stink + 0.4, CUT.s5],
      pos: [[0.1, 2.35, 3.05], [0.15, 2.15, 2.8], [0.45, 1.95, 2.5], [0.9, 1.85, 2.3]],
      look: [[0.0, 0.85, -0.9], [0.0, 1.0, -0.6], [0.55, 1.15, -0.3], [1.8, 1.1, -2.2]],
      fov: [54, 50, 46, 44], focus: [3.4, 3.0, 2.6, 3.6], K: 55, band: 0.04 },
    loopBack(open, CUT.back, LENGTH),
  ];
  const labels = [
    ['SHEETS · CLOTHES · TOWELS', { at: [-0.4, 1.95, -0.6], from: W.sheets2, to: W.three - 0.1, size: 0.042 }],
    ['3 MEN · 20 NIGHTS', { at: [0.1, 2.15, -0.3], from: W.three, to: W.stink - 0.1, size: 0.05 }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      // the loop: the closing flight replays the opening's acting, so the last frame is one step before frame 0
      const tl = t >= CUT.back ? t - LENGTH : t;
      const hook = tl < CUT.s2, test = between(t, CUT.s4, CUT.s5);
      for (const n of ['hero', 'volA', 'volC']) cast.get(n).actor.g.visible = hook;
      for (const n of ['m1', 'm2', 'm3']) cast.get(n).actor.g.visible = test;
      towel.visible = test;
      if (test) cast.get('m3').actor.g.visible = t < W.run + 1.6;
      legs.visible = pivot.visible = hook;
      for (const m of bBlanket) m.visible = !hook;
      panel.scale.y = len(tl);
      panel.position.y = len(tl) / 2;
      for (const f of timed) f(t);
      dust.update(t);
      cast.update(tl);
    },
  };
}
