// 021 place: Hevesy's LAB at Bohr's institute, Copenhagen. One room, built four times, once per story time, so each
// visit has its own light, its own people and its own state (the same set, never a pop between visits):
//   '40'   April 1940, warm amber (flights 1, 5, 6). The hook: Hevesy drops the two medals into the jar of acid while
//          a column of soldiers marches past his window. Later: he lifts the AQUA REGIA bottle, the colleague laughs
//          ("Gold in acid? You'll be there all day."), the bottle goes down label first, the medals fade, the liquid
//          turns orange, and Hevesy puts the jar on the shelf among the other bottles.
//   '43'   December 1943, cold blue, snow outside (flight 8). Two soldiers search the bench and the files; the camera
//          passes them and lands on the jar in plain sight on the shelf. Nobody looks at it or touches it.
//   '45a'  after the war, summer light and dust (flight 10). Hevesy comes back through the door; the jar is still there.
//   '45b'  a little later (flight 11): he lifts a dish of gold powder pulled out of the acid.
//
// Local space: floor y = 0; the back wall's room face at z = BACK (the street is behind it, at -z); cameras at +z.
// The bench runs along x at z = BZ; the reagent shelves stand against the back wall left of the window; the jar's
// place on the shelf is SLOT. Everything is a pure function of t.
import * as THREE from 'three';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint, smoke, snowfall } from '@kit/toy/fx.js';
import { facade, streetLamp, tree } from '@kit/toy/town.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { reagent, beaker, testTubeRack, bunsen, ringStand, mortar, washBottle, balance, makeMedal } from '../props.js';
import {
  LOOK, makeJar, JAR, bottleWall, wallCalendar, signBoard, tileTex, plasterTex, cobbleTex, marchColumn, slingRifle, makeSoldier,
  M, G, at, rbox, cyl, lathe, rng, paint, matte, mapped, metal, brass, steel, glass, glow, canvasTex, inked, seg, sm, lerp, lerp3, clamp01, TAU,
} from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const sky = { top: '#3a78e0', hor: '#c2def4', gnd: '#5a4a3a', glow: 0.7, disc: 0 };
export const LAB40 = { ...sunAt(MOOD.R_ROOM, -22, 44), ...sky, sunI: 2.3, envI: 1.0, haze: '#e6c89a', hazeD: 0.004, sat: 1.3, bloom: 0.9, exposure: 1.0 };
export const LAB43 = { ...sunAt(MOOD.R_COLD, -25, 40), top: '#5a78b4', hor: '#e2ecf6', gnd: '#6a7890', glow: 0.5, disc: 0, sunI: 1.9, hazeD: 0.004, sat: 1.25, bloom: 0.85, vig: 0.22 };
export const LAB45 = { ...sunAt(MOOD.R_ROOM, -18, 46), top: '#2f74e8', hor: '#d6ecf8', gnd: '#5a6a3a', glow: 0.8, disc: 0, sun: '#fff2d6', sunI: 2.5, hazeD: 0.004, sat: 1.32, bloom: 0.95, exposure: 1.03 };

export const BACK = -3.0;
const WT = 0.24, H = 3.4, X0 = -3.6, X1 = 3.6;
const WIN = { x: 0.75, w: 1.5, sill: 0.95, top: 2.85 };
const DOOR = { x: -3.0, w: 0.9, h: 2.3 };
export const TOP = 0.92;
const BENCH = { x: -0.2, z: -1.15, L: 2.8, D: 0.85 };
const SHELF_X = -1.5;
export const SLOT = [-0.95, 0.95 + 0.04 + 0.36, BACK + 0.2]; // the jar's place on the shelf (row 1, x 0.55 from the unit's centre)
const JAR40 = [-0.88, TOP, -1.45]; // (at Hevesy's right hand: his arms never cross his face)
const BOTTLE = [-0.25, TOP, -1.45];
const HEV = [-0.55, 0, -1.86];
const COL = [-1.75, 0, -2.25];

// ---- times (lab '40') ----
const REL = [0.32, 1.5]; // each medal leaves the hand over the jar
const FALL = 0.21, SINK = 0.35;
const FADE = [W.slowly - 0.1, W.away + 0.25];
const ORANGE_T = [W.medals3, W.orange];
const PICK = { jar: W.hevesy3 - 0.56, walk: W.hevesy3 - 0.16, put: W.shelf - 0.36, leave: W.shelf + 0.12 };
const JC = 0.07, BC = 0.12; // the jar and the bottle are held by their middles: their holders' origins sit this high

// ---- the room ----
function room(g, v) {
  const cold = v === '43', old = v === '45a' || v === '45b';
  const tiles = mapped(tileTex(cold ? '#cfe2e8' : '#d6ecd2', cold ? '#9ab8c4' : '#a2c4a0', 3, [6, 2]), 0.45);
  const plaster = mapped(plasterTex(cold ? '#b9d0e2' : '#f2cf86', 5, [3, 2]), 0.9);
  const floorT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#e9dcc0'; c.fillRect(0, 0, w, h); c.fillStyle = cold ? '#3a5a7a' : '#b5452c'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) c.fillRect(i * 64, j * 64, 64, 64); c.strokeStyle = 'rgba(0,0,0,0.15)'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } }, { repeat: [6, 6] });
  g.add(M(new THREE.PlaneGeometry(X1 - X0, 7), new THREE.MeshPhysicalMaterial({ map: floorT, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, BACK + 3.5], cast: false }));
  // the back wall, in pieces round the door and the window: tiles to 1.3 m, plaster above
  const wall = (x0, x1, y0, y1) => {
    if (x1 - x0 < 0.01 || y1 - y0 < 0.01) return;
    const a = Math.max(y0, 0), b = Math.min(y1, 1.3), cx = (x0 + x1) / 2, w = x1 - x0;
    if (b > a) g.add(M(new THREE.BoxGeometry(w, b - a, WT), tiles, { at: [cx, (a + b) / 2, BACK - WT / 2], cast: false }));
    const c = Math.max(y0, 1.3);
    if (y1 > c) g.add(M(new THREE.BoxGeometry(w, y1 - c, WT), plaster, { at: [cx, (c + y1) / 2, BACK - WT / 2], cast: false }));
  };
  const dx0 = DOOR.x - DOOR.w / 2, dx1 = DOOR.x + DOOR.w / 2, wx0 = WIN.x - WIN.w / 2, wx1 = WIN.x + WIN.w / 2;
  wall(X0, dx0, 0, H); wall(dx0, dx1, DOOR.h, H); wall(dx1, wx0, 0, H); wall(wx0, wx1, 0, WIN.sill); wall(wx0, wx1, WIN.top, H); wall(wx1, X1, 0, H);
  g.add(M(new THREE.BoxGeometry(X1 - X0, 0.06, WT + 0.04), paint('#3a6a4a', { roughness: 0.4 }), { at: [0, 1.3, BACK - WT / 2 + 0.02], cast: false })); // the tile cap rail
  for (const s of [-1, 1]) {
    const x = s < 0 ? X0 : X1;
    g.add(M(new THREE.PlaneGeometry(7, 1.3), tiles, { at: [x, 0.65, BACK + 3.5], rot: [0, -s * Math.PI / 2, 0], cast: false }));
    g.add(M(new THREE.PlaneGeometry(7, H - 1.3), plaster, { at: [x, 1.3 + (H - 1.3) / 2, BACK + 3.5], rot: [0, -s * Math.PI / 2, 0], cast: false }));
  }
  g.add(M(new THREE.PlaneGeometry(X1 - X0, 7), matte(cold ? '#d6e2ea' : '#f6ead0'), { at: [0, H, BACK + 3.5], rot: [Math.PI / 2, 0, 0], cast: false }));
  // the window (sash, glass, a blind) and the door (frame, an open or shut leaf, a dark corridor)
  const win = F.sashWindow({ w: WIN.w, sill: WIN.sill, top: WIN.top, blind: 2.6, wall: WT, color: '#f4efe2', curtain: cold ? '#3a5a8a' : '#c8452c', cols: 2, rows: 1 });
  at(win, WIN.x, 0, BACK);
  g.add(win);
  if (cold) { // frost in the pane corners
    const fr = canvasTex(256, 256, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.72); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(240,248,255,0.85)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    g.add(M(new THREE.PlaneGeometry(WIN.w - 0.06, WIN.top - WIN.sill - 0.06), new THREE.MeshBasicMaterial({ map: fr, transparent: true, depthWrite: false }), { at: [WIN.x, (WIN.sill + WIN.top) / 2, BACK - WT * 0.55 + 0.004], cast: false }));
  }
  const dark = paint('#5a3a24', { roughness: 0.4 });
  for (const s of [-1, 1]) g.add(inked(M(rbox(0.09, DOOR.h + 0.09, 0.07, 0.01), dark, { at: [DOOR.x + s * (DOOR.w / 2 + 0.045), (DOOR.h + 0.09) / 2, BACK + 0.03] })));
  g.add(inked(M(rbox(DOOR.w + 0.2, 0.09, 0.08, 0.01), dark, { at: [DOOR.x, DOOR.h + 0.045, BACK + 0.035] })));
  const leaf = new THREE.Group();
  leaf.add(inked(M(rbox(DOOR.w - 0.04, DOOR.h - 0.02, 0.05, 0.012), paint('#7a4a2a', { roughness: 0.38 }), { at: [DOOR.w / 2 - 0.02, DOOR.h / 2, 0] })));
  leaf.add(M(new THREE.PlaneGeometry(0.5, 0.7), glass('#cfe2ea', 0.5), { at: [DOOR.w / 2, 1.55, 0.027], cast: false }));
  leaf.add(M(new THREE.PlaneGeometry(0.34, 0.12), new THREE.MeshStandardMaterial({ map: F.labelTex(['LAB 3']), roughness: 0.6 }), { at: [DOOR.w / 2, 1.08, 0.027], cast: false }));
  leaf.add(M(new THREE.SphereGeometry(0.03, 10, 8), brass(0.2), { at: [DOOR.w - 0.1, 1.0, 0.05] }));
  leaf.position.set(DOOR.x - DOOR.w / 2 + 0.02, 0, BACK - 0.03);
  leaf.rotation.y = v === '45a' ? -1.45 : 0; // (after the war: standing open into the room, against the side wall)
  g.add(leaf);
  g.add(M(new THREE.BoxGeometry(DOOR.w + 0.6, 3, 2.2), matte('#4a3a30', 0.95, { side: THREE.BackSide }), { at: [DOOR.x, 1.5, BACK - WT - 1.1], cast: false })); // the corridor beyond
  g.add(M(new THREE.PlaneGeometry(DOOR.w + 0.4, 2.4), matte('#7a6a58'), { at: [DOOR.x, 0.002, BACK - WT - 1.0 + 0.2], rot: [-Math.PI / 2, 0, 0], cast: false })); // (the corridor floor runs through the doorway)
  // lamps
  for (const x of [-1.2, 1.4]) { const p = F.pendant({ drop: 0.9, lit: !old }); at(p, x, H, -1.0); g.add(p); }
  const warm = new THREE.PointLight(cold ? '#cfe0ff' : '#ffcf8a', cold ? 4 : 7, 7, 1.8); warm.position.set(-0.3, 2.4, -0.6); g.add(warm);
  const ll = new THREE.PointLight('#ffb870', old ? 0 : 3, 4, 2); ll.position.set(-1.2, 2.3, -1.6); g.add(ll);
  return { leaf };
}

// the street behind the window: pavement, cobbles, the houses opposite; snow in 1943
function street(g, v) {
  const cold = v === '43';
  const out = new THREE.Group();
  const cob = mapped(cobbleTex(3, [10, 6], cold ? '#e8eef6' : '#9a8a7a', cold ? '#c2cede' : '#3e3630'), 0.85);
  out.add(M(new THREE.PlaneGeometry(44, 14), cob, { rot: [-Math.PI / 2, 0, 0], at: [2, 0, -10.5], cast: false }));
  out.add(M(rbox(16, 0.12, 1.6, 0.02), matte(cold ? '#f4f8fc' : '#b8ab98'), { at: [5.8, 0.04, BACK - WT - 0.8], cast: false })); // (stops short of the corridor behind the door)
  const cols = cold ? ['#d8c09a', '#b8786a', '#e8d8b8', '#7aa4a8'] : ['#f2b53a', '#d9533a', '#f4e2b8', '#3fa39a', '#e88a3a'];
  for (let i = 0; i < 5; i++) {
    const f = facade({ color: cols[i % cols.length], w: 5, h: 7 + (i % 2) * 1.5, seed: 30 + i, trim: '#fff4dc', shutter: ['#2f5a8a', '#2f8f5a', '#8a2f2f'][i % 3], awning: [['#e8452c', '#fff4dc'], ['#2a5fd0', '#fff4dc'], ['#2f8f5a', '#fff4dc']][i % 3], sign: [null, 'BAGERI', null, 'KAFFE', null][i] });
    f.position.set(-10 + i * 5.05, 0, -15.5);
    out.add(f);
    if (cold) out.add(M(rbox(5.1, 0.22, 1.4, 0.08), matte('#ffffff'), { at: [-10 + i * 5.05, 7.2 + (i % 2) * 1.5, -16.0], cast: false }));
  }
  for (const x of [-4.5, 5.5]) { const l = streetLamp(); l.position.set(x, 0, -4.4); out.add(l); }
  const tr = tree(5, 7, cold ? ['#c8d4e2', '#dfe8f2', '#f2f6fa'] : ['#3fa34d', '#52b85a', '#6cc86a']); tr.position.set(3.2, 0, -13.2); out.add(tr);
  g.add(out);
  return out;
}

// ---- the bench: black top, cupboards and drawers, a rail of glassware ----
function bench(g, v) {
  const b = new THREE.Group(), wd = paint('#8a5a32', { roughness: 0.42, clearcoat: 0.4 }), dk = paint('#6a4024', { roughness: 0.45 });
  b.add(inked(M(rbox(BENCH.L - 0.1, TOP - 0.06, BENCH.D - 0.1, 0.02), wd, { at: [0, (TOP - 0.06) / 2, 0] })));
  b.add(inked(M(rbox(BENCH.L, 0.06, BENCH.D, 0.015), paint('#24242c', { roughness: 0.18, clearcoat: 1 }), { at: [0, TOP - 0.03, 0] })));
  for (let i = 0; i < 6; i++) {
    const x = -BENCH.L / 2 + 0.25 + i * ((BENCH.L - 0.5) / 5);
    b.add(M(rbox(0.38, 0.16, 0.02, 0.006), dk, { at: [x, TOP - 0.17, BENCH.D / 2 - 0.04] }));
    b.add(M(rbox(0.38, 0.5, 0.02, 0.006), dk, { at: [x, 0.33, BENCH.D / 2 - 0.04] }));
    b.add(M(cyl(0.012, 0.1, 8), brass(0.2), { at: [x, TOP - 0.17, BENCH.D / 2 - 0.02], rot: [0, 0, Math.PI / 2] }));
    b.add(M(new THREE.SphereGeometry(0.012, 8, 6), brass(0.2), { at: [x + 0.14, 0.45, BENCH.D / 2 - 0.02] }));
  }
  at(b, BENCH.x, 0, BENCH.z);
  g.add(b);
  // dressing on the bench (kept off the camera's paths and out of the hands' way)
  const on = (o, x, z, ry = 0) => { at(o, x, TOP, z, ry); g.add(o); return o; };
  const lit = v === '40' || v === '45b';
  const rs = on(ringStand(0.55), 0.55, -1.42); const bu = on(bunsen(lit), 0.55, -1.4);
  { const bk = on(beaker(0.12, 0.05, '#7ac36a', 0.55), 0.55, -1.42); bk.position.y = TOP + 0.3; bk.userData.floats = true; } // (on the stand's ring)
  on(testTubeRack(6, 3), 0.15, -1.05, 0.1);
  on(mortar(), 0.95, -0.95);
  on(washBottle(), -1.35, -1.0);
  on(balance(), 0.9, -1.38, -0.2);
  on(beaker(0.14, 0.06, '#5fb4e6', 0.5), -1.2, -1.35);
  on(beaker(0.1, 0.045, '#e2593a', 0.4), -1.05, -0.95);
  on(reagent('HNO₃', '#f2e6b0', { h: 0.22, r: 0.05, band: '#2a5fd0' }), -1.45, -1.4);
  on(reagent('HCl', '#e8f0f2', { h: 0.24, r: 0.05, band: '#2f8f5a' }), 0.05, -1.45);
  const book = F.paperStack({ w: 0.24, d: 0.32, h: 0.04, seed: 5, color: '#2f5a8a' }); on(book, 0.35, -0.95, 0.3);
  return { rs, bu };
}

// the desk on the right (typewriter, lamp, papers) and a filing cabinet with a drawer that can slide out
function desk(g, v) {
  const d = F.desk({ w: 1.3, d: 0.72, h: 0.78, base: F.OAK, leather: '#2f5a4a', seed: 21 });
  at(d, 2.45, 0, -2.25);
  g.add(d);
  const top = 0.78;
  const lamp = F.bankersLamp({ lit: v !== '45a' && v !== '45b' }); at(lamp, 2.0, top, -2.4, 0.4); g.add(lamp);
  if (v !== '43') { const tw = F.typewriter({ seed: 3 }); at(tw, 2.55, top, -2.2, -0.2); g.add(tw); }
  const pap = F.paperStack({ w: 0.3, d: 0.4, h: 0.05, seed: 9 }); at(pap, 2.95, top, -2.3, 0.2); g.add(pap);
  const cab = new THREE.Group(), body = paint('#4f7a6a', { roughness: 0.35, clearcoat: 0.6 });
  cab.add(inked(M(rbox(0.55, 1.3, 0.6, 0.014), body, { at: [0, 0.65, 0] })));
  for (let i = 0; i < 3; i++) if (i !== 1) cab.add(M(rbox(0.5, 0.36, 0.03, 0.01), paint('#5a8a78', { roughness: 0.35 }), { at: [0, 0.27 + i * 0.4, 0.31] }));
  const drawer = new THREE.Group();
  drawer.add(inked(M(rbox(0.5, 0.36, 0.03, 0.01), paint('#5a8a78', { roughness: 0.35 }), { at: [0, 0, 0.31] }), 0.006));
  drawer.add(M(rbox(0.46, 0.3, 0.5, 0.01), matte('#3a5a4e'), { at: [0, -0.01, 0.06] }));
  for (let k = 0; k < 6; k++) drawer.add(M(new THREE.PlaneGeometry(0.42, 0.26), matte(['#efe6d0', '#e6d8b0'][k % 2]), { at: [0, 0.0, -0.12 + k * 0.05], cast: false }));
  drawer.add(M(rbox(0.17, 0.06, 0.01, 0.003), brass(0.25), { at: [0, 0.09, 0.33], cast: false }));
  drawer.position.y = 0.67;
  cab.add(drawer);
  at(cab, 3.15, 0, -1.25, -Math.PI / 2);
  g.add(cab);
  return { drawer, cab };
}

// wall dressing: the shelves of bottles, a clock, a chart, a blackboard, a calendar, a sink, a radiator, a sign
function walls(g, v, jarOnShelf) {
  const old = v === '45a' || v === '45b';
  const bw = bottleWall({ w: 1.7, d: 0.26, gapW: 0.17, rows: 3, base: 0.95, step: 0.36, seed: 11, gap: [1, 0.55], dust: old ? 1 : 0 });
  at(bw, SHELF_X, 0, BACK);
  g.add(bw);
  g.add(at(signBoard(['REAGENTS'], 0.9, 0.2, { bg: '#f3e2b8', fg: '#2a1e18', border: '#b8862c' }), SHELF_X, 2.3, BACK + 0.03));
  const clk = F.wallClock(0.22); at(clk, 2.95, 2.5, BACK); g.add(clk);
  const cal = v === '43' || old ? wallCalendar('DECEMBER', 1943, { band: '#2a5fd0' }) : wallCalendar('APRIL', 1940, { band: '#c8262e', circle: 9 });
  at(cal, 2.15, 1.85, BACK); g.add(cal);
  // a chart of the elements (our own drawing: coloured blocks) on the right wall
  const chart = F.framed(1.4, 0.9, (c, w, h) => { c.fillStyle = '#f6eedb'; c.fillRect(0, 0, w, h); const cols = ['#e8452c', '#ffd23a', '#3fb6c9', '#7ac36a', '#c06ad0', '#ff8a5a']; for (let j = 0; j < 7; j++) for (let i = 0; i < 18; i++) { if (j === 0 && i > 0 && i < 17) continue; if ((j === 1 || j === 2) && i > 1 && i < 12) continue; c.fillStyle = cols[(i + j * 3) % cols.length]; c.fillRect(8 + i * (w - 16) / 18, 30 + j * (h - 40) / 7, (w - 16) / 18 - 3, (h - 40) / 7 - 3); } c.fillStyle = '#26202a'; c.font = `800 ${h * 0.07}px Poppins, sans-serif`; c.textAlign = 'center'; c.fillText('THE ELEMENTS', w / 2, 22); }, { seed: 4 });
  at(chart, X1 - 0.02, 1.95, -0.6, -Math.PI / 2); g.add(chart);
  const bb = F.blackboard({ w: 1.6, h: 1.0, draw: (c, w, h) => { c.fillStyle = 'rgba(236,240,226,0.9)'; c.font = `${h * 0.16}px ${F.CHALK}`; c.fillText('Au + HNO₃ + HCl', w * 0.06, h * 0.3); c.fillStyle = 'rgba(240,214,122,0.95)'; c.fillText('= ?', w * 0.06, h * 0.55); c.fillStyle = 'rgba(236,240,226,0.9)'; c.fillText('E = mc²', w * 0.5, h * 0.8); } });
  at(bb, X0 + 0.02, 1.8, -0.8, Math.PI / 2); g.add(bb);
  const rad = F.radiator({ w: 1.1, h: 0.55, color: '#e6dcc8' }); at(rad, WIN.x, 0.12, BACK + 0.08); g.add(rad);
  // a stone sink with a brass tap at the left end
  const sink = G(inked(M(rbox(0.7, 0.85, 0.55, 0.02), paint('#e6e2d8', { roughness: 0.3 }), { at: [0, 0.425, 0] })), M(rbox(0.56, 0.05, 0.42, 0.02), matte('#9aa0a8'), { at: [0, 0.83, 0] }), inked(M(new THREE.TorusGeometry(0.08, 0.015, 8, 16, Math.PI), brass(0.2), { at: [0, 1.0, -0.2], rot: [0, Math.PI / 2, 0] }), 0.005));
  at(sink, X0 + 0.4, 0, -1.9, Math.PI / 2); g.add(sink);
  g.add(at(signBoard(['ACIDS!', 'HANDS OFF'], 0.46, 0.3, { bg: '#ffd23a', fg: '#26202a', border: '#26202a' }), SHELF_X + 0.62, 0.62, BACK + 0.42));
  // a coat stand with a brolly by the door (in 1945, cobwebs on the shelves)
  const cs = F.coatStand({ coat: v === '43' ? '#6e7566' : '#b39a6b', scarf: '#c8452c', hat: '#5a4a3c' }); at(cs, -2.25, 0, -0.2); g.add(cs);
  if (old) {
    const web = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 24 }, (_, i) => { const a = (i >> 1) * 0.5, r0 = i % 2 ? 0.22 : 0.0; return new THREE.Vector3(Math.cos(a) * r0, -Math.sin(a) * r0, 0); })), new THREE.LineBasicMaterial({ color: '#f4f4f0', transparent: true, opacity: 0.55 }));
    web.position.set(SHELF_X - 0.82, 2.25, BACK + 0.29); g.add(web);
  }
  return { bw };
}

export function buildLab(v = '40') {
  const g = new THREE.Group(), timed = [];
  const { leaf } = room(g, v);
  street(g, v);
  const { bu } = bench(g, v);
  const { drawer, cab } = desk(g, v);
  const cabinet43 = { cab, drawer }; // (in 1943 the filing cabinet stands by the shelves, where a soldier searches it)
  walls(g, v);
  const cast = makeCast(g, { ground: () => 0 });
  const MOODV = v === '40' ? LAB40 : v === '43' ? LAB43 : LAB45;

  // ---- the jar ----
  const jar = makeJar({ lid: false });
  const J = jar.userData;
  g.add(jar);
  const ORANGE_C = new THREE.Color('#ff9a10'), PALE = new THREE.Color('#f6e7a0'), CLEAR = new THREE.Color('#f2f0d8'), _c = new THREE.Color();
  if (v === '43' || v === '45a') { at(jar, ...SLOT); J.setColor('#ff9a10', 0.8, 1.0); J.setLevel(0.13); } // (the same orange as in 1940)
  if (v === '45b') { at(jar, -1.0, TOP, -1.45); J.setColor('#f4eed0', 0.1, 0.25); J.setLevel(0.12); }
  const shots = [];

  if (v === '40') {
    g.remove(jar);
    const jarH = G(jar);
    jar.position.y = -JC;
    at(jarH, JAR40[0], JAR40[1] + JC, JAR40[2]);
    g.add(jarH);
    J.setLevel(0.13);
    // ---- the medals: in Hevesy's hands over the jar, dropped in, sinking, then fading in the acid ----
    const medals = [makeMedal({ name: 'MAX VON LAUE', r: 0.07, t: 0.013 }), makeMedal({ name: 'JAMES FRANCK', r: 0.07, t: 0.013 })]; // (a little larger than life, to read in the hook)
    medals.forEach((m) => { m.userData.floats = true; m.userData.carried = true; }); // (in the hand, falling, then in the liquid)
    // both medals go in from his right hand: the first from the start; the second he takes from his left hand
    // each held up by its top edge, between finger and thumb, beside his face: the first over the jar, the second at his left
    const HOLD = [[JAR40[0] + 0.01, 1.27, JAR40[2] - 0.02], [JAR40[0] + 0.03, 1.27, JAR40[2]]];
    const P2 = [-0.22, 1.27, -1.5], SWAP = [-0.42, 1.05, -1.52], TAKE = [0.45, 0.8, 0.88, 1.3];
    const TOPE = 0.075; // (hand above the medal's centre: on its top edge)
    const m2 = (t) => t < TAKE[0] ? P2 : t < TAKE[2] ? lerp3(P2, SWAP, sm(seg(t, TAKE[0], TAKE[1]))) : lerp3(SWAP, HOLD[1], sm(seg(t, TAKE[2], TAKE[3])));
    const up = (p, dx = 0) => [p[0] + dx, p[1] + TOPE, p[2]];
    const rHand = (t) => t < REL[0] + 0.1 ? up(HOLD[0]) : t < TAKE[2] ? lerp3(up(HOLD[0]), [SWAP[0] - 0.075, SWAP[1], SWAP[2]], sm(seg(t, REL[0] + 0.1, TAKE[2]))) : up(m2(t));
    const lHand = (t) => up(m2(Math.min(t, TAKE[2])));
    const REST = [{ p: [-0.025, 0.016, 0.012], r: [-Math.PI / 2 + 0.28, 0.3, 0.2] }, { p: [0.03, 0.03, -0.01], r: [-Math.PI / 2 - 0.35, -0.5, -0.25] }];
    medals.forEach((m) => g.add(m));
    const surf = TOP + 0.13;
    const medalAt = (i, t) => {
      const m = medals[i], h = HOLD[i], r = REST[i], t0 = REL[i];
      const base = jarH.position;
      const rest = [base.x + r.p[0], base.y - JC + r.p[1], base.z + r.p[2]];
      if (t < t0) { m.position.set(...(i === 0 ? h : m2(t))); m.rotation.set(0.05, 0.25 * (i ? -1 : 1), 0); }
      else if (t < t0 + FALL) { const u = t - t0; m.position.set(h[0], h[1] - 0.5 * 9.8 * u * u, h[2]); m.rotation.set(0.15 + u * 4, 0.4 * (i ? -1 : 1), u * 2); }
      else { const u = sm((t - t0 - FALL) / SINK); const p = lerp3([h[0], surf, h[2]], rest, u); m.position.set(...p); m.rotation.set(lerp(0.15 + FALL * 4, r.r[0], u), lerp(0.4 * (i ? -1 : 1), r.r[1], u), lerp(FALL * 2, r.r[2], u)); }
      m.userData.fade(sm(seg(t, FADE[0] + i * 0.25, FADE[1] - (1 - i) * 0.2)));
    };
    const splash = puffs();
    REL.forEach((t0, i) => splash.burst(t0 + FALL, [HOLD[i][0], surf + 0.01, HOLD[i][2]], { count: 7, size: 0.035, color: ['#fff6d0', '#f6e7a0'], life: 0.45, spread: 0.07, rise: 0.25, opacity: 0.85, seed: 3 + i }));
    g.add(splash.g);
    const fizz = smoke({ at: () => [jarH.position.x, jarH.position.y + 0.05, jarH.position.z], rate: 6, life: 1.3, rise: 0.22, size: [0.03, 0.12], color: ['#fff2c8', '#ffd08a'], opacity: 0.22, seed: 9, soft: true, from: REL[0] + 0.3, to: W.away + 0.4 });
    g.add(fizz.g);
    const shine = glint([{ at: () => [jarH.position.x, jarH.position.y - 0.01, jarH.position.z + 0.08], size: 0.12, t0: W.orange, dur: 0.4, color: '#ffc070' }, { at: [BOTTLE[0] + 0.03, TOP + 0.2, BOTTLE[2] + 0.06], size: 0.1, t0: W.aqua, dur: 0.35 }, { at: [HOLD[0][0], HOLD[0][1], HOLD[0][2] + 0.03], size: 0.3, t0: -0.1, dur: 0.45 }, { at: () => { const p = m2(0); return [p[0], p[1], p[2] + 0.03]; }, size: 0.22, t0: 0.12, dur: 0.4 }]);
    g.add(shine.g);
    timed.push((t) => {
      medalAt(0, t); medalAt(1, t);
      const k = sm(seg(t, ORANGE_T[0], ORANGE_T[1]));
      _c.copy(PALE).lerp(ORANGE_C, k);
      J.setColor(_c, 0.3 + 0.5 * k, 0.45 + 0.55 * k); // (opaque and glowing once orange: thin, it read pink through the glass) // (deep and glowing: thin, it read pink on the dark shelf)
      J.bubbles(t, t < REL[0] + FALL ? 0 : t < W.away + 0.3 ? 0.9 : t < W.hevesy3 - 0.5 ? 0.25 : 0);
      splash.update(t); fizz.update(t); shine.update(t);
    });

    // ---- the AQUA REGIA bottle (amber, a big label) ----
    const bottle = reagent('AQUA REGIA', '#f2a24a', { h: 0.3, r: 0.065, amber: true, sub: 'NITRIC + HYDROCHLORIC', band: '#c8262e' });
    const bottleH = G(bottle);
    bottle.position.y = -BC;
    at(bottleH, BOTTLE[0], BOTTLE[1] + BC, BOTTLE[2], 0.0);
    g.add(bottleH);

    // ---- people ----
    const hev = cast.add('hevesy', makeStickman(LOOK.hevesy), { at: HEV, yaw: 0, face: 'stern', contact: false }); // (staged clear of the set; the solver pulled his hand off the shelf slot)
    // the hook: hands over the jar, each medal let go on its word; a held deadpan look to the lens on "On purpose"
    hev.at(-1).reach(rHand, { hand: 'R', hold: REL[1] + 1 + 0.15, in: 0.2 });
    hev.at(-1).reach(lHand, { hand: 'L', hold: 1 + TAKE[2] + 0.05, in: 0.2 });
    hev.at(-1).lookAt([-0.75, 1.25, -0.4], { dur: 1 + 2.3 }); // (toward the jar and the lens: his face three-quarter, not his crown)
    hev.at(W.purpose - 0.45).lookAt([-0.25, 1.4, 0.5], { dur: W.outside - W.purpose + 0.45 }).face('deadpan');
    hev.at(W.purpose).handsOnHips({ dur: 1.6 }).face('smug');
    hev.at(W.outside).lookAt([WIN.x + 0.3, 1.5, BACK - 4], { dur: 2.8 }).face('stern');
    hev.at(W.troops).face('worried');
    // flight 5: he lifts the acid bottle; flight 6: sets it down, label to us; the jar onto the shelf
    hev.at(CUT.acid - 0.5).face('stern');
    hev.at(W.reached - 0.15).pickUp(bottleH, { hand: 'L', grip: { pos: [0, 0, 0], rot: [0, 0, 0] } });
    hev.at(W.laughed).lookAt([1.2, 1.5, 1.0], { dur: 3.0 }).face('deadpan');
    hev.at(W.but - 0.2).putDown(bottleH, [BOTTLE[0], BOTTLE[1] + BC, BOTTLE[2]], { hand: 'L', rot: [0, 0.27, 0] });
    hev.at(W.eats - 0.2).lookAt([-0.1, 1.35, 0.4], { dur: 1.6 }).face('smug');
    hev.at(W.slowly).lookAt([JAR40[0], TOP, JAR40[2]], { dur: 2.2 });
    hev.at(PICK.jar).pickUp(jarH, { hand: 'R', grip: { pos: [0, 0, 0], rot: [0, 0, 0] }, dur: 0.35 });
    hev.at(PICK.walk).walkTo([SLOT[0] + 0.2, 0, -2.34], { yaw: -Math.PI / 2, speed: 1.6 }); // (side-on to the shelf: his right hand to it, his face to us)
    hev.at(PICK.put).putDown(jarH, [SLOT[0], SLOT[1] + JC, SLOT[2]], { hand: 'R', dur: 0.36 });
    hev.at(PICK.put - 0.1).lookAt([-0.9, 1.5, -0.5], { dur: 1.0 }).face('smug'); // (a look to the lens as it goes on the shelf)
    hev.at(PICK.leave).walkTo([0.45, 0, -2.55], { yaw: -0.3, speed: 2.2 });
    hev.at(PICK.leave + 0.6).face('smug');

    const col = cast.add('colleague', makeStickman(LOOK.colleague), { at: COL, yaw: 0.75, face: 'calm' });
    const note = F.paperStack({ w: 0.18, d: 0.24, h: 0.02, seed: 2, color: '#e9e1cd' });
    g.add(note);
    col.at(-1).hold(note, { hand: 'L', grip: 'clipboard' });
    col.at(-1).lookAt([COL[0] + 0.3, 1.0, COL[2] + 0.4], { dur: 7 });
    col.at(W.colleague - 0.2).lookAt([HEV[0], 1.3, HEV[2]], { dur: 4.2 });
    col.at(W.laughed).face('laugh').laugh();
    col.at(W.goldIn).point([JAR40[0], TOP + 0.1, JAR40[2]], { hand: 'R', hold: 1.3 }).says(W.day + 0.25 - W.goldIn);
    col.at(W.youll).face('smug');
    col.at(W.aqua).face('calm').lookAt([JAR40[0], TOP + 0.05, JAR40[2]], { dur: 6 });
    col.at(W.eats).face('shock').gag('alert').gag('sweat', { dur: 1.0 }).gasp();
    col.at(W.faded).face('wide');
    col.at(W.orange + 0.2).face('shock');
    col.at(W.orange + 0.45).walkTo([-2.3, 0, -1.62], { yaw: 0.6, speed: 1.4 });

    // the column marching past the window (kept small: about 10 m away, through the glass)
    // (each man is shown only while he can be seen through the window; elsewhere the wall hides him anyway)
    const column = marchColumn(cast, g, { n: 12, from: [-9, 0, -6.0], to: [16, 0, -6.0], t0: -8.67, speed: 1.2, gap: 1.15, file: 1.0, seed: 1 }); // (in the window from frame 0)
    timed.push(() => column.forEach((r) => { const x = r.actor.g.position.x; r.actor.g.visible = x > 0.4 && x < 3.8; }));

    // ---- flights ----
    // 1. the hook: the jar huge in the lower frame, Hevesy behind it; the medals drop on "dropped" and "medals"; up to
    // his deadpan face on "On purpose"; then on over his shoulder to the window and the column marching past it
    shots.push({ name: 'lab 1940: two Nobel medals dropped into acid, on purpose, as the troops march past', from: CUT.hook, to: CUT.office, in: 'cut', mood: LAB40, shadow: 7, hazeD: 0.004,
      T: [0, W.acid, W.purpose, W.troops, CUT.office],
      pos: [[-0.5, 1.22, 0.5], [-0.48, 1.25, 0.42], [-0.38, 1.34, 0.4], [0.18, 1.6, -0.75], [0.21, 1.6, -0.95]],
      look: [[-0.4, 1.05, -1.6], [-0.38, 1.1, -1.65], [-0.26, 1.3, -2.3], [0.6, 1.0, -6.0], [0.6, 0.98, -6.0]],
      fov: [60, 58, 56, 46, 44], foreground: true, tight: true, focus: [2.05, 1.95, 2.3, 5.3, 5.1], K: [30, 30, 40, 40, 40], band: 0.06, pace: 'push' });
    // 5. "So Hevesy reached for the acid. A colleague laughed." From front right: Hevesy lifts the bottle, the colleague
    // behind him on the left laughs and points at the jar for his line
    shots.push({ name: 'lab 1940: he reaches for the acid; the colleague laughs', from: CUT.acid, to: CUT.regia, in: 'dissolve', mood: LAB40, shadow: 7, hazeD: 0.004,
      T: [CUT.acid, W.acid2, W.goldIn, CUT.regia],
      pos: [[1.55, 1.62, 1.35], [1.3, 1.6, 0.95], [1.05, 1.58, 0.6], [0.98, 1.58, 0.5]],
      look: [[-0.6, 1.2, -1.9], [-0.75, 1.25, -2.0], [-1.25, 1.32, -2.15], [-1.3, 1.33, -2.17]],
      fov: [46, 46, 46, 46], focus: [4.1, 3.6, 3.85, 3.8], K: [45, 50, 55, 55], band: 0.04, pace: 'push' });
    // 6. time passes: the bottle goes down label first ("aqua regia"), the colleague's jaw drops ("eats gold"), the
    // medals fade ("faded"), the liquid glows orange ("orange"), and the jar goes onto the shelf ("shelf", "bottles")
    shots.push({ name: 'lab 1940: aqua regia; the medals fade; the jar goes on the shelf', from: CUT.regia, to: CUT.y1943, in: 'dissolve', mood: LAB40, shadow: 7, hazeD: 0.004,
      T: [CUT.regia, W.aqua, W.eats, W.faded, W.orange, CUT.shelf],
      pos: [[0.95, 1.28, 2.1], [0.42, 1.24, 1.0], [0.25, 1.28, 0.95], [0.05, 1.32, 0.95], [-0.2, 1.4, 0.9], [-0.22, 1.4, 0.85]],
      look: [[-0.72, 1.08, -1.6], [-0.74, 1.09, -1.6], [-0.74, 1.12, -1.62], [-0.7, 1.08, -1.6], [-0.72, 1.15, -1.7], [-0.72, 1.15, -1.7]],
      fov: [38, 36, 50, 44, 46, 46], focus: [2.9, 2.45, 2.8, 2.8, 2.7, 2.65], K: [70, 75, 60, 115, 115, 115], band: 0.04, pace: 'push', tight: true });
    // 6b. a wider angle on the room: Hevesy carries the jar to the shelf, whole and sharp, sets it in the gap with a
    // look to the lens ("shelf"), walks off right, and the push lands on the jar among the bottles ("bottles")
    shots.push({ name: 'lab 1940: the jar goes on the shelf, among the other bottles', from: CUT.shelf, to: CUT.y1943, in: 'dissolve', mood: LAB40, shadow: 7, hazeD: 0.004,
      T: [CUT.shelf, W.shelf, W.bottles, CUT.y1943],
      pos: [[-0.3, 1.62, 1.7], [-0.5, 1.6, 0.8], [-0.8, 1.52, -0.2], [-0.82, 1.52, -0.28]],
      look: [[-0.82, 1.3, -2.4], [-0.88, 1.36, -2.6], [-0.95, 1.45, -2.8], [-0.95, 1.45, -2.8]],
      fov: [56, 54, 48, 48], focus: [3.5, 3.15, 2.6, 2.53], K: [40, 45, 70, 70], band: 0.05, pace: 'push' });
  }

  if (v === '43') {
    // the search: two soldiers whole in the frame, either side of the jar, which stands in plain sight on the shelf
    // between them. Neither looks at it or touches it. A (left, side-on) pulls open a filing cabinet and rummages in
    // it; B (right, behind the bench, facing us) leafs through Hevesy's notebook and throws papers. On "nothing" A
    // turns to us puzzled, stroking his chin, the jar just behind him; B shrugs.
    const { cab: cab43, drawer: dr43 } = cabinet43;
    at(cab43, -2.45, 0, -1.95, Math.PI / 2); // (front to +x, beside the shelves)
    const OPEN = [CUT.search - 0.45, CUT.search - 0.05];
    const pullK = (t) => sm(seg(t, OPEN[0], OPEN[1]));
    timed.push((t) => { dr43.position.z = 0.25 * pullK(t); });
    const handle = (t) => [-2.09 + 0.25 * pullK(t), 0.77, -1.95];
    const a = cast.add('searcherA', makeSoldier(LOOK.soldier, 2), { at: [-1.7, 0, -1.95], yaw: -Math.PI / 2, face: 'stern' });
    slingRifle(cast, a, g, 1);
    a.at(OPEN[0] - 0.35).reach(handle, { hand: 'R', hold: OPEN[1] - OPEN[0] + 0.6, in: 0.3 });
    a.at(-1).lookAt([-1.95, 0.75, -1.95], { dur: W.nothing - 0.2 + 1 });
    a.at(W.searched - 0.1).hammer([-1.95, 0.84, -1.95], { hand: 'L', times: [W.searched + 0.2, W.searched + 0.6, W.carefully + 0.15, W.carefully + 0.55], lift: 0.3 });
    a.at(W.nothing - 0.2).lookAt([-0.7, 1.6, 1.4], { dur: 2 }).face('think');
    a.at(W.nothing - 0.1).strokeChin();
    const nb = F.paperStack({ w: 0.24, d: 0.32, h: 0.04, seed: 12, color: '#7a2a2e' });
    at(nb, 0.05, TOP, -1.45, 0.2); g.add(nb);
    const b = cast.add('searcherB', makeSoldier(LOOK.soldier, 3), { at: [-0.15, 0, -1.95], yaw: 0.0, face: 'stern' });
    slingRifle(cast, b, g, 2);
    b.at(CUT.search - 0.8).pickUp(nb, { hand: 'L', grip: 'clipboard' });
    b.at(-1).lookAt([-0.25, 0.98, -1.55], { dur: W.nothing - 0.1 + 1 });
    b.at(CUT.search - 0.3).tap([-0.32, TOP + 0.03, -1.52], [W.searched, W.searched + 0.4, W.carefully + 0.1, W.carefully + 0.5], { hand: 'R' });
    b.at(W.nothing).face('stern').shrug(1.0);
    // papers thrown: up off the bench by B, and out of the drawer by A (each a pure function of t)
    const sheets = [];
    for (let i = 0; i < 9; i++) { const sh = M(new THREE.PlaneGeometry(0.21, 0.29), matte(['#efe6d0', '#e6d8b0'][i % 2], 0.88, { side: THREE.DoubleSide }), { cast: false }); sheets.push(sh); g.add(sh); sh.userData.floats = true; sh.userData.noOcclude = true; sh.userData.noCollide = true; }
    const flutter = (sh, i, t) => {
      const fromA = i >= 5, k = fromA ? i - 5 : i, t0 = W.searched + (fromA ? 0.15 : 0) + k * 0.3, u = clamp01((t - t0) / 1.2);
      const p0 = fromA ? [-1.9, 0.9, -1.95] : [-0.32, TOP + 0.02, -1.52], p1 = fromA ? [-1.45 + k * 0.1, 0.0, -1.0 + k * 0.12] : [0.35 + k * 0.12, 0.0, -0.45 + k * 0.1];
      const x = lerp(p0[0], p1[0], u), z = lerp(p0[2], p1[2], u), y = p0[1] + Math.sin(Math.PI * u) * (0.6 + k * 0.08) - u * (p0[1] - 0.01);
      sh.position.set(x, Math.max(0.006 + i * 0.002, y), z); sh.rotation.set(-Math.PI / 2 + (1 - u) * (1.2 + k * 0.4) * Math.sin(t * 6 + i), u * 2 + i, (1 - u) * 0.8); sh.visible = t > t0;
    };
    timed.push((t) => sheets.forEach((sh, i) => flutter(sh, i, t)));
    // the mess they have made already: papers on the floor
    for (let i = 0; i < 6; i++) { const sh = M(new THREE.PlaneGeometry(0.21, 0.29), matte('#f2ead6'), { rot: [-Math.PI / 2, 0, i * 0.9], at: [1.3 + (i % 3) * 0.45, 0.004 + i * 0.0015, -0.3 + Math.floor(i / 3) * 0.5], cast: false }); g.add(sh); }
    const snow = snowfall({ box: [-6, 7, 0, 7, -14, -3.6], count: 500, size: 0.06, speed: 0.8, seed: 5 });
    g.add(snow.g);
    timed.push((t) => snow.update(t));
    // 9. the search: one push on a fixed aim at the jar. Wide on "searched it carefully" (both soldiers whole, the jar
    // between them on the shelf), still wide on "nothing" (A puzzled with the jar beside him), then in between them
    // to the glass, and into it (the push join to the reveal)
    shots.push({ name: 'lab 1943: they search; the jar sits in plain sight', from: CUT.search, to: CUT.reveal, in: 'cut', mood: LAB43, shadow: 7, hazeD: 0.004,
      T: [CUT.search, W.carefully, W.nothing, CUT.reveal],
      pos: [[-0.6, 1.7, 2.6], [-0.63, 1.68, 2.13], [-0.68, 1.64, 1.38], [-0.89, 1.494, -1.85]],
      look: [[-0.95, 1.45, -2.8], [-0.95, 1.45, -2.8], [-0.95, 1.45, -2.8], [-0.95, 1.45, -2.8]],
      fov: [52, 52, 52, 36], focus: [5.4, 4.95, 4.2, 0.95], K: [30, 30, 35, 100], band: 0.06, pace: 'push', tight: true });
  }

  if (v === '45a' || v === '45b') {
    const dust = smoke({ at: [WIN.x - 0.3, 1.6, BACK + 1.2], rate: 10, life: 4, rise: 0.04, drift: [0.03, 0.02], size: [0.015, 0.03], color: '#fff2c8', opacity: 0.6, spread: 18, seed: 4, soft: true });
    g.add(dust.g);
    g.add(at(F.lightShaft({ from: [-0.6, 0.6, 1.2, 2.7], dirn: [0.1, -0.7, 0.9], len: 3.4, color: '#ffe6b0', opacity: 0.06 }), WIN.x, 0, BACK + 0.05));
    timed.push((t) => dust.update(t));
  }

  if (v === '45a') {
    const hev = cast.add('hevesy', makeStickman(LOOK.hevesyCoat), { at: [DOOR.x + 0.25, 0, BACK + 0.55], yaw: 1.0, face: 'calm' });
    const bag = F.suitcase({ w: 0.5, h: 0.34, d: 0.16, color: '#8a5a34', tag: 'STOCKHOLM' });
    g.add(bag);
    hev.at(-1).hold(bag, { hand: 'L', grip: 'carry' });
    hev.at(CUT.back - 0.2).walkTo([-1.4, 0, -2.1], { speed: 1.3 });
    hev.at(CUT.back).lookAt([-0.6, 1.5, 0.5], { dur: W.jar3 - CUT.back - 0.2 }).face('happy');
    hev.at(W.jar3 - 0.25).lookAt([SLOT[0], SLOT[1] + 0.08, SLOT[2]], { dur: 0.6 }).face('wide');
    hev.at(W.still - 0.1).lookAt([-0.6, 1.5, 0.5], { dur: 2 }).face('happy');
    hev.at(W.shelf2).point([SLOT[0], SLOT[1] + 0.08, SLOT[2]], { hand: 'R', hold: 1.2 });
    const sh = glint({ at: [SLOT[0], SLOT[1] + 0.1, SLOT[2] + 0.09], size: 0.14, t0: W.still, dur: 0.45, color: '#ffc070' });
    g.add(sh.g);
    timed.push((t) => { J.bubbles(t, 0); sh.update(t); });
    // 10. a flash into after the war: the door at the back left, the shelf beside it; Hevesy walks in ("back"), looks
    // up, and the push lands on the jar, still on its shelf ("still", "shelf")
    shots.push({ name: 'lab after the war: Hevesy comes back; the jar is still on the shelf', from: CUT.back, to: CUT.pull, in: 'flash', mood: LAB45, shadow: 7, hazeD: 0.004,
      T: [CUT.back, W.back, W.still, CUT.pull],
      pos: [[-0.4, 1.62, 1.5], [-0.52, 1.6, 0.95], [-0.66, 1.555, 0.32], [-0.68, 1.55, 0.25]],
      look: [[-1.4, 1.36, -2.8], [-1.38, 1.37, -2.8], [-1.35, 1.38, -2.8], [-1.35, 1.38, -2.8]],
      fov: [57, 55, 52, 52], focus: [4.0, 3.2, 2.5, 2.42], K: [40, 45, 60, 60], band: 0.05, pace: 'push' });
  }

  if (v === '45b') {
    // the gold pulled back out of the acid: a porcelain dish heaped with gold powder; a funnel and filter on a stand
    const dish = new THREE.Group();
    dish.add(inked(M(lathe([[0.001, 0], [0.09, 0], [0.125, 0.035], [0.13, 0.04], [0.001, 0.015]], 28), paint('#f4f2ec', { roughness: 0.3 })), 0.004));
    const goldM = new THREE.MeshStandardMaterial({ color: '#f2b83a', metalness: 0.85, roughness: 0.42, emissive: '#ff9a20', emissiveIntensity: 0.25 });
    dish.add(M(lathe([[0.001, 0.07], [0.04, 0.055], [0.085, 0.028], [0.1, 0.02], [0.001, 0.02]], 24), goldM));
    at(dish, -0.5, TOP, -1.44);
    g.add(dish);
    const fun = G(M(lathe([[0.006, 0], [0.012, 0], [0.012, 0.06], [0.07, 0.15], [0.074, 0.155]], 24), glass('#e6f2f6', 0.4), { cast: false }), M(new THREE.ConeGeometry(0.06, 0.08, 20, 1, true), matte('#f8f4ea', 0.9, { side: THREE.DoubleSide }), { at: [0, 0.11, 0], rot: [Math.PI, 0, 0] }));
    at(fun, -1.0, TOP + 0.24, -1.45); fun.userData.floats = true; g.add(fun); // (in the stand's ring)
    g.add(at(ringStand(0.45), -1.0, TOP, -1.45));
    g.add(at(beaker(0.14, 0.055, '#f4eed0', 0.3), -1.0, TOP, -1.45));
    const hev = cast.add('hevesy', makeStickman(LOOK.hevesyCoat), { at: HEV, yaw: 0, face: 'happy' });
    const D0 = [-0.5, TOP, -1.44], D1 = [-0.5, TOP + 0.05, -1.36];
    const dishAt = (t) => { const k = sm(seg(t, W.pulled - 0.15, W.pulled + 0.35)); const p = lerp3(D0, D1, k); dish.position.set(...p); dish.rotation.set(0.9 * k, 0, 0); return p; };
    dish.userData.floats = true; dish.userData.carried = true;
    timed.unshift(dishAt);
    for (const [hand, dx] of [['R', -0.13], ['L', 0.13]]) hev.at(W.pulled - 0.45).reach((t) => { const p = dishAt(t); return [p[0] + dx, p[1] + 0.03, p[2]]; }, { hand, hold: 10, in: 0.3 });
    hev.at(W.gold4 - 0.1).lookAt([-0.3, 1.4, 0.8], { dur: 2 }).face('laugh');
    hev.at(W.acid4).nod(2);
    const sh = glint([{ at: () => [dish.position.x, dish.position.y + 0.07, dish.position.z + 0.06], size: 0.18, t0: W.gold4, dur: 0.45, color: '#ffd080' }]);
    g.add(sh.g);
    timed.push((t) => { sh.update(t); goldM.emissiveIntensity = 0.25 + 0.2 * sm(seg(t, W.gold4 - 0.1, W.gold4 + 0.3)); });
    // 11. time jumps on: at the bench, he lifts the dish of gold to us ("gold"), beaming
    shots.push({ name: 'lab after the war: the gold pulled back out of the acid', from: CUT.pull, to: CUT.press, in: 'dissolve', mood: LAB45, shadow: 7, hazeD: 0.004,
      T: [CUT.pull, W.gold4, CUT.press],
      pos: [[-0.35, 1.5, 0.75], [-0.42, 1.42, 0.45], [-0.44, 1.4, 0.38]],
      look: [[-0.5, 1.2, -1.75], [-0.5, 1.18, -1.7], [-0.5, 1.18, -1.7]],
      fov: [56, 56, 56], focus: [2.6, 2.2, 2.1], K: [55, 65, 65], band: 0.05, pace: 'push' });
  }

  // dust under footfalls
  const steps = puffs();
  for (const e of cast.events()) if (e.kind === 'step') steps.burst(e.t, [e.pos[0], 0.03, e.pos[2]], { count: 2, size: 0.16, color: '#d8c8a8', life: 0.45, spread: 0.12, opacity: 0.25, seed: Math.round(e.t * 100) });
  g.add(steps.g);
  timed.push((t) => steps.update(t));

  return { g, cast, shots, update(t) { cast.update(t); for (const f of timed) f(t); } };
}
