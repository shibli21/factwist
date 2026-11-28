// 011 place: a KITCHEN in Iran today, flight 10 (CUT.s10). Out of the window stands an old yakhchal (YAKHCHAL, ICE PIT);
// the camera comes back into the room, where a woman opens the fridge on "fridge". The fridge's maker's plate and the old
// dome's sign carry the same Persian word.
// Room: floor x -3..3, z -3..2; back wall at z = -3 with the window; no ceiling (the camera never looks up).
import * as THREE from 'three';
import { matte, mapped, paint, glow, glass, canvasTex, steel, brass, copper } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, signTex, plankTex } from '@kit/toy/parts.js';
import { rug, wallClock, framed, smallTable, sideChair, pendant } from '@kit/toy/furniture.js';
import { sunAt } from '@kit/toy/env.js';
import { smoke, glint } from '@kit/toy/fx.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { makeDome, sandTex, palm, jar, SAND } from '../yakhchal.js';
import { KITCHEN } from '../moods.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const OPEN_T = W.fridge - 0.75; // the fridge door starts to open
const fridgeAngle = (t) => 1.75 * ease((t - OPEN_T - 0.2) / 0.6);
const WOMAN = { costume: { kind: 'plain', color: '#d9534f', button: '#fbf7ee' }, hair: 'bun', hairColor: '#2b2018' };
const DOME_AT = [-7, 0, -44];

function tileTex() {
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#f2ead8'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = i * 64, y = j * 64;
      c.fillStyle = '#2f8fa6'; c.beginPath(); c.moveTo(x + 32, y + 8); c.lineTo(x + 56, y + 32); c.lineTo(x + 32, y + 56); c.lineTo(x + 8, y + 32); c.fill();
      c.fillStyle = '#e0a832'; c.beginPath(); c.arc(x + 32, y + 32, 7, 0, 6.28); c.fill();
      c.strokeStyle = 'rgba(80,70,60,0.35)'; c.lineWidth = 2; c.strokeRect(x, y, 64, 64);
    }
  }, { repeat: [8, 2] });
}
function cabinet(w, h, d, color = '#e9e2d2') {
  const g = new THREE.Group();
  g.add(M(rbox(w, h, d, 0.02), paint(color, { roughness: 0.4, clearcoat: 0.4 }), { at: [0, h / 2, 0] }));
  const n = Math.max(1, Math.round(w / 0.5));
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + 0.5) * (w / n);
    g.add(M(rbox(w / n - 0.03, h - 0.08, 0.02, 0.01), paint(color, { roughness: 0.35 }), { at: [x, h / 2, d / 2 + 0.01] }));
    g.add(M(rbox(0.12, 0.02, 0.03, 0.008), steel(0.25), { at: [x, h - 0.12, d / 2 + 0.035] }));
  }
  return g;
}
function teaGlass() {
  return G(M(lathe([[0, 0], [0.025, 0], [0.03, 0.05], [0.022, 0.07], [0.03, 0.1], [0, 0.1]], 14), glass('#e8c08a', 0.6)), M(cyl(0.04, 0.008, 16), brass(0.25), { at: [0, -0.004, 0] }));
}
function samovar() {
  const g = new THREE.Group();
  g.add(M(lathe([[0, 0], [0.12, 0], [0.1, 0.06], [0.16, 0.1], [0.18, 0.3], [0.16, 0.42], [0.1, 0.46], [0.06, 0.5], [0, 0.5]], 24), metal('#d8b46a')));
  g.add(M(cyl(0.012, 0.12, 6), brass(0.2), { at: [0.16, 0.12, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(M(lathe([[0, 0], [0.08, 0], [0.1, 0.06], [0.08, 0.12], [0.03, 0.14], [0, 0.15]], 16), paint('#ffffff', { roughness: 0.2 }), { at: [0, 0.5, 0] })); // teapot on top
  for (const s of [-1, 1]) g.add(M(new THREE.TorusGeometry(0.05, 0.01, 6, 12, Math.PI), brass(0.2), { at: [s * 0.18, 0.38, 0], rot: [0, Math.PI / 2, 0] }));
  return g;
}
const metal = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.18, metalness: 1 });

export function buildKitchen() {
  const g = new THREE.Group();
  const cast = makeCast(g);

  // ---- outside: sand, the old yakhchal, the town ----
  const st = sandTex(71, SAND, [1, 1]);
  st.repeat.set(1 / 6, 1 / 6);
  const ground = new THREE.PlaneGeometry(300, 300);
  ground.attributes.uv.array.forEach((v, i, a) => { a[i] = v * 300; });
  g.add(M(ground, mapped(st, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.02, -120], cast: false }));
  const dome = makeDome();
  dome.position.set(...DOME_AT);
  dome.rotation.y = 0.15;
  g.add(dome);
  const townM = matte('#cdb08e', 0.95), tr = rng(9);
  for (let i = 0; i < 14; i++) g.add(M(new THREE.BoxGeometry(5 + tr() * 6, 4 + tr() * 8, 5), townM, { at: [10 + i * 6, 3, -55 - tr() * 20] }));
  for (let i = 0; i < 8; i++) g.add(M(new THREE.BoxGeometry(5 + tr() * 6, 4 + tr() * 7, 5), townM, { at: [-30 - i * 7, 3, -60 - tr() * 15] }));
  g.add(at(palm(7, 2), 12, 0, -30), at(palm(6, 6), -26, 0, -40));
  // ---- the room ----
  const floorT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#c9b49a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,70,50,0.35)'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } }, { repeat: [6, 5] });
  g.add(M(new THREE.PlaneGeometry(6, 5), mapped(floorT, 0.5), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.005, -0.5], cast: false }));
  const wallM = paint('#efe3cc', { roughness: 0.8, clearcoat: 0 });
  const WH = 2.8;
  // back wall with the window hole (x -2.2..-0.2, y 0.95..2.35)
  const bw = new THREE.Shape();
  bw.moveTo(-3, 0); bw.lineTo(3, 0); bw.lineTo(3, WH); bw.lineTo(-3, WH); bw.closePath();
  const win = new THREE.Path();
  win.moveTo(-2.2, 0.95); win.lineTo(-0.2, 0.95); win.lineTo(-0.2, 2.35); win.lineTo(-2.2, 2.35); win.closePath();
  bw.holes.push(win);
  g.add(M(new THREE.ExtrudeGeometry(bw, { depth: 0.2, bevelEnabled: false }), wallM, { at: [0, 0, -3.2] }));
  g.add(M(new THREE.BoxGeometry(0.2, WH, 5.2), wallM, { at: [-3.1, WH / 2, -0.6] }), M(new THREE.BoxGeometry(0.2, WH, 2.6), wallM, { at: [3.1, WH / 2, -1.9] }));
  // window frame, sill, curtains
  const wood = mapped(plankTex('#8a5a34', 33, 3), 0.6);
  for (const x of [-2.22, -0.18]) g.add(M(rbox(0.06, 1.44, 0.12, 0.01), wood, { at: [x, 1.65, -3.0] }));
  for (const y of [0.93, 2.37]) g.add(M(rbox(2.1, 0.06, 0.12, 0.01), wood, { at: [-1.2, y, -3.0] }));
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.42, 1.7, 0.05), matte('#c0453a', 0.9), { at: [-1.2 + s * 1.25, 1.6, -2.9] }));
  g.add(M(cyl(0.02, 3.0, 8), brass(0.25), { at: [-1.2, 2.5, -2.9], rot: [0, 0, Math.PI / 2] }));
  // a ceiling with a cornice and a hanging lamp; it casts no shadow, so the late sun still falls into the room
  g.add(M(new THREE.PlaneGeometry(6.4, 5.4), paint('#f4ead6', { roughness: 0.85, clearcoat: 0, emissive: '#a89a82', emissiveIntensity: 0.55 }), { rot: [Math.PI / 2, 0, 0], at: [0, WH, -0.6], cast: false }));
  for (const [x, z, w, d] of [[0, -3.05, 6.2, 0.12], [-2.95, -0.6, 0.12, 5.2], [2.95, -1.9, 0.12, 2.6]]) g.add(M(rbox(w, 0.12, d, 0.02), paint('#e6d8bc', { roughness: 0.7 }), { at: [x, WH - 0.06, z], cast: false }));
  const lamp = pendant({ drop: 0.7, r: 0.17 });
  lamp.position.set(-1.4, WH, 0.3);
  lamp.traverse((o) => { o.castShadow = false; });
  g.add(lamp);
  // the counter along the back wall, tiled splashback, upper cupboards
  g.add(at(cabinet(3.95, 0.88, 0.6), -0.92, 0, -2.75));
  g.add(M(rbox(4.0, 0.05, 0.64, 0.01), paint('#3a3a44', { roughness: 0.25 }), { at: [-0.92, 0.905, -2.75] }));
  g.add(M(new THREE.PlaneGeometry(1.0, 0.6), mapped(tileTex(), 0.3), { at: [0.55, 1.25, -2.99], cast: false }));
  g.add(M(new THREE.PlaneGeometry(0.75, 0.6), mapped(tileTex(), 0.3), { at: [-2.6, 1.25, -2.99], cast: false }));
  g.add(at(cabinet(1.1, 0.7, 0.35), 0.5, 1.65, -2.82));
  // sink and tap under the window
  g.add(M(rbox(0.7, 0.06, 0.45, 0.02), steel(0.2), { at: [-1.2, 0.92, -2.75] }));
  g.add(M(new THREE.TorusGeometry(0.14, 0.018, 8, 16, Math.PI), steel(0.15), { at: [-1.2, 1.05, -2.95], rot: [0, 0, 0] }));
  // the stove with a kettle, the samovar and tea things
  g.add(M(rbox(0.6, 0.04, 0.5, 0.01), matte('#2a2a30', 0.4), { at: [0.45, 0.94, -2.75] }));
  for (const [x, z] of [[0.3, -2.65], [0.6, -2.85]]) g.add(M(new THREE.TorusGeometry(0.08, 0.012, 6, 16), steel(0.3), { at: [x, 0.965, z], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(lathe([[0, 0], [0.12, 0], [0.13, 0.1], [0.08, 0.18], [0.02, 0.2], [0, 0.2]], 18), paint('#2f8fa6', { roughness: 0.25 }), { at: [0.3, 0.965, -2.65] }));
  g.add(at(samovar(), -2.5, 0.93, -2.75));
  for (let i = 0; i < 4; i++) g.add(at(teaGlass(), -2.1 + i * 0.12, 0.93, -2.55));
  g.add(at(jar(0.28, '#2f8fa6'), -1.85, 0.93, -2.85), at(jar(0.22, '#e0a832'), -0.45, 0.93, -2.88));
  // left wall: open shelf with jars, a clock, a picture
  const shelf = G(M(rbox(0.25, 0.04, 1.6, 0.01), wood, { at: [0, 0, 0] }));
  ['#c0453a', '#e0a832', '#2f8fa6', '#5f8a3c', '#b8623a'].forEach((c, i) => shelf.add(M(cyl(0.06, 0.16, 12), paint(c, { roughness: 0.3 }), { at: [0, 0.1, -0.65 + i * 0.32] })));
  at(shelf, -2.87, 1.55, -1.2);
  g.add(shelf);
  const clock = wallClock(0.22);
  clock.position.set(-2.99, 2.1, -0.2);
  clock.rotation.y = Math.PI / 2;
  g.add(clock);
  const pic = framed(0.6, 0.45, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f0b47a'); gr.addColorStop(1, '#d98a5a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#2f8fa6'; c.beginPath(); c.arc(w / 2, h * 0.75, w * 0.22, Math.PI, 0); c.fill(); c.fillRect(w * 0.28, h * 0.75, w * 0.44, h * 0.25); });
  pic.position.set(-2.99, 1.65, 0.8);
  pic.rotation.y = Math.PI / 2;
  g.add(pic);
  // right wall: a calendar
  g.add(M(new THREE.PlaneGeometry(0.4, 0.55), mapped(signTex([{ t: '1405', size: 0.5 }, { t: '۱۴۰۵', size: 0.5 }], { w: 256, h: 340, bg: '#fbf7ee', fg: '#c0453a', border: '#2a2430', font: 'Tahoma, Arial, sans-serif' }), 0.8), { at: [2.99, 1.75, -0.95], rot: [0, -Math.PI / 2, 0], cast: false }));
  // the table with tea, fruit and bread; chairs; the rug
  const table = smallTable({ w: 1.1, d: 0.7, h: 0.74, shelf: false });
  at(table, -1.4, 0, 0.3);
  g.add(table);
  const tray = G(M(cyl(0.22, 0.02, 24), brass(0.25)));
  for (let i = 0; i < 3; i++) tray.add(at(teaGlass(), Math.cos(i * 2.1) * 0.12, 0.01, Math.sin(i * 2.1) * 0.12));
  g.add(at(tray, -1.6, 0.75, 0.25));
  const bowl = G(M(lathe([[0, 0], [0.08, 0], [0.16, 0.08], [0.18, 0.1]], 20), paint('#2f8fa6', { roughness: 0.3, side: THREE.DoubleSide })));
  for (let i = 0; i < 5; i++) bowl.add(M(new THREE.SphereGeometry(0.06, 12, 10), paint(i % 2 ? '#b8262c' : '#e8a32a', { roughness: 0.4 }), { at: [Math.cos(i * 1.3) * 0.07, 0.1, Math.sin(i * 1.3) * 0.07] }));
  g.add(at(bowl, -1.1, 0.75, 0.4));
  for (const [x, z, ry] of [[-1.4, 0.95, Math.PI], [-2.15, 0.3, Math.PI / 2]]) g.add(at(sideChair({ seat: 0.48 }), x, 0, z, ry));
  const r = rug(2.6, 1.7, { seed: 8, field: '#8a2f2a', border: '#1f3a5a' });
  at(r, -0.6, 0.006, 0.6);
  g.add(r);
  // plants
  const plant = (h) => { const p = G(M(lathe([[0, 0], [0.14, 0], [0.18, 0.28], [0.2, 0.3]], 16), paint('#b8623a', { roughness: 0.5 }))); const rr = rng(Math.round(h * 10)); for (let i = 0; i < 9; i++) p.add(M(new THREE.SphereGeometry(0.13, 10, 8), matte(['#4f8a3c', '#5f9a44', '#3f7a34'][i % 3], 0.8), { at: [(rr() - 0.5) * 0.3, 0.3 + rr() * h, (rr() - 0.5) * 0.3], scale: [1, 0.7, 1] })); return p; };
  g.add(at(plant(0.5), -2.6, 0, 1.4), at(plant(0.3), 0.95, 0.93, -2.85));

  // ---- the fridge (left-hinged door; handle on the right) ----
  const FX = 1.6, FZ = -2.6, FW = 0.78, FH = 1.85, FD = 0.68;
  const fridge = new THREE.Group();
  fridge.position.set(FX, 0, FZ);
  g.add(fridge);
  const white = paint('#f4f6f6', { roughness: 0.18 });
  // body as an open box so the inside shows
  fridge.add(M(rbox(FW, FH, 0.04, 0.01), white, { at: [0, FH / 2, -FD / 2 + 0.02] }));
  for (const s of [-1, 1]) fridge.add(M(rbox(0.04, FH, FD, 0.01), white, { at: [s * (FW / 2 - 0.02), FH / 2, 0] }));
  for (const y of [0.02, FH - 0.02]) fridge.add(M(rbox(FW, 0.04, FD, 0.01), white, { at: [0, y, 0] }));
  const inner = glow('#eaf6ff', 1.25);
  fridge.add(M(new THREE.PlaneGeometry(FW - 0.08, FH - 0.08), inner, { at: [0, FH / 2, -FD / 2 + 0.05], cast: false }));
  for (const y of [0.5, 0.9, 1.3]) fridge.add(M(rbox(FW - 0.08, 0.015, FD - 0.1, 0.004), glass('#e6f6ff', 0.5), { at: [0, y, 0] }));
  ['#c0453a', '#5f8a3c', '#e0a832'].forEach((c, i) => fridge.add(M(cyl(0.04, 0.26, 12), glass(c, 0.75), { at: [-0.22 + i * 0.12, 1.05, -0.05] })));
  const iceTray = G(M(rbox(0.36, 0.04, 0.16, 0.01), paint('#7fb6e0', { roughness: 0.3 })));
  for (let i = 0; i < 6; i++) iceTray.add(M(rbox(0.05, 0.05, 0.05, 0.01), glass('#f4fbff', 0.85), { at: [-0.13 + (i % 3) * 0.13, 0.04, (Math.floor(i / 3) - 0.5) * 0.07] }));
  fridge.add(at(iceTray, 0.12, 1.33, 0.0));
  fridge.add(M(new THREE.SphereGeometry(0.08, 12, 10), paint('#b8262c', { roughness: 0.4 }), { at: [0.2, 0.56, 0.05] }), M(new THREE.SphereGeometry(0.07, 12, 10), paint('#e8a32a', { roughness: 0.4 }), { at: [0.05, 0.56, -0.05] }));
  const hinge = new THREE.Group();
  hinge.position.set(-FW / 2, 0, FD / 2);
  fridge.add(hinge);
  const door = M(rbox(FW, FH - 0.02, 0.06, 0.02), white, { at: [FW / 2, FH / 2, 0.03] });
  hinge.add(door);
  door.add(M(rbox(0.03, 0.6, 0.04, 0.01), steel(0.15), { at: [FW / 2 - 0.08, 0.15, 0.06] })); // handle
  door.add(M(new THREE.PlaneGeometry(0.46, 0.15), mapped(signTex([{ t: 'یخچال', size: 0.8 }], { w: 300, h: 100, bg: '#2a2f3a', fg: '#ffffff', border: null, font: 'Tahoma, Arial, sans-serif' }), 0.4), { at: [0, FH / 2 - 0.15, 0.035], cast: false })); // maker's plate
  ['#e0a832', '#2f8fa6', '#c0453a', '#5f8a3c'].forEach((c, i) => door.add(M(rbox(0.07, 0.07, 0.015, 0.006), paint(c), { at: [-0.25 + i * 0.13, 0.25 - (i % 2) * 0.12, 0.035] })));
  door.add(M(new THREE.PlaneGeometry(0.16, 0.16), matte('#f6e27a', 0.9), { at: [-0.18, -0.15, 0.036], rot: [0, 0, 0.08], cast: false })); // a note
  const handle = new THREE.Object3D();
  handle.position.set(FW / 2 - 0.08, 0.15, 0.1);
  door.add(handle);
  const coldLight = new THREE.PointLight('#dff2ff', 3.5, 3, 2);
  coldLight.position.set(0, 1.1, 0.4);
  fridge.add(coldLight);

  // ---- the woman ----
  const w = cast.add('woman', makeStickman(WOMAN), { at: [2.65, 0, -1.75], yaw: 0.15, face: 'happy' });
  w.at(W.iran - 0.2).lookAt([0.6, 1.7, 3.0], { dur: 1.0 });
  w.at(OPEN_T - 0.3).pullLever(handle, { hand: 'L', dir: [0, 0, 1], dist: 0.001, dur: 0.5, hold: 0.1 });
  w.at(OPEN_T).lookAt([FX, 1.3, FZ], { dur: 0.8 }).after(0.9).lookAt([2.2, 1.6, 3.4], { dur: 2 }).face('happy');

  const mist = smoke({ at: [FX, 0.9, FZ + 0.5], rate: 10, life: 1.8, rise: -0.15, drift: [0, 0.5], size: [0.2, 0.9], color: ['#f4fbff', '#dceef8'], opacity: (b) => 0.4 * ease((b - OPEN_T - 0.3) / 0.4), from: OPEN_T + 0.3, soft: true, seed: 4 });
  const sparkle = glint([{ at: [FX + 0.12, 1.4, FZ + 0.05], size: 0.25, t0: W.fridge + 0.05, every: 1.1 }, { at: [DOME_AT[0], 12.5, DOME_AT[2]], size: 3, t0: W.yakhchal, every: 2.2 }]);
  g.add(mist.g, sparkle.g);

  const shots = [{
    name: 'kitchen: the old yakhchal out of the window; still the word for a fridge', from: CUT.s10, to: CUT.end, in: 'whip', dir: -1,
    mood: sunAt(KITCHEN, 24, 40), shadow: 8, hazeD: 0.003,
    // ONE pull-back: close on the window with the old dome beyond it, then back out through the room, so the fridge
    // (on the same wall) slides into the frame without a turn; the last leg pushes in to it as the door opens
    T: [CUT.s10, W.icePit + 0.2, W.iran + 0.3, OPEN_T + 0.2, W.fridge, CUT.end],
    pos: [[-1.2, 1.75, 3.6], [-1.0, 1.75, 5.4], [0.2, 1.7, 8.2], [1.0, 1.65, 7.6], [1.3, 1.6, 6.4], [1.4, 1.6, 6.0]],
    look: [[-1.2, 1.85, -3.0], [-1.0, 1.8, -3.0], [0.0, 1.5, -3.0], [1.4, 1.3, -2.6], [1.7, 1.2, -2.7], [1.7, 1.2, -2.7]],
    fov: [28, 30, 42, 38, 33, 32], focus: [6.8, 8.6, 11.2, 10.4, 9.2, 8.8], K: [20, 20, 40, 50, 50, 50], pace: 'push', band: 0.05,
  }];
  const labels = [
    ['YAKHCHAL', { at: [DOME_AT[0] + 1, 9.0, DOME_AT[2]], from: W.yakhchal, to: W.iran - 0.1, size: 0.06 }],
    ['= ICE PIT', { at: [DOME_AT[0] + 1, 6.8, DOME_AT[2]], from: W.icePit, to: W.iran - 0.1, size: 0.05, rim: '#ffcf5a' }],
    ['FRIDGE', { at: [FX, 2.25, FZ + 0.2], from: W.fridge, to: CUT.end, icon: 'tick', size: 0.06 }],
  ];
  return {
    g, shots, labels,
    update(t) {
      hinge.rotation.y = -fridgeAngle(t);
      coldLight.visible = t > OPEN_T;
      cast.update(t);
      mist.update(t); sparkle.update(t);
    },
  };
}
