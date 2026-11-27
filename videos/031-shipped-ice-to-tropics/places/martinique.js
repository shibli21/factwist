// 031 place: SAINT-PIERRE, MARTINIQUE, 1806. Two visits, one flight each:
//   CUT.s3  a café on the waterfront: a drink, but no ice to cool it
//   CUT.s5  further along the quay, beside the brig: the ice on the stones in the sun, melting, nowhere cold to put it
// Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, iron, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, crate, pebbles, forestHill, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, glint } from '@kit/toy/fx.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { makeSailShip, iceBlock, puddle, tumbler, palm, house, barrel, sack } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const WY = 1.0;
const TROPIC = { ...MOOD.DAY, sunI: 2.5, top: '#4f8fd0', hor: '#d6ecf0', haze: '#c9e2ea', hazeD: 0.0045, sat: 1.14, charTint: '#fffcf0' };
const SUN3 = sunAt(TROPIC, 25, 50);
const SUN5 = sunAt(TROPIC, 15, 55);
const between = (t, a, b) => t >= a && t < b;

const DRINKER = { costume: { kind: 'plain', color: '#f2ede0', button: '#c44140' }, hat: 'fedora', hatOpt: { color: '#e2c98a', band: '#8a3a2a' }, hairColor: '#2a1c18', moustache: true, scarf: '#d9542e' };
const WAITER = { costume: { kind: 'suit', jacket: '#f4efe2', tie: '#1d1c22', shirt: '#ffffff' }, hair: 'side', hairColor: '#1e1614' };
const SAILOR = { costume: { kind: 'overalls', denim: '#2f4f7a', shirt: '#f2ede0', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#1f2a3a' }, hairColor: '#6a4a2a', scarf: '#c44140' };
const LOCAL = { costume: { kind: 'plain', color: '#e9a23a', button: '#f4efe2' }, hat: 'fedora', hatOpt: { color: '#efe0b0', band: '#2f6a4a' }, hairColor: '#1e1614' };
const MARKET = { costume: { kind: 'dress', color: '#2f8a7a', print: '#f6e7b0', cardigan: false }, hair: 'bun', hairColor: '#1e1614', scarf: '#e9c84a' };

export function buildMartinique() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const r = rng(55);
  const v3 = (t) => between(t, CUT.s3, CUT.s4), v5 = (t) => between(t, CUT.s5, CUT.s6);

  // ---- the harbour, the quay, the town under the green mountain ----
  const sea = makeSea({ size: 900, color: '#1f8790', seed: 3, swell: 20, ripple: 5, chop: 0.5, patches: 0.1 });
  sea.mesh.position.set(0, 0, 200);
  g.add(sea.mesh);
  const stone = canvasTex(512, 512, (c, w, h) => {
    const rr = rng(6), col = new THREE.Color();
    c.fillStyle = '#8f8478'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? -48 : 0; x < w; x += 96) { col.set('#cbb89e').offsetHSL((rr() - 0.5) * 0.04, (rr() - 0.5) * 0.1, (rr() - 0.5) * 0.12); c.fillStyle = '#' + col.getHexString(); c.fillRect(x + 3, y + 3, 90, 58); }
  }, { repeat: [40, 8] });
  g.add(M(new THREE.PlaneGeometry(160, 40), mapped(stone, 0.75), { rot: [-Math.PI / 2, 0, 0], at: [10, WY, -20], cast: false }));
  g.add(M(rbox(160, WY + 1, 0.6, 0.05), matte('#9a8a78', 0.85), { at: [10, (WY - 1) / 2, 0.25] }));
  g.add(pebbles([-30, -1.2, 60, -0.4], 900, 5, ['#a89884', '#8f8070', '#b8a690']));
  g.add(at(forestHill({ w: 260, h: 90, d: 120, trees: 26000, seed: 8, size: 0.4, base: '#3f6a34' }), 10, -6, -120));
  // houses along the front, in bright colours
  const cols = [['#f0c04a', '#2f7a6a'], ['#e88a7a', '#2f4f7a'], ['#8ac6d0', '#c44140'], ['#f4e6c8', '#2f7a6a'], ['#c8e08a', '#8a3a2a'], ['#f09a4a', '#2f4f7a'], ['#e8c25a', '#3f5a8a'], ['#d9a0c8', '#2f6a4a']];
  for (let i = 0; i < 10; i++) {
    const [c, sh] = cols[i % cols.length], w = 6 + (i % 3);
    const hs = house({ w, h: 6 + (i % 2) * 1.6, d: 6, color: c, shutter: sh, roof: i % 2 ? '#b8583a' : '#a84a34', floors: 2, seed: i + 1 });
    at(hs, -26 + i * 7.6, WY, -9.5);
    g.add(hs);
  }
  g.add(M(new THREE.PlaneGeometry(4.6, 0.9), mapped(signTex(['CAFÉ DU PORT'], { w: 640, h: 125, bg: '#2f5a4a', fg: '#f6e7b0', border: '#f6e7b0' }), 0.6), { at: [0.4, WY + 3.35, -9.42], cast: false }));
  for (const [x, z, h, s] of [[-6.5, -6.5, 8, 1], [6.2, -6.8, 9, 2], [-15, -6.2, 7.5, 3], [16, -6.4, 8.5, 4], [24, -6.6, 8, 5], [36, -6.5, 9, 6], [44, -6.2, 7.5, 7], [-3, -3.4, 6.5, 8]]) g.add(at(palm(h, s, 0.25 + (s % 3) * 0.08), x, WY, z, s * 1.3));

  // ================= the café (visit 3) =================
  const wood = paint('#6a3c24', { roughness: 0.4 });
  const table = (x, z) => {
    const tb = G(M(cyl(0.42, 0.04, 24), paint('#f4efe2', { roughness: 0.3 }), { at: [0, 0.72, 0] }), M(new THREE.TorusGeometry(0.42, 0.02, 6, 24), brass(0.2), { at: [0, 0.72, 0], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.035, 0.7, 8), iron(), { at: [0, 0.36, 0] }), M(cyl(0.22, 0.03, 16), iron(), { at: [0, 0.015, 0] }));
    return at(tb, x, WY, z);
  };
  const chair = (x, z, ry) => {
    const c = G(M(rbox(0.42, 0.05, 0.42, 0.02), wood, { at: [0, 0.46, 0] }), M(rbox(0.42, 0.45, 0.04, 0.02), wood, { at: [0, 0.7, -0.2] }));
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) c.add(M(cyl(0.02, 0.46, 6), wood, { at: [a * 0.18, 0.23, b * 0.18] }));
    return at(c, x, WY, z, ry);
  };
  const MAN = [0, WY, 0], MYAW = 0.35;
  g.add(table(0.55, 0.45), chair(MAN[0], MAN[2] - 0.06, MYAW), table(-2.4, -1.4), chair(-2.8, -1.9, 0.5), chair(-1.9, -0.9, 3.4), table(2.4, -2.0), chair(2.0, -2.6, 0.2));
  // a striped parasol over the near table, and a chalkboard menu
  const stripes = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4efe2' : '#d9443a'; c.fillRect((i * w) / 8, 0, w / 8 + 1, h); } }, { repeat: [1, 1] });
  const umb = G(M(new THREE.ConeGeometry(1.7, 0.7, 16, 1, true), paint('#ffffff', { map: stripes, side: THREE.DoubleSide, roughness: 0.6, clearcoat: 0.2 }), { at: [0, 2.55, 0] }), M(cyl(0.03, 2.9, 8), wood, { at: [0, 1.45, 0] }), M(new THREE.SphereGeometry(0.06, 8, 6), brass(0.2), { at: [0, 2.92, 0] }));
  at(umb, 1.05, WY, -0.55);
  umb.rotation.z = 0.12;
  g.add(umb);
  const board = G(M(rbox(0.75, 1.0, 0.05, 0.02), mapped(canvasTex(256, 340, (c, w, h) => {
    c.fillStyle = '#26302c'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#8a5a34'; c.lineWidth = 18; c.strokeRect(0, 0, w, h);
    c.fillStyle = '#f2efe6'; c.textAlign = 'center'; c.font = '700 36px "Segoe Print", "Comic Sans MS", cursive';
    c.fillText('RHUM', w / 2, 70); c.fillText('LIMONADE', w / 2, 130); c.fillText('CAFÉ', w / 2, 190);
    c.fillStyle = '#e88a7a'; c.fillText('GLACE ?', w / 2, 260); c.fillRect(56, 248, 144, 5);
  }), 0.9), { at: [0, 0.75, 0] }));
  for (const s of [-1, 1]) board.add(M(rbox(0.04, 1.3, 0.04, 0.01), wood, { at: [s * 0.36, 0.65, -0.12], rot: [0.18, 0, 0] }));
  at(board, -1.4, WY, 0.9, 0.5);
  g.add(board);
  // bottles and a jug on the near table; fruit on the far one; crates of limes and a barrel by the door
  const glass = tumbler({ ice: false, liquid: '#e0a050' });
  at(glass, 0.36, WY + 0.74, 0.4);
  g.add(glass);
  const bottle = (x, z, c) => at(G(M(lathe([[0.05, 0], [0.05, 0.2], [0.02, 0.27], [0.018, 0.34], [0, 0.34]], 14), paint(c, { roughness: 0.1 }))), x, WY + 0.74, z);
  g.add(bottle(-2.3, -1.2, '#7a3a2a'), bottle(2.5, -1.85, '#2f6a3a'));
  const fruit = (x, z, c) => g.add(M(new THREE.SphereGeometry(0.06, 10, 8), paint(c, { roughness: 0.4 }), { at: [x, WY + 0.8, z] }));
  [[-2.5, -1.5, '#e8a23a'], [-2.35, -1.6, '#7ab83a'], [-2.45, -1.35, '#e8a23a'], [2.3, -2.1, '#d9443a']].forEach(([x, z, c]) => fruit(x, z, c));
  g.add(at(crate(0.55, 7, '#b8955a'), 3.6, WY, -3.0, 0.3), at(barrel(0.9, 17), -3.6, WY, -3.6), at(crate(0.5, 8, '#b8955a'), 3.9, WY + 0.55, -3.1, 0.6));
  for (let i = 0; i < 6; i++) g.add(M(new THREE.SphereGeometry(0.07, 8, 6), paint('#8ac83a', { roughness: 0.4 }), { at: [3.45 + (i % 3) * 0.12, WY + 1.12, -3.05 + Math.floor(i / 3) * 0.12] }));
  // the drinker, seated, lifts the glass, finds it warm, looks round for ice; the waiter shrugs
  const man = add('man', DRINKER, { at: MAN, yaw: MYAW, face: 'calm' });
  man.at(-1).sit({ seat: 0.48, at: MAN, yaw: MYAW });
  man.at(CUT.s3 - 0.5).lookAt([2, 2.0, 4], { dur: W.drink - CUT.s3 });
  man.at(W.drink - 0.5).pickUp(glass, { hand: 'R', grip: { pos: [0, -0.05, 0.03], rot: [0, 0, 0] }, carry: [0.32, 0.18, 0.62] });
  man.at(W.drink - 0.05).lookAt(glass, { dur: 1.0 }).face('deadpan');
  man.at(W.hardly - 0.2).lookAt([-1.0, 2.2, -0.6], { dur: 0.9 }).face('sad');
  man.at(W.ice - 0.1).lookAt([1.6, 1.9, 3.0], { dur: 1.3 }).shrug(1.0, { face: 'sad' }).says(1.0);
  const waiter = add('waiter', WAITER, { at: [-1.0, WY, -0.7], yaw: 0.8, face: 'calm' });
  const trayM = G(M(cyl(0.2, 0.02, 20), brass(0.2)), M(new THREE.TorusGeometry(0.2, 0.012, 5, 20), brass(0.2), { rot: [Math.PI / 2, 0, 0], at: [0, 0.01, 0] }));
  g.add(trayM);
  cast.attach(trayM, -1, waiter.actor.sockets.handL, { pos: [0, 0.04, 0.05], rot: [0, 0, 0] });
  waiter.at(-1).carry({ hand: 'L', carry: [0.35, -0.08, 0.55] }).lookAt(man, { dur: 3 });
  waiter.at(W.hardly).shakeHead(2).face('worried');
  waiter.at(W.hardly + 0.8).lookAt([1.6, 1.9, 3.0], { dur: 1.4 });

  // ================= the quay by the brig (visit 5): the ice melts =================
  const SX = 30;
  const brig = makeSailShip({ name: 'FAVORITE', sails: 'furled', seed: 1 });
  at(brig, SX, 0, 5.5);
  g.add(brig);
  const melt = (t) => ease((t - CUT.s5 + 0.6) / (CUT.s6 - CUT.s5 + 0.6));
  const slabs = [[27.2, -2.4, 0.95, 21], [28.4, -2.0, 0.85, 22], [29.6, -2.5, 0.9, 23], [28.1, -3.1, 0.8, 24], [30.8, -2.1, 0.85, 25], [27.7, -2.6, 0.7, 26]].map(([x, z, s, seed], i) => {
    const b = iceBlock(s, 0.55, { rough: true, seed });
    at(b, x, WY + (i === 5 ? 0.42 : 0), z, seed);
    g.add(b);
    const p = puddle(0.75 + s * 0.4, seed);
    p.position.set(x + 0.1, WY + 0.008 + i * 0.001, z + 0.15);
    g.add(p);
    return { b, p, i };
  });
  timed.push((t) => {
    const on = v5(t);
    brig.visible = on;
    for (const o of slabs) { o.b.visible = o.p.visible = on; }
    if (!on) return;
    const k = melt(t), bb = bob(t, 11, 0.25);
    brig.position.y = bb.y * 0.5; brig.rotation.x = bb.roll * 0.4;
    for (const o of slabs) {
      const kk = Math.min(1, k * (1 + o.i * 0.06));
      o.b.scale.set(1 - 0.25 * kk, 1 - 0.5 * kk, 1 - 0.25 * kk);
      if (o.i === 5) o.b.position.y = WY + 0.42 * (1 - 0.5 * kk);
      o.p.scale.setScalar(0.55 + 0.75 * kk);
    }
  });
  // straw and an empty cart nobody can use: there is no icehouse to take it to
  g.add(at(sack('#b89a6a'), 25.6, WY, -3.4), at(sack('#a8885a'), 26.1, WY, -3.9, 1), at(barrel(1, 30), 33.6, WY, -3.2), at(crate(0.6, 31, '#b8955a'), 34.3, WY, -2.6, 0.4));
  const sailor = add('sailor', SAILOR, { at: [27.4, WY, -3.7], yaw: -0.2, face: 'worried' });
  const local = add('local', LOCAL, { at: [30.6, WY, -3.7], yaw: -0.3, face: 'calm' });
  const vendor = add('vendor', MARKET, { at: [32.4, WY, -3.0], yaw: -0.55, face: 'calm' });
  sailor.at(CUT.s5 - 1).lookAt([27.0, WY + 0.9, -0.8], { dur: W.nowhere - CUT.s5 + 1 });
  sailor.at(W.nowhere - 0.15).handsUp(1.3, { face: 'worried', high: 0.35 }).lookAt([26.5, 2.6, 0.6], { dur: 1.4 }).says(1.1);
  sailor.at(W.left - 0.3).facepalm(1.2);
  local.at(CUT.s5 - 1).lookAt([29.0, WY + 0.3, -2.4], { dur: 3 });
  local.at(W.cold - 0.1).shrug(1.2, { face: 'worried' });
  local.at(W.store).lookAt([27.5, 2.6, 0.8], { dur: 1.5 }).shakeHead(2);
  vendor.at(CUT.s5 - 1).handsOnHips().lookAt([29.6, WY + 0.3, -2.5], { dur: 4 }).face('sad');

  // ---- effects ----
  const drips = puffs();
  g.add(drips.g);
  for (let i = 0; i < 16; i++) { const o = slabs[i % 6], tt = CUT.s5 + 0.1 + i * 0.19; drips.burst(tt, [o.b.position.x + ((i * 37) % 10 - 5) * 0.05, WY + 0.05, o.b.position.z + 0.3], { count: 2, size: 0.12, color: '#dff2fa', life: 0.5, spread: 0.12, opacity: 0.45, seed: i + 3 }); }
  const stars = glint([{ at: [0.3, WY + 1.45, 0.45], size: 0.3, t0: W.drink + 0.4 }, { at: [28.6, WY + 0.6, -1.8], size: 0.6, t0: CUT.s5 + 0.3 }, { at: [29.8, WY + 0.5, -2.1], size: 0.5, t0: W.store }]);
  g.add(stars.g);

  const shots = [
    // ONE flight: down from the harbour over the parasol to the man and his warm drink
    { name: 'martinique: a drink, but no ice', from: CUT.s3, to: CUT.s4, in: 'whip', dir: -1, mood: SUN3, shadow: 18,
      T: [CUT.s3, 10.3, W.drink, W.ice, CUT.s4],
      pos: [[4.5, 5.6, 10.5], [1.5, 3.0, 5.8], [-0.6, 1.85, 3.9], [-0.65, 1.8, 3.25], [-0.6, 1.78, 3.0]],
      look: [[0, 3.6, -4], [0, 2.0, -0.6], [-0.05, 1.62, 0], [-0.2, 1.65, 0], [-0.2, 1.65, 0]],
      fov: [44, 38, 34, 34, 33], focus: [12, 6.6, 4.0, 2.9, 2.6], K: [100, 80, 70, 70, 70], band: 0.05 },
    // ONE flight: along the quay to the slabs on the hot stones, the brig behind us, down onto the puddles
    { name: 'martinique: nowhere cold to store it', from: CUT.s5, to: CUT.s6, in: 'whip', dir: 1, mood: SUN5, shadow: 18,
      T: [CUT.s5, W.cold, CUT.s6],
      pos: [[25.8, 3.0, 1.3], [28.6, 2.9, 1.5], [30.6, 3.2, 1.3]],
      look: [[27.2, 1.9, -3.4], [29.8, 1.9, -3.2], [31.2, 1.6, -2.8]],
      fov: [40, 38, 38], focus: [4.9, 4.7, 4.2], K: 70, band: 0.05 },
  ];
  const labels = [
    ['MARTINIQUE', { at: [0.8, WY + 6.0, -5], from: W.martinique, to: W.drink - 0.25, size: 0.055 }],
    ['NO ICE', { at: [-0.3, WY + 1.95, 0.2], from: W.ice, to: CUT.s4 - 0.04, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ['NO ICEHOUSE', { at: [29.3, WY + 2.3, -3.0], from: W.cold, to: CUT.s6 - 0.04, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const show = { man: v3(t), waiter: v3(t), sailor: v5(t), local: v5(t), vendor: v5(t) };
      for (const r2 of cast.roles) r2.actor.g.visible = !!show[r2.name];
      for (const f of timed) f(t);
      cast.update(t);
      sea.update(t); drips.update(t); stars.update(t);
    },
  };
}
