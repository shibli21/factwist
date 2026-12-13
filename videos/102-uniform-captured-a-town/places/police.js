// 102 place: the Berlin police office, cold grey-blue, a ticking clock. "No address meant no job. No job meant no
// papers. And no papers got him thrown out of Berlin." The clerk slams a rubber stamp onto Voigt's form on each
// "no" (NO ADDRESS, NO JOB, NO PAPERS) and a last big one on "thrown out" (EXPELLED FROM BERLIN); Voigt, cap in hand
// beside the desk, gets the shock gag. One push from the clerk's desk into the form.
//
// Local space: floor y = 0; the desk at the origin, its top at 0.8; the clerk behind it at z = -0.75 facing +z;
// Voigt at its left end; the back wall at z = -2.6.
import * as THREE from 'three';
import { paint, matte, mapped, metal, glow, canvasTex } from '@kit/toy/mat.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { M, G, at, rbox, cyl, signTex } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { LOOK, plasterTex, inked, signBoard } from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const OFFICE = { ...sunAt(MOOD.R_COLD, 22, 44), sunI: 2.1, top: '#36569a', hor: '#a6c8e6', sat: 1.32 };
const TOP = 0.8, BZ = -2.6;
const FORM = [-0.2, TOP + 0.004, -0.18]; // the form's centre on the desk
const FW = 0.36, FD = 0.44; // its size (the drawing is stretched a little wide: bigger stamps)
const ROW = (y) => FD * (y / 800 - 0.5); // a line of the form's drawing (800 high) -> z on the desk, from the centre

function formTex() {
  return canvasTex(512, 800, (c, w, h) => {
    c.fillStyle = '#f4eedc'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#26202a'; c.textAlign = 'center';
    c.font = '900 40px "Arial Black", sans-serif'; c.fillText('POLICE BERLIN', w / 2, 62);
    c.font = '700 26px Arial, sans-serif'; c.fillText('RESIDENCE FORM  No. 1906', w / 2, 98);
    c.fillRect(30, 112, w - 60, 4);
    c.textAlign = 'left'; c.font = '700 24px Arial, sans-serif';
    c.fillText('NAME:  W. VOIGT, SHOEMAKER', 40, 148);
    c.strokeStyle = '#26202a'; c.lineWidth = 3;
    c.strokeRect(30, 166, w - 60, 212); c.font = '700 22px Arial, sans-serif'; c.fillText('DECISION', 44, 192);
    ['ADDRESS', 'JOB', 'PAPERS'].forEach((s, i) => { const y = 392 + i * 124; c.strokeRect(30, y, w - 60, 112); c.fillText(s, 44, y + 26); });
    c.strokeRect(14, 14, w - 28, h - 28);
  });
}
// a rubber-stamp print: red letters in a red frame on a clear ground
function printTex(lines, tilt = -0.08, ph = 200) {
  return canvasTex(512, ph, (c, w, h) => {
    c.translate(w / 2, h / 2); c.rotate(tilt);
    c.strokeStyle = 'rgba(200,30,40,0.9)'; c.lineWidth = 12; c.strokeRect(-w * 0.45, -h * 0.4, w * 0.9, h * 0.8);
    c.fillStyle = 'rgba(200,30,40,0.92)'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const n = lines.length;
    lines.forEach((s, i) => { c.font = `900 ${n > 1 ? 54 : 78}px "Arial Black", sans-serif`; c.fillText(s, 0, (i - (n - 1) / 2) * 62); });
  }, { srgb: true });
}

export function buildPolice() {
  const g = new THREE.Group();
  // ---- the room ----
  g.add(M(new THREE.PlaneGeometry(12, 10), mapped(F.parquetTex('#6a5a4a', 4), 0.6), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  const wall = mapped(plasterTex('#7c90ae', 6, [3, 1]), 0.9);
  g.add(M(new THREE.PlaneGeometry(12, 4), wall, { at: [0, 2, BZ] }));
  g.add(M(new THREE.PlaneGeometry(12, 1.0), matte('#3e4c66', 0.7), { at: [0, 0.5, BZ + 0.01] })); // dado
  g.add(M(new THREE.PlaneGeometry(8, 4), wall, { at: [-3.2, 2, 1.2], rot: [0, Math.PI / 2, 0] }));
  g.add(M(new THREE.PlaneGeometry(8, 4), wall, { at: [3.2, 2, 1.2], rot: [0, -Math.PI / 2, 0] }));
  g.add(M(new THREE.PlaneGeometry(12, 8), matte('#d6dce6'), { at: [0, 4, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  // the back wall: pigeonholes stuffed with forms, a big clock, a wanted poster, a map of Berlin, a window
  const holes = new THREE.Group(), hw = F.wood('#5a4a3a', 8);
  holes.add(inked(M(rbox(1.6, 1.4, 0.36, 0.02), hw, { at: [0, 0.7, 0] })));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) {
    holes.add(M(rbox(0.28, 0.26, 0.05, 0.01), matte('#2a2228'), { at: [-0.6 + j * 0.3, 0.2 + i * 0.32, 0.17] }));
    holes.add(M(rbox(0.24, 0.05 + ((i + j) % 3) * 0.03, 0.2, 0.005), matte(['#f2ecdc', '#e8dcc0', '#dfe6ee'][(i * 2 + j) % 3]), { at: [-0.6 + j * 0.3, 0.12 + i * 0.32, 0.12] }));
  }
  at(holes, -1.6, 1.0, BZ + 0.2);
  g.add(holes);
  const clock = F.wallClock(0.3); at(clock, 0.35, 2.75, BZ + 0.02); g.add(clock);
  g.add(at(signBoard(['WANTED', 'REWARD 100 M'], 0.5, 0.42, { bg: '#f0e2b8', fg: '#7a1a1a' }), 1.25, 1.9, BZ + 0.03));
  const map = F.framed(1.0, 0.7, (c, w, h) => { c.fillStyle = '#e8dfc4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a6a9a'; c.lineWidth = 10; c.beginPath(); c.moveTo(0, h * 0.6); c.bezierCurveTo(w * 0.3, h * 0.4, w * 0.6, h * 0.8, w, h * 0.5); c.stroke(); c.fillStyle = '#26202a'; c.font = `900 ${h * 0.16}px "Arial Black", sans-serif`; c.textAlign = 'center'; c.fillText('BERLIN', w / 2, h * 0.3); }, { seed: 3 });
  at(map, 2.3, 2.0, BZ + 0.03); g.add(map);
  const win = F.sashWindow({ w: 1.2, sill: 1.1, top: 2.9, blind: 2.6, wall: 0.2, color: '#d6dce6', curtain: '#3a4a6a' });
  at(win, -2.7, 0, BZ); g.add(win);
  const sky = M(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ color: '#9ab8dc', fog: false }), { at: [-2.7, 2.0, BZ - 0.6], cast: false });
  sky.userData.floats = true;
  g.add(sky);
  // a coat stand with a spiked helmet on it, filing cabinets, a radiator, a waste basket, a bench for the waiting
  const cs = F.coatStand({ coat: '#2a3550', scarf: '#c8262e', hat: '#17151b' }); at(cs, 2.6, 0, -1.6); g.add(cs);
  for (const [x, c] of [[-2.7, '#566b7c'], [-2.1, '#4e6274']]) { const fc = F.filingCabinet({ color: c, seed: 3 }); at(fc, x, 0, -1.9, 0.5); g.add(fc); }
  const rad = F.radiator({ color: '#c6ccd6' }); at(rad, 1.3, 0, BZ + 0.12); g.add(rad);
  const wb = F.wasteBasket({ color: '#3f4a5c' }); at(wb, 0.95, 0, -0.6); g.add(wb);
  // ---- the desk: the hero prop, with the form, the ink pad, the stamp rack, a bell, a lamp, files ----
  const desk = F.desk({ w: 1.7, d: 0.8, h: TOP, base: '#4a3a2e', leather: '#2c3a4e', seed: 6 });
  g.add(desk);
  const form = F.card(formTex(), FW, FD, { flat: true, rough: 0.8 });
  form.position.set(...FORM);
  form.rotation.z = 0.04;
  g.add(form);
  const prints = [
    { tex: printTex(['EXPELLED', 'FROM BERLIN'], -0.05), at: [0.0, ROW(166 + 112)], s: 0.32, a: 200 / 512, t: W.out },
    { tex: printTex(['NO ADDRESS'], -0.02, 130), at: [0.02, ROW(392 + 60)], s: 0.27, a: 130 / 512, t: W.address },
    { tex: printTex(['NO JOB'], 0.03, 130), at: [0.02, ROW(516 + 60)], s: 0.27, a: 130 / 512, t: W.job1 },
    { tex: printTex(['NO PAPERS'], -0.02, 130), at: [0.02, ROW(640 + 60)], s: 0.27, a: 130 / 512, t: W.papers1 },
  ].map((p, i) => {
    const m = M(new THREE.PlaneGeometry(p.s, p.s * p.a), new THREE.MeshStandardMaterial({ map: p.tex, transparent: true, roughness: 0.8, depthWrite: false }), { rot: [-Math.PI / 2, 0, 0.04], at: [FORM[0] + p.at[0], FORM[1] + 0.001 + i * 0.0012, FORM[2] + p.at[1]], cast: false });
    m.renderOrder = 2 + i;
    g.add(m);
    return { m, t: p.t };
  });
  const pad = F.inkPad(); at(pad, 0.45, TOP, -0.22, -0.2); g.add(pad);
  const rack = new THREE.Group();
  rack.add(inked(M(rbox(0.36, 0.04, 0.12, 0.01), F.wood('#6a4a2c', 3), { at: [0, 0.02, 0] })));
  for (let i = 0; i < 3; i++) { const st = F.rubberStamp({ w: 0.08, d: 0.06 }); st.scale.setScalar(0.8); at(st, -0.12 + i * 0.12, 0.04, 0); rack.add(st); }
  at(rack, 0.55, TOP, 0.1, -0.3); g.add(rack);
  const lamp = F.bankersLamp({ green: '#1d6a8a' }); at(lamp, -0.65, TOP, -0.25, 0.3); g.add(lamp);
  const files = F.paperStack({ seed: 4, h: 0.16 }); at(files, -0.55, TOP, 0.12, -0.2); g.add(files);
  const bell = G(inked(M(new THREE.SphereGeometry(0.05, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), metal('#e2c25a', 0.15), { at: [0, 0.01, 0] }), 0.005), M(cyl(0.06, 0.01, 18), matte('#2a2228'), { at: [0, 0.005, 0] }));
  at(bell, 0.25, TOP, 0.28); g.add(bell);
  const pen = F.inkwell(); at(pen, 0.3, TOP, -0.3); g.add(pen);
  const nameplate = signBoard(['REGISTRY'], 0.34, 0.08, { bg: '#e8d8a8' }); nameplate.rotation.x = -0.35; at(nameplate, 0.15, TOP + 0.05, 0.33); g.add(nameplate);
  const lampL = new THREE.PointLight('#bfe0ff', 5, 5, 1.8); lampL.position.set(-0.6, 1.5, 0.3); g.add(lampL);
  const stamp = F.rubberStamp({ w: 0.12, d: 0.08 });
  stamp.userData.floats = true; // (in the clerk's fist)
  stamp.userData.carried = true;
  g.add(stamp);

  // ---- the people ----
  const cast = makeCast(g, { ground: () => 0 });
  const clerk = cast.add('clerk', makeStickman({ costume: { kind: 'suit', jacket: '#3a4458', shirt: '#f2ecdc', tie: '#7a1a1a' }, hair: 'balding', hairColor: '#5a4a3a', glasses: true, moustache: { style: 'handlebar', color: '#3a2a22' } }), { at: [-0.08, 0, -0.61], yaw: 0, face: 'stern' });
  const STAMP_H = 0.24;
  prints.forEach((p, i) => {
    const tgt = [p.m.position.x, TOP + STAMP_H, p.m.position.z];
    clerk.at(p.t - 0.5).hammer(tgt, { hand: 'R', times: [p.t], lift: 0.4, after: 0.2 });
  });
  clerk.at(W.out - 0.8).face('angry');
  clerk.at(W.thrown - 0.2).point([-1.6, 1.4, 2.5], { hand: 'L', hold: 0.6 });
  clerk.at(W.papers1 + 0.25).shakeHead(1);
  const voigt = cast.add('voigt', makeStickman({ ...LOOK.civil }), { at: [-1.3, 0, -0.15], yaw: 0.9, face: 'worried' });
  voigt.at(CUT.police).lookAt([-0.1, 0.85, -0.15], { dur: 4.2 });
  voigt.at(W.out).gag('hatPop').gag('sweat').face('shock').flinch();
  voigt.at(W.out + 0.6).lookAt([0.4, 1.4, 4], { dur: 1.5 });

  const shots = [
    // 4. "Weeks earlier, Berlin had thrown Wilhelm Voigt out. No address, no job, no papers." The clerk's whole face
    // and the form: EXPELLED FROM BERLIN lands on "out"; then down onto the form, the clerk's head out of the top,
    // as NO ADDRESS / NO JOB / NO PAPERS land on their words
    { name: 'police: thrown out; no address, no job, no papers', from: CUT.police, to: CUT.shop, in: 'dissolve', mood: OFFICE, shadow: 6, hazeD: 0.004, tight: true,
      T: [CUT.police, W.out, W.papers1, CUT.shop],
      pos: [[-0.2, 2.25, 1.6], [-0.2, 2.06, 1.12], [-0.2, 1.99, 0.96], [-0.2, 1.985, 0.94]],
      look: [[-0.2, 1.12, -0.4], [-0.2, 1.12, -0.4], [-0.2, 1.12, -0.4], [-0.2, 1.12, -0.4]],
      fov: [50, 50, 50, 50], focus: [2.2, 1.95, 1.8, 1.78], K: [40, 50, 60, 60], band: 0.07, pace: 'push' },
  ];
  const _h = new THREE.Vector3();
  function update(t) {
    for (const p of prints) p.m.visible = t >= p.t;
    cast.update(t);
    // the stamp hangs upright from the clerk's fist (its handle's top in the hand), so its face meets the form flat
    clerk.actor.sockets.handR.getWorldPosition(_h);
    g.worldToLocal(_h);
    stamp.position.set(_h.x, _h.y - 0.24, _h.z);
  }
  return { g, cast, shots, update };
}
