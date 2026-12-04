// 048 place: the FOOTBALL GROUND, January 1994, Barbados v Grenada. A toy pitch (60 x 40 m) with a goal at each end,
// stands with a crowd round it, the flip scoreboard on the stand behind goal B, floodlight pylons, palms, the Grenada
// dugout on the near touchline. Barbados (blue and gold) defend goal A (x = -30); Grenada (green, yellow, red) goal B.
// Nine visits, each its own flight (timing.json CUT):
//   s1   the hook: behind goal A's net; a Barbados defender smashes the ball into his own net (frame 0)
//   s2   2-0: a Barbados forward scores at goal B, the scoreboard flips to 2-0 above it
//   s3   83': a Grenada striker scores at goal A; 2-1, Barbados going out
//   s4   87': the keeper rolls the ball to the defender; he turns and smashes it into his own net; 2-2
//   s5   the Grenada bench laughs ("He scored for us!")
//   s6   the pitch from above, a board game: Grenada attack both goals, Barbados split up to guard both
//   s7   at goal B: a Grenada shot at their own goal is blocked; full time, 2-2
//   s8   extra time (the one flash): the forward scores the golden goal; the board flips to 4-2
//   s9   the touchline at dusk: the Grenada coach throws down his clipboard, furious, to a reporter
//   back the loop: back behind goal A's net, landing on frame 0's picture (the place plays at t - LENGTH: the defender
//        has the ball at his foot, the board reads 2-1, 87')
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped } from '@kit/toy/mat.js';
import { M, at, rbox, pebbles, tufts, forestHill, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { loopBack } from '@kit/stage/flight.js';
import {
  PL, PW, GW, GH, BR, GA, GB, BAR, GRE, player, KEEPER_B, KEEPER_G, REF, COACH, ASST, SUBS, REPORTER,
  football, pathAt, pitchTex, goal, scoreboard, stand, floodlight, palm, adBoard, dugout, cornerFlag, tvCamera, microphone,
  clipboard, tapeRecorder, arrow,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LEN = CUT.end;
const between = (t, a, b) => t >= a && t < b;
const PI = Math.PI;
const SUN_A = sunAt(MOOD.GOLDEN, 245, 24); // shots looking +x (from goal A's end): the sun behind the camera
const SUN_B = sunAt(MOOD.GOLDEN, 70, 24); // shots looking -x
const SUN_BENCH = sunAt(MOOD.GOLDEN, 200, 26); // shots looking +z at the near touchline
const SUN_LATE = sunAt(MOOD.GOLDEN, 250, 15); // extra time: lower and warmer
const SUN_HIGH = sunAt(MOOD.GOLDEN, 230, 40);
const DUSKM = sunAt(MOOD.DUSK, 195, 14);
const KH = 0.42; // the hook kick
const fwd = (yaw) => [Math.sin(yaw), Math.cos(yaw)];
const right = (yaw) => [-Math.cos(yaw), Math.sin(yaw)];
// the ball at a kicker's right foot, ready to strike (its place for the kick action)
const kickSpot = (x, z, yaw) => { const f = fwd(yaw), r = right(yaw); return [x + f[0] * 0.33 + r[0] * 0.05, BR, z + f[1] * 0.33 + r[1] * 0.05]; };
// a point on a goal's back net at height y: goal A's net runs from 1 m behind the line at the bar to 2 m at the grass
const netX = (side, y) => side * (PL + 2 - y / GH);

export function buildStadium() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), { contact: false, ...o });

  // ================= the ground =================
  const grass = M(new THREE.PlaneGeometry(68, 48), mapped(pitchTex(), 0.85), { rot: [-PI / 2, 0, 0], cast: false });
  g.add(grass);
  g.add(M(new THREE.PlaneGeometry(400, 400), matte('#5a7e3a', 1), { rot: [-PI / 2, 0, 0], at: [0, -0.02, 0], cast: false }));
  // a running track of red cinder round the grass, inside the stands
  const track = new THREE.Shape([new THREE.Vector2(-38, -27), new THREE.Vector2(38, -27), new THREE.Vector2(38, 27), new THREE.Vector2(-38, 27)]);
  track.holes.push(new THREE.Path([new THREE.Vector2(-34.2, -24.2), new THREE.Vector2(-34.2, 24.2), new THREE.Vector2(34.2, 24.2), new THREE.Vector2(34.2, -24.2)]));
  g.add(M(new THREE.ShapeGeometry(track), matte('#a8644a', 0.95), { rot: [-PI / 2, 0, 0], at: [0, 0.006, 0], cast: false }));
  g.add(pebbles([-37.5, -26.8, 37.5, -24.6], 900, 3, ['#8a5040', '#b67a5e', '#7a4636']), pebbles([-37.5, 24.6, 37.5, 26.8], 900, 4, ['#8a5040', '#b67a5e', '#7a4636']));
  g.add(tufts([-33.8, -23.8, 33.8, 23.8], 2600, 5, (x, z) => Math.abs(x) > 30.4 || Math.abs(z) > 20.4, ['#6a9a44', '#5a8838', '#7aa84e']));

  // goals, corner flags
  const goalA = at(goal(), GA, 0, 0, 0), goalB = at(goal(), GB, 0, 0, PI);
  g.add(goalA, goalB);
  for (const x of [-PL, PL]) for (const z of [-PW, PW]) g.add(at(cornerFlag(x < 0 ? '#2457c8' : '#f6d23a'), x, 0, z));

  // stands: the main stand behind the near touchline (roofed), the far stand, two ends
  const nearS = at(stand({ len: 74, rows: 10, seed: 1, roof: true, gap: [-9.5, -2.5] }), 0, 0, 28, PI);
  const farS = at(stand({ len: 74, rows: 11, seed: 2 }), 0, 0, -28);
  const endA = at(stand({ len: 46, rows: 8, seed: 3 }), -39, 0, 0, PI / 2);
  const endB = at(stand({ len: 46, rows: 9, seed: 4, gap: [-5, 5] }), 39, 0, 0, -PI / 2);
  g.add(nearS, farS, endA, endB);
  // the scoreboard on the stand behind goal B, facing up the pitch
  const board = scoreboard({ legs: 1.5 });
  at(board, 40.2 + 0.55 * 4, 0.42 * 5 + 1.2, 0, -PI / 2);
  g.add(board);
  // floodlight pylons in the four corners, palms beyond the stands, wooded hills far off
  const lights = [];
  for (const [x, z] of [[-41, -31], [41, -31], [-41, 31], [41, 31]]) { const f = floodlight(24); at(f, x, 0, z, Math.atan2(-x, -z)); lights.push(f); g.add(f); }
  const pr = rng(9);
  for (let i = 0; i < 26; i++) {
    const side = i % 4, k = Math.floor(i / 4) / 6 - 0.5;
    const [x, z] = side === 0 ? [k * 80, -36 - pr() * 6] : side === 1 ? [k * 80, 40 + pr() * 6] : side === 2 ? [-46 - pr() * 5, k * 56] : [50 + pr() * 5, k * 56];
    g.add(at(palm(9 + pr() * 6, i + 1), x, 0, z, pr() * 6));
  }
  g.add(at(forestHill({ w: 260, h: 40, d: 90, trees: 9000, seed: 4, size: 2.2 }), 0, -6, -130));
  g.add(at(forestHill({ w: 220, h: 34, d: 80, trees: 7000, seed: 6, size: 2.2 }), 140, -6, 0, -PI / 2));
  g.add(at(forestHill({ w: 220, h: 30, d: 80, trees: 7000, seed: 8, size: 2.2 }), -140, -6, 10, PI / 2));
  // advertising boards round the pitch (plain colour stripes), a gap in front of the dugout
  let bi = 0;
  for (let x = -33; x < 33; x += 6.2) { if (x > -10.5 && x < -1.5) continue; g.add(at(adBoard(6, bi++), x + 3, 0, 22.4, PI)); g.add(at(adBoard(6, bi++), x + 3, 0, -22.4)); }
  for (const z of [-17, -10.8, 10.8, 17]) { g.add(at(adBoard(6, bi++), -33, 0, z, PI / 2)); g.add(at(adBoard(6, bi++), 33.6, 0, z, -PI / 2)); }
  // the Grenada dugout on the near touchline, photographers' stools and a TV camera by goal B
  const dug = at(dugout(6.4), -6, 0, 24.4, PI);
  g.add(dug);
  const stool = () => { const s = new THREE.Group(); s.add(M(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 16), paint('#2a2c34'), { at: [0, 0.45, 0] })); for (let k = 0; k < 3; k++) { const a = k * 2.1; s.add(M(new THREE.CylinderGeometry(0.015, 0.015, 0.47, 6), paint('#9aa0aa'), { at: [Math.sin(a) * 0.13, 0.22, Math.cos(a) * 0.13], rot: [Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25] })); } return s; };
  for (const [x, z] of [[34.6, 8.5], [34.8, 11], [34.5, -9], [-34.6, -8.5], [-34.7, 9.5]]) g.add(at(stool(), x, 0, z));
  g.add(at(tvCamera(), 35.4, 0, 13.5, -2.2), at(tvCamera(), -35.6, 0, -12, 0.9));
  // ball boys' crates of spare balls behind each goal
  for (const x of [-35.2, 35.2]) { const c = new THREE.Group(); c.add(M(rbox(0.7, 0.35, 0.5, 0.03), paint('#c44140'), { at: [0, 0.175, 0] })); for (let k = 0; k < 4; k++) { const b = football(0.11); b.position.set(-0.17 + (k % 2) * 0.34, 0.42, -0.1 + Math.floor(k / 2) * 0.2); c.add(b); } g.add(at(c, x, 0, -5.2)); }

  // ================= the people =================
  const HS = add('hookSealey', player(BAR, 0, { number: 5 }), { at: [-22, 0, 0.4], yaw: -PI / 2, face: 'think' });
  const B = [
    add('stoute', KEEPER_B, { at: [-29, 0, 0], yaw: PI / 2 }),
    add('sealey', player(BAR, 0, { number: 5 }), { at: [-22, 0, 0.6] }),
    add('thorne', player(BAR, 1, { number: 9 }), { at: [7, 0, 2.2], yaw: PI / 2 }),
    add('bar3', player(BAR, 2, { number: 7 }), { at: [4, 0, 5] }),
    add('bar4', player(BAR, 3, { number: 3 }), { at: [-24.5, 0, -3.5] }),
    add('bar5', player(BAR, 4, { number: 6 }), { at: [-2, 0, 5.5] }),
    add('bar6', player(BAR, 5, { number: 2 }), { at: [3.5, 0, 0.8] }),
  ];
  const Gr = [
    add('grKeeper', KEEPER_G, { at: [29.2, 0, 0.3], yaw: -PI / 2 }),
    add('striker', player(GRE, 1, { number: 10 }), { at: [-8.5, 0, 3.6] }),
    add('gr2', player(GRE, 2, { number: 4 }), { at: [14, 0, -2.5], yaw: -PI / 2 }),
    add('gr3', player(GRE, 3, { number: 8 }), { at: [-1.5, 0, -6.5] }),
    add('gr4', player(GRE, 4, { number: 11 }), { at: [6.5, 0, 6.5] }),
    add('gr5', player(GRE, 5, { number: 6 }), { at: [-0.5, 0, 9] }),
  ];
  const ref = add('referee', REF, { at: [15.5, 0, 4.6], yaw: PI / 2 + 0.3 });
  const asst = add('assistant', ASST, { at: [-6.3, 0, 22.7], yaw: PI + 0.25, contact: true });
  const subs = SUBS.slice(0, 2).map((s, i) => add('sub' + i, s, { at: [[-7.0, -4.9][i], 0, 25.08], yaw: PI, contact: true }));
  const coach = add('coach', COACH, { at: [-4.85, 0, 23.75], yaw: PI - 0.2, contact: true });
  const rep = add('reporter', REPORTER, { at: [2.15, 0, 22.15], yaw: -2.0, contact: true });
  const [stoute, sealey, thorne, bar3, bar4, bar5, bar6] = B;
  const [grKeeper, striker, gr2, gr3, gr4, gr5] = Gr;
  const S = (r, t, p, yaw) => r.at(t).stand({ at: p, yaw, blend: 0.001 }); // put someone in place between visits

  // ---------- s1 the hook (and the loop): the defender faces his own goal, the ball at his right foot ----------
  const hookBall = football(); hookBall.userData.floats = true; // (it flies)
  const HSP = kickSpot(-22, 0.4, -PI / 2);
  g.add(hookBall);
  HS.at(-0.6).kick(HSP, { at: KH, wind: 0.42, after: 1.2 });
  HS.at(-1).lookAt(HSP, { dur: 1.3 });
  HS.at(0.9).lookAt([-33, 1.6, 0.6], { dur: 10 }).face('smug');
  HS.at(W.towin - 0.1).nod(1);
  const hookShot = [{ t0: -99, p0: HSP }, { t0: KH, p0: HSP, p1: [netX(-1, 1.15), 1.15, -0.4], dur: 0.36 }];

  // ---------- s2 2-0: the forward scores at goal B (1-0), then a second forward makes it 2-0; the board flips each time ----------
  const K2A = 5.5, K2 = 9.0;
  S(thorne, CUT.s2 - 0.2, [11.0, 0, 3.2], 1.36);
  thorne.at(CUT.s2 - 0.15).jogTo([18.4, 0, 1.6], { speed: 3.2, yaw: 1.62 });
  const T2A = kickSpot(18.4, 1.6, 1.62);
  thorne.at(K2A - 0.55).kick(T2A, { at: K2A });
  thorne.at(K2A + 0.55).jogTo([21.5, 0, 5.8], { speed: 3.0 });
  thorne.at(K2A + 0.65).handsUp(1.8, { face: 'laugh', high: 1.0 });
  S(bar3, CUT.s2 - 0.2, [14.5, 0, 5.0], 1.9);
  bar3.at(5.7).jogTo([22.0, 0, 1.9], { speed: 3.4, yaw: 1.58 });
  const T2 = kickSpot(22.0, 1.9, 1.58);
  bar3.at(K2 - 0.55).kick(T2, { at: K2 });
  bar3.at(K2 + 0.55).jogTo([20.5, 0, 5.4], { speed: 3.0 });
  bar3.at(K2 + 0.65).handsUp(1.4, { face: 'laugh', high: 1.0 });
  S(gr2, CUT.s2 - 0.2, [14.5, 0, -3.0], -PI / 2 + 0.3);
  gr2.at(3.6).jogTo([17.2, 0, -0.2], { speed: 2.4 });
  gr2.at(K2A + 0.5).facepalm(1.4);
  gr2.at(7.0).jogTo([17.8, 0, -2.4], { speed: 2.0, yaw: -1.2 });
  gr2.at(K2 + 0.5).facepalm(1.4);
  S(grKeeper, CUT.s2 - 0.2, [29.0, 0, 0.3], -PI / 2);
  grKeeper.at(K2A + 0.05).turnTo(PI - 0.5, { dur: 0.15 });
  grKeeper.at(K2A + 0.1).reach([28.75, 0.4, -0.75], { hand: 'R', hold: 1.0 }).face('shock', 1.6);
  grKeeper.at(7.2).turnTo(-PI / 2, { dur: 0.5 });
  grKeeper.at(K2 + 0.05).turnTo(-0.5, { dur: 0.15 });
  grKeeper.at(K2 + 0.1).reach([28.85, 0.4, 0.6], { hand: 'L', hold: 1.0 }).face('shock');
  const ball2 = football(); ball2.userData.floats = true;
  const ball2b = football(); ball2b.userData.floats = true;
  const net2a = [netX(1, 0.9), 0.9, -1.7], net2 = [netX(1, 0.8), 0.8, 1.8];
  g.add(ball2, ball2b);

  // ---------- s3 83': the Grenada striker scores at goal A ----------
  const K3 = W.scored + 0.02;
  S(striker, CUT.s3 - 0.3, [-8.5, 0, 3.6], -1.79);
  striker.at(CUT.s3 - 0.25).jogTo([-17.6, 0, 1.6], { speed: 5.4 });
  const T3 = kickSpot(-17.6, 1.6, -1.79);
  striker.at(K3 - 0.52).kick(T3, { at: K3 });
  striker.at(K3 + 0.5).jogTo([-13.2, 0, 3.4], { speed: 4.2, yaw: 1.2 });
  striker.at(K3 + 0.6).handsUp(1.8, { face: 'laugh', high: 1.0 });
  S(stoute, CUT.s3 - 0.3, [-29.0, 0, 0.2], PI / 2);
  stoute.at(K3 + 0.02).turnTo(PI - 0.5, { dur: 0.15 });
  stoute.at(K3 + 0.08).reach([-28.9, 0.4, -0.6], { hand: 'L', hold: 1.6 }).face('shock');
  S(sealey, CUT.s3 - 0.3, [-5.0, 0, 1.6], -1.72);
  sealey.at(CUT.s3 - 0.25).jogTo([-14.8, 0, 0.3], { speed: 5.0 });
  sealey.at(K3 + 0.55).facepalm(1.6);
  S(bar4, CUT.s3 - 0.3, [-24.6, 0, -3.6], 1.0);
  bar4.at(K3 + 0.3).facepalm(1.2);
  const ball3 = football(); ball3.userData.floats = true;
  const net3 = [netX(-1, 0.8), 0.8, -2.0];
  g.add(ball3);

  // ---------- s4 87': the keeper rolls it out, the defender turns and smashes it into his own net ----------
  const SY = 0.67, SP = [-22, 0, 1.7]; // the defender waits side-on, looking back at his keeper
  const KP = [-28.6, 0, -2.4], KY = Math.atan2(SP[0] - KP[0], SP[2] - KP[2]);
  S(stoute, CUT.s4 - 0.3, KP, KY);
  S(sealey, CUT.s4 - 0.3, SP, SY);
  const ROLL = 15.4, TRAP = W.hadball + 0.04, TURN = W.turned, K4 = W.smashed + 0.06;
  const held = (t) => { const f = fwd(KY); const low = ease((t - (ROLL - 0.45)) / 0.4); return [KP[0] + f[0] * (0.4 + 0.05 * low), 0.95 - (0.95 - BR) * low, KP[2] + f[1] * (0.4 + 0.05 * low)]; };
  stoute.at(CUT.s4 - 0.3).reach((t) => { const p = held(Math.min(t, ROLL)); const r = right(KY); return [p[0] + r[0] * 0.12, p[1] + 0.02, p[2] + r[1] * 0.12]; }, { hand: 'R', hold: ROLL - CUT.s4 + 0.4 });
  stoute.at(CUT.s4 - 0.3).reach((t) => { const p = held(Math.min(t, ROLL)); const r = right(KY); return [p[0] - r[0] * 0.12, p[1] + 0.02, p[2] - r[1] * 0.12]; }, { hand: 'L', hold: ROLL - CUT.s4 + 0.4 });
  stoute.at(CUT.s4 - 0.3).lookAt(sealey, { dur: 3.6 });
  stoute.at(K4 - 0.3).lookAt((t) => pathAt(ball4, t), { dur: 1.0 });
  stoute.at(K4 + 0.7).handsOnHips({ dur: 2.0 }).face('smug');
  stoute.at(K4 + 0.8).nod(2);
  stoute.at(K4 + 0.7).lookAt(sealey, { dur: 2.2 });
  const trapP = (() => { const f = fwd(SY), r = right(SY); return [SP[0] + r[0] * 0.07 + f[0] * 0.3, BR, SP[2] + r[1] * 0.07 + f[1] * 0.3]; })();
  const K4P = kickSpot(SP[0], SP[2], -PI / 2);
  sealey.at(CUT.s4 - 0.3).lookAt(stoute, { dur: TRAP - CUT.s4 });
  sealey.at(TRAP - 0.4).lookAt(trapP, { dur: TURN - TRAP + 0.6 });
  sealey.at(TURN).turnTo(-PI / 2, { dur: 0.45 });
  sealey.at(K4 - 0.55).kick(K4P, { at: K4 });
  sealey.at(K4 + 1.1).lookAt([-28.65, 1.5, 5.32], { dur: 2.5 }).face('smug');
  sealey.at(W.twotwo).nod(1);
  const r4 = trapP.map((v, i) => v - [-28.6 + fwd(KY)[0] * 0.45, BR, -2.3 + fwd(KY)[1] * 0.45][i]);
  const p4 = held(ROLL);
  const ball4 = [
    { t0: -99, p0: p4 },
    { t0: ROLL, p0: p4, v0: [(trapP[0] - p4[0]) * 2 / (TRAP - ROLL), (trapP[2] - p4[2]) * 2 / (TRAP - ROLL)], roll: TRAP - ROLL },
    { t0: TURN + 0.1, p0: trapP, v0: [(K4P[0] - trapP[0]) * 2 / 0.4, (K4P[2] - trapP[2]) * 2 / 0.4], roll: 0.4 },
    { t0: K4, p0: K4P, p1: [netX(-1, 1.6), 1.6, -0.6], dur: 0.38 },
  ];
  void r4;
  const ball4m = football(); ball4m.userData.floats = true;
  g.add(ball4m);

  // ---------- s5 the Grenada bench laughs ----------
  subs.forEach((s, i) => { s.at(-10).sit({ seat: 0.505, at: [[-7.0, -4.9][i], 0, 25.08], yaw: PI }); s.at(20.55 + i * 0.2).face('laugh', 2.0); if (i) s.at(20.7).shakeHead(3); else s.at(W.laughed).point([-30, 1.4, 0], { hand: 'R', hold: 1.2 }); s.at(20.4).lookAt([-30, 1.2, 0], { dur: 2.6 }); });
  asst.at(20.45).laugh(1.1);
  asst.at(W.laughed - 0.05).point([-30, 1.6, 2], { hand: 'R', hold: 1.0 });
  asst.at(W.scoredus - 0.05).lookAt([-6.2, 1.55, 18.6], { dur: 1.2 }).face('laugh').says(0.95);
  asst.at(20.4).lookAt([-30, 1.6, 0], { dur: 1.3 });
  coach.at(-10).foldArms();
  coach.at(20.3).lookAt([-30, 1.4, 0], { dur: 2.5 }).face('think');
  coach.at(W.scoredus).strokeChin(1.6);

  // ---------- s6 the pitch from above: Grenada go for either net; Barbados split up to guard both ----------
  const T6 = CUT.s6 - 0.25;
  const s6pos = {
    bar1: [sealey, [-3, 0, 1.0]], bar2: [thorne, [-6.5, 0, 6]], bar3: [bar3, [-8, 0, -4]], bar4: [bar4, [1.5, 0, -2]], bar5: [bar5, [-2, 0, 5.5]], bar6: [bar6, [3.5, 0, 0.8]],
    g1: [striker, [1.5, 0, 3.2]], g2: [gr2, [5, 0, -4.5]], g3: [gr3, [-1.5, 0, -6.5]], g4: [gr4, [6.5, 0, 6.5]], g5: [gr5, [-0.5, 0, 9]],
  };
  for (const [k, [r, p]] of Object.entries(s6pos)) S(r, T6, p, k.startsWith('bar') ? PI / 2 : -PI / 2);
  S(stoute, T6, [-28.8, 0, 0], PI / 2);
  S(grKeeper, T6, [28.8, 0, 0], -PI / 2);
  striker.at(W.worked - 0.1).point([30, 1, 0], { hand: 'R', hold: 1.0 });
  for (const r of [gr2, gr3, gr4, gr5]) r.at(W.worked).lookAt(striker, { dur: 1.0 });
  const G6 = W.tried;
  gr3.at(G6).jogTo([-21, 0, -3], { speed: 5.6 });
  gr5.at(G6 + 0.1).jogTo([-20, 0, 3.5], { speed: 5.6 });
  striker.at(G6).jogTo([19, 0, 1.5], { speed: 4.3 });
  gr2.at(G6 + 0.15).jogTo([20, 0, -3.5], { speed: 5.0 });
  gr4.at(G6 + 0.05).jogTo([21, 0, 5], { speed: 5.0 });
  const B6 = W.split - 0.2;
  sealey.at(B6).jogTo([-27.2, 0, 1.8], { speed: 7 });
  bar3.at(B6 + 0.1).jogTo([-27, 0, -2.2], { speed: 7 });
  bar5.at(B6 + 0.05).jogTo([-25.5, 0, 0.2], { speed: 7 });
  thorne.at(B6).jogTo([27.2, 0, -2.0], { speed: 7 });
  bar4.at(B6 + 0.1).jogTo([26.8, 0, 2.2], { speed: 7 });
  bar6.at(B6 + 0.05).jogTo([25.3, 0, 0], { speed: 7 });
  const ball6 = football();
  g.add(ball6);
  // board-game pucks under everyone, and glowing arrows for where they run
  const pucks = [];
  for (const r of [...B, ...Gr]) {
    const col = r === stoute ? '#ef8a2a' : r === grKeeper ? '#8a4ab8' : B.includes(r) ? '#3f7af0' : '#3fd06a';
    const p = M(new THREE.RingGeometry(0.55, 0.85, 28), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.4), transparent: true, opacity: 0.9, depthWrite: false }), { rot: [-PI / 2, 0, 0], cast: false });
    p.renderOrder = 3;
    p.userData.floats = true;
    g.add(p);
    pucks.push([p, r]);
  }
  const arrows = [
    [arrow(24, '#3fd06a'), [-1, 0.02, -3.2], PI, W.either - 0.2], [arrow(24, '#3fd06a'), [1, 0.023, 3.2], 0, W.either - 0.2],
    [arrow(22, '#3f7af0'), [-3, 0.028, 6.5], PI, W.split], [arrow(22, '#3f7af0'), [3, 0.031, -6.5], 0, W.split],
  ];
  for (const [a, p, yaw] of arrows) { a.position.set(...p); a.rotation.y = yaw; a.userData.floats = true; g.add(a); }

  // ---------- s7 at goal B: a Grenada shot at their own goal is blocked; full time ----------
  const T7 = CUT.s7 - 0.3, Y7 = 1.83, K7 = W.nobody + 0.1;
  S(gr3, T7, [21.8, 0, 2.2], Y7);
  const P7 = kickSpot(21.8, 2.2, Y7), HIT7 = [26.55, 0.42, 1.02], HT7 = K7 + 0.3;
  gr3.at(K7 - 0.55).kick(P7, { at: K7 });
  gr3.at(K7 + 0.6).handsUp(1.2, { face: 'angry', high: 0.8 });
  S(bar4, T7, [26.9, 0, 1.0], -PI / 2 + 0.22);
  bar4.at(HT7 - 0.45).kick(HIT7, { at: HT7, foot: 'R', wind: 0.3 });
  bar4.at(HT7 + 0.6).face('smug');
  S(bar6, T7, [28.6, 0, -2.8], -PI / 2 - 0.15);
  bar6.at(K7 - 0.3).handsUp(1.4, { face: 'worried', high: 0.3 });
  S(bar5, T7, [28.4, 0, 2.9], -PI / 2 - 0.35);
  bar5.at(HT7 + 0.2).handsUp(1.0, { face: 'laugh', high: 1.0 });
  S(gr4, T7, [23.6, 0, -3.4], 1.2);
  gr4.at(CUT.s7).jogTo([25.4, 0, -2.6], { speed: 2.2 });
  S(ref, T7, [15.5, 0, 4.6], PI / 2 + 0.25);
  ref.at(W.twotwo2 - 0.15).point([15.6, 9, 4.8], { hand: 'R', hold: 1.2 }).face('stern');
  ref.at(W.twotwo2 - 0.15).reach([15.79, 1.38, 4.53], { hand: 'L', hold: 0.9 }); // the whistle to his mouth
  const ball7 = football(); ball7.userData.floats = true;
  g.add(ball7);
  const shot7 = [{ t0: -99, p0: P7 }, { t0: K7, p0: P7, p1: HIT7, dur: 0.3 }, { t0: HT7, p0: HIT7, p1: [17.5, 2.4, 8.5], dur: 0.75 }];

  // ---------- s8 extra time: the golden goal, and the board flips to 4-2 ----------
  const T8 = CUT.s8 - 0.3, K8 = W.scored3 + 0.04;
  const Y8 = 1.114;
  S(thorne, T8, [11.8, 0, -1.0], 2.0);
  thorne.at(T8 + 0.02).jogTo([18.9, 0, -4.35], { speed: 6.0, yaw: Y8 });
  const P8 = kickSpot(18.9, -4.35, Y8);
  thorne.at(K8 - 0.55).kick(P8, { at: K8 });
  thorne.at(K8 + 0.6).jogTo([23.5, 0, -9.5], { speed: 4.2 });
  thorne.at(K8 + 0.7).handsUp(2.4, { face: 'laugh', high: 1.0 });
  S(grKeeper, T8, [29.1, 0, -0.2], -PI / 2);
  grKeeper.at(K8 + 0.05).turnTo(-0.5, { dur: 0.15 });
  grKeeper.at(K8 + 0.1).reach([28.85, 0.4, 0.5], { hand: 'L', hold: 1.4 }).face('shock');
  S(gr2, T8, [12.6, 0, 0.4], 2.0);
  gr2.at(T8 + 0.1).jogTo([17.4, 0, -1.9], { speed: 4.6 });
  gr2.at(K8 + 0.5).facepalm(1.6);
  S(bar3, T8, [15.0, 0, -1.5], 1.4);
  bar3.at(T8 + 0.1).jogTo([20.5, 0, -0.5], { speed: 4.0 });
  bar3.at(K8 + 0.5).handsUp(2.0, { face: 'laugh', high: 1.0 });
  const ball8 = football(); ball8.userData.floats = true;
  const net8 = [netX(1, 0.85), 0.85, 1.8];
  g.add(ball8);

  // ---------- s9 the touchline at dusk: the coach and the reporter ----------
  const CP = [1.0, 0, 21.9], CY = PI + 0.1;
  S(coach, CUT.s9 - 0.3, CP, CY);
  const clip = clipboard(); clip.userData.floats = true; // (held, then thrown)
  g.add(clip);
  coach.at(CUT.s9 - 0.3).hold(clip, { hand: 'R', grip: { pos: [0, 0.14, 0.04], rot: [0.2, 0, 0] }, carry: [0.42, -0.3, 0.55] });
  coach.at(CUT.s9 - 0.3).reach(() => { const p = clip.getWorldPosition(new THREE.Vector3()); g.worldToLocal(p); return [p.x, p.y + 0.02, p.z]; }, { hand: 'L', hold: W.furious - 0.4 - CUT.s9 + 0.3 }).face('stern');
  const THROW = W.furious + 0.06, LAND = [1.45, 0.012, 21.05];
  coach.at(THROW - 0.42).swing([1.15, 0.55, 21.45], { at: THROW, wind: 0.32, hand: 'R' }).face('angry');
  cast.attach(clip, THROW, null);
  coach.at(W.ifeel - 0.05).says(0.75);
  coach.at(W.football - 0.05).says(2.8);
  coach.at(W.ifeel + 0.1).handsUp(1.0, { face: 'angry', high: 0.15 });
  coach.at(W.football + 0.1).point([-6, 1.0, 0], { hand: 'R', hold: 0.9 });
  coach.at(W.against + 0.5).handsUp(1.1, { face: 'angry', high: 0.15 });
  coach.at(W.notfor - 0.1).shakeHead(2);
  coach.at(CUT.s9).lookAt([1.6, 1.65, 17.4], { dur: 2.0 });
  coach.at(W.james + 0.2).lookAt(rep, { dur: 1.0 });
  coach.at(W.ifeel - 0.2).lookAt([1.5, 1.62, 18.0], { dur: 4.2 });
  const mic = microphone(); mic.scale.setScalar(1.7);
  g.add(mic);
  rep.at(-10).hold(mic, { hand: 'R', grip: { pos: [0, 0.06, 0.02], rot: [0.9, 0, 0] } });
  rep.at(CUT.s9 - 0.3).reach([1.72, 1.37, 21.97], { hand: 'R', hold: 7 });
  rep.at(CUT.s9 - 0.3).lookAt(coach, { dur: 7 });
  rep.at(THROW + 0.05).flinch(0.6);
  const tvc = at(tvCamera(), 3.3, 0, 22.9, -2.3), tape = new THREE.Group();
  tape.add(M(rbox(0.6, 0.42, 0.42, 0.03), paint('#3a3a44', { roughness: 0.4 }), { at: [0, 0.21, 0] }));
  const tr = tapeRecorder(); tr.position.y = 0.42; tape.add(tr);
  g.add(tvc, at(tape, -0.6, 0, 22.9, 0.3));

  // ---- footfall dust (only for the visits on grass near the camera) ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'run' || e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 2, size: 0.2, color: '#a9b48a', life: 0.45, spread: 0.18, opacity: 0.22, seed: Math.round(e.t * 100) });
  timed.push((t) => dust.update(t));

  // ---- ball paths for every visit ----
  // a dribble: the ball rolls ahead of the runner, touched on every other stride
  const dribble = (r, t) => { const p = r.rootAt(t), q = r.rootAt(t - 0.1), f = fwd(p.yaw); const mv = Math.min(1, Math.hypot(p.x - q.x, p.z - q.z) * 20); const k = 0.36 + mv * (0.06 + 0.12 * Math.abs(Math.sin(t * 5.2))); return [p.x + f[0] * k + right(p.yaw)[0] * 0.05, BR, p.z + f[1] * k + right(p.yaw)[1] * 0.05]; };
  // a shot into a net: the flight, the net catching it (bulging), the ball dropping inside
  const NET_DUR = 0.24;
  const bulgeAt = (tImp, t) => { const u = t - tImp; return u < 0 ? 0 : 0.5 * (1 - Math.exp(-u * 30)) * Math.exp(-u * 3.4); };
  const shot = (p0, p1, tK, dur, side) => [
    { t0: -99, p0 }, { t0: tK, p0, p1, dur },
    { t0: tK + dur + NET_DUR, p0: [p1[0] + side * bulgeAt(tK + dur, tK + dur + NET_DUR) * 0.9, p1[1], p1[2]], drop: [-side * 0.5, 0], e: 0.35 },
  ];
  const ballAt = (segs, t, side) => {
    const s = segs.findLast((x) => t >= x.t0);
    if (s && s.p1 && side && t > s.t0 + s.dur) { const b = bulgeAt(s.t0 + s.dur, t); return [s.p1[0] + side * b * 0.9, s.p1[1] - 0.25 * (t - s.t0 - s.dur), s.p1[2]]; }
    return pathAt(segs, t);
  };
  const hookPath = shot(HSP, hookShot[1].p1, KH, 0.36, -1);
  const path3 = (t) => (t < K3 - 0.05 ? dribble(striker, Math.min(t, K3 - 0.05)) : ballAt(shot(dribble(striker, K3 - 0.05), net3, K3, 0.42, -1), t, -1));
  const path2a = (t) => (t < K2A - 0.05 ? dribble(thorne, Math.min(t, K2A - 0.05)) : ballAt(shot(dribble(thorne, K2A - 0.05), net2a, K2A, 0.48, 1), t, 1));
  const path2 = (t) => (t < K2 - 0.05 ? dribble(bar3, Math.min(t, K2 - 0.05)) : ballAt(shot(dribble(bar3, K2 - 0.05), net2, K2, 0.48, 1), t, 1));
  const path8 = (t) => (t < K8 - 0.05 ? dribble(thorne, Math.min(t, K8 - 0.05)) : ballAt(shot(dribble(thorne, K8 - 0.05), net8, K8, 0.45, 1), t, 1));
  const path4full = [...ball4, ...shot(K4P, ball4[3].p1, K4, 0.38, -1).slice(2)];
  const path4 = (t) => ballAt(path4full, t, -1);
  const path6 = (t) => (t < G6 ? [1.5 + 0.42, BR, 3.2] : dribble(striker, t));
  const path7 = (t) => pathAt(shot7, t);
  const spin = (b, f, t) => { const p = f(t), q = f(t - 0.04); b.position.set(...p); const d = Math.hypot(p[0] - q[0], p[2] - q[2]); if (d > 1e-4) b.rotation.y = Math.atan2(p[0] - q[0], p[2] - q[2]); b.children[0].rotation.x = (t * 0 + (p[0] + p[2]) / BR) % (2 * PI); };

  // ---- the shots ----
  const shots = [
    // the hook: behind goal A's net, through the mesh to the defender; he smashes it at us into the net
    { name: 'hook: inside the goal, he kicks it into his own net', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN_A, shadow: 26, pace: 'push',
      T: [CUT.s1, W.own, CUT.s2], pos: [[-31.25, 0.96, 0.72], [-31.0, 0.98, 0.66], [-30.8, 1.0, 0.62]],
      look: [[-22, 0.92, 0.3], [-22, 0.9, 0.3], [-22, 0.88, 0.3]], fov: [25, 24, 23], focusOn: [-22.2, 0.9, 0.35], K: 70, band: 0.05 },
    // 2-0: behind the forward up to goal B, landing on the scoreboard as it flips
    { name: 'stadium: the forward scores, the board flips to 2-0', from: CUT.s2, to: CUT.s3, in: 'cut', mood: SUN_A, shadow: 34, pace: 'push',
      T: [CUT.s2, K2A, W.hadto, W.two0, CUT.s3], pos: [[6.0, 2.2, 4.8], [8.8, 2.3, 4.25], [11.2, 2.48, 3.8], [13.8, 2.68, 3.35], [14.5, 2.73, 3.25]],
      look: [[24, 2.6, 1.2], [26, 2.9, 1.2], [28.5, 3.3, 1.3], [33.5, 4.2, 1.5], [34.5, 4.4, 1.5]], fov: [36, 36, 37, 40, 40], focus: [13, 12, 12, 14, 15], K: 50, band: 0.03 },
    // 83': high behind the striker, pushing toward goal A; he scores and runs back at us cheering
    { name: 'goal A: Grenada score in the 83rd minute', from: CUT.s3, to: CUT.s4, in: 'whip', mood: SUN_B, shadow: 30, pace: 'push',
      T: [CUT.s3, K3, W.out, CUT.s4], pos: [[-4.2, 4.6, 6.4], [-7.6, 3.8, 5.6], [-8.4, 3.3, 5.6], [-8.48, 3.27, 5.6]],
      look: [[-23, 0.6, -0.4], [-24, 0.8, -0.4], [-20.5, 1.0, 0.7], [-20.3, 1.01, 0.76]], fov: [36, 36, 36, 36], focus: [16, 14, 9, 8], K: 50, band: 0.04 },
    // 87': on the pitch just outside goal A's near post, pushing in: Sealey turns toward his own goal, so toward us, and strikes past the lens
    { name: 'goal A: the own goal in the 87th minute', from: CUT.s4, to: CUT.s5, in: 'cut', mood: SUN_B, shadow: 26, pace: 'push',
      T: [CUT.s4, TRAP, K4, W.twotwo, CUT.s5], pos: [[-30.7, 1.6, 6.45], [-29.8, 1.54, 5.95], [-29.1, 1.5, 5.57], [-28.75, 1.5, 5.37], [-28.65, 1.5, 5.32]],
      look: [[-22.3, 1.0, 1.65], [-22.3, 1.0, 1.65], [-22.25, 0.98, 1.7], [-22.2, 1.0, 1.7], [-22.2, 1.0, 1.7]], fov: [32, 31, 30, 30, 30], focusOn: [-22.2, 0.9, 1.7], K: 40, band: 0.04 },
    // the bench: on the grass, looking into the dugout
    { name: 'touchline: the Grenada bench laughs', from: CUT.s5, to: CUT.s6, in: 'whip', mood: SUN_BENCH, shadow: 16, pace: 'push',
      T: [CUT.s5, CUT.s6], pos: [[-6.0, 1.8, 16.1], [-5.95, 1.64, 18.1]], look: [[-5.95, 1.0, 24.0], [-5.95, 1.0, 24.0]], fov: [42, 42], focusOn: [-5.9, 1.1, 23.6], K: 50, band: 0.05 },
    // the board game: from high over the middle down to a high view from behind goal A
    { name: 'pitch from above: either net, guard both', from: CUT.s6, to: CUT.s7, in: 'cut', mood: SUN_HIGH, shadow: 60, pace: 'push',
      T: [CUT.s6, W.either, W.through, W.both, CUT.s7], pos: [[-22.05, 76.9, 0.4], [-24.03, 67.87, 0.4], [-25.81, 55.72, 0.4], [-26.36, 43.94, 0.4], [-26.5, 40.7, 0.4]],
      look: [[0, 0, 0], [0, 0, 0], [-1, 0, 0], [-2.5, 0, 0], [-3, 0, 0]], fov: [44, 44, 44, 44, 44], focus: [80, 72, 61, 50, 47], K: 10, band: 0.02, hazeD: 0.0025 },
    // goal B: the Grenada shot at their own net is blocked; the referee blows for full time behind
    { name: 'goal B: nobody scores; full time', from: CUT.s7, to: CUT.s8, in: 'cut', mood: SUN_B, shadow: 26, pace: 'push', foreground: true,
      T: [CUT.s7, HT7, W.twotwo2, CUT.s8], pos: [[32.9, 4.5, 0.6], [32.6, 4.4, 0.65], [32.45, 4.35, 0.7], [32.35, 4.3, 0.7]],
      look: [[24.0, 0.8, 1.6], [23.6, 0.9, 1.8], [22.0, 1.1, 2.4], [21.6, 1.15, 2.5]], fov: [40, 40, 40, 40], focus: [11, 11, 12, 12], K: 45, band: 0.04 },
    // extra time: from the side of the box; the golden goal, then up to the board flipping to 4-2
    { name: 'goal B: the golden goal in extra time, 4-2', from: CUT.s8, to: CUT.s9, in: 'flash', mood: SUN_LATE, shadow: 30, pace: 'push',
      T: [CUT.s8, K8, W.four, CUT.s9], pos: [[10.0, 1.7, -7.7], [12.3, 1.9, -6.8], [15.0, 3.2, -5.7], [15.6, 3.5, -5.45]],
      look: [[30, 2.6, -0.4], [32.5, 3.0, -0.1], [40, 7.0, 0.3], [41, 7.4, 0.3]], fov: [38, 38, 36, 35], focus: [14, 18, 28, 28], K: 45, band: 0.03 },
    // the touchline at dusk: the coach and the reporter, the dugout behind
    { name: 'touchline: the coach is furious', from: CUT.s9, to: CUT.s10, in: 'whip', mood: DUSKM, shadow: 14, pace: 'push',
      T: [CUT.s9, THROW, W.football, CUT.s10], pos: [[1.55, 1.8, 14.5], [1.55, 1.72, 15.7], [1.55, 1.66, 16.5], [1.55, 1.62, 16.95]],
      look: [[1.55, 1.22, 22.1], [1.55, 1.22, 22.1], [1.55, 1.26, 22.1], [1.55, 1.28, 22.1]], fov: [38, 38, 38, 38], focusOn: [1.2, 1.3, 22.0], K: 50, band: 0.05 },
  ];
  shots.push(loopBack(shots[0], CUT.back, LEN - 1 / 30, { lead: 0.15, name: 'loop: back behind the net, frame 0' }));

  // ---- labels ----
  const BD = [41.2, 0, 0]; // the scoreboard's place on the stand, for pills beside it
  const labels = [
    ['JAN 1994', { at: [32, 12.2, 0.5], from: W.january, to: W.barbados - 0.12, size: 0.06 }],
    ['BARBADOS v GRENADA', { at: [32, 12.2, 0.5], from: W.barbados, to: W.hadto - 0.1, size: 0.045 }],
    ['MUST WIN BY 2', { at: [30, 2.9, 0.8], from: W.hadto + 0.05, to: W.led - 0.05, size: 0.055, rim: '#f2c230', icon: 'tri' }],
    ['2–0', { at: [37, 3.6, -1.0], from: W.two0, to: CUT.s3 - 0.05, size: 0.07, rim: '#3f7af0' }],
    ["83'", { at: [-27, 3.6, -3.2], from: W.m83, to: W.twoone - 0.05, size: 0.065 }],
    ['2–1', { at: [-29, 3.4, -1.0], from: W.twoone, to: W.barbados2 - 0.05, size: 0.07, rim: '#3fd06a' }],
    ['BARBADOS OUT', { at: [-25, 3.6, -1.0], from: W.barbados2, to: CUT.s4 - 0.05, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ["87'", { at: [-26, 2.9, -1.2], from: W.three, to: W.terry - 0.12, size: 0.065 }],
    ['TERRY SEALEY', { at: [-21.8, 2.3, 1.5], from: W.terry, to: W.turned, size: 0.05 }],
    ['2–2', { at: [-29.6, 3.2, -1.2], from: K4 + 0.45, to: CUT.s5 - 0.05, size: 0.075, rim: '#ff6b5a' }],
    ['EITHER NET', { at: [0, 3, 0], from: W.either, to: W.split - 0.1, size: 0.06, rim: '#3fd06a' }],
    ['GRENADA THROUGH', { at: [0, 3, -9], from: W.through - 0.1, to: W.split - 0.1, size: 0.05, icon: 'tick', rim: '#3fd06a' }],
    ['GUARD BOTH', { at: [-4, 3, 0], from: W.guarded, to: CUT.s7 - 0.05, size: 0.06, rim: '#3f7af0' }],
    ['NO GOAL', { at: [26.6, 2.6, 0.2], from: HT7 + 0.1, to: W.twotwo2 - 0.05, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ['FULL TIME 2–2', { at: [16, 3.4, 4.6], from: W.twotwo2, to: CUT.s8 - 0.05, size: 0.055 }],
    ['EXTRA TIME', { at: [24, 3.2, -2.4], from: W.extra, to: W.scored3 - 0.1, size: 0.06, rim: '#f2c230' }],
    ['GOLDEN GOAL', { at: [29.5, 3.6, 2.2], from: W.scored3 + 0.35, to: W.four - 0.1, size: 0.06, rim: '#f2c230', icon: 'tri' }],
    ['4–2', { at: [40, 3.9, 1.5], from: W.four, to: CUT.s9 - 0.05, size: 0.075, rim: '#3f7af0' }],
    ['BARBADOS THROUGH', { at: [36, 2.6, 1.5], from: W.four + 0.35, to: CUT.s9 - 0.05, size: 0.05, icon: 'tick', rim: '#49d67c' }],
    ['JAMES CLARKSON', { at: [0.4, 2.35, 22.0], from: W.james, to: W.ifeel - 0.1, size: 0.05 }],
    ['GRENADA COACH', { at: [0.4, 2.0, 22.0], from: W.james + 0.3, to: W.ifeel - 0.1, size: 0.04, rim: '#3fd06a' }],
  ];

  // ---- the scoreboard through the match ----
  const showBoard = (t) => {
    const sh = board.userData.show;
    if (t < CUT.s2) { sh('b', '2', '2', -99, t); sh('gr', '1', '1', -99, t); sh('c', "87'", "87'", -99, t); return; }
    if (t < CUT.s3) { if (t < 7.5) sh('b', '0', '1', K2A + 0.55, t); else sh('b', '1', '2', W.two0 - 0.1, t); sh('gr', '0', '0', -99, t); sh('c', "75'", "75'", -99, t); return; }
    if (t < W.twotwo) { sh('b', '2', '2', -99, t); sh('gr', '0', '1', W.twoone - 0.1, t); sh('c', "83'", t < CUT.s4 ? "83'" : "87'", -99, t); return; }
    if (t < CUT.s8) { sh('b', '2', '2', -99, t); sh('gr', '1', '2', W.twotwo, t); sh('c', "87'", "90'", W.fulltime, t); return; }
    sh('b', '2', '4', W.four - 0.1, t); sh('gr', '2', '2', -99, t); sh('c', 'ET', 'ET', -99, t);
  };

  return {
    g, cast, shots, labels,
    update(gt) {
      const t = gt >= CUT.back ? gt - LEN : gt; // the loop shot shows this place just before frame 0
      const v = (a, b) => between(t, a, b);
      const hook = t < CUT.s2, s2 = v(CUT.s2, CUT.s3), s3 = v(CUT.s3, CUT.s4), s4 = v(CUT.s4, CUT.s5), s5 = v(CUT.s5, CUT.s6);
      const s6 = v(CUT.s6, CUT.s7), s7 = v(CUT.s7, CUT.s8), s8 = v(CUT.s8, CUT.s9), s9 = t >= CUT.s9;
      const show = {
        hookSealey: hook, stoute: s3 || s4 || s6, sealey: s3 || s4 || s6, thorne: s2 || s6 || s8, bar3: s2 || s6 || s8, bar4: s3 || s6 || s7,
        bar5: s6 || s7, bar6: s6 || s7, grKeeper: s2 || s6 || s8, striker: s3 || s6, gr2: s2 || s6 || s8, gr3: s6 || s7, gr4: s6 || s7, gr5: s6,
        referee: s7, assistant: s5, sub0: s5, sub1: s5, coach: s5 || s9, reporter: s9,
      };
      for (const ro of cast.roles) ro.actor.g.visible = !!show[ro.name];
      cast.update(t);
      for (const f of timed) f(t);
      // balls
      hookBall.visible = hook; ball2.visible = s2; ball2b.visible = s2; ball3.visible = s3; ball4m.visible = s4; ball6.visible = s6; ball7.visible = s7; ball8.visible = s8;
      if (hook) spin(hookBall, (u) => ballAt(hookPath, u, -1), t);
      if (s2) { spin(ball2, path2a, t); spin(ball2b, path2, t); }
      if (s3) spin(ball3, path3, t);
      if (s4) spin(ball4m, path4, t);
      if (s6) spin(ball6, path6, t);
      if (s7) spin(ball7, path7, t);
      if (s8) spin(ball8, path8, t);
      // the nets
      const imp = (tImp, p) => [p[1], p[2], bulgeAt(tImp, t)];
      const a = hook ? imp(KH + 0.36, hookShot[1].p1) : s3 ? imp(K3 + 0.42, net3) : s4 ? imp(K4 + 0.38, ball4[3].p1) : [1, 0, 0];
      goalA.userData.bulge(a[0], a[1], a[2]);
      const b = s2 ? (t < K2 + 0.3 ? imp(K2A + 0.48, net2a) : imp(K2 + 0.48, net2)) : s8 ? imp(K8 + 0.45, net8) : [1, 0, 0];
      goalB.userData.bulge(b[0], -b[1], b[2]); // (goal B is turned round: its own z runs the other way)
      // the board-game pucks and arrows (s6 only)
      for (const pp of pucks) { const [p, r] = pp; p.visible = s6; if (s6) { const q = r.rootAt(t); p.position.set(q.x, 0.045 + 0.0025 * pucks.indexOf(pp), q.z); } }
      for (const [a2, , , t0] of arrows) a2.userData.grow(s6 ? ease((t - t0) / 0.7) : 0);
      // the clipboard: thrown down on "furious", it lands flat and skids
      clip.visible = s9;
      if (s9 && t >= THROW) {
        const u = t - THROW, T = 0.32, k = Math.min(1, u / T);
        clip.position.set(1.15 + (LAND[0] - 1.15) * (k + 0.15 * Math.min(1, Math.max(0, u - T) * 3)), Math.max(LAND[1], 0.55 + (LAND[1] - 0.55) * k * k), 21.45 + (LAND[2] - 21.45) * k);
        clip.rotation.set(-PI / 2 * Math.min(1, k * 1.2), 0.4 * k, 0);
      }
      mic.visible = s9;
      tvc.visible = s9; tape.visible = s9;
      for (const f of lights) f.userData.setLit(s9);
      showBoard(t);
    },
  };
}
