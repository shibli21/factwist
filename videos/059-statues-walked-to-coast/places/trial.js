// 059 place: the 1986 TRIAL (flight 6, CUT.s6, a white flash: a jump in time). A real stone moai standing on the grass,
// two teams of four on ropes from its head twist it forward upright, pivoting on one corner of its base and then the
// other. On "chipped" stone chips and dust spray from the base; on "stopped" the teams let their ropes drop. The
// archaeologist walks in at the front, nods, and says "Logs it is." The camera pushes in to the base, then settles back
// on him with the statue behind. Pure function of t.
import * as THREE from 'three';
import { matte, mapped, paint } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, crate, pebbles, tufts, rng, signTex, plankTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCar } from '@kit/toy/vehicles.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { ARCH, TEAM86, moai, gaitAt, walkRig, sagRope, chips, rock, bush, terrain, smooth, ridgeTent, ropeCoil } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 70, 28);
const H = 4.6;
const GAIT = { P: 2.0, A: 0.025, Y: 0.3, hw: 0.2 * H };
const HALF = GAIT.P / 2;
// the twist clock: from the start of the flight to a stop upright (a zero crossing) just after "chipped"
const STOP = CUT.s6 - 0.5 + 5.5, D = 0.6, TA = STOP + D / 2;
const ramp = (x) => x * x * x - (x * x * x * x) / 2;
const clock = (t) => (t <= TA - D ? t : t <= TA ? t - D * ramp((t - TA + D) / D) : STOP) - CUT.s6 + 0.5;
const DROP = W.stopped - 0.05; // the teams let go

export function buildTrial() {
  const g = new THREE.Group(), timed = [];
  const land = terrain([-80, -120, 80, 40], (x, z) => smooth(14, 60, Math.hypot(x, z + 10)) * (5 + 4 * Math.sin(x * 0.04 + 2)), { n: 110, col: (x, z) => (Math.sin(x * 0.25) + Math.cos(z * 0.2) > 0.7 ? '#86995a' : '#7d9450'), seed: 51 });
  g.add(land);
  // the stone, the ropes and the twist
  const stone = moai({ h: H, base: true, seed: 181, stone: '#86745f' });
  const rig = walkRig(stone, { lean: 0.03 });
  g.add(rig.g);
  const C = stone.userData.collar;
  const gs = (t) => { const s = gaitAt(clock(t), GAIT); const z0 = gaitAt(0.5, GAIT).z; return { ...s, z: s.z - z0 }; };
  const ROPES = { L: { from: 'L', end: [3.8, 0.95, -4.6], perp: [0.76, 0.65] }, R: { from: 'R', end: [-3.8, 0.95, -4.6], perp: [-0.76, 0.65] } };
  const F = [0.5, 0.64, 0.79, 0.94];
  const pullK = { L: (t) => 0.5 + 0.5 * Math.cos((2 * Math.PI * clock(t)) / GAIT.P), R: (t) => 0.5 - 0.5 * Math.cos((2 * Math.PI * clock(t)) / GAIT.P) };
  const dropK = (t) => ease((t - DROP) / 0.6);
  const ropes = { L: sagRope(0.028, '#c8b088', 12), R: sagRope(0.028, '#c8b088', 12) };
  g.add(ropes.L, ropes.R);
  const headAt = (k, t) => { rig.set(gs(t)); return rig.toPlace(C[ROPES[k].from]); };
  const endAt = (k, t) => { const e = ROPES[k].end, d = dropK(t); return [e[0] * (1 + 0.1 * d), e[1] - 0.9 * d, e[2] - 0.3 * d]; };
  const sagAt = (k, t) => 0.05 + 0.35 * Math.pow(1 - pullK[k](t), 1.6) + 0.8 * dropK(t);
  const ropePt = (k, t, f) => ropes[k].userData.point(headAt(k, t), endAt(k, t), sagAt(k, t), f);

  // the field: a camp of the 1980s expedition behind, a truck, crates, coils of rope, a hand-painted board
  g.add(at(ridgeTent({ w: 2.6, d: 3.2, h: 2.1, cloth: '#3f6a5a', trim: '#e0b04a' }), -7.5, 0, -8.5, 0.6), at(ridgeTent({ w: 2.4, d: 3.0, h: 2.0, cloth: '#c4925a' }), 6.8, 0, -10.5, -0.4));
  const truck = makeCar({ color: '#d9a640', kind: 'sedan' });
  g.add(at(truck, 9.5, 0, -3.5, -1.2));
  g.add(at(crate(0.7, 21), -4.6, 0, 1.4, 0.3), at(crate(0.6, 22), -4.0, 0, 1.9, 0.8), at(crate(0.5, 23), -4.3, 0.7, 1.6, 0.1), at(ropeCoil(0.34), 4.2, 0, 2.4), at(ropeCoil(0.28), -3.2, 0, 3.0));
  const board = G(M(new THREE.PlaneGeometry(1.2, 0.7), mapped(signTex(['EXPEDITION', '1986'], { w: 384, h: 224, bg: '#efe6d0', fg: '#3a2430', border: '#3a2430' }), 0.7), { at: [0, 1.25, 0.03], cast: false }), M(rbox(1.28, 0.78, 0.05, 0.01), paint('#6a4a30'), { at: [0, 1.25, 0] }));
  for (const s of [1, -1]) board.add(M(cyl(0.035, 1.6, 6), matte('#5a3a26'), { at: [s * 0.5, 0.8, -0.04] }));
  g.add(at(board, -5.6, 0, -2.4, 0.5));
  // a second statue lying on the grass behind (the one they did not try), rocks, bushes
  const lying = moai({ h: 4.2, base: false, seed: 183 });
  lying.rotation.set(-Math.PI / 2, 0, 0.3);
  g.add(at(lying, -10, 0.45, -14));
  lying.rotation.set(-Math.PI / 2, 0, 0);
  const r = rng(17);
  for (let i = 0; i < 30; i++) { const x = -30 + r() * 60, z = -30 + r() * 34; if (Math.hypot(x, z) < 6.5) continue; g.add(at(rock(0.2 + r() * 0.6, 1100 + i, ['#4a4650', '#6a6470', '#5a5662'][i % 3]), x, 0.05, z)); }
  for (let i = 0; i < 14; i++) { const x = (i % 2 ? -1 : 1) * (10 + r() * 20), z = -8 - r() * 30; g.add(at(bush(0.7 + r() * 0.6, 1150 + i), x, 0, z)); }
  g.add(tufts([-24, -16, 24, 10], 3000, 53), pebbles([-4, -6, 4, 4], 700, 54));

  // ---- the teams and the archaeologist ----
  const cast = makeCast(g, { ground: () => 0 });
  const A0 = (k) => { const c = C[ROPES[k].from]; return [c[0], c[1], c[2] + 0.2]; };
  let n = 0;
  const team = [];
  for (const k of ['L', 'R']) F.forEach((f, j) => {
    const e = ROPES[k].end, a = A0(k), pr = ROPES[k].perp;
    const px = a[0] + (e[0] - a[0]) * f + pr[0] * 0.3, pz = a[2] + (e[2] - a[2]) * f + pr[1] * 0.3;
    const yaw = Math.atan2(a[0] - px, a[2] - pz);
    const lx = Math.cos(yaw) * -pr[0] - Math.sin(yaw) * -pr[1];
    const role = cast.add(`t${n}`, makeStickman(TEAM86[n]), { at: [px, 0, pz], yaw, face: j === 0 ? 'angry' : 'stern' });
    role.at(-10).haul((t) => ropePt(k, t, f), { hand: lx >= 0 ? 'L' : 'R', gap: 0.3, lean: 0.32, pull: pullK[k], hold: DROP + 10.2 });
    role.at(-10).lookAt((t) => headAt(k, t), { dur: DROP + 10 });
    team.push({ role, k, j });
    n++;
  });
  // on "stopped" they let the ropes go slack, and look at the chipped base
  for (const { role, k, j } of team) {
    role.at(DROP).face(j % 2 ? 'sad' : 'worried');
    role.at(DROP + 0.1).lookAt([0, 0.3, 0.8], { dur: 10 });
    if (j === 1) role.at(DROP + 0.3).shrug(1.0);
    void k;
  }
  // (the haul ends: hands come off the rope as it drops; a new cue with no hands takes over)
  for (const { role } of team) role.at(DROP + 0.2).handsOnHips({ dur: 3 });
  const arch = cast.add('arch', makeStickman(ARCH), { at: [5.2, 0, 5.4], yaw: -1.6, face: 'smug' });
  arch.at(23.8).walkTo([1.55, 0, 4.55], { speed: 1.6, yaw: 0.25 });
  arch.at(W.arch2 + 0.2).lookAt([2.1, 1.6, 9.0], { dur: 100 });
  arch.at(W.nodded - 0.05).nod(2);
  arch.at(W.logs2 - 0.05).says(W.is + 0.25 - W.logs2);
  arch.at(W.logs2 - 0.1).face('smug');

  // ---- chips and dust from the base on "chipped"; dust under each twist ----
  const chipK = chips({ count: 22, size: 0.06, color: '#8a7866' });
  g.add(chipK.g);
  const dust = puffs();
  g.add(dust.g);
  const s0 = gs(W.chipped);
  const corner = [s0.side * GAIT.hw * 0.9, 0.12, s0.z + 0.55];
  chipK.burst(W.chipped + 0.05, corner, { dir: [0.4 * s0.side, 0.5, 1], speed: 2.4, seed: 3 });
  chipK.burst(W.base - 0.05, [corner[0] * 0.6, 0.1, corner[2]], { dir: [0, 0.5, 1], speed: 1.8, seed: 5 });
  dust.burst(W.chipped + 0.05, corner, { count: 9, size: 0.6, color: '#c9b48a', life: 1.4, spread: 0.6, opacity: 0.55, seed: 11 });
  for (let kk = 0; kk < 5; kk++) { const tt = CUT.s6 + 0.5 + kk * HALF; if (tt < STOP) { const s = gs(tt); dust.burst(tt, [s.side * GAIT.hw * 0.9, 0.05, s.z + 0.4], { count: 4, size: 0.4, color: '#c9b48a', life: 0.8, spread: 0.35, opacity: 0.35, seed: 20 + kk }); } }
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 2, size: 0.2, color: '#c2a47a', life: 0.5, spread: 0.18, opacity: 0.25, seed: Math.round(e.t * 100) });
  chipK.update(-1);
  timed.push((t) => { chipK.update(t); dust.update(t); });

  const shots = [
    { name: 'trial 1986: twisting it forward upright; chipped; stopped; Logs it is', from: CUT.s6, to: CUT.s7, in: 'flash', mood: SUN, shadow: 26, pace: 'push',
      T: [CUT.s6, W.twisting, W.chipped + 0.3, W.stopped + 0.4, W.nodded, CUT.s7],
      pos: [[3.4, 2.4, 11.2], [2.8, 1.8, 8.4], [1.9, 0.75, 4.8], [2.3, 1.4, 7.6], [2.5, 1.6, 8.8], [2.5, 1.6, 9.0]],
      look: [[0, 2.0, -0.5], [0.05, 1.5, 0], [0.15, 0.65, 0.7], [0.6, 1.3, 1.5], [1.0, 1.45, 2.6], [1.0, 1.45, 2.6]],
      fov: [46, 44, 42, 44, 44, 44], focusOn: [0.3, 1.4, 0.8], K: [60, 60, 50, 60, 60, 60], band: 0.04 },
  ];
  const labels = [
    ['1986', { at: [-1.2, H + 0.6, 0], from: W.y1986, to: W.twisting - 0.1, size: 0.07, rim: '#ffd25a' }],
    ['TWISTED UPRIGHT', { at: [0, H + 0.4, 0.3], from: W.twisting, to: W.chipped - 0.1, size: 0.05 }],
    ['CHIPPED', { at: [corner[0], 0.9, corner[2] + 0.3], from: W.chipped + 0.05, to: W.stopped - 0.05, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
    ['STOPPED', { at: [0, 2.6, 0.5], from: W.stopped, to: W.the4 - 0.05, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      rig.set(gs(t));
      for (const k of ['L', 'R']) ropes[k].userData.set(headAt(k, t), endAt(k, t), sagAt(k, t));
      rig.set(gs(t));
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
