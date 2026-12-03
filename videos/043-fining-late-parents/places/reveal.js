// 043 place: THE REVEAL, one possible reason (the paper's own reading, a best guess, never shown as proven). A showroom
// with a glossy balance scale raised on a drum, staged for the tall frame: the pans hang above, the people stand
// below and a little behind them (so they look up toward the lens, and their faces sit above the caption zone). Left pan: a red alarm clock, the minutes late. Right pan, three states:
//   a heart (the favour) outweighs the late minutes;
//   the heart is lifted away and a price tag, 10 SHEKELS, comes down instead: too light, the late side drops;
//   the tag is lifted off, nothing comes back, the pan is empty and the late side drops all the way: a free service.
// A parent stands under the late pan, hesitates, then shrugs; the teacher sits with a child under the other.
// ONE flight (CUT.s9 to CUT.back), a slow push with small drifts to whoever acts.
// Local space: floor y = 0, the scale at the origin, beam along x, cameras at +z. The scale and what hangs on it live in
// `rig` (raised RIG_Y, scaled S); P() turns a point of the rig into the place's own space.
import * as THREE from 'three';
import { paint, matte, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  M, at, rbox, cyl, lathe, F, sm, seg, balanceScale, alarmClock, heart, priceTag, PIV, ARM, DROP,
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
const S = 0.7, RIG_Y = 1.9; // the scale's size and the height of its drum
const P = (x, y, z = 0) => [x * S, RIG_Y + y * S, z * S];
const PAN_SURF = 0.05; // the pan's floor above its group origin
const S_CLOCK = 1.3, S_HEART = 1.25, S_TAG = 1.15;
// hook heights (y of the hung thing's base, in the rig) as pure functions of time
const HEART_UP = [W.turned - 0.1, W.favour2 + 0.5];
const TAG_DOWN = [W.service - 0.4, W.price], TAG_UP = [W.went - 0.1, W.favour3 + 0.45];
const PARK = 4.0, HIGH = 9; // where the lifted heart stays in view; where the tag waits out of view
const heartHook = (t) => 0.3 + (PARK - 0.3) * sm(seg(t, ...HEART_UP));
const tagHook = (t) => HIGH - (HIGH - 0.3) * (sm(seg(t, ...TAG_DOWN)) - sm(seg(t, ...TAG_UP)));

export function buildReveal() {
  const g = new THREE.Group(), timed = [];
  // ---- the showroom: a glossy floor with a grid, a soft cyclorama behind ----
  g.add(M(new THREE.PlaneGeometry(80, 40), new THREE.MeshPhysicalMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#3a4676'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(190,200,240,0.35)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, { repeat: [40, 20] }), roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.12 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));
  const cyc = M(new THREE.CylinderGeometry(14, 14, 16, 64, 1, true, Math.PI * 0.62, Math.PI * 0.76), new THREE.MeshStandardMaterial({ color: '#8a7ab0', roughness: 0.9, side: THREE.BackSide }), { at: [0, 8, 7], cast: false });
  g.add(cyc);
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.66 + i * 0.085); g.add(M(cyl(0.06, 6, 10), glow('#ffd9a8', 1.3), { at: [Math.sin(a) * 13.6, 3.4, 7 + Math.cos(a) * 13.6], cast: false })); }
  // the drum the scale stands on: a low dais, a navy drum with brass bands
  g.add(M(lathe([[0, 0], [0.8, 0], [0.8, 0.12], [0.72, 0.16], [0, 0.16]], 64), paint('#4a5a92', { roughness: 0.25 }), { at: [0, 0, 0] }));
  { const rim = M(new THREE.TorusGeometry(0.78, 0.03, 8, 80), brass(0.2), { at: [0, 0.12, 0], rot: [Math.PI / 2, 0, 0] }); rim.userData.floats = true; g.add(rim); } // the dais's brass rim
  g.add(M(lathe([[0, 0], [0.58, 0], [0.58, 0.08], [0.5, 0.14], [0.5, RIG_Y - 0.3], [0.66, RIG_Y - 0.24], [0.66, RIG_Y - 0.16], [0, RIG_Y - 0.16]], 48), paint('#22346a', { roughness: 0.2 }), { at: [0, 0.16, 0] }));
  for (const y of [0.5, 0.95, 1.4]) { const band = M(new THREE.TorusGeometry(0.505, 0.022, 8, 64), brass(0.2), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }); band.userData.floats = true; g.add(band); } // bands round the drum

  // ---- the scale and what goes on it (all in the rig's own units) ----
  const rig = new THREE.Group();
  rig.position.y = RIG_Y;
  rig.scale.setScalar(S);
  g.add(rig);
  const sc = balanceScale();
  rig.add(sc);
  const { panL, panR, setTilt } = sc.userData;
  const alarm = alarmClock();
  alarm.scale.setScalar(S_CLOCK);
  rig.add(alarm);
  const hrt = heart();
  hrt.scale.setScalar(S_HEART);
  rig.add(hrt);
  const tag = priceTag(['10', 'SHEKELS']);
  tag.scale.setScalar(S_TAG);
  rig.add(tag);
  const cableM = matte('#d9d4c4', 0.5);
  const cableH = M(cyl(0.012, 1, 6), cableM, { cast: false }), cableT = M(cyl(0.012, 1, 6), cableM, { cast: false });
  rig.add(cableH, cableT);
  for (const o of [hrt, tag, cableH, cableT]) o.userData.floats = true; // they hang on cables
  // a bench for the teacher and the child under the right pan
  const bench = new THREE.Group();
  bench.add(M(rbox(1.2, 0.08, 0.5, 0.03), F.wood('#9a6a3c', 9), { at: [0, 0.42, 0] }), M(rbox(1.2, 0.4, 0.06, 0.03), F.wood('#9a6a3c', 10), { at: [0, 0.7, -0.24] }));
  for (const x of [-0.5, 0.5]) bench.add(M(rbox(0.07, 0.42, 0.46, 0.02), paint('#2f5d50'), { at: [x, 0.21, 0] }));
  const BENCH = [1.22, -0.35], BYAW = -0.12;
  g.add(at(bench, BENCH[0], 0.0, BENCH[1], BYAW));
  const onBench = (lx, lz = 0.22) => [BENCH[0] + lx * Math.cos(BYAW) + lz * Math.sin(BYAW), 0, BENCH[1] - lx * Math.sin(BYAW) + lz * Math.cos(BYAW)];

  // the tilt of the beam: a damped swing toward whichever side is heavier, worked out once at build time on a fine
  // grid (a pure function of t afterwards). Left: the late minutes. Right: the heart (heavy), the price tag (light) or nothing.
  const T0 = CUT.s9 - 0.5, T1 = CUT.back + 0.3, DT = 1 / 240, N = Math.ceil((T1 - T0) / DT) + 1;
  const tilt = new Float32Array(N);
  const panTop = (a, side) => PIV + side * ARM * Math.sin(a) - DROP + PAN_SURF; // side -1 left, +1 right (a > 0 lowers the left pan)
  {
    let a = -0.28, v = 0;
    for (let i = 0; i < N; i++) {
      const t = T0 + i * DT, topR = panTop(a, 1);
      const R = (heartHook(t) <= topR + 1e-3 ? 2.4 : 0) + (tagHook(t) <= topR + 1e-3 ? 0.55 : 0);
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
    alarm.position.set(xl, panL.position.y + PAN_SURF, 0.05);
    alarm.rotation.y = 0.25;
    alarm.userData.hands.rotation.z = -t * 2.2;
    alarm.rotation.z = 0.04 * Math.sin(t * 22) * (Math.floor(t * 1.2) % 2); // it rattles now and then
    hrt.position.set(xr, heartY(t), 0.0);
    hrt.rotation.y = -0.2 + 0.1 * Math.sin(t * 0.8);
    hangCable(cableH, xr, heartY(t) + 1.05 * S_HEART, 0.0);
    tag.position.set(xr + 0.05, tagY(t), 0.12);
    tag.rotation.set(0, -0.25 + 0.06 * Math.sin(t * 1.7), 0.05 * Math.sin(t * 2.3) * (tagY(t) > panTop(a, 1) + 0.05 ? 1 : 0.2));
    hangCable(cableT, xr + 0.05, tagY(t) + 0.72 * S_TAG, 0.12);
  });
  const stars = glint([{ at: P(ARM, 2.6, 0.3), size: 0.3, t0: W.favour + 0.05, dur: 0.45 }, { at: P(ARM, 2.2, 0.3), size: 0.3, t0: W.price + 0.1, dur: 0.4 }]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  // ---- the people ----
  const cast = makeCast(g, { ground: () => 0 });
  const PARENT = [-1.0, 0, -0.3];
  const parent = cast.add('parent', makeStickman(PARENT_A), { at: PARENT, yaw: 0.25, face: 'calm' });
  const teacher = cast.add('teacher', makeStickman(TEACHER), { at: onBench(-0.26), yaw: BYAW, face: 'calm' });
  const kid = cast.add('kid', makeStickman(CHILD_A), { at: onBench(0.3), yaw: BYAW, face: 'happy' });
  teacher.at(-10).sit({ at: onBench(-0.26), yaw: BYAW, seat: 0.46, blend: 0.01 });
  kid.at(-10).sit({ at: onBench(0.3), yaw: BYAW, seat: 0.4, feet: 0.3, blend: 0.01 });
  // Looks: a head turned more than about 40 degrees from the lens reads as its back, so nobody looks straight at a
  // pan above them or at the person across the drum. Each look goes to a point out toward the lens, on the side and
  // at the height of the thing looked at.
  const out = (f) => () => { const q = f(); return [q[0] * 0.55 + 0.1, q[1] + 0.5, 2.6]; };
  const heartAt = out(() => P(hrt.position.x, hrt.position.y + 0.6));
  const tagAt = out(() => P(tag.position.x, tag.position.y + 0.4));
  const leftPan = out(() => P(panL.position.x, panL.position.y + 0.6));
  const TO_TEACHER = [0.5, 1.5, 2.2], TO_PARENT = [-0.3, 1.5, 2.0];
  const US = [0.2, 2.6, 7];
  // before the fine: a favour. The parent looks at it, then toward her, and holds back
  parent.at(CUT.s9 + 0.1).lookAt(leftPan, { dur: W.teacher2 - CUT.s9 - 0.3 }).face('think');
  parent.at(W.teacher2 - 0.1).lookAt(heartAt, { dur: 1.5 });
  parent.at(W.parents - 0.1).lookAt(TO_TEACHER, { dur: 2.2 }).face('worried');
  parent.at(W.shouldnt).shakeHead(2);
  // the fine: the favour is swapped for a price; he looks, shrugs, and buys
  parent.at(W.turned).lookAt(heartAt, { dur: 1.1 }).face('surprised');
  parent.at(W.service).lookAt(tagAt, { dur: 1.3 }).face('think');
  parent.at(W.buy - 0.15).lookAt(US, { dur: 1.9 }).face('smug');
  parent.at(W.buy).shrug(1.3);
  // the fine goes: nothing comes back
  parent.at(W.went - 0.1).lookAt(tagAt, { dur: 1.0 }).face('think');
  parent.at(W.comeBack - 0.2).lookAt(heartAt, { dur: 0.9 });
  parent.at(W.service3).lookAt(US, { dur: 3 }).face('happy');
  teacher.at(CUT.s9 + 0.2).lookAt(US, { dur: 1.4 }).face('calm');
  teacher.at(W.staying - 0.2).lookAt(heartAt, { dur: 1.6 }).face('happy');
  teacher.at(W.parents).lookAt(TO_PARENT, { dur: 2.4 }).face('happy');
  teacher.at(W.turned + 0.1).lookAt(heartAt, { dur: 1.2 }).face('surprised');
  teacher.at(W.price).lookAt(tagAt, { dur: 0.9 }).face('worried');
  teacher.at(W.buy + 0.2).lookAt(TO_PARENT, { dur: 1.8 }).face('deadpan');
  teacher.at(W.went).lookAt(tagAt, { dur: 1.0 });
  teacher.at(W.comeBack).lookAt(heartAt, { dur: 0.9 }).face('worried');
  teacher.at(W.became).lookAt(US, { dur: 3 }).face('deadpan');
  kid.at(CUT.s9 + 0.3).lookAt(heartAt, { dur: 4 });
  kid.at(W.turned + 0.2).lookAt(heartAt, { dur: 1.2 });
  kid.at(W.service).lookAt(tagAt, { dur: 3 });
  kid.at(W.went).lookAt(tagAt, { dur: 1.2 });
  kid.at(W.comeBack).lookAt(heartAt, { dur: 3 });

  const shots = [{
    name: 'reveal: a favour outweighs the late minutes; a price does not; then it is free', from: CUT.s9, to: CUT.back, in: 'cut', mood: STAGE, shadow: 14, hazeD: 0.008, pace: 'push',
    T: [CUT.s9, W.before, W.favour, W.patience, W.price, W.like, W.comeBack, CUT.back],
    pos: [[0.2, 3.25, 7.6], [0.2, 3.22, 7.3], [0.22, 3.2, 7.05], [0.18, 3.2, 6.95], [0.22, 3.2, 6.9], [0.18, 3.2, 6.85], [0.2, 3.2, 7.05], [0.2, 3.22, 7.25]],
    look: [[0.2, 3.15, 0], [0.2, 3.13, 0], [0.22, 3.12, 0], [0.18, 3.12, 0], [0.22, 3.12, 0], [0.18, 3.12, 0], [0.2, 3.12, 0], [0.2, 3.13, 0]],
    fov: 46, focus: [7.6, 7.3, 7.05, 6.95, 6.9, 6.85, 7.05, 7.25], K: 30, band: 0.12,
  }];
  const labels = [
    ['ONE POSSIBLE REASON', { at: [0.2, 5.75, 0.3], from: W.heres + 0.05, to: W.before - 0.05, size: 0.05, rim: '#f6c35a' }],
    ['STAYING LATE', { at: () => P(panL.position.x, panL.position.y + 1.3, 0.2), from: W.staying, to: W.parents - 0.1, size: 0.045, rim: '#ff6b5a' }],
    ['A FAVOUR', { at: () => P(hrt.position.x, hrt.position.y + 1.4, 0.2), from: W.favour, to: W.turned, size: 0.055, rim: '#ff8fb8' }],
    ['A PRICE', { at: () => P(tag.position.x, tag.position.y + 1.15, 0.2), from: W.price - 0.05, to: W.buy - 0.1, size: 0.055, rim: '#f6c35a' }],
    ['PAYING FOR A SERVICE?', { at: [0.2, 5.75, 0.3], from: W.buy, to: W.when - 0.1, size: 0.042, rim: '#7fc4f0' }],
    ['NO FAVOUR', { at: () => P(hrt.position.x, hrt.position.y - 0.3, 0.2), from: W.favour3, to: W.service3 - 0.1, size: 0.05, rim: '#ff8fb8' }],
    ['A FREE SERVICE?', { at: [0.2, 5.75, 0.3], from: W.became, to: CUT.back, size: 0.055, rim: '#f6c35a' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
