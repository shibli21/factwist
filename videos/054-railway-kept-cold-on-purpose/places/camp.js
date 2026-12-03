// 054 place: the WORK CAMP on the plateau, while the line was built. A blue site hut with a big thermometer on its
// front wall, shovels, a wheelbarrow, oxygen bottles, drums, stacked sleepers and rails; two men dig far behind.
// ONE flight (CUT.s6): the crew boss stamps on the frozen mud ("stamped"); "Come summer, this is soup!": he points
// down at it; "Worse, the whole plateau was getting warmer": the camera pushes past him to the thermometer, whose red
// column creeps up. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, steel, iron, glass, ink, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pebbles, tufts, rng, plankTex, crate } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, smoke } from '@kit/toy/fx.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { defineAction } from '@kit/actor/timeline.js';
import { plateauGround, peaks, DRY, hut, thermometer, ZERO, wheelbarrow, shovel, bottles, drumsRow, theodolite, earthTex, BOSS, LABOURER, SURVEYOR } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const MID = sunAt({ ...MOOD.DAY, hazeD: 0.003, sunI: 2.3, top: '#4a86d0', sat: 1.12 }, 25, 38);

// stampFoot(target, { at, foot })   lift one foot high and bring it down hard at the video time `at` (a 'hit' event
// at target). The arms swing out for balance. (Local to 054: a stamp on the ground.)
const lerp = (a, b, k) => a + (b - a) * k;
defineAction('stampFoot', (cur, target, o = {}) => {
  const s = o.foot || 'R', ts = (o.at ?? cur.t + 0.5) - cur.t, after = o.after ?? 0.5;
  const pos = cur.role.stagePos(target, cur.t + ts, new THREE.Vector3()).toArray();
  cur.role.events.push({ t: cur.t + ts, kind: 'hit', pos });
  const K = [[ts - 0.55, 0, 0, 0], [ts - 0.16, 0.42, 0.22, -0.06], [ts, 0, 0.2, 0.1], [ts + after, 0, 0.12, 0.02]];
  const keyAt = (lt) => {
    if (lt <= K[0][0]) return K[0];
    for (let i = 0; i < K.length - 1; i++) {
      if (lt > K[i + 1][0]) continue;
      const u = i === 1 ? ((lt - K[i][0]) / (K[i + 1][0] - K[i][0])) ** 2 : ease((lt - K[i][0]) / (K[i + 1][0] - K[i][0]));
      return [lt, ...[1, 2, 3].map((j) => lerp(K[i][j], K[i + 1][j], u))];
    }
    return K[K.length - 1];
  };
  cur.over({
    dur: ts + after, ch: ['leg' + s, 'body'], in: 0.1, out: 0.2,
    fn(P, w, lt, ctx) {
      const sp = ctx.spec, L = sp.legLen, [, y, z, lean] = keyAt(lt), f = P['foot' + s], sg = s === 'L' ? 1 : -1;
      P['foot' + s] = [lerp(f[0], sg * sp.stance * 1.2, w), lerp(f[1], y * L, w), lerp(f[2], z * L, w)];
      P['bow' + s] = [0, -0.3, 1];
      P.pitch += lean * w;
    },
  });
});

export function buildCamp() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  g.add(plateauGround(1600, 1600, 61));
  g.add(peaks({ x0: -900, x1: 900, z: -480, n: 15, hMin: 120, hMax: 250, seed: 62 }));
  g.add(peaks({ x0: -900, x1: 900, z: -820, n: 10, hMin: 200, hMax: 340, seed: 63, snow: 0.58 }));
  for (const [x, z, sx, sy] of [[-80, -140, 90, 20], [90, -170, 120, 28]]) g.add(M(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), matte('#8f7f5e', 1), { at: [x, -1, z], scale: [sx, sy, 50], cast: false }));
  // the hut; the thermometer on its front wall, right of the windows
  const HZ = -4;
  g.add(at(hut({ w: 6.4, d: 3.2 }), 0, 0, HZ));
  // a thermometer on a post between the boss and the hut
  const th = thermometer({ h: 1.1, w: 0.34 });
  const TH = [0.4, 1.45, -0.9];
  at(th, ...TH);
  th.userData.floats = true; // screwed to its post
  g.add(th, M(rbox(0.12, 1.25, 0.1, 0.02), mapped(plankTex('#9a7a56', 7, 1), 0.8), { at: [TH[0], 0.62, TH[2] - 0.08] }));
  // camp dressing
  g.add(at(shovel(0.18), -2.2, 0, HZ + 1.72), at(shovel(-0.12), -1.95, 0, HZ + 1.72), at(shovel(0.25), 3.5, 0, HZ + 1.72));
  g.add(at(wheelbarrow(), -3.2, 0, 0.4, 0.9), at(bottles(5, 3), 3.9, 0, -1.4, -0.3), at(drumsRow(4), -5.6, 0, -2.6, 0.4));
  g.add(at(theodolite(), 5.4, 0, -0.6), at(crate(0.7, 4), -4.2, 0, -1.0, 0.3), at(crate(0.55, 5), -4.25, 0.7, -1.0, 0.1));
  for (let k = 0; k < 8; k++) g.add(M(rbox(2.5, 0.14, 0.26, 0.02), matte('#b5b0a6', 0.8), { at: [6.4, 0.07 + Math.floor(k / 4) * 0.14, -3 + (k % 4) * 0.34], rot: [0, Math.PI / 2 + 0.02 * k, 0] }));
  for (let k = 0; k < 4; k++) g.add(M(rbox(9, 0.15, 0.08, 0.01), steel(0.3), { at: [-7.5, 0.08 + (k >> 1) * 0.15, 1.5 + (k & 1) * 0.3], rot: [0, 1.3, 0] }));
  const sm = smoke({ at: [2.6, 4.5, HZ - 0.4], rate: 3, life: 4, rise: 0.8, drift: [0.6, -0.1], size: [0.3, 1.5], color: ['#ece6e2', '#b0aab4'], opacity: 0.35, seed: 6 });
  g.add(sm.g);
  // the frozen mud in front of the hut: a dark rutted patch with a glossy crust, puddles of ice
  const mudTex = canvasTex(256, 256, (c, w, h) => {
    const r = rng(9);
    c.fillStyle = '#4e3c2c'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { c.strokeStyle = 'rgba(40,30,22,0.6)'; c.lineWidth = 4 + r() * 6; c.beginPath(); const x = r() * w; c.moveTo(x, 0); c.bezierCurveTo(x + 20, h * 0.3, x - 20, h * 0.7, x + 10, h); c.stroke(); }
    for (let i = 0; i < 500; i++) { c.fillStyle = 'rgba(200,210,220,0.35)'; c.fillRect(r() * w, r() * h, 2, 2); }
  });
  const mud = M(new THREE.CircleGeometry(3.2, 40), new THREE.MeshPhysicalMaterial({ map: mudTex, roughness: 0.55, clearcoat: 0.25 }), { rot: [-Math.PI / 2, 0, 0], at: [0.6, 0.012, 1.6], scale: [1.4, 1, 1], cast: false });
  g.add(mud);
  for (const [x, z, s] of [[-1.4, 2.8, 0.5], [2.4, 0.6, 0.4]]) g.add(M(new THREE.CircleGeometry(s, 20), new THREE.MeshPhysicalMaterial({ color: '#c9d6e2', roughness: 0.05, clearcoat: 1 }), { rot: [-Math.PI / 2, 0, 0], at: [x, 0.02, z], scale: [1.5, 1, 1], cast: false }));
  const keep = (x, z) => Math.hypot((x - 0.6) / 1.4, z - 1.6) > 3.3 && !(Math.abs(x) < 3.6 && z < HZ + 1.8 && z > HZ - 1.8);
  g.add(tufts([-20, -30, 20, 14], 5000, 64, keep, DRY), pebbles([-12, -10, 12, 12], 2000, 65, ['#8a7a68', '#7d7884', '#a09078', '#6b6672']));

  // ---- the crew boss ----
  const B0 = [1.25, 0, 1.25];
  const boss = add('boss', BOSS, { at: B0, yaw: 0.22, face: 'stern' });
  const SPOT = [1.42, 0.02, 1.52];
  boss.at(CUT.s6 - 2).handsOnHips();
  boss.at(CUT.s6 - 0.5).lookAt(SPOT, { dur: W.stamped + 0.5 - CUT.s6 + 0.5 }).face('stern');
  boss.at(W.stamped - 0.5).stampFoot(SPOT, { at: W.stamped + 0.05, foot: 'R' });
  boss.at(W.mud + 0.1).lookAt([3.0, 1.8, 8.0], { dur: 1.2 });
  boss.at(W.come - 0.2).point([1.1, 0.0, 2.2], { hand: 'R', hold: 1.6 }).lookAt([2.8, 1.8, 8.4], { dur: 1.8 }).face('smug');
  boss.at(W.come).says(1.4);
  boss.at(W.soup + 0.35).handsOnHips();
  boss.at(W.worse - 0.1).face('worried');
  boss.at(W.plateau - 0.2).point([0.4, 1.5, -0.88], { hand: 'R', hold: 1.6 }).lookAt([1.6, 1.6, 5.4], { dur: 2.0 });
  // two men dig a trench far behind on the left
  const d1 = add('dig1', LABOURER, { at: [-7.5, 0, -9], yaw: 0.5, face: 'stern' });
  const d2 = add('dig2', SURVEYOR, { at: [-9.4, 0, -10.2], yaw: 0.8, face: 'calm' });
  const sh1 = shovel(0), sh2 = shovel(0);
  sh1.rotation.z = 0; sh2.rotation.z = 0;
  g.add(sh1, sh2);
  cast.attach(sh1, -10, d1.actor.sockets.handR, { grip: 'tool', rot: [Math.PI, 0, 0], pos: [0, 0.6, 0.02] });
  cast.attach(sh2, -10, d2.actor.sockets.handR, { grip: 'tool', rot: [Math.PI, 0, 0], pos: [0, 0.6, 0.02] });
  d1.at(-1).hammer([-7.25, 0.6, -8.5], { times: Array.from({ length: 10 }, (_, i) => CUT.s6 - 0.5 + i * 0.75), hand: 'R', lift: 0.5 });
  d2.at(-1).hammer([-9.05, 0.55, -9.75], { times: Array.from({ length: 10 }, (_, i) => CUT.s6 - 0.1 + i * 0.8), hand: 'R', lift: 0.5 });
  g.add(M(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mapped(earthTex(66, '#7a6446'), 0.95), { at: [-8.4, 0, -11.4], scale: [2.2, 0.6, 0.9] }));

  // mud splash on the stamp; dust on the digging
  const fx = puffs();
  g.add(fx.g);
  for (const e of cast.events()) {
    if (e.kind !== 'hit') continue;
    if (e.t > W.stamped - 0.3 && e.t < W.stamped + 0.5) fx.burst(e.t, [SPOT[0], 0.08, SPOT[2]], { count: 9, size: 0.3, color: ['#4a3a2c', '#6a5440'], life: 0.8, spread: 0.6, rise: 0.25, opacity: 0.9, seed: 7 });
    else fx.burst(e.t, e.pos, { count: 3, size: 0.25, color: '#b9a37e', life: 0.6, spread: 0.3, opacity: 0.4, seed: Math.round(e.t * 100) });
  }
  // a crack spreads in the crust where he stamps
  const crack = M(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (c, w) => { const r = rng(3); c.strokeStyle = 'rgba(26,18,14,0.95)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { let x = w / 2, y = w / 2; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 34; y += (r() - 0.5) * 34; c.lineTo(x, y); } c.stroke(); } }), transparent: true, depthWrite: false }), { rot: [-Math.PI / 2, 0, 0], at: [SPOT[0], 0.025, SPOT[2]], cast: false });
  g.add(crack);
  timed.push((t) => {
    fx.update(t); sm.update(t);
    const k = ease((t - W.stamped) / 0.25);
    crack.visible = k > 0.01;
    crack.scale.setScalar(0.3 + 0.7 * k);
    th.userData.set(ZERO + 0.1 + 0.18 * ease((t - W.plateau + 0.3) / 1.6));
  });

  const shots = [
    { name: 'camp: the crew boss stamps on the frozen mud; the plateau was getting warmer', from: CUT.s6, to: CUT.s7, in: 'whip', dir: 1, mood: MID, shadow: 24, hazeD: 0.003, pace: 'push',
      T: [CUT.s6, W.stamped, W.come, W.soup, W.warmer, CUT.s7],
      pos: [[2.0, 1.6, 9.2], [1.8, 1.45, 7.4], [1.65, 1.5, 6.3], [1.6, 1.55, 6.0], [1.65, 1.6, 5.6], [1.62, 1.6, 5.4]],
      look: [[1.3, 0.85, 0.6], [1.3, 0.75, 0.8], [1.1, 1.2, 0.9], [1.1, 1.2, 0.9], [0.8, 1.35, -0.4], [0.8, 1.35, -0.4]],
      fov: [36, 36, 36, 36, 38, 38], focus: [8.2, 6.6, 5.0, 4.7, 4.6, 4.5], K: 55, band: 0.04 },
  ];
  const labels = [
    ['CREW BOSS', { at: [0.9, 2.45, 1.2], from: W.crew, to: W.stamped + 0.6, size: 0.05 }],
    ['WARMING', { at: [0.4, 2.25, -0.85], from: W.plateau, to: CUT.s7 - 0.05, size: 0.06, icon: 'tri', rim: '#ff6b5a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
