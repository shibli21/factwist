// 031 place: the CALCUTTA waterfront, September 1833. Two visits, one flight each:
//   CUT.s8   the Tuscany glides in (she crossed the equator twice); a dockworker looks up and laughs ("It'll be water by
//            now"); the hatch boards come off, cold air spills out, a clear block swings up and over to the quay, where a
//            local writer marvels and writes
//   CUT.s10  the last line: the dockworker raises a glass with ice in it; the block steams on the quay
// Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, iron, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, crate, pebbles, forestHill, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint, smoke } from '@kit/toy/fx.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { makeSailShip, iceBlock, rod, tumbler, palm, warehouse, barrel, sack, hayBale, barkTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const WY = 1.4;
const HOT = { ...MOOD.GOLDEN, sun: '#ffd49a', sunI: 3.5, top: '#9c98bc', hor: '#f0d2ae', gnd: '#6a5a58', haze: '#d8bc9c', hazeD: 0.0065, glow: 3.8, charTint: '#fff4de', sat: 1.1 };
const SUN8 = sunAt(HOT, 200, 30); // low over the river, behind the ship, lighting the faces on the quay
const SUN10 = sunAt(HOT, 190, 24);
const between = (t, a, b) => t >= a && t < b;

const DOCK = { costume: { kind: 'plain', color: '#f0e6d0', button: '#c8742a' }, hat: 'turban', hatOpt: { color: '#f2ece0', wrap: '#e9d9b8' }, hairColor: '#1a1210', moustache: true, scarf: '#d9542e' };
const WRITER = { costume: { kind: 'suit', jacket: '#e6dcc2', tie: '#2f4f7a', shirt: '#fbf7ee' }, hat: 'helmet', hatOpt: { color: '#efe6cf' }, hairColor: '#6a4a2a', glasses: true, moustache: true };
const SAILOR = { costume: { kind: 'overalls', denim: '#2f4f7a', shirt: '#f2ede0', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#1f2a3a' }, hairColor: '#6a4a2a', scarf: '#c44140' };
const SAILOR2 = { costume: { kind: 'overalls', denim: '#5a4a3a', shirt: '#dfe6ee', kerchief: '#2f6a8a' }, hat: 'cap', hatOpt: { color: '#3a2a22' }, hairColor: '#2a2024' };

export function buildCalcutta() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const v8 = (t) => between(t, CUT.s8, CUT.s9), v10 = (t) => t >= CUT.s10;

  // ---- the river, the stone quay, godowns and palms ----
  const sea = makeSea({ size: 900, color: '#5f7f6e', seed: 9, swell: 18, ripple: 4, chop: 0.45, patches: 0.12, env: 0.9 });
  sea.mesh.position.set(0, 0, 200);
  g.add(sea.mesh);
  const stone = canvasTex(512, 512, (c, w, h) => {
    const rr = rng(16), col = new THREE.Color();
    c.fillStyle = '#7a6a5a'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? -64 : 0; x < w; x += 128) { col.set('#d2b58e').offsetHSL((rr() - 0.5) * 0.04, (rr() - 0.5) * 0.1, (rr() - 0.5) * 0.12); c.fillStyle = '#' + col.getHexString(); c.fillRect(x + 3, y + 3, 122, 58); }
  }, { repeat: [40, 10] });
  g.add(M(new THREE.PlaneGeometry(160, 40), mapped(stone, 0.75), { rot: [-Math.PI / 2, 0, 0], at: [0, WY, -20], cast: false }));
  g.add(M(rbox(160, WY + 1.2, 0.7, 0.06), matte('#a08a70', 0.85), { at: [0, (WY - 1.2) / 2, 0.3] }));
  // ghat steps down to the water at the west end
  for (let i = 0; i < 6; i++) g.add(M(rbox(6, 0.25, 0.5, 0.03), matte('#c8b090', 0.85), { at: [-14, WY - 0.25 * i - 0.12, 0.3 + i * 0.5] }));
  g.add(pebbles([-30, -1.4, 30, -0.3], 900, 4, ['#a89070', '#8f7a60', '#b8a080']));
  g.add(at(forestHill({ w: 300, h: 26, d: 90, trees: 18000, seed: 5, size: 0.5, base: '#4a6a3a' }), 0, -6, -95));
  const gds = [[-28, '#e9dcc0', null], [-10, '#d9a27a', 'GODOWN No. 4'], [8, '#efe2c8', 'ICE?'], [26, '#d89a6a', null], [44, '#e6d6b8', null]];
  gds.forEach(([x, c, label], i) => {
    if (label === 'ICE?') label = null;
    const w = warehouse({ w: 16, h: 8 + (i % 2) * 1.5, d: 10, brick: false, color: c, roof: '#8a4a3a', label, seed: 20 + i, arches: true });
    at(w, x, WY, -14);
    g.add(w);
  });
  for (const [x, z, h, s] of [[-19, -9.5, 9, 11], [-1.5, -9.8, 10, 12], [17, -9.6, 8.5, 13], [35, -9.4, 9.5, 14], [-8, -6, 7.5, 15], [12.5, -6.8, 8, 16]]) g.add(at(palm(h, s, 0.22 + (s % 3) * 0.08), x, WY, z, s));
  // cargo on the quay: jute sacks, bales, crates, barrels, a hand cart, coils, a lamp post, a striped awning
  const sk = [[-3.5, -3.2], [-3.0, -3.6], [-3.3, -4.1], [-2.6, -3.0], [9.4, -3.4], [9.9, -3.0], [10.2, -3.8]];
  sk.forEach(([x, z], i) => g.add(at(sack(i % 2 ? '#c8a874' : '#b8955f'), x, WY, z, i)));
  g.add(at(hayBale(1.0, 0.5, 0.6, 7), -5.4, WY, -2.6, 0.2), at(hayBale(1.0, 0.5, 0.6, 8), -5.3, WY + 0.5, -2.7, -0.1));
  g.add(at(crate(0.7, 41, '#b8955a'), 7.8, WY, -2.6, 0.3), at(crate(0.55, 42, '#a8854a'), 8.2, WY + 0.7, -2.7, 0.7), at(barrel(1, 43), -1.2, WY, -3.0), at(barrel(1, 44), -0.6, WY, -3.4));
  const coil = (x, z) => { const c = new THREE.Group(); for (let i = 0; i < 4; i++) c.add(M(new THREE.TorusGeometry(0.3 - i * 0.05, 0.04, 6, 20), matte('#c8b088', 0.85), { at: [0, 0.04 + i * 0.06, 0], rot: [Math.PI / 2, 0, 0] })); return at(c, x, WY, z); };
  g.add(coil(1.2, -0.6), coil(-6.5, -0.7));
  for (const x of [-9, 6, 21]) g.add(M(lathe2(), iron(), { at: [x, WY, -0.4] }));
  const awn = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f2e6c8' : '#2f7a6a'; c.fillRect((i * w) / 8, 0, w / 8 + 1, h); } });
  g.add(M(new THREE.PlaneGeometry(6, 2.2), paint('#ffffff', { map: awn, side: THREE.DoubleSide, roughness: 0.6, clearcoat: 0.1 }), { at: [8, WY + 3.4, -8.2], rot: [-1.1, 0, 0] }));
  for (const x of [5.2, 10.8]) g.add(M(cyl(0.05, 3.2, 8), paint('#6a3c24'), { at: [x, WY + 1.6, -7.3] }));
  // country boats on the river
  const dinghy = (x, z, ry, col) => {
    const b = G(M(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), paint(col, { side: THREE.DoubleSide, roughness: 0.4 }), { scale: [2.6, 0.7, 0.9] }), M(new THREE.CylinderGeometry(0.8, 0.8, 1.6, 12, 1, true, 0, Math.PI), matte('#c8a060', 0.9), { at: [-0.6, 0.1, 0], rot: [Math.PI / 2, 0, Math.PI / 2], scale: [1, 1, 0.8] }));
    return at(b, x, 0.15, z, ry);
  };
  const boats = [dinghy(-18, 6, 0.3, '#7a4a2a'), dinghy(22, 4.5, -0.2, '#2f5a6a'), dinghy(30, 12, 0.5, '#8a5a2a')];
  boats.forEach((b) => g.add(b));
  timed.push((t) => boats.forEach((b, i) => { const bb = bob(t, 30 + i, 1); b.position.y = 0.15 + bb.y; b.rotation.z = bb.pitch; b.rotation.x = bb.roll; }));

  // ================= the Tuscany =================
  const SZ = 6.6;
  const tus = makeSailShip({ L: 30, B: 8, masts: [[9.6, 21], [-0.8, 23.5], [-9.8, 19]], name: 'TUSCANY', hull: '#1f2430', stripe: '#efe6d0', ports: 11, sails: 'tops', hatch: [2.2, 5.4, 1.35], hold: true, seed: 2, boat: false });
  g.add(tus);
  const SX = (t) => -24 * (1 - ease((t - CUT.s8 + 1.2) / 3.8)); // glides in and stops by about 34 s
  const holdU = tus.userData.hold.userData, hx = 3.8, S = 0.5;
  const ICE_TOP = holdU.floor + 2 * (S + 0.012);
  for (let ix = -3; ix <= 3; ix++) for (let iz = -2; iz <= 2; iz++) for (let iy = 0; iy < 2; iy++) tus.add(at(iceBlock(S, S, { seed: 140 + ix * 9 + iz * 3 + iy }), hx + ix * (S + 0.012), holdU.floor + iy * (S + 0.012), iz * (S + 0.012)));
  const bk = mapped(barkTex(4, [2, 1]), 1);
  for (const s of [1, -1]) tus.add(M(rbox(3.8, 1.1, 0.4, 0.06), bk, { at: [hx, holdU.floor + 0.55, s * 1.5] }));
  // the hatch boards come off on "opened": up, over, down on the deck beyond the hatch
  const boards = tus.userData.cover.children;
  const b0 = boards.map((b) => b.position.clone());
  const OPEN = W.opened - 0.25;
  const deckY = tus.userData.deckY;
  timed.push((t) => {
    const on = v8(t) || v10(t);
    tus.visible = on;
    if (!on) return;
    const bb = bob(t, 9, 0.25);
    tus.position.set(SX(t), bb.y * 0.4, SZ);
    tus.rotation.set(bb.roll * 0.3, 0, bb.pitch * 0.2);
    boards.forEach((b, i) => {
      const k = v10(t) ? 1 : ease((t - OPEN - i * 0.12) / 0.55);
      b.position.set(b0[i].x, b0[i].y + (deckY(b0[i].x) + 0.05 - b0[i].y) * k + 0.55 * Math.sin(Math.PI * k), b0[i].z + 2.05 * k - 0.0 * i);
      b.rotation.x = 0.0;
      b.position.y += i * 0.085 * k; // stacked on one another
      b.position.x = b0[i].x + (b0[1].x - b0[i].x) * 0.0;
    });
  });
  // two sailors beyond the hatch take the boards off
  const sailA = add('sailA', SAILOR, { at: [3.1, 1.82, SZ + 2.45], yaw: Math.PI - 0.15, face: 'stern' });
  const sailB = add('sailB', SAILOR2, { at: [4.6, 1.82, SZ + 2.45], yaw: Math.PI + 0.2, face: 'stern' });
  const boardAt = (i) => () => { const b = boards[i]; return [tus.position.x + b.position.x, b.position.y + 0.12, SZ + b.position.z]; };
  sailA.at(OPEN - 0.3).reach(boardAt(0), { hand: 'R', hold: 1.0 });
  sailB.at(OPEN - 0.2).reach(boardAt(3), { hand: 'L', hold: 1.1 });
  sailA.at(W.ice2 - 0.2).lookAt([3.8, 5.4, SZ], { dur: 1.6 }).face('happy');
  sailB.at(W.ice2).cheer(1.2);
  // cold air spills out of the open hatch
  const cold = [[3.0, 0.2], [4.5, -0.4], [3.8, 0.5]].map(([x, z], i) => smoke({ at: (t) => [tus.position.x + x, ICE_TOP + 1.2, SZ + z], rate: 5, life: 2.2, rise: 0.55, drift: [0.12, -0.35], size: [0.35, 1.8], color: ['#f4fbff', '#dfeef6'], opacity: 0.32, seed: 20 + i, soft: true, from: W.opened, to: CUT.s9 + 1 }));
  cold.forEach((c) => g.add(c.g));
  // the clear block: hoisted out on "out came", swung over the rail to hang above the quay by the writer
  const block = iceBlock(0.6, 0.6, { seed: 7 });
  g.add(block);
  const rope = M(cyl(0.022, 1, 6), matte('#c8b088', 0.8), { cast: false });
  g.add(rope);
  const P0 = [hx, ICE_TOP, SZ], P1 = [hx, 5.0, SZ], P2 = [4.1, WY + 0.02, -0.45];
  const blockAt = (t) => {
    if (v10(t)) return [4.1, WY, -0.45];
    const a = ease((t - W.out) / (W.ice2 - W.out + 0.15)), b = ease((t - W.clear) / (W.marvelled - W.clear + 0.1));
    const sw = 0.06 * Math.sin(t * 2.3) * (1 - b);
    return [P0[0] + (P2[0] - P0[0]) * b + sw, P0[1] + (P1[1] - P0[1]) * a + (P2[1] - P1[1]) * b + 1.2 * Math.sin(Math.PI * b), P0[2] + (P2[2] - P0[2]) * b];
  };
  timed.push((t) => {
    const on = v8(t) || v10(t);
    block.visible = on && (t >= W.out - 0.4 || v10(t));
    rope.visible = block.visible && !v10(t);
    if (!block.visible) return;
    const p = blockAt(t);
    block.position.set(p[0], p[1], p[2]);
    block.rotation.y = 0.4 + (v10(t) ? 0 : 0.15 * Math.sin(t * 1.3));
    const top = p[1] + 0.6, len = 16 - top;
    rope.scale.set(1, len, 1);
    rope.position.set(p[0], top + len / 2, p[2]);
  });

  // ================= the people on the quay =================
  const DW = [3.0, WY, -1.3], WRP = [4.75, WY, -1.65];
  const dock = add('dock', DOCK, { at: DW, yaw: 0.12, face: 'calm' });
  const writer = add('writer', WRITER, { at: WRP, yaw: -0.3, face: 'calm' });
  const note = G(M(rbox(0.16, 0.22, 0.02, 0.005), paint('#2f4f3a', { roughness: 0.5 })), M(new THREE.PlaneGeometry(0.14, 0.2), matte('#f2ead6', 0.8), { at: [0, 0, 0.012], cast: false }));
  g.add(note);
  cast.attach(note, -1, writer.actor.sockets.handL, { pos: [0, 0.02, 0.06], rot: [-0.9, 0, 0] });
  writer.at(-1).carry({ hand: 'L', carry: [-0.25, -0.2, 0.6] });
  // the dockworker looks up at the ship, then doubts it out loud, laughing
  dock.at(CUT.s8 - 1).lookAt(() => [tus.position.x, 4, SZ], { dur: W.dockworker - CUT.s8 + 1 });
  dock.at(W.looked - 0.1).lookAt([3.4, 5.5, 3.5], { dur: 1.3 }).handsOnHips({ dur: 2.2 });
  dock.at(W.four - 0.05).lookAt([4.2, 2.6, 1.2], { dur: 2.4 }).says(2.3).face('smug');
  dock.at(W.months).point([3.0, 6, 6], { hand: 'R', hold: 1.0 });
  dock.at(W.water - 0.1).laugh(1.2);
  dock.at(W.opened).lookAt([3.8, 3.4, SZ], { dur: 1.8 });
  dock.at(W.ice2 - 0.15).gasp(1.2).lookAt(() => block.position.toArray(), { dur: 2.2 });
  writer.at(CUT.s8 - 1).lookAt(dock, { dur: W.opened - CUT.s8 + 1 });
  writer.at(W.water).shakeHead(2).face('deadpan');
  writer.at(W.opened + 0.1).lookAt([3.8, 3.2, SZ], { dur: 1.2 });
  writer.at(W.slabs).lookAt(() => block.position.toArray(), { dur: 2.0 }).face('wide');
  writer.at(W.clear - 0.1).gasp(0.9);
  writer.at(W.marvelled - 0.25).write([WRP[0] - 0.1, WY + 1.0, WRP[2] + 0.45], { hand: 'R', dur: 1.2 }).face('happy');
  // the last line: a glass with ice in it
  const drink = tumbler({ ice: true, liquid: '#e9c27a' });
  g.add(drink);
  at(drink, DW[0] + 0.45, WY + 0.9, DW[2] + 0.4);
  dock.at(CUT.s10 - 0.6).pickUp(drink, { hand: 'R', dur: 0.2, grip: { pos: [0, -0.05, 0.03], rot: [0, 0, 0] }, carry: [0.3, -0.05, 0.62] });
  dock.at(CUT.s10 - 0.3).face('happy').lookAt([3.6, 2.6, 1.2], { dur: 3 });
  dock.at(W.sold - 0.1).says(0.7);
  writer.at(CUT.s10 - 0.3).lookAt(dock, { dur: 1.2 }).face('happy');
  writer.at(W.calcutta2).lookAt([3.8, 2.6, 1.3], { dur: 1.5 }).nod(1);
  const blockSteam = smoke({ at: [4.1, WY + 0.65, -0.45], rate: 4, life: 1.8, rise: 0.25, drift: [0.2, 0.1], size: [0.25, 1.1], color: '#f4fbff', opacity: 0.3, seed: 33, soft: true, from: CUT.s10 - 2 });
  g.add(blockSteam.g);

  // ---- effects ----
  const dust = puffs();
  g.add(dust.g);
  dust.burst(OPEN + 0.5, [3.8, 2.4, SZ + 1.6], { count: 6, size: 0.4, color: '#e6dcc8', life: 0.8, spread: 0.6, opacity: 0.35, seed: 3 });
  const stars = glint([
    { at: (t) => { const p = blockAt(t); return [p[0] + 0.25, p[1] + 0.55, p[2] - 0.3]; }, size: 0.9, t0: W.ice2 - 0.05 },
    { at: (t) => { const p = blockAt(t); return [p[0] - 0.28, p[1] + 0.4, p[2] - 0.32]; }, size: 0.7, t0: W.clear },
    { at: (t) => { const p = blockAt(t); return [p[0] + 0.2, p[1] + 0.2, p[2] - 0.32]; }, size: 0.6, t0: W.marvelled + 0.1 },
    { at: [DW[0] + 0.3, WY + 1.3, DW[2] + 0.45], size: 0.35, t0: W.sold, dur: 0.35 },
  ]);
  g.add(stars.g);

  const shots = [
    // ONE flight: the Tuscany glides in; in to the dockworker looking up; up over the rail to the open hatch and the
    // block rising past us; down with it to the writer
    { name: 'calcutta: she arrives; "it\'ll be water by now"; out comes clear ice', from: CUT.s8, to: CUT.s9, in: 'whip', dir: 1, mood: SUN8, shadow: 30,
      T: [CUT.s8, W.twice, W.dockworker, W.months, W.water + 0.25, W.now + 0.45, W.opened + 0.25, W.ice2, W.clear + 0.45, W.marvelled, CUT.s9],
      pos: [[-1.5, 5.8, -9.5], [0.5, 4.6, -7.0], [3.55, 2.7, 1.7], [3.5, 2.68, 1.68], [3.45, 2.65, 1.65], [3.4, 3.7, 1.4], [3.3, 5.0, 1.0], [3.0, 5.6, 1.15], [5.4, 3.7, 1.25], [6.0, 3.0, 1.4], [6.2, 2.95, 1.5]],
      look: [[-14, 6.5, 5], [-3, 6.0, 5], [3.0, 2.45, -1.3], [3.0, 2.42, -1.3], [3.02, 2.4, -1.3], [-0.5, 3.6, 2.0], [3.8, 2.6, SZ + 0.8], [3.9, 4.7, SZ - 0.4], [4.5, 2.7, -1.2], [4.55, 2.35, -1.3], [4.6, 2.35, -1.35]],
      fov: [50, 46, 38, 38, 38, 40, 40, 38, 38, 38, 36], focus: [18, 13, 3.1, 3.08, 3.05, 4.0, 6.0, 4.6, 3.2, 3.0, 3.0], K: [120, 110, 70, 70, 70, 70, 70, 70, 70, 70, 70], band: 0.04 },
    // ONE flight: the glass with ice in it, then up a little to the steaming block and the ship
    { name: 'calcutta: Boston sold Calcutta a winter', from: CUT.s10, to: CUT.end, in: 'flash', mood: SUN10, shadow: 26,
      T: [CUT.s10, W.sold, CUT.end],
      pos: [[3.45, 2.45, 0.9], [3.5, 2.6, 1.15], [3.9, 3.2, 1.9]],
      look: [[3.05, 2.35, -1.3], [3.1, 2.4, -1.3], [3.4, 2.5, -1.4]],
      fov: [36, 36, 42], focus: [2.25, 2.5, 3.4], K: 70, band: 0.05 },
  ];
  const labels = [
    ['CALCUTTA', { at: (t) => [tus.position.x + 4, 12, SZ], from: CUT.s8 + 0.1, to: W.crossed - 0.1, size: 0.055 }],
    ['EQUATOR, TWICE', { at: (t) => [tus.position.x + 7, 10, SZ], from: W.crossed, to: W.dockworker - 0.3, size: 0.05 }],
    ['4 MONTHS', { at: [DW[0], WY + 1.98, DW[2]], from: W.months, to: W.opened - 0.3, size: 0.055 }],
    ['CLEAR ICE', { at: (t) => { const p = blockAt(t); return [p[0], p[1] + 1.0, p[2]]; }, from: W.clear, to: CUT.s9 - 0.04, size: 0.05, icon: 'tick' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const show = { dock: true, writer: true, sailA: v8(t), sailB: v8(t) };
      for (const r2 of cast.roles) r2.actor.g.visible = !!show[r2.name];
      for (const f of timed) f(t);
      cast.update(t);
      drink.visible = v10(t);
      sea.update(t); dust.update(t); stars.update(t); blockSteam.update(t);
      cold.forEach((c) => c.update(t));
    },
  };
}
// a cast-iron bollard
function lathe2() {
  return new THREE.LatheGeometry([[0.2, 0], [0.2, 0.3], [0.16, 0.4], [0.16, 0.55], [0.24, 0.62], [0.24, 0.7], [0.0001, 0.72]].map(([a, b]) => new THREE.Vector2(a, b)), 16);
}
