// 046 place: the WARDS. A long maternity ward along z (x -3.3 to 3.3, z 6 to -16), iron beds head to the walls down both
// sides, tall windows high in the walls, the door at the near end (+z). Built twice:
//   WARD 1  x = 0    flight 3 (CUT.s3)  1846: Semmelweis at the register, beds left empty; "couldn't let it go"
//                    flight 8 (CUT.s8, before the riddle)  1847: the chlorine basin; the mothers live; a professor scoffs
//   WARD 2  x = 60   flight 7b         the midwives' ward (inside CUT.s7's second half: see scene.js)
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { SEMMEL, STUDENTS, MIDWIVES, MOTHERS, PROFS, plasterTex, bed, basin, lectern, baby, cradle } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const H = 4.6, WT = 0.2, X0 = -3.3, X1 = 3.3, Z0 = -16, Z1 = 6;
const W2 = 60;
const BEDZ = [-0.6, -3.2, -5.8, -8.4, -11.0, -13.6];
const WARDL = { ...MOOD.ROOM, sunDir: dir(-60, 40), sun: '#fff2dc', sunI: 2.5, top: '#a8a898', hor: '#efe4c8', gnd: '#5a5248', glow: 0.8, envI: 1.05, haze: '#e0d4b8', hazeD: 0.006, charTint: '#fffaf0', charShadow: [0.68, 0.66, 0.72], bloom: 0.5, exposure: 1.06, sat: 1.06 };
const DIM = { ...WARDL, sunI: 1.9, sun: '#e8e8f0', exposure: 1.0, sat: 0.98 };
const between = (t, a, b) => t >= a && t < b;

function wardRoom(seed) {
  const g = new THREE.Group();
  const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], cast: false, ...o });
  const fl = F.parquetTex('#a87a48', seed); fl.repeat.set(6, 20);
  g.add(M(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.35, clearcoat: 0.6 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, (Z0 + Z1) / 2], cast: false }));
  // a long runner down the aisle
  g.add(M(new THREE.PlaneGeometry(1.1, Z1 - Z0 - 2), matte('#7a3a34', 0.9), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.006, (Z0 + Z1) / 2], cast: false }));
  const wt = plasterTex('#efe6cc', seed + 3); wt.repeat.set(6, 2);
  const wallM = mapped(wt, 0.9), dado = paint('#5f7f8a', { roughness: 0.5, clearcoat: 0.3 }), trim = paint('#ece4cc', { roughness: 0.4 });
  // side walls with high windows (sill 2.3, top 4.1) every 2.6 m, between the beds
  for (const [xa, xb, s] of [[X0 - WT, X0, -1], [X1, X1 + WT, 1]]) {
    let z = Z0;
    for (const wz of BEDZ.map((b) => b - 1.3).concat([2.6])) {
      g.add(box(xa, xb, 0, H, z, wz - 0.5, wallM), box(xa, xb, 0, 2.3, wz - 0.5, wz + 0.5, wallM), box(xa, xb, 4.1, H, wz - 0.5, wz + 0.5, wallM));
      g.add(M(new THREE.PlaneGeometry(1.0, 1.8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff4dc').multiplyScalar(1.55) }), { at: [s * (X1 + WT + 0.05), 3.2, wz], rot: [0, -s * Math.PI / 2, 0], cast: false }));
      for (const dy of [2.9, 3.5]) g.add(box(xa, xb, dy - 0.02, dy + 0.02, wz - 0.5, wz + 0.5, trim));
      g.add(box(xa, xb, 2.3, 4.1, wz - 0.02, wz + 0.02, trim));
      z = wz + 0.5;
    }
    g.add(box(xa, xb, 0, H, z, Z1, wallM));
    const x = s < 0 ? X0 : X1 - 0.02;
    g.add(box(x, x + 0.02, 0, 1.2, Z0, Z1, dado), box(x - 0.01, x + 0.03, 1.2, 1.26, Z0, Z1, trim));
  }
  g.add(box(X0 - WT, X1 + WT, 0, H, Z0 - WT, Z0, wallM));
  g.add(box(X0 - WT, X1 + WT, H, H + 0.1, Z0 - WT, Z1, matte('#f2ece0', 0.95)));
  for (let z = Z1 - 1; z > Z0; z -= 2.6) g.add(box(X0, X1, H - 0.2, H, z - 0.1, z + 0.1, trim));
  // the far wall: a crucifix-free notice board, a clock, a big cupboard
  g.add(at(F.wallClock(0.3), 0, 3.4, Z0 + 0.02));
  g.add(M(rbox(1.6, 2.2, 0.5, 0.03), paint('#6a4a30', { roughness: 0.45 }), { at: [1.8, 1.1, Z0 + 0.26] }), M(rbox(1.66, 0.08, 0.54, 0.02), brass(0.3), { at: [1.8, 2.24, Z0 + 0.26] }));
  // pendant lamps down the aisle
  for (let z = 1; z > Z0; z -= 5) g.add(M(cyl(0.012, 1.2, 6), iron(), { at: [0, H - 0.6, z] }), M(cyl(0.18, 0.22, 14, 0.1), brass(0.25), { at: [0, H - 1.3, z] }), M(new THREE.SphereGeometry(0.1, 12, 8), glow('#ffd68a', 2.2), { at: [0, H - 1.45, z], cast: false }));
  // beds down both walls, a stand and a stool by each
  const beds = [];
  for (const z of BEDZ) for (const s of [-1, 1]) {
    const b = bed({ seed: seed + Math.round(z * 3) + s, blanket: s < 0 ? '#c9d4e0' : '#e0d0c4' });
    b.rotation.y = s * -Math.PI / 2;
    b.position.set(s * 2.25, 0, z);
    g.add(b);
    beds.push({ b, x: s * 2.25, z, s });
    const stand = G(M(rbox(0.36, 0.7, 0.36, 0.02), paint('#e9e6de', { roughness: 0.4 }), { at: [0, 0.35, 0] }), M(cyl(0.05, 0.12, 12), glass('#d8e8f0', 0.5), { at: [0.06, 0.76, 0.04] }), M(cyl(0.06, 0.08, 12, 0.05), paint('#f4f2ec', { roughness: 0.2 }), { at: [-0.08, 0.74, -0.06] }));
    g.add(at(stand, s * 2.9, 0, z + 1.0));
  }
  return { g, beds };
}

export function buildWard() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g, { ground: () => 0 });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const room1 = wardRoom(3);
  g.add(room1.g);
  const room2 = wardRoom(7);
  room2.g.position.x = W2;
  g.add(room2.g);
  g.add(at(M(new THREE.PlaneGeometry(1.2, 0.32), mapped(signTex(['WARD 2'], { w: 768, h: 200, bg: '#f2e8cc', fg: '#2a2430', border: '#2a2430' }), 0.5), { cast: false }), W2 + 0, 3.6, Z0 + 0.03));

  // ---- the people in the beds: mothers sitting up; in 1846 some beds are empty (folded sheets); in 1847 they hold babies ----
  // bed spots: (x, z, s): s = -1 left wall, +1 right wall; a mother faces the aisle
  const inBed = [[-1, -0.6], [1, -3.2], [-1, -5.8], [1, -8.4], [-1, -11.0], [1, -13.6], [1, -0.6], [-1, -8.4]];
  const moms = inBed.map(([s, z], i) => {
    const r = add('m' + i, MOTHERS[i % 4], { at: [s * 2.25, 0, z - 0.45], yaw: -s * Math.PI / 2, face: 'sad' });
    r.at(-5).sit({ seat: 0.74, feetY: 0.74, feet: 1.0 });
    return { r, s, z };
  });
  const babies = moms.map(({ r, s, z }, i) => {
    const b = baby();
    g.add(b);
    cradle(r, b, CUT.s8 - 2);
    r.at(CUT.s8 - 2).lookAt(b, { dur: 40 }).face('happy');
    const up = W.april + 0.5 + Math.max(0, -z) * 0.32; // as the push reaches each bed
    r.at(up).lookAt([0, 1.9, z + 3], { dur: 1.4 }).face('happy');
    r.at(up + 0.2).nod(1);
    r.at(up + 1.4).lookAt(b, { dur: 40 });
    return b;
  });
  // 1846: the beds left empty after a death, sheets folded on them (they share the beds that are empty in 1847 too)
  // (beds with no mother in the list above stay empty in both years)

  // ================= flight 3: 1846, Semmelweis at the register =================
  const LEC = [0.05, 0, 1.0];
  const lec = lectern();
  at(lec, LEC[0], 0, LEC[2], Math.PI);
  lec.scale.y = 0.9; // lower, so his mouth shows over it (QA r2-2)
  g.add(lec);
  const semm = add('semm', SEMMEL, { at: [LEC[0], 0, LEC[2] - 0.55], yaw: 0, face: 'worried' });
  semm.at(-3).write([LEC[0] - 0.02, 1.05, LEC[2] - 0.06], { hand: 'R', dur: W.young + 1.0 + 3 });
  semm.at(-3).lookAt([LEC[0], 1.3, LEC[2] + 0.4], { dur: W.young + 3 });
  semm.at(W.young + 0.2).lookAt([0.9, 1.45, 3.4], { dur: 0.8 }).face('worried'); // a glance at the empty beds beside him, face to the camera (QA r2-2)
  semm.at(W.ignaz + 0.1).lookAt([0.3, 1.65, 3.6], { dur: 3 }).face('stern');
  semm.at(W.couldnt - 0.1).nod(1);

  // ================= flight 8: 1847, the chlorine basin at the door =================
  const BAS = [0.0, 0, 3.0];
  const bas = basin();
  at(bas, BAS[0], 0, BAS[2], 0);
  g.add(bas);
  const BOWL = [BAS[0] + 0.0, 1.13, BAS[2] - 0.08];
  const stu = add('stu', STUDENTS[1], { at: [BAS[0] + 0.05, 0, BAS[2] - 0.4], yaw: 0, face: 'deadpan' });
  const scrub = (dx, ph) => (t) => [BOWL[0] - 0.08 + dx + 0.05 * Math.sin(t * 5.2 + ph), BOWL[1] + 0.03 * Math.abs(Math.sin(t * 3.1 + ph)), BOWL[2] + 0.04 * Math.cos(t * 4.4 + ph)];
  stu.at(CUT.s8 - 1).reach(scrub(0, 0), { hand: 'L', hold: 4.5 }).reach(scrub(0.02, 1.7), { hand: 'R', hold: 4.5 });
  stu.at(CUT.s8 - 1).lookAt(BOWL, { dur: 1.0 });
  stu.at(CUT.s8 + 0.1).lookAt([-0.62, 1.6, 2.95], { dur: W.chlorine - CUT.s8 + 0.2 });
  stu.at(W.chlorine + 0.4).lookAt([BAS[0] - 0.62, 1.7, BAS[2] + 0.1], { dur: 1.0 }).face('stern');
  const semm2 = add('semm2', SEMMEL, { at: [-0.62, 0, 2.95], yaw: 0.55, face: 'stern' });
  semm2.at(CUT.s8 - 1).lookAt([0.2, 1.8, 6.5], { dur: W.made - CUT.s8 + 0.9 });
  semm2.at(W.made - 0.15).point(BOWL, { hand: 'L', hold: 1.6 }).says(1.3).face('stern');
  semm2.at(W.chlorine).lookAt([0.3, 1.8, 7.0], { dur: 1.4 }).face('smug');
  const stu2 = add('stu2', STUDENTS[2], { at: [BAS[0] + 0.85, 0, BAS[2] - 0.75], yaw: -0.5, face: 'deadpan' });
  stu2.at(CUT.s8 - 1).lookAt(BOWL, { dur: 6 });
  // the professors at the far end, insulted
  const p1 = add('p1', PROFS[0], { at: [-0.45, 0, Z0 + 1.8], yaw: 0.15, face: 'stern' });
  const p2 = add('p2', PROFS[1], { at: [0.55, 0, Z0 + 1.6], yaw: -0.2, face: 'stern' });
  p1.at(-2).handsOnHips();
  p2.at(W.doctors2 - 0.4).shakeHead(2).face('angry');
  p1.at(W.insulted - 0.2).face('angry');
  p1.at(W.insulted - 0.1).says(0.8);
  // "One professor scoffed. 'A doctor's hands can't kill.'": he holds up his hands and says it
  p1.at(W.scoffed - 0.1).face('smug');
  p1.at(W.scoffed + 0.35).handsUp(1.6, { face: 'smug', high: 0.3 }).says(W.kill - W.scoffed + 0.2);

  // ================= WARD 2: the midwives =================
  const mid1 = add('mid1', MIDWIVES[0], { at: [W2 - 0.85, 0, -1.2], yaw: -Math.PI / 2 + 1.0, face: 'happy' });
  const mid2 = add('mid2', MIDWIVES[1], { at: [W2 + 0.9, 0, -3.0], yaw: Math.PI / 2 - 0.5, face: 'calm' });
  const wm1 = add('wm1', MOTHERS[3], { at: [W2 - 2.25, 0, -1.05], yaw: Math.PI / 2, face: 'happy' });
  wm1.at(-5).sit({ seat: 0.74, feetY: 0.74, feet: 1.0 });
  const wb1 = baby(); g.add(wb1);
  cradle(wm1, wb1);
  wm1.at(-5).lookAt(mid1, { dur: 100 });
  const wm2 = add('wm2', MOTHERS[1], { at: [W2 + 2.25, 0, -3.65], yaw: -Math.PI / 2, face: 'happy' });
  wm2.at(-5).sit({ seat: 0.74, feetY: 0.74, feet: 1.0 });
  wm2.at(-5).lookAt(mid2, { dur: 100 });
  mid1.at(-5).lookAt([W2 - 1.8, 1.3, 0.9], { dur: W.never2 - 0.3 + 5 }); // toward the mother and the camera
  mid1.at(W.never2).lookAt([W2 - 0.6, 1.7, 5], { dur: 1.6 }).face('happy');
  mid1.at(W.never2 + 0.05).handsUp(1.0, { face: 'happy', high: 0.3 });
  mid2.at(-5).lookAt(wm2, { dur: 100 });

  // ---- the flights ----
  const shots = [
    // 1846: in on Semmelweis at the register; he looks down the ward, then up at us
    { name: 'ward: a young doctor, Ignaz Semmelweis, couldn\'t let it go', from: CUT.s3, to: CUT.s4, in: 'cut', mood: DIM, shadow: 16, hazeD: 0.006, pace: 'push',
      T: [CUT.s3, W.ignaz, W.couldnt + 0.2, CUT.s4],
      pos: [[0.55, 1.85, 5.6], [0.4, 1.7, 4.5], [0.3, 1.62, 3.6], [0.28, 1.6, 3.45]],
      look: [[0.0, 1.35, -0.5], [0.0, 1.45, 0.3], [0.02, 1.5, 0.45], [0.02, 1.5, 0.45]],
      fov: [40, 38, 34, 34], focusOn: [0.05, 1.5, 0.45], K: 60, band: 0.04 },
    // 1847: the basin and the scrub; down the aisle past the mothers who live; on to the professors, insulted
    { name: 'ward: scrub in chlorine; 18 in 100, then 1; the doctors were insulted; a professor scoffs', from: CUT.s8, to: CUT.s6, in: 'cut', mood: WARDL, shadow: 18, hazeD: 0.006, pace: 'push',
      T: [CUT.s8, W.chlorine + 0.2, W.april + 2.0, W.july + 0.6, W.insulted, W.scoffed + 0.4, CUT.s6],
      pos: [[0.15, 1.95, 6.6], [0.1, 2.0, 5.8], [0.05, 2.6, 1.4], [0.0, 2.3, -2.5], [0.0, 2.1, -6.4], [0.0, 1.9, -9.4], [0.0, 1.88, -10.3]],
      look: [[-0.62, 1.4, 2.4], [-0.5, 1.4, 1.0], [0.05, 1.35, Z0 + 1.7], [0.05, 1.4, Z0 + 1.7], [0.05, 1.45, Z0 + 1.7], [0.05, 1.5, Z0 + 1.7], [0.05, 1.5, Z0 + 1.7]],
      fov: [46, 42, 44, 44, 42, 38, 38], focus: [4.1, 3.2, 5.6, 4.8, 4.4, 4.4, 3.9], K: 55, band: 0.04 },
    // WARD 2: the midwives, who never touched the dead
    { name: 'ward 2: the second ward trained midwives', from: CUT.s7b, to: CUT.s9, in: 'cut', mood: WARDL, shadow: 16, hazeD: 0.006, pace: 'push',
      T: [CUT.s7b, W.never2 + 0.4, CUT.s9],
      pos: [[W2 - 0.3, 2.2, 3.8], [W2 - 0.45, 1.9, 2.4], [W2 - 0.48, 1.88, 2.2]],
      look: [[W2 - 0.6, 1.3, -1.8], [W2 - 0.8, 1.4, -1.4], [W2 - 0.8, 1.4, -1.4]],
      fov: [40, 38, 38], focusOn: [W2 - 1.2, 1.4, -1.2], K: 55, band: 0.04 },
  ];
  const labels = [
    ['1846', { at: [0.9, 2.35, 0.2], from: W.young, to: CUT.s4 - 0.05, size: 0.055 }],
    ['CHLORINE', { at: [BAS[0] + 0.1, 1.7, BAS[2]], from: W.chlorine, to: W.april + 0.3, size: 0.05, icon: 'tick', rim: '#49d67c' }],
    ['APRIL: 18 IN 100 DIED', { at: [0.0, 2.3, -2.2], from: W.april, to: W.july - 0.05, size: 0.045, icon: 'x', rim: '#ff6b5a' }],
    ['JULY: ABOUT 1', { at: [0.0, 2.2, -5.8], from: W.july, to: W.insulted - 0.1, size: 0.05, icon: 'tick', rim: '#49d67c' }],
    ['MIDWIVES', { at: [W2 - 0.9, 2.1, -1.2], from: CUT.s7b + 0.25, to: W.never2 - 0.1, size: 0.055 }],
    ['NEVER TOUCHED THE DEAD', { at: [W2 - 0.9, 2.05, -1.2], from: W.never2, to: CUT.s9 - 0.05, size: 0.045, icon: 'tick', rim: '#49d67c' }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      const y46 = between(t, CUT.s3, CUT.s4), y47 = between(t, CUT.s8, CUT.s6), w2 = between(t, CUT.s7b, CUT.s9);
      const show = { semm: y46, stu: y47, semm2: y47, stu2: y47, p1: y47, p2: y47, mid1: w2, mid2: w2, wm1: w2, wm2: w2 };
      // in 1846 only half the beds have a mother (the others are empty); in 1847 every listed mother is there, with a baby
      for (const ro of cast.roles) {
        if (ro.name[0] === 'm' && /^m\d$/.test(ro.name)) { const i = +ro.name.slice(1); ro.actor.g.visible = y47 || (y46 && i % 2 === 0); }
        else ro.actor.g.visible = !!show[ro.name];
      }
      babies.forEach((b) => { b.visible = y47; });
      wb1.visible = w2;
      lec.visible = y46;
      bas.visible = y47;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
