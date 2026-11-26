// 004 place: the COMMITTEE ROOM, 1825. A panelled room with tall windows; the sun comes in behind the table.
//   shot 2   (CUT.s2 to s3)  the plan: a map on the table, Liverpool near us, Manchester far; the red line runs between
//                            them, straight over Chat Moss, while Stephenson leans over it
//   shot 4   (CUT.s4 to s5)  Francis Giles mocks the plan to the seated committee: no engineer in his senses; dig to the bottom
// Local space: floor y = 0, back wall at z = -4.2, side walls at x = +-6; every camera stands at +z. Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, glass, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { smoke } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { STEPHENSON_IN, GILES, MEMBER } from '../crew.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const ROOM_MOOD = {
  ...MOOD.ROOM, sunDir: dir(205, 26), sun: '#ffd6a0', sunI: 4.2,
  top: '#a68a6a', hor: '#ecd6ae', gnd: '#5a4636', glow: 1.2, disc: 0, envI: 0.75,
  haze: '#d2b48e', hazeD: 0.016, charTint: '#fff3dc', charShadow: [0.84, 0.8, 0.82], bloom: 0.6, exposure: 1.0, sat: 1.1,
};
const X0 = -6, X1 = 6, ZB = -4.2, H = 4.4, WT = 0.24;
const WINS = [-2.7, 2.7], WIN_W = 1.8, SILL = 1.0, TOPW = 3.5;
const TABLE = { z: -0.8, w: 5.0, d: 2.0, h: 0.82 };
const TOP = TABLE.h + 0.052; // on the baize
// the map: 0.95 wide, 1.5 long, Liverpool toward us (+z), Manchester away
const MAP = { w: 1.5, d: 1.85, z0: 0.1 };
const mapPt = (u, v) => [-MAP.w / 2 + MAP.w * u, TOP + 0.004, MAP.z0 - MAP.d + MAP.d * v]; // v = canvas y share (0 = far edge)
const ROUTE = [[0.42, 0.88], [0.49, 0.76], [0.47, 0.62], [0.52, 0.48], [0.5, 0.32], [0.56, 0.12]];
const MOSS_UV = [0.53, 0.48];

function mapTex() {
  const r = rng(17);
  return canvasTex(1024, 1616, (c, w, h) => {
    c.fillStyle = '#ecdcb4'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(150,110,60,${0.03 + r() * 0.05})`; c.beginPath(); c.ellipse(r() * w, r() * h, 20 + r() * 90, 10 + r() * 60, r() * 3, 0, 6.283); c.fill(); }
    // the Mersey estuary along the bottom left, the river Irwell at the top
    c.fillStyle = '#8fb3bf';
    c.beginPath(); c.moveTo(0, h * 0.8); c.bezierCurveTo(w * 0.2, h * 0.84, w * 0.3, h * 0.97, w * 0.36, h); c.lineTo(0, h); c.closePath(); c.fill();
    c.strokeStyle = '#8fb3bf'; c.lineWidth = 14; c.beginPath(); c.moveTo(w * 0.36, h); c.bezierCurveTo(w * 0.6, h * 0.86, w * 0.95, h * 0.85, w, h * 0.7); c.stroke();
    c.lineWidth = 10; c.beginPath(); c.moveTo(w * 0.2, 0); c.bezierCurveTo(w * 0.45, h * 0.1, w * 0.7, h * 0.04, w, h * 0.12); c.stroke();
    // roads, fields, little towns
    c.strokeStyle = 'rgba(120,80,50,0.45)'; c.lineWidth = 4; c.setLineDash([14, 10]);
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(r() * w, r() * h); c.bezierCurveTo(r() * w, r() * h, r() * w, r() * h, r() * w, r() * h); c.stroke(); }
    c.setLineDash([]);
    // Chat Moss: a big brown blot with bog tufts
    const [mx, my] = [MOSS_UV[0] * w, MOSS_UV[1] * h];
    c.fillStyle = '#7a5a3a';
    c.beginPath();
    for (let i = 0; i <= 14; i++) { const a = (i / 14) * 6.283, k = 1 + 0.18 * Math.sin(i * 2.7); c.lineTo(mx + Math.cos(a) * 330 * k, my + Math.sin(a) * 170 * k); }
    c.fill();
    c.fillStyle = '#5a3f28';
    for (let i = 0; i < 90; i++) { const a = r() * 6.283, d = Math.sqrt(r()); c.font = '28px serif'; c.fillText('ψ', mx + Math.cos(a) * 290 * d - 8, my + Math.sin(a) * 140 * d + 8); }
    c.fillStyle = '#2a2026'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '800 64px Poppins, "Arial Black", sans-serif';
    c.fillStyle = '#f4e8c8'; c.fillText('CHAT MOSS', mx, my);
    c.fillStyle = '#2a2026';
    c.font = '800 56px Poppins, "Arial Black", sans-serif';
    c.fillText('LIVERPOOL', ROUTE[0][0] * w, ROUTE[0][1] * h + 90);
    c.fillText('MANCHESTER', ROUTE[5][0] * w, ROUTE[5][1] * h - 86);
    c.font = '800 40px Poppins, "Arial Black", sans-serif';
    c.fillText('LIVERPOOL & MANCHESTER RAIL-WAY', w / 2, 44);
    c.font = '800 34px Poppins, "Arial Black", sans-serif';
    c.fillText('PLAN · 1825', w * 0.82, h - 40);
    c.strokeStyle = '#5a3f28'; c.lineWidth = 8; c.strokeRect(12, 12, w - 24, h - 24);
    // compass rose
    c.save(); c.translate(w * 0.12, h * 0.12); c.fillStyle = '#5a3f28';
    for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(0, -60); c.lineTo(12, 0); c.lineTo(-12, 0); c.fill(); }
    c.restore();
  });
}
// tiny toy houses with red roofs, a spire, a chimney
function toyTown(seed, { mill = false, ship = false } = {}) {
  const r = rng(seed), g = new THREE.Group();
  const walls = ['#efe2c4', '#d9b48a', '#c98a64', '#e8d6b0'].map((c) => paint(c, { roughness: 0.5 })), roof = paint('#b5463c', { roughness: 0.4 });
  for (let i = 0; i < 11; i++) {
    const x = (r() - 0.5) * 0.22, z = (r() - 0.5) * 0.14, s = 0.026 + r() * 0.016;
    g.add(M(rbox(s * 1.4, s, s, 0.004), walls[i % 4], { at: [x, s / 2, z] }));
    g.add(M(new THREE.ConeGeometry(s * 0.95, s * 0.7, 4), roof, { at: [x, s + s * 0.35, z], rot: [0, Math.PI / 4, 0], scale: [1.1, 1, 0.75] }));
  }
  g.add(M(rbox(0.03, 0.06, 0.03, 0.004), walls[0], { at: [0.02, 0.03, -0.02] }), M(new THREE.ConeGeometry(0.02, 0.07, 4), paint('#4a5a6a', { roughness: 0.4 }), { at: [0.02, 0.095, -0.02], rot: [0, Math.PI / 4, 0] }));
  if (mill) g.add(M(cyl(0.008, 0.11, 8, 0.011), paint('#8a4a3a', { roughness: 0.5 }), { at: [-0.07, 0.055, 0.04] }));
  if (ship) {
    const s = new THREE.Group();
    s.add(M(rbox(0.09, 0.02, 0.03, 0.008), paint('#3a2a22'), { at: [0, 0.01, 0] }), M(cyl(0.002, 0.08, 4), matte('#6a4e38'), { at: [0, 0.05, 0] }), M(new THREE.PlaneGeometry(0.04, 0.05), matte('#f4efe2', 0.8, { side: THREE.DoubleSide }), { at: [0.01, 0.05, 0], rot: [0, Math.PI / 2, 0] }));
    at(s, -0.16, 0, 0.12, 0.4);
    g.add(s);
  }
  return g;
}
function easelBoard() {
  const g = new THREE.Group(), wd = F.wood(F.PINE, 61);
  for (const [x, z] of [[-0.45, 0.1], [0.45, 0.1], [0, -0.45]]) g.add(M(pipe([[x * 0.4, 1.9, z * 0.2], [x, 0, z]], 0.025, 6, 4), wd));
  g.add(M(rbox(1.0, 0.04, 0.08, 0.01), wd, { at: [0, 0.72, 0.1] }));
  const draw = canvasTex(512, 600, (c, w, h) => {
    c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2026'; c.textAlign = 'center'; c.font = '800 46px Poppins, "Arial Black", sans-serif'; c.fillText('CHAT MOSS', w / 2, 62);
    c.font = '800 26px Poppins, "Arial Black", sans-serif'; c.fillText('SECTION', w / 2, 98);
    // peat band, deep, and the cutting Giles wanted: down to the bottom
    const y0 = 160, y1 = 500;
    c.fillStyle = '#6a4a32'; c.fillRect(30, y0, w - 60, y1 - y0);
    c.fillStyle = '#5a3c28'; for (let y = y0 + 30; y < y1; y += 40) c.fillRect(30, y, w - 60, 8);
    c.fillStyle = '#8f8a80'; c.fillRect(30, y1, w - 60, 60);
    c.strokeStyle = '#2a2026'; c.lineWidth = 4; for (let x = 40; x < w - 30; x += 22) { c.beginPath(); c.moveTo(x, y1 + 6); c.lineTo(x + 16, y1 + 54); c.stroke(); }
    c.fillStyle = '#efe6cf'; c.beginPath(); c.moveTo(150, y0); c.lineTo(362, y0); c.lineTo(300, y1); c.lineTo(212, y1); c.closePath(); c.fill();
    c.strokeStyle = '#c2242a'; c.lineWidth = 9; c.setLineDash([18, 12]); c.beginPath(); c.moveTo(256, y0 + 20); c.lineTo(256, y1 - 30); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#c2242a'; c.beginPath(); c.moveTo(232, y1 - 40); c.lineTo(280, y1 - 40); c.lineTo(256, y1 - 6); c.fill();
    c.fillStyle = '#2a2026'; c.font = '800 30px Poppins, "Arial Black", sans-serif'; c.fillText('BOTTOM', w / 2, y1 + 42);
    c.strokeStyle = '#2a2026'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12);
  });
  const board = M(rbox(1.0, 1.17, 0.03, 0.01), wd, { at: [0, 1.3, 0.12], rot: [-0.12, 0, 0] });
  board.add(M(new THREE.PlaneGeometry(0.94, 1.1), mapped(draw, 0.8), { at: [0, 0, 0.017], cast: false }));
  g.add(board);
  g.userData.board = board;
  return g;
}
function portraitDraw(coat, seed) {
  return (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#3a3a2e'; c.fillRect(0, 0, w, h);
    c.fillStyle = `rgba(255,220,160,0.12)`; c.beginPath(); c.ellipse(w * 0.5, h * 0.4, w * 0.45, h * 0.35, 0, 0, 6.283); c.fill();
    c.fillStyle = coat; c.beginPath(); c.ellipse(w * 0.5, h * 0.95, w * 0.42, h * 0.35, 0, 0, 6.283); c.fill();
    c.fillStyle = '#f1ece0'; c.beginPath(); c.moveTo(w * 0.42, h * 0.62); c.lineTo(w * 0.58, h * 0.62); c.lineTo(w * 0.5, h * 0.78); c.fill();
    c.fillStyle = '#e9d2b4'; c.beginPath(); c.arc(w * 0.5, h * 0.44, w * 0.17, 0, 6.283); c.fill();
    c.fillStyle = r() < 0.5 ? '#d8d4cc' : '#4a3020'; c.beginPath(); c.arc(w * 0.5, h * 0.39, w * 0.18, Math.PI, 0); c.fill();
    c.fillStyle = '#2a2026'; c.fillRect(w * 0.44, h * 0.44, 6, 6); c.fillRect(w * 0.54, h * 0.44, 6, 6);
  };
}

export function buildRoom() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const timed = [];

  // ---- shell: parquet, panelled walls, a corniced ceiling line, two tall windows in the back wall ----
  const floor = M(new THREE.PlaneGeometry(X1 - X0, 11), new THREE.MeshPhysicalMaterial({ map: F.parquetTex('#9a6434', 5), roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.15, envMapIntensity: 1.1 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, ZB + 5.5], cast: false });
  floor.material.map.repeat.set(3, 5.5);
  g.add(floor);
  const plaster = matte('#7d8a64', 0.9), panel = F.wood(F.WALNUT, 3);
  const wall = (w, h, x, y, z, rotY = 0) => { const m = M(rbox(w, h, WT, 0.01), plaster, { at: [x, y, z] }); m.rotation.y = rotY; g.add(m); return m; };
  // back wall around the window holes
  const zw = ZB - WT / 2;
  wall(X1 - X0, SILL, 0, SILL / 2, zw);
  wall(X1 - X0, H - TOPW, 0, (H + TOPW) / 2, zw);
  const edges = [X0, WINS[0] - WIN_W / 2, WINS[0] + WIN_W / 2, WINS[1] - WIN_W / 2, WINS[1] + WIN_W / 2, X1];
  for (let i = 0; i < edges.length; i += 2) wall(edges[i + 1] - edges[i], TOPW - SILL, (edges[i] + edges[i + 1]) / 2, (SILL + TOPW) / 2, zw);
  for (const s of [-1, 1]) { const m = M(rbox(WT, H, 10, 0.01), plaster, { at: [s * (X1 + WT / 2), H / 2, ZB + 5] }); g.add(m); }
  // wainscot and dado rail on the back wall, cornice
  g.add(M(rbox(X1 - X0, 1.0, 0.05, 0.01), panel, { at: [0, 0.5, ZB + 0.025] }), M(rbox(X1 - X0, 0.07, 0.09, 0.02), panel, { at: [0, 1.02, ZB + 0.04] }));
  g.add(M(rbox(X1 - X0, 0.18, 0.16, 0.03), matte('#e8dcc0', 0.6), { at: [0, H - 0.09, ZB + 0.08] }));
  for (let x = X0 + 0.6; x < X1; x += 1.2) g.add(M(rbox(0.9, 0.6, 0.02, 0.01), F.wood(F.WALNUT, 4), { at: [x, 0.5, ZB + 0.06] }));
  for (const x of WINS) { const w = F.sashWindow({ w: WIN_W, sill: SILL, top: TOPW, blind: TOPW - 0.4, wall: WT, color: '#e6dcc4', curtain: '#7a2a32', cols: 3, rows: 3 }); w.position.set(x, 0, ZB); g.add(w); }
  // outside: a grey stone frontage across the street, so the windows are not empty
  const out = M(new THREE.PlaneGeometry(14, 9), mapped(canvasTex(512, 320, (c, w, h) => { c.fillStyle = '#c9c0b0'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,80,70,0.35)'; c.lineWidth = 2; for (let y = 0; y < h; y += 20) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.fillStyle = '#5a6a78'; for (let x = 20; x < w; x += 70) for (let y = 40; y < h - 40; y += 110) c.fillRect(x, y, 34, 70); }), 0.9, { emissive: new THREE.Color('#fff0d6'), emissiveIntensity: 0.35 }), { at: [0, 4, ZB - 9], cast: false });
  out.material.emissiveMap = out.material.map;
  g.add(out);

  // ---- furniture ----
  g.add(at(F.rug(7, 4, { seed: 3, field: '#6a2a2e', border: '#27344f' }), 0, 0, TABLE.z));
  const tb = new THREE.Group();
  at(tb, 0, 0, TABLE.z);
  g.add(tb);
  tb.add(M(rbox(TABLE.w, 0.07, TABLE.d, 0.02), F.wood(F.WALNUT, 7), { at: [0, TABLE.h, 0] }));
  tb.add(M(rbox(TABLE.w - 0.2, 0.012, TABLE.d - 0.2, 0.004), matte('#2f6a44', 0.85), { at: [0, TABLE.h + 0.04, 0] }));
  for (const x of [-2.3, 2.3]) for (const z of [-0.85, 0.85]) tb.add(M(lathe([[0.06, 0], [0.04, 0.1], [0.05, 0.4], [0.035, 0.7], [0.06, TABLE.h - 0.02]], 14), F.wood(F.WALNUT, 8), { at: [x, 0, z] }));
  const CH = [[-1.65, -2.4, 0], [-0.55, -2.4, 0], [0.55, -2.4, 0], [1.65, -2.4, 0], [-2.85, -0.8, Math.PI / 2]];
  CH.forEach(([x, z, y], i) => g.add(at(F.sideChair({ seat: 0.5, pad: i % 2 ? '#2f4a3b' : '#7a3b34' }), x, 0, z, y)));
  // the map and its towns, pins at each end
  const map = F.card(mapTex(), MAP.w, MAP.d, { flat: true, rough: 0.8 });
  map.position.set(0, TOP + 0.002, MAP.z0 - MAP.d / 2);
  g.add(map);
  const L = mapPt(...ROUTE[0]), Mn = mapPt(...ROUTE[5]);
  const tL = toyTown(3, { ship: true }), tM = toyTown(7, { mill: true }); tL.scale.setScalar(1.7); tM.scale.setScalar(1.7);
  g.add(at(tL, L[0] - 0.06, TOP, L[2] + 0.1), at(tM, Mn[0] + 0.05, TOP, Mn[2] - 0.12));
  for (const p of [L, Mn]) g.add(M(cyl(0.004, 0.09, 6), steel(0.2), { at: [p[0], TOP + 0.045, p[2]] }), M(new THREE.SphereGeometry(0.016, 10, 8), paint('#c2242a'), { at: [p[0], TOP + 0.09, p[2]] }));
  // the red line: drawn from Liverpool to Manchester as the narration names them
  const curve = new THREE.CatmullRomCurve3(ROUTE.map(([u, v]) => new THREE.Vector3(...mapPt(u, v)).setY(TOP + 0.012)));
  const tube = new THREE.TubeGeometry(curve, 120, 0.008, 6, false);
  const line = M(tube, paint('#c2242a', { roughness: 0.3 }), { cast: false });
  g.add(line);
  const DRAW0 = W.planned - 0.1, DRAW1 = W.manchester + 0.1;
  const drawK = (t) => ease(clamp01((t - DRAW0) / (DRAW1 - DRAW0)));
  const total = tube.index.count;
  timed.push((t) => { const k = drawK(t); line.visible = k > 0.002; tube.setDrawRange(0, Math.floor((total * k) / 36) * 36); });
  const tipAt = (t) => curve.getPoint(Math.max(0.001, drawK(t))).toArray();
  // table dressing: inkwells, quills, papers, candlesticks, a water jug, a rolled plan
  const quill = () => G(M(cyl(0.004, 0.28, 6), matte('#efe9dc', 0.7), { rot: [0, 0, 1.2] }), M(new THREE.PlaneGeometry(0.05, 0.2), matte('#f4f1e6', 0.8, { side: THREE.DoubleSide }), { at: [-0.05, 0.03, 0], rot: [Math.PI / 2, 0, 1.2] }));
  for (const [x, z] of [[-1.7, -1.55], [1.6, -1.6], [-2.05, -0.5]]) {
    const iw = F.inkwell(); at(iw, x, TOP, z); g.add(iw);
    const q = quill(); at(q, x + 0.08, TOP + 0.12, z, 0.4); g.add(q);
  }
  for (const [x, z, s] of [[-1.15, -1.5, 2], [1.15, -1.45, 3], [2.0, -0.55, 4], [-1.65, -0.45, 5]]) { const p = F.paperStack({ seed: s, h: 0.04 }); at(p, x, TOP, z, (s - 3) * 0.2); g.add(p); }
  const stick = () => G(M(lathe([[0.07, 0], [0.06, 0.02], [0.02, 0.05], [0.015, 0.24], [0.035, 0.26], [0.03, 0.28]], 16), brass(0.18)), M(cyl(0.018, 0.14, 10), matte('#f4efe2', 0.6), { at: [0, 0.35, 0] }), M(new THREE.SphereGeometry(0.018, 8, 6), glow('#ffcf80', 3), { at: [0, 0.44, 0], scale: [0.7, 1.4, 0.7], cast: false }));
  for (const x of [-0.95, 0.95]) g.add(at(stick(), x, TOP, -1.62));
  const jug = M(lathe([[0, 0], [0.07, 0], [0.08, 0.1], [0.05, 0.2], [0.06, 0.24], [0, 0.24]], 20), glass('#cfe6f0', 0.5), { at: [1.75, TOP, -0.35], cast: false });
  g.add(jug);
  g.add(M(cyl(0.05, 0.5, 14), matte('#efe6cf', 0.7), { at: [-1.4, TOP + 0.05, -0.2], rot: [0, 0.4, Math.PI / 2] }));
  // the room's walls: portraits, a clock, a bookcase, a fireplace, a chandelier
  const pA = F.framed(0.9, 1.15, portraitDraw('#2f3b5c', 2), { gilt: true }); at(pA, 0, 2.4, ZB + 0.03); g.add(pA);
  const bc = F.bookcase({ w: 1.6, h: 2.6, seed: 4 }); at(bc, X0 + 0.25, 0, -1.2, Math.PI / 2); g.add(bc);
  const pB = F.framed(0.8, 1.0, portraitDraw('#5a2a32', 5), { gilt: true }); at(pB, X0 + 0.03, 2.4, 1.6, Math.PI / 2); g.add(pB);
  const clk = F.wallClock(0.26); at(clk, X1 - 0.03, 2.8, -1.0, -Math.PI / 2); g.add(clk);
  const fire = new THREE.Group();
  fire.add(M(rbox(1.8, 1.25, 0.4, 0.03), matte('#e8dcc0', 0.6), { at: [0, 0.62, 0] }), M(rbox(2.0, 0.08, 0.5, 0.02), matte('#e8dcc0', 0.5), { at: [0, 1.28, 0.02] }), M(rbox(0.9, 0.75, 0.3, 0.02), matte('#1a1418', 0.9), { at: [0, 0.38, 0.08] }));
  for (let i = 0; i < 5; i++) fire.add(M(new THREE.IcosahedronGeometry(0.07, 0), glow(i % 2 ? '#ff8a3a' : '#ffb24a', 2.4), { at: [-0.2 + i * 0.1, 0.1, 0.18], cast: false }));
  at(fire, X1 - 0.2, 0, 1.3, -Math.PI / 2);
  g.add(fire);
  const chand = new THREE.Group();
  chand.add(M(cyl(0.012, 0.9, 6), brass(0.22), { at: [0, 0.45, 0] }), M(new THREE.TorusGeometry(0.45, 0.02, 8, 32), brass(0.18), { rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; chand.add(M(cyl(0.015, 0.1, 8), matte('#f4efe2', 0.6), { at: [Math.cos(a) * 0.45, 0.06, Math.sin(a) * 0.45] }), M(new THREE.SphereGeometry(0.016, 8, 6), glow('#ffcf80', 3), { at: [Math.cos(a) * 0.45, 0.13, Math.sin(a) * 0.45], scale: [0.7, 1.4, 0.7], cast: false })); }
  at(chand, 0, H - 1.0, TABLE.z);
  g.add(chand);
  const easel = easelBoard();
  at(easel, 3.6, 0, -1.25, -0.75);
  g.add(easel);
  const lamp = new THREE.PointLight('#ffc27a', 2.2, 7, 2);
  lamp.position.set(0, H - 1.2, TABLE.z);
  g.add(lamp);
  const fireLight = new THREE.PointLight('#ff9a4a', 1.4, 4, 2);
  fireLight.position.set(X1 - 0.7, 0.5, 1.3);
  g.add(fireLight);

  // ---- people ----
  // shot 2: Stephenson leans over the map from the far side; shot 4: he sits at the end and listens
  const steph = add('steph', STEPHENSON_IN, { at: [0, 0, -2.3], yaw: 0, face: 'calm' });
  steph.at(-1).reach([-0.25, TOP, -1.95], { hand: 'R' }).reach([0.25, TOP, -1.95], { hand: 'L' });
  steph.at(3.3).lookAt([0, TOP, -0.3], { dur: 1.6 });
  steph.at(W.planned - 0.3).point(tipAt, { hand: 'R', hold: DRAW1 - W.planned + 0.4 }).lookAt(tipAt, { dur: DRAW1 - W.planned + 0.3 });
  steph.at(DRAW1 + 0.2).lookAt([0.05, 1.7, 1.6], { dur: 1 }).face('smug');
  steph.at(CUT.s4 - 0.1).sit({ at: [-2.85, 0, -0.8], yaw: Math.PI / 2, seat: 0.53, blend: 0 });
  steph.at(CUT.s4 - 0.1).reach([-2.3, TOP + 0.02, -0.7], { hand: 'L' }).lookAt([2.6, 1.6, -0.3], { dur: 8 }).face('stern');
  steph.at(W.mocked).face('angry');
  // the committee, seated across the table
  const mem = [0, 1, 2, 3].map((i) => {
    const [x, z] = CH[i];
    const m = add('mem' + i, MEMBER[i], { at: [x, 0, z], yaw: 0, face: 'calm' });
    m.at(-1).sit({ seat: 0.53, blend: 0 });
    return m;
  });
  const giles = add('giles', GILES, { at: [2.75, 0, -0.15], yaw: -1.05, face: 'smug' });
  giles.at(-1).handsOnHips();
  mem.forEach((m, i) => { m.at(CUT.s4 - 0.2).lookAt(giles); m.at(W.mocked + 0.12 + i * 0.09).laugh(1.3 + 0.1 * i); m.at(W.dig).lookAt([3.6, 1.1, -1.2], { dur: 1.0 }); });
  mem[2].at(W.senses + 0.2).nod(2);
  mem[0].at(W.through).nod(2);
  giles.at(W.giles - 0.05).lookAt([0.6, 1.6, 3.4], { dur: 1.2 }).face('smug');
  giles.at(W.mocked).laugh(1.0);
  // he addresses the house (towards the camera) and points at the plan: the members sit behind him, so turning to them
  // would show only the back of his head
  giles.at(W.noEngineer).point([0.07, TOP + 0.05, -0.75], { hand: 'R', hold: 1.4 }).lookAt([0.4, 1.6, 3.6], { dur: 1.2 });
  giles.at(W.senses).shakeHead(2).says(3.0);
  giles.at(W.through - 0.3).point([0.07, TOP + 0.05, -0.75], { hand: 'R', hold: 1.0 });
  giles.at(W.dig - 0.6).turnTo(-0.15, { dur: 0.35 });
  const boardPt = (k) => { const b = easel.userData.board; b.updateWorldMatrix(true, false); const p = new THREE.Vector3(0, 0.38 - 0.62 * k, 0.03); b.localToWorld(p); g.updateWorldMatrix(true, false); g.worldToLocal(p); return p.toArray(); };
  giles.at(W.dig - 0.3).tap(() => boardPt(0.2), [W.dig, 21.95, W.bottom], { hand: 'R' }).lookAt([1.2, 1.6, 3.6], { dur: 0.8 });
  giles.at(W.dig - 0.1).says(0.8);

  // a thin wisp off the candles, the fire
  const wisps = [[-0.95, TOP + 0.5, -1.62], [0.95, TOP + 0.5, -1.62]].map((p, i) => smoke({ at: p, rate: 3, life: 2.4, rise: 0.25, size: [0.03, 0.18], color: '#d9d2d6', opacity: 0.25, soft: true, seed: 5 + i }));
  wisps.forEach((w) => g.add(w.g));
  timed.push((t) => wisps.forEach((w) => w.update(t)));

  const base = { mood: ROOM_MOOD, shadow: 7, hazeD: 0.016, band: 0.06 };
  const shots = [
    { ...base, name: 'room: the plan, Liverpool to Manchester, straight over Chat Moss', from: CUT.s2, to: CUT.s3, in: 'whip', dir: -1,
      T: [CUT.s2, W.planned, W.liverpool, W.manchester + 0.1, CUT.s3],
      pos: [[-0.25, 1.55, 1.25], [-0.05, 2.15, 2.1], [0.2, 2.55, 2.45], [0.25, 2.6, 2.3], [0.5, 1.95, 0.75]],
      look: [[-0.12, TOP + 0.05, -0.1], [0.0, 1.15, -1.1], [0.0, 1.05, -1.25], [0.05, 1.05, -1.35], [0.1, TOP, -0.85]],
      fov: [32, 32, 34, 33, 31], focus: [1.55, 2.6, 4.0, 4.0, 1.95], K: [150, 140, 100, 100, 150] },
    { ...base, name: 'room: Giles mocks the plan; dig to the bottom', from: CUT.s4, to: CUT.s5, in: 'whip', dir: 1,
      T: [CUT.s4, W.giles, W.senses, W.through, W.dig, CUT.s5],
      // Giles stays in frame from his name to the end of his quote, the nearest member laughing beside him
      pos: [[-0.6, 2.4, 6.4], [1.6, 1.9, 6.2], [1.8, 1.85, 6.0], [1.5, 1.95, 5.8], [1.3, 1.8, 5.2], [1.2, 1.75, 5.0]],
      look: [[0.4, 1.2, -1.3], [2.3, 1.4, -0.6], [2.25, 1.3, -0.9], [2.2, 1.2, -1.0], [3.0, 1.3, -0.8], [3.1, 1.25, -0.9]],
      fov: [36, 30, 31, 32, 31, 30], focus: [7.9, 6.5, 6.2, 6.1, 5.5, 5.4], K: [70, 100, 100, 100, 110, 110] },
  ];
  const labels = [
    ['1825', { at: [0.05, TOP + 0.32, -0.32], from: W.y1825, to: W.planned + 0.4, size: 0.07 }],
    ['LIVERPOOL', { at: [L[0], TOP + 0.24, L[2]], from: W.liverpool, to: CUT.s3 - 0.05, size: 0.045, icon: 'dot' }],
    ['MANCHESTER', { at: [Mn[0], TOP + 0.3, Mn[2]], from: W.manchester, to: CUT.s3 - 0.05, size: 0.045, icon: 'dot' }],
    ['FRANCIS GILES', { at: [2.15, 2.35, -0.4], from: W.giles, to: W.senses - 0.1, size: 0.05 }],
    ['IMPOSSIBLE', { at: [1.9, 2.4, -1.0], from: W.senses, to: W.dig - 0.2, icon: 'x', rim: '#ff6b5a', size: 0.058 }],
    ['DIG TO THE BOTTOM', { at: [2.9, 2.0, -1.2], from: W.dig, to: CUT.s5 - 0.05, size: 0.048 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const late = t >= (CUT.s3 + CUT.s4) / 2;
      const on = { steph: true, giles: late, mem0: late, mem1: late, mem2: late, mem3: late };
      for (const r of cast.roles) r.actor.g.visible = !!on[r.name];
      easel.visible = late;
      cast.update(t);
      for (const f of timed) f(t);
    },
  };
}
