// 047 place: THE MUD by the museum's new wing, New York, a rainy spring day. A muddy building site: the brick wing
// behind, a contractor's hut, scaffold poles, planks laid over the mud, puddles. Two spots, three visits:
//   HOOK  x = 0     flight 1 (CUT.s1)   Thayer kneels and paints the wooden duck on its wire; on "vanished" his last
//                                       stroke lands and the duck melts into the mud
//   TEST  x = 14    flight 4 (CUT.s4)   1896: he sets the last of four decoys in a row (two with white bellies), walks
//                                       off, fetches the bird expert; "How many?" "Two."; up close the expert finds four
//   loop  x = 0     CUT.back            the last line cuts back to the hook and flies into flight 1's first pose
//                                       (loopBack); the place plays at t - LENGTH, its state just before frame 0
// Local space: mud at y = 0, the museum wall at z = -16, cameras at +z. Everything is a pure function of t.
import * as THREE from 'three';
import { MOOD, dir } from '@kit/toy/env.js';
import { pebbles, tufts, crate, ladder } from '@kit/toy/parts.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { loopBack } from '@kit/stage/flight.js';
import {
  M, G, at, rbox, cyl, F, paint, matte, mapped, steel, iron, glass, canvasTex, signTex, plankTex, rng, TAU, seg, sm, lerp,
  THAYER, CHAPMAN, makeDecoy, mudTex, brickTex, paintPot, brush, rag, wheelbarrow, bench, hut, lampPost,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const MUD = {
  ...MOOD.OVERCAST, sunDir: dir(35, 62), sun: '#f2eee6', sunI: 1.5, envI: 1.0,
  top: '#9a9ca8', hor: '#c4c2c4', gnd: '#5a5048', haze: '#a8a6ae', hazeD: 0.012, charTint: '#f4f2ee', charShadow: [0.7, 0.7, 0.78],
  bloom: 0.4, exposure: 1.05, sat: 1.08,
};
const TEST = 14;
const FLAT = '#6f5d53'; // the flat copy's colour: what the lit mud renders as (checked on stills)
const between = (t, a, b) => t >= a && t < b;

export function buildMud() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);

  // ---- the mud, puddles, boot prints, the grass edge ----
  const mt = mudTex(3, { repeat: [40, 28] });
  g.add(M(new THREE.PlaneGeometry(120, 84), new THREE.MeshPhysicalMaterial({ map: mt, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.35 }), { rot: [-Math.PI / 2, 0, 0], at: [8, 0, -20], cast: false }));
  const puddle = new THREE.MeshPhysicalMaterial({ color: '#4a4a52', roughness: 0.04, clearcoat: 1, envMapIntensity: 1.5 });
  const r = rng(7);
  for (const [x, z, s] of [[-2.4, -1.6, 0.7], [2.2, -3.4, 0.9], [-1.0, -6, 1.2], [TEST + 2.6, -1.0, 0.6], [TEST - 1.8, -4.6, 1.0], [TEST + 3.2, -6.4, 0.8], [TEST - 0.6, -10.5, 1.4], [6, -9, 1.1], [-5, -4, 0.9]]) {
    g.add(M(new THREE.CircleGeometry(s, 28), puddle, { rot: [-Math.PI / 2, 0, r() * 3], at: [x, 0.006, z], scale: [1.5, 1, 1], cast: false }));
  }
  const prints = new THREE.MeshStandardMaterial({ color: '#4e3c2e', roughness: 0.7 });
  for (let i = 0; i < 26; i++) {
    const z = 1.5 - i * 0.42, x = TEST + 3.4 + (i % 2) * 0.22 + Math.sin(i * 0.4) * 0.3;
    g.add(M(new THREE.CircleGeometry(0.08, 12), prints, { rot: [-Math.PI / 2, 0, 0], at: [x, 0.004, z], scale: [0.7, 1.6, 1], cast: false }));
  }
  g.add(pebbles([-12, -14, 30, 4], 1500, 7, ['#6a5a4c', '#7a6a5a', '#5a4a3e', '#8a7a6a']));
  g.add(tufts([-30, -15, 40, -13.6], 700, 5, null, ['#6a7a4a', '#5f6e40', '#7d8a54']), tufts([-14, -12, -6, 4], 300, 9, null, ['#6a7a4a', '#5f6e40', '#7d8a54']), tufts([TEST + 6, -12, TEST + 12, 4], 300, 11, null, ['#6a7a4a', '#5f6e40', '#7d8a54']));

  // ---- the museum's new wing behind, its scaffold, a hut, a lamp post ----
  const bt = brickTex('#9a5a40', 11, 16, { repeat: [16, 4] });
  const wing = new THREE.Group();
  wing.add(M(new THREE.BoxGeometry(80, 16, 2), mapped(bt, 0.85), { at: [6, 8, -17] }));
  wing.add(M(rbox(80, 0.5, 0.4, 0.05), matte('#d8cdb8', 0.7), { at: [6, 4.2, -15.9] }), M(rbox(80, 0.7, 0.5, 0.05), matte('#d8cdb8', 0.7), { at: [6, 15.6, -15.9] }));
  for (let x = -30; x < 42; x += 3.2) for (const y of [2.2, 7.0, 11.2]) {
    wing.add(M(new THREE.PlaneGeometry(1.4, 2.4), glass('#5f6f80', 0.85), { at: [x, y, -15.98], cast: false }));
    wing.add(M(rbox(1.7, 0.18, 0.3, 0.03), matte('#d8cdb8', 0.7), { at: [x, y - 1.3, -15.9] }), M(rbox(1.7, 0.3, 0.2, 0.03), matte('#d8cdb8', 0.7), { at: [x, y + 1.35, -15.92] }));
  }
  wing.add(M(new THREE.PlaneGeometry(4.6, 0.9), mapped(signTex(['MUSEUM  ·  NEW WING'], { w: 1024, h: 200, bg: '#e9dfc8', border: '#3a2430' }), 0.6), { at: [TEST - 2, 4.9, -15.68], cast: false }));
  g.add(wing);
  // scaffold poles and boards along the wall
  const pole = matte('#8a6a48', 0.8);
  for (let x = -6; x < TEST + 12; x += 2.6) {
    g.add(M(cyl(0.06, 9, 8), pole, { at: [x, 4.5, -14.6] }), M(cyl(0.06, 9, 8), pole, { at: [x, 4.5, -13.4] }));
  }
  for (const y of [3, 6]) {
    g.add(M(rbox(TEST + 18, 0.08, 1.3, 0.02), mapped(plankTex('#9a7a56', 5, 6, [8, 1]), 0.8), { at: [(TEST + 6) / 2 - 3, y, -14] }));
    g.add(M(cyl(0.04, TEST + 18, 8), pole, { at: [(TEST + 6) / 2 - 3, y + 0.9, -13.4], rot: [0, 0, Math.PI / 2] }));
  }
  g.add(at(ladder(3.2, 0.5, 10), 3, 0, -13.1, 0), at(hut(1), TEST - 6.5, 0, -10.5, 0.25), at(hut(2), -7, 0, -9, -0.2));
  g.add(at(lampPost(3.6), TEST + 4.4, 0, -6.5), at(lampPost(3.6), -3.5, 0, -7.5));
  g.add(at(bench(1.6), TEST + 5.2, 0, -10, -0.3), at(wheelbarrow(), 4.2, 0, -4.2, -0.8), at(wheelbarrow('#a3322e'), TEST - 4.6, 0, -7.6, 0.6));
  // planks laid over the mud, a sand heap, barrels and crates by the huts
  const plankM = mapped(plankTex('#a8865c', 21, 1), 0.8);
  for (let i = 0; i < 6; i++) g.add(M(rbox(0.32, 0.05, 2.6, 0.01), plankM, { at: [TEST + 3.6 + (i % 2) * 0.02, 0.025, 1 - i * 2.5], rot: [0, (i % 3 - 1) * 0.04, 0] }));
  for (let i = 0; i < 3; i++) g.add(M(rbox(0.32, 0.05, 2.6, 0.01), plankM, { at: [-2.6, 0.025, -3 - i * 2.5], rot: [0, 0.3 + (i % 2) * 0.05, 0] }));
  g.add(M(new THREE.SphereGeometry(1.6, 20, 10, 0, TAU, 0, Math.PI / 2), matte('#c9a874', 0.95), { at: [TEST - 3.8, 0, -12.2], scale: [1.4, 0.6, 1] }));
  g.add(at(crate(0.7, 3), TEST - 5.0, 0, -8.6, 0.3), at(crate(0.6, 4), TEST - 4.8, 0.7, -8.5, 0.1), at(crate(0.7, 5), -5.6, 0, -7.0, -0.4));
  for (const [x, z] of [[TEST + 6.2, -8.4], [TEST + 6.8, -8.0], [-6, -6.2]]) g.add(M(cyl(0.3, 0.9, 16), paint('#5a6a7a', { roughness: 0.5 }), { at: [x, 0.45, z] }));

  // ================= HOOK: Thayer paints the duck on its wire =================
  const duck = makeDecoy({ L: 0.6, stake: 0.2, flatColor: FLAT });
  at(duck, 0, 0, 0, Math.PI / 2); // beak toward +x
  g.add(duck);
  const mound = M(new THREE.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ map: mudTex(5, { base: '#6a5444', repeat: [2, 1] }), roughness: 0.55, clearcoat: 0.3 }), { at: [-0.1, 0, -1.6], scale: [1.6, 0.42, 0.7] });
  g.add(mound);
  const kit = G(at(paintPot('#f4f1ea', 1), 0.05, 0, 0.62), at(paintPot('#5a432f', 2), 0.3, 0, 0.72), at(rag('#d9cfb8', 3), -0.62, 0, 0.5, 0.4));
  g.add(kit);
  const spare = brush(0.26, '#f4f1ea');
  spare.rotation.set(Math.PI / 2, 0, 0.6); spare.position.set(0.42, 0.012, 0.42);
  g.add(spare);
  const T1 = [-0.82, 0, -0.42], Y1 = 0.95;
  const thayer = cast.add('thayer', makeStickman(THAYER), { at: T1, yaw: Y1, face: 'think' });
  const b1 = brush(0.26, '#f4f1ea');
  g.add(b1);
  cast.attach(b1, -20, thayer.actor.sockets.handR, { grip: 'point', pos: [0, 0.02, 0] });
  // he sits on an upturned crate by the duck
  const seat = crate(0.34, 6);
  at(seat, T1[0] - 0.12, 0, T1[2] - 0.09, Y1);
  g.add(seat);
  thayer.at(-20).sit({ seat: 0.36, at: T1, yaw: Y1 });
  // he strokes the flank; the last stroke lands on "vanished" and the brush lifts (the same strokes play in the loop shot)
  const BELLY = [-0.39, 0.44, 0.0];
  thayer.at(-6).write(BELLY, { hand: 'R', dur: 6 + W.vanished - 0.05 });
  thayer.at(-6).lookAt([0.1, 0.5, 0.1], { dur: 6 + W.vanished });
  thayer.at(W.vanished + 0.05).lookAt([1.2, 0.9, 3.4], { dur: 1.0 }).face('smug');
  // the duck: brown top, its belly half white; the last strokes finish the white, and it goes flat into the mud
  timed.push((t) => {
    if (t >= CUT.s2 && t < CUT.back - CUT.end) return;
    const v = t < CUT.s2 ? sm(seg(t, W.painted, W.vanished + 0.1)) : 0;
    duck.userData.setPaint(0.55 + 0.45 * v, 0.55 + 0.45 * v);
    duck.userData.setFlat(0.8 * v);
  });

  // ================= TEST: four decoys, two with white bellies =================
  const row = [0, 1, 2, 3].map((i) => {
    const d = makeDecoy({ L: 0.42, stake: 0.15, flatColor: FLAT });
    const pos = [TEST + (i % 2 ? 0.22 : -0.12), 0, -0.6 - i * 1.0];
    at(d, ...pos, 0.5 + i * 0.12);
    d.userData.setPaint(i % 2 ? 1 : 0, i % 2 ? 1 : 0);
    d.userData.setFlat(i % 2 ? 0.7 : 0);
    g.add(d);
    return { d, pos };
  });
  // Thayer holds the last decoy (the nearest) and sets it in the mud on "set", then goes off to the left for the expert
  const T4 = [TEST - 0.48, 0, -1.0], Y4 = 0.6;
  const thayer4 = cast.add('thayer4', makeStickman(THAYER), { at: T4, yaw: Y4, face: 'calm' });
  cast.attach(row[0].d, -20, thayer4.actor.sockets.handR, { grip: 'carry', pos: [0, -0.24, 0.04], rot: [0, 0.4, 0] });
  thayer4.at(-20).carry({ hand: 'R', carry: [0.5, -0.5, 0.5] });
  thayer4.at(W.so - 0.3).lookAt(row[0].pos, { dur: 1.4 });
  // he bends and sets it in the mud on "set" (the hand on the decoy's body, the stake into the mud)
  thayer4.at(W.set - 0.45).reach([row[0].pos[0], 0.26, row[0].pos[2]], { hand: 'R', hold: 0.75 });
  cast.attach(row[0].d, W.set, null, { place: row[0].pos, rot: [0, 0.5, 0], stage: g });
  thayer4.at(W.set + 0.05).carry({ hand: 'R', carry: [0.36, -0.8, 0.2], in: 0.4 });
  thayer4.at(W.set + 0.2).lookAt([TEST + 0.4, 1.2, 2.4], { dur: 0.6 }).face('smug');
  const OFF = [TEST - 3.2, 0, -0.4], OFF2 = [TEST - 3.5, 0, -8.6];
  const TA = [TEST - 0.95, 0, -8.15], CA = [TEST - 0.05, 0, -8.5];
  thayer4.at(W.four + 0.45).walkTo(OFF, { speed: 1.7 }).then.walkTo(OFF2, { speed: 3.0 });
  // back in from the left with the bird expert, at the far end (20 feet off)
  const chap = cast.add('chapman', makeStickman(CHAPMAN), { at: [TEST - 2.9, 0, -8.95], yaw: Math.PI / 2, face: 'calm' });
  thayer4.at(W.then - 0.05).walkTo(TA, { speed: 1.9, yaw: 0.35 });
  chap.at(W.then - 0.35).walkTo(CA, { speed: 1.9, yaw: -0.1 });
  thayer4.at(W.how - 0.3).lookAt(chap, { dur: 0.9 }).face('talk').says(0.6);
  thayer4.at(W.how + 0.05).point(() => [row[2].pos[0], 0.4, row[2].pos[2]], { hand: 'L', hold: 0.8 });
  chap.at(W.how).lookAt(row[2].pos, { dur: 0.8 }).face('think');
  chap.at(W.two2 - 0.25).point([CA[0] + 0.3, 2.6, CA[2] + 0.6], { hand: 'R', hold: 0.7 }).face('smug').says(0.35);
  thayer4.at(W.two2 + 0.1).face('smug').lookAt([TEST + 0.2, 1.3, 1.5], { dur: 1 });
  // up close: he walks to the row and finds the hidden ones at his feet
  const NEAR = [TEST + 0.5, 0, -3.15];
  chap.at(W.up - 0.05).walkTo(NEAR, { speed: 2.4, yaw: -0.5 });
  chap.at(W.up).lookAt(row[3].pos, { dur: 1.5 }).face('wide');
  chap.at(W.all - 0.1).flinch(0.9).face('shock');

  // mud splashes under footfalls
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 3, size: 0.16, color: '#6a5444', life: 0.45, spread: 0.15, opacity: 0.35, seed: Math.round(e.t * 100) });
  timed.push((t) => dust.update(t));

  // ---- the flights ----
  const shots = [
    // low along the mud at duck height: Thayer's last strokes, and the duck goes flat on "vanished"
    { name: 'mud: he paints the duck so it vanishes', from: CUT.s1, to: CUT.s2, in: 'cut', mood: MUD, shadow: 6, pace: 'push',
      T: [CUT.s1, W.vanished, CUT.s2],
      pos: [[0.6, 0.7, 3.75], [0.5, 0.68, 3.35], [0.48, 0.67, 3.22]],
      look: [[-0.22, 0.6, -0.1], [-0.22, 0.58, -0.1], [-0.22, 0.58, -0.1]],
      fov: [40, 39.5, 39], focusOn: [-0.1, 0.45, 0], K: 45, band: 0.06 },
    // 1896: the last decoy set; low along the row; up to the far end as the expert arrives; then he walks up close
    { name: 'mud: four decoys, the expert sees two, finds four', from: CUT.s4, to: CUT.s5, in: 'whip', mood: MUD, shadow: 12, pace: 'push',
      T: [CUT.s4, W.set, W.two, W.bellies + 0.4, W.fetched, W.two2, W.four2, CUT.s5],
      pos: [[TEST + 0.45, 1.3, 3.3], [TEST + 0.4, 1.1, 2.7], [TEST + 0.3, 0.5, 1.3], [TEST + 0.28, 0.38, 1.0], [TEST + 0.25, 1.35, 1.7], [TEST + 0.2, 1.4, 0.7], [TEST + 0.15, 1.28, -0.1], [TEST + 0.15, 1.26, -0.22]],
      look: [[TEST - 0.22, 0.82, -0.4], [TEST - 0.16, 0.66, -0.55], [TEST + 0.0, 0.3, -2.6], [TEST + 0.02, 0.28, -2.7], [TEST - 0.15, 0.95, -6.8], [TEST - 0.25, 1.05, -7.8], [TEST - 0.1, 0.88, -4.4], [TEST - 0.1, 0.87, -4.4]],
      fov: [36, 34, 30, 30, 32, 30, 32, 32], focus: [3.7, 3.3, 2.6, 2.5, 8.4, 9.0, 3.4, 3.3], K: 45, band: 0.05 },
  ];
  shots.push(loopBack(shots[0], CUT.back, CUT.end - 1 / 30, { lead: 1.0, name: 'loop: back to the duck in the mud, frame 0' }));
  const rowAt = (i, dy = 0.55) => [row[i].pos[0], dy, row[i].pos[2]];
  const labels = [
    ['1896', { at: [TEST - 0.6, 1.5, -1.2], from: W.y1896, to: W.museum - 0.1, size: 0.07, rim: '#f6c35a' }],
    ['NEW YORK', { at: [TEST - 0.3, 1.35, -2.0], from: W.newyork - 0.05, to: W.two - 0.1, size: 0.05 }],
    ['WHITE BELLY', { at: [row[1].pos[0] - 0.45, 0.5, row[1].pos[2]], from: W.white - 0.1, to: W.then - 0.1, size: 0.045, icon: 'dot' }],
    ['WHITE BELLY', { at: [row[3].pos[0] + 0.5, 0.78, row[3].pos[2]], from: W.white + 0.15, to: W.then - 0.1, size: 0.045, icon: 'dot' }],
    ['20 FT', { at: [TEST + 0.3, 0.5, -6.0], from: W.expert, to: W.up, size: 0.055, rim: '#f6c35a' }],
    ['SEES 2', { at: [CA[0] - 0.2, 2.15, CA[2]], from: W.two2, to: W.up + 0.3, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['ALL 4!', { at: rowAt(2, 0.75), from: W.all - 0.05, to: CUT.s5 - 0.03, size: 0.055, icon: 'tick', rim: '#49d67c' }],
  ];

  return {
    g, cast, shots, labels,
    update(gt) {
      const t = gt >= CUT.back ? gt - CUT.end : gt; // the loop shot shows this place just before frame 0
      const hook = t < CUT.s2, test = between(t, CUT.s4, CUT.s5);
      duck.visible = kit.visible = spare.visible = b1.visible = seat.visible = mound.visible = hook;
      for (const { d } of row) d.visible = test;
      const show = { thayer: hook, thayer4: test, chapman: test };
      for (const ro of cast.roles) ro.actor.g.visible = !!show[ro.name];
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
