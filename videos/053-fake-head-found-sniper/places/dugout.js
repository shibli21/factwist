// 053 place: a battalion DUGOUT, 1915. A long timber-lined room (x from -9 to 10, z from -2 to 2, floor y = 0).
//   s3  x = 0..10   the caps of the 18 men lost in one day hang empty on pegs along the back wall; at the far end a
//                   table with a captured German rifle with its long telescopic sight beside a British rifle with none
//   s6  x = -7      the map table: the officer lifts the dummy head by its cap, scoffs; Hesketh-Prichard stands firm
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, crate, signTex, rng, plankTex, corrugatedTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { placeOn } from '@kit/toy/anchors.js';
import { smallTable, framed, wallClock, typedTex, card } from '@kit/toy/furniture.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { HP, OFFICER, mudTex, serviceCap, dummyHead, rifle, mug, messTin, candleBottle, fieldPhone, mapTex, bagRow } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const ZB = -2, ZFR = 2, X0 = -9, X1 = 10, HT = 2.4;

export function buildDugout() {
  const g = new THREE.Group(), timed = [];
  const r = rng(7);
  // floor, walls, beams, posts
  g.add(M(new THREE.PlaneGeometry(X1 - X0, ZFR - ZB), mapped(mudTex(11, '#5a4a3a', [8, 2]), 0.9), { rot: [-Math.PI / 2, 0, 0], at: [(X0 + X1) / 2, 0, 0], cast: false }));
  const planks = mapped(plankTex('#8a6844', 33, 9, [8, 1]), 0.8);
  g.add(M(new THREE.PlaneGeometry(X1 - X0, HT), planks, { at: [(X0 + X1) / 2, HT / 2, ZB], cast: false }));
  g.add(M(new THREE.PlaneGeometry(X1 - X0, HT), planks, { at: [(X0 + X1) / 2, HT / 2, ZFR], rot: [0, Math.PI, 0], cast: false }));
  const endP = mapped(plankTex('#7a5a3c', 34, 6, [2, 1]), 0.8);
  g.add(M(new THREE.PlaneGeometry(ZFR - ZB, HT), endP, { at: [X1, HT / 2, 0], rot: [0, -Math.PI / 2, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(ZFR - ZB, HT), endP, { at: [X0, HT / 2, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  const post = matte('#4e3a28', 0.9);
  for (let x = X0 + 0.5; x < X1; x += 2.2) {
    for (const z of [ZB + 0.08, ZFR - 0.08]) g.add(M(rbox(0.16, HT, 0.16, 0.02), post, { at: [x, HT / 2, z], cast: false }));
    g.add(M(rbox(0.18, 0.2, ZFR - ZB, 0.02), post, { at: [x, HT - 0.1, 0], cast: false }));
  }
  // a corrugated iron roof just above the beams (open to the light at the middle, so the sun gets in)
  const corr = new THREE.MeshStandardMaterial({ map: corrugatedTex('#6a6e70', 3, 30, [8, 1]), roughness: 0.6, metalness: 0.4, side: THREE.DoubleSide });
  for (const z of [ZB + 0.9, ZFR - 0.9]) g.add(M(new THREE.PlaneGeometry(X1 - X0, 1.0), corr, { at: [(X0 + X1) / 2, HT + 0.02, z], rot: [Math.PI / 2, 0, 0], cast: false }));
  // sandbag courses along the foot of the walls
  g.add(at(bagRow(X1 - X0 - 0.4, 2, 61, { scale: 0.8 }), (X0 + X1) / 2, 0, ZFR - 0.3));
  g.add(at(bagRow(5.6, 2, 62, { scale: 0.8 }), -5.6, 0, ZB + 0.3));
  // hanging lanterns
  const lantern = () => G(M(cyl(0.008, 0.25, 6), iron(), { at: [0, 0.2, 0] }), M(cyl(0.07, 0.03, 12), iron(), { at: [0, 0.06, 0] }), M(cyl(0.055, 0.14, 12), glow('#ffcf80', 2.2), { at: [0, -0.04, 0], cast: false }), M(cyl(0.07, 0.025, 12), iron(), { at: [0, -0.12, 0] }));
  for (const x of [-6.4, -1.5, 3.5, 8.6]) { const l = lantern(); l.userData.floats = true; g.add(at(l, x, HT - 0.42, 0.4)); } // (hung from the roof)
  const lamps = [-6.4, 3.5, 8.6].map((x) => { const l = new THREE.PointLight('#ffc070', 4, 6, 1.6); l.position.set(x, HT - 0.55, 0.4); g.add(l); return l; });

  // ================= the caps (s3): eighteen empty caps in a row on a shelf, peaks toward us =================
  const SH = 0.92, SZ = -1.62;
  g.add(M(rbox(7.8, 0.06, 0.5, 0.01), mapped(plankTex('#8a6644', 41, 3, [6, 1]), 0.7), { at: [4.5, SH - 0.03, SZ] }));
  for (const x of [0.8, 3.2, 5.8, 8.2]) g.add(M(rbox(0.08, SH - 0.06, 0.4, 0.01), post, { at: [x, (SH - 0.06) / 2, SZ] }));
  const R = 0.29;
  for (let i = 0; i < 18; i++) {
    const cap = serviceCap(R * 0.72, ['#7a7448', '#6f6a42', '#827a4c'][i % 3], 0.01);
    placeOn(cap, SH, 1.0 + i * 0.41, SZ + (i % 2) * 0.05, { rot: [0, -Math.PI / 2 + 0.45 + (r() - 0.5) * 0.25, 0] });
    g.add(cap);
  }
  // the kit left under the shelf: haversacks, a mug, a letter, and the roll pinned above
  for (const [x, c] of [[1.8, '#8a8456'], [3.3, '#7a7448'], [5.6, '#827a4c'], [7.2, '#7a7448']]) g.add(M(rbox(0.32, 0.26, 0.18, 0.06), matte(c, 0.85), { at: [x, 0.13, SZ + 0.05] }));
  g.add(at(mug('#d8d2c4'), 4.4, 0, SZ + 0.3), at(messTin(), 6.5, 0, SZ + 0.25, 0.3));
  g.add(M(new THREE.PlaneGeometry(0.6, 0.42), mapped(typedTex({ seed: 9, head: 'ROLL', lines: 12 }), 0.8), { at: [4.6, 1.75, ZB + 0.03], cast: false }));
  g.add(M(new THREE.PlaneGeometry(0.34, 0.46), mapped(signTex(['1915', 'MAY'], { w: 256, h: 340, bg: '#f2ece0', fg: '#7a1e1a', border: '#2a2430' }), 0.8), { at: [2.2, 1.7, ZB + 0.03], cast: false }));

  // ================= the rifles (s3): at the end of the row, standing in a rack: a German rifle with its long
  // telescopic sight, and a British rifle with none
  const rack = G(M(rbox(0.25, 0.08, 1.3, 0.01), post, { at: [0, 0.04, 0] }), M(rbox(0.12, 0.06, 1.3, 0.01), post, { at: [0.05, 1.05, 0] }));
  for (const z of [-0.6, 0.6]) rack.add(M(rbox(0.1, 1.1, 0.1, 0.01), post, { at: [0.05, 0.55, z] }));
  at(rack, 9.55, 0, -1.0);
  g.add(rack);
  const upright = (q, z) => { q.rotation.set(0, -Math.PI / 2, Math.PI / 2 - 0.1); q.position.set(9.5, 0.62, z); return q; };
  const gRifle = upright(rifle({ scope: true, wood: '#9a6432' }), -1.12), bRifle = upright(rifle({ scope: false, wood: '#7a4a2a' }), -0.62);
  gRifle.userData.floats = bRifle.userData.floats = true; // (standing in the rack)
  g.add(gRifle, bRifle);
  g.add(at(candleBottle(), 9.3, 0, -1.75), at(crate(0.5, 9, '#9a7a50'), 9.5, 0, 0.6, 0.2), at(crate(0.42, 10, '#9a7a50'), 9.45, 0.5, 0.6, -0.1));
  // a rifle rack against the end wall: British rifles, none with a sight
  for (let k = 0; k < 4; k++) { const q = rifle({ wood: '#7a4a2a' }); q.rotation.set(0, -Math.PI / 2, Math.PI / 2 - 0.1); q.position.set(X1 - 0.3, 0.62, 0.9 + k * 0.22); q.userData.floats = true; g.add(q); }
  g.add(M(rbox(0.1, 0.06, 1.1, 0.01), post, { at: [X1 - 0.06, 1.1, 1.2] }), M(rbox(0.06, 1.06, 0.06, 0.01), post, { at: [X1 - 0.06, 0.55, 0.66] }), M(rbox(0.06, 1.06, 0.06, 0.01), post, { at: [X1 - 0.06, 0.55, 1.74] }), M(rbox(0.25, 0.08, 1.1, 0.01), post, { at: [X1 - 0.2, 0.04, 1.2] }));
  // a clock on the end wall
  g.add(at(wallClock(0.16), X1 - 0.03, 1.95, 0.3, -Math.PI / 2));

  // ================= the map table (s6) =================
  const mt = smallTable({ w: 1.1, d: 1.6, h: 0.8, shelf: false });
  at(mt, -6.0, 0, 0.2, 0);
  g.add(mt);
  const MT = 0.8;
  g.add(M(new THREE.PlaneGeometry(0.9, 0.66), mapped(mapTex(), 0.8), { rot: [-Math.PI / 2, 0, Math.PI / 2], at: [-6.0, MT + 0.003, 0.5], cast: false }));
  g.add(at(fieldPhone(), -5.75, MT, -0.35, -1.2), at(mug('#cfc8b8'), -5.7, MT, 0.95), at(candleBottle(), -6.3, MT, 0.85));
  g.add(at(messTin(), -5.8, MT, 0.0, 1.0));
  // the map board, a framed order, a bunk with a blanket, a stove, a gas gong
  g.add(at(framed(0.8, 0.6, (c, w, h) => { c.drawImage(mapTex().image, 0, 0, w, h); }, { seed: 3 }), -8.97, 1.55, -0.2, Math.PI / 2));
  const bunk = G(M(rbox(2.0, 0.1, 0.8, 0.01), mapped(plankTex('#8a6644', 44, 4), 0.7), { at: [0, 0.45, 0] }), M(rbox(1.9, 0.12, 0.72, 0.05), matte('#6a5a4a', 0.95), { at: [0, 0.56, 0] }), M(rbox(1.0, 0.06, 0.74, 0.03), matte('#7a2a26', 0.9), { at: [0.3, 0.64, 0] }));
  for (const [x, z] of [[-0.95, -0.35], [0.95, -0.35], [-0.95, 0.35], [0.95, 0.35]]) bunk.add(M(rbox(0.08, 0.45, 0.08, 0.01), post, { at: [x, 0.22, z] }));
  g.add(at(bunk, -3.6, 0, ZFR - 0.55));
  const stove = G(M(cyl(0.22, 0.6, 16), iron(), { at: [0, 0.3, 0] }), M(cyl(0.06, 1.8, 10), iron(), { at: [0, 1.5, 0] }), M(cyl(0.12, 0.04, 12), glow('#ff8a40', 1.4), { at: [0, 0.4, 0.21], rot: [Math.PI / 2, 0, 0], cast: false }));
  g.add(at(stove, -8.3, 0, ZB + 0.5));
  const gong = G(M(new THREE.TorusGeometry(0.16, 0.025, 8, 20), brass(0.3)), M(cyl(0.01, 0.4, 6), iron(), { at: [0, 0.3, 0] }));
  g.add(at(gong, -4.4, 1.5, ZB + 0.12));
  g.add(M(new THREE.PlaneGeometry(0.6, 0.4), mapped(signTex(['BATTALION', 'H.Q.'], { w: 320, h: 200, bg: '#e9dfc4', fg: '#2a2430', border: '#2a2430' }), 0.7), { at: [-6.6, 1.9, ZB + 0.03], cast: false }));
  g.add(at(crate(0.55, 12, '#9a7a50'), -8.2, 0, 1.3, 0.3), at(crate(0.45, 13, '#9a7a50'), -8.25, 0.55, 1.3, -0.2));

  // ================= the people (s6) =================
  const cast = makeCast(g);
  const offi = cast.add('officer', makeStickman(OFFICER), { at: [-6.78, 0, -0.26], yaw: Math.PI / 2 - 0.15, face: 'smug' });
  const hp = cast.add('hp', makeStickman(HP), { at: [-6.85, 0, 1.15], yaw: Math.PI / 2 + 0.25, face: 'calm' });
  // the head stands on the table; he lifts it by the cap, dangles it at us, and sets it down
  const head = dummyHead();
  head.userData.cig.visible = false;
  g.add(head);
  const HR = head.userData.R, onTable = [-6.4, MT + HR * 1.25, -0.42];
  const capTop = (p) => [p[0], p[1] + HR * 1.08, p[2]];
  const UPAT = [-6.56, 1.47, -0.66]; // (to his right, clear of his face)
  const LIFT = W.scoffed - 0.1, HANG = W.theatre2 - 0.1, SET = W.dolls + 0.1;
  const handAt = (t) => {
    const a = capTop(onTable);
    if (t < LIFT + 0.35) return a;
    const k = ease((t - LIFT - 0.35) / 0.9) * (1 - ease((t - SET) / 0.45));
    return a.map((v, i) => v + (UPAT[i] - v) * k);
  };
  offi.at(LIFT).reach(handAt, { hand: 'L', in: 0.35, hold: SET + 0.6 - LIFT });
  offi.at(-10).lookAt([-2.4, 1.5, 0.4], { dur: 10 + LIFT });
  offi.at(LIFT).lookAt(() => onTable, { dur: 0.8 });
  offi.at(HANG).lookAt([-2.4, 1.5, 0.5], { dur: 2.4 }).face('laugh', 0.8).says(0.75);
  offi.at(W.losing - 0.05).face('stern').says(1.3);
  offi.at(W.bring).laugh(0.8).face('laugh', 0.8);
  hp.at(-10).foldArms();
  hp.at(-10).lookAt(offi, { dur: 10 + W.losing });
  hp.at(W.losing).lookAt([-2.4, 1.5, 0.6], { dur: 4 }).face('stern');
  hp.at(W.dolls + 0.2).nod(1).face('smug');
  const _h = new THREE.Vector3();
  const placeHead = (t) => { // after the cast is posed: the head hangs by its cap from his real hand
    const lifted = t > LIFT + 0.35 && t < SET + 0.45;
    if (!lifted) { head.position.set(...onTable); head.rotation.set(0, Math.PI / 2 - 0.2, 0); return; }
    offi.actor.sockets.handL.getWorldPosition(_h); g.worldToLocal(_h);
    const sw = Math.exp(-Math.max(0, t - (LIFT + 0.9)) * 1.4) * Math.sin((t - LIFT) * 6);
    head.position.set(_h.x, _h.y - HR * 1.08 - 0.03, _h.z);
    head.rotation.set(0, Math.PI / 2 - 0.2 + 0.3 * sw, 0.12 * sw);
  };
  head.userData.floats = true; // (on the table, or hanging from his hand by the cap)
  head.userData.carried = true; // (a handled prop: the hands may touch it)

  const S3 = sunAt(MOOD.ROOM, 120, 62), S6 = sunAt(MOOD.ROOM, -60, 60);
  const shots = [
    // the empty caps along the wall, then on along it to the two rifles on the table at the end
    { name: 'dugout: eighteen empty caps; 20,000 sights against a handful', from: CUT.s3, to: CUT.s4, in: 'cut', mood: S3, shadow: 12, pace: 'push',
      T: [CUT.s3, W.n18, W.day, W.germans, W.sights, W.handful, CUT.s4],
      pos: [[-0.6, 2.0, 0.1], [0.4, 1.95, 0.0], [2.6, 1.85, -0.1], [5.0, 1.55, -0.6], [6.2, 1.35, -0.85], [6.6, 1.3, -0.9], [6.7, 1.3, -0.9]],
      look: [[5.0, 0.95, -1.62], [5.6, 0.95, -1.6], [7.6, 0.92, -1.4], [9.5, 0.95, -0.95], [9.5, 0.95, -0.9], [9.5, 0.95, -0.88], [9.5, 0.95, -0.88]],
      fov: [40, 38, 38, 38, 38, 38, 38], focus: [4.0, 3.6, 3.4, 4.0, 3.3, 2.9, 2.8], K: 50, band: 0.05 },
    // the officer lifts the head by its cap and scoffs; Hesketh-Prichard stands firm beside him
    { name: 'dugout: theatre props? the officer scoffs', from: CUT.s6, to: CUT.s7, in: 'whip', dir: -1, mood: S6, shadow: 12, pace: 'push',
      T: [CUT.s6, W.theatre2, W.bring, CUT.s7],
      pos: [[-0.9, 1.6, 0.4], [-1.7, 1.55, 0.35], [-2.1, 1.5, 0.3], [-2.2, 1.5, 0.3]],
      look: [[-6.6, 1.15, 0.2], [-6.6, 1.2, 0.2], [-6.7, 1.2, 0.2], [-6.7, 1.2, 0.2]],
      fov: [48, 47, 47, 47], focusOn: [-6.6, 1.3, 0.25], K: 50, band: 0.05 },
  ];
  const labels = [
    ['18 MEN · ONE DAY', { at: [4.4, 1.55, -1.62], from: W.n18, to: W.germans - 0.15, size: 0.05, rim: '#ff6b5a' }],
    ['20,000 SIGHTS', { at: [9.4, 1.55, -1.3], from: W.n20000, to: CUT.s4 - 0.05, size: 0.05 }],
    ['A HANDFUL', { at: [9.4, 0.95, -0.45], from: W.handful - 0.05, to: CUT.s4 - 0.05, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
      g.updateMatrixWorld(true);
      placeHead(t);
    },
  };
}
