// 058 place: THE ART DEPOT, 1945. A brick warehouse full of crates and racks of pictures taken back after the war.
// One flight (CUT.s2 to CUT.s3), staged in depth:
//   near   an open crate in packing straw; an investigator lifts out the "Vermeer" and shows it on "Vermeer"
//   far    a pin board on the back wall: bills of sale joined by a red string; a clerk pins up the painter's photo on
//          "Han van Meegeren" as the string reaches it
// The camera starts on the crate, then pushes past it to the board.
// Local space: floor y = 0, back wall z = BACK, cameras at +z. Everything is a pure function of t.
import * as THREE from 'three';
import { MOOD, dir } from '@kit/toy/env.js';
import { makeCast, makeStickman } from '@kit/actor';
import { tufts, pebbles, ladder, concreteTex } from '@kit/toy/parts.js';
import { placeOn } from '@kit/toy/anchors.js';
import {
  M, G, at, rbox, cyl, pipe, F, paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, signTex, plankTex, rng, crate, TAU, seg, sm, lerp, lerp3,
  INVESTIGATOR, CLERK, painting, drawWindowGirl, drawPortrait, drawReceipt, drawDoctors,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const DEPOT = {
  ...MOOD.ROOM, sunDir: dir(-30, 55), sun: '#f4ecdc', sunI: 2.0, top: '#9aa0a8', hor: '#d8d0c0', gnd: '#4a4038', envI: 1.05,
  haze: '#b8b0a4', hazeD: 0.006, charTint: '#fbf4e6', charShadow: [0.66, 0.66, 0.74], bloom: 0.45, exposure: 1.0, sat: 1.08,
};
const BACK = -3.0;
const CRATE = [0.4, 0, 0.55];
const INV = [0.6, 0, 0.1];
const BOARD = [-0.95, 1.55, BACK + 0.06]; // the pin board's centre on the wall
const CLK = [0.05, 0, -2.62];

function brickTex(base = '#8a4a34', seed = 1, rows = 14, repeat = [1, 1]) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#b4a690'; c.fillRect(0, 0, w, h);
    const bh = h / rows, bw = bh * 2.2;
    for (let y = 0; y < rows; y++) for (let x = -1; x < w / bw + 1; x++) {
      col.set(base).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.12, (r() - 0.5) * 0.12);
      c.fillStyle = '#' + col.getHexString();
      c.fillRect(x * bw + (y % 2) * bw * 0.5 + 2, y * bh + 2, bw - 4, bh - 4);
    }
  }, { repeat });
}

export function buildStore() {
  const g = new THREE.Group(), timed = [];
  // ---- the warehouse: concrete floor, brick walls, high windows, iron roof trusses ----
  g.add(M(new THREE.PlaneGeometry(16, 14), mapped(concreteTex(4, 3), 0.75), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 2], cast: false }));
  const bm = mapped(brickTex('#8a4a34', 3, 14, [5, 2]), 0.85);
  g.add(M(new THREE.BoxGeometry(14, 6, 0.3), bm, { at: [0, 3, BACK - 0.15] }));
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.3, 6, 12), bm, { at: [s * 4.2, 3, 3] }));
  const winTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#dfe8ee'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3a4048'; c.lineWidth = 10; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * w / 4, 0); c.lineTo(i * w / 4, h); c.stroke(); c.beginPath(); c.moveTo(0, i * h / 4); c.lineTo(w, i * h / 4); c.stroke(); } });
  for (const x of [-2.6, 0.4, 3.0]) g.add(M(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ map: winTex, fog: false, color: new THREE.Color('#ffffff').multiplyScalar(1.1) }), { at: [x, 4.3, BACK + 0.01], cast: false }));
  for (const x of [-2.6, 0.4, 3.0]) g.add(M(rbox(1.8, 0.1, 0.2, 0.02), matte('#b8a890', 0.8), { at: [x, 3.65, BACK + 0.08] }));
  for (const z of [-1.5, 1.5]) {
    g.add(M(rbox(8.4, 0.12, 0.12, 0.01), iron(), { at: [0, 5.2, z] }));
    for (let i = -3; i <= 3; i++) g.add(M(cyl(0.025, 0.9, 6), iron(), { at: [i * 1.2, 4.75, z], rot: [0, 0, (i % 2 ? 0.5 : -0.5)] }));
  }
  // lamps hanging from the trusses
  for (const [x, z] of [[0.9, 1.5], [-1.2, -1.5]]) {
    const lp = G(M(cyl(0.008, 1.8, 6), steel(0.3), { at: [0, -0.9, 0] }), M(new THREE.ConeGeometry(0.3, 0.2, 24, 1, true), paint('#2f5a4a', { side: THREE.DoubleSide }), { at: [0, -1.9, 0] }), M(new THREE.SphereGeometry(0.07, 12, 8), glow('#fff0c8', 2.2), { at: [0, -1.95, 0], cast: false }));
    at(lp, x, 5.14, z); lp.userData.floats = true; g.add(lp); // (hanging from a truss)
    const L = new THREE.PointLight('#ffe8c0', 4, 7, 2); L.position.set(x, 3.1, z); g.add(L);
  }

  // ---- the near crate: open, packing straw, the lid leaning on it, a crowbar ----
  const cr = new THREE.Group();
  const plank = mapped(plankTex('#b08a5c', 7, 5), 0.85);
  const CW = 0.95, CD = 0.42, CH = 0.62;
  cr.add(M(rbox(CW, 0.04, CD, 0.01), plank, { at: [0, 0.02, 0] }));
  for (const s of [-1, 1]) cr.add(M(rbox(CW, CH, 0.03, 0.008), plank, { at: [0, CH / 2, s * (CD / 2 - 0.015)] }), M(rbox(0.03, CH, CD, 0.008), plank, { at: [s * (CW / 2 - 0.015), CH / 2, 0] }));
  for (const s of [-1, 1]) for (const y of [0.08, CH - 0.06]) cr.add(M(rbox(CW + 0.02, 0.07, 0.02, 0.006), F.wood('#8a6a44', 4), { at: [0, y, s * (CD / 2 + 0.005)] }));
  cr.add(M(new THREE.PlaneGeometry(0.5, 0.18), mapped(signTex(['No. 2346  ·  FRAGILE'], { w: 512, h: 160, bg: '#c8a878', fg: '#2a1a14', border: null }), 0.8), { at: [0, CH * 0.5, CD / 2 + 0.017], cast: false }));
  // straw sticking out of the top
  const straw = matte('#d8b860', 0.9), r = rng(5);
  for (let i = 0; i < 60; i++) cr.add(M(cyl(0.004, 0.14 + r() * 0.1, 4), straw, { at: [(r() - 0.5) * (CW - 0.1), CH - 0.02 + r() * 0.04, (r() - 0.5) * (CD - 0.08)], rot: [r() * 2 - 1, r() * 3, r() * 2 - 1], cast: false }));
  at(cr, ...CRATE); g.add(cr);
  const lid = M(rbox(CW, 0.03, CD + 0.05, 0.01), plank, { at: [CRATE[0] + 0.72, 0.42, CRATE[2] + 0.05], rot: [0, 0.2, 1.1] });
  g.add(lid);
  g.add(M(pipe([[0, 0, 0], [0, 0.6, 0], [0.05, 0.66, 0.02]], 0.012, 6, 20), steel(0.4), { at: [CRATE[0] - 0.62, 0.012, CRATE[2] + 0.3], rot: [Math.PI / 2, 0, 0.6] }));
  // the "Vermeer": in the crate, then lifted out and shown to us (a pure function of t)
  const verm = painting(0.5, 0.58, drawWindowGirl, { gilt: true });
  verm.userData.floats = true; // (held up in both hands)
  g.add(verm);
  const inCrate = [INV[0] - 0.06, 0.68, CRATE[2] - 0.12], shown = [INV[0] - 0.08, 0.86, INV[2] + 0.38];
  const L0 = W.vermeer1 - 0.45, L1 = W.vermeer1 + 0.35;
  timed.push((t) => {
    const k = sm(seg(t, L0, L1));
    const p = lerp3(inCrate, shown, k);
    p[1] += 0.18 * Math.sin(Math.PI * k);
    verm.position.set(...p);
    verm.rotation.set(-0.08 * k, 0.0, 0);
  });
  const edge = (sx) => () => { const v = new THREE.Vector3(sx * 0.17, 0.27, -0.03); verm.updateWorldMatrix(true, false); verm.localToWorld(v); g.worldToLocal(v); return v.toArray(); };

  // ---- stacks of crates, racks of pictures, a ladder, the office corner ----
  for (const [x, z, s, n, ry] of [[-2.6, -0.4, 0.8, 3, 0.2], [2.3, -1.6, 0.9, 2, -0.3], [2.9, 0.6, 0.7, 3, 0.1], [-3.2, -2.1, 0.9, 2, 0]]) {
    for (let i = 0; i < n; i++) g.add(at(crate(s * (1 - i * 0.08), 11 + i + Math.round(x * 3)), x + (i % 2) * 0.05, i * s * (1 - i * 0.04) * 0.98, z, ry + i * 0.12));
  }
  // a rack of framed pictures standing in slots
  const rack = new THREE.Group();
  rack.add(M(rbox(1.9, 0.08, 0.7, 0.01), F.wood('#7a5a3a', 8), { at: [0, 0.04, 0] }));
  for (let i = 0; i < 9; i++) rack.add(M(cyl(0.012, 1.1, 6), F.wood('#6a4a30', 9), { at: [-0.9 + i * 0.225, 0.6, 0.32] }), M(cyl(0.012, 1.1, 6), F.wood('#6a4a30', 9), { at: [-0.9 + i * 0.225, 0.6, -0.32] }));
  const cols = ['#5a3a24', '#c9a24a', '#3a2a22', '#8a6a3a', '#c9a24a', '#4a3a2a', '#b8963a', '#5a4a3a'];
  for (let i = 0; i < 8; i++) rack.add(M(rbox(0.06, 0.8 - (i % 3) * 0.12, 0.62, 0.01), paint(cols[i], { roughness: 0.4 }), { at: [-0.8 + i * 0.225, 0.08 + (0.8 - (i % 3) * 0.12) / 2, 0] }));
  at(rack, 2.4, 0, -0.1, -Math.PI / 2 + 0.25); g.add(rack);
  g.add(at(ladder(3.0, 0.5, 10), 1.6, 0, BACK + 0.25, 0));
  // the clerk's table under the board: a typewriter, a ledger, a lamp, a stamp
  const desk = F.smallTable({ w: 1.2, d: 0.6, h: 0.76, shelf: true });
  at(desk, -1.95, 0, -2.45, 0.0); g.add(desk);
  const DT = desk.userData.top;
  desk.add(at(F.typewriter({ seed: 3 }), -0.25, DT, 0.0, 0.1), at(F.paperStack({ w: 0.24, d: 0.32, h: 0.05, seed: 4 }), 0.3, DT, 0.05, -0.2), at(F.bankersLamp({ green: '#2f6a4a' }), 0.45, DT, -0.18, -0.5), at(F.rubberStamp(), 0.12, DT, 0.18, 0.3));
  g.add(at(F.filingCabinet({ color: '#5a6a5c', seed: 2 }), -3.4, 0, BACK + 0.35), at(F.wallClock(0.22), 0.7, 3.0, BACK + 0.02));
  g.add(at(F.wasteBasket({ color: '#3f5a4c', seed: 3 }), -1.2, 0, -2.6));
  // packing straw and bits on the floor
  g.add(pebbles([-3.8, -2.8, 3.8, 2.5], 200, 3, ['#8a8074', '#6a6258', '#9a9084']));

  // ---- the pin board: three bills of sale, the red string, the photo ----
  const bd = new THREE.Group();
  bd.add(M(rbox(1.5, 1.0, 0.03, 0.01), mapped(canvasTex(256, 192, (c, w, h) => { const q = rng(9); c.fillStyle = '#b08a5c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${q() < 0.5 ? '70,44,24' : '230,200,150'},${0.1 + q() * 0.15})`; c.fillRect(q() * w, q() * h, 2, 2); } }), 0.9), { at: [0, 0, 0.015] }));
  for (const s of [-1, 1]) bd.add(M(rbox(0.05, 1.05, 0.04, 0.01), F.wood('#5a3a24', 3), { at: [s * 0.76, 0, 0.02] }), M(rbox(1.55, 0.05, 0.04, 0.01), F.wood('#5a3a24', 3), { at: [0, s * 0.51, 0.02] }));
  const slips = [[-0.5, 0.25, 0.1], [-0.15, -0.2, -0.08], [0.15, 0.3, 0.06]];
  slips.forEach(([x, y, rz], i) => {
    bd.add(F.card(canvasTex(160, 200, drawReceipt(i + 1)), 0.2, 0.25, {}).translateX(x).translateY(y).translateZ(0.034).rotateZ(rz));
    bd.add(M(new THREE.SphereGeometry(0.014, 10, 8), paint('#b3262a'), { at: [x, y + 0.1, 0.045] }));
  });
  // a small photo of the picture, pinned at the start of the trail
  bd.add(F.card(canvasTex(160, 180, drawWindowGirl), 0.16, 0.18, {}).translateX(-0.58).translateY(-0.25).translateZ(0.034).rotateZ(0.12));
  at(bd, ...BOARD); g.add(bd);
  // the photo of the painter, pinned on "Han"
  const photo = F.card(canvasTex(200, 240, drawPortrait), 0.24, 0.29, {});
  photo.add(M(new THREE.SphereGeometry(0.016, 10, 8), paint('#b3262a'), { at: [0, 0.12, 0.012] }));
  photo.userData.floats = true; // (in the clerk's hand, then pinned)
  g.add(photo);
  const PIN = [BOARD[0] + 0.5, BOARD[1] - 0.12, BOARD[2] + 0.04];
  const HELD = [CLK[0] - 0.22, 1.02, CLK[2] + 0.36];
  timed.push((t) => {
    const k = sm(seg(t, W.han - 0.45, W.han + 0.05));
    photo.position.set(...lerp3(HELD, PIN, k));
    photo.rotation.set(0, lerp(-0.4, 0, k), lerp(0.05, -0.06, k));
  });
  // the red string: from the small photo, through the bills, to the painter's photo (drawn growing)
  const pts = [[-0.58, -0.17], [-0.5, 0.33], [-0.15, -0.12], [0.15, 0.38], [0.5, -0.02]].map(([x, y]) => new THREE.Vector3(BOARD[0] + x, BOARD[1] + y, BOARD[2] + 0.055));
  const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1);
  const sgeo = new THREE.TubeGeometry(curve, 120, 0.006, 6, false);
  const sm2 = M(sgeo, paint('#d02a2a'), { cast: false });
  g.add(sm2);
  timed.push((t) => { const u = sm(seg(t, W.investigators - 0.1, W.han + 0.1)); sgeo.setDrawRange(0, 36 * Math.round(120 * u)); sm2.visible = u > 0.002; });

  // ---- the people ----
  const cast = makeCast(g, { ground: () => 0 });
  const inv = cast.add('inv', makeStickman(INVESTIGATOR), { at: INV, yaw: 0.05, face: 'calm' });
  inv.at(L0 - 0.75).reach(edge(-1), { hand: 'R', in: 0.3 });
  inv.at(L0 - 0.75).reach(edge(1), { hand: 'L', in: 0.3 });
  inv.at(L0 - 0.2).lookAt(() => [verm.position.x, verm.position.y + 0.15, verm.position.z + 0.9], { dur: 1.4 }); // (from in front of the picture: the hat brim stays off his face)
  inv.at(W.goring - 0.3).lookAt([0.5, 1.6, 4.0], { dur: 2.0 }).face('wide');
  const clk = cast.add('clerk', makeStickman(CLERK), { at: CLK, yaw: -0.25, face: 'think' });
  clk.at(-20).reach(() => photo.position.toArray().map((v, i) => v + [0.08, -0.1, 0.02][i]), { hand: 'R', in: 0.01 });
  clk.at(-20).lookAt([-0.45, 1.45, -1.5], { dur: Infinity }); // (at the board, from a point in front of it: his face stays toward us)
  clk.at(W.meegeren + 0.1).lookAt([0.0, 1.6, 2.5], { dur: 1.2 }).face('smug');

  const shots = [
    { name: 'depot: the "Vermeer" in the crate; the trail of sales to the painter', from: CUT.s2, to: CUT.s3, in: 'whip', mood: DEPOT, shadow: 10, pace: 'push',
      T: [CUT.s2, W.vermeer1 + 0.3, W.collection, W.investigators + 0.4, W.han, CUT.s3],
      pos: [[0.5, 1.75, 4.2], [0.45, 1.68, 3.6], [0.42, 1.66, 3.4], [0.05, 1.75, 2.5], [-0.22, 1.72, 1.1], [-0.24, 1.72, 0.95]],
      look: [[0.38, 1.0, 0.3], [0.4, 1.0, 0.35], [0.4, 1.02, 0.35], [-0.4, 1.4, -2.0], [-0.45, 1.38, -2.8], [-0.45, 1.38, -2.8]],
      fov: [42, 42, 42, 42, 42, 42], focus: [3.95, 3.3, 3.1, 4.5, 3.7, 3.55], K: 40, band: 0.08 },
  ];
  const labels = [
    ['1945', { at: [INV[0] - 0.5, 2.05, INV[2]], from: W.y1945, to: W.goring - 0.1, size: 0.065, rim: '#f6c35a' }],
    ['GÖRING\'S COLLECTION', { at: [CRATE[0], 0.95, CRATE[2] + 0.3], from: W.goring - 0.05, to: W.investigators, size: 0.045, rim: '#ff6b5a' }],
    ['THE SALE', { at: [BOARD[0] - 0.15, BOARD[1] + 0.62, BOARD[2] + 0.2], from: W.sale, to: W.han - 0.1, size: 0.045 }],
    ['HAN VAN MEEGEREN', { at: [PIN[0] + 0.1, PIN[1] + 0.35, PIN[2] + 0.2], from: W.han, to: CUT.s3 - 0.03, size: 0.045, rim: '#f6c35a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) { for (const f of timed) f(t); cast.update(t); },
  };
}
