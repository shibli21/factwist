// 043 place: THE REVEAL, one possible reason (the paper's own reading, "may have", never shown as proven). A showroom
// with a giant glossy balance scale under a giant schoolhouse clock. Left pan: a red alarm clock, the minutes late.
// A heart, the favour, comes down onto the right pan and outweighs them; then the heart is lifted away and a small
// price tag, 10 SHEKELS, comes down instead: too light, and the late side drops. A parent watches by the left pan and
// shrugs; the teacher sits waiting with a child by the right. ONE flight (CUT.s10), orbiting.
// Local space: floor y = 0, the scale at the origin, beam along x, cameras at +z.
import * as THREE from 'three';
import { paint, matte, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  M, at, rbox, cyl, lathe, F, sm, seg, TAU, balanceScale, alarmClock, heart, priceTag, schoolClock, setClock, PIV, ARM, DROP,
  TEACHER, PARENT_A, CHILD_A,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STAGE = {
  sunDir: dir(28, 50), sun: '#fff2e0', sunI: 3.0,
  top: '#3a3258', hor: '#8a7aa8', gnd: '#241c34', glow: 0.5, disc: 0, envI: 1.25,
  haze: '#4a3f66', hazeD: 0.008, charTint: '#fff6ea', charShadow: [0.66, 0.64, 0.8],
  bloom: 0.6, exposure: 1.0, sat: 1.1,
};
const PAN_SURF = 0.05; // the pan's floor above its group origin
const S_CLOCK = 1.3, S_HEART = 1.25, S_TAG = 0.9;
// hook heights (y of the hung thing's base) as pure functions of time
const HEART_DOWN = [W.staying - 0.05, W.feel + 0.35], HEART_UP = [W.put + 0.05, W.price + 0.55];
const TAG_DOWN = [W.put + 0.35, W.price + 0.35];
const HIGH = 7.5;
const heartHook = (t) => (t < HEART_UP[0] ? HIGH - (HIGH - 0.3) * sm(seg(t, ...HEART_DOWN)) : 0.3 + (HIGH - 0.3) * sm(seg(t, ...HEART_UP)));
const tagHook = (t) => HIGH + 1 - (HIGH + 0.7) * sm(seg(t, ...TAG_DOWN));

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // ---- the showroom: a glossy floor with a grid, a round dais, a soft cyclorama behind ----
  g.add(M(new THREE.PlaneGeometry(80, 40), new THREE.MeshPhysicalMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#3a4676'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(190,200,240,0.35)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [40, 20] }), roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.12 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));
  g.add(M(lathe([[0, 0], [2.6, 0], [2.6, 0.12], [2.5, 0.16], [0, 0.16]], 64), paint('#4a5a92', { roughness: 0.25 }), { at: [0, 0, 0] }));
  g.add(M(new THREE.TorusGeometry(2.58, 0.035, 8, 80), brass(0.2), { at: [0, 0.12, 0], rot: [Math.PI / 2, 0, 0] }));
  const cyc = M(new THREE.CylinderGeometry(14, 14, 16, 64, 1, true, Math.PI * 0.62, Math.PI * 0.76), new THREE.MeshStandardMaterial({ color: '#8a7ab0', roughness: 0.9, side: THREE.BackSide }), { at: [0, 8, 7], cast: false });
  g.add(cyc);
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.66 + i * 0.085); g.add(M(cyl(0.06, 6, 10), glow('#ffd9a8', 1.3), { at: [Math.sin(a) * 13.6, 3.4, 7 + Math.cos(a) * 13.6], cast: false })); }

  // ---- the giant clock above ----
  const big = schoolClock({ r: 0.34, color: '#c8323a' });
  big.scale.setScalar(3.0);
  big.position.set(0, 6.3, -4.2);
  g.add(big);

  // ---- the scale and what goes on it ----
  const sc = balanceScale();
  sc.position.y = 0.16;
  g.add(sc);
  const { panL, panR, setTilt } = sc.userData;
  const alarm = alarmClock();
  alarm.scale.setScalar(S_CLOCK);
  g.add(alarm);
  const hrt = heart();
  hrt.scale.setScalar(S_HEART);
  g.add(hrt);
  const tag = priceTag(['10', 'SHEKELS']);
  tag.scale.setScalar(S_TAG);
  g.add(tag);
  const cableM = matte('#d9d4c4', 0.5);
  const cableH = M(cyl(0.012, 1, 6), cableM, { cast: false }), cableT = M(cyl(0.012, 1, 6), cableM, { cast: false });
  g.add(cableH, cableT);
  // a bench for the teacher and the child on the right, a little lamp and a cushion
  const bench = new THREE.Group();
  bench.add(M(rbox(1.5, 0.08, 0.5, 0.03), F.wood('#9a6a3c', 9), { at: [0, 0.42, 0] }), M(rbox(1.5, 0.4, 0.06, 0.03), F.wood('#9a6a3c', 10), { at: [0, 0.7, -0.24] }));
  for (const x of [-0.65, 0.65]) bench.add(M(rbox(0.07, 0.42, 0.46, 0.02), paint('#2f5d50'), { at: [x, 0.21, 0] }));
  bench.add(M(rbox(0.4, 0.1, 0.36, 0.05), paint('#e0508a', { roughness: 0.5 }), { at: [0.5, 0.51, 0] }));
  g.add(at(bench, 3.05, 0.0, -0.75, -0.6));

  // the tilt of the beam: a damped swing toward whichever side is heavier, worked out once at build time on a fine
  // grid (a pure function of t afterwards). Left: the late minutes. Right: the heart (heavy) or the price tag (light).
  const T0 = CUT.s10 - 0.5, T1 = CUT.end + 0.1, DT = 1 / 240, N = Math.ceil((T1 - T0) / DT) + 1;
  const tilt = new Float32Array(N);
  const panTop = (a, side) => 0.16 + PIV + side * -ARM * Math.sin(a) - DROP + PAN_SURF; // side -1 left, +1 right
  {
    let a = 0.26, v = 0;
    for (let i = 0; i < N; i++) {
      const t = T0 + i * DT, topR = panTop(a, 1);
      const R = (heartHook(t) <= topR + 1e-3 ? 2.4 : 0) + (tagHook(t) <= topR + 1e-3 ? 0.3 : 0);
      const target = Math.max(-0.28, Math.min(0.28, 0.26 * (1 - R)));
      v += (-30 * (a - target) - 4.5 * v) * DT;
      a += v * DT;
      tilt[i] = a;
    }
  }
  const tiltAt = (t) => { const x = Math.min(N - 1.001, Math.max(0, (t - T0) / DT)), i = Math.floor(x); return tilt[i] + (tilt[i + 1] - tilt[i]) * (x - i); };
  const heartY = (t) => Math.max(panTop(tiltAt(t), 1), heartHook(t));
  const tagY = (t) => Math.max(panTop(tiltAt(t), 1), tagHook(t));
  const hangCable = (cable, x, yTop, z) => { const y0 = yTop, y1 = 16, len = y1 - y0; cable.position.set(x, y0 + len / 2, z); cable.scale.set(1, len, 1); };

  timed.push((t) => {
    const a = tiltAt(t);
    setTilt(a);
    const xl = panL.position.x, xr = panR.position.x;
    alarm.position.set(xl, panL.position.y + 0.16 + PAN_SURF, 0.05);
    alarm.rotation.y = 0.25;
    alarm.userData.hands.rotation.z = -t * 2.2;
    alarm.rotation.z = 0.04 * Math.sin(t * 30) * (Math.floor(t * 1.2) % 2); // it rattles now and then
    hrt.position.set(xr, heartY(t), 0.0);
    hrt.rotation.y = -0.2 + 0.1 * Math.sin(t * 0.8);
    hrt.visible = heartHook(t) < HIGH - 0.01 || heartY(t) < HIGH - 0.5;
    hangCable(cableH, xr, heartY(t) + 1.05 * S_HEART, 0.0);
    cableH.visible = hrt.visible;
    tag.position.set(xr + 0.05, tagY(t), 0.12);
    tag.rotation.set(0, -0.25 + 0.06 * Math.sin(t * 1.7), 0.05 * Math.sin(t * 2.3) * (tagY(t) > panTop(a, 1) + 0.05 ? 1 : 0.2));
    hangCable(cableT, xr + 0.05, tagY(t) + 0.72 * S_TAG, 0.12);
    setClock(big, 16 * 60 + 10 + (t - CUT.s10) * 2.4, t);
  });
  const stars = glint([{ at: [0, 0.16 + PIV + 0.15, 0.15], size: 0.3, t0: W.favour + 0.1, dur: 0.4 }, { at: [ARM, 2.2, 0.2], size: 0.3, t0: W.price + 0.4, dur: 0.4 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  // ---- the people ----
  const cast = makeCast(g);
  const parent = cast.add('parent', makeStickman(PARENT_A), { at: [-2.7, 0, -0.55], yaw: 0.75, face: 'calm' });
  const teacher = cast.add('teacher', makeStickman(TEACHER), { at: [2.75, 0, -0.55], yaw: -0.6, face: 'calm' });
  const kid = cast.add('kid', makeStickman(CHILD_A), { at: [3.3, 0, -0.85], yaw: -0.6, face: 'happy' });
  teacher.at(-10).sit({ at: [2.72, 0, -0.5], yaw: -0.6, seat: 0.46, blend: 0.01 });
  kid.at(-10).sit({ at: [3.27, 0, -0.85], yaw: -0.6, seat: 0.46, feet: 0.3, blend: 0.01 });
  const leftPan = () => [panL.position.x, panL.position.y + 0.6, 0];
  const rightPan = () => [panR.position.x, panR.position.y + 0.7, 0];
  parent.at(CUT.s10 + 0.1).lookAt(leftPan, { dur: W.favour - CUT.s10 - 0.6 }).face('think');
  parent.at(W.favour - 0.4).lookAt(rightPan, { dur: W.price - W.favour + 0.6 }).face('worried');
  parent.at(W.feel).flinch(0.5);
  parent.at(W.price + 0.4).lookAt(rightPan, { dur: 1.4 }).face('calm');
  parent.at(W.paying - 0.2).shrug(1.3).face('smug');
  parent.at(W.paying - 0.3).lookAt([-1.5, 1.6, 7], { dur: 3.5 });
  teacher.at(CUT.s10 + 0.2).lookAt(kid, { dur: 1.4 }).face('calm');
  teacher.at(W.favour - 0.6).lookAt(rightPan, { dur: 1.8 }).face('happy');
  teacher.at(W.price + 0.3).lookAt(parent, { dur: 5 }).face('deadpan');
  kid.at(W.favour - 0.4).lookAt(() => [hrt.position.x, hrt.position.y + 0.6, 0], { dur: 2.5 });
  kid.at(W.price + 0.2).lookAt(() => [tag.position.x, tag.position.y + 0.4, 0], { dur: 3 });

  const shots = [{
    name: 'reveal: the late minutes, a favour, then a price', from: CUT.s10, to: CUT.end, in: 'flash', mood: STAGE, shadow: 14, hazeD: 0.008,
    T: [CUT.s10, W.staying, W.favour, W.price + 0.35, W.paying, W.service, W.fine3 + 0.5, CUT.end],
    pos: [[-2.6, 4.0, 10.6], [-2.8, 2.4, 7.0], [2.6, 2.3, 7.0], [1.1, 2.7, 8.9], [-2.4, 2.0, 6.6], [-2.2, 2.1, 7.0], [-0.2, 3.1, 10.6], [0.1, 3.3, 11.3]],
    look: [[-0.3, 3.0, 0], [-2.3, 1.5, -0.3], [2.0, 1.6, -0.2], [0.7, 2.0, 0], [-2.2, 1.45, -0.3], [-2.0, 1.5, -0.3], [0.0, 2.7, 0], [0.0, 2.9, 0]],
    fov: [36, 34, 34, 38, 34, 34, 38, 38], focus: [10.9, 7.3, 6.9, 8.9, 6.4, 6.8, 10.6, 11.3], K: 50, band: 0.05,
  }];
  const labels = [
    ['ONE POSSIBLE REASON', { at: [-1.3, 3.4, 0.3], from: W.here + 0.05, to: W.staying - 0.05, size: 0.05, rim: '#f6c35a' }],
    ['STAYING LATE', { at: () => [panL.position.x, panL.position.y + 1.25, 0.2], from: W.staying, to: W.favour - 0.1, size: 0.05, rim: '#ff6b5a' }],
    ['A FAVOUR', { at: () => [hrt.position.x, hrt.position.y + 1.35, 0.2], from: W.favour, to: W.put + 0.4, size: 0.058, rim: '#ff8fb8' }],
    ['A PRICE', { at: () => [tag.position.x - 0.35, tag.position.y + 1.05, 0.2], from: W.price + 0.1, to: W.paying - 0.1, size: 0.058, rim: '#f6c35a' }],
    ['PAYING FOR A SERVICE?', { at: [-1.75, 2.3, -0.4], from: W.paying, to: W.fine3 - 0.05, size: 0.044, rim: '#7fc4f0' }],
    ['FINE = PRICE?', { at: [0, 4.3, 0.3], from: W.fine3, to: CUT.end + 1, size: 0.06, rim: '#f6c35a' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
