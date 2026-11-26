// 022 place: the LAB, a test workshop in a hangar by the California track, late 1940s. Daylight comes in through the
// open front (the fourth wall is missing: every camera stands at +z and looks toward -z) and through the back windows.
//   flight 2 (CUT.s2)  Stapp beside a crashed cockpit section: the cockpit held, but the seat tore loose and the
//                      harness snapped ("still die if his seat or harness gave way")
//   flight 4 (CUT.s4)  later: a medic finishes the cast on his wrist; he gets up, taps the dummy's dial (how hard
//                      the sled stopped) and then his own chest (what he felt)
// Local space: floor y = 0, back wall z = -3.2, side walls x = -4.6 and +4.6. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, steel, brass, iron, metal, glow, glass, canvasTex, ink } from '@kit/toy/mat.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, concreteTex, corrugatedTex, crate, drum, signTex } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { glint, puffs } from '@kit/toy/fx.js';
import { makeStickman, makeCast, back } from '@kit/actor';
import { makeDummy, ribbon, makeSled, NAVY } from '../sled.js';
import { filmCamera, sandTex, RAIL } from '../desert.js';
import { STAPP_LAB, MEDIC, MECH2 } from '../cast.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const between = (t, a, b) => t >= a && t < b;

// daylight from the open front, a little from the right, warm; the room's own haze
const LAB = {
  ...MOOD.ROOM, sunDir: dir(28, 34), sun: '#ffe0b4', sunI: 3.0,
  top: '#9aa0b8', hor: '#e8d6bc', gnd: '#5a4c44', glow: 1.0, disc: 0, envI: 0.95,
  haze: '#d8c4a8', hazeD: 0.012, charTint: '#fff6e6', charShadow: [0.72, 0.68, 0.72], bloom: 0.55, exposure: 1.02, sat: 1.08,
};
const X0 = -4.6, X1 = 4.6, ZB = -3.2, H = 4.4, WT = 0.24;
const WRECK = { x: -1.55, z: -1.05 };
const DUMMY = { x: 2.85, y: 0.42, z: -1.25 };
const NEEDLE_T = W.stopped - 0.05; // the needle swings into the red
const TAPS_DIAL = [W.hard - 0.12, W.hard + 0.22];
const UP_T = W.kept + 0.05; // Stapp gets up off the stool

// a snapped strap: a short length of webbing ending in a frayed tuft
function snapped(points, centre) {
  const g = new THREE.Group();
  const r = ribbon({ color: NAVY, seg: 12 });
  r.userData.update(points, centre);
  g.add(r);
  const end = points.at(-1), tuft = matte('#cfc6b2', 0.9);
  for (let i = 0; i < 6; i++) g.add(M(cyl(0.004, 0.05, 4), tuft, { at: [end[0] + (i - 2.5) * 0.008, end[1] - 0.02, end[2]], rot: [0.3 * Math.sin(i * 2.1), 0, 0.25 * Math.cos(i * 1.7)] }));
  return g;
}

// the wrecked cockpit section of a jet fighter, cut open on the camera side so the inside shows. Nose along +x.
function wreck() {
  const g = new THREE.Group(), R = 0.66, LEN = 2.4, OPEN0 = Math.PI * 0.392, ARC = Math.PI * 1.55;
  const skin = metal('#c4c9cd', 0.32, { side: THREE.DoubleSide }), primer = paint('#c9b24a', { roughness: 0.45, side: THREE.DoubleSide });
  const shell = new THREE.CylinderGeometry(R, R * 0.92, LEN, 36, 1, true, OPEN0, ARC);
  shell.rotateZ(Math.PI / 2);
  g.add(M(shell, skin, { at: [0, R + 0.25, 0] }));
  const inner = new THREE.CylinderGeometry(R - 0.03, R * 0.92 - 0.03, LEN, 36, 1, true, OPEN0, ARC);
  inner.rotateZ(Math.PI / 2);
  g.add(M(inner, primer, { at: [0, R + 0.25, 0] }));
  // frames (ribs) round the open section, one buckled
  for (const [x, k] of [[-1.05, 0], [-0.35, 0], [0.35, 0.15], [1.05, 0]]) {
    const rg = new THREE.TorusGeometry(R - 0.02, 0.03, 6, 30, ARC);
    rg.rotateZ(-0.942 * Math.PI + k);
    rg.rotateY(Math.PI / 2);
    g.add(M(rg, steel(0.3), { at: [x, R + 0.25, 0] }));
  }
  // stencil on the skin
  const st = new THREE.MeshStandardMaterial({ map: signTex(['U.S. AIR FORCE'], { w: 512, h: 96, bg: null, fg: '#2a2430', border: null }), transparent: true, roughness: 0.4, side: THREE.DoubleSide });
  const lbl = M(new THREE.PlaneGeometry(1.4, 0.22), st, { at: [-0.3, R + 0.25 + R * 0.62, -R * 0.8], cast: false });
  lbl.lookAt(new THREE.Vector3(-0.3, R + 0.25 + R * 3, -R * 2.2));
  g.add(lbl);
  // cockpit floor, rudder pedals, a stick, the instrument panel (cracked glass dials)
  g.add(M(rbox(LEN - 0.2, 0.05, 0.8, 0.01), iron(0.5), { at: [0, 0.45, 0] }));
  const panel = new THREE.Group();
  at(panel, 1.0, 0.95, 0, 0);
  panel.add(M(rbox(0.08, 0.5, 0.85, 0.03), paint('#2b2f38', { roughness: 0.4 })));
  for (let i = 0; i < 6; i++) {
    const y = -0.11 + (i % 2) * 0.22, z = -0.27 + Math.floor(i / 2) * 0.27;
    panel.add(M(cyl(0.08, 0.04, 20), matte('#1c1b20', 0.5), { at: [-0.05, y, z], rot: [0, 0, Math.PI / 2] }));
    panel.add(M(new THREE.CircleGeometry(0.068, 20), mapped(canvasTex(128, 128, (c, w, h) => {
      c.fillStyle = '#f2ecd8'; c.beginPath(); c.arc(64, 64, 60, 0, 6.283); c.fill();
      c.strokeStyle = '#2a2430'; c.lineWidth = 5; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + 40 * Math.cos(i * 1.3), 64 + 40 * Math.sin(i * 1.3)); c.stroke();
      if (i % 3 === 0) { c.strokeStyle = 'rgba(40,36,48,0.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(20, 30); c.lineTo(70, 70); c.lineTo(110, 50); c.moveTo(70, 70); c.lineTo(80, 118); c.stroke(); }
    }), 0.4), { at: [-0.075, y, z], rot: [0, -Math.PI / 2, 0], cast: false }));
  }
  g.add(panel);
  g.add(M(pipe([[0.55, 0.47, 0], [0.62, 0.8, 0.02], [0.6, 0.95, 0.03]], 0.02, 6, 10), iron()), M(new THREE.SphereGeometry(0.04, 10, 8), matte('#1c1b20', 0.6), { at: [0.6, 0.97, 0.03] }));
  for (const z of [-0.18, 0.18]) g.add(M(rbox(0.06, 0.16, 0.1, 0.02), iron(0.4), { at: [0.85, 0.55, z], rot: [0, 0, -0.5] }));
  // seat rails, with the sheared bolts still in them
  for (const z of [-0.22, 0.22]) {
    g.add(M(rbox(0.9, 0.05, 0.06, 0.01), steel(0.3), { at: [-0.35, 0.5, z] }));
    for (const x of [-0.65, -0.05]) g.add(M(cyl(0.022, 0.07, 8), brass(0.3), { at: [x, 0.55, z] }));
  }
  // the seat: torn off its rails and thrown forward against the panel
  const seat = new THREE.Group();
  seat.add(M(rbox(0.5, 0.06, 0.5, 0.02), paint('#3d4652', { roughness: 0.35 })));
  seat.add(M(rbox(0.06, 0.75, 0.5, 0.02), paint('#3d4652', { roughness: 0.35 }), { at: [-0.27, 0.36, 0] }));
  seat.add(M(rbox(0.04, 0.6, 0.42, 0.02), matte('#7a3b34', 0.7), { at: [-0.23, 0.36, 0] }));
  for (const z of [-0.2, 0.2]) seat.add(M(rbox(0.4, 0.06, 0.04, 0.01), steel(0.3), { at: [0, -0.06, z] }), M(cyl(0.02, 0.05, 8), brass(0.3), { at: [0.12, -0.11, z] }));
  seat.position.set(0.45, 0.72, 0.05);
  seat.rotation.set(0.12, 0.35, -0.95);
  g.add(seat);
  // the harness: one shoulder strap snapped and hanging, the lap belt torn through
  g.add(snapped([[0.18, 1.2, -0.16], [0.28, 1.05, -0.1], [0.36, 0.86, -0.02], [0.38, 0.72, 0.05]], [0.1, 0.9, -0.1]));
  g.add(snapped([[0.18, 1.2, 0.18], [0.3, 1.0, 0.25], [0.42, 0.85, 0.3], [0.46, 0.7, 0.36]], [0.1, 0.9, 0.0]));
  g.add(snapped([[-0.62, 0.53, 0.3], [-0.55, 0.5, 0.42], [-0.45, 0.48, 0.5]], [-0.6, 0.4, 0.2]));
  // a bent canopy frame on top
  g.add(M(pipe([[-0.9, R * 2 + 0.2, -0.2], [-0.2, R * 2 + 0.5, -0.05], [0.6, R * 2 + 0.38, 0.0], [1.15, R * 2 + 0.05, 0.05]], 0.03, 8, 30), steel(0.25)));
  g.add(M(pipe([[-0.2, R * 2 + 0.5, -0.05], [-0.25, R * 2 + 0.2, 0.45]], 0.025, 8, 8), steel(0.25)));
  // timber cribbing it rests on
  for (const x of [-1.0, 0.9]) for (let k = 0; k < 2; k++) g.add(M(rbox(0.18, 0.12, 1.4, 0.01), F.wood(F.PINE, 21 + k), { at: [x, 0.06 + k * 0.12, 0], rot: [0, k ? Math.PI / 2 : 0, 0], scale: k ? [1, 1, 0.8] : [1, 1, 1] }));
  return g;
}

// a plaster cast for the forearm, held on the hand socket (+y runs along the forearm, out of the hand)
function plaster() {
  const g = new THREE.Group();
  const m = M(lathe([[0.034, -0.03], [0.038, 0.0], [0.04, 0.1], [0.036, 0.2], [0.03, 0.22]], 18), matte('#f4f1e8', 0.8), { at: [0, -0.22, 0] });
  ink(m, 0.006);
  g.add(m);
  return g;
}

export function buildLab() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const timed = [];

  // ---- the room ----
  const con = mapped(concreteTex(9, 3), 0.8);
  con.map.repeat.set(4, 3);
  g.add(M(new THREE.PlaneGeometry(X1 - X0 + 2, 14), con, { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 2.6], cast: false }));
  const tin = mapped(corrugatedTex('#8f9a96', 3, 30), 0.6, { metalness: 0.25 });
  tin.map.repeat.set(3, 1);
  const wall = (w, h, x, y, z, ry = 0, m = tin) => { const w0 = M(rbox(w, h, WT, 0.01), m, { at: [x, y, z] }); w0.rotation.y = ry; g.add(w0); return w0; };
  // back wall with two windows
  const SILL = 1.5, TOPW = 3.1, WINS = [-2.6, 0.4], WW = 1.8;
  const zw = ZB - WT / 2;
  wall(X1 - X0, SILL, 0, SILL / 2, zw);
  wall(X1 - X0, H - TOPW, 0, (H + TOPW) / 2, zw);
  const edges = [X0, WINS[0] - WW / 2, WINS[0] + WW / 2, WINS[1] - WW / 2, WINS[1] + WW / 2, X1];
  for (let i = 0; i < edges.length; i += 2) wall(edges[i + 1] - edges[i], TOPW - SILL, (edges[i] + edges[i + 1]) / 2, (SILL + TOPW) / 2, zw);
  for (const x of WINS) { const w = F.sashWindow({ w: WW, sill: SILL, top: TOPW, blind: TOPW - 0.2, wall: WT, color: '#d6cbb2', curtain: '#5c6a48', cols: 3, rows: 2 }); w.position.set(x, 0, ZB); g.add(w); }
  for (const s of [-1, 1]) wall(WT, H, s * (X1 + WT / 2), H / 2, ZB + 4.2, 0, tin).scale.set(1, 1, 8.4 / WT);
  // a painted dado band and the roof trusses
  g.add(M(rbox(X1 - X0, 0.12, 0.04, 0.01), paint('#5c6a48', { roughness: 0.5 }), { at: [0, 1.25, ZB + 0.02] }));
  for (const z of [-2.2, -0.2, 1.8]) {
    g.add(M(rbox(X1 - X0, 0.18, 0.12, 0.02), paint('#6f7a80', { roughness: 0.4 }), { at: [0, H - 0.15, z] }));
    for (let i = 0; i < 6; i++) g.add(M(rbox(0.06, 0.9, 0.06, 0.01), paint('#6f7a80', { roughness: 0.4 }), { at: [X0 + 0.8 + i * 1.6, H - 0.6, z], rot: [0, 0, i % 2 ? 0.6 : -0.6] }));
  }
  // outside the windows: the desert, the track and the far mountains, a lit backdrop
  const out = M(new THREE.PlaneGeometry(20, 8), mapped(canvasTex(1024, 410, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h * 0.6);
    sky.addColorStop(0, '#8fa8d0'); sky.addColorStop(1, '#efd9bc');
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    c.fillStyle = '#a393ab';
    c.beginPath(); c.moveTo(0, h * 0.55);
    const r = rng(5);
    for (let x = 0; x <= w; x += 40) c.lineTo(x, h * (0.42 + r() * 0.1));
    c.lineTo(w, h * 0.6); c.lineTo(0, h * 0.6); c.fill();
    c.fillStyle = '#dcc6a4'; c.fillRect(0, h * 0.58, w, h);
    c.fillStyle = '#8a8078'; c.fillRect(0, h * 0.7, w, 10);
    for (let i = 0; i < 14; i++) { c.fillStyle = '#7d8a52'; c.beginPath(); c.ellipse(r() * w, h * (0.62 + r() * 0.3), 10 + r() * 16, 6 + r() * 8, 0, 0, 6.283); c.fill(); }
  }), 0.9, { emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.55 }), { at: [0, 3.0, ZB - 4.5], cast: false });
  out.material.emissiveMap = out.material.map;
  g.add(out);

  // ---- flight 2: the wreck and the wall behind it ----
  const wr = wreck();
  at(wr, WRECK.x, 0, WRECK.z, 0.12);
  g.add(wr);
  // loose panels and rivets on the floor round it
  g.add(M(rbox(0.6, 0.02, 0.4, 0.01), metal('#c4c9cd', 0.32), { at: [-0.2, 0.01, 0.2], rot: [0, 0.6, 0.06] }), M(rbox(0.35, 0.02, 0.3, 0.01), paint('#c9b24a', { roughness: 0.45 }), { at: [-2.9, 0.01, 0.3], rot: [0, -0.4, 0.05] }));
  const bb = F.blackboard({ w: 1.6, h: 1.05, seed: 4, draw: (c, w, h) => {
    c.strokeStyle = 'rgba(240,238,230,0.9)'; c.lineWidth = 7; c.lineCap = 'round';
    // a seated pilot, a harness, an arrow: the problem on a board
    c.beginPath(); c.arc(w * 0.3, h * 0.28, h * 0.08, 0, 6.283); c.stroke();
    c.beginPath(); c.moveTo(w * 0.3, h * 0.36); c.lineTo(w * 0.3, h * 0.6); c.lineTo(w * 0.42, h * 0.6); c.lineTo(w * 0.44, h * 0.8); c.stroke();
    c.beginPath(); c.moveTo(w * 0.22, h * 0.2); c.lineTo(w * 0.22, h * 0.66); c.lineTo(w * 0.42, h * 0.66); c.stroke();
    c.strokeStyle = 'rgba(240,214,122,0.95)'; c.beginPath(); c.moveTo(w * 0.24, h * 0.38); c.lineTo(w * 0.36, h * 0.55); c.stroke();
    c.strokeStyle = 'rgba(231,161,168,0.95)'; c.lineWidth = 9;
    c.beginPath(); c.moveTo(w * 0.52, h * 0.45); c.lineTo(w * 0.78, h * 0.45); c.lineTo(w * 0.72, h * 0.38); c.moveTo(w * 0.78, h * 0.45); c.lineTo(w * 0.72, h * 0.52); c.stroke();
    c.fillStyle = 'rgba(240,238,230,0.9)'; c.font = `${h * 0.16}px ${F.CHALK}`; c.fillText('G ?', w * 0.6, h * 0.3);
  } });
  at(bb, -1.6, 2.25, ZB + 0.03);
  g.add(bb);
  g.add(at(F.filingCabinet({ color: '#566b5c', seed: 2 }), -3.9, 0, -2.75, 0.0), at(F.filingCabinet({ color: '#6a5a48', seed: 3, h: 1.1, drawers: 3 }), -3.3, 0, -2.75, 0.0));
  g.add(at(drum('#c44140'), -4.0, 0, 0.6), at(drum('#f0b83a'), -3.5, 0, 1.0), at(crate(0.7, 11), -3.9, 0, -0.6, 0.3), at(crate(0.5, 12), -3.85, 0.7, -0.6, -0.2));
  const coat = F.coatStand({ coat: '#5e3a22', scarf: '#c44140', hat: '#6a4426' });
  g.add(at(coat, -4.0, 0, -1.6, 0.4));
  // oxygen bottles in a rack
  for (let i = 0; i < 3; i++) g.add(M(lathe([[0, 0], [0.12, 0], [0.12, 1.1], [0.07, 1.22], [0.035, 1.3], [0, 1.3]], 18), paint('#2f7a5e', { roughness: 0.3 }), { at: [-0.3 + i * 0.28, 0, -2.85] }), M(cyl(0.03, 0.08, 8), brass(0.2), { at: [-0.3 + i * 0.28, 1.34, -2.85] }));
  g.add(M(rbox(1.0, 0.06, 0.32, 0.01), steel(0.35), { at: [-0.02, 0.9, -2.85] }));

  // ---- flight 4: the bench, the dummy on its test seat, the instruments ----
  const bench = new THREE.Group();
  at(bench, 2.6, 0, -2.75);
  g.add(bench);
  bench.add(M(rbox(3.0, 0.08, 0.8, 0.02), F.wood(F.OAK, 31), { at: [0, 0.9, 0] }));
  for (const x of [-1.4, 1.4]) for (const z of [-0.32, 0.32]) bench.add(M(rbox(0.07, 0.9, 0.07, 0.01), paint('#5c6a48', { roughness: 0.5 }), { at: [x, 0.45, z] }));
  bench.add(M(rbox(2.9, 0.04, 0.7, 0.01), F.wood(F.PINE, 32), { at: [0, 0.25, 0] }));
  // a vise, a toolbox, a lamp, a typewriter and a phone on the bench
  bench.add(M(rbox(0.22, 0.14, 0.18, 0.02), paint('#3f6f8a'), { at: [-1.15, 1.01, 0.25] }), M(cyl(0.015, 0.3, 8), steel(), { at: [-1.15, 1.02, 0.42], rot: [0, 0, Math.PI / 2] }));
  bench.add(at(F.typewriter({ seed: 9 }), 0.85, 0.94, 0.0, -0.2), at(F.telephone(), 1.3, 0.94, 0.15, -0.5), at(F.bankersLamp({ lit: true }), -0.55, 0.94, -0.1, 0.3));
  bench.add(M(rbox(0.5, 0.2, 0.26, 0.03), paint('#c44140'), { at: [0.2, 1.04, -0.1] }));
  // a pegboard of tools on the wall above
  const peg = canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#b89a70'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(60,40,30,0.5)';
    for (let y = 12; y < h; y += 22) for (let x = 12; x < w; x += 22) { c.beginPath(); c.arc(x, y, 3, 0, 6.283); c.fill(); }
    c.fillStyle = '#2a2430';
    const r = rng(8);
    for (let i = 0; i < 9; i++) { const x = 30 + i * 52, l = 80 + r() * 70; c.fillRect(x, 40, 10, l); c.fillRect(x - 12, 40, 34, 16); }
  });
  g.add(M(rbox(2.4, 1.1, 0.04, 0.01), mapped(peg, 0.8), { at: [2.6, 2.05, ZB + 0.04] }));
  g.add(at(F.wallClock(0.22), 4.0, 3.2, ZB + 0.02));
  // an instrument rack with a glowing oscillograph screen
  const rack = new THREE.Group();
  at(rack, 4.15, 0, -1.4, -Math.PI / 2 + 0.2);
  g.add(rack);
  rack.add(M(rbox(0.7, 1.9, 0.55, 0.02), paint('#3d4652', { roughness: 0.35 }), { at: [0, 0.95, 0] }));
  rack.add(M(new THREE.PlaneGeometry(0.42, 0.3), glow('#7fe0a0', 1.4), { at: [0, 1.45, 0.28], cast: false }));
  for (let i = 0; i < 6; i++) rack.add(M(cyl(0.035, 0.03, 12), i % 2 ? brass(0.2) : matte('#1c1b20', 0.6), { at: [-0.22 + (i % 3) * 0.22, 1.0 - Math.floor(i / 3) * 0.2, 0.28], rot: [Math.PI / 2, 0, 0] }));
  rack.add(M(new THREE.SphereGeometry(0.03, 10, 8), glow('#ff4a3a', 3), { at: [0.25, 1.75, 0.28], cast: false }));
  g.add(at(filmCamera(), 3.8, 0, 0.4, -2.2));
  // a spare sled seat on a stand, and parachute packs on a shelf
  const spare = makeSled({ kind: 'gee' }).userData.seat.clone();
  at(spare, 4.0, 0.0, -2.75 + 0.2, Math.PI);
  spare.scale.setScalar(0.95);
  g.add(M(rbox(2.0, 0.05, 0.4, 0.01), F.wood(F.OAK, 33), { at: [0.0, 2.95, ZB + 0.22] }));
  [[-0.6, '#d9cfb0'], [0.0, '#b9a47c'], [0.6, '#d9cfb0']].forEach(([x, c]) => g.add(M(rbox(0.45, 0.3, 0.32, 0.08), matte(c, 0.85), { at: [x, 3.13, ZB + 0.22] })));
  // the test seat and the dummy, on a low platform
  const plat = new THREE.Group();
  at(plat, DUMMY.x, 0, DUMMY.z, 0);
  g.add(plat);
  plat.add(M(rbox(1.0, DUMMY.y, 1.0, 0.03), paint('#e2a52c', { roughness: 0.4 }), { at: [0, DUMMY.y / 2, 0] }));
  plat.add(M(rbox(0.6, 0.06, 0.55, 0.02), paint('#3d4652', { roughness: 0.35 }), { at: [0, DUMMY.y + 0.4, 0] }));
  plat.add(M(rbox(0.6, 0.9, 0.06, 0.02), paint('#3d4652', { roughness: 0.35 }), { at: [0, DUMMY.y + 0.82, -0.3] }));
  for (const x of [-0.25, 0.25]) for (const z of [-0.22, 0.22]) plat.add(M(cyl(0.025, 0.4, 8), steel(), { at: [x, DUMMY.y + 0.2, z] }));
  const dummy = makeDummy({ seated: true, gauge: true });
  dummy.position.set(0, DUMMY.y, 0);
  plat.add(dummy);
  // the dummy's harness, buckled
  const dh = [ribbon({ seg: 12 }), ribbon({ seg: 12 })];
  dh[0].userData.update([[0.12, 1.35, -0.28], [0.12, 1.24, -0.05], [0.1, 1.0, 0.2], [0.03, 0.62, 0.24]], [0, 0.9, -0.05]);
  dh[1].userData.update([[-0.12, 1.35, -0.28], [-0.12, 1.24, -0.05], [-0.1, 1.0, 0.2], [-0.03, 0.62, 0.24]], [0, 0.9, -0.05]);
  dh.forEach((r) => { r.position.y = DUMMY.y - 0.42; plat.add(r); });
  const needle = dummy.userData.needle;
  timed.push((t) => {
    // the needle rests low, kicks up as Stapp taps, and swings into the red on "stopped"
    const tap = TAPS_DIAL.reduce((a, tt) => a + 0.12 * Math.exp(-Math.max(0, t - tt) * 6) * (t > tt ? 1 : 0), 0);
    const k = 0.12 + tap + 0.78 * back((t - NEEDLE_T) / 0.35) + (t > NEEDLE_T ? 0.03 * Math.sin((t - NEEDLE_T) * 30) * Math.exp(-(t - NEEDLE_T) * 4) : 0);
    needle.rotation.z = Math.PI * 0.75 - k * Math.PI * 1.5 + Math.PI;
  });
  // the stool
  const stool = G(M(cyl(0.2, 0.05, 20), F.wood(F.OAK, 41), { at: [0, 0.5, 0] }));
  for (let i = 0; i < 3; i++) { const a = i * 2.094; stool.add(M(cyl(0.02, 0.52, 6), steel(0.3), { at: [Math.cos(a) * 0.13, 0.25, Math.sin(a) * 0.13], rot: [Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2] })); }
  at(stool, 1.75, 0, -0.4);
  g.add(stool);
  // a medical kit on a crate by the stool
  g.add(at(crate(0.55, 14), 0.35, 0, 0.3, 0.3), M(rbox(0.4, 0.18, 0.26, 0.03), paint('#f4f1e8'), { at: [0.35, 0.64, 0.3] }), M(rbox(0.12, 0.04, 0.03, 0.005), paint('#d9342c'), { at: [0.35, 0.64, 0.435] }), M(rbox(0.04, 0.12, 0.03, 0.005), paint('#d9342c'), { at: [0.35, 0.64, 0.435] }));

  // ---- people ----
  const stapp = cast.add('stapp', makeStickman(STAPP_LAB), { at: [0.2, 0, -0.3], yaw: -0.35, face: 'calm' });
  // flight 2: studies the wreck, turns to us on his name, walks to its nose, shows the cockpit, the seat, the strap
  stapp.at(CUT.s2).lookAt([-0.9, 1.1, 0.4], { dur: W.john - CUT.s2 });
  stapp.at(W.john - 0.1).lookAt([1.8, 1.7, 5.0], { dur: 1.2 }).nod(1);
  stapp.at(W.pilots - 0.15).point([WRECK.x + 0.3, 1.0, WRECK.z], { hand: 'R', hold: 1.2 }).lookAt([-0.6, 1.3, 1.3], { dur: 3.2 });
  stapp.at(W.survive - 0.25).tap([-0.42, 1.35, -0.75], [W.force, W.force + 0.32], { hand: 'R' }).face('think');
  stapp.at(W.sudden).lookAt([0.6, 1.6, 4.0], { dur: 0.9 });
  stapp.at(W.die - 0.15).point([WRECK.x + 0.45, 0.75, WRECK.z + 0.1], { hand: 'R', hold: 1.0 }).lookAt([WRECK.x + 0.5, 0.8, WRECK.z + 0.5], { dur: 2.2 }).face('worried');
  stapp.at(W.harness2 - 0.3).tap([WRECK.x + 0.95, 0.85, WRECK.z + 0.35], [W.harness2, W.gave + 0.1], { hand: 'R' });
  // flight 4: on the stool beside the dummy, his right arm out for the cast; then up, the dial, his own chest
  const SEAT4 = [1.75, 0, -0.4];
  stapp.at(CUT.s4 - 0.05).stand({ at: SEAT4, yaw: 0.0, blend: 0 }).then.sit({ seat: 0.52, blend: 0 });
  stapp.at(CUT.s4 - 0.05).reach([1.3, 0.92, -0.2], { hand: 'R', hold: UP_T - CUT.s4 - 0.1, in: 0.01 }).face('worried');
  stapp.at(CUT.s4).lookAt([1.5, 1.4, 4.0], { dur: UP_T - CUT.s4 + 0.4 });
  stapp.at(W.wrist + 0.25).face('stern');
  stapp.at(UP_T).stand({ blend: 0.45 }).then.walkTo([2.15, 0, -0.55], { speed: 1.2, yaw: 0.3 });
  stapp.at(W.dummy2 - 0.2).lookAt([2.65, 1.1, -0.2], { dur: W.couldnt - W.dummy2 + 0.2 });
  stapp.at(TAPS_DIAL[0] - 0.35).tap(() => [DUMMY.x, DUMMY.y + 0.79, DUMMY.z + 0.25], TAPS_DIAL, { hand: 'L' });
  stapp.at(W.couldnt).lookAt([2.6, 1.6, 3.4], { dur: CUT.s5 - W.couldnt }).face('stern');
  stapp.at(W.couldnt + 0.3).tap(() => { const r = stapp.rootAt(W.couldnt); return [r.x + 0.02, 1.15, r.z + 0.22]; }, [W.couldnt + 0.62, W.couldnt + 0.95], { hand: 'L', after: 0.8 });
  stapp.at(W.felt - 0.2).nod(1).face('smug');
  const cst = plaster();
  g.add(cst);
  cast.attach(cst, CUT.s4 - 1, stapp.actor.sockets.handR, { pos: [0, 0, 0] });

  const medic = cast.add('medic', makeStickman(MEDIC), { at: [0.85, 0, -0.55], yaw: 1.0, face: 'calm' });
  medic.at(CUT.s4).tap([1.33, 0.93, -0.22], [CUT.s4 + 0.25, CUT.s4 + 0.6, CUT.s4 + 0.95, CUT.s4 + 1.3], { hand: 'L', lift: 0.12 }).lookAt([1.33, 0.93, -0.22], { dur: 1.5 });
  medic.at(W.wrist).lookAt(() => stapp, { dur: 1.2 }).face('worried');
  medic.at(W.kept + 0.2).shakeHead(2);
  medic.at(W.kept + 0.9).walkTo([0.2, 0, -1.4], { speed: 1.0, yaw: 0.7 });
  medic.at(W.couldnt - 0.3).lookAt(() => stapp, { dur: 3 });

  // a mechanic in the back for flight 2, filing at the bench
  const mech = cast.add('mech', makeStickman(MECH2), { at: [3.4, 0, -2.05], yaw: -0.5, face: 'calm' });
  mech.at(CUT.s2).tap([3.0, 0.98, -2.5], [4.2, 4.7, 5.2, 5.7, 6.2, 6.7, 7.2, 7.7], { hand: 'L', lift: 0.15 }).lookAt([3.0, 0.98, -2.5], { dur: 9 });

  // ---- effects ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 2, size: 0.18, color: '#cbbfae', life: 0.5, spread: 0.15, opacity: 0.22, seed: Math.round(e.t * 100) });
  const stars = glint([
    { at: [WRECK.x + 0.2, 1.95, WRECK.z + 0.55], size: 0.35, t0: W.crash },
    { at: [DUMMY.x, DUMMY.y + 0.79, DUMMY.z + 0.32], size: 0.3, t0: NEEDLE_T + 0.1 },
  ]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });

  // ---- cameras ----
  const shots = [
    // ONE flight: the room and Stapp, his name, to the wreck's nose, into the cockpit, the torn-out seat and the snapped strap
    { name: 'lab: what happens to pilots in a crash; the seat gave way', from: CUT.s2, to: CUT.s3, in: 'whip', dir: -1, mood: LAB, shadow: 9, hazeD: 0.012,
      T: [CUT.s2, W.john + 0.1, W.pilots + 0.3, W.force + 0.2, W.die, W.harness2 + 0.1, CUT.s3],
      pos: [[2.0, 1.85, 6.4], [1.3, 1.7, 4.6], [1.0, 2.0, 4.7], [0.7, 2.2, 3.9], [-0.3, 2.3, 2.9], [-0.6, 2.2, 2.6], [-0.75, 2.15, 2.6]],
      look: [[-0.2, 1.2, -0.5], [0.15, 1.35, -0.3], [-0.3, 1.1, -0.4], [-0.35, 1.05, -0.6], [-1.05, 0.8, -0.9], [-0.85, 0.8, -0.8], [-0.8, 0.82, -0.8]],
      fov: [34, 31, 32, 32, 31, 30, 30], focus: [6.8, 4.3, 5.4, 4.6, 4.1, 3.7, 3.65], K: 70, band: 0.05 },
    // ONE flight: the cast is finished; he gets up beside the dummy, taps its dial, then his own chest
    { name: 'lab: he broke his wrist; the dummy could not tell him what he felt', from: CUT.s4, to: CUT.s5, in: 'flash', mood: LAB, shadow: 9, hazeD: 0.012,
      T: [CUT.s4, W.wrist + 0.1, W.riding + 0.3, TAPS_DIAL[0], NEEDLE_T + 0.3, W.couldnt + 0.6, CUT.s5],
      pos: [[1.55, 1.55, 4.1], [1.75, 1.55, 3.8], [2.4, 1.6, 3.5], [2.45, 1.55, 2.8], [2.6, 1.5, 2.5], [2.4, 1.6, 2.9], [2.3, 1.62, 2.7]],
      look: [[1.45, 1.0, -0.45], [1.6, 1.05, -0.5], [2.3, 1.15, -0.8], [2.42, 1.2, -0.8], [2.6, 1.15, -0.95], [2.25, 1.3, -0.65], [2.2, 1.35, -0.6]],
      fov: [31, 31, 32, 30, 28, 30, 30], focus: [4.6, 4.3, 4.4, 3.5, 3.4, 3.6, 3.35], K: 70, band: 0.05 },
  ];
  const labels = [
    ['LATE 1940s', { at: [-1.6, 3.15, -2.9], from: W.late, to: W.pilots - 0.2, size: 0.05 }],
    ['JOHN STAPP', { at: () => { const r = stapp.rootAt(W.john); return [r.x - 0.15, 2.2, r.z]; }, from: W.john, to: W.pilots + 0.6, icon: 'dot', size: 0.05 }],
    ['SUDDEN STOP', { at: [WRECK.x + 0.7, 2.0, WRECK.z + 0.3], from: W.sudden, to: W.die - 0.1, rim: '#ffb84a', size: 0.05 }],
    ['SEAT GAVE WAY', { at: [WRECK.x + 0.45, 1.55, WRECK.z + 0.35], from: W.gave, to: CUT.s3 - 0.05, icon: 'x', rim: '#ff6b5a', size: 0.05 }],
    ['BROKEN WRIST', { at: [1.2, 1.5, -0.2], from: W.wrist, to: W.riding + 0.2, icon: 'x', rim: '#ff6b5a', size: 0.05 }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const f4 = t >= CUT.s4;
      cst.visible = f4;
      const show = { stapp: true, medic: f4, mech: !f4 };
      for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
