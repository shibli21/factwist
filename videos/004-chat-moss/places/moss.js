// 004 place: CHAT MOSS, the bog. Four spots on one moss, each with its own acting:
//   HOOK   x = 0      shot 1   Stephenson on his floating line; a navvy steps off it and sinks to the knees
//   CHAT   x = -70    shot 3   the CHAT MOSS sign, a probing rod that vanishes (30 FT DEEP), Dixon slips off the plank
//   TIP    x = -140   shot 5   Stephenson starts; three wagons tip spoil off the bank head, it sinks; the staff does not move
//   BOARD  x = -215   shot 6   the directors meet on the bog, ready to quit; Stephenson bangs the table: keep going
// Only the spot on screen is drawn. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, drum, crate, lampPole, plankTex, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, puffs, glint } from '@kit/toy/fx.js';
import { sideChair, paperStack, inkwell } from '@kit/toy/furniture.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { STEPHENSON, NAVVY, DIXON, DIRECTOR, LOCAL } from '../crew.js';
import { bogGround, pools, heather, cotton, birch, farBelt, floatLine, peg, plank, spade, heldSpade, wheelbarrow, turfStack, tarBarrel, hurdle, heatherBundle, hut, levelTripod, signBoard, tipWagon, spoil, RAIL_Y, MAT_H, GRAVEL_H, SLEEPER_H } from '../bog.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const between = (t, a, b) => t >= a && t < b;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const BOG = { ...MOOD.GOLDEN, sat: 1.24, hazeD: 0.0085 }; // the moss is muddy: a little more colour, a little less haze
const SUN = sunAt(BOG, 58, 22);
const SUN_TIP = sunAt(BOG, 70, 20);
const SUN_BOARD = sunAt(BOG, 40, 24);
const DECK = MAT_H + GRAVEL_H + SLEEPER_H; // standing height on the sleepers
const CHAT = -70, TIP = -140, BOARD = -215;
const BANK_H = 0.55, HEAD = TIP - 2; // the bank head: spoil is tipped off it here
const MUD = ['#3a2e24', '#5a4836'];

function strawTex() { return canvasTex(64, 256, (c, w, h) => { for (let y = 0; y < h; y += 16) { c.fillStyle = (y / 16) % 2 ? '#efe9dc' : '#c44140'; c.fillRect(0, y, w, 16); } c.fillStyle = '#2a2430'; for (let y = 0; y < h; y += 16) c.fillRect(0, y, w * 0.4, 2); }); }

export function buildMoss() {
  const g = new THREE.Group();
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const timed = [];
  const mud = puffs(), dust = puffs();
  g.add(mud.g, dust.g);

  // ---- the moss everywhere, and a low wooded rise far off ----
  const ground = bogGround(1100, 700, 3);
  ground.position.set(-110, 0, -60);
  g.add(ground);
  const belt = farBelt(420, 7);
  at(belt, -105, -1, -175);
  g.add(belt);

  // shared dressing for a spot: heather, cotton grass, pools, birch scrub, kept off the paths
  function moorAround(grp, x0, seed, keep) {
    const k = (x, z) => keep(x, z);
    grp.add(heather([x0 - 34, -40, x0 + 34, 22], 5200, seed, k), cotton([x0 - 30, -30, x0 + 30, 20], 520, seed + 1, k));
    grp.add(pools([x0 - 34, -44, x0 + 34, 18], 26, seed + 2, k, [0.6, 2.6]));
    const r = rng(seed + 5);
    for (let i = 0; i < 16; i++) {
      const x = x0 - 40 + r() * 80, z = -60 + r() * 40;
      grp.add(at(birch(3 + r() * 3.5, seed + i), x, 0, z, r() * 6));
    }
  }

  // ================= HOOK =================
  const hook = new THREE.Group();
  g.add(hook);
  const line1 = floatLine(130, { seed: 1 });
  at(line1, 0, 0, 6, Math.PI / 2); // runs away from the camera, along -z
  hook.add(line1);
  moorAround(hook, 0, 11, (x, z) => Math.abs(x) > 2.2 && !(x > 1.6 && x < 4 && z > 1 && z < 4.5));
  hook.add(at(turfStack(4, 3), -4.2, 0, -1.5, 0.3), at(tarBarrel(), -3.0, 0, 1.4), at(tarBarrel(true), -3.4, 0, 2.6, 0.7), at(heatherBundle(2), -2.6, 0, -3.4, 0.4), at(heatherBundle(3), -3.1, 0, -4.2, 1.1));
  hook.add(at(hurdle(), -3.8, 0, -7, 0.1), at(hurdle(), -3.7, 0.07, -7.1, 0.16), at(wheelbarrow(), 3.6, 0, -2.6, 2.4), at(spade(0.25), 3.2, 0, -0.6, 0.6), at(peg('#e3b23a'), 2.6, 0, -9), at(peg('#c44140'), 2.6, 0, -18), at(peg('#e3b23a'), 2.6, 0, -27));
  hook.add(at(hut(2), -9, 0, -16, 0.4), at(lampPole(4, false), 2.4, 0, -5.5, Math.PI));
  const steph1 = add('steph1', STEPHENSON, { at: [-0.2, DECK, 1.3], yaw: 0.75, face: 'smug' });
  steph1.at(-1).handsOnHips();
  steph1.at(0.3).lookAt([4, 1.4, 9], { dur: 1.6 });
  steph1.at(2.05).lookAt([2.6, 0.9, 2.6], { dur: 1.3 }).after(0.3).point([2.6, 0.5, 2.6], { hand: 'L', hold: 1.0 });
  const nav1 = add('navvy1', NAVVY[0], { at: [1.2, DECK, 1.0], yaw: 1.3, face: 'calm' });
  const sp1 = heldSpade();
  g.add(sp1);
  cast.attach(sp1, -10, nav1.actor.sockets.handR, { pos: [0, 0.32, 0.02], rot: [0.15, 0, 0] });
  nav1.at(-10).carry({ hand: 'R', carry: [0.45, -0.55, 0.3] });
  nav1.at(0.85).walkTo([2.65, 0, 2.7], { speed: 2.0 }).then.sinkInto({ depth: 0.5, dur: 0.5, flail: 0.8 });
  nav1.at(1.74).lookAt([6, 1.4, 9], { dur: 1.5 });
  mud.burst(1.8, [2.65, 0.05, 2.7], { count: 8, size: 0.35, color: MUD, life: 0.9, spread: 0.45, opacity: 0.6, rise: 0.1, seed: 2 });

  // ================= CHAT =================
  const chat = new THREE.Group();
  g.add(chat);
  const PLANK_X = CHAT;
  for (let i = 0; i < 9; i++) chat.add(at(plank(3.05), PLANK_X, 0, 5.5 - i * 3, Math.PI / 2 + (i % 2 ? 0.02 : -0.015)));
  moorAround(chat, CHAT, 21, (x, z) => Math.abs(x - PLANK_X) > 0.4 && !(Math.abs(x - PLANK_X + 0.62) < 0.7 && Math.abs(z + 2.5) < 0.7) && !(x > CHAT + 2 && x < CHAT + 7 && z > -1 && z < 5) && !(x < CHAT - 2 && x > CHAT - 6 && z > 5));
  const sign = signBoard(['CHAT MOSS'], { w: 2.6, h: 0.9, post: 1.7, bg: '#efe6d0', lean: 0.03 });
  at(sign, CHAT - 3.6, 0, 7.4, 0.35);
  chat.add(sign);
  for (let i = 0; i < 6; i++) chat.add(at(peg(i % 2 ? '#c44140' : '#e3b23a'), CHAT + 1.4, 0, 2 - i * 6));
  chat.add(at(levelTripod(), CHAT - 5.6, 0, 2.6, -0.6), at(turfStack(3, 5), CHAT - 4.4, 0, 1.2, 0.4), at(tarBarrel(), CHAT - 3.6, 0, 3.4), at(heatherBundle(5), CHAT - 2.6, 0, 4.6, 0.3), at(spade(-0.2), CHAT + 3.0, 0, 6.2, 0.2), at(wheelbarrow('#3f6a66'), CHAT - 5.4, 0, 4.4, 0.6), at(hut(4), CHAT - 12, 0, -8, 0.6), at(crate(0.6, 3), CHAT + 5.3, 0, 5.4, 0.4));
  // the probing rod: an iron rod pushed down into the peat until it is gone
  const ROD = [CHAT + 3.9, 1.9], RX = ROD[0], RZ = 1.6;
  const rod = ink(M(cyl(0.022, 1.9, 8), iron(0.35)), 0.008);
  chat.add(rod);
  const rodBottom = (t) => -1.45 * ease((t - 9.95) / 1.45) - 0.12 * clamp01((t - 11.4) / 0.4);
  timed.push((t) => { rod.position.set(RX, rodBottom(t) + 0.95, RZ); });
  const prober = add('prober', NAVVY[2], { at: [RX - 0.1, 0, RZ - 0.62], yaw: 0.5, face: 'calm' }); // behind the rod, a little to its side: faces the camera
  // he lets go once the rod top is below his waist (following it down bows his head: only the cap shows); the rod sinks on
  const grip = (t) => [RX, Math.max(0.85, Math.min(1.35, rodBottom(t) + 1.85)), RZ];
  prober.at(9.3).reach(grip, { hand: 'L' }).reach((t) => { const p = grip(t); return [p[0], p[1] - 0.12, p[2]]; }, { hand: 'R' });
  // watches the rod top go down, then looks up at us, wide-eyed, on "thirty feet" (looking at his feet shows only his cap)
  prober.at(9.3).lookAt([RX, 1.1, RZ], { dur: 0.4 }).after(0.5).lookAt([CHAT + 4.6, 1.6, 7], { dur: 0.6 }).face('wide');
  mud.burst(10.0, [RX, 0.04, RZ], { count: 4, size: 0.2, color: MUD, life: 0.8, spread: 0.2, opacity: 0.5, seed: 7 });
  // Dixon walks the planks toward us, slips off, sinks; Locke behind him kneels and reaches for his hand
  const dixon = add('dixon', DIXON, { at: [PLANK_X, 0.05, -4.6], yaw: 0, face: 'calm' });
  dixon.at(11.0).walkTo([PLANK_X, 0.05, -2.9], { speed: 1.45 }).then.walkTo([PLANK_X - 0.62, 0, -2.5], { speed: 1.6, yaw: -0.45 }).then.sinkInto({ depth: 0.6, dur: 0.55 });
  dixon.at(13.9).sinkInto({ depth: 0.33, dur: 0.5, flail: 1.2 });
  const locke = add('locke', NAVVY[1], { at: [PLANK_X, 0.05, -7.6], yaw: 0, face: 'calm' });
  locke.at(10.3).walkTo([PLANK_X, 0.05, -5.0], { speed: 1.3 }).then.walkTo([PLANK_X, 0.05, -3.3], { speed: 2.6 }).then.kneel({ yaw: -0.75 }); // behind Dixon, facing us
  locke.at(13.2).lookAt(dixon).face('worried');
  locke.at(14.0).reach(() => { const r = dixon.rootAt(14.0); return [r.x + 0.3, r.y + 1.3, r.z - 0.05]; }, { hand: 'R' });
  for (const [tt, x] of [[12.95, PLANK_X - 0.62], [13.95, PLANK_X - 0.62]]) mud.burst(tt, [x, 0.05, -2.5], { count: 9, size: 0.38, color: MUD, life: 1.0, spread: 0.55, opacity: 0.62, rise: 0.12, seed: Math.round(tt * 10) });

  // ================= TIP =================
  const tip = new THREE.Group();
  g.add(tip);
  const bankMat = mapped(canvasTex(256, 128, (c, w, h) => { const r = rng(4); c.fillStyle = '#4a3628'; c.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { c.fillStyle = ['#3a2a20', '#5a4430', '#6a5038'][i % 3]; c.fillRect(r() * w, r() * h, 3 + r() * 8, 2 + r() * 5); } }, { repeat: [10, 1] }), 0.95);
  tip.add(M(rbox(34, BANK_H, 9, 0.12), bankMat, { at: [HEAD - 17, BANK_H / 2 - 0.02, 0] }));
  const wedge = new THREE.Shape(); wedge.moveTo(0, 0); wedge.lineTo(0, BANK_H); wedge.lineTo(1.3, 0); wedge.closePath();
  const wg = new THREE.ExtrudeGeometry(wedge, { depth: 9, bevelEnabled: false }); wg.translate(0, 0, -4.5);
  tip.add(M(wg, bankMat, { at: [HEAD, -0.02, 0] }));
  const TRACKS = [-2.6, 0, 2.6];
  for (const z of TRACKS) tip.add(at(floatLine(30, { mat: false }), HEAD - 30.2, BANK_H - MAT_H, z));
  moorAround(tip, TIP, 31, (x, z) => !(x < HEAD + 1.6 && Math.abs(z) < 5) && !(x > HEAD && x < HEAD + 4 && Math.abs(z) < 4.5) && !(x > TIP - 9 && x < TIP - 3 && z > 4.6 && z < 9));
  for (let i = 0; i < 6; i++) tip.add(at(peg(i % 2 ? '#c44140' : '#e3b23a'), HEAD + 4 + i * 5, 0, -0.8));
  // the level staff in the bog beside the head: red and white, a brass ring at the bank's height
  const staff = new THREE.Group();
  staff.add(M(rbox(0.1, 1.8, 0.06, 0.01), mapped(strawTex(), 0.6), { at: [0, 0.9, 0] }), M(new THREE.TorusGeometry(0.09, 0.02, 6, 16), brass(0.18), { at: [0, BANK_H + 0.3, 0], rot: [Math.PI / 2, 0, 0] }));
  at(staff, HEAD + 1.8, 0, -3.9, 0.4);
  tip.add(staff);
  tip.add(at(hut(6), TIP - 22, 0, -10, 0.3), at(turfStack(4, 8), TIP - 10, BANK_H, -3.9, 0.1), at(turfStack(3, 9), TIP - 13, BANK_H, 3.8, 0.3), at(tarBarrel(), TIP - 6, BANK_H, -4.0), at(tarBarrel(), TIP - 6.7, BANK_H, -3.8), at(tarBarrel(true), TIP - 7.4, BANK_H, 4.0, 0.2));
  tip.add(at(wheelbarrow(), TIP - 9, BANK_H, 4.0, 1.2), at(heatherBundle(7), TIP - 4.4, BANK_H, 4.1, 0.2), at(heatherBundle(8), TIP - 4.9, BANK_H, 3.9, 0.5), at(hurdle(), TIP - 17, BANK_H, -3.6, 0.05), at(spade(0.3), TIP - 3.2, BANK_H, -4.1, 0.4), at(spade(-0.2), TIP - 3.8, BANK_H, -4.2, 1.0), at(lampPole(4.2, false), TIP - 2.6, BANK_H, 4.4, Math.PI), at(drum('#c44140', 0.8, 0.26), TIP - 11, BANK_H, -4.0));
  // three wagons, each pushed to the head by one navvy and tipped on its word
  const TIPS = [24.95, 26.6, 27.15], STARTS = [21.8, 23.45, 24.0], WX0 = -150.6, STOPX = HEAD - 1.05;
  const RT = BANK_H - MAT_H; // rails' foot level on the bank (the wagon kit stands on the moss level of a floatLine)
  const wagons = TRACKS.map((z, i) => {
    const w = tipWagon(['#8a5a3a', '#7a6a4a', '#9a6a44'][i]);
    tip.add(w);
    const load = spoil(i + 3, 0.9);
    load.position.set(0, 0.25, 0);
    w.userData.box.add(load);
    const free = spoil(i + 3, 0.9);
    free.visible = false;
    tip.add(free);
    const pusher = add('push' + i, NAVVY[(i + 1) % 4], { at: [WX0 - 1.1, BANK_H, z], yaw: Math.PI / 2, face: 'stern' });
    const wx = (t) => pusher.rootAt(t).x + 1.12;
    pusher.at(STARTS[i]).walkTo([STOPX - 1.12, BANK_H, z], { speed: 2.7 });
    pusher.at(STARTS[i] - 0.3).reach((t) => [wx(t) - 0.78, BANK_H + RAIL_Y + 0.55, z + 0.25], { hand: 'L' }).reach((t) => [wx(t) - 0.78, BANK_H + RAIL_Y + 0.55, z - 0.25], { hand: 'R' });
    pusher.at(TIPS[i] + 0.4).lookAt([HEAD + 1.5, 0, z], { dur: 2.5 });
    const T0 = TIPS[i], fall0 = T0 + 0.22;
    const a0 = new THREE.Vector3(HEAD - 0.5, BANK_H + RAIL_Y + 0.7, z), a1 = new THREE.Vector3(HEAD + 1.0 + i * 0.12, 0.12, z + (i - 1) * 0.3);
    timed.push((t) => {
      w.position.set(wx(t), RT, z);
      const k = clamp01((t - T0) / 0.32);
      w.userData.box.parent.rotation.z = -1.05 * ease(k) + (k >= 1 ? 0.04 * Math.sin((t - T0 - 0.32) * 18) * Math.exp(-(t - T0 - 0.32) * 6) : 0);
      load.visible = t < fall0;
      free.visible = t >= fall0;
      if (t >= fall0) {
        const u = clamp01((t - fall0) / 0.32), s = t - fall0 - 0.32;
        free.position.lerpVectors(a0, a1, u);
        free.position.y = a0.y + (a1.y - a0.y) * u * u;
        if (s > 0) free.position.y = a1.y - 1.0 * ease(s / 1.5);
        free.rotation.set(0, 0.5 * i, -0.9 * u);
      }
    });
    mud.burst(fall0 + 0.32, a1.toArray(), { count: 12, size: 0.5, color: MUD, life: 1.2, spread: 0.8, opacity: 0.6, rise: 0.15, seed: 30 + i });
    for (let k = 0; k < 4; k++) mud.burst(fall0 + 0.7 + k * 0.28, [a1.x + (k % 2 ? 0.2 : -0.15), 0.04, a1.z + (k - 1.5) * 0.15], { count: 2, size: 0.18, color: ['#2a2420', '#4a3a2c'], life: 0.5, spread: 0.12, opacity: 0.55, rise: 0.05, seed: 40 + i * 4 + k });
    return { w, pusher };
  });
  // Stephenson at the bank head: "started anyway"
  const steph5 = add('steph5', STEPHENSON, { at: [HEAD - 2.4, BANK_H, 5.2], yaw: 0.6, face: 'stern' });
  steph5.at(-1).handsOnHips();
  steph5.at(22.9).point([HEAD + 12, 0.6, 1], { hand: 'L', hold: 1.3 }).lookAt([HEAD + 9, 0.8, 4], { dur: 1.4 }).face('smug');
  steph5.at(24.4).lookAt([HEAD + 1, 0.3, 0], { dur: 4.2 });
  steph5.at(27.6).face('worried');
  // two locals at the edge laugh: Giles had been right
  const loc1 = add('local1', LOCAL[0], { at: [TIP - 6.6, 0, 6.2], yaw: 0.4, face: 'calm' });
  const loc2 = add('local2', LOCAL[1], { at: [TIP - 5.6, 0, 7.1], yaw: -0.2, face: 'calm' });
  loc1.at(24).lookAt([HEAD + 1, 0.3, 0], { dur: 5.6 });
  loc2.at(24).lookAt([HEAD + 1, 0.3, 0], { dur: 5.6 });
  loc1.at(W.gilesRight - 0.05).laugh(1.3).point([HEAD + 1, 0.2, 0], { hand: 'R', hold: 1.0 });
  loc2.at(W.gilesRight + 0.1).lookAt(loc1, { dur: 0.6 }).after(0.15).laugh(1.2);
  loc1.at(W.people).says(0.5);

  // ================= BOARD =================
  const board = new THREE.Group();
  g.add(board);
  const PD = 0.08; // platform deck
  board.add(M(rbox(7.5, PD, 5.4, 0.02), mapped(plankTex('#9a7a52', 51, 9, [1, 1]), 0.85), { at: [BOARD, PD / 2 - 0.01, 0] }));
  moorAround(board, BOARD, 41, (x, z) => !(Math.abs(x - BOARD) < 4.4 && Math.abs(z) < 3.4) && !(x > BOARD - 9 && x < BOARD - 2 && z > -8 && z < 3.5));
  // the table: green cloth, papers, an inkwell, a hat, a rolled plan
  const tbl = new THREE.Group();
  at(tbl, BOARD - 0.4, PD, -0.2);
  board.add(tbl);
  tbl.add(M(rbox(2.4, 0.06, 1.2, 0.02), matte('#2f5a3a', 0.85), { at: [0, 0.76, 0] }));
  for (const x of [-1.05, 1.05]) for (const z of [-0.5, 0.5]) tbl.add(M(rbox(0.07, 0.74, 0.07, 0.01), matte('#6a4e38', 0.8), { at: [x, 0.37, z] }));
  const pap = paperStack({ seed: 4 }); at(pap, -0.5, 0.79, 0.1, 0.2); tbl.add(pap);
  const ink1 = inkwell(); at(ink1, 0.3, 0.79, -0.2); tbl.add(ink1);
  const hat = M(cyl(0.2, 0.34, 20, 0.21), paint('#1d1c24', { roughness: 0.35 }), { at: [-0.95, 0.96, 0.3] }); tbl.add(hat, M(cyl(0.3, 0.02, 24), paint('#1d1c24', { roughness: 0.35 }), { at: [-0.95, 0.8, 0.3] }));
  tbl.add(M(cyl(0.05, 0.9, 12), matte('#efe6cf', 0.7), { at: [0.1, 0.84, 0.32], rot: [0, 0.3, Math.PI / 2] }));
  const SEATS = [[BOARD - 1.4, -1.15, 0], [BOARD - 0.4, -1.15, 0], [BOARD + 0.6, -1.15, 0], [BOARD - 2.1, -0.15, Math.PI / 2]];
  SEATS.forEach(([x, z, yaw], i) => { const c = sideChair({ seat: 0.5, pad: ['#7a3b34', '#2f4a3b', '#3a3f6a', '#7a3b34'][i] }); at(c, x, PD, z, yaw); board.add(c); });
  const dirs = SEATS.map(([x, z, yaw], i) => {
    const d = add('dir' + i, DIRECTOR[i], { at: [x, PD, z], yaw, face: 'worried' });
    d.at(-1).sit({ seat: 0.53, blend: 0 });
    return d;
  });
  board.add(at(hut(8), BOARD - 7, 0, -9, 0.2), at(turfStack(4, 11), BOARD + 5.5, 0, -6, 0.3), at(tarBarrel(), BOARD - 4.6, 0, 3.4), at(tarBarrel(true), BOARD - 5.3, 0, 2.4, 0.6), at(wheelbarrow(), BOARD + 5, 0, 3.6, 2.2), at(hurdle(), BOARD + 6.4, 0, -2.2, 0.3), at(hurdle(), BOARD + 6.5, 0.07, -2.3, 0.35), at(heatherBundle(9), BOARD + 5.6, 0, -0.6, 0.6), at(signBoard(['BOARD MEETING', 'CHAT MOSS'], { w: 1.6, h: 0.8, post: 0.9 }), BOARD - 3.9, PD, -2.4, 0.5));
  for (let i = 0; i < 4; i++) board.add(at(peg(i % 2 ? '#c44140' : '#e3b23a'), BOARD + 9 + i * 5, 0, -1.6));
  const w2 = tipWagon('#7a6a4a'); at(w2, BOARD + 7.5, 0, -6.5, 0.15); board.add(w2);
  const steph6 = add('steph6', STEPHENSON, { at: [BOARD + 1.25, PD, 0.25], yaw: -0.97, face: 'stern' });
  steph6.at(-1).handsOnHips();
  steph6.at(33.5).hammer([BOARD + 0.62, PD + 0.8, 0.15], { times: [33.86, 34.2], hand: 'R', lift: 0.5 }).face('angry');
  steph6.at(34.5).point([BOARD - 7, 1.4, -9], { hand: 'L', hold: 0.9 });
  steph6.at(34.72).says(0.45);
  dirs.forEach((d, i) => { d.at(31.2 + i * 0.15).lookAt(i === 1 ? [BOARD - 1.0, 1.5, 6] : dirs[1], { dur: 1.5 }); d.at(33.7 + i * 0.05).lookAt(steph6); d.at(33.86).face('shock', 0.5); });
  dirs[1].at(W.ready - 0.2).shrug(1.0, { face: 'sad' }).says(0.8);
  dirs[0].at(W.ready).shakeHead(2);
  dirs[2].at(32.4).facepalm(1.1);
  dirs[3].at(W.quit).shakeHead(2);
  dirs.forEach((d) => d.at(34.6).face('wide'));
  const navB = [add('navB0', NAVVY[0], { at: [BOARD - 3.0, 0, 2.5], yaw: 2.4, face: 'calm' }), add('navB1', NAVVY[3], { at: [BOARD - 3.8, 0, 1.7], yaw: 2.2, face: 'calm' })];
  // "Stephenson told his men to keep going": he looks at his two navvies (camera side) the whole shot
  steph6.at(31.3).lookAt(navB[0], { dur: 1.6 });
  navB.forEach((n, i) => { n.at(31.2).lookAt(steph6, { dur: 3.4 }); n.at(34.8 + i * 0.18).walkTo([BOARD - 7.5 - i, 0, -6 - i], { speed: 1.6 }); });
  for (const e of cast.events()) if (e.kind === 'hit' && e.who === 'steph6') dust.burst(e.t, e.pos, { count: 4, size: 0.18, color: '#cdbf9f', life: 0.5, spread: 0.25, opacity: 0.35, seed: Math.round(e.t * 100) });

  // ---- effects ----
  const stoves = [[-9 - 1.0, 3.75, -16 - 0.4], [TIP - 22 - 1.0, 3.75, -10 - 0.4], [BOARD - 7 - 1.0, 3.75, -9 - 0.4], [CHAT - 12 - 1, 3.75, -8.4]].map((p, i) => smoke({ at: p, rate: 4, life: 5, rise: 0.8, drift: [0.4, 0.15], size: [0.4, 2.4], color: ['#cfc8cc', '#b0a9b2'], opacity: 0.3, seed: 3 + i }));
  stoves.forEach((s) => g.add(s.g));
  const stars = glint([{ at: [CHAT + 4.9, 1.45, 4.0], size: 0.5, t0: 8.2, every: 2.4 }, { at: [HEAD + 1.85, BANK_H + 0.3, -3.8], size: 0.45, t0: 28.6 }]);
  g.add(stars.g);
  timed.push((t) => { mud.update(t); dust.update(t); stoves.forEach((s) => s.update(t)); stars.update(t); });

  // ---- the flights ----
  const shots = [
    { name: 'moss: a railway on a bog too soft to stand on', from: CUT.s1, to: CUT.s2, in: 'cut', mood: SUN, shadow: 14,
      T: [CUT.s1, 1.9, CUT.s2], pos: [[9.6, 0.75, 15.5], [5.6, 1.35, 9.2], [4.6, 1.5, 8.2]], look: [[0.9, 0.9, 0.4], [1.4, 1.0, 1.7], [1.9, 0.85, 2.1]],
      fov: [30, 28, 27], focusOn: [1.2, 1.0, 1.9], K: 90, band: 0.04 },
    { name: 'moss: Chat Moss, 30 ft deep, Dixon slips off the plank', from: CUT.s3, to: CUT.s4, in: 'whip', dir: 1, mood: SUN, shadow: 16,
      T: [CUT.s3, W.chatMoss + 0.3, 9.9, 11.3, 12.1, W.slipped + 0.3, CUT.s4],
      pos: [[CHAT - 1.5, 5.6, 19], [CHAT - 2.4, 2.4, 12.4], [CHAT + 7.0, 1.9, 7.0], [CHAT + 6.4, 1.6, 6.0], [CHAT - 0.4, 1.7, 4.8], [CHAT - 1.5, 1.45, 3.0], [CHAT - 1.3, 1.3, 2.5]],
      look: [[CHAT - 3, 1.2, 4], [CHAT - 3.4, 1.8, 7.2], [RX - 0.3, 1.0, RZ], [RX - 0.3, 0.7, RZ], [PLANK_X - 0.2, 1.0, -2.8], [PLANK_X - 0.35, 0.85, -2.85], [PLANK_X - 0.3, 0.6, -2.9]],
      fov: [36, 30, 32, 32, 29, 29, 29], focus: [16, 6.6, 6.8, 5.6, 7.7, 5.6, 5.0], K: [60, 110, 120, 120, 120, 120, 120], band: 0.04 },
    { name: 'moss: started anyway, wagon after wagon sank, not an inch, Giles was right', from: CUT.s5, to: CUT.s6, in: 'whip', dir: -1, mood: SUN_TIP, shadow: 18,
      T: [CUT.s5, 23.6, 25.0, 26.4, 27.6, 28.3, W.rise, 29.4, 30.3, CUT.s6],
      pos: [[HEAD + 5.0, 1.85, 10.4], [HEAD + 5.4, 2.1, 9.8], [HEAD + 6.6, 4.6, 12.6], [HEAD + 5.4, 3.4, 10.0], [HEAD + 4.4, 1.25, 6.4], [HEAD + 4.2, 1.4, 3.2], [HEAD + 4.0, 1.45, 2.7], [HEAD + 3.8, 1.5, 2.3], [TIP - 2.2, 1.75, 13.4], [TIP - 2.8, 1.75, 12.5]],
      look: [[HEAD - 2.4, 1.35, 5.2], [HEAD - 2.2, 1.3, 4.9], [HEAD - 1.5, 0.7, 0], [HEAD - 0.4, 0.6, 0], [HEAD + 1.0, 0.25, 0], [HEAD + 1.75, 1.0, -3.6], [HEAD + 1.8, 1.0, -3.9], [HEAD + 1.8, 1.0, -3.9], [TIP - 6.1, 1.1, 6.6], [TIP - 6.1, 1.1, 6.6]],
      fov: [28, 28, 34, 32, 30, 32, 32, 31, 28, 27], focus: [9.0, 9.1, 12.6, 10.2, 6.6, 7.2, 7.0, 6.6, 7.4, 6.5], K: [110, 110, 80, 90, 110, 110, 110, 110, 110, 110], band: 0.04,
      // hold the aim on the staff while NOT AN INCH is up (the curve would swing toward the locals early)
      adjust: (t, pos, look) => { const k = Math.min(1, Math.max(0, (t - 28.2) / 0.3)) * Math.min(1, Math.max(0, (29.75 - t) / 0.35)); look.lerp(new THREE.Vector3(HEAD + 1.8, 1.05, -3.9), k * k * (3 - 2 * k)); } },
    { name: 'moss: the directors meet on the bog, ready to quit; keep going', from: CUT.s6, to: CUT.s7, in: 'cut', mood: SUN_BOARD, shadow: 12,
      T: [CUT.s6, 33.4, CUT.s7],
      // swings left round the table so Stephenson's face (turned to his men) and the directors' both read
      pos: [[BOARD + 3.9, 2.6, 8.4], [BOARD + 0.6, 2.2, 7.8], [BOARD - 1.0, 2.0, 7.4]], look: [[BOARD - 0.5, 1.0, -0.5], [BOARD + 0.4, 1.15, -0.4], [BOARD + 0.6, 1.2, -0.3]],
      fov: [32, 31, 32], focus: [9.4, 8.0, 7.5], K: 100, band: 0.04 },
  ];
  const labels = [
    ['TOO SOFT', { at: [3.3, 1.9, 3.0], from: W.soft + 0.05, to: CUT.s2 - 0.05, icon: 'x', rim: '#ff6b5a', size: 0.05 }],
    ['30 FT DEEP', { at: [RX + 0.1, 1.8, RZ], from: W.n30, to: 12.3, size: 0.06 }],
    ['NOT AN INCH', { at: [HEAD + 1.8, 2.15, -3.9], from: W.rise, to: 29.75, icon: 'x', rim: '#ff6b5a', size: 0.055 }],
    ['READY TO QUIT', { at: [BOARD - 0.1, 2.35, -0.8], from: W.ready, to: 34.55, icon: 'x', rim: '#ff6b5a', size: 0.05 }],
    ['KEEP GOING', { at: [BOARD + 0.9, 2.5, 0.3], from: W.keep, to: CUT.s7 - 0.05, icon: 'tick', size: 0.055 }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const spot = t < CUT.s2 ? 0 : t < CUT.s4 ? 1 : t < CUT.s6 ? 2 : 3;
      hook.visible = spot === 0; chat.visible = spot === 1; tip.visible = spot === 2; board.visible = spot === 3;
      belt.position.x = [0, CHAT, TIP, BOARD][spot] - 0;
      const on = {
        steph1: spot === 0, navvy1: spot === 0, prober: spot === 1, dixon: spot === 1, locke: spot === 1,
        push0: spot === 2, push1: spot === 2, push2: spot === 2, steph5: spot === 2, local1: spot === 2, local2: spot === 2,
        dir0: spot === 3, dir1: spot === 3, dir2: spot === 3, dir3: spot === 3, steph6: spot === 3, navB0: spot === 3, navB1: spot === 3,
      };
      for (const r of cast.roles) r.actor.g.visible = !!on[r.name];
      sp1.visible = spot === 0;
      cast.update(t);
      for (const f of timed) f(t);
    },
  };
}
