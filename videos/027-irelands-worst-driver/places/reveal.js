// 027 place: the REVEAL. A dark showroom where the mistake is shown with toys, in ONE flight (CUT.s8):
//   a giant licence card (our own design): its heading PRAWO JAZDY lights up at the top, "like a title on a form",
//   then the holder's own name lights up farther down
//   "Copy the title into the name box": a glowing copy of the heading lifts off and flies into the NAME box of a giant
//   record form beside it
//   six completely different people, each holding a card with their own face and name; one by one the heading lifts
//   off every card and flies into the same NAME box over their heads: all six become one driver
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, signTex } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { glint, sparks } from '@kit/toy/fx.js';
import { makeStickman, makeCast, back, ease } from '@kit/actor';
import { licenceTex, licenceCard, LIC, FONT, MONO, once } from '../props.js';
import { HOLDERS } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, k) => a + (b - a) * k;

const STAGE = {
  sunDir: dir(22, 48), sun: '#e6ecff', sunI: 3.0,
  top: '#101a3a', hor: '#34498e', gnd: '#0c1022', glow: 0.5, disc: 0, envI: 1.6,
  haze: '#0d1430', hazeD: 0.012, charTint: '#eef2ff', charShadow: [0.64, 0.66, 0.8],
  bloom: 0.9, exposure: 1.2, sat: 1.1,
};
const BIG = { x: 0, y: 1.85, w: 1.3 };           // the giant card, facing +z
const FORM = { x: 2.6, y: 1.75, z: -0.3, w: 1.1, h: 1.54, yaw: -0.3 }; // the record form
const GRP = { x: 8.2 };                          // the six holders
const BOARD = { x: GRP.x, y: 3.3, z: -1.3, w: 2.4, h: 1.11 };
const FLY = [W.copy, W.nameBox - 0.05];          // the big card's heading flies to the form
const SIX_T = [0, 1, 2, 3, 4, 5].map((i) => W.people - 0.1 + i * ((W.sameDriver - 0.25 - W.people) / 5));
const NAMES = [['PIOTR', 'K.'], ['EWA', 'Z.'], ['MAREK', 'W.'], ['JAN', 'L.'], ['TOMASZ', 'N.'], ['KASIA', 'B.']];

const headTex = () => once('headcopy', () => canvasTex(1024, 192, (c, w, h) => {
  c.clearRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,214,90,0.28)'; c.beginPath(); c.roundRect(6, 6, w - 12, h - 12, 30); c.fill();
  c.strokeStyle = '#ffd25a'; c.lineWidth = 8; c.stroke();
  c.fillStyle = '#ffe9a8'; c.font = FONT(118); c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText('PRAWO JAZDY', w / 2, h / 2 + 6);
}));
const formTex = (title = 'RECORD') => once('form' + title, () => canvasTex(640, 896, (c, w, h) => {
  c.fillStyle = '#f4f0e4'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#1f3a6e'; c.fillRect(0, 0, w, 120);
  c.fillStyle = '#fff'; c.font = FONT(64); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(title, w / 2, 62);
  c.textAlign = 'left';
  const field = (label, y, hgt, val) => {
    c.fillStyle = '#2a2430'; c.font = FONT(34); c.fillText(label, 40, y);
    c.strokeStyle = '#2a2430'; c.lineWidth = 5; c.strokeRect(36, y + 26, w - 72, hgt);
    if (val) { c.fillStyle = '#3a3646'; c.font = MONO(36); c.fillText(val, 56, y + 26 + hgt / 2 + 2); }
  };
  field('NAME', 170, 150, null);
  field('ADDRESS', 400, 90, '41 GREEN RD, DUBLIN');
  field('OFFENCE', 560, 90, 'PARKING');
  field('DATE', 720, 90, '11/07/2007');
}));
export const FORM_NAME = [36 / 640, (170 + 26) / 896, (640 - 36) / 640, (170 + 26 + 150) / 896]; // [u0, v0, u1, v1]
const boardTex = () => once('board', () => canvasTex(1024, 474, (c, w, h) => {
  c.fillStyle = '#f4f0e4'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#1f3a6e'; c.fillRect(0, 0, w, 96);
  c.fillStyle = '#fff'; c.font = FONT(56); c.textBaseline = 'middle'; c.fillText('RECORD', 36, 50);
  c.fillStyle = '#2a2430'; c.font = FONT(40); c.fillText('NAME', 36, 150);
  c.strokeStyle = '#2a2430'; c.lineWidth = 6; c.strokeRect(36, 180, w - 72, 190);
  c.font = FONT(30); c.fillStyle = '#5a5668'; c.fillText('ONE DRIVER', 36, 430);
}));
const BOARD_NAME = [36 / 1024, 180 / 474, (1024 - 36) / 1024, 370 / 474];

// a glowing rectangle frame of four bars (w x h), facing +z
function frame(w, h, color = '#ffcf5a', t = 0.022) {
  const m = glow(color, 2.6);
  return G(M(new THREE.PlaneGeometry(w + t, t), m, { at: [0, h / 2, 0], cast: false }), M(new THREE.PlaneGeometry(w + t, t), m, { at: [0, -h / 2, 0], cast: false }), M(new THREE.PlaneGeometry(t, h), m, { at: [-w / 2, 0, 0], cast: false }), M(new THREE.PlaneGeometry(t, h), m, { at: [w / 2, 0, 0], cast: false }));
}
// a box (u0, v0, u1, v1 in 0..1, v down) on a w x h face -> centre [x, y] and size [bw, bh] in that face's space
const boxOn = (b, w, h) => [[((b[0] + b[2]) / 2 - 0.5) * w, (0.5 - (b[1] + b[3]) / 2) * h], [(b[2] - b[0]) * w, (b[3] - b[1]) * h]];

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  // floor of glossy dark panels with a glowing seam grid, a navy back wall
  g.add(M(new THREE.PlaneGeometry(80, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a2450'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,180,240,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [40, 20] }), roughness: 0.22, metalness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], at: [6, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(80, 24), matte('#0b1024', 1), { at: [6, 12, -5], cast: false }));
  const plinth = (r = 0.6) => G(M(lathe([[0, 0], [r, 0], [r, 0.1], [r * 0.7, 0.16], [0.08, 0.22], [0, 0.22]], 40), paint('#22346a', { roughness: 0.2 })), M(new THREE.TorusGeometry(r, 0.03, 8, 48), brass(0.18), { at: [0, 0.1, 0], rot: [Math.PI / 2, 0, 0] }));

  // ================= the giant card =================
  const bigCard = licenceCard(licenceTex({ surname: 'NOWAK', first: 'ANNA', face: 3 }), BIG.w);
  const [cw, ch] = bigCard.userData.size;
  bigCard.position.set(BIG.x, BIG.y, 0);
  bigCard.rotation.x = -0.06;
  g.add(bigCard);
  g.add(at(plinth(0.7), BIG.x, 0, 0), M(cyl(0.04, BIG.y - ch / 2 + 0.05, 10), brass(0.2), { at: [BIG.x, (BIG.y - ch / 2) / 2 + 0.1, -0.05] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.12, 0.2, 0.06, 0.02), brass(0.2), { at: [BIG.x + s * 0.5, BIG.y - ch / 2 - 0.02, 0.02] }));
  // the two boxes on it: the heading and the holder's name
  const [hC, hS] = boxOn(LIC.heading, cw, ch), [nC, nS] = boxOn(LIC.name, cw, ch);
  const hFrame = frame(hS[0] + 0.06, hS[1] + 0.06), nFrame = frame(nS[0] + 0.06, nS[1] + 0.06, '#7fe0ff');
  hFrame.position.set(hC[0], hC[1], 0.03); nFrame.position.set(nC[0], nC[1], 0.03);
  bigCard.add(hFrame, nFrame);
  // ================= the record form =================
  const form = new THREE.Group();
  form.position.set(FORM.x, FORM.y, FORM.z);
  form.rotation.y = FORM.yaw;
  g.add(form);
  form.add(M(rbox(FORM.w + 0.08, FORM.h + 0.08, 0.06, 0.03), paint('#e9e4d8', { roughness: 0.4 })), M(new THREE.PlaneGeometry(FORM.w, FORM.h), new THREE.MeshStandardMaterial({ map: formTex(), roughness: 0.6, emissive: '#ffffff', emissiveMap: formTex(), emissiveIntensity: 0.15 }), { at: [0, 0, 0.032], cast: false }));
  const [fC, fS] = boxOn(FORM_NAME, FORM.w, FORM.h);
  const fFrame = frame(fS[0] + 0.04, fS[1] + 0.04);
  fFrame.position.set(fC[0], fC[1], 0.036);
  form.add(fFrame);
  g.add(at(plinth(0.55), FORM.x, 0, FORM.z), M(cyl(0.035, FORM.y - FORM.h / 2, 10), brass(0.2), { at: [FORM.x, (FORM.y - FORM.h / 2) / 2 + 0.1, FORM.z - 0.05] }));
  // the copy of the heading that flies from the card into the form's NAME box
  const copyMat = new THREE.MeshBasicMaterial({ map: headTex(), transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(1.4, 1.4, 1.4) });
  const copy = M(new THREE.PlaneGeometry(1, 192 / 1024), copyMat, { cast: false });
  g.add(copy);
  g.updateMatrixWorld(true);
  const A0 = bigCard.localToWorld(new THREE.Vector3(hC[0], hC[1], 0.06)), A1 = form.localToWorld(new THREE.Vector3(fC[0], fC[1], 0.06));
  const qA = bigCard.getWorldQuaternion(new THREE.Quaternion()), qB = form.getWorldQuaternion(new THREE.Quaternion());
  const _q = new THREE.Quaternion();
  timed.push((t) => {
    hFrame.visible = t > W.words && t < W.down + 0.3;
    nFrame.visible = t > W.ownName - 0.25 && t < W.copy + 0.2;
    hFrame.scale.setScalar(hFrame.visible ? 1 + 0.06 * Math.exp(-(t - W.words) * 6) : 1);
    const k = (t - FLY[0]) / (FLY[1] - FLY[0]);
    copy.visible = k > 0 && t < CUT.s9;
    if (copy.visible) {
      const e = ease(clamp01(k));
      copy.position.lerpVectors(A0, A1, e);
      copy.position.y += Math.sin(Math.PI * clamp01(k)) * 0.35;
      copy.position.z += Math.sin(Math.PI * clamp01(k)) * 0.4;
      const wid = lerp(hS[0] * 1.05, fS[0] * 0.95, e) * (1 + 0.1 * Math.sin(Math.PI * clamp01(k)));
      copy.scale.set(wid, wid, 1);
      copy.quaternion.copy(qA).slerp(qB, e);
    }
    fFrame.visible = t > FLY[1] - 0.1;
  });

  // ================= the six holders and the board over them =================
  const riser = G(M(rbox(3.6, 0.7, 1.1, 0.04), paint('#22346a', { roughness: 0.25 }), { at: [0, 0.35, 0] }), M(rbox(3.62, 0.04, 1.12, 0.01), brass(0.2), { at: [0, 0.7, 0] }));
  g.add(at(riser, GRP.x, 0, -0.65));
  const SPOTS = [[-0.95, 0, 0.55], [0, 0, 0.6], [0.95, 0, 0.55], [-0.5, 0.7, -0.55], [0.48, 0.7, -0.55], [1.38, 0.7, -0.5]];
  const holders = [], cards = [];
  SPOTS.forEach(([dx, y, z], i) => {
    const r = cast.add('h' + i, makeStickman(HOLDERS[i]), { at: [GRP.x + dx, y, z], yaw: -dx * 0.08, face: 'calm' });
    holders.push(r);
    const c = licenceCard(licenceTex({ surname: ['KOWALSKI', 'ZIELINSKA', 'WOJCIK', 'LEWANDOWSKI', 'NOWICKI', 'BIELSKA'][i], first: NAMES[i][0], face: [0, 1, 2, 2, 4, 5][i], seed: 70 + i }), 0.4);
    c.position.set(GRP.x + dx, y + 1.08, z + 0.3);
    c.rotation.x = -0.1;
    g.add(c);
    cards.push(c);
    const [cww, chh] = c.userData.size;
    r.at(-10).reach([GRP.x + dx + 0.19, y + 1.03, z + 0.3], { hand: 'L' });
    r.at(-10).reach([GRP.x + dx - 0.19, y + 1.03, z + 0.3], { hand: 'R' });
    // their own name, on a plaque at their feet (front row) or on the riser's edge (back row)
    const pl = G(M(rbox(0.62, 0.17, 0.05, 0.02), paint('#1f3a6e', { roughness: 0.3 })), M(new THREE.PlaneGeometry(0.58, 0.14), mapped(signTex([NAMES[i].join(' ')], { w: 512, h: 124, bg: '#1f3a6e', fg: '#ffe08a', border: '#ffe08a' }), 0.4), { at: [0, 0, 0.026], cast: false }));
    pl.position.set(GRP.x + dx, y > 0 ? 0.48 : 0.12, y > 0 ? -0.09 : z + 0.75);
    g.add(pl);
    if (y === 0) g.add(M(cyl(0.012, 0.1, 6), brass(0.25), { at: [GRP.x + dx, 0.05, z + 0.75], cast: false }));
  });
  const board = new THREE.Group();
  board.position.set(BOARD.x, BOARD.y, BOARD.z);
  g.add(board);
  board.add(M(rbox(BOARD.w + 0.1, BOARD.h + 0.1, 0.07, 0.03), paint('#e9e4d8', { roughness: 0.4 })), M(new THREE.PlaneGeometry(BOARD.w, BOARD.h), new THREE.MeshStandardMaterial({ map: boardTex(), roughness: 0.6, emissive: '#ffffff', emissiveMap: boardTex(), emissiveIntensity: 0.18 }), { at: [0, 0, 0.037], cast: false }));
  for (const s of [-1, 1]) g.add(M(cyl(0.03, BOARD.y, 10), brass(0.2), { at: [BOARD.x + s * (BOARD.w / 2 - 0.1), BOARD.y / 2 - 0.2, BOARD.z - 0.05] }));
  const [bC, bS] = boxOn(BOARD_NAME, BOARD.w, BOARD.h);
  const bFrame = frame(bS[0] + 0.04, bS[1] + 0.04);
  bFrame.position.set(bC[0], bC[1], 0.04);
  board.add(bFrame);
  const filled = M(new THREE.PlaneGeometry(bS[0] * 0.92, bS[0] * 0.92 * 192 / 1024), copyMat, { at: [bC[0], bC[1], 0.045], cast: false });
  board.add(filled);
  // a tally of how many cards have landed: six dots under the box
  const dots = [0, 1, 2, 3, 4, 5].map((i) => { const d = M(new THREE.CircleGeometry(0.05, 16), glow('#ffcf5a', 2.4), { at: [0.55 + i * 0.16, -BOARD.h / 2 + 0.11, 0.045], cast: false }); board.add(d); return d; });
  // six copies of the heading
  const copies = SIX_T.map(() => { const m = M(new THREE.PlaneGeometry(1, 192 / 1024), copyMat, { cast: false }); g.add(m); return m; });
  g.updateMatrixWorld(true);
  const B1 = board.localToWorld(new THREE.Vector3(bC[0], bC[1], 0.08));
  const sp = sparks();
  g.add(sp.g);
  SIX_T.forEach((t0, i) => sp.burst(t0 + 0.42, [B1.x + (i - 2.5) * 0.05, B1.y, B1.z + 0.05], { count: 8, speed: 2.2, life: 0.35, streak: 0.04, dir: [0, 0.3, 1], cone: 0.9, seed: 80 + i }));
  const stars = glint([{ at: [BOARD.x + 1.0, BOARD.y + 0.5, BOARD.z + 0.1], size: 0.7, t0: W.sameDriver + 0.05 }, { at: [A1.x + 0.5, A1.y + 0.2, A1.z + 0.1], size: 0.6, t0: FLY[1] + 0.05 }]);
  g.add(stars.g);
  const _v = new THREE.Vector3();
  timed.push((t) => {
    let landed = 0;
    copies.forEach((m, i) => {
      const k = (t - SIX_T[i]) / 0.45;
      if (k >= 1) landed++;
      m.visible = k > 0 && k < 1;
      if (!m.visible) return;
      const e = ease(k), c = cards[i];
      _v.copy(c.position).add(new THREE.Vector3(-0.07, 0.1, 0.03));
      m.position.lerpVectors(_v, B1, e);
      m.position.z += Math.sin(Math.PI * k) * 0.5;
      const wid = lerp(0.25, bS[0] * 0.92, e);
      m.scale.set(wid, wid, 1);
    });
    filled.visible = landed > 0;
    filled.scale.setScalar(landed > 0 ? 1 + 0.08 * Math.exp(-(t - SIX_T[landed - 1] - 0.45) * 8) : 1);
    dots.forEach((d, i) => { d.visible = i < landed; });
    bFrame.visible = t > W.people - 0.3;
    sp.update(t); stars.update(t);
  });
  // each looks up as their heading flies off, then at us
  holders.forEach((r, i) => {
    r.at(W.people - 0.8).lookAt([BIG.x + 4, 1.6, 6], { dur: SIX_T[i] - W.people + 0.7 }).face('calm');
    r.at(SIX_T[i]).lookAt([BOARD.x, BOARD.y, BOARD.z], { dur: 0.9 }).face(i % 2 ? 'shock' : 'wide');
    r.at(SIX_T[i] + 0.9).lookAt([GRP.x, 1.6, 7.5], { dur: 3 }).face(i % 3 ? 'worried' : 'deadpan');
  });

  const shots = [
    // ONE flight: the card, the heading at the top, the name lower down, the copy into the form, up and over to the six
    { name: 'reveal: the heading is copied into the name box, for everyone', from: CUT.s8, to: CUT.s9, in: 'flash', mood: STAGE, shadow: 12, hazeD: 0.01,
      T: [CUT.s8, W.trick, W.title, W.ownName, W.copy + 0.3, W.nameBox, W.people + 0.2, W.sameDriver, CUT.s9],
      pos: [[0.15, 1.9, 4.6], [0.1, 1.95, 4.1], [0.0, 2.2, 3.5], [0.05, 2.0, 3.35], [0.9, 2.15, 3.5], [1.6, 1.95, 2.6], [5.6, 2.4, 5.6], [GRP.x + 0.1, 2.25, 5.5], [GRP.x + 0.2, 2.2, 5.3]],
      look: [[0, 1.85, 0], [0, 1.87, 0], [0.0, 2.1, 0], [0.05, 1.95, 0], [1.3, 2.15, 0.0], [FORM.x - 0.15, 1.85, FORM.z], [GRP.x - 0.3, 1.9, -0.3], [GRP.x + 0.1, 1.95, -0.3], [GRP.x + 0.2, 1.95, -0.3]],
      fov: [36, 36, 34, 34, 38, 34, 40, 42, 42], focus: [4.6, 4.1, 3.5, 3.35, 3.5, 2.85, 6.0, 5.8, 5.6], K: 50, band: 0.06 },
  ];
  const labels = [
    ['TITLE', { at: [hC[0], BIG.y + ch / 2 + 0.12, 0.1], from: W.title - 0.05, to: W.copy, size: 0.06, rim: '#f6c35a' }],
    ['NAME', { at: [nC[0] + 0.2, BIG.y + nC[1] - nS[1] / 2 - 0.12, 0.15], from: W.ownName - 0.05, to: W.copy + 0.3, size: 0.06, rim: '#7fe0ff' }],
    ['NAME BOX', { at: [A1.x, A1.y + 0.35, A1.z + 0.1], from: W.nameBox - 0.1, to: W.people, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ['SAME DRIVER', { at: [BOARD.x, BOARD.y + BOARD.h / 2 + 0.22, BOARD.z], from: W.sameDriver - 0.05, to: CUT.s9 - 0.02, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
