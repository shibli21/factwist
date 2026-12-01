// 034 place: the MEETING ROOM. A sceptical doctor (a composite, his lines dramatised) taps a glass model of a stomach
// full of acid and laughs at the idea that anything lives there (visit 1, CUT.s4); later, at his flip chart with a second
// critic, he doubles down: damage first, bacteria after (visit 2, CUT.s6). Marshall and Warren stand at the side.
// Local space: floor y = 0, back wall z = BACK, cameras at +z.
import * as THREE from 'three';
import { paint, matte, mapped, steel, brass, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { signTex, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  M, G, at, rbox, cyl, lathe, pipe, F, TAU, FONT, SCEPTIC, CRITIC, MARSHALL, WARREN, roomShell, cityView, sweepGeo, STOMACH, FUNDUS,
  plant, poster, micrographTex, upright,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const ROOMM = {
  ...MOOD.ROOM, sunDir: dir(25, 46), sun: '#ffeed6', sunI: 2.5,
  top: '#b8a088', hor: '#f0dcc0', gnd: '#5a4a3e', glow: 0.7, disc: 0, envI: 1.0,
  haze: '#d8c4a8', hazeD: 0.006, charTint: '#fff4e2', charShadow: [0.76, 0.72, 0.76], bloom: 0.55, exposure: 0.82, sat: 1.1,
};
const BACK = -3.0, TBL = 0.75;
const SCE = [-0.55, 0, -1.6], SCE2 = [-1.38, 0, -1.3]; // (QA r3-3: clear of BACTERIA on the chart) // the sceptic, at the model, then at the chart
const MAR = [1.05, 0, -1.65], WAR = [1.75, 0, -1.4];
const CRIT = [-0.75, 0, -2.25]; // the second critic, behind the table, seen only on the second visit
const MODEL = [-1.0, TBL, -1.15]; // at his right hand, beside him in frame, never in front of his face // the glass stomach's base
const EASEL = [-2.0, 0, -1.25];
const S = 0.46; // the model's scale (low enough that it never hides his face from the camera)

// the glass stomach of acid: glass skin, glowing acid inside, brass collars and stoppers, rods to a wooden base, a plate
function acidStomach() {
  const g = new THREE.Group(), body = new THREE.Group();
  body.position.set(-0.05 * S, 0.1, 0);
  g.add(body);
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#eaf6f8', roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.2, envMapIntensity: 2.4, depthWrite: false, side: THREE.DoubleSide });
  const acidM = new THREE.MeshPhysicalMaterial({ color: '#c6e85a', roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.72, emissive: '#9ad040', emissiveIntensity: 0.55, depthWrite: false });
  const shell = M(sweepGeo(STOMACH.pts, STOMACH.r, { scale: S }), glassM, { cast: false });
  const acid = M(sweepGeo(STOMACH.pts, (u) => STOMACH.r(u) * 0.86, { scale: S, tubular: 60, radial: 24 }), acidM, { cast: false });
  shell.renderOrder = 3; acid.renderOrder = 2;
  body.add(shell, acid);
  const fs = M(new THREE.SphereGeometry(FUNDUS.r * S, 28, 18), glassM, { at: [FUNDUS.at[0] * S, FUNDUS.at[1] * S, 0], cast: false });
  const fa = M(new THREE.SphereGeometry(FUNDUS.r * S * 0.86, 24, 16), acidM, { at: [FUNDUS.at[0] * S, FUNDUS.at[1] * S, 0], cast: false });
  fs.renderOrder = 3; fa.renderOrder = 2;
  body.add(fs, fa);
  const ends = [[STOMACH.pts[0], STOMACH.r(0), Math.PI / 2], [STOMACH.pts[STOMACH.pts.length - 1], STOMACH.r(1), Math.PI / 2 - 0.6]];
  for (const [[x, y], r, a] of ends) {
    body.add(M(new THREE.TorusGeometry(r * S * 1.05, 0.012, 8, 28), brass(0.2), { at: [x * S, y * S, 0], rot: [a, 0, 0] }));
    body.add(M(cyl(r * S * 0.95, 0.04, 20), paint('#7a2a2e', { roughness: 0.3 }), { at: [x * S, y * S + 0.015, 0], rot: [0, 0, y > 0.8 ? 0 : -0.6] }));
  }
  // bubbles rising in the acid (a pure function of t)
  const bub = [];
  const curve = shell.geometry.userData.curve, r = rng(5);
  for (let i = 0; i < 14; i++) {
    const m = M(new THREE.SphereGeometry(0.008 + r() * 0.008, 8, 6), new THREE.MeshPhysicalMaterial({ color: '#f6ffe0', roughness: 0.05, transparent: true, opacity: 0.8, clearcoat: 1, depthWrite: false }), { cast: false });
    m.renderOrder = 4;
    body.add(m);
    bub.push({ m, u: 0.3 + r() * 0.45, ph: r(), sp: 0.5 + r() * 0.4, dx: (r() - 0.5) * 0.08, dz: (r() - 0.5) * 0.08 });
  }
  // the base, two rods, the plate
  g.add(M(rbox(0.62, 0.08, 0.3, 0.02), F.wood(F.WALNUT, 61), { at: [0.03, 0.04, 0] }));
  for (const [x, y] of [[-0.12, 0.25], [0.18, 0.18]]) g.add(M(cyl(0.008, y, 8), brass(0.2), { at: [x, 0.08 + y / 2, -0.02] }));
  g.add(M(new THREE.PlaneGeometry(0.3, 0.06), mapped(signTex(['STOMACH ACID'], { w: 512, h: 102, bg: '#2a2026', fg: '#f2c86a', border: null }), 0.4, { metalness: 0.3 }), { at: [0.03, 0.045, 0.152], cast: false }));
  g.userData.update = (t) => {
    for (const b of bub) {
      const P = curve.getPointAt(b.u), R = STOMACH.r(b.u) * S * 0.8, k = (t * b.sp * 0.5 + b.ph) % 1;
      b.m.position.set(P.x + b.dx * S, P.y - R + 2 * R * k, b.dz * S);
      b.m.scale.setScalar(0.6 + k * 0.6);
    }
  };
  return g;
}
function flipChart() {
  const g = F.easel({ w: 1.0, h: 1.3, bottom: 0.65 });
  const tex = canvasTex(800, 1040, (c, w, h) => {
    c.fillStyle = '#fbf9f2'; c.fillRect(0, 0, w, h);
    c.lineWidth = 12; c.lineJoin = 'round'; c.lineCap = 'round';
    const boxy = (y, text, col) => { c.strokeStyle = col; c.strokeRect(110, y, w - 220, 230); c.fillStyle = col; c.font = `800 92px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, y + 118); };
    c.fillStyle = '#2a2430'; c.font = `800 70px ${FONT}`; c.textAlign = 'left'; c.fillText('1', 40, 200); c.fillText('2', 40, 820);
    boxy(90, 'DAMAGE', '#c42a24');
    boxy(720, 'BACTERIA', '#3e8f4e');
    c.strokeStyle = '#2a2430'; c.beginPath(); c.moveTo(w / 2, 360); c.lineTo(w / 2, 690); c.stroke();
    c.beginPath(); c.moveTo(w / 2 - 60, 620); c.lineTo(w / 2, 700); c.lineTo(w / 2 + 60, 620); c.stroke();
    c.font = `800 110px ${FONT}`; c.fillStyle = '#2a2430'; c.fillText('?', w / 2 + 120, 540);
  });
  const sheet = F.card(tex, 0.92, 1.2, { rough: 0.85 });
  sheet.position.set(0, 0, 0.015);
  g.userData.board.add(sheet);
  return g;
}
function chair() { const c = F.sideChair({ pad: '#2f4a6a' }); return c; }

export function buildSeminar() {
  const g = new THREE.Group(), timed = [];
  const room = roomShell({ x0: -4.2, x1: 4.2, back: BACK, front: 5.5, h: 3.1, wall: '#e6d6bc', dado: '#9a6a44', floor: '#7a5a42', floor2: '#6e503a', windows: [{ x: 2.6, w: 1.8, y0: 1.2, y1: 2.5 }], view: cityView(11), ceiling: '#f0e8da', seed: 12 });
  g.add(room.g);
  // the table, chairs, the model, water and papers
  const table = G(M(rbox(2.6, 0.06, 1.1, 0.02), F.wood(F.WALNUT, 71), { at: [0, TBL - 0.03, 0] }));
  for (const x of [-1.15, 1.15]) for (const z of [-0.42, 0.42]) table.add(M(rbox(0.07, TBL - 0.06, 0.07, 0.01), F.wood(F.WALNUT, 72), { at: [x, (TBL - 0.06) / 2, z] }));
  g.add(at(table, 0, 0, -0.95));
  const model = acidStomach();
  g.add(at(model, ...MODEL));
  timed.push((t) => model.userData.update(t));
  const jug = G(M(lathe([[0.001, 0], [0.07, 0], [0.08, 0.1], [0.06, 0.22], [0.07, 0.26], [0.001, 0.26]], 24), new THREE.MeshPhysicalMaterial({ color: '#e6f2f6', roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.3, depthWrite: false }), { cast: false }), M(cyl(0.065, 0.14, 20), new THREE.MeshPhysicalMaterial({ color: '#bfe0ee', transparent: true, opacity: 0.5, depthWrite: false }), { at: [0, 0.08, 0], cast: false }));
  g.add(at(jug, 0.85, TBL, -0.75));
  for (const [x, z] of [[1.05, -0.62], [-0.85, -0.6], [0.55, -1.25]]) g.add(at(G(M(cyl(0.035, 0.1, 16, 0.03), new THREE.MeshPhysicalMaterial({ color: '#e6f2f6', roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.3, depthWrite: false }), { at: [0, 0.05, 0], cast: false })), x, TBL, z));
  for (const [x, z, s] of [[-0.75, -0.55, 3], [0.45, -0.55, 4], [1.0, -1.2, 5], [-0.45, -1.25, 6]]) g.add(at(F.paperStack({ w: 0.24, d: 0.32, h: 0.02, seed: s }), x, TBL, z, (s - 4) * 0.2));
  for (const [x, z, ry] of [[-0.7, -0.15, Math.PI], [0.2, -0.15, Math.PI], [1.0, -0.2, Math.PI + 0.2], [-1.6, -0.9, Math.PI / 2], [1.65, -0.5, -Math.PI / 2]]) g.add(at(chair(), x, 0, z, ry));
  const easel = flipChart();
  g.add(at(easel, EASEL[0], 0, EASEL[2], 0.55));
  // round the walls: the pull-down screen and the slide projector, a noticeboard, pictures, clock, shelves, a plant
  const screen = G(M(cyl(0.05, 2.0, 12), paint('#e8e4d8'), { at: [0, 0, 0], rot: [0, 0, Math.PI / 2] }), M(new THREE.PlaneGeometry(1.9, 1.3), matte('#f6f4ee', 0.9), { at: [0, -0.68, 0.02], cast: false }));
  room.wall(-0.2, 2.75, screen, 0.06);
  const proj = G(M(rbox(0.36, 0.14, 0.3, 0.02), paint('#5a5a60', { roughness: 0.4 }), { at: [0, 0.07, 0] }), M(cyl(0.05, 0.1, 14), paint('#22232a'), { at: [0, 0.08, 0.2], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.13, 0.06, 24), paint('#c9b896'), { at: [0, 0.18, -0.02] }));
  const ptrolley = G(M(rbox(0.6, 0.03, 0.45, 0.01), steel(0.3), { at: [0, 0.75, 0] }), M(rbox(0.6, 0.03, 0.45, 0.01), steel(0.3), { at: [0, 0.3, 0] }));
  for (const x of [-0.27, 0.27]) for (const z of [-0.2, 0.2]) ptrolley.add(M(cyl(0.013, 0.75, 8), steel(0.25), { at: [x, 0.375, z] }));
  ptrolley.add(at(proj, 0, 0.765, 0));
  g.add(at(ptrolley, 2.6, 0, 1.3, Math.PI - 0.3));
  const board = G(M(rbox(1.2, 0.8, 0.03, 0.01), matte('#b88a5a', 0.95), { at: [0, 0, 0.015] }));
  const rr = rng(9);
  for (let i = 0; i < 7; i++) board.add(M(new THREE.PlaneGeometry(0.2, 0.26), matte(['#f6f1e2', '#f6e27a', '#e8f0f6'][i % 3], 0.8), { at: [-0.45 + (i % 4) * 0.3 + rr() * 0.04, (i < 4 ? 0.17 : -0.17) + rr() * 0.03, 0.032], rot: [0, 0, (rr() - 0.5) * 0.15], cast: false }), M(new THREE.SphereGeometry(0.012, 8, 6), paint('#c44140'), { at: [-0.45 + (i % 4) * 0.3, (i < 4 ? 0.28 : -0.06), 0.04] }));
  room.wall(-2.75, 1.85, board, 0.01);
  room.wall(1.25, 2.1, poster(0.5, 0.4, (c, w, h) => { c.drawImage(micrographTex().image, 0, 0, w, h); }, F.WALNUT));
  room.wall(-1.35, 2.2, F.wallClock(0.2));
  g.add(at(F.bookcase({ w: 1.4, h: 2.2, d: 0.34, seed: 12 }), 3.95, 0, -1.6, -Math.PI / 2), at(plant(8, 1.2), -3.75, 0, -2.4), at(F.coatStand({ coat: '#8a6a4a', scarf: '#2f6d8a', hat: '#3a3a40' }), -3.8, 0, 0.6));
  g.add(at(F.radiator({ w: 1.5 }), 2.6, 0, BACK + 0.12), at(F.wasteBasket({ color: '#5a4a3c', seed: 3 }), -2.8, 0, -0.4));

  // ---- the people ----
  const cast = makeCast(g);
  const sce = cast.add('sceptic', makeStickman(SCEPTIC), { at: SCE, yaw: 0.15, face: 'smug' });
  const mar = cast.add('marshall', makeStickman(MARSHALL), { at: MAR, yaw: -0.45, face: 'calm' });
  const war = cast.add('warren', makeStickman(WARREN), { at: WAR, yaw: -0.55, face: 'calm' });
  const crit = cast.add('critic', makeStickman(CRITIC), { at: CRIT, yaw: 0.35, face: 'stern' });
  // Warren holds a print of the spirals
  const print = G(M(rbox(0.36, 0.28, 0.012, 0.005), matte('#f6f1e2', 0.7)), M(new THREE.PlaneGeometry(0.32, 0.24), mapped(micrographTex(), 0.7), { at: [0, 0, 0.008], cast: false }));
  g.add(print);
  cast.attach(print, -10, war.actor.sockets.handR, { spin: upright(war.actor, [0.02, 0.12, 0.05], -0.2) });
  war.at(-10).carry({ hand: 'R', carry: [0.3, -0.25, 0.6] });
  const glassTop = [MODEL[0] + 0.12, MODEL[1] + 0.3, MODEL[2] + 0.12];
  // visit 1 (CUT.s4): "A senior doctor laughed. Nothing lives in stomach acid." He laughs, then taps the glass stomach
  sce.at(CUT.s4).lookAt(glassTop, { dur: W.laughed - CUT.s4 - 0.1 });
  sce.at(W.senior).face('smug');
  sce.at(W.laughed - 0.1).laugh(0.9).lookAt([1.0, 1.5, 3], { dur: 0.9 });
  sce.at(W.nothing - 0.1).lookAt([0.3, 1.5, 4], { dur: 1.0 }).says(W.acid2 + 0.3 - W.nothing);
  sce.at(W.stomach2 - 0.35).tap(glassTop, [W.stomach2, W.acid2], { hand: 'R' });
  sce.at(W.acid2 + 0.15).shrug(0.9, { face: 'smug' });
  // visit 2 (CUT.s6): "Then the critics doubled down. The germs just move in after the damage." Now at his flip chart,
  // with a second critic beside him, arms folded
  const D1 = [-1.92, 1.6, -1.1], D2 = [-1.92, 0.97, -1.1]; // DAMAGE, BACTERIA on the chart
  sce.at(CUT.s6).stand({ at: SCE2, yaw: -0.35 }).lookAt([0.2, 1.5, 4], { dur: 100 }).face('smug');
  sce.at(W.doubled - 0.1).says(0.7);
  sce.at(W.germs - 0.3).tap(D2, [W.germs + 0.05], { hand: 'R' }).after(0.45).tap(D1, [W.after + 0.1], { hand: 'R' });
  sce.at(W.damage2).lookAt([0.5, 1.5, 4], { dur: 2 }).says(0.6).face('smug');
  crit.at(CUT.s6).foldArms(CUT.s7 - CUT.s6 + 0.5).lookAt([0.3, 1.5, 4], { dur: 1.5 }).face('stern');
  crit.at(W.down - 0.1).nod(2);
  // Marshall and Warren: listening; Marshall frowns at the laugh, Warren lifts his print of the spirals as the answer
  mar.at(CUT.s4).lookAt(sce, { dur: 100 });
  mar.at(W.laughed + 0.2).face('stern');
  mar.at(CUT.s6).face('think');
  war.at(CUT.s4).lookAt(sce, { dur: 100 });
  war.at(W.lives).carry({ hand: 'R', carry: [0.35, 0.0, 0.8] }).face('calm');
  war.at(W.acid2 + 0.3).carry({ hand: 'R', carry: [0.3, -0.25, 0.6] }).face('think');

  const stars = glint([{ at: [MODEL[0] + 0.1, MODEL[1] + 0.45, MODEL[2] + 0.12], size: 0.16, t0: W.stomach2 + 0.05, dur: 0.35 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [
    { name: 'meeting room: the sceptic laughs at his glass stomach of acid', from: CUT.s4, to: CUT.s5, in: 'cut', mood: ROOMM, shadow: 9, pace: 'push',
      T: [CUT.s4, W.nothing, CUT.s5],
      pos: [[0.15, 2.45, 4.6], [-0.25, 2.3, 3.75], [-0.35, 2.26, 3.5]],
      look: [[-0.6, 1.25, -1.35], [-0.7, 1.2, -1.3], [-0.72, 1.18, -1.28]],
      fov: [34, 32, 31.5], focusOn: [-0.6, 1.25, -1.4], K: 50, band: 0.05 },
    { name: 'meeting room: the critics double down at the flip chart', from: CUT.s6, to: CUT.s7, in: 'cut', mood: ROOMM, shadow: 9, pace: 'push',
      T: [CUT.s6, W.germs, CUT.s7],
      pos: [[-0.1, 2.35, 4.6], [-0.5, 2.22, 3.8], [-0.62, 2.18, 3.55]],
      look: [[-1.25, 1.38, -1.4], [-1.32, 1.35, -1.3], [-1.35, 1.34, -1.28]],
      fov: [38, 36, 35.5], focusOn: [-1.5, 1.35, -1.4], K: 50, band: 0.05 },
  ];
  const labels = [
    ['A SENIOR DOCTOR', { at: [SCE[0] - 0.2, 2.12, SCE[2]], from: W.senior, to: W.nothing - 0.1, size: 0.05 }],
    ['NOTHING LIVES IN ACID', { at: [MODEL[0] - 0.3, MODEL[1] + 0.42, MODEL[2] + 0.1], from: W.nothing, to: CUT.s5 - 0.05, size: 0.048, rim: '#c6e85a' }],
    ['THE CRITICS', { at: [-1.4, 2.25, -1.6], from: W.critics, to: W.germs - 0.1, size: 0.05 }],
    ['DAMAGE FIRST?', { at: [-1.6, 2.35, -1.2], from: W.after - 0.1, to: CUT.s7 - 0.05, size: 0.055, rim: '#ff6b5a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      crit.actor.g.visible = t >= CUT.s6;
      model.visible = t < CUT.s6; // gone by the second visit, so it never covers his face at the chart
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
