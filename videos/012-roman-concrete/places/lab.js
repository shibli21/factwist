// 012 place: the LAB at MIT. A bright room with two island benches: the microscope bench (a Roman sample, a monitor)
// and the water rig (two cracked concrete cylinders under a water tank, one with lumps and one without).
//   flight 6  Masic holds a lumpy Roman chunk, shrugs at the question, puts it under the microscope; the monitor shows
//             the lump, then its heat; on past the quicklime jar to the rig, where his colleague cracks the lumpy
//             cylinder and opens the water
//   flight 7  a month later (a flash): the crack in the lumpy one has filled with white and its drip stops; the one
//             with no lumps keeps leaking
// The researcher is a stick figure, not a likeness. Local space: floor y = 0, back wall at z = BACK, cameras at +z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, ink, metal } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman, back, ease } from '@kit/actor';
import { lumpyTex, lumpsOn, chunk, jar, beaker, mallet, LIME, TAU } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const LAB = {
  ...MOOD.ROOM, sunDir: dir(20, 58), sun: '#fff2dc', sunI: 2.6,
  top: '#c9d6dc', hor: '#eef0ea', gnd: '#6a6a66', glow: 0.6, disc: 0, envI: 1.05,
  haze: '#e4e6e0', hazeD: 0.006, charTint: '#fffaf0', charShadow: [0.78, 0.78, 0.84], bloom: 0.45, exposure: 0.76, sat: 1.12,
};
const BACK = -3.4, TOP = 0.92;
const MB = [-1.2, -1.4], RB = [3.4, -1.4]; // the two benches' centres (x, z)
const SCOPE = [-1.8, TOP, -1.45];
const STAGE = [SCOPE[0], TOP + 0.24, SCOPE[2] + 0.1];
const CYL = [[2.85, -1.35], [3.95, -1.35]]; // with lumps, no lumps
const CY = TOP + 0.3, CH = 0.26, CR = 0.095; // cylinder centre height, height, radius
const CRACK_T = 43.45, OPEN_T = W.water + 0.05, FLOW_T = OPEN_T + 0.35;
const SEAL0 = 45.75, SEAL1 = W.sealed + 0.1, STOP_T = W.stopped;

function bench(w = 2.6, d = 0.9, top = '#d6dadb', body = '#4f6f7c') {
  const g = new THREE.Group();
  g.add(M(rbox(w, 0.06, d, 0.015), paint(top, { roughness: 0.3, clearcoat: 0.6 }), { at: [0, TOP - 0.03, 0] }));
  g.add(M(rbox(w - 0.1, TOP - 0.12, d - 0.1, 0.02), paint(body, { roughness: 0.4 }), { at: [0, (TOP - 0.06) / 2 + 0.03, 0] }));
  for (let i = 0; i < 4; i++) {
    const x = -w / 2 + (w / 4) * (i + 0.5);
    g.add(M(rbox(w / 4 - 0.06, TOP - 0.25, 0.02, 0.01), paint(body, { roughness: 0.35 }), { at: [x, (TOP - 0.06) / 2 + 0.03, d / 2 - 0.04] }));
    g.add(M(rbox(0.16, 0.025, 0.03, 0.01), steel(0.25), { at: [x, TOP - 0.2, d / 2 - 0.015] }));
  }
  g.add(M(rbox(w - 0.1, 0.06, d - 0.1, 0.01), matte('#2a2a30', 0.9), { at: [0, 0.03, 0] }));
  return g;
}
function microscope() {
  const g = new THREE.Group(), white = paint('#eef0f2', { roughness: 0.3 }), black = paint('#22232a', { roughness: 0.35 });
  g.add(M(rbox(0.3, 0.06, 0.38, 0.02), white, { at: [0, 0.03, 0.02] })); // base
  g.add(M(cyl(0.035, 0.03, 16), glow('#fff3d0', 3), { at: [0, 0.075, 0.08], cast: false })); // lamp
  g.add(M(pipe([[0, 0.05, -0.14], [0, 0.32, -0.15], [0, 0.48, -0.06]], 0.045, 10, 20), white)); // arm
  g.add(M(rbox(0.22, 0.02, 0.2, 0.005), black, { at: [0, 0.24, 0.1] })); // stage
  for (const s of [-1, 1]) g.add(M(rbox(0.012, 0.006, 0.08, 0.002), steel(0.2), { at: [s * 0.06, 0.253, 0.12] })); // stage clips
  for (const s of [-1, 1]) { g.add(M(cyl(0.045, 0.03, 20), black, { at: [s * 0.07, 0.2, -0.12], rot: [0, 0, Math.PI / 2] }), M(cyl(0.025, 0.03, 16), steel(0.25), { at: [s * 0.1, 0.2, -0.12], rot: [0, 0, Math.PI / 2] })); } // focus knobs
  g.add(M(cyl(0.06, 0.04, 20), steel(0.2), { at: [0, 0.43, 0.06] })); // turret
  [[-0.03, 0.025, 0.05, brass(0.2)], [0.03, 0.02, 0.07, steel(0.2)], [0, 0.018, 0.04, metal('#c44140', 0.3)]].forEach(([x, rr, h, m], i) => g.add(M(cyl(rr, h, 14), m, { at: [x, 0.39 - h / 2, 0.07 + (i === 2 ? -0.03 : 0.01)] })));
  g.add(M(rbox(0.14, 0.08, 0.16, 0.02), white, { at: [0, 0.5, 0.0], rot: [-0.3, 0, 0] })); // head
  for (const s of [-1, 1]) g.add(M(cyl(0.022, 0.12, 14), black, { at: [s * 0.04, 0.57, -0.08], rot: [-0.6, 0, 0] }), M(cyl(0.026, 0.02, 14), metal('#5a5d66', 0.3), { at: [s * 0.04, 0.62, -0.12], rot: [-0.6, 0, 0] })); // eyepieces
  g.add(M(pipe([[0.1, 0.03, -0.18], [0.3, 0.0, -0.25], [0.5, 0.0, -0.2]], 0.008, 6, 10), black)); // cable
  return g;
}
// what the monitor shows: the lump under the microscope, or its false-colour heat map
function screenTex(hot) {
  const r = rng(hot ? 5 : 5);
  return canvasTex(512, 320, (c, w, h) => {
    c.fillStyle = hot ? '#1a0c2a' : '#7d786f'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { // grains of the mortar
      const x = r() * w, y = r() * h, s = 3 + r() * 10;
      c.fillStyle = hot ? ['#2a1450', '#3a1a6a', '#22124a'][i % 3] : ['#6a645c', '#8f897e', '#5d5852', '#a29a8c'][i % 4];
      c.beginPath(); c.ellipse(x, y, s, s * 0.7, r() * 3, 0, TAU); c.fill();
    }
    // the lump
    const g = c.createRadialGradient(256, 160, 10, 256, 160, 110);
    if (hot) { g.addColorStop(0, '#fff6b0'); g.addColorStop(0.3, '#ffb23a'); g.addColorStop(0.65, '#e2402a'); g.addColorStop(1, 'rgba(120,20,90,0)'); }
    else { g.addColorStop(0, '#fbf8ef'); g.addColorStop(0.7, '#ece6d8'); g.addColorStop(0.85, '#c9c1b0'); g.addColorStop(1, 'rgba(160,150,135,0)'); }
    c.fillStyle = g; c.beginPath(); c.ellipse(256, 160, 120, 95, 0.2, 0, TAU); c.fill();
    c.fillStyle = '#ffffff'; c.font = '800 22px Poppins, "Arial Black", sans-serif';
    c.fillText(hot ? 'HEAT MAP' : 'LIME LUMP  x200', 16, 32);
    c.fillRect(w - 120, h - 26, 90, 5); c.font = '800 16px Poppins, sans-serif'; c.fillText('1 mm', w - 100, h - 34);
    if (hot) { const gb = c.createLinearGradient(w - 30, 40, w - 30, h - 60); gb.addColorStop(0, '#fff6b0'); gb.addColorStop(0.4, '#ffb23a'); gb.addColorStop(0.7, '#e2402a'); gb.addColorStop(1, '#2a1450'); c.fillStyle = gb; c.fillRect(w - 40, 50, 18, h - 110); }
  });
}
function monitor() {
  const g = new THREE.Group(), black = paint('#22232a', { roughness: 0.35 });
  g.add(M(rbox(0.2, 0.02, 0.16, 0.01), black, { at: [0, 0.01, 0] }), M(rbox(0.05, 0.3, 0.03, 0.01), black, { at: [0, 0.16, -0.03] }));
  g.add(M(rbox(0.72, 0.46, 0.04, 0.02), black, { at: [0, 0.48, 0] }));
  const mats = [false, true].map((hot) => { const t = screenTex(hot); return new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.9, roughness: 0.3 }); });
  const scr = M(new THREE.PlaneGeometry(0.66, 0.41), mats[0], { at: [0, 0.48, 0.021], cast: false });
  g.add(scr);
  g.userData.set = (hot) => { scr.material = mats[hot ? 1 : 0]; };
  return g;
}
// a concrete test cylinder, cut down its middle (the crack faces +z): lumps or none
function sample(lumpy, seed) {
  const g = new THREE.Group();
  const tex = lumpy ? lumpyTex(seed, { w: 256, h: 256, base: '#a8a196', clasts: 26, rocks: 30, clast: 1.6, dull: true }) : lumpyTex(seed, { w: 256, h: 256, base: '#9a9690', clasts: 0, rocks: 40, dull: true });
  g.add(M(cyl(CR, CH, 32), mapped(tex, 0.85)));
  if (lumpy) {
    const r = rng(seed), spots = [];
    for (let i = 0; i < 16; i++) { const a = -0.9 + r() * 1.8, y = (r() - 0.5) * CH * 0.85; spots.push([Math.sin(a) * CR, y, Math.cos(a) * CR, 0.012 + r() * 0.01]); }
    const l = lumpsOn(spots, { seed });
    g.add(l);
  }
  // the crack: a dark ragged line down the front, and what fills it
  const pts = [];
  for (let i = 0; i <= 10; i++) pts.push(new THREE.Vector3(Math.sin(i * 2.1 + seed) * 0.012, -CH / 2 + (CH * i) / 10, CR + 0.002));
  const crackGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.005, 5);
  const crack = M(crackGeo, new THREE.MeshBasicMaterial({ color: '#141016' }), { cast: false });
  g.add(crack);
  const fill = M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => p.clone().setZ(CR + 0.004))), 30, 0.0075, 6), new THREE.MeshStandardMaterial({ color: '#fbfaf4', roughness: 0.35, emissive: '#ffffff', emissiveIntensity: 0.15 }), { cast: false });
  fill.visible = false;
  g.add(fill);
  // crystals along it
  const xs = pts.filter((_, i) => i % 2 === 1).map((p) => { const m = M(new THREE.OctahedronGeometry(0.012, 0), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2 }), { at: [p.x, p.y, CR + 0.006], cast: false }); m.visible = false; g.add(m); return m; });
  g.userData = { crack, fill, xs };
  return g;
}
function clampStand(label) {
  const g = new THREE.Group();
  g.add(M(rbox(0.32, 0.03, 0.26, 0.01), iron(0.4), { at: [0, 0.015, 0] }));
  g.add(M(cyl(0.012, 0.9, 10), steel(0.25), { at: [0, 0.45, -0.1] }));
  for (const y of [CY - TOP + 0.16, CY - TOP - 0.16]) { // two ring clamps hold the cylinder
    g.add(M(rbox(0.04, 0.04, 0.04, 0.008), brass(0.3), { at: [0, y, -0.1] }), M(cyl(0.008, 0.1, 8), steel(0.25), { at: [0, y, -0.05], rot: [Math.PI / 2, 0, 0] }));
    g.add(M(new THREE.TorusGeometry(CR + 0.012, 0.007, 6, 28), steel(0.25), { at: [0, y, 0.0], rot: [Math.PI / 2, 0, 0] }));
  }
  g.add(M(new THREE.PlaneGeometry(0.3, 0.08), mapped(signTex([label], { w: 512, h: 128, bg: label === 'NO LUMPS' ? '#f2d6d2' : '#d8f0dc', border: null }), 0.6), { at: [0, 0.035, 0.1], rot: [-Math.PI / 2 + 0.4, 0, 0], cast: false }));
  return g;
}

export function buildLab() {
  const g = new THREE.Group(), r = rng(66);
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const timed = [];

  // ---- the room ----
  const tiles = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#d9dcd6'; c.fillRect(0, 0, w, h); c.fillStyle = '#c6cac4'; c.fillRect(0, 0, w / 2, h / 2); c.fillRect(w / 2, h / 2, w / 2, h / 2); c.strokeStyle = 'rgba(90,96,100,0.35)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); c.strokeRect(0, 0, w / 2, h / 2); }, { repeat: [20, 12] });
  g.add(M(new THREE.PlaneGeometry(20, 12), mapped(tiles, 0.4, { metalness: 0 }), { rot: [-Math.PI / 2, 0, 0], at: [1, 0, 2.4], cast: false }));
  const wallMat = paint('#9fb8ad', { roughness: 0.7, clearcoat: 0.1 });
  g.add(M(new THREE.BoxGeometry(20, 3.6, 0.2), wallMat, { at: [1, 1.8, BACK - 0.1] }));
  g.add(M(new THREE.BoxGeometry(20, 0.12, 0.05), paint('#5f7f8c'), { at: [1, 0.06, BACK + 0.02] })); // skirting
  g.add(M(new THREE.BoxGeometry(0.2, 3.6, 8), wallMat, { at: [-5.2, 1.8, 0.6] }));
  // windows high on the back wall
  const view = canvasTex(512, 340, (c, w, h) => {
    const sk = c.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#9cc8ea'); sk.addColorStop(1, '#e8f2f6'); c.fillStyle = sk; c.fillRect(0, 0, w, h);
    const rr = rng(9);
    for (let i = 0; i < 14; i++) { const bw = 30 + rr() * 50, bh = 60 + rr() * 140, x = i * 38 - 10; c.fillStyle = ['#b9b2a6', '#a8a29a', '#c9bfae', '#9aa3ad'][i % 4]; c.fillRect(x, h - bh, bw, bh); c.fillStyle = 'rgba(60,80,110,0.45)'; for (let y = h - bh + 8; y < h - 8; y += 16) for (let xx = x + 5; xx < x + bw - 8; xx += 11) c.fillRect(xx, y, 6, 9); }
    c.fillStyle = '#d8d2c4'; c.fillRect(190, 170, 130, 170); c.beginPath(); c.ellipse(255, 170, 62, 50, 0, Math.PI, 0); c.fill(); // a domed hall
    c.fillStyle = '#e6e0d2'; for (let i = 0; i < 6; i++) c.fillRect(200 + i * 21, 220, 9, 120);
  });
  for (const x of [-3.4, 5.6]) {
    g.add(M(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshBasicMaterial({ map: view }), { at: [x, 2.45, BACK + 0.01], cast: false }));
    for (const dx of [-0.92, 0, 0.92]) g.add(M(rbox(0.05, 1.3, 0.05, 0.01), paint('#eef0f2'), { at: [x + dx, 2.45, BACK + 0.03] }));
    for (const dy of [-0.62, 0.62]) g.add(M(rbox(1.9, 0.05, 0.05, 0.01), paint('#eef0f2'), { at: [x, 2.45 + dy, BACK + 0.03] }));
  }
  // MIT banner, a Pantheon poster, the blackboard with the question, a clock, a calendar
  g.add(M(new THREE.PlaneGeometry(1.5, 0.6), mapped(signTex(['MIT', { t: 'CIVIL & ENVIRONMENTAL ENGINEERING', size: 0.3 }], { w: 1024, h: 410, bg: '#8a1f2a', fg: '#ffffff', border: '#c9c9cf' }), 0.6), { at: [-1.2, 2.7, BACK + 0.02], cast: false }));
  const poster = F.framed(0.8, 1.0, (c, w, h) => {
    c.fillStyle = '#8fb8d8'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#9aa1ab'; c.beginPath(); c.ellipse(w / 2, h * 0.5, w * 0.36, h * 0.22, 0, Math.PI, 0); c.fill();
    c.fillStyle = '#c99a72'; c.fillRect(w * 0.14, h * 0.5, w * 0.72, h * 0.2);
    c.fillStyle = '#e6dccb'; c.fillRect(w * 0.18, h * 0.62, w * 0.64, h * 0.26);
    c.beginPath(); c.moveTo(w * 0.14, h * 0.64); c.lineTo(w * 0.5, h * 0.55); c.lineTo(w * 0.86, h * 0.64); c.fill();
    c.fillStyle = '#8d8590'; for (let i = 0; i < 6; i++) c.fillRect(w * (0.22 + i * 0.1), h * 0.66, w * 0.04, h * 0.22);
    c.fillStyle = '#2a2430'; c.font = `800 ${w * 0.11}px Poppins, sans-serif`; c.textAlign = 'center'; c.fillText('PANTHEON', w / 2, h * 0.16);
  }, { frame: F.EBONY });
  g.add(at(poster, -2.9, 1.55, BACK));
  const board = F.blackboard({ w: 1.5, h: 0.9, draw: (c, w, h) => {
    c.fillStyle = c.strokeStyle = '#f4f1e6'; c.lineWidth = 5; c.textAlign = 'center';
    c.font = `${h * 0.14}px ${F.CHALK}`; c.fillText('WHY LUMPS?', w * 0.25, h * 0.2); c.fillText('HOT MIX', w * 0.8, h * 0.2);
    c.strokeRect(w * 0.56, h * 0.55, w * 0.36, h * 0.25); // the pit
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(w * (0.64 + i * 0.1), h * 0.52); c.bezierCurveTo(w * (0.6 + i * 0.1), h * 0.42, w * (0.68 + i * 0.1), h * 0.38, w * (0.64 + i * 0.1), h * 0.3); c.stroke(); } // steam
    c.fillStyle = '#f0d67a'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(w * (0.62 + i * 0.065), h * (0.66 + (i % 2) * 0.06), h * 0.025, 0, 6.283); c.fill(); }
    c.fillStyle = '#f4f1e6'; c.font = `${h * 0.12}px ${F.CHALK}`; c.fillText('CaO + H2O = heat!', w * 0.3, h * 0.55); c.fillText('lumps = lime', w * 0.3, h * 0.75);
  } });
  g.add(at(board, 0.6, 1.75, BACK));
  const clock = F.wallClock(0.2);
  g.add(at(clock, 1.75, 2.85, BACK));
  const calTex = (day) => signTex([{ t: 'DAY', size: 0.45 }, { t: String(day), size: 0.9 }], { w: 256, h: 320, bg: '#fbf7ee', fg: '#2a2430', border: '#c44140' });
  const calMats = [1, 30].map((d) => mapped(calTex(d), 0.7));
  const cal = M(new THREE.PlaneGeometry(0.4, 0.5), calMats[0], { at: [5.8, 1.5, BACK + 0.02], cast: false });
  g.add(cal);
  // shelves with bottles and binders on the back wall
  for (const [x, y] of [[3.4, 1.55], [3.4, 2.15]]) {
    g.add(M(rbox(1.8, 0.04, 0.3, 0.01), paint('#eef0f2'), { at: [x, y, BACK + 0.16] }));
    for (let i = 0; i < 7; i++) {
      const c = ['#2f5d8a', '#c44140', '#f0b83a', '#3f8a5a', '#8a5aa0', '#e2622c', '#1981a0'][(i + Math.round(y * 3)) % 7];
      if (i % 2) g.add(M(rbox(0.07, 0.28, 0.22, 0.01), paint(c), { at: [x - 0.8 + i * 0.24, y + 0.16, BACK + 0.16] }));
      else g.add(M(lathe([[0.05, 0], [0.05, 0.14], [0.02, 0.2], [0.02, 0.24], [0, 0.24]], 14), glass(c === '#f0b83a' ? '#f6d68a' : '#bfe0ee', 0.5), { at: [x - 0.8 + i * 0.24, y + 0.02, BACK + 0.16], cast: false }));
    }
  }
  // a sink unit and a potted plant by the side wall, a lab stool or two
  g.add(at(bench(1.4, 0.7, '#e9ecee', '#7a8a90'), 1.35, 0, -2.95));
  g.add(M(rbox(0.5, 0.12, 0.4, 0.02), steel(0.2), { at: [1.35, TOP - 0.03, -2.95] }), M(pipe([[1.35, TOP, -3.25], [1.35, TOP + 0.35, -3.25], [1.35, TOP + 0.35, -3.03]], 0.015, 8, 12), steel(0.2)));
  // a micrograph of a lime lump, framed
  const micro = F.framed(0.6, 0.45, (c, w, h) => { c.drawImage(screenTex(false).image, 0, 0, w, h); }, { frame: F.EBONY, seed: 2 });
  g.add(at(micro, 2.05, 1.65, BACK));
  // bookcase, filing cabinet and a coat stand with a spare lab coat, at the left end
  g.add(at(F.bookcase({ w: 1.2, h: 2.2, d: 0.34, seed: 4 }), -4.35, 0, BACK + 0.2));
  g.add(at(F.filingCabinet({ color: '#5f7f8c', seed: 3 }), -3.4, 0, BACK + 0.35));
  g.add(at(F.coatStand({ coat: '#f4f1ea', scarf: '#8fb3d9', hat: '#3d4a66' }), -4.7, 0, -0.9));
  // a fume hood at the right end: cabinet, glass sash, hood, its light
  const hood = new THREE.Group();
  hood.add(M(rbox(1.5, TOP, 0.8, 0.02), paint('#5f7f8c', { roughness: 0.4 }), { at: [0, TOP / 2, 0] }), M(rbox(1.5, 0.05, 0.8, 0.01), paint('#e9ecee', { roughness: 0.3 }), { at: [0, TOP, 0] }));
  hood.add(M(rbox(1.5, 1.4, 0.08, 0.02), paint('#e9ecee', { roughness: 0.35 }), { at: [0, TOP + 0.7, -0.36] }));
  for (const sx of [-1, 1]) hood.add(M(rbox(0.06, 1.4, 0.8, 0.01), paint('#e9ecee', { roughness: 0.35 }), { at: [sx * 0.72, TOP + 0.7, 0] }));
  hood.add(M(rbox(1.5, 0.35, 0.8, 0.02), paint('#d9dde0', { roughness: 0.35 }), { at: [0, TOP + 1.55, 0] }), M(cyl(0.12, 1.2, 16), steel(0.3), { at: [0, TOP + 2.3, -0.2] }));
  hood.add(M(rbox(1.36, 0.8, 0.02, 0.01), glass('#cfeaf8', 0.35), { at: [0, TOP + 0.95, 0.38], cast: false }), M(rbox(1.0, 0.03, 0.06, 0.01), glow('#fff4dc', 2), { at: [0, TOP + 1.36, 0.1], cast: false }));
  for (let i = 0; i < 3; i++) hood.add(at(beaker(0.12 + i * 0.03, 0.045, 0.3 + i * 0.15), -0.4 + i * 0.35, TOP, -0.05));
  g.add(at(hood, 6.3, 0, BACK + 0.45));
  // cables from the bench to the floor socket
  g.add(M(pipe([[-0.25, TOP, -1.85], [-0.2, TOP - 0.3, -1.88], [0.1, 0.05, -1.9], [0.6, 0.02, -2.6], [0.6, 0.3, BACK + 0.02]], 0.012, 6, 30), paint('#22232a', { roughness: 0.5 })));
  g.add(M(rbox(0.12, 0.08, 0.02, 0.01), paint('#eef0f2'), { at: [0.6, 0.3, BACK + 0.01] }));
  const plant = G(M(cyl(0.2, 0.36, 18, 0.16), paint('#c46a3a'), { at: [0, 0.18, 0] }));
  for (let i = 0; i < 6; i++) plant.add(M(new THREE.IcosahedronGeometry(0.2, 1), new THREE.MeshStandardMaterial({ color: ['#3f7a44', '#5a9a4c'][i % 2], roughness: 0.8, flatShading: true }), { at: [Math.cos(i) * 0.15, 0.5 + (i % 3) * 0.14, Math.sin(i) * 0.15] }));
  g.add(at(plant, -4.75, 0, 0.9));
  const stool = () => G(M(cyl(0.18, 0.05, 20), paint('#2f5d8a'), { at: [0, 0.65, 0] }), M(cyl(0.025, 0.6, 8), steel(0.25), { at: [0, 0.33, 0] }), M(new THREE.TorusGeometry(0.16, 0.012, 6, 20), steel(0.25), { at: [0, 0.25, 0], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.2, 0.03, 20), steel(0.3), { at: [0, 0.015, 0] }));
  g.add(at(stool(), -2.8, 0, -0.5), at(stool(), 5.3, 0, -0.6));

  // ---- bench 1: the microscope, the monitor, the sample box, the quicklime jar ----
  g.add(at(bench(), MB[0], 0, MB[1]));
  g.add(at(microscope(), SCOPE[0], SCOPE[1], SCOPE[2], Math.PI));
  const mon = monitor();
  g.add(at(mon, -0.25, TOP, -1.65, -0.35));
  const box = G(M(rbox(0.36, 0.1, 0.26, 0.01), paint('#e2a52c', { roughness: 0.5 }), { at: [0, 0.05, 0] }), M(new THREE.PlaneGeometry(0.3, 0.1), mapped(signTex(['PRIVERNUM', { t: 'CITY WALL', size: 0.6 }], { w: 512, h: 170, bg: '#fbf7ee', border: null }), 0.6), { at: [0, 0.06, 0.131], cast: false }));
  g.add(at(box, -2.3, TOP, -1.2, 0.25));
  for (const [x, z, s] of [[-2.45, -1.7, 0.09], [-2.2, -1.75, 0.07]]) g.add(at(chunk(s * 1.4, Math.round(x * 10 + 40), { lumps: 8 }), x, TOP + s * 0.4, z));
  const JAR = [0.15, TOP, -1.25];
  g.add(at(jar('QUICKLIME', { h: 0.28, r0: 0.1, seed: 3 }), JAR[0], JAR[1], JAR[2], -0.3));
  g.add(at(beaker(0.16, 0.05, 0.5), -0.65, TOP, -1.15), at(beaker(0.12, 0.04, 0.3), -0.52, TOP, -1.3));
  const laptop = G(M(rbox(0.38, 0.02, 0.26, 0.01), paint('#c3c9cb', { roughness: 0.3 }), { at: [0, 0.01, 0] }), M(rbox(0.38, 0.25, 0.015, 0.01), paint('#c3c9cb', { roughness: 0.3 }), { at: [0, 0.13, -0.14], rot: [-0.25, 0, 0] }));
  laptop.add(M(new THREE.PlaneGeometry(0.34, 0.21), new THREE.MeshBasicMaterial({ map: screenTex(true) }), { at: [0, 0.13, -0.13], rot: [-0.25, 0, 0], cast: false }));
  g.add(at(laptop, 4.75, TOP, -1.3, -0.4));
  g.add(at(G(M(rbox(0.24, 0.1, 0.13, 0.01), paint('#2f7fc4'), { at: [0, 0.05, 0] }), M(rbox(0.1, 0.03, 0.005, 0.005), new THREE.MeshBasicMaterial({ color: '#1a3a5a' }), { at: [0, 0.07, 0.066] })), 2.05, TOP, -1.2, 0.3)); // a box of gloves
  const tray = G(M(rbox(0.4, 0.03, 0.26, 0.01), paint('#e2a52c', { roughness: 0.4 }), { at: [0, 0.015, 0] }));
  for (let i = 0; i < 6; i++) tray.add(M(cyl(0.035, 0.07, 14), mapped(lumpyTex(90 + (i % 2), { w: 128, h: 128, base: '#a8a196', clasts: 8, rocks: 10, dull: true }), 0.85), { at: [-0.13 + (i % 3) * 0.13, 0.065, -0.06 + Math.floor(i / 3) * 0.12] }));
  g.add(at(tray, 4.55, TOP, -1.75, 0.2));
  const lamp = G(M(cyl(0.08, 0.02, 16), paint('#22232a'), { at: [0, 0.01, 0] }), M(pipe([[0, 0.02, 0], [0, 0.35, -0.05], [0.18, 0.45, 0]], 0.012, 6, 12), paint('#22232a')), M(new THREE.ConeGeometry(0.08, 0.1, 16, 1, true), paint('#c44140', { side: THREE.DoubleSide }), { at: [0.2, 0.42, 0], rot: [0, 0, 2.4] }), M(new THREE.SphereGeometry(0.03, 10, 8), glow('#fff3d0', 3), { at: [0.22, 0.4, 0], cast: false }));
  g.add(at(lamp, -2.45, TOP, -1.85, 0.4));
  const note = F.paperStack({ w: 0.3, d: 0.4, h: 0.03, seed: 3 });
  g.add(at(note, -1.9, TOP, -1.75, 0.2));

  // ---- bench 2: the water rig ----
  g.add(at(bench(), RB[0], 0, RB[1]));
  // the tank on a frame behind, with a pipe and a red valve down to each cylinder
  const tank = new THREE.Group();
  at(tank, RB[0] + 0.0, TOP, RB[1] - 0.32);
  g.add(tank);
  for (const x of [-0.9, 0.9]) tank.add(M(cyl(0.02, 1.25, 10), steel(0.25), { at: [x, 0.62, 0] }));
  tank.add(M(rbox(1.0, 0.36, 0.26, 0.02), glass('#cfeaf8', 0.3), { at: [0, 1.06, 0], cast: false }));
  tank.add(M(rbox(0.96, 0.25, 0.22, 0.01), new THREE.MeshPhysicalMaterial({ color: '#4fa6dc', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.75 }), { at: [0, 1.0, 0], cast: false }));
  tank.add(M(rbox(1.9, 0.04, 0.3, 0.01), steel(0.3), { at: [0, 0.86, 0] }));
  const valves = [];
  CYL.forEach(([x, z]) => {
    const lx = x - RB[0];
    tank.add(M(pipe([[lx, 0.88, 0], [lx, 0.7, 0.05], [lx, 0.55, 0.37]], 0.016, 8, 16), new THREE.MeshPhysicalMaterial({ color: '#d6eef8', roughness: 0.1, transparent: true, opacity: 0.55, clearcoat: 1 }), { cast: false }));
    tank.add(M(cyl(0.03, 0.05, 12), brass(0.25), { at: [lx, 0.75, 0.03] }));
    const v = M(rbox(0.12, 0.018, 0.025, 0.006), paint('#d9342c'), { at: [lx, 0.79, 0.03] });
    tank.add(v);
    valves.push(v);
    tank.add(M(lathe([[0.012, 0], [0.012, 0.03], [0.05, 0.08], [0.052, 0.085]], 16), glass('#d6eef8', 0.4), { at: [lx, 0.45 + 0.02, 0.37], cast: false })); // funnel over the cylinder
  });
  const sams = CYL.map(([x, z], i) => {
    g.add(at(clampStand(i ? 'NO LUMPS' : 'WITH LUMPS'), x, TOP, z));
    const s = sample(!i, 70 + i);
    at(s, x, CY, z);
    g.add(s);
    return s;
  });
  const beakers = CYL.map(([x, z]) => { const b = beaker(0.15, 0.055, 0.05); at(b, x, TOP, z + 0.0); return b; });
  // the beakers sit under the cylinders: lift the cylinders so the beakers fit beneath
  beakers.forEach((b) => g.add(b));
  // water: a stream from each funnel onto its cylinder, and drips from its foot into the beaker
  const waterMat = new THREE.MeshPhysicalMaterial({ color: '#5fb4e6', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85, emissive: '#2a6a9a', emissiveIntensity: 0.25 });
  const streams = CYL.map(([x, z]) => { const m = M(cyl(0.006, 1, 8), waterMat, { cast: false }); m.position.set(x, 0, z + 0.0); g.add(m); return m; });
  const puddles = CYL.map(([x, z]) => { const m = M(cyl(CR * 0.95, 0.01, 24), waterMat, { at: [x, CY + CH / 2 + 0.006, z], cast: false }); g.add(m); return m; });
  const dripGeo = new THREE.SphereGeometry(0.012, 8, 6);
  const drips = CYL.map(([x, z]) => Array.from({ length: 3 }, () => { const m = M(dripGeo, waterMat, { cast: false }); m.scale.set(1, 1.5, 1); g.add(m); return m; }));
  const FUN_Y = TOP + 0.45 + 0.02, TOPY = CY + CH / 2, FOOT = CY - CH / 2, BEAK = TOP + 0.02;
  timed.push((t) => {
    valves.forEach((v) => { v.rotation.y = -Math.PI / 2 * ease((t - OPEN_T) / 0.35); });
    CYL.forEach(([x, z], i) => {
      const s = sams[i].userData, lumpy = i === 0;
      // the crack in the lumpy cylinder opens on the mallet blow; the other was cracked before
      const kc = lumpy ? ease((t - CRACK_T) / 0.12) : 1;
      s.crack.visible = kc > 0.01;
      s.crack.scale.set(1, kc, 1);
      // sealing, a month later
      const ks = lumpy ? ease((t - SEAL0) / (SEAL1 - SEAL0)) : 0;
      s.fill.visible = ks > 0;
      s.fill.scale.set(1, ks, 1);
      s.fill.position.y = -CH / 2 * (1 - ks);
      s.xs.forEach((m, k) => { const kk = back((t - SEAL0 - 0.12 * k) / 0.2); m.visible = lumpy && kk > 0; m.scale.setScalar(kk); m.rotation.y = t * 0.5 + k; });
      // the stream runs from the valve opening on
      const on = t >= FLOW_T;
      streams[i].visible = on;
      if (on) { const len = Math.min(FUN_Y - TOPY, (t - FLOW_T) * 4); streams[i].scale.y = len; streams[i].position.y = FUN_Y - len / 2; }
      // water stands on top once the crack is shut
      const pool = lumpy ? ease((t - (STOP_T - 0.6)) / 0.8) : 0;
      puddles[i].visible = on && (pool > 0 || t < FLOW_T + 1);
      puddles[i].scale.y = Math.max(0.3, pool * 3);
      // drips from the foot: one every 0.3 s while it leaks
      const leaking = (tt) => tt >= FLOW_T + 0.5 && (!lumpy || tt < STOP_T);
      drips[i].forEach((m, k) => {
        const per = 0.3, n = Math.floor((t - FLOW_T - k * 0.1) / per), b = FLOW_T + k * 0.1 + n * per, a = t - b, fall = Math.sqrt((2 * (FOOT - BEAK - 0.06)) / 9.8);
        m.visible = n >= 0 && leaking(b) && a < fall;
        m.position.set(x, FOOT - 0.01 - 0.5 * 9.8 * a * a, z + 0.02);
      });
      // the beaker fills while it leaks
      const run = lumpy ? Math.max(0, Math.min(t, STOP_T) - FLOW_T) : Math.max(0, t - FLOW_T);
      beakers[i].userData.setLevel(0.05 + Math.min(0.75, run * (t > CUT.s7 ? 0.06 : 0.05) + (t > CUT.s7 ? (lumpy ? 0.12 : 0.35) : 0)));
    });
    mon.userData.set(t >= 39.7);
    cal.material = calMats[t >= CUT.s7 ? 1 : 0];
    clock.userData.hands.m.rotation.z = -t * 0.8;
    clock.userData.hands.h.rotation.z = -t * 0.067 - (t >= CUT.s7 ? 2 : 0);
  });

  // ================= the people =================
  const MASIC = { costume: { kind: 'labcoat', shirt: '#8fb3d9', tie: '#3d4a66' }, hair: 'side', hairColor: '#2b2420' };
  const ASSIST = { costume: { kind: 'labcoat', shirt: '#e2a0a0', tie: '#7a2a2a' }, hair: 'bun', hairColor: '#6b3a22', glasses: true };
  const ma = add('masic', MASIC, { at: [-1.05, 0, -2.25], yaw: 0.1, face: 'think' });
  const as = add('assist', ASSIST, { at: [3.4, 0, -2.25], yaw: -0.1, face: 'calm' });
  const rock = chunk(0.2, 91, { lumps: 10 });
  g.add(rock);
  cast.attach(rock, -10, ma.actor.sockets.handR, { pos: [0, 0.06, 0.06] });
  ma.at(-10).carry({ hand: 'R', carry: [0.3, -0.02, 0.72] });
  ma.at(CUT.s6 - 0.5).lookAt([-1.0, 1.05, -1.6], { dur: 2.4 }); // (a point ahead of his chest: looking at the rock in his hand bent him double behind the bench)
  ma.at(W.mit + 0.1).lookAt([-0.6, 1.6, 4], { dur: 1.2 }).face('calm');
  ma.at(W.why - 0.15).shrug(1.6).says(1.9);
  ma.at(W.careless + 0.2).lookAt([-1.0, 1.05, -1.6], { dur: 0.8 });
  ma.at(W.tested - 0.4).putDown(rock, STAGE, { hand: 'R', dur: 0.45 });
  ma.at(36.41).lookAt([SCOPE[0], TOP + 0.6, SCOPE[2] - 0.1], { dur: 2.0 });
  ma.at(38.64).turnTo(-0.45, { dur: 0.4 }).lookAt([-0.25, TOP + 0.48, -1.65], { dur: 1.5 });
  ma.at(W.heat - 0.1).point([-0.25, TOP + 0.5, -1.6], { hand: 'L', hold: 0.9 }).face('wide');
  ma.at(W.pointed - 0.1).point([JAR[0], TOP + 0.15, JAR[2]], { hand: 'L', hold: 1.3 }).lookAt([JAR[0], TOP + 0.15, JAR[2]], { dur: 1.3 }).face('smug');
  const mal = mallet();
  g.add(mal);
  cast.attach(mal, -10, as.actor.sockets.handR, { pos: [0, 0.0, 0.03], rot: [1.1, 0, 0] });
  as.at(-10).carry({ hand: 'R', carry: [0.4, -0.5, 0.45] });
  as.at(W.made - 0.2).lookAt([CYL[0][0], CY, CYL[0][1]], { dur: 2.0 });
  as.at(CRACK_T - 0.45).hammer([CYL[0][0] + 0.02, CY + 0.06, CYL[0][1] + 0.12], { times: [CRACK_T], hand: 'R', lift: 0.45 });
  as.at(W.ran - 0.2).reach([CYL[0][0] + 0.05, TOP + 0.79, RB[1] - 0.28], { hand: 'L', hold: 0.75 });
  as.at(OPEN_T + 0.5).lookAt([CYL[1][0], CY, CYL[1][1]], { dur: 1.0 });
  // a month later, both at the rig
  ma.at(CUT.s7).stand({ at: [2.35, 0, -2.1], yaw: 0.35 }).face('calm');
  as.at(CUT.s7).stand({ at: [4.4, 0, -2.1], yaw: -0.35 }).face('calm');
  ma.at(CUT.s7).lookAt([CYL[0][0], CY, CYL[0][1]], { dur: 3 });
  ma.at(W.sealed - 0.1).point([CYL[0][0], CY, CYL[0][1] + 0.1], { hand: 'L', hold: 1.2 }).face('happy');
  ma.at(W.stopped).nod(2);
  as.at(CUT.s7).lookAt([CYL[0][0], CY, CYL[0][1]], { dur: 3 });
  as.at(W.sealed + 0.2).gasp(0.8);
  as.at(W.sample - 0.2).lookAt([CYL[1][0], CY - 0.2, CYL[1][1]], { dur: 2 }).point([CYL[1][0], CY - 0.1, CYL[1][1] + 0.1], { hand: 'R', hold: 1.5 }).face('worried');
  as.at(W.leaking - 0.2).shakeHead(2);

  // ---- effects ----
  const dust = puffs();
  g.add(dust.g);
  dust.burst(CRACK_T, [CYL[0][0], CY + 0.06, CYL[0][1] + 0.1], { count: 6, size: 0.08, color: '#cfc8bc', life: 0.5, spread: 0.1, opacity: 0.6, seed: 4 });
  const stars = glint([{ at: [CYL[0][0], CY + 0.02, CYL[0][1] + CR + 0.02], size: 0.16, t0: W.sealed + 0.05 }, { at: [JAR[0] - 0.05, TOP + 0.2, JAR[2] + 0.1], size: 0.18, t0: W.quicklime2 }, { at: [SCOPE[0], TOP + 0.45, SCOPE[2] + 0.1], size: 0.14, t0: 35.76 }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });

  const shots = [
    // ONE flight: Masic and his Roman chunk, the question, the microscope and its screen, the jar, on to the rig
    // depth plan: Masic, the microscope and the monitor stand in a row 1.7 m wide, the jar just right of them; the rig is
    // 3 m further right. The camera pushes in on Masic and the microscope, drifts right (about 0.3 widths a second, over
    // the last 5 s) as the story goes jar then rig, and widens for the two at the rig. The one deliberate sideways move.
    { name: 'lab: Masic, the question, the heat, quicklime, the cracked cylinder and the water', from: CUT.s6, to: CUT.s7, in: 'cut', mood: LAB, shadow: 9, hazeD: 0.004,
      T: [CUT.s6, W.question, W.careless, W.tested, W.heat, W.quicklime2, W.cracked + 0.1, CUT.s7],
      pos: [[-0.8, 1.7, 5.6], [-1.0, 1.7, 3.8], [-1.0, 1.65, 3.0], [-0.9, 1.7, 3.3], [-0.5, 1.6, 3.1], [-0.2, 1.6, 3.2], [2.0, 1.7, 3.4], [2.5, 1.7, 3.0]],
      look: [[-1.1, 1.35, -2.1], [-1.1, 1.35, -2.1], [-1.1, 1.35, -2.1], [-1.15, 1.1, -1.9], [-0.55, 1.25, -1.6], [-0.2, 1.15, -1.3], [2.6, 1.25, -1.4], [3.0, 1.25, -1.4]],
      fov: [40, 34, 30, 42, 46, 50, 44, 42], focus: [7.7, 5.9, 5.1, 5.2, 4.7, 4.5, 5.2, 4.7], K: [80, 80, 80, 80, 90, 90, 80, 80], pace: 'push', band: 0.05 },
    // ONE flight: a month later, along the rig from the sealed cylinder to the leaking one
    { name: 'lab: a month later, sealed; the one with no lumps keeps leaking', from: CUT.s7, to: CUT.s8, in: 'flash', mood: LAB, shadow: 7, hazeD: 0.004,
      // depth plan: both cylinders (1.1 m apart) sit side by side with Masic and his colleague at their ends; one push in
      // along the line between the cylinders from wide to a two-shot of the cylinders, no sideways move
      T: [CUT.s7, W.sealed, W.stopped, W.noLumps + 0.3, CUT.s8],
      pos: [[3.4, 1.75, 6.6], [3.4, 1.7, 5.8], [3.4, 1.65, 5.2], [3.4, 1.6, 4.8], [3.4, 1.55, 4.6]],
      look: [[3.4, 1.25, -1.5], [3.4, 1.25, -1.4], [3.4, 1.25, -1.4], [3.4, 1.25, -1.4], [3.4, 1.25, -1.4]],
      fov: [46, 42, 39, 37, 36], focus: [8.1, 7.3, 6.7, 6.3, 6.1], K: [80, 90, 90, 90, 90], pace: 'push', band: 0.06 },
  ];
  const labels = [
    ['ADMIR MASIC', { at: [-1.2, 2.25, -2.1], from: W.masic, to: W.question, rim: '#7fc4f0', size: 0.05 }],
    ['GREAT HEAT', { at: [-0.25, TOP + 0.95, -1.55], from: W.heat, to: W.pointed - 0.05, rim: '#ff9a3a', icon: 'dot', size: 0.05 }],
    ['QUICKLIME', { at: [JAR[0], TOP + 0.48, JAR[2]], from: W.quicklime2, to: 42.58, rim: '#f6c35a', size: 0.05 }],
    ['CRACKED', { at: [CYL[0][0] + 0.4, CY + 0.35, CYL[0][1]], from: CRACK_T, to: CUT.s7 - 0.05, rim: '#ff6b5a', size: 0.045 }],
    ['1 MONTH', { at: [3.35, TOP + 1.25, -1.6], from: W.month, to: W.sealed - 0.05, rim: '#7fc4f0', size: 0.05 }],
    ['SEALED', { at: [CYL[0][0], CY + 0.8, CYL[0][1]], from: W.sealed, to: W.noLumps - 0.1, rim: '#49d67c', icon: 'tick', size: 0.055 }],
    ['STILL LEAKING', { at: [CYL[1][0], CY + 0.8, CYL[1][1]], from: W.noLumps, to: CUT.s8 - 0.05, rim: '#ff6b5a', icon: 'x', size: 0.05 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      cast.update(t);
      for (const f of timed) f(t);
    },
  };
}
