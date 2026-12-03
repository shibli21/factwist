// 050 place: the PLANNING OFFICE, late 1943 (CUT.planning to CUT.reveal). One flight, pushing along a long model:
//   near   the near end of a 4 m model of the ice ship on two trestles; Pyke beside it
//   middle its unsupported middle slowly sags ("Pykrete slowly sags"); freezer units are lowered onto it on cables
//          ("giant freezers")
//   far    on the back wall the cost board flips from £700,000 to £2.5 MILLION; a clerk at the desk under it stamps the
//          file DROPPED; a calendar shows December 1943
// Room: floor y = 0, back wall z = -4.4; the model lies along z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, plankTex } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCast, ease, back } from '@kit/actor';
import { PYKE, CLERK, person, pykMat, toyPlane } from '../props.js';
import { mapBoard } from './office.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const DULL = { ...sunAt(MOOD.OVERCAST, -35, 40), sunI: 1.7, envI: 1.15, hazeD: 0.003, top: '#8a8e98', hor: '#cfd2d6', charTint: '#f2f2f4' };
const BACK = -4.4, LEFT = -3.0, RIGHT = 3.0, WH = 3.3;
const Z0 = 2.1, Z1 = -2.1, ML = Z0 - Z1; // the model's ends (near, far)
const TR_H = 0.82; // trestle height

export function buildPlanning() {
  const g = new THREE.Group(), timed = [];

  // ---- the room ----
  g.add(M(new THREE.PlaneGeometry(10, 10), mapped(plankTex('#6e5a46', 6, 10, [3, 3]), 0.7), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  const wallM = paint('#cfd3c8', { roughness: 0.8, clearcoat: 0 });
  g.add(M(new THREE.BoxGeometry(RIGHT - LEFT + 0.6, WH, 0.24), wallM, { at: [0, WH / 2, BACK - 0.12] }));
  g.add(M(new THREE.BoxGeometry(0.24, WH, 8), wallM, { at: [RIGHT + 0.12, WH / 2, BACK + 4] }));
  // left wall with a window (z -2.4..-0.6, y 1.0..2.6) onto a grey winter sky
  const lw = (z0, z1, y0, y1) => g.add(M(new THREE.BoxGeometry(0.24, y1 - y0, z1 - z0), wallM, { at: [LEFT - 0.12, (y0 + y1) / 2, (z0 + z1) / 2] }));
  lw(BACK, -2.4, 0, WH); lw(-2.4, -0.6, 0, 1.0); lw(-2.4, -0.6, 2.6, WH); lw(-0.6, 4, 0, WH);
  g.add(M(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color('#e2e6ea').multiplyScalar(1.05), fog: false }), { at: [LEFT - 1.2, 1.8, -1.5], rot: [0, Math.PI / 2, 0], cast: false }));
  for (const z of [-2.4, -1.5, -0.6]) g.add(M(rbox(0.08, 1.6, 0.06, 0.01), paint('#e8e4da'), { at: [LEFT + 0.02, 1.8, z] }));
  for (const y of [1.0, 1.8, 2.6]) g.add(M(rbox(0.08, 0.06, 1.86, 0.01), paint('#e8e4da'), { at: [LEFT + 0.02, y, -1.5] }));
  g.add(M(rbox(RIGHT - LEFT, 0.14, 0.03, 0.01), F.wood(F.WALNUT, 5), { at: [0, 0.07, BACK + 0.015] }));
  const rad = F.radiator({ w: 1.2, h: 0.6 }); at(rad, LEFT + 0.12, 0, -1.5, Math.PI / 2); g.add(rad);
  g.add(M(new THREE.PlaneGeometry(10, 10), matte('#e6e4dc', 0.9), { at: [0, WH, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  // ceiling lights on rods
  for (const z of [0.4, -2.2]) { const p = F.pendant({ drop: 0.7 }); at(p, 0.2, WH, z); g.add(p); }

  // ---- the back wall: the cost board with its flip panel, the calendar, a plan, cabinets, the clerk's desk ----
  const BX = -0.2, BY = 2.05;
  const board = new THREE.Group();
  board.add(M(rbox(1.9, 1.2, 0.06, 0.02), paint('#2a2f3a', { roughness: 0.5 }), { at: [0, 0, 0.03] }));
  board.add(M(rbox(1.98, 0.06, 0.08, 0.02), brass(0.25), { at: [0, 0.63, 0.04] }), M(rbox(1.98, 0.06, 0.08, 0.02), brass(0.25), { at: [0, -0.63, 0.04] }));
  board.add(M(new THREE.PlaneGeometry(1.4, 0.26), mapped(canvasTex(512, 96, (c, w, h) => { c.fillStyle = '#2a2f3a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2efe6'; c.font = 'bold 64px Arial Black, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('COST', w / 2, h / 2 + 4); }), 0.6), { at: [0, 0.4, 0.065], cast: false }));
  const face = (txt, col, bg) => mapped(canvasTex(768, 256, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = '#1d1c22'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = col; c.font = `bold ${txt.length > 9 ? 84 : 112}px Arial Black, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 6); }), 0.5);
  // the flip panel: it turns over once round its middle, front (£700,000) to back (£2.5 MILLION)
  const flip = new THREE.Group();
  const front = M(new THREE.PlaneGeometry(1.6, 0.53), face('£700,000', '#1d1c22', '#f2efe6'), { at: [0, 0, 0.008], cast: false });
  const backF = M(new THREE.PlaneGeometry(1.6, 0.53), face('£2.5 MILLION', '#b3262a', '#f6e9c6'), { at: [0, 0, -0.008], rot: [Math.PI, 0, 0], cast: false });
  flip.add(front, backF);
  for (const x of [-0.82, 0.82]) flip.add(M(cyl(0.015, 0.06, 8).rotateZ(Math.PI / 2), steel(), { at: [x, 0, 0] }));
  flip.position.set(0, -0.12, 0.3);
  board.add(flip);
  for (const x of [-0.85, 0.85]) board.add(M(rbox(0.04, 0.04, 0.26, 0.01), brass(0.25), { at: [x, -0.12, 0.18] }));
  at(board, BX, BY, BACK + 0.01);
  g.add(board);
  const FLIP = W.m25 - 0.25;
  timed.push((t) => { flip.rotation.x = -Math.PI * back((t - FLIP) / 0.45); });
  // calendar
  const cal = mapBoard(canvasTex(256, 320, (c, w, h) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.fillStyle = '#b3262a'; c.fillRect(0, 0, w, 80); c.fillStyle = '#f4efe2'; c.font = 'bold 40px Georgia'; c.textAlign = 'center'; c.fillText('DECEMBER', w / 2, 52); c.fillStyle = '#1d1c22'; c.font = 'bold 54px Georgia'; c.fillText('1943', w / 2, 140); c.font = '20px Georgia'; for (let i = 0; i < 31; i++) c.fillText(String(i + 1), 30 + (i % 7) * 33, 185 + Math.floor(i / 7) * 30); }), 0.42, 0.52);
  at(cal, -1.75, 1.9, BACK + 0.01);
  g.add(cal);
  const plan = mapBoard(canvasTex(384, 256, (c, w, h) => { c.fillStyle = '#2f5a8a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e6eef6'; c.lineWidth = 3; c.beginPath(); c.moveTo(20, h * 0.6); c.lineTo(w - 50, h * 0.6); c.lineTo(w - 20, h * 0.45); c.lineTo(40, h * 0.45); c.closePath(); c.stroke(); for (let x = 60; x < w - 40; x += 30) { c.beginPath(); c.moveTo(x, h * 0.45); c.lineTo(x, h * 0.6); c.stroke(); } c.fillStyle = '#e6eef6'; c.font = 'bold 24px Georgia'; c.textAlign = 'center'; c.fillText('ICE SHIP - SECTION', w / 2, 40); }), 0.9, 0.6);
  at(plan, 1.55, 1.85, BACK + 0.01);
  g.add(plan);
  for (const [x, s] of [[2.3, 1], [2.3 - 0.6, 2]]) { const fc = F.filingCabinet({ h: 1.3, color: '#5c6b72', seed: s }); at(fc, x, 0, BACK + 0.35); g.add(fc); }
  const desk = F.desk({ w: 1.5, d: 0.75, h: 0.78, seed: 9 });
  at(desk, BX, 0, BACK + 1.15);
  g.add(desk);
  const DT = desk.userData.top;
  const file = G(M(rbox(0.32, 0.012, 0.42, 0.003), matte('#d9c08a', 0.8), { at: [0, 0.006, 0] }), M(new THREE.PlaneGeometry(0.28, 0.38), mapped(F.typedTex({ seed: 4, head: 'PROJECT' }), 0.8), { at: [0, 0.013, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  at(file, BX + 0.02, DT + 0.002, BACK + 1.0, 0.1);
  g.add(file);
  const mark = M(new THREE.PlaneGeometry(0.24, 0.09), new THREE.MeshBasicMaterial({ map: canvasTex(256, 96, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#c4222a'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#c4222a'; c.font = 'bold 54px Arial Black, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DROPPED', w / 2, h / 2 + 3); }), transparent: true, depthWrite: false }), { at: [BX + 0.02, DT + 0.017, BACK + 1.0], rot: [-Math.PI / 2, 0, 0.1], cast: false });
  g.add(mark);
  g.add(at(F.inkPad(0.16, 0.1), BX - 0.32, DT + 0.002, BACK + 0.98), at(F.bankersLamp(), BX - 0.55, DT + 0.002, BACK + 0.95, 0.4), at(F.paperStack({ w: 0.24, d: 0.3, h: 0.06, seed: 6 }), BX + 0.55, DT + 0.002, BACK + 1.0));
  // the stamp: knob at its origin, rubber face toward +y (along the forearm when held)
  const stamp = G(M(new THREE.SphereGeometry(0.035, 12, 10), matte('#2a1c18', 0.4), { at: [0, -0.02, 0] }), M(cyl(0.012, 0.08, 8), F.wood(F.WALNUT, 3), { at: [0, 0.03, 0] }), M(rbox(0.11, 0.03, 0.06, 0.005), F.wood(F.WALNUT, 4), { at: [0, 0.085, 0] }), M(rbox(0.1, 0.012, 0.05, 0.003), matte('#b3262a', 0.7), { at: [0, 0.106, 0] }));
  at(stamp, BX - 0.32, DT + 0.135, BACK + 0.98); stamp.rotation.x = Math.PI;
  g.add(stamp);
  // drawing boards along the right wall, rolled plans, a coat stand
  for (const z of [-1.8, 0.2]) {
    const db = G(M(rbox(1.0, 0.03, 0.7, 0.01), paint('#e8e2d0'), { at: [0, 1.0, 0], rot: [0.35, 0, 0] }), M(new THREE.PlaneGeometry(0.8, 0.5), mapped(canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#f2efe6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2f4f7e'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(20, 20 + i * 16); c.lineTo(w - 20 - i * 10, 20 + i * 16); c.stroke(); } }), 0.8), { at: [0, 1.02, 0.0], rot: [0.35 - Math.PI / 2, 0, 0], cast: false }));
    for (const x of [-0.4, 0.4]) db.add(M(cyl(0.025, 0.95, 8), steel(0.3), { at: [x, 0.47, 0] }));
    at(db, RIGHT - 0.6, 0, z, -Math.PI / 2);
    g.add(db);
  }
  for (let i = 0; i < 4; i++) g.add(M(cyl(0.04, 0.8, 10).rotateZ(Math.PI / 2), matte(['#e6eef6', '#d9e6f0', '#f2efe6', '#cfe0ea'][i], 0.8), { at: [RIGHT - 0.55, 0.04 + (i > 2 ? 0.075 : 0), -0.9 + i * 0.09 - (i > 2 ? 0.135 : 0)] }));
  const coat = F.coatStand({ coat: '#4a4a52', scarf: '#6a2e2a', hat: '#2a2a30' }); at(coat, LEFT + 0.45, 0, 1.2); g.add(coat);

  // ---- the long model of the ice ship on two trestles; its middle sags ----
  const trestle = (z) => {
    const tg = new THREE.Group(), wd = F.wood('#9a7a52', 31);
    tg.add(M(rbox(0.9, 0.06, 0.12, 0.01), wd, { at: [0, TR_H - 0.03, 0] }));
    for (const s of [-1, 1]) for (const k of [-1, 1]) tg.add(M(rbox(0.05, TR_H, 0.05, 0.008), wd, { at: [s * 0.36, TR_H / 2, k * 0.12], rot: [k * 0.14, 0, 0] }));
    tg.add(M(rbox(0.75, 0.04, 0.03, 0.006), wd, { at: [0, 0.3, 0] }));
    at(tg, 0, 0, z);
    return tg;
  };
  const SUP0 = Z0 - 0.25, SUP1 = Z1 + 0.25;
  g.add(trestle(SUP0), trestle(SUP1));
  const HB = 0.34, HH = 0.32, DECKW = 0.86, NZ = 48;
  const iceSide = new THREE.MeshPhysicalMaterial({ color: '#cfe6f0', roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.6, emissive: '#5a8fb0', emissiveIntensity: 0.1 });
  const deckM = pykMat(9);
  deckM.map.wrapS = deckM.map.wrapT = THREE.RepeatWrapping; deckM.map.repeat.set(1, 7);
  const SAG0 = W.sags - 0.5, SAG1 = W.cost + 0.6;
  const sagAt = (t) => 0.3 * ease((t - SAG0) / (SAG1 - SAG0));
  // y of the model's base at u (0 = near end, 1 = far end): it rests on the trestles and the span between them droops (a
  // sine bend); the overhanging ends tip up a little
  const uS0 = (Z0 - SUP0) / ML, uS1 = (Z0 - SUP1) / ML;
  const bend = (u, s) => { const v = (u - uS0) / (uS1 - uS0); return v >= 0 && v <= 1 ? -s * Math.sin(Math.PI * v) : s * 0.35 * Math.min(Math.abs(v), Math.abs(v - 1)) * Math.PI; };
  const baseY = (u, t) => TR_H + 0.002 + bend(u, sagAt(t));
  const slopeAt = (u, t) => { const du = 0.01; return -Math.atan((baseY(u + du, t) - baseY(u - du, t)) / (2 * du * ML)); };
  // the hull and the deck: one mesh each, bent every frame from their straight shapes (vertex y follows baseY)
  const bent = [];
  const bendable = (geo, mat, y0, taperK) => {
    geo.translate(0, y0, (Z0 + Z1) / 2);
    const pos = geo.attributes.position, rest = Float32Array.from(pos.array);
    for (let i = 0; i < pos.count; i++) { const u = (Z0 - rest[i * 3 + 2]) / ML; if (u > 0.82) rest[i * 3] *= 1 - (u - 0.82) * taperK; }
    const m = M(geo, mat);
    m.frustumCulled = false;
    g.add(m);
    bent.push({ m, pos, rest });
    return m;
  };
  bendable(new THREE.BoxGeometry(HB * 2, HH, ML, 1, 1, NZ), iceSide, HH / 2, 4.6);
  bendable(new THREE.BoxGeometry(DECKW, 0.035, ML, 1, 1, NZ), deckM, HH + 0.0175, 2.6);
  bendable(new THREE.BoxGeometry(0.015, 0.006, ML * 0.9, 1, 1, NZ), glow('#f4f8fa', 1.0), HH + 0.038, 0);
  timed.push((t) => {
    for (const { m, pos, rest } of bent) {
      for (let i = 0; i < pos.count; i++) { const u = (Z0 - rest[i * 3 + 2]) / ML; pos.array[i * 3] = rest[i * 3]; pos.array[i * 3 + 1] = rest[i * 3 + 1] + baseY(u, t); pos.array[i * 3 + 2] = rest[i * 3 + 2]; }
      pos.needsUpdate = true;
      m.geometry.computeVertexNormals();
      m.geometry.computeBoundingSphere();
    }
  });
  // things that ride the deck at a share u of its length
  const riders = [];
  const ride = (obj, u, x) => { obj.userData.ride = { u, x }; g.add(obj); riders.push(obj); };
  const isl = G(M(rbox(0.12, 0.28, 0.5, 0.02), iceSide, { at: [0, 0.14, 0] }), M(rbox(0.1, 0.1, 0.3, 0.01), iceSide, { at: [0, 0.33, 0] }), M(cyl(0.008, 0.25, 6), steel(), { at: [0, 0.5, 0] }));
  ride(isl, 0.74, -DECKW / 2 + 0.08);
  for (const [u, x, c] of [[0.17, 0.12, '#3f6a8a'], [0.29, -0.14, '#6a7a52'], [0.43, 0.1, '#3f6a8a'], [0.58, -0.12, '#6a7a52']]) {
    const p = toyPlane({ span: 0.3, body: c, wing: c });
    const w = new THREE.Group(); p.rotation.y = Math.PI / 2; p.position.y = 0.012; w.add(p);
    ride(w, u, x);
  }
  timed.push((t) => { for (const o of riders) { const { u, x } = o.userData.ride; o.position.set(x, baseY(u, t) + HH + 0.035, Z0 - u * ML); o.rotation.x = slopeAt(u, t); } });
  // the freezer units, lowered on cables from the ceiling onto the deck, then riding the sag
  const freezers = [];
  const FZ = [0.3, 0.5, 0.7];
  FZ.forEach((u, i) => {
    const f = new THREE.Group(), body = paint('#8a939e', { roughness: 0.35 });
    f.add(M(rbox(0.5, 0.26, 0.34, 0.02), body, { at: [0, 0.13, 0] }));
    for (let k = 0; k < 7; k++) f.add(M(rbox(0.012, 0.2, 0.3, 0.002), steel(0.25), { at: [-0.2 + k * 0.066, 0.13, 0.0] }));
    f.add(M(cyl(0.05, 0.06, 14), iron(0.4), { at: [0.15, 0.29, 0.08] }), M(cyl(0.015, 0.3, 8).rotateZ(Math.PI / 2), matte('#eef4f6', 0.6), { at: [0.0, 0.05, 0.19] }));
    f.add(M(new THREE.PlaneGeometry(0.2, 0.08), mapped(canvasTex(128, 48, (c, w, h) => { c.fillStyle = '#2f5f9e'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2efe6'; c.font = 'bold 26px Arial'; c.textAlign = 'center'; c.fillText('-16°C', w / 2, 34); }), 0.5), { at: [-0.05, 0.16, 0.171], cast: false }));
    const cable = M(cyl(0.004, 1, 4), steel(0.3), { at: [0, 0.5, 0], cast: false });
    cable.geometry.translate(0, 0.5, 0); cable.position.set(0, 0.26, 0);
    f.add(cable);
    f.userData = { u, t0: W.giant - 0.7 + i * 0.28, cable };
    g.add(f);
    freezers.push(f);
  });
  timed.push((t) => {
    for (const f of freezers) {
      const { u, t0, cable } = f.userData;
      const k = ease((t - t0) / 0.75);
      const deckY = baseY(u, t) + HH + 0.035;
      const drop = (1 - k) * 2.2;
      f.position.set(0.05, deckY + drop, Z0 - u * ML);
      f.rotation.x = slopeAt(u, t);
      cable.scale.y = Math.max(0.001, WH - (deckY + drop + 0.26) + 0.05);
      cable.visible = k < 1;
      f.userData.floats = k < 1;
    }
  });

  // ---- the people: Pyke by the model, the clerk at the desk ----
  const cast = makeCast(g, { ground: () => 0 });
  const pyke = cast.add('pyke', person(PYKE), { at: [-1.05, 0, -0.45], yaw: 0.62, face: 'stern' });
  pyke.at(-5).lookAt([0.6, 1.4, 0.9], { dur: W.sags + 5 });
  pyke.at(W.sags - 0.2).lookAt([0.35, TR_H + 0.2, 0.5], { dur: 3 }).face('worried');
  pyke.at(W.giant).lookAt([0.3, 1.8, 0.4], { dur: 1.4 });
  pyke.at(W.cost).lookAt([BX, BY, BACK], { dur: 5.6 }).face('worried');
  pyke.at(W.m25 + 0.2).gasp(0.8);
  pyke.at(W.december).lookAt([BX + 0.1, 1.0, BACK + 1.2], { dur: 3 }).face('sad');
  const clerk = cast.add('clerk', person(CLERK), { at: [BX - 0.05, 0, BACK + 0.6], yaw: 0.05, face: 'deadpan' });
  clerk.at(-5).lookAt([BX + 0.02, DT, BACK + 1.0], { dur: W.cost + 5 });
  clerk.at(W.cost - 0.2).lookAt([0.3, 1.5, 1.6], { dur: 2.5 }).face('stern');
  clerk.at(W.december - 0.6).pickUp(stamp, { hand: 'R', grip: 'point', dur: 0.4 });
  clerk.at(W.december).lookAt([BX + 0.02, DT, BACK + 1.0], { dur: 2.4 });
  clerk.at(W.dropped - 0.8).hammer([BX + 0.02, DT + 0.12, BACK + 1.0], { hand: 'R', times: [W.dropped], lift: 0.5 });
  clerk.at(W.dropped + 0.15).face('smug');
  timed.push((t) => { mark.visible = t >= W.dropped; });
  const thud = puffs(); g.add(thud.g);
  thud.burst(W.dropped, [BX + 0.02, DT + 0.03, BACK + 1.0], { count: 3, size: 0.12, spread: 0.1, life: 0.5, rise: 0.05, color: '#e6dcc6', opacity: 0.3, seed: 12 });
  timed.push((t) => thud.update(t));

  const MID = Z0 - 0.5 * ML;
  const shots = [
    { name: 'planning: the model sags, the freezers, the cost, dropped', from: CUT.planning, to: CUT.reveal, in: 'cut', mood: DULL, shadow: 9, pace: 'push',
      T: [CUT.planning, W.sags, W.freezers, W.cost + 0.3, W.m25 + 0.3, W.december, W.dropped, CUT.reveal],
      pos: [[1.7, 2.5, 3.3], [1.6, 2.4, 2.8], [1.4, 2.3, 2.2], [1.0, 2.05, 0.9], [0.8, 1.95, 0.5], [0.6, 2.05, 0.1], [0.5, 2.15, -0.3], [0.5, 2.15, -0.35]],
      look: [[-0.4, 1.05, -0.5], [-0.4, 1.05, MID - 0.1], [-0.3, 1.25, MID - 0.6], [BX, BY - 0.62, BACK], [BX, BY - 0.65, BACK], [BX + 0.05, 1.4, BACK + 0.6], [BX + 0.1, 1.15, BACK + 1.1], [BX + 0.1, 1.15, BACK + 1.1]],
      fov: [44, 44, 44, 40, 40, 42, 42, 42], focus: [4.2, 4.0, 3.6, 5.4, 5.0, 4.3, 3.8, 3.8], K: 12, band: 0.06 },
  ];
  const labels = [
    ['NEVER BUILT', { at: [0, 1.75, MID], from: W.never, to: W.sags - 0.15, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['SAGS', { at: (t) => [0.55, baseY(0.5, t) + 0.55, MID], from: W.sags, to: W.giant - 0.15, size: 0.055, icon: 'tri' }],
    ['GIANT FREEZERS', { at: [0.6, 1.9, Z0 - 0.42 * ML], from: W.freezers - 0.1, to: W.cost - 0.05, size: 0.05 }],
    ['DEC 1943', { at: [-1.75, 2.5, BACK + 0.2], from: W.december, to: W.dropped - 0.1, size: 0.05 }],
    ['DROPPED', { at: [BX + 0.55, DT + 0.3, BACK + 1.0], from: W.dropped, to: CUT.reveal - 0.02, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
void rng;
