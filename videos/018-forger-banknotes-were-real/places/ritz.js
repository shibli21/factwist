// 018 place: the lobby of the RITZ HOTEL, London, February 1925. One flight (CUT.s6 to s7):
//   two Waterlow porters carry suitcases in to Reis's agent (Karel Marang, in a top hat) and set them down on "handed
//   over"; the case on the low table opens on the notes; "Real paper. Real plates. Real ink." pop up over it.
// Local space: floor y = 0, back wall at z = -4, side walls at x = -6 and +6, camera side +z.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, glass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, band, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint, puffs } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { notesCase, palm, note } from '../props.js';
import { MARANG, PORTER, PORTER2 } from '../cast.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const LOBBY = {
  ...MOOD.ROOM, sunDir: dir(20, 48), sun: '#ffe6c0', sunI: 2.6,
  top: '#8a6a58', hor: '#f0d6ac', gnd: '#5a4232', glow: 0.9, disc: 0, envI: 1.1,
  haze: '#d6b48c', hazeD: 0.006, charTint: '#fff4de', charShadow: [0.66, 0.62, 0.66], bloom: 0.7, exposure: 1.04, sat: 1.1,
};
const ZB = -4, X0 = -6, X1 = 6, H = 5;
const TABLE = [0.1, 0.45, 1.3];
const OPEN_T = W.ritz + 0.15;
const CASE_GRIP = { pos: [0, -0.24, 0.0], rot: [0, Math.PI / 2, 0] };

function chandelier() {
  const g = new THREE.Group();
  g.add(M(cyl(0.015, 1.0, 6), brass(0.2), { at: [0, 0.5, 0] }), M(new THREE.SphereGeometry(0.16, 16, 12), brass(0.15)));
  for (const [r, y, n] of [[0.7, -0.2, 8], [0.45, -0.45, 6]]) {
    g.add(M(new THREE.TorusGeometry(r, 0.02, 8, 40), brass(0.15), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; g.add(M(new THREE.SphereGeometry(0.06, 12, 8), glow('#ffe2a8', 2.6), { at: [Math.cos(a) * r, y + 0.1, Math.sin(a) * r], scale: [1, 1.4, 1], cast: false }), M(new THREE.OctahedronGeometry(0.05), glass('#f4f0ff', 0.6), { at: [Math.cos(a + 0.3) * r, y - 0.12, Math.sin(a + 0.3) * r], cast: false })); }
  }
  return g;
}
function armchair(fabric = '#7a2f3a') {
  const g = new THREE.Group(), cloth = paint(fabric, { roughness: 0.55, clearcoat: 0.2 });
  g.add(M(rbox(0.8, 0.2, 0.75, 0.08), cloth, { at: [0, 0.42, 0] }), M(rbox(0.8, 0.6, 0.18, 0.08), cloth, { at: [0, 0.75, -0.3] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.16, 0.36, 0.72, 0.07), cloth, { at: [s * 0.42, 0.58, 0] }));
  for (const x of [-0.32, 0.32]) for (const z of [-0.28, 0.28]) g.add(M(cyl(0.03, 0.32, 8), brass(0.2), { at: [x, 0.16, z] }));
  return g;
}

export function buildRitz() {
  const g = new THREE.Group(), timed = [];
  const box = (x0, x1, y0, y1, z0, z1, mat) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  // chequered marble floor, a red runner
  const fl = canvasTex(512, 512, (c, w, h) => { const r = rng(4); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#2a2630' : '#efe8dc'; c.fillRect(i * 64, j * 64, 64, 64); c.strokeStyle = (i + j) % 2 ? 'rgba(120,110,130,0.35)' : 'rgba(150,130,120,0.25)'; c.lineWidth = 2; for (let k = 0; k < 2; k++) { c.beginPath(); c.moveTo(i * 64 + r() * 64, j * 64); c.quadraticCurveTo(i * 64 + r() * 64, j * 64 + 32, i * 64 + r() * 64, j * 64 + 64); c.stroke(); } } }, { repeat: [6, 6] });
  g.add(M(new THREE.PlaneGeometry(X1 - X0, 12), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 2], cast: false }));
  g.add(M(new THREE.PlaneGeometry(1.6, 10), matte('#8a2a32', 0.8), { rot: [-Math.PI / 2, 0, 0], at: [-3.2, 0.005, 1.5], cast: false }));
  // walls: cream panels with gilt mouldings, pilasters
  const wall = matte('#efe0c4', 0.75), gilt = brass(0.25);
  g.add(box(X0, X1, 0, H, ZB - 0.2, ZB, wall), box(X0 - 0.2, X0, 0, H, ZB, 8, wall), box(X1, X1 + 0.2, 0, H, ZB, 8, wall));
  g.add(box(X0, X1, 0, 1.0, ZB, ZB + 0.06, F.wood('#5a2a1a', 901, 0.3, 0.8)), box(X0, X1, 0.98, 1.04, ZB, ZB + 0.09, gilt), box(X0, X1, H - 0.3, H, ZB, ZB + 0.15, gilt));
  for (let i = -5; i <= 5; i += 2) { g.add(box(i - 0.18, i + 0.18, 1.04, H - 0.3, ZB, ZB + 0.12, matte('#f6ead2', 0.6))); g.add(box(i - 0.22, i + 0.22, H - 0.5, H - 0.3, ZB, ZB + 0.16, gilt)); }
  for (const x of [-4, 4]) { const mir = F.framed(1.1, 1.6, (c, w, h) => { const gg = c.createLinearGradient(0, 0, w, h); gg.addColorStop(0, '#b8c0cc'); gg.addColorStop(1, '#6a7484'); c.fillStyle = gg; c.fillRect(0, 0, w, h); }, { gilt: true }); mir.position.set(x, 2.5, ZB); g.add(mir); }
  // the sign
  g.add(M(new THREE.PlaneGeometry(2.0, 0.5), mapped(signTex([{ t: 'THE RITZ' }, { t: 'LONDON', size: 0.5 }], { w: 768, h: 192, bg: '#1d2a3a', fg: '#f2d38a', border: '#f2d38a', pad: 0.1 }), 0.3), { at: [-2.0, 3.45, ZB + 0.1], cast: false }));
  // columns with gilt capitals
  for (const [x, z] of [[-4.6, -1.4], [4.6, -1.4], [-4.6, 2.2], [4.6, 2.2]]) {
    const col = G(M(rbox(0.7, 0.3, 0.7, 0.04), matte('#e9dcc4', 0.4), { at: [0, 0.15, 0] }), M(cyl(0.26, H - 0.9, 24), new THREE.MeshPhysicalMaterial({ color: '#e7d2c0', roughness: 0.2, clearcoat: 1 }), { at: [0, (H - 0.9) / 2 + 0.3, 0] }), M(lathe([[0.26, 0], [0.4, 0.3], [0.4, 0.4]], 20), gilt, { at: [0, H - 0.65, 0] }));
    col.add(M(band(0.26, 0.06, 0.02, 24), gilt, { at: [0, 1.0, 0] }));
    g.add(at(col, x, 0, z));
  }
  // reception desk with a bell, a key board, the staircase
  const rec = G(M(rbox(3.0, 1.1, 0.7, 0.04), F.wood('#5a2a1a', 902, 0.3, 0.9), { at: [0, 0.55, 0] }), M(rbox(3.1, 0.06, 0.8, 0.02), new THREE.MeshPhysicalMaterial({ color: '#2a2630', roughness: 0.1, clearcoat: 1 }), { at: [0, 1.13, 0] }), M(lathe([[0, 0], [0.07, 0], [0.07, 0.02], [0.05, 0.06], [0, 0.08]], 16), gilt, { at: [0.8, 1.16, 0.1] }));
  rec.add(M(rbox(3.0, 0.08, 0.06, 0.02), gilt, { at: [0, 1.0, 0.36] }));
  g.add(at(rec, 2.8, 0, ZB + 1.1));
  const kb = G(M(rbox(1.4, 0.9, 0.06, 0.02), F.wood('#5a2a1a', 903), { at: [0, 0, 0] }));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) kb.add(M(cyl(0.012, 0.08, 6), gilt, { at: [-0.55 + j * 0.22, 0.32 - i * 0.2, 0.06], rot: [Math.PI / 2, 0, 0] }), M(rbox(0.05, 0.1, 0.01, 0.005), gilt, { at: [-0.55 + j * 0.22, 0.25 - i * 0.2, 0.1] }));
  kb.position.set(2.8, 2.1, ZB + 0.05); g.add(kb);
  for (let k = 0; k < 6; k++) g.add(M(rbox(2.4, 0.18 * (k + 1), 0.4, 0.02), matte('#8a2a32', 0.8), { at: [-4.4 + 0.0, 0.09 * (k + 1), ZB + 0.3 + (5 - k) * 0.4], cast: false })); // solid steps
  // furniture: sofa group, palms, a luggage trolley, side tables with lamps, a vase of flowers
  const lowTable = G(M(rbox(1.1, 0.06, 0.7, 0.02), F.wood('#5a2a1a', 904, 0.25, 1), { at: [0, 0.42, 0] }));
  for (const x of [-0.48, 0.48]) for (const z of [-0.28, 0.28]) lowTable.add(M(cyl(0.025, 0.42, 8), gilt, { at: [x, 0.21, z] }));
  g.add(at(lowTable, TABLE[0], 0, TABLE[2]));
  g.add(at(armchair('#7a2f3a'), 1.5, 0, 0.6, -0.6), at(armchair('#2f4a6a'), -3.7, 0, 3.0, 0.8), at(armchair('#7a2f3a'), 2.0, 0, -1.6, -0.3));
  for (const [x, z, s] of [[-5.3, -3.2, 1], [5.3, -3.2, 2], [-5.3, 3.2, 3], [5.2, 3.6, 4]]) g.add(at(palm(2.2, s, '#2f63a8'), x, 0, z));
  const trolley = G(M(rbox(1.0, 0.05, 0.6, 0.01), paint('#8a2a32'), { at: [0, 0.3, 0] }));
  for (const s of [-1, 1]) trolley.add(M(cyl(0.02, 1.6, 8), gilt, { at: [s * 0.48, 1.05, 0] }));
  trolley.add(M(cyl(0.02, 1.0, 8), gilt, { at: [0, 1.85, 0], rot: [0, 0, Math.PI / 2] }));
  for (const x of [-0.42, 0.42]) for (const z of [-0.24, 0.24]) trolley.add(M(new THREE.TorusGeometry(0.07, 0.025, 6, 12), matte('#1c1b20'), { at: [x, 0.09, z], rot: [0, Math.PI / 2, 0] }));
  trolley.add(at(F.suitcase({ tag: 'PARIS', color: '#3f5a7a' }), 0, 0.33, 0, 0), at(F.suitcase({ tag: 'ROMA', color: '#8a5a34', w: 0.6 }), 0.1, 0.8, 0, 0.1));
  g.add(at(trolley, 3.6, 0, 0.9, -0.4));
  const side = (x, z) => { const s = G(M(cyl(0.3, 0.04, 20), F.wood('#5a2a1a', 905, 0.25, 1), { at: [0, 0.7, 0] }), M(cyl(0.03, 0.7, 8), gilt, { at: [0, 0.35, 0] })); s.add(at(F.bankersLamp({ green: '#8a2a32' }), 0, 0.72, 0, 0.3)); return at(s, x, 0, z); };
  g.add(side(-2.6, -0.6), side(2.9, -0.4));
  const vase = G(M(lathe([[0, 0], [0.1, 0], [0.16, 0.2], [0.08, 0.36], [0.1, 0.4], [0, 0.4]], 20), paint('#2f63a8', { roughness: 0.15 })));
  const r = rng(9);
  for (let i = 0; i < 12; i++) vase.add(M(new THREE.IcosahedronGeometry(0.06, 0), matte(['#e88aa0', '#f2c230', '#f4efe2', '#4f8a3c'][i % 4], 0.7), { at: [(r() - 0.5) * 0.3, 0.45 + r() * 0.2, (r() - 0.5) * 0.3] }));
  g.add(at(vase, 2.4, 1.16, ZB + 1.1));
  const ch = chandelier(); ch.position.set(0, H - 1.0, 0.4); g.add(ch);
  const ch2 = chandelier(); ch2.position.set(-3.2, H - 1.0, -1.0); g.add(ch2);
  for (const [x, z] of [[0, 0.4], [-3.2, -1.0]]) { const L = new THREE.PointLight('#ffdcae', 4, 9, 2); L.position.set(x, H - 1.6, z); g.add(L); }
  // the case of notes on the low table
  const nc = notesCase();
  nc.position.set(TABLE[0], TABLE[1], TABLE[2]);
  nc.rotation.y = 0.15;
  g.add(nc);
  timed.push((t) => { nc.userData.lid.rotation.x = -1.95 * ease(clamp01((t - OPEN_T) / 0.45)); });

  // ---- the people ----
  const cast = makeCast(g, { ground: () => 0 }) // feet rest on the floor (ground.js);
  const marang = cast.add('marang', makeStickman(MARANG), { at: [0.45, 0, 0.55], yaw: -0.35, face: 'calm' });
  const p1 = cast.add('p1', makeStickman(PORTER), { at: [-4.6, 0, -1.6], yaw: 0.87, face: 'calm' });
  const p2 = cast.add('p2', makeStickman(PORTER2), { at: [-5.4, 0, -0.6], yaw: 0.8, face: 'calm' });
  const c1 = F.suitcase({ tag: 'LISBOA', color: '#7a4a2c' }), c2 = F.suitcase({ tag: 'LISBOA', color: '#5a3a24' });
  g.add(c1, c2);
  for (const [p, c] of [[p1, c1], [p2, c2]]) { cast.attach(c, -10, p.actor.sockets.handR, CASE_GRIP); }
  const SET_T = W.handed - 0.15;
  p1.at(CUT.s6 - 0.6).walkTo([-0.75, 0, 1.45], { speed: 1.5, yaw: 0.9 });
  p2.at(CUT.s6 - 0.3).walkTo([-0.75, 0, 2.45], { speed: 1.45, yaw: 0.6 });
  // set the suitcases down beside the table
  cast.attach(c1, SET_T + 0.25, null, { place: [-0.55, 0.0, 1.55], rot: [0, 0.4, 0] });
  cast.attach(c2, SET_T + 0.45, null, { place: [-0.35, 0.0, 2.35], rot: [0, 0.2, 0] });
  p1.at(SET_T - 0.3).reach([-0.55, 0.55, 1.55], { hand: 'R', hold: 0.55 });
  p2.at(SET_T - 0.1).reach([-0.35, 0.55, 2.35], { hand: 'R', hold: 0.55 });
  p1.at(SET_T + 0.5).lookAt(marang, { dur: 1 }).face('happy');
  p2.at(SET_T + 0.7).lookAt([0, 1.6, 6], { dur: 1 }).face('happy');
  marang.at(CUT.s6).lookAt(p1, { dur: 2 }).after(1.2).nod(1).face('happy');
  marang.at(W.ritz - 0.3).lookAt([TABLE[0], 0.7, TABLE[2]], { dur: 2 }).face('wide');
  marang.at(W.paper - 0.2).point([TABLE[0], 0.75, TABLE[2] + 0.1], { hand: 'R', hold: 1.6 }).face('smug');
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.03, e.pos[2]], { count: 2, size: 0.14, color: '#e0d4c0', life: 0.4, spread: 0.15, opacity: 0.18, seed: Math.round(e.t * 100) });
  const stars = glint([{ at: [TABLE[0], 0.85, TABLE[2] + 0.1], size: 0.5, t0: OPEN_T + 0.4 }, { at: [0.3, 3.9, 0.4], size: 0.6, t0: CUT.s6 + 0.5 }]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); stars.update(t); });

  const shots = [{
    name: 'ritz: the suitcases handed over; real paper, real plates, real ink', from: CUT.s6, to: CUT.s7, in: 'whip', dir: 1, mood: LOBBY, shadow: 7, hazeD: 0.006,
    T: [CUT.s6, W.suitcases, W.handed + 0.2, W.ritz + 0.3, W.plates, CUT.s7],
    pos: [[-0.3, 2.4, 11.2], [-0.3, 2.2, 9.6], [-0.25, 2.05, 7.8], [-0.2, 1.95, 6.4], [-0.2, 1.9, 5.8], [-0.2, 1.9, 5.6]],
    look: [[-0.3, 1.0, 1.3], [-0.3, 1.0, 1.3], [-0.3, 1.0, 1.3], [-0.25, 0.95, 1.3], [-0.2, 0.95, 1.3], [-0.2, 0.95, 1.3]],
    fov: [42, 42, 44, 46, 46, 46], focus: [9.9, 8.4, 6.5, 5.2, 4.6, 4.4], K: [50, 44, 44, 40, 40, 40], pace: 'push', band: 0.05,
  }];
  const labels = [
    ['FEB 1925', { at: [0.0, 2.8, ZB + 0.2], from: W.february + 0.1, to: W.handed - 0.2, size: 0.065 }],
    ['REAL PAPER', { at: [TABLE[0], 1.62, TABLE[2] - 0.3], from: W.paper - 0.05, to: CUT.s7 - 0.05, icon: 'tick', size: 0.045 }],
    ['REAL PLATES', { at: [TABLE[0], 1.44, TABLE[2] - 0.3], from: W.plates - 0.05, to: CUT.s7 - 0.05, icon: 'tick', size: 0.045 }],
    ['REAL INK', { at: [TABLE[0], 1.26, TABLE[2] - 0.3], from: W.ink - 0.05, to: CUT.s7 - 0.05, icon: 'tick', size: 0.045 }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
