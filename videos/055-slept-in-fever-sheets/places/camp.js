// 055 place: CAMP LAZEAR, west of Havana, 1900. A dirt path along z between two rows of army wall tents; Lazear's
// empty camp chair beside the path (his coat folded on it, his bag beside it); beyond the tents, a clearing with the
// two small huts (No. 1 at x -3, No. 2 at x 3.5) and the camp sign; palms, a hill behind.
// Two flights:
//   s3   12.5  Reed walks up the path toward us; stops at the empty chair; the camera cranes up over him to the huts
//   s6   34.7  morning at hut No. 1: the three volunteers step out into the sun and stretch: all healthy
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, signTex, pebbles, tufts, forestHill, grassTex, tree } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { groundMax, boxGround } from '@kit/actor/ground.js';
import { REED, VOLS, ORDERLY, tent, campChair, doctorsBag, hutExterior, palm, bucket, openBox } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const HUT1 = [-3.0, -24], HUT2 = [3.6, -27.5];
const CHAIR = [0.85, 3.3];
const between = (t, a, b) => t >= a && t < b;

export function buildCamp() {
  const g = new THREE.Group(), timed = [];
  // ground: grass, a worn dirt path, scatter
  g.add(M(new THREE.PlaneGeometry(240, 240), mapped(grassTex(4, '#7f9a52', [90, 90]), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, -40], cast: false }));
  const dirt = matte('#b59a72', 0.95);
  g.add(M(new THREE.PlaneGeometry(1.8, 34), dirt, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.004, -5], cast: false }));
  g.add(M(new THREE.CircleGeometry(9, 32), dirt, { rot: [-Math.PI / 2, 0, 0], at: [0.3, 0.003, -25], cast: false }));
  g.add(pebbles([-1, -22, 1, 12], 500, 5, ['#8a7a66', '#9a8a72', '#7a6a58']), pebbles([-6, -33, 7, -17], 600, 6, ['#8a7a66', '#9a8a72', '#7a6a58']));
  g.add(tufts([-12, -40, 12, 14], 3200, 7, (x, z) => Math.abs(x) > 1.1 && Math.hypot(x - 0.3, z + 25) > 8.6));
  g.add(at(forestHill({ w: 180, h: 26, d: 70, trees: 1800, seed: 9, size: 1.1 }), 0, -3, -95));
  // tents in two rows facing the path
  const tents = [];
  for (const [x, z, s] of [[-3.3, 7.5, 1], [3.3, 6.0, 2], [-3.3, 2.5, 3], [3.3, 0.6, 4], [-3.3, -2.8, 5], [3.3, -4.6, 6], [-3.3, -8.2, 7], [3.3, -10.0, 8]]) {
    const tn = tent({ seed: s });
    at(tn, x, 0, z, x < 0 ? Math.PI / 2 : -Math.PI / 2);
    g.add(tn);
    tents.push(tn);
  }
  // camp dressing: a water butt, buckets, a wash bench, a crate pile, a flagpole without a flag, stacked rifles? (no: a stretcher)
  const bench = G(M(rbox(1.4, 0.06, 0.4, 0.02), paint('#7a5a3a', { roughness: 0.5 }), { at: [0, 0.75, 0] }), ...[-0.6, 0.6].map((x) => M(rbox(0.06, 0.75, 0.36, 0.01), paint('#6a4a30'), { at: [x, 0.37, 0] })));
  bench.add(M(cyl(0.2, 0.1, 18), paint('#e9e6de', { roughness: 0.2 }), { at: [-0.3, 0.83, 0] }), M(cyl(0.18, 0.1, 18), paint('#e9e6de', { roughness: 0.2 }), { at: [0.3, 0.83, 0] }));
  g.add(at(bench, -1.75, 0, 4.6, Math.PI / 2));
  for (const [x, z, c] of [[1.6, 5.2, '#5f7f8a'], [-1.55, -1.0, '#8a5a4a'], [1.7, -6.5, '#5f7f8a']]) g.add(at(bucket(c), x, 0, z));
  for (const [x, z, s] of [[1.8, 3.9, 4], [-1.9, -5.3, 6]]) g.add(at(openBox(s, { s: 0.55 }), x, 0, z, s));
  g.add(M(cyl(0.05, 9, 8), paint('#e9e6de', { roughness: 0.3 }), { at: [-6, 4.5, -16] }), M(new THREE.SphereGeometry(0.12, 12, 8), paint('#f2b24a'), { at: [-6, 9.05, -16] }));
  const stretcher = G(...[-0.28, 0.28].map((x) => M(cyl(0.025, 2.2, 8).rotateX(Math.PI / 2), paint('#8a6a42'), { at: [x, 0.12, 0] })), M(rbox(0.56, 0.02, 1.7, 0.01), matte('#c9bf9a', 0.9), { at: [0, 0.13, 0] }));
  g.add(at(stretcher, 1.9, 0, -2.2, 0.15));
  for (const [x, z, h, s] of [[-8, -20, 7.5, 1], [8.5, -21, 8, 2], [-9, -31, 9, 3], [10, -34, 7, 4], [-6.5, 10, 7, 5], [7, 12, 8.5, 6], [12, -6, 7, 7], [-12, -4, 8, 8]]) g.add(at(palm(h, s), x, 0, z));
  for (const [x, z, s] of [[-14, -40, 1], [15, -42, 2], [0, -48, 3]]) g.add(at(tree(9, s, ['#4f7a3a', '#6a8a44', '#7a9a4a']), x, 0, z));

  // ---- Lazear's chair: the folded coat on the seat, the bag beside it ----
  const ch = campChair();
  at(ch, CHAIR[0], 0, CHAIR[1], -1.0);
  g.add(ch);
  const coat = G(M(rbox(0.42, 0.08, 0.36, 0.03), paint('#a8936a', { roughness: 0.7 }), { at: [0, 0.04, 0] }), M(rbox(0.42, 0.04, 0.12, 0.02), paint('#9a8560', { roughness: 0.7 }), { at: [0, 0.1, -0.1] }));
  for (const x of [-0.1, 0.1]) coat.add(M(new THREE.SphereGeometry(0.018, 8, 6), paint('#f2b24a', { roughness: 0.2 }), { at: [x, 0.085, 0.12] }));
  coat.position.set(0, ch.userData.seat + 0.01, 0.0);
  ch.add(coat);
  const bag = doctorsBag();
  at(bag, CHAIR[0] + 0.45, 0, CHAIR[1] + 0.35, 0.4);
  g.add(bag);

  // ---- the huts in the clearing, and the sign ----
  const h1 = hutExterior({ label: '1', color: '#a8865a', seed: 2, open: true });
  at(h1, HUT1[0], 0, HUT1[1], 0);
  const h2 = hutExterior({ label: '2', color: '#e6e0d2', roof: '#6a6a72', screened: true, seed: 5 });
  at(h2, HUT2[0], 0, HUT2[1], -0.1);
  g.add(h1, h2);
  const sign = G(M(cyl(0.05, 2.0, 8), paint('#6a4a30'), { at: [-0.7, 1.0, 0] }), M(cyl(0.05, 2.0, 8), paint('#6a4a30'), { at: [0.7, 1.0, 0] }),
    M(rbox(1.7, 0.6, 0.06, 0.02), paint('#efe6d0', { roughness: 0.5 }), { at: [0, 1.7, 0] }),
    M(new THREE.PlaneGeometry(1.6, 0.5), mapped(signTex(['CAMP LAZEAR'], { w: 768, h: 240, bg: '#efe6d0', fg: '#2a3a5a', border: '#2a3a5a' }), 0.5), { at: [0, 1.7, 0.032], cast: false }));
  at(sign, 1.75, 0, -17.2, -0.25);
  g.add(sign);

  const STEP = { x: HUT1[0], z: HUT1[1] + 2.4 + 0.3, w: 1.2, d: 0.5, top: 0.24 };
  const cast = makeCast(g, { ground: groundMax(() => 0, boxGround(STEP)) });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);

  // ================= s3: Reed walks up to the empty chair =================
  const reed = add('reed', REED, { at: [0.05, 0, -3.6], yaw: 0, face: 'stern' });
  reed.at(CUT.s3 - 0.6).walkTo([0.42, 0, 2.88], { speed: 1.25 });
  reed.at(CUT.s3 + 0.4).lookAt([0.5, 1.6, 9.0], { dur: 3.5 });
  reed.at(W.jesse - 0.3).lookAt([CHAIR[0], 0.6, CHAIR[1]], { dur: 2.8 }).face('sad');
  reed.at(W.jesse + 0.1).reach([CHAIR[0] - 0.15, 0.9, CHAIR[1] - 0.12], { hand: 'L', hold: 2.6 });
  reed.at(W.so).turnTo(Math.PI - 0.25, { dur: 0.8 });
  reed.at(W.so + 0.9).point([HUT1[0] + 1.5, 1.5, HUT1[1]], { hand: 'R', hold: 2.0 }).face('stern');
  // two soldiers by a tent further up, talking
  const s1 = add('sold1', ORDERLY, { at: [-1.6, 0, -7.6], yaw: 2.4, face: 'calm' });
  const s2 = add('sold2', { ...ORDERLY, hat: 'none', hair: 'curly', hairColor: '#8c6239' }, { at: [-2.3, 0, -8.5], yaw: 0.7, face: 'calm' });
  s1.at(CUT.s3 + 1).lookAt(s2, { dur: 9 });
  s1.at(CUT.s3 + 2).says(1.2);
  s2.at(CUT.s3 + 1).lookAt(s1, { dur: 9 });
  s2.at(CUT.s3 + 3.5).nod(2);

  // ================= s6: morning, the three come out healthy =================
  const DZ = HUT1[1] + 2.4 + 0.9; // in front of the steps
  const startAt = [[HUT1[0] - 0.85, DZ + 0.05], [HUT1[0], STEP.z], [HUT1[0] + 0.85, DZ - 0.1]];
  const vols = VOLS.map((look, i) => add('v' + i, look, { at: [startAt[i][0], 0, startAt[i][1]], yaw: 0.05, face: 'calm' }));
  const outTo = [[HUT1[0] - 0.95, DZ + 1.3], [HUT1[0] + 0.1, DZ + 1.75], [HUT1[0] + 1.1, DZ + 1.2]];
  vols.forEach((v, i) => {
    v.at(CUT.s6 - 0.6 + [0.3, 0, 0.2][i]).walkTo([outTo[i][0], 0, outTo[i][1]], { speed: 1.1 }).then.turnTo([0.4 + HUT1[0], 0, DZ + 9], { dur: 0.3 });
    v.at(W.but + 0.3 + i * 0.12).handsUp(1.4, { face: 'happy', high: 0.45 });
    v.at(W.all - 0.1).lookAt([HUT1[0] + 0.3, 1.6, DZ + 7], { dur: 2.5 }).face('happy');
  });
  vols[1].at(W.healthy - 0.1).says(0.6);

  // dust under the footfalls
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 3, size: 0.22, color: '#c9b08a', life: 0.55, spread: 0.18, opacity: 0.3, seed: Math.round(e.t * 100) });

  const shots = [
    { name: 'camp lazear: in 1900 Walter Reed came to test it; Lazear died; two huts', from: CUT.s3, to: CUT.s4, in: 'flash', mood: sunAt(MOOD.DAY, 20, 42), shadow: 22, pace: 'push',
      T: [CUT.s3, W.reed, W.died + 0.2, W.camp, CUT.s4],
      pos: [[0.55, 1.5, 9.8], [0.5, 1.55, 7.9], [0.6, 1.62, 6.0], [0.35, 5.8, -1.0], [0.25, 6.1, -4.2]],
      look: [[0.05, 1.3, 0.0], [0.1, 1.35, 1.6], [0.5, 1.05, 2.9], [-0.4, 0.8, -21.5], [-0.6, 0.9, -23.5]],
      fov: [38, 38, 36, 40, 40], focus: [9.0, 6.4, 3.4, 21, 20.5], K: 55, band: 0.03 },
    { name: 'camp lazear, morning: after twenty nights all three were healthy', from: CUT.s6, to: CUT.s7, in: 'whip', mood: sunAt(MOOD.GOLDEN, 25, 20), shadow: 16, pace: 'push',
      T: [CUT.s6, W.all, CUT.s7],
      pos: [[HUT1[0] + 0.5, 1.75, DZ + 7.4], [HUT1[0] + 0.4, 1.65, DZ + 6.3], [HUT1[0] + 0.38, 1.62, DZ + 6.0]],
      look: [[HUT1[0], 1.4, DZ - 1.0], [HUT1[0] + 0.05, 1.3, DZ + 0.6], [HUT1[0] + 0.05, 1.3, DZ + 0.7]],
      fov: [40, 38, 38], focusOn: [HUT1[0], 1.3, DZ + 1.4], K: 60, band: 0.04 },
  ];
  const headOf = (r, dy) => (t) => { const p = r.headStage(t, new THREE.Vector3()); return [p.x, p.y + dy, p.z]; };
  const labels = [
    ['WALTER REED · 1900', { at: headOf(reed, 0.75), from: W.walter, to: W.one - 0.1, size: 0.05 }],
    ['JESSE LAZEAR', { at: [CHAIR[0], 1.55, CHAIR[1]], from: W.jesse, to: W.so - 0.1, size: 0.05 }],
    ['CAMP LAZEAR', { at: [0.4, 3.3, -18.5], from: W.camp, to: CUT.s4 - 0.05, size: 0.05 }],
    ['ALL HEALTHY', { at: [HUT1[0] + 0.1, 2.6, DZ + 1.4], from: W.all, to: CUT.s7 - 0.05, size: 0.055, icon: 'tick', rim: '#49d67c' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const s3 = between(t, CUT.s3, CUT.s4), s6 = between(t, CUT.s6, CUT.s7);
      for (const n of ['reed', 'sold1', 'sold2']) cast.get(n).actor.g.visible = s3;
      for (const v of vols) v.actor.g.visible = s6;
      for (const f of timed) f(t);
      dust.update(t);
      cast.update(t);
    },
  };
}
