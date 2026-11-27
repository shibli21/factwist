// 035 place: the PROMOTIONS OFFICE (flight 7), the firm hired to handle the free flights. Letters pour through a
// brass flap into a growing heap; a clerk on the phone takes complaints about paperwork and dates; the manager shrugs
// beside an almost empty ticket rack; the Hoover rep walks in and sees it: Hoover still owes the tickets.
// Local space: floor y = 0, back wall at z = -4.5, the camera stands at +z and looks toward -z. Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { envelopeTex, ticketPair, fit, seg, smooth, RED, NAVY, GOLDY, TAU } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;

export const OFFICELIGHT = {
  ...MOOD.ROOM, sunDir: dir(14, 55), sun: '#fff0d6', sunI: 2.1,
  top: '#c4b49a', hor: '#eadcc0', gnd: '#5c4a3c', glow: 0.6, disc: 0, envI: 1.0,
  haze: '#e2d2b4', hazeD: 0.007, charTint: '#fff6e6', charShadow: [0.78, 0.75, 0.8], bloom: 0.5, exposure: 0.82, sat: 1.1,
};
const ZB = -4.5;
const FLAP = [-3.6, 1.7, ZB + 0.25]; // where the letters come in
const HEAP = [-3.3, 0, -2.6];

// a beige 1990s monitor and keyboard
function computer() {
  const g = new THREE.Group(), beige = paint('#e2d9c2', { roughness: 0.4 });
  g.add(M(rbox(0.42, 0.36, 0.4, 0.05), beige, { at: [0, 0.3, 0] }), M(rbox(0.3, 0.26, 0.2, 0.05), beige, { at: [0, 0.28, -0.25] }));
  g.add(M(new THREE.PlaneGeometry(0.32, 0.25), new THREE.MeshStandardMaterial({ color: '#1f3a2a', emissive: '#3fae6a', emissiveIntensity: 0.35, roughness: 0.2 }), { at: [0, 0.31, 0.202], cast: false }));
  g.add(M(rbox(0.2, 0.08, 0.2, 0.02), beige, { at: [0, 0.05, 0] }), M(rbox(0.45, 0.03, 0.16, 0.01), beige, { at: [0, 0.015, 0.36] }));
  for (let i = 0; i < 4; i++) g.add(M(rbox(0.4, 0.008, 0.025, 0.003), matte('#a89e88', 0.6), { at: [0, 0.033, 0.3 + i * 0.033] }));
  return g;
}
function mailSack(seed) {
  const r = rng(seed);
  const g = G(M(lathe([[0.001, 0], [0.32, 0.02], [0.4, 0.3], [0.36, 0.7], [0.18, 0.86], [0.08, 0.9], [0.001, 0.9]], 18), matte('#9a8a6a', 0.95), { scale: [1, 1, 0.85] }));
  g.add(M(cyl(0.09, 0.06, 12), matte('#6a5a44', 0.9), { at: [0, 0.88, 0] }));
  const tag = M(new THREE.PlaneGeometry(0.2, 0.12), mapped(signTex(['MAIL'], { w: 128, h: 80, bg: '#fbf6ea', fg: RED, border: RED }), 0.6), { at: [0.1, 0.5, 0.36], rot: [0, 0.2, 0], cast: false });
  g.add(tag);
  g.rotation.z = (r() - 0.5) * 0.2;
  return g;
}
function whiteboard() {
  const t = canvasTex(768, 512, (c, w, h) => {
    c.fillStyle = '#f6f4ee'; c.fillRect(0, 0, w, h);
    c.textAlign = 'left'; c.textBaseline = 'middle';
    fit(c, 'FLIGHT DATES', 30, 50, 500, 52, NAVY);
    const rows = ['NEW YORK  MAR 3', 'FLORIDA  MAR 9', 'NEW YORK  APR 2', 'FLORIDA  APR 14', 'NEW YORK  MAY 1'];
    rows.forEach((r, i) => { const y = 130 + i * 72; fit(c, r, 40, y, 520, 40, '#2a2430'); c.strokeStyle = RED; c.lineWidth = 9; c.beginPath(); c.moveTo(30, y + 4); c.lineTo(40 + 20 * r.length + 40, y - 4); c.stroke(); });
    fit(c, 'FULL', 580, 200, 160, 56, RED); fit(c, 'FULL', 580, 340, 160, 56, RED);
  });
  const g = G(M(rbox(2.0, 1.35, 0.05, 0.02), steel(0.3)), M(new THREE.PlaneGeometry(1.9, 1.26), new THREE.MeshStandardMaterial({ map: t, roughness: 0.25 }), { at: [0, 0, 0.028], cast: false }));
  g.add(M(rbox(1.9, 0.05, 0.08, 0.01), steel(0.3), { at: [0, -0.7, 0.05] }));
  return g;
}
function ticketRack() {
  // pigeon holes, all empty but two
  const g = new THREE.Group(), wd = F.wood(F.OAK, 5);
  g.add(M(rbox(1.6, 1.3, 0.35, 0.02), wd, { at: [0, 0.65, 0] }));
  const hole = matte('#2a2026', 0.9);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) g.add(M(rbox(0.34, 0.34, 0.05, 0.01), hole, { at: [-0.57 + i * 0.38, 0.28 + k * 0.4, 0.16] }));
  g.add(M(new THREE.PlaneGeometry(1.4, 0.3), mapped(signTex(['TICKETS'], { w: 512, h: 110, bg: NAVY, fg: '#fbf6ea', border: GOLDY }), 0.5), { at: [0, 1.5, 0.02], cast: false }));
  g.add(M(rbox(0.08, 0.3, 0.08, 0.02), wd, { at: [-0.7, 1.45, 0] }), M(rbox(0.08, 0.3, 0.08, 0.02), wd, { at: [0.7, 1.45, 0] }));
  return g;
}

export function buildOffice() {
  const g = new THREE.Group(), timed = [];
  // ---- room ----
  const carpet = canvasTex(256, 256, (c, w, h) => { const r = rng(2); c.fillStyle = '#5f6a7a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(${60 + r() * 40},${70 + r() * 40},${90 + r() * 40},0.35)`; c.fillRect(r() * w, r() * h, 2, 2); } }, { repeat: [8, 8] });
  g.add(M(new THREE.PlaneGeometry(14, 14), mapped(carpet, 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 1.5], cast: false }));
  const wallT = mapped(canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#e4dcc6'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a8a6a'; c.fillRect(0, h * 0.7, w, h * 0.3); c.fillStyle = '#5a6a4a'; c.fillRect(0, h * 0.7, w, 6); }, { repeat: [5, 1] }), 0.9);
  g.add(M(new THREE.PlaneGeometry(14, 3.6), wallT, { at: [0, 1.8, ZB], cast: false }));
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(12, 3.6), wallT, { at: [s * 5.5, 1.8, 1.5], rot: [0, -s * Math.PI / 2, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(14, 12), matte('#f1ece2', 0.95), { at: [0, 3.6, 1.5], rot: [Math.PI / 2, 0, 0], cast: false }));
  for (const x of [-3, 0, 3]) for (const z of [-2.5, 0.8]) g.add(M(rbox(1.2, 0.05, 0.5, 0.02), glow('#fffaf0', 1.3), { at: [x, 3.56, z], cast: false }));
  g.add(M(new THREE.PlaneGeometry(4.2, 0.55), mapped(signTex(['FLIGHT PROMOTIONS'], { w: 1200, h: 150, bg: NAVY, fg: '#fbf6ea', border: GOLDY }), 0.5), { at: [0.6, 3.0, ZB + 0.02], cast: false }));
  // the letter flap: a brass plate with a hinged flap in the back wall
  const flap = new THREE.Group();
  flap.add(M(rbox(0.7, 0.3, 0.05, 0.02), brass(0.2)), M(rbox(0.56, 0.12, 0.06, 0.01), matte('#1c1b20', 0.6)));
  const lid = M(rbox(0.56, 0.12, 0.02, 0.01), brass(0.18), { at: [0, 0.06, 0.04] });
  lid.geometry = lid.geometry.clone().translate(0, -0.06, 0);
  flap.add(lid);
  flap.add(M(new THREE.PlaneGeometry(0.9, 0.3), mapped(signTex(['LETTERS'], { w: 256, h: 80, bg: null, fg: '#2a2430', border: null }), 0.6), { at: [0, 0.3, 0.02], cast: false }));
  g.add(at(flap, FLAP[0], FLAP[1], ZB + 0.03));
  // letters: each comes through the flap at its time, falls, and lands on the heap (instanced, pure function of t)
  const N = 420, r = rng(17), letters = [];
  for (let i = 0; i < N; i++) {
    const pre = i < 160; // already on the heap when we arrive
    const t0 = pre ? -1 : CUT.s7 - 0.3 + (i - 160) * 0.028;
    const a = r() * TAU, rad = Math.sqrt(r()) * (0.9 + 0.5 * Math.min(1, i / N));
    const hgt = Math.max(0, 0.9 * (1 - rad / 1.5)) * Math.min(1, 0.25 + i / N) + r() * 0.05;
    letters.push({ t0, land: [HEAP[0] + Math.cos(a) * rad * 1.2, 0.01 + hgt, HEAP[2] + Math.sin(a) * rad * 0.9], ry: r() * TAU, rx: (r() - 0.5) * 0.5, rz: (r() - 0.5) * 0.5, v: [0.6 + r() * 0.8, (r() - 0.5) * 0.5], k: i % 4 });
  }
  const lgeo = new THREE.BoxGeometry(0.24, 0.006, 0.15);
  const ims = [0, 1, 2, 3].map((k) => {
    const im = new THREE.InstancedMesh(lgeo, [matte('#e9e0cc'), matte('#e9e0cc'), mapped(envelopeTex(k), 0.8), matte('#e2d8c2'), matte('#e9e0cc'), matte('#e9e0cc')], N);
    im.castShadow = im.receiveShadow = true;
    im.frustumCulled = false;
    g.add(im);
    return im;
  });
  const o3 = new THREE.Object3D(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  timed.push((t) => {
    if (t < CUT.s7 - 0.5 || t > CUT.s8 + 0.5) return;
    const counts = [0, 0, 0, 0];
    for (const L of letters) {
      const im = ims[L.k], idx = counts[L.k]++;
      const s = t - L.t0;
      if (s < 0) { im.setMatrixAt(idx, zero); continue; }
      const T = 0.55;
      if (s < T) {
        const u = s / T;
        o3.position.set(FLAP[0] + (L.land[0] - FLAP[0]) * u, FLAP[1] + (L.land[1] - FLAP[1]) * u + 1.2 * u * (1 - u) * 0.4 - 0.0, FLAP[2] + 0.1 + (L.land[2] - FLAP[2] - 0.1) * u);
        o3.rotation.set(L.rx + s * 8, L.ry + s * 5, L.rz + s * 6);
      } else { o3.position.set(...L.land); o3.rotation.set(L.rx, L.ry, L.rz); }
      o3.scale.setScalar(1);
      o3.updateMatrix();
      im.setMatrixAt(idx, o3.matrix);
    }
    ims.forEach((im) => { im.instanceMatrix.needsUpdate = true; });
    const busy = t > CUT.s7 - 0.3;
    lid.rotation.x = busy ? -0.9 - 0.25 * Math.abs(Math.sin(t * 17)) : 0;
  });
  g.add(at(mailSack(1), -4.6, 0, -3.4, 0.4), at(mailSack(2), -4.7, 0, -2.4, -0.3), at(mailSack(3), -4.2, 0, -1.4, 0.8));
  // two desks with computers, phones, paper and full in-trays; chairs
  const deskA = G(at(F.desk({ w: 1.7, d: 0.85, base: F.OAK, leather: '#3f5a4c' }), 0, 0, 0), at(computer(), -0.4, 0.85, -0.1, 0.2), at(F.tray('IN', 3), 0.45, 0.85, 0.1, -0.1), at(F.paperStack({ seed: 4, h: 0.16 }), 0.55, 0.9, -0.2, 0.3), at(F.cup('#c44140'), 0.1, 0.85, 0.25));
  g.add(at(deskA, -0.9, 0, -1.6));
  const deskB = G(at(F.desk({ w: 1.7, d: 0.85, base: F.OAK, leather: '#5a3a3a', seed: 6 }), 0, 0, 0), at(computer(), 0.4, 0.85, -0.1, -0.2), at(F.paperStack({ seed: 8, h: 0.22 }), -0.5, 0.85, 0.0, -0.2), at(F.paperStack({ seed: 9, h: 0.12 }), -0.2, 0.85, 0.2, 0.4), at(F.calculator(), 0.0, 0.85, 0.25, 0.1));
  g.add(at(deskB, 1.7, 0, -1.9));
  const phoneA = F.telephone();
  g.add(at(phoneA, -0.95, 0.85, -1.3, 0.3));
  // filing cabinets, a whiteboard of dates, a calendar, a clock, a window with blinds, a plant, a water cooler
  for (let i = 0; i < 3; i++) g.add(at(F.filingCabinet({ color: '#6a7a62', seed: i + 2 }), -1.8 + i * 0.6, 0, ZB + 0.35));
  for (let i = 0; i < 3; i++) g.add(at(F.paperStack({ seed: 20 + i, h: 0.12 + i * 0.05 }), -1.8 + i * 0.6, 1.4, ZB + 0.35, i * 0.4));
  g.add(at(whiteboard(), 2.4, 1.9, ZB + 0.05));
  const calT = canvasTex(256, 320, (c, w, h) => { c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, w, h); c.fillStyle = RED; c.fillRect(0, 0, w, 70); c.textAlign = 'center'; c.textBaseline = 'middle'; fit(c, '1993', w / 2, 36, w - 30, 46, '#fbf6ea'); c.strokeStyle = 'rgba(42,36,48,0.4)'; c.lineWidth = 2; for (let i = 0; i < 7; i++) for (let k = 0; k < 5; k++) c.strokeRect(10 + i * 34, 90 + k * 44, 34, 44); c.strokeStyle = RED; c.lineWidth = 5; for (const [i, k] of [[2, 1], [4, 2], [1, 3], [5, 3]]) { c.beginPath(); c.arc(27 + i * 34, 112 + k * 44, 15, 0, TAU); c.stroke(); } });
  g.add(M(new THREE.PlaneGeometry(0.55, 0.7), mapped(calT, 0.7), { at: [-0.4, 2.2, ZB + 0.02], cast: false }));
  g.add(at(F.wallClock(0.28), -1.3, 2.8, ZB + 0.02));
  g.add(at(F.sashWindow({ w: 1.6, sill: 1.0, top: 2.7, blind: 2.2, curtain: '#3f5a4c' }), 5.45, 0, -1.2, -Math.PI / 2));
  g.add(at(G(M(lathe([[0.001, 0], [0.2, 0], [0.24, 0.4], [0.001, 0.4]], 18), paint('#c8323a')), ...[0, 1, 2, 3, 4].map((i) => M(new THREE.SphereGeometry(0.18, 10, 8), matte(['#4f7a3e', '#3f6a34'][i % 2], 0.8), { at: [Math.cos(i * 1.3) * 0.14, 0.55 + (i % 3) * 0.16, Math.sin(i * 1.3) * 0.14] }))), 4.8, 0, ZB + 0.6));
  const cooler = G(M(rbox(0.4, 1.0, 0.4, 0.04), paint('#e9e4d8'), { at: [0, 0.5, 0] }), M(cyl(0.16, 0.42, 20), glass('#9fd0ee', 0.5), { at: [0, 1.25, 0] }), M(cyl(0.03, 0.05, 10), paint('#1981a0'), { at: [0, 0.75, 0.21], rot: [Math.PI / 2, 0, 0] }));
  g.add(at(cooler, 4.7, 0, -2.6));
  const rack = ticketRack();
  g.add(at(rack, 3.7, 0, -3.7, -0.35));
  const last = ticketPair({ s: 0.9, inked: false });
  last.rotation.set(-1.2, 0, 0.1);
  last.position.set(-0.19, 0.7, 0.2);
  rack.add(last);
  g.add(at(F.swivelChair({ pad: '#3f5a4c' }), -0.9, 0, -2.45, Math.PI), at(F.sideChair(), 1.2, 0, -0.6, 2.4));
  g.add(at(F.wasteBasket({ seed: 2 }), 0.4, 0, -1.0), at(F.coatStand({ coat: '#26365e' }), 5.0, 0, 0.6));

  // ---- people ----
  const cast = makeCast(g);
  const CLERK = { costume: { kind: 'plain', color: '#c8a24a' }, hair: 'side', hairColor: '#2b2420', glasses: true };
  const CLERK2 = { costume: { kind: 'dress', color: '#2f7d6a', cardigan: '#e9e4d8' }, hair: 'bun', hairColor: '#5b3a26' };
  const BOSS = { costume: { kind: 'suit', jacket: '#6a5a4a', tie: '#f2b83a' }, hair: 'short', hairColor: '#8a8478', moustache: true };
  const REP = { costume: { kind: 'suit', jacket: '#26365e', tie: RED }, hair: 'side', hairColor: '#7a7470', glasses: true };
  const clerk = cast.add('clerk', makeStickman(CLERK), { at: [-0.9, 0, -2.3], yaw: 0.15, face: 'worried' });
  clerk.at(-1).sit({ seat: 0.5 });
  const handset = G(M(cyl(0.018, 0.2, 8), paint('#16151a', { roughness: 0.2 }), { rot: [0, 0, Math.PI / 2] }));
  ink(handset.children[0], 0.006);
  g.add(handset);
  clerk.at(-1).hold(handset, { hand: 'R', carry: [0.72, 0.62, 0.12], grip: { pos: [0, 0.02, 0], rot: [0.3, 0, 1.2] } });
  clerk.at(CUT.s7).lookAt([-0.6, 1.4, 6], { dur: 20 });
  clerk.at(W.complaints - 0.2).says(1.2).after(1.4).says(0.6);
  clerk.at(W.paperwork - 0.3).write([-0.75, 0.88, -1.6], { hand: 'L', dur: 1.2 });
  clerk.at(W.dates - 0.2).shakeHead(2);
  const clerk2 = cast.add('clerk2', makeStickman(CLERK2), { at: [-2.4, 0, -1.6], yaw: 0.5, face: 'shock' });
  const letter = G(M(new THREE.PlaneGeometry(0.24, 0.15), new THREE.MeshStandardMaterial({ map: envelopeTex(2), side: THREE.DoubleSide, roughness: 0.8 }), { cast: false }));
  ink(letter.children[0], 0.005);
  g.add(letter);
  clerk2.at(-1).hold(letter, { hand: 'L', carry: [0.5, -0.1, 0.62], grip: { pos: [0, 0.06, 0.03], rot: [0, 0, 0] } });
  clerk2.at(CUT.s7).lookAt([-3.4, 1.0, -2.8], { dur: 1.3 }).after(1.3).lookAt([-0.4, 1.6, 6], { dur: 2.5 });
  clerk2.at(W.asking - 0.2).point([-3.5, 1.4, -3.6], { hand: 'R', hold: 1.0 });
  clerk2.at(W.where - 0.1).says(0.9);
  const boss = cast.add('boss', makeStickman(BOSS), { at: [2.75, 0, -2.8], yaw: -0.25, face: 'worried' });
  boss.at(CUT.s7).lookAt([3.6, 1.0, -3.6], { dur: 5.5 });
  boss.at(W.couldnt - 0.3).lookAt([1.8, 1.6, 6], { dur: 2.5 }).shrug(1.2, { face: 'worried' });
  boss.at(W.hired - 0.2).point([3.7, 1.0, -3.5], { hand: 'R', hold: 0.9 });
  boss.at(W.owed - 0.2).lookAt(() => cast.get('rep'), { dur: 1.2 });
  const rep = cast.add('rep', makeStickman(REP), { at: [5.0, 0, 2.8], yaw: Math.PI, face: 'calm' });
  rep.at(W.promotion - 1.0).walkTo([4.25, 0, -2.2], { speed: 1.5, yaw: -0.75 });
  rep.at(W.owed - 0.35).gasp(1.0).lookAt([3.7, 1.0, -3.6], { dur: 0.8 });
  rep.at(W.owed + 0.5).lookAt([2.5, 1.6, 6], { dur: 1.2 }).face('worried');

  const stars = glint([{ at: [FLAP[0], FLAP[1], FLAP[2] + 0.05], size: 0.4, t0: CUT.s7 + 0.3, every: 2.1 }, { at: [3.55, 0.75, -3.45], size: 0.3, t0: W.tickets2 - 0.4 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [
    { name: 'office: letters pour in; complaints about paperwork and dates; the firms cannot fulfil; Hoover owes', from: CUT.s7, to: CUT.s8, in: 'whip', dir: 1, mood: OFFICELIGHT, shadow: 12,
      T: [CUT.s7, W.where, W.paperwork, W.couldnt, W.owed, CUT.s8],
      pos: [[-2.6, 1.9, 2.4], [-2.3, 1.8, 2.6], [-0.7, 1.7, 2.6], [2.2, 1.75, 2.4], [3.7, 1.7, 2.4], [3.8, 1.75, 2.7]],
      look: [[-3.3, 0.9, -2.8], [-2.9, 1.0, -2.4], [-0.6, 1.2, -2.1], [3.0, 1.2, -2.9], [4.05, 1.25, -2.6], [4.05, 1.25, -2.7]],
      fov: [34, 34, 33, 33, 33, 33], focus: [5.4, 5.2, 4.7, 5.3, 4.9, 5.2], K: 70, band: 0.05 },
  ];
  const labels = [
    ['WHERE ARE THE FLIGHTS?', { at: [-3.0, 2.1, -2.4], from: W.where - 0.1, to: W.complaints - 0.1, size: 0.042 }],
    ['PAPERWORK', { at: [-1.5, 2.1, -1.8], from: W.paperwork, to: W.companies, size: 0.048 }],
    ['DATES', { at: [1.7, 2.8, ZB + 0.3], from: W.dates, to: W.companies + 0.3, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ["CAN'T FULFIL", { at: [3.2, 2.3, -3.2], from: W.fulfil, to: W.owed - 0.15, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['HOOVER OWES THE TICKETS', { at: [3.9, 2.35, -2.8], from: W.owed, to: CUT.s8 - 0.05, size: 0.04, rim: '#ffb35a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) { for (const f of timed) f(t); cast.update(t); },
  };
}
