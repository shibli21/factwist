// 034 place: the ENDOSCOPY ROOM. Marshall, sick, sits on the couch; the endoscopist takes a second look inside the same
// stomach. Two monitors on the scope's trolley: BEFORE (the first check, normal) and AFTER (blank, then inflamed, then the
// biopsy with the spirals). ONE flight (CUT.s7). No ulcer is shown: the lining is red and swollen (gastritis), no crater.
// Local space: floor y = 0, back wall z = BACK, cameras at +z.
import * as THREE from 'three';
import { paint, matte, mapped, steel, brass, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { signTex, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  M, G, at, rbox, cyl, lathe, pipe, F, TAU, FONT, MARSHALL, SCOPIST, roomShell, cityView, crt, screenMat, scopeTex,
  micrographWide, stool, plant, poster, upright, reagent,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const CLINIC = {
  ...MOOD.ROOM, sunDir: dir(-15, 52), sun: '#f4f8ff', sunI: 2.5,
  top: '#c8d6dc', hor: '#eef2f0', gnd: '#5e6a6a', glow: 0.5, disc: 0, envI: 1.05,
  haze: '#e0e8e8', hazeD: 0.006, charTint: '#f8fbff', charShadow: [0.78, 0.8, 0.86], bloom: 0.5, exposure: 0.82, sat: 1.12,
};
const BACK = -3.0;
const COUCH = [-0.5, 0, -1.55], SEAT = 0.62;
const MAR = [-0.4, 0, -1.2], SCO = [0.5, 0, -1.55];
const TOWER = [1.35, 0, -1.75], MON_Y = 1.12;
const T_ON = W.look, T_RED = W.inflamed2 - 0.05, T_BUGS = W.bacteria4 - 0.05;

function couch() {
  const g = new THREE.Group(), base = paint('#e8e6de', { roughness: 0.4 }), pad = new THREE.MeshPhysicalMaterial({ color: '#2f7f86', roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  g.add(M(rbox(1.9, SEAT - 0.12, 0.62, 0.03), base, { at: [0, (SEAT - 0.12) / 2, 0] }));
  for (const x of [-0.45, 0.45]) g.add(M(rbox(0.8, 0.02, 0.01, 0.004), steel(0.25), { at: [x, SEAT * 0.45, 0.312] }));
  g.add(M(rbox(1.92, 0.12, 0.66, 0.05), pad, { at: [0, SEAT - 0.06, 0] }));
  const head = M(rbox(0.6, 0.1, 0.64, 0.05), pad, { at: [-0.95, SEAT + 0.12, 0], rot: [0, 0, -0.5] });
  g.add(head);
  g.add(M(new THREE.PlaneGeometry(1.4, 0.6), matte('#fbfaf4', 0.8), { at: [0.2, SEAT + 0.002, 0], rot: [-Math.PI / 2, 0, 0], cast: false })); // paper sheet
  g.add(M(cyl(0.07, 0.62, 18), matte('#fbfaf4', 0.8), { at: [0.98, SEAT - 0.1, 0], rot: [Math.PI / 2, 0, 0] })); // paper roll
  const step = G(M(rbox(0.5, 0.2, 0.3, 0.02), paint('#c9cfd2', { roughness: 0.4 }), { at: [0, 0.1, 0] }), M(rbox(0.46, 0.02, 0.26, 0.01), matte('#2a2a30', 0.9), { at: [0, 0.205, 0] }));
  g.add(at(step, 0.55, 0, 0.55));
  return g;
}
// the scope trolley: castors, three shelves, a light source and a processor with knobs, the two monitors with their
// name plates, a hook with the coiled scope
function tower(mats) {
  const g = new THREE.Group(), frame = paint('#d9dde0', { roughness: 0.35 }), dark = paint('#2a2a30', { roughness: 0.4 });
  for (const y of [0.18, 0.55, 0.92]) g.add(M(rbox(1.0, 0.04, 0.6, 0.01), frame, { at: [0, y, 0] }));
  for (const x of [-0.47, 0.47]) for (const z of [-0.27, 0.27]) g.add(M(cyl(0.02, 0.92, 10), steel(0.25), { at: [x, 0.55, z] }), M(new THREE.SphereGeometry(0.05, 10, 8), dark, { at: [x, 0.05, z] }));
  const box = (y, label, col) => {
    const b = G(M(rbox(0.8, 0.2, 0.5, 0.02), paint(col, { roughness: 0.35 }), { at: [0, 0.1, 0] }));
    for (let i = 0; i < 4; i++) b.add(M(cyl(0.018, 0.02, 12), dark, { at: [-0.25 + i * 0.1, 0.1, 0.255], rot: [Math.PI / 2, 0, 0] }));
    b.add(M(new THREE.SphereGeometry(0.01, 8, 6), glow('#7dff9a', 3), { at: [0.3, 0.14, 0.252], cast: false }), M(rbox(0.12, 0.04, 0.01, 0.004), glow('#ffb84a', 1.6), { at: [0.22, 0.07, 0.253], cast: false }));
    b.add(M(new THREE.PlaneGeometry(0.2, 0.05), mapped(signTex([label], { w: 256, h: 64, bg: '#1a1d22', fg: '#e8f0f0', border: null }), 0.5), { at: [-0.25, 0.165, 0.252], cast: false }));
    g.add(at(b, 0, y + 0.02, 0));
  };
  box(0.2, 'LIGHT', '#e9e6dc');
  box(0.57, 'VIDEO', '#cfd6dc');
  const mons = mats.map((m, i) => { const c = crt(m, { w: 0.44, h: 0.38 }); at(c, i ? 0.25 : -0.25, 0.94, 0.02, i ? -0.12 : 0.12); g.add(c); return c; });
  ['BEFORE', 'AFTER'].forEach((t, i) => g.add(M(new THREE.PlaneGeometry(0.24, 0.07), mapped(signTex([t], { w: 256, h: 76, bg: i ? '#c42a24' : '#2e7d4f', fg: '#ffffff', border: null }), 0.5), { at: [i ? 0.25 : -0.25, 1.4, 0.06], cast: false })));
  // the coiled scope on its hook at the side
  g.add(M(cyl(0.012, 0.5, 8), steel(0.25), { at: [0.55, 1.2, 0], rot: [0, 0, Math.PI / 2] }));
  for (let k = 0; k < 3; k++) g.add(M(new THREE.TorusGeometry(0.17 + k * 0.012, 0.012, 8, 40), dark, { at: [0.72, 1.05, 0.02 * k], rot: [0, Math.PI / 2, 0.2 * k] }));
  g.userData.mons = mons;
  return g;
}
// the scope's control head with a length of its black tube, held in the hand
function scopeHead() {
  const g = new THREE.Group(), dark = paint('#2a2a30', { roughness: 0.35 });
  g.add(ink(M(rbox(0.07, 0.2, 0.06, 0.02), dark, { at: [0, 0.05, 0] }), 0.008));
  g.add(M(cyl(0.03, 0.02, 14), paint('#c9cfd2'), { at: [0.045, 0.1, 0], rot: [0, 0, Math.PI / 2] }), M(cyl(0.022, 0.02, 14), paint('#c44140'), { at: [0.06, 0.1, 0], rot: [0, 0, Math.PI / 2] }));
  g.add(M(pipe([[0, -0.05, 0], [0.02, -0.25, 0.05], [0.12, -0.42, 0.02], [0.2, -0.45, -0.1]], 0.011, 8, 30), dark));
  return g;
}

export function buildEndo() {
  const g = new THREE.Group(), timed = [];
  const room = roomShell({ x0: -4.0, x1: 4.0, back: BACK, front: 5.5, h: 3.1, wall: '#d6e4e2', dado: '#6f9a9a', floor: '#b9c9c4', floor2: '#a9bbb5', windows: [{ x: -2.6, w: 1.5, y0: 1.3, y1: 2.5 }], view: cityView(14), ceiling: '#eef2f0', seed: 15 });
  g.add(room.g);
  g.add(at(couch(), ...COUCH));
  const mats = [[screenMat(scopeTex('healthy'), 0.95)], [screenMat(scopeTex('off'), 0.8), screenMat(scopeTex('inflamed'), 0.95), screenMat(micrographWide('BIOPSY: AFTER'), 0.95)]];
  const tw = tower(mats);
  g.add(at(tw, ...TOWER, -0.35));
  const after = tw.userData.mons[1];
  timed.push((t) => after.userData.set(t < T_ON ? 0 : t < T_BUGS ? 1 : 2));

  // round the walls: sink and towels, a supplies cabinet, a drip stand, oxygen, a lightbox, a curtain, a clock
  const sink = G(M(rbox(1.1, 0.88, 0.55, 0.02), paint('#e9e6dc', { roughness: 0.4 }), { at: [0, 0.44, 0] }), M(rbox(0.5, 0.12, 0.38, 0.02), steel(0.2), { at: [0, 0.84, 0] }), M(pipe([[0, 0.9, -0.22], [0, 1.2, -0.22], [0, 1.2, -0.05]], 0.015, 8, 12), steel(0.2)));
  sink.add(M(rbox(0.3, 0.36, 0.12, 0.02), paint('#f4f4ee'), { at: [0.45, 1.45, -0.2] }), M(rbox(0.16, 0.06, 0.06, 0.01), matte('#fbfaf4', 0.8), { at: [0.45, 1.25, -0.16] }));
  g.add(at(sink, 3.1, 0, BACK + 0.3));
  const cab = G(M(rbox(1.2, 1.9, 0.4, 0.02), paint('#e9eef0', { roughness: 0.35 }), { at: [0, 0.95, 0] }), M(rbox(1.12, 1.0, 0.02, 0.01), glass('#d6eef6', 0.25), { at: [0, 1.4, 0.2], cast: false }));
  const rr = rng(4);
  for (const y of [1.05, 1.4, 1.72]) for (let i = 0; i < 5; i++) cab.add(M(rbox(0.16, 0.18 + rr() * 0.08, 0.2, 0.01), paint(['#2f6d8a', '#e8e4da', '#c44140', '#f0b83a', '#3f8a5a'][(i + Math.round(y * 5)) % 5], { roughness: 0.5 }), { at: [-0.42 + i * 0.21, y + 0.1, 0] }));
  g.add(at(cab, -1.3, 0, BACK + 0.22));
  const drip = G(M(cyl(0.015, 1.9, 8), steel(0.25), { at: [0, 0.95, 0] }), M(rbox(0.4, 0.02, 0.02, 0.005), steel(0.25), { at: [0, 1.9, 0] }), M(rbox(0.12, 0.2, 0.04, 0.02), glass('#e8f4f8', 0.6), { at: [0.15, 1.76, 0], cast: false }));
  for (let i = 0; i < 5; i++) drip.add(M(cyl(0.012, 0.3, 6), steel(0.25), { at: [Math.cos(i * 1.26) * 0.14, 0.03, Math.sin(i * 1.26) * 0.14], rot: [Math.sin(i * 1.26) * 1.5, 0, -Math.cos(i * 1.26) * 1.5] }));
  g.add(at(drip, -2.05, 0, -1.4));
  g.add(at(G(M(cyl(0.11, 1.1, 18), paint('#3f8a5a'), { at: [0, 0.55, 0] }), M(cyl(0.04, 0.12, 10), steel(0.2), { at: [0, 1.16, 0] }), M(cyl(0.05, 0.05, 12), paint('#2a2a30'), { at: [0, 1.25, 0] })), 2.25, 0, BACK + 0.25));
  const lightbox = G(M(rbox(0.9, 0.6, 0.06, 0.02), paint('#e9eef0'), { at: [0, 0, 0.03] }), M(new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshBasicMaterial({ map: canvasTex(320, 200, (c, w, h) => { c.fillStyle = '#e8f2ff'; c.fillRect(0, 0, w, h); c.fillStyle = '#20283a'; c.fillRect(20, 15, 130, 170); c.fillRect(170, 15, 130, 170); c.fillStyle = '#9aa8c0'; c.beginPath(); c.ellipse(85, 100, 40, 60, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(235, 100, 40, 60, 0, 0, TAU); c.fill(); }) }), { at: [0, 0, 0.065], cast: false }));
  room.wall(0.0, 2.15, lightbox);
  room.wall(1.4, 2.55, F.wallClock(0.18));
  room.wall(-2.6, 0.95, G(M(rbox(0.4, 0.3, 0.2, 0.02), paint('#f0c83a'), { at: [0, 0, 0.1] })), 0.05); // sharps bin
  const rail = G(M(cyl(0.015, 3.0, 8), steel(0.25), { at: [0, 0, 0], rot: [0, 0, Math.PI / 2] }));
  const curt = new THREE.PlaneGeometry(1.2, 2.2, 40, 4), p = curt.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22) * 0.04);
  curt.computeVertexNormals();
  rail.add(M(curt, new THREE.MeshStandardMaterial({ color: '#8fb9c9', roughness: 0.8, side: THREE.DoubleSide }), { at: [-0.85, -1.12, 0] }));
  g.add(at(rail, -2.7, 2.6, -0.2, Math.PI / 2));
  const tray = G(M(rbox(0.6, 0.03, 0.4, 0.01), steel(0.25), { at: [0, 0.85, 0] }), M(cyl(0.015, 0.85, 8), steel(0.25), { at: [0, 0.42, 0] }), M(cyl(0.22, 0.03, 16), steel(0.3), { at: [0, 0.02, 0] }));
  tray.add(M(rbox(0.25, 0.08, 0.14, 0.01), paint('#2f6d8a'), { at: [-0.15, 0.9, 0] }), M(cyl(0.02, 0.15, 10), steel(0.15), { at: [0.12, 0.88, 0.05], rot: [0, 0, Math.PI / 2] }), at(reagent('FORMALIN', '#f0e8c8', { h: 0.14, r: 0.04 }), 0.18, 0.865, -0.1));
  g.add(at(tray, -1.75, 0, -0.7));
  g.add(at(stool('#2f7f86'), 0.95, 0, -0.95), at(plant(3, 1.0), 3.5, 0, 0.9), at(F.wasteBasket({ color: '#6f9a9a', seed: 5 }), 2.0, 0, -0.9));
  g.add(at(G(M(rbox(0.24, 0.1, 0.13, 0.01), paint('#2f7fc4'), { at: [0, 0.05, 0] }), M(rbox(0.1, 0.03, 0.005, 0.005), new THREE.MeshBasicMaterial({ color: '#1a3a5a' }), { at: [0, 0.07, 0.066] })), 2.85, 0.88, BACK + 0.25, 0.2));

  // ---- the people ----
  const cast = makeCast(g);
  const mar = cast.add('marshall', makeStickman({ ...MARSHALL, costume: { kind: 'plain', color: '#9fc3e6', button: '#f4f1ea' } }), { at: MAR, yaw: 0.25, face: 'sad' });
  const sco = cast.add('scopist', makeStickman(SCOPIST), { at: SCO, yaw: -0.5, face: 'calm' });
  const head = scopeHead();
  g.add(head);
  cast.attach(head, -10, sco.actor.sockets.handL, { spin: upright(sco.actor, [0, 0.02, 0.02], 0.2) });
  sco.at(-10).carry({ hand: 'L', carry: [0.35, -0.15, 0.6] });
  mar.at(-1).sit({ seat: SEAT, lean: 0.12 });
  mar.at(CUT.s7).clutchBelly(W.second - CUT.s7, { face: 'sad' });
  const scr = (i) => [TOWER[0] + (i ? 0.2 : -0.3), MON_Y + 0.2, TOWER[2] + 0.1];
  sco.at(CUT.s7).lookAt(mar, { dur: W.second - CUT.s7 });
  sco.at(W.objection).says(1.0);
  sco.at(W.second - 0.2).lookAt(scr(1), { dur: 100 }).point(scr(1), { hand: 'R', hold: 1.2 });
  mar.at(W.second + 0.1).lookAt(scr(1), { dur: 100 }).face('worried');
  mar.at(W.inflamed2).face('shock');
  mar.at(W.bacteria4 + 0.1).face('smug');
  mar.at(W.showed - 0.3).point(scr(1), { hand: 'L', hold: 1.6 }).says(1.2);
  mar.at(W.infection).lookAt([0.3, 1.5, 4], { dur: 1.6 }).face('happy');
  sco.at(W.infection + 0.2).nod(2);

  const stars = glint([{ at: [TOWER[0] + 0.32, MON_Y + 0.38, TOWER[2] + 0.12], size: 0.14, t0: T_BUGS + 0.05, dur: 0.35 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [{
    name: 'endoscopy: a second look inside the same stomach', from: CUT.s7, to: CUT.s8, in: 'whip', dir: -1, mood: CLINIC, shadow: 9,
    T: [CUT.s7, W.second, W.inflamed2, W.there2, W.infection, CUT.s8],
    pos: [[-0.5, 2.1, 4.7], [0.4, 2.0, 4.0], [1.05, 1.75, 2.0], [1.05, 1.75, 2.0], [0.15, 2.2, 5.2], [0.15, 2.2, 5.35]],
    look: [[-0.25, 1.2, -1.4], [0.5, 1.25, -1.5], [1.25, 1.25, -1.7], [1.27, 1.27, -1.7], [0.15, 1.2, -1.5], [0.15, 1.2, -1.5]],
    fov: [34, 33, 29, 28, 38, 38], focusOn: [0.6, 1.2, -1.6], K: 50, band: 0.05,
  }];
  const labels = [
    ['SECOND LOOK', { at: [TOWER[0] - 0.6, 1.95, TOWER[2]], from: W.second, to: W.inflamed2 - 0.1, size: 0.05 }],
    ['GASTRITIS', { at: [TOWER[0] + 0.25, 1.78, TOWER[2] + 0.2], from: W.inflamed2, to: W.bacteria4 - 0.05, size: 0.06, rim: '#ff6b5a' }],
    ['BACTERIA THERE', { at: [TOWER[0] + 0.15, 1.78, TOWER[2] + 0.2], from: W.bacteria4, to: W.experiment - 0.05, size: 0.05, icon: 'tick', rim: '#49d67c' }],
    ['INFECTION FIRST', { at: [-0.3, 2.1, -1.4], from: W.infection, to: CUT.s8 - 0.05, size: 0.055, icon: 'tick', rim: '#49d67c' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
