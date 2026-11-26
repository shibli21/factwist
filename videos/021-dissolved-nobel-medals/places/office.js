// 021 place: Niels Bohr's OFFICE at the institute, April 1940. ONE flight (CUT.s3):
//   the two medal cases on the desk; Bohr lifts Laue's medal (sending gold out of Germany was a serious offence)
//   and turns it: the name is engraved on the back; Hevesy by the window, trowel in hand, wants to bury it in the
//   garden; Bohr shakes his head: it could be dug up.
// Local space: floor y = 0, back wall (window onto the garden) at z = ZB, cameras at +z. A pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng } from '@kit/toy/parts.js';
import { glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeMedal, medalCase, BOHR, HEVESY, TAU, seg, sm, lerp } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const OFFICE = {
  ...MOOD.ROOM, sunDir: dir(-30, 40), sun: '#ffe6c0', sunI: 2.6,
  top: '#a88868', hor: '#ecd4ac', gnd: '#5c4636', glow: 0.8, disc: 0, envI: 0.9,
  haze: '#d6b48c', hazeD: 0.01, charTint: '#fff4de', charShadow: [0.8, 0.76, 0.78], bloom: 0.55, exposure: 0.95, sat: 1.08,
};
const X0 = -3.2, X1 = 3.4, ZB = -2.6, H = 3.3, WT = 0.24;
const WIN = { x: 1.75, w: 1.6, sill: 0.85, top: 2.85 };
const DESK = { x: -0.3, z: -0.95, h: 0.8 };
const BOHR_AT = [-0.3, 0, -1.75], HEV_AT = [1.1, 0, -1.6];
const CASES = [[-0.62, -0.78], [-0.12, -0.74]];
const LIFT = W.gold1 - 0.1, TURN = W.lauesName - 0.1; // Bohr lifts Laue's medal; he turns it to show the back

function chalk(c, w, h) {
  c.fillStyle = 'rgba(236,240,226,0.9)'; c.strokeStyle = 'rgba(236,240,226,0.9)'; c.lineCap = 'round'; c.textBaseline = 'middle';
  const write = (t, x, y, s, col) => { c.font = `${s}px ${F.CHALK}`; c.fillStyle = col || 'rgba(236,240,226,0.9)'; c.fillText(t, x, y); };
  write('E = hν', 60, h * 0.18, 84);
  write('λ = h / p', 60, h * 0.4, 70, 'rgba(240,214,122,0.92)');
  write('ΔE = E₂ − E₁', 60, h * 0.62, 62);
  c.lineWidth = 5;
  for (let i = 1; i <= 4; i++) { c.beginPath(); c.arc(w * 0.76, h * 0.5, i * 46, 0, TAU); c.stroke(); }
  c.fillStyle = 'rgba(231,161,168,0.95)'; c.beginPath(); c.arc(w * 0.76, h * 0.5, 16, 0, TAU); c.fill();
  c.fillStyle = 'rgba(236,240,226,0.95)'; c.beginPath(); c.arc(w * 0.76 + 92, h * 0.5 - 4, 10, 0, TAU); c.fill();
}
function garden(g) {
  // what the window shows: a lawn, a flowerbed with fresh earth, a hedge, two trees and the sky (lit by the same sun)
  const r = rng(12);
  g.add(M(new THREE.PlaneGeometry(40, 30), matte('#76944e', 0.9), { rot: [-Math.PI / 2, 0, 0], at: [WIN.x, -0.05, ZB - 15], cast: false }));
  g.add(M(new THREE.PlaneGeometry(4, 1.5), matte('#5a4030', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [WIN.x + 0.3, -0.03, ZB - 4.5], cast: false }));
  for (let i = 0; i < 18; i++) g.add(M(new THREE.SphereGeometry(0.1 + r() * 0.06, 8, 6), matte(['#e2593a', '#f0c84a', '#e7a1a8', '#ffffff'][i % 4], 0.7), { at: [WIN.x - 1.5 + r() * 3.6, 0.15, ZB - 3.9 - r() * 1.2], cast: false }));
  g.add(M(rbox(16, 1.4, 1.0, 0.4), matte('#4f6f3c', 0.85), { at: [WIN.x, 0.7, ZB - 9], cast: false }));
  for (const [tx, tz] of [[WIN.x - 3, ZB - 12], [WIN.x + 4, ZB - 14]]) { const t = G(M(cyl(0.22, 4, 8), matte('#6a5442', 0.8), { at: [0, 2, 0], cast: false })); for (let k = 0; k < 6; k++) t.add(M(new THREE.SphereGeometry(1.5 + r() * 0.6, 12, 9), matte(['#6f8a4a', '#7d9a4e', '#5d7a44'][k % 3], 0.85), { at: [(r() - 0.5) * 2.4, 4.4 + r() * 1.8, (r() - 0.5) * 1.6], cast: false })); at(t, tx, 0, tz); g.add(t); }
  // a spade stuck in the flowerbed
  g.add(at(G(M(cyl(0.025, 1.0, 8), matte('#a8794a', 0.7), { at: [0, 0.5, 0], cast: false }), M(rbox(0.22, 0.28, 0.02, 0.01), steel(0.3), { at: [0, -0.05, 0], cast: false })), WIN.x + 1.1, 0, ZB - 4.3, 0.4));
  const sky = M(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fb8d6'); gr.addColorStop(1, '#f2dcb4'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }), fog: false }), { at: [WIN.x, 10, ZB - 22], cast: false });
  g.add(sky);
}

export function buildOffice() {
  const g = new THREE.Group(), timed = [];
  const plaster = matte('#b4a98e', 0.92), box = (x0, x1, y0, y1, z0, z1, mat) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  // floor, walls (a hole for the window), panelling, picture rail
  const fl = F.parquetTex('#9a6438', 7).clone(); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(5, 5); fl.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(X1 - X0, 8), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.14 }), { rot: [-Math.PI / 2, 0, 0], at: [(X0 + X1) / 2, 0, 1.4], cast: false }));
  const wx0 = WIN.x - WIN.w / 2, wx1 = WIN.x + WIN.w / 2;
  g.add(box(X0 - WT, wx0, 0, H, ZB - WT, ZB, plaster), box(wx1, X1 + WT, 0, H, ZB - WT, ZB, plaster), box(wx0, wx1, 0, WIN.sill, ZB - WT, ZB, plaster), box(wx0, wx1, WIN.top, H, ZB - WT, ZB, plaster));
  g.add(box(X0 - WT, X0, 0, H, ZB, 5, plaster), box(X1, X1 + WT, 0, H, ZB, 5, plaster));
  const wd = F.wood('#70442a', 201);
  g.add(box(X0, X1, 0, 1.0, ZB, ZB + 0.03, wd), box(X0, X1, 0.98, 1.04, ZB, ZB + 0.06, F.wood('#5c3722', 202)), box(X0, X1, 2.78, 2.82, ZB, ZB + 0.04, F.wood('#5c3722', 203)));
  for (const s of [X0, X1 - 0.03]) g.add(box(s, s + 0.03, 0, 1.0, ZB, 5, wd));
  const win = F.sashWindow({ w: WIN.w, sill: WIN.sill, top: WIN.top, blind: WIN.top - 0.3, wall: WT });
  win.position.set(WIN.x, 0, ZB);
  g.add(win);
  garden(g);
  g.add(at(F.radiator({ w: 1.3 }), WIN.x, 0, ZB + 0.12));

  // ---- the desk and what is on it ----
  const desk = F.desk({ w: 1.9, d: 0.95, h: DESK.h });
  desk.position.set(DESK.x, 0, DESK.z);
  g.add(desk);
  const onDesk = (o, x, z, ry = 0) => { o.position.set(x, DESK.h, z); o.rotation.y = ry; g.add(o); return o; };
  onDesk(F.bankersLamp(), -1.0, -1.25, 0.5);
  onDesk(F.telephone(), 0.45, -1.2, -0.4);
  onDesk(F.paperStack({ w: 0.3, d: 0.4, h: 0.12, seed: 5 }), 0.45, -0.75, -0.2);
  onDesk(F.inkwell(), -0.35, -1.25, 0.2);
  onDesk(F.cup(), 0.2, -0.62, 0.8);
  onDesk(F.tray('IN', 2), -1.05, -0.72, 0.15);
  const cases = [medalCase('#7a2a2e'), medalCase('#2a3a5a')];
  cases.forEach((c, i) => onDesk(c, CASES[i][0], CASES[i][1], i ? -0.1 : 0.12));
  const laue = makeMedal({ name: 'M. VON LAUE' }), franck = makeMedal({ name: 'J. FRANCK' });
  g.add(laue);
  franck.rotation.x = -Math.PI / 2 + 0.3; franck.position.copy(cases[1].userData.bed).add(new THREE.Vector3(0, 0.012, 0)); cases[1].add(franck);
  const chair = F.swivelChair({ seat: 0.55 }); chair.position.set(-0.3, 0, -2.15); chair.rotation.y = 0.1; g.add(chair);
  const vchair = F.sideChair(); vchair.position.set(0.95, 0, 0.1); vchair.rotation.y = Math.PI - 0.4; g.add(vchair);

  // ---- round the room ----
  const bc = F.bookcase({ w: 1.9, h: 2.4, d: 0.36, shelves: 5, seed: 9 }); bc.position.set(-1.9, 0, ZB + 0.2); g.add(bc);
  const bb = F.blackboard({ w: 1.5, h: 1.05, draw: chalk }); bb.position.set(X0, 1.75, -0.6); bb.rotation.y = Math.PI / 2; g.add(bb);
  const clock = F.wallClock(0.22); clock.position.set(0.25, 2.45, ZB); g.add(clock);
  g.add(at(F.framed(0.6, 0.45, (c, w, h) => { c.fillStyle = '#d9e3df'; c.fillRect(0, 0, w, h); c.fillStyle = '#5f8ea6'; c.fillRect(0, h * 0.6, w, h * 0.4); c.fillStyle = '#6fa58e'; c.beginPath(); c.moveTo(w * 0.5, h * 0.12); c.lineTo(w * 0.58, h * 0.6); c.lineTo(w * 0.42, h * 0.6); c.fill(); }, { gilt: true }), 0.25, 1.75, ZB));
  const globe = F.globe(); globe.position.set(2.6, 0, -1.4); g.add(globe);
  const fc = F.filingCabinet({ seed: 5 }); fc.position.set(2.95, 0, ZB + 0.33); g.add(fc);
  const cs = F.coatStand({ coat: '#5a4c40', scarf: '#a3322e', hat: '#3a3036' }); cs.position.set(-2.7, 0, 0.9); g.add(cs);
  g.add(at(F.rug(3.4, 2.2, { seed: 5 }), 0.2, 0, -0.5, 0), at(F.wasteBasket({ seed: 3 }), 0.75, 0, -1.9, 0.3));
  const pend = F.pendant({ drop: 0.8 }); pend.position.set(0, H, -0.2); g.add(pend);
  const pl = new THREE.PointLight('#ffdcae', 4.5, 8, 2); pl.position.set(0, H - 0.85, -0.2); g.add(pl);
  // the garden trowel Hevesy holds
  const trowel = G(ink(M(cyl(0.02, 0.14, 8), matte('#a8794a', 0.7), { at: [0, 0.07, 0] }), 0.008), ink(M(rbox(0.09, 0.16, 0.015, 0.02), steel(0.3), { at: [0, 0.22, 0] }), 0.008));
  g.add(trowel);

  // ---- the people ----
  const cast = makeCast(g);
  const bohr = cast.add('bohr', makeStickman(BOHR), { at: BOHR_AT, yaw: 0, face: 'worried' });
  const hev = cast.add('hevesy', makeStickman(HEVESY), { at: HEV_AT, yaw: -0.55, face: 'calm' });
  // Laue's medal: in its case, lifted to Bohr's chest, then turned to show the back (a pure function of t)
  const bed = new THREE.Vector3(...[CASES[0][0], DESK.h + 0.064, CASES[0][1]]), HELD = new THREE.Vector3(-0.44, 1.02, -1.08);
  function laueAt(t) {
    const k = sm(seg(t, LIFT, LIFT + 0.55));
    laue.position.copy(bed).lerp(HELD, k);
    laue.position.y += Math.sin(Math.PI * k) * 0.05;
    const turn = sm(seg(t, TURN, TURN + 0.45));
    laue.rotation.set(lerp(-Math.PI / 2 + 0.3, 0.1, k), Math.PI * turn + 0.15 * (1 - turn) * k, 0);
  }
  timed.push(laueAt);
  const laueGrip = (t) => { laueAt(t); return [laue.position.x - 0.03, laue.position.y + 0.07, laue.position.z + 0.02]; };
  bohr.at(LIFT - 0.3).reach(laueGrip, { hand: 'R', hold: CUT.s4 - LIFT + 1, grip: false }).lookAt(() => [laue.position.x, laue.position.y, laue.position.z], { dur: W.hevesy - LIFT + 0.3 });
  bohr.at(W.offence - 0.2).face('worried');
  bohr.at(W.hevesy + 0.2).lookAt(hev, { dur: 2.6 }).face('calm');
  bohr.at(W.bohr - 0.1).lookAt([0.2, 1.4, 3], { dur: 2.2 }).shakeHead(3).face('worried');
  bohr.at(W.bohr + 0.2).says(1.5);
  // Hevesy: trowel in hand; on "bury" he points it at the garden, then turns back to Bohr
  cast.attach(trowel, -10, hev.actor.sockets.handR, { pos: [0, -0.02, 0.03], rot: [1.2, 0, 0] });
  hev.at(-10).carry({ hand: 'R', carry: [0.4, -0.3, 0.5] });
  hev.at(-1).lookAt(bohr, { dur: W.hevesy - CUT.s3 + 1 });
  hev.at(W.hevesy - 0.1).lookAt([1.0, 1.4, 3], { dur: 1.2 }).face('smug');
  hev.at(W.wanted).point([WIN.x + 0.3, 0.5, ZB - 4.5], { hand: 'L', hold: 1.4 }).lookAt([WIN.x, 1.2, ZB], { dur: 1.2 });
  hev.at(W.wanted).says(1.2);
  hev.at(W.bohr).lookAt(bohr, { dur: 3 }).face('deadpan');

  const stars = glint([{ at: () => [laue.position.x + 0.03, laue.position.y + 0.03, laue.position.z + 0.02], size: 0.14, t0: W.engraved - 0.1, dur: 0.4 }, { at: () => [laue.position.x - 0.02, laue.position.y - 0.02, laue.position.z + 0.02], size: 0.1, t0: LIFT + 0.6, dur: 0.35 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [{
    name: 'office: the cases, a serious offence, the engraved name, Hevesy wants to bury it, Bohr says no', from: CUT.s3, to: CUT.s4, in: 'cut', mood: OFFICE, shadow: 7, band: 0.04,
    T: [CUT.s3, LIFT + 0.6, W.offence, TURN + 0.5, W.medal + 0.1, W.hevesy + 0.1, W.bury, W.bohr + 0.3, W.dugUp, CUT.s4],
    pos: [[-0.6, 1.9, 2.0], [-0.5, 1.75, 1.8], [-0.43, 1.45, 0.9], [-0.44, 1.18, 0.42], [-0.42, 1.2, 0.5], [0.6, 1.75, 2.4], [1.0, 1.7, 2.1], [0.45, 1.85, 3.3], [0.4, 1.85, 3.15], [0.38, 1.85, 3.05]],
    look: [[-0.4, 1.0, -0.9], [-0.42, 1.05, -1.1], [-0.44, 1.04, -1.08], [-0.44, 1.03, -1.08], [-0.44, 1.03, -1.08], [0.9, 1.2, -1.55], [1.05, 1.2, -1.6], [0.4, 1.15, -1.6], [0.38, 1.15, -1.6], [0.38, 1.15, -1.6]],
    fov: [34, 34, 30, 15, 15, 33, 33, 34, 34, 34], focus: [3.2, 3.0, 2.05, 1.5, 1.58, 4.15, 3.75, 4.95, 4.8, 4.7], K: [45, 45, 40, 30, 30, 45, 45, 40, 40, 40],
  }];
  const labels = [
    ['SERIOUS OFFENCE', { at: [-0.3, 1.8, -1.4], from: W.offence, to: TURN + 0.1, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['GEORGE DE HEVESY', { at: [HEV_AT[0], 2.05, HEV_AT[2] + 0.3], from: W.george, to: W.bohr - 0.2, size: 0.046 }],
    ['COULD BE DUG UP', { at: [0.4, 2.15, -1.2], from: W.dugUp - 0.05, to: CUT.s4 - 0.02, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
  ];
  function update(t) {
    for (const f of timed) f(t);
    cast.update(t);
  }
  return { g, update, shots, labels };
}
