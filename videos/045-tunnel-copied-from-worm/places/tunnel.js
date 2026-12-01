// 045 place: the TUNNEL under construction. The iron shield fills the end of the twin brick passages; miners work in its
// cells behind the poling boards, bricklayers on trestles turn the newest ring of the vault behind it. Two visits:
//   flight 4 (CUT.s4)  left passage, 1825: the work under way; then the Thames breaks in through the top of the face,
//                      muddy water pours and rises, everyone runs back past us. Nobody is shown hurt.
//   flight 6 (CUT.s6)  right passage, 1834: the loan came through, work again; boards out, dig, boards back, a ring of
//                      bricks laid, and the shield creeps forward on "again". (The loop rewrite dropped the breakthrough
//                      to the other bank: OUT0 is never reached, so the daylight cells stay shut.)
// Space: the shield's front (the earth) at z = -SD, its back at z = 0; the lining from z = 0.45 back to z = 70.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, plankTex, rng } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { waterJet } from '@kit/toy/jet.js';
import { lightShaft } from '@kit/toy/furniture.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { BRUNEL, MINERS, BRICKIE, PW, WH, PX, TW, TH, SD, CW, CH, twinTunnel, sweep, makeShield, lantern, heldLantern, brickTex, earthTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
// lantern-lit: a warm key from behind the camera (the walls cast no shadow, so it reaches in), brown haze
export const TUNNEL = {
  sunDir: dir(14, 22), sun: '#ffdcae', sunI: 2.4,
  top: '#6a5040', hor: '#a07a5c', gnd: '#3a2c26', glow: 0.4, disc: 0, envI: 1.1,
  haze: '#5a4232', hazeD: 0.018, charTint: '#ffe8c8', charShadow: [0.66, 0.6, 0.62], bloom: 0.75, exposure: 1.3, sat: 1.12,
};
const RING0 = 0.45, RING1 = 1.2, SEG = 12; // the newest ring, being turned; its vault in SEG pieces
const between = (t, a, b) => t >= a && t < b;
const BURST = W.broke - 0.05; // the river breaks in
const MUD = '#a8946a';

export function buildTunnel() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ---- the lining, the newest ring, the shield ----
  g.add(twinTunnel(70, RING1, { openings: [9, 21, 33, 45, 57], brick: '#b8693f', floor: 'mud', seed: 3 }));
  const bt = brickTex('#c27448', 8, 10); bt.repeat.set(1 / 1.3, 1 / 1.3);
  const newM = new THREE.MeshStandardMaterial({ map: bt, roughness: 0.6, side: THREE.DoubleSide });
  const segs = { '-1': [], '1': [] };
  for (const s of [-1, 1]) {
    const xc = s * PX;
    for (const x of [xc - PW / 2, xc + PW / 2]) g.add(M(sweep([[x, 0], [x, WH]], RING1, RING0, [xc, 1]), newM, { cast: false }));
    for (let k = 0; k < SEG; k++) {
      const a0 = (k / SEG) * Math.PI, a1 = ((k + 1) / SEG) * Math.PI, pts = [];
      for (let i = 0; i <= 3; i++) { const a = a0 + ((a1 - a0) * i) / 3; pts.push([xc + Math.cos(a) * PW / 2, WH + Math.sin(a) * PW / 2]); }
      const m = M(sweep(pts, RING1, RING0, [xc, WH]), newM, { cast: false });
      m.userData.floats = true; // a piece of the vault: held by the ring and its timber centering
      g.add(m);
      segs[s].push(m);
    }
    // the earth over the unfinished ring, and the timber centering it is built on
    g.add(M(new THREE.CylinderGeometry(PW / 2 + 0.45, PW / 2 + 0.45, RING1 - RING0 + 0.1, 24, 1, true, -Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ map: earthTex('#5a4632', 20 + s, { grit: '#3a2c20' }), roughness: 0.95, side: THREE.DoubleSide }), { at: [xc, WH, (RING0 + RING1) / 2], rot: [Math.PI / 2, 0, 0], cast: false }));
    g.add(M(new THREE.TorusGeometry(PW / 2 - 0.12, 0.1, 6, 24, Math.PI), paint('#9a7048', { roughness: 0.6 }), { at: [xc, WH, RING0 + 0.2], cast: false }));
  }
  // the middle wall through the newest ring
  for (const s of [-1, 1]) g.add(M(sweep([[s * 0.6, 0], [s * 0.6, WH]], RING1, RING0, [s * 2, 1]), newM, { cast: false }));
  // the mud floor under the shield and the newest ring (the lining's own floor starts behind the ring)
  g.add(M(new THREE.PlaneGeometry(TW + 0.6, SD + 1.7), matte('#6a5238', 0.95), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.004, (RING1 + 0.05 - SD - 0.4) / 2], cast: false }));
  const shield = makeShield({ seed: 4 });
  g.add(shield);
  // the earth face beyond the boards; daylight beyond two cells high in the right passage (the other bank)
  g.add(M(new THREE.PlaneGeometry(TW + 1, TH + 1), new THREE.MeshStandardMaterial({ map: earthTex('#6a5238', 31, { grit: '#4a3a28' }), roughness: 0.95 }), { at: [0, TH / 2, -SD - 0.35], cast: false }));
  const LIGHT_CELLS = [[7, 1], [8, 1]];
  const day = M(new THREE.PlaneGeometry(CW * 2, CH), glow('#fff2d4', 2.4), { at: [-TW / 2 + 8 * CW, CH * 1.5, -SD - 0.3], cast: false });
  g.add(day);
  const beams = lightShaft({ from: [-TW / 2 + 7 * CW, -TW / 2 + 9 * CW, CH + 0.15, 2 * CH - 0.15], dirn: [0, -0.3, 1], len: 7, color: '#ffe6b0', opacity: 0.07, sheets: 6 });
  beams.position.z = -SD - 0.2;
  g.add(beams);
  const dayLamp = new THREE.PointLight('#fff0d0', 0, 14, 2);
  dayLamp.position.set(-TW / 2 + 8 * CW, CH * 1.5, -0.8);
  g.add(dayLamp);

  // ---- dressing: trestles, bricks, mortar, a spoil wagon on rails, barrows, timber, lanterns ----
  const wood = mapped(plankTex('#9a7048', 14, 2), 0.7);
  const trestle = () => {
    const t = new THREE.Group();
    t.add(M(rbox(1.3, 0.08, 1.4, 0.02), mapped(plankTex('#b08a5a', 15, 4), 0.7), { at: [0, 1.2, 0] }));
    for (const x of [-0.55, 0.55]) for (const z of [-0.6, 0.6]) t.add(M(rbox(0.08, 1.2, 0.08, 0.02), wood, { at: [x, 0.6, z] }));
    t.add(M(rbox(1.2, 0.06, 0.06, 0.01), wood, { at: [0, 0.5, 0.6] }), M(rbox(1.2, 0.06, 0.06, 0.01), wood, { at: [0, 0.5, -0.6] }));
    return t;
  };
  const brickPile = (seed) => {
    const p = new THREE.Group(), r = rng(seed);
    const bm = paint('#b85a38', { roughness: 0.55, clearcoat: 0.2 });
    for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) for (let z = 0; z < 2; z++) p.add(M(rbox(0.23, 0.07, 0.11, 0.01), bm, { at: [x * 0.24 - 0.24 + (y % 2) * 0.05, 0.035 + y * 0.075, z * 0.12 + (r() - 0.5) * 0.01], rot: [0, (r() - 0.5) * 0.06, 0] }));
    return p;
  };
  const tub = () => G(M(cyl(0.32, 0.3, 16, 0.26), mapped(plankTex('#8a6a44', 16, 8), 0.7), { at: [0, 0.15, 0] }), M(cyl(0.3, 0.02, 16), matte('#c9c0ac', 0.9), { at: [0, 0.27, 0] }), M(new THREE.TorusGeometry(0.3, 0.02, 5, 16), iron(), { at: [0, 0.26, 0], rot: [Math.PI / 2, 0, 0] }));
  const wagon = () => G(M(rbox(1.2, 0.6, 0.8, 0.05), paint('#3f6f8a', { roughness: 0.35 }), { at: [0, 0.55, 0] }), M(new THREE.SphereGeometry(0.5, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mapped(earthTex('#8a6a40', 2), 0.9), { at: [0, 0.82, 0], scale: [1.1, 0.5, 0.75] }), ...[-0.4, 0.4].flatMap((z) => [-0.35, 0.35].map((x) => M(cyl(0.16, 0.06, 14).rotateZ(Math.PI / 2), iron(0.4), { at: [x, 0.16, z] }))));
  const rails = (x) => { for (const dx of [-0.35, 0.35]) g.add(M(rbox(0.06, 0.06, 66, 0.01), steel(0.35), { at: [x + dx, 0.03, 36] })); for (let z = 3; z < 69; z += 0.9) g.add(M(rbox(0.95, 0.04, 0.16, 0.01), wood, { at: [x, 0.015, z], cast: false })); };
  for (const s of [-1, 1]) {
    const xc = s * PX;
    g.add(at(trestle(), xc + s * 1.3, 0, 1.8));
    g.add(at(brickPile(s + 5), xc + s * 1.4, 1.24, 1.3), at(brickPile(s + 9), xc + s * 1.55, 0, 3.4, 0.3), at(brickPile(s + 13), xc + s * 1.5, 0, 4.2, -0.2), at(tub(), xc + s * 0.85, 1.24, 2.3), at(tub(), xc + s * 1.6, 0, 5.4));
    rails(xc - s * 0.4);
    g.add(at(wagon(), xc - s * 0.4, 0, s > 0 ? 9.5 : 24)); // (the left one well behind the flood flight's retreat: QA r1-6)
    for (let k = 0; k < 3; k++) g.add(M(rbox(0.2, 0.2, 2.4, 0.03), wood, { at: [xc + s * 1.6, 0.1 + k * 0.2, 8.5 + (k % 2) * 0.1] }));
  }
  // lanterns on the walls and on the trestles, each with its own light; they swing when the water comes
  const lamps = [];
  for (const [x, z] of [[-0.78, 3.4], [0.78, 3.6], [-4.4, 6.2], [4.4, 6.4], [-0.78, 12], [0.78, 12.4], [-4.4, 18], [4.4, 18.2]]) {
    const hook = new THREE.Group();
    hook.position.set(x, 2.6, z);
    const l = lantern();
    l.position.y = -0.32;
    hook.add(l, M(cyl(0.006, 0.3, 4), iron(), { at: [0, -0.15, 0], cast: false }));
    hook.userData.floats = true; // hangs from a hook in the wall
    g.add(hook);
    const pl = new THREE.PointLight('#ffbe70', 5, 8, 2);
    pl.position.set(x * 0.85, 2.2, z);
    g.add(pl);
    lamps.push({ hook, pl, seed: x * 3 + z });
  }

  // ================= flight 4: 1825, then the flood (left passage) =================
  const L = -PX, CELLS4 = [1, 2, 3, 4];
  const cellX = (i) => -TW / 2 + (i + 0.5) * CW;
  const m4 = CELLS4.map((i, n) => add('m4_' + n, MINERS[n % 4], { at: [cellX(i), 0, -1.5], yaw: Math.PI + (n % 2 ? 0.55 : -0.55), face: 'stern' }));
  const brunel = add('brunel4', BRUNEL, { at: [L + 0.75, 0, 1.9], yaw: 0.25, face: 'calm' });
  const lamp4 = heldLantern();
  g.add(lamp4);
  cast.attach(lamp4, -10, brunel.actor.sockets.handL, { pos: [0, -0.06, 0] });
  brunel.at(-10).carry({ hand: 'L', carry: [0.55, -0.42, 0.45] });
  const b4a = add('b4a', BRICKIE, { at: [L - 1.3, 1.24, 1.9], yaw: -0.95, face: 'calm' });
  // the miners dig at their boards; the bricklayer sets the last pieces of the ring; Brunel looks at the face
  m4.forEach((r, n) => r.at(CUT.s4 - 0.5).hammer([cellX(CELLS4[n]), 1.0 + (n % 2) * 0.3, -1.95], { times: Array.from({ length: 7 }, (_, k) => CUT.s4 + 0.1 + k * 0.45 + n * 0.11), hand: n % 2 ? 'L' : 'R', lift: 0.5 }).lookAt([cellX(CELLS4[n]), 1.1, -2], { dur: 2.5 }));
  const SET4 = [CUT.s4 + 0.5, CUT.s4 + 1.3, CUT.s4 + 2.1];
  b4a.at(CUT.s4 - 0.4).tap((t) => segAt(-1, 7 + Math.min(2, Math.max(0, Math.floor((t - (SET4[0] - 0.05)) / 0.8)))), SET4, { hand: 'R', lift: 0.3 }).lookAt([L - 1.0, 4.9, 0.8], { dur: 2 });
  brunel.at(CUT.s4 - 1).lookAt([L, 2.4, -1.5], { dur: 1.2 }).after(1.3).lookAt([L + 1.6, 2.4, 9], { dur: 1 }).face('smug');
  // the river breaks in: everyone turns, then runs back up the passage, past us
  const RUN = (x, z) => [x, 0, z];
  m4.forEach((r, n) => {
    r.at(BURST + 0.15 + n * 0.08).turnTo(0, { dur: 0.25 }).face('shock');
    const lane = L + [1.3, -0.5, -0.9, 1.65][n]; // clear of the spoil wagon (x L - 0.2 to L + 1.0) and the brick piles
    r.at(BURST + 0.45 + n * 0.12).runTo(RUN(lane, 3.2 + n * 0.3), { speed: 4.6 }).then.runTo(RUN(lane, 60), { speed: 5.4 });
  });
  brunel.at(BURST + 0.05).lookAt([L, 5.4, -1.0], { dur: 0.8 }).face('shock');
  brunel.at(BURST + 0.35).point([L - 0.4, 5.6, -1.2], { hand: 'R', hold: 0.6 });
  brunel.at(BURST + 0.95).runTo(RUN(L + 1.45, 3.4), { speed: 4.2 }).then.runTo(RUN(L + 1.45, 60), { speed: 5.0 });
  b4a.at(BURST + 0.1).gasp(0.5);
  b4a.at(BURST + 0.6).handsUp(1.4, { face: 'shock', high: 1 }); // he stays up on his trestle as the flood comes in below

  // the water: jets of muddy river through the top of the face, a sheet down the shield, a flood racing up the passage
  const jets = [[-4.2, 0.0], [-3.0, 0.6], [-1.8, 0.3], [3.3, 0.5]].map(([x, d], i) => {
    const j = waterJet({ from: [x, TH - 0.1, -SD + 0.1], to: [x + 0.2, 0.2, 2.4 + i * 0.7], arc: 0.9, r: [0.13, 0.32], on: [BURST + d * 0.4, Infinity], speed: 9, color: '#6e5c36', mist: 0.8, drops: 1.4, seed: 4 + i });
    g.add(j.g);
    return j;
  });
  const floodM = new THREE.MeshPhysicalMaterial({ color: '#8a7a54', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2, transparent: true, opacity: 0.92 });
  const flood = M(new THREE.PlaneGeometry(TW - 0.4, 1), floodM, { rot: [-Math.PI / 2, 0, 0], cast: false });
  g.add(flood);
  const front = (t) => Math.min(66, -SD + 4.4 * Math.max(0, t - BURST - 0.3));
  const level = (t) => 0.02 + 0.95 * ease((t - BURST - 0.3) / 3.6);
  const foam = puffs();
  g.add(foam.g);
  for (let k = 0; k < 26; k++) { const tk = BURST + 0.4 + k * 0.15, z = -SD + 4.4 * (tk - BURST - 0.3); for (const x of [L - 1.2, L + 0.8, PX]) foam.burst(tk, [x + ((k * 37) % 7) * 0.1, level(tk) + 0.1, z], { count: 4, size: 0.7, color: ['#efe6cf', '#cbbf9a'], life: 0.9, spread: 0.6, rise: 0.2, opacity: 0.6, seed: 60 + k + x }); }

  // ================= flight 6: work again, and through to the other bank (right passage) =================
  const R = PX, CELLS6 = [[7, 0], [8, 0], [9, 0], [7, 1], [8, 1]];
  const m6 = CELLS6.map(([i, k], n) => add('m6_' + n, MINERS[(n + 1) % 4], { at: [cellX(i), k ? k * CH + 0.05 : 0.004, -1.5], yaw: Math.PI + (n % 2 ? 0.55 : -0.55), face: 'stern' }));
  const brunel6 = add('brunel6', BRUNEL, { at: [R - 1.25, 0, 1.6], yaw: 0.25, face: 'calm' });
  const lamp6 = heldLantern();
  g.add(lamp6);
  cast.attach(lamp6, -10, brunel6.actor.sockets.handR, { pos: [0, -0.06, 0] });
  brunel6.at(-10).carry({ hand: 'R', carry: [0.55, -0.42, 0.45] });
  // the government loan: a rolled paper with a red wax seal in his other hand (QA r1-8, to tell 1834 from 1825)
  const loanDoc = G(ink(M(cyl(0.045, 0.34, 12).rotateZ(Math.PI / 2), paint('#f1e6c8', { roughness: 0.6 })), 0.008), M(cyl(0.05, 0.012, 14).rotateZ(Math.PI / 2), paint('#b8232a', { roughness: 0.3, clearcoat: 0.6 }), { at: [0.02, 0, 0] }), M(new THREE.TorusGeometry(0.047, 0.006, 6, 14), paint('#b8232a'), { at: [-0.09, 0, 0], rot: [0, Math.PI / 2, 0] }));
  g.add(loanDoc);
  cast.attach(loanDoc, -10, brunel6.actor.sockets.handL, { pos: [0, -0.02, 0.03] });
  brunel6.at(W.loan - 0.3).point([R - 0.6, 2.4, 6], { hand: 'L', hold: 1.0 });
  const b6a = add('b6a', BRICKIE, { at: [R + 1.3, 1.24, 1.9], yaw: 0.95, face: 'calm' });
  // boards out one at a time, dig, boards back: the cells on the floor tier from "restart"
  const DIG = [CUT.s6 + 0.5, CUT.s6 + 1.4, W.loan + 0.6, W.again - 0.7];
  m6.slice(0, 3).forEach((r, n) => r.at(CUT.s6 - 0.3).hammer([cellX(CELLS6[n][0]), 0.95 + n * 0.15, -1.95], { times: Array.from({ length: 8 }, (_, k) => CUT.s6 - 0.2 + k * 0.5 + n * 0.13), hand: n % 2 ? 'L' : 'R', lift: 0.5 }).lookAt([cellX(CELLS6[n][0]), 1.0, -2], { dur: 3 }));
  // the two high cells (the breakthrough to daylight is not in the loop script: OUT0 never comes)
  const OUT0 = Infinity;
  m6.slice(3).forEach((r, n) => {
    r.at(CUT.s6 - 0.3).hammer([cellX(CELLS6[n + 3][0]), CH + 1.0, -1.95], { times: Array.from({ length: 7 }, (_, k) => CUT.s6 + k * 0.55 + n * 0.17), hand: n % 2 ? 'L' : 'R', lift: 0.5 }).lookAt([cellX(CELLS6[n + 3][0]), CH + 1.2, -2], { dur: 3 });
  });
  brunel6.at(CUT.s6 - 1).lookAt([R - 0.3, 2.0, 9], { dur: 1.6 }).after(W.loan - CUT.s6 + 1).lookAt([R + 0.3, 1.8, -1.5], { dur: 1.2 }).after(1.2).lookAt([R - 0.3, 2.3, 7], { dur: 1.0 }).face('smug');
  brunel6.at(W.again - 0.3).nod(1);
  const SET6 = [CUT.s6 + 0.6, CUT.s6 + 1.5, CUT.s6 + 2.4];
  b6a.at(CUT.s6 - 0.4).tap((t) => segAt(1, 4 - Math.min(2, Math.max(0, Math.floor((t - (SET6[0] - 0.1)) / 0.9)))), SET6, { hand: 'L', lift: 0.3 }).lookAt([R + 1.0, 4.9, 0.8], { dur: 2 });

  // where the next brick piece goes (the bricklayer reaches there); and which pieces are laid at t
  function segAt(s, k) { const a = ((k + 0.5) / SEG) * Math.PI; return [s * PX + Math.cos(a) * (PW / 2 - 0.1), WH + Math.sin(a) * (PW / 2 - 0.1), (RING0 + RING1) / 2]; }
  const laid = (s, t) => {
    if (s < 0) { const n = SET4.filter((x) => t >= x + 0.02).length; return (k) => k < 7 || (k >= 9 && k < 12) ? true : k < 7 + n; }
    const n = SET6.filter((x) => t >= x + 0.02).length; return (k) => k > 4 || k < 2 - 0 ? true : k > 4 - n;
  };

  // ---- effects: dust on footfalls, splashes where they run ----
  const fx = puffs();
  g.add(fx.g);
  for (const e of cast.events()) if (e.kind === 'step' || e.kind === 'run') {
    const wet = e.t > BURST + 0.3 && e.t < CUT.s5 && e.pos[2] < front(e.t);
    fx.burst(e.t, [e.pos[0], wet ? level(e.t) + 0.03 : 0.04, e.pos[2]], wet ? { count: 4, size: 0.3, color: '#d9cfb0', life: 0.5, spread: 0.3, rise: 0.5, opacity: 0.55, seed: Math.round(e.t * 100) } : { count: 3, size: 0.22, color: '#9a8a74', life: 0.5, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
  }

  timed.push((t) => {
    const v4 = between(t, CUT.s4 - 0.5, CUT.s5), v6 = t >= CUT.s6 - 0.5;
    // the ring pieces laid so far, in each passage
    for (const s of [-1, 1]) { const f = laid(s, t); segs[s].forEach((m, k) => { m.visible = v6 ? f(k) : s < 0 ? f(k) : true; }); }
    // the poling boards: in flight 6, boards in the floor cells slide back while they dig; the high two come right out
    shield.userData.poseBoards((i, k, j) => {
      if (!v6) return null;
      if (k === 0 && i >= 7 && i <= 9) { const dig = DIG.reduce((a, d, n) => a + Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (t - d - (i - 7) * 0.2) / 0.7)))), 0); return j >= 3 && j <= 5 ? { dz: 0.35 * dig } : null; }
      if (k === 1 && (i === 7 || i === 8)) {
        const tk = OUT0 + (9 - j) * 0.07 + (i - 7) * 0.05, u = ease((t - tk) / 0.3);
        return u > 0 ? { dz: 0.5 * u, dy: -(j * 0.19) * u + 0.02 * j * u, rx: 1.45 * u } : null;
      }
      return null;
    });
    const open = ease((t - OUT0 - 0.2) / 0.6) * (v6 ? 1 : 0);
    day.visible = open > 0.01;
    beams.visible = open > 0.05;
    dayLamp.intensity = 9 * open;
    // the flood
    flood.visible = v4 && t > BURST + 0.3;
    if (flood.visible) { const zf = front(t); flood.scale.y = zf + SD + 0.2; flood.position.set(0, level(t), (zf - SD) / 2); }
    jets.forEach((j) => { j.g.visible = v4; j.update(t); });
    foam.update(t);
    fx.update(t);
    for (const l of lamps) {
      const k = v4 && t > BURST ? Math.exp(-(t - BURST) * 0.4) : 0;
      l.hook.rotation.z = 0.35 * k * Math.sin((t - BURST) * 5 + l.seed);
      l.pl.intensity = 5 * (0.9 + 0.1 * Math.sin(t * 9 + l.seed)) * (v4 && t > BURST + 3.2 ? 0.75 : 1);
    }
    for (const l of shield.userData.lights) l.visible = true;
    shield.position.z = v6 ? -0.12 * ease((t - (W.again - 0.9)) / 1.4) : 0;
  });

  const shots = [
    { name: 'tunnel: 1825, the work under way, then the Thames breaks in', from: CUT.s4, to: CUT.s5, in: 'whip', dir: 1, mood: TUNNEL, shadow: 18, hazeD: 0.016,
      T: [CUT.s4, W.began, W.broke, W.flood, W.son, CUT.s5],
      pos: [[L + 0.4, 1.9, 9.6], [L + 0.3, 2.0, 7.8], [L + 0.2, 2.1, 7.4], [L + 0.1, 1.85, 9.8], [L, 1.75, 13.5], [L, 1.75, 16.5]],
      look: [[L + 0.1, 2.0, 0], [L + 0.1, 2.1, 0], [L, 3.0, -1], [L, 1.7, 0], [L, 1.35, 3.5], [L, 1.3, 6]],
      fov: [36, 34, 36, 38, 38, 38], focus: [8.0, 6.2, 6.8, 9, 11, 12], K: 70, band: 0.05 },
    { name: 'tunnel: 1834, the loan, and the digging starts again', from: CUT.s6, to: CUT.s7, in: 'whip', dir: -1, mood: TUNNEL, shadow: 18, hazeD: 0.016,
      T: [CUT.s6, W.y1834, W.loan, (W.loan + W.again) / 2, W.again, CUT.s7],
      pos: [[R - 0.2, 1.9, 10.5], [R - 0.2, 2.0, 8.6], [R - 0.3, 2.1, 7.6], [R - 0.4, 2.2, 6.9], [R - 0.5, 2.3, 6.4], [R - 0.55, 2.35, 6.1]],
      look: [[R - 0.1, 2.0, 0], [R - 0.2, 2.1, 0], [R - 0.3, 1.9, -1], [R - 0.4, 1.8, -1.5], [R - 0.5, 1.8, -1.8], [R - 0.5, 1.8, -1.9]],
      fov: [36, 34, 34, 34, 34, 34], focus: [8.6, 6.8, 6.0, 5.8, 5.4, 5.2], K: 70, band: 0.05 },
  ];
  const labels = [
    ['1825', { at: [L + 0.2, 3.1, 0.8], from: W.y1825, to: W.broke - 0.1, size: 0.06 }],
    ['1828 FLOOD', { at: [L + 0.1, 2.7, 7.5], from: W.flood, to: CUT.s5 - 0.05, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ['1834', { at: [R - 0.2, 3.0, 2.0], from: W.y1834 - 0.05, to: W.loan - 0.15, size: 0.06 }],
    ['GOVERNMENT LOAN', { at: [R - 0.2, 3.0, 2.0], from: W.loan - 0.1, to: W.again + 0.2, size: 0.05, icon: 'tick' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const v4 = t < CUT.s5, v6 = t >= CUT.s6;
      for (const r of cast.roles) r.actor.g.visible = (r.name.endsWith('4') || r.name.startsWith('m4') || r.name === 'b4a') ? v4 : v6;
      lamp4.visible = v4; lamp6.visible = v6;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
