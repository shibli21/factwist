// 025 place: the RADIO VAN on a cobbled square in Viipuri. Four visits:
//   flight 1 (CUT.s1)  hook: the operator drops the needle on the record; smoke rises beyond the roofs; notes float out
//   flight 5 (CUT.s5)  the officer walks up and hears the plan ("An accordion?"), the record goes on anyway, the label,
//                      the tune comes round again and again (the arm is set back to the start)
//   flight 6 (CUT.s6)  weeks later, at dusk: the officer comes back ("You're still playing that?"), the tally of days
//                      on the board races up, the record keeps turning
//   flight 9 (CUT.s9)  last line: the record turning, the speaker pumping, out over the van and the quiet square
// Local space: the van's nose along +x, its side hatch open toward +z (the camera side); buildings behind at z = -9.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, drum, crate, sandbags, lampPole, tree, pebbles, tufts, signTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, smoke, glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { makeVan, VAN, aerialMast, generator, bicycle, building, castle, cobbleTex, notes, headphones, recordSleeve, RADIOMAN, OPERATOR, OFFICER, TROOP } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const DAY = sunAt(MOOD.GOLDEN, -25, 28);
const LATE = { ...sunAt(MOOD.GOLDEN, -20, 30), sun: '#ffe2b4' };
const EVE = { ...MOOD.DUSK, sunDir: sunAt(MOOD.DUSK, -30, 12).sunDir, sunI: 2.3, envI: 1.0, exposure: 1.1, bloom: 0.8 };
const between = (t, a, b) => t >= a && t < b;
const V1 = [CUT.s1, CUT.s2], V5 = [CUT.s5, CUT.s6], V6 = [CUT.s6, CUT.s7], V9 = [CUT.s9, CUT.end];

// the record player sits on the counter, scaled 1.25: a point in its own space -> this place's space
const TT = [-1.25, VAN.COUNTER + 0.025, VAN.BZ - 0.36], TS = 1.25;
const ttP = (p) => [TT[0] + p[0] * TS, TT[1] + p[1] * TS, TT[2] + p[2] * TS];
const stylusAt = (a) => [0.2 - 0.3 * Math.cos(a), 0.19, -0.17 + 0.3 * Math.sin(a)];
const REST = -0.3;
// the arm: on its rest, swung onto the outer groove, then creeping inward; set back to the start on each "again"
const DROP1 = W.polka - 0.05, DROP5 = W.record + 0.15, RESETS = [W.again1 - 0.1, W.again2 - 0.1];
function armAt(t) {
  const swing = (t0, from, to, d = 0.32) => { const k = ease((t - t0) / d); return { a: from + (to - from) * k, lift: Math.sin(Math.PI * Math.min(1, Math.max(0, (t - t0) / d))) }; };
  if (t < CUT.s2) return t < DROP1 - 0.35 ? { a: REST, lift: 0 } : t < DROP1 ? swing(DROP1 - 0.35, REST, 0) : { a: 0.01 * (t - DROP1), lift: 0 };
  if (t < CUT.s6) {
    if (t < DROP5 - 0.35) return { a: REST, lift: 0 };
    if (t < DROP5) return swing(DROP5 - 0.35, REST, 0);
    let a0 = 0, tp = DROP5;
    for (const r of RESETS) {
      if (t < r) return { a: a0 + 0.075 * (t - tp), lift: 0 };
      const at0 = a0 + 0.075 * (r - tp);
      if (t < r + 0.32) return swing(r, at0, 0);
      a0 = 0; tp = r + 0.32;
    }
    return { a: 0.075 * (t - tp), lift: 0 };
  }
  if (t < CUT.s7) return { a: 0.17 + 0.012 * (t - CUT.s6), lift: 0 };
  return { a: 0.11 + 0.012 * (t - CUT.s9), lift: 0 };
}
// how loud the polka is: speaker cone, meters, valves, notes
function level(t) {
  if (t < CUT.s2) return t < DROP1 ? 0.05 : 1;
  if (t < CUT.s6) { if (t < DROP5) return 0.05; for (const r of RESETS) if (t > r - 0.05 && t < r + 0.4) return 0.2; return 1; }
  return 1;
}
// the tally of days on the board
const tallyAt = (t) => (t < CUT.s6 ? 3 : t < CUT.s7 ? Math.round(9 + 25 * ease((t - (W.broadcasts - 0.1)) / (W.weeks + 0.5 - W.broadcasts))) : 41);

export function buildVan() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const r = rng(25);

  // ---- ground: a cobbled square with pavements, kerbs and scatter ----
  g.add(M(new THREE.PlaneGeometry(160, 120), mapped(cobbleTex(31, [70, 52]), 0.82), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));
  g.add(M(new THREE.BoxGeometry(80, 0.14, 3), matte('#b5ada2', 0.85), { at: [0, 0.07, -10.5] }));
  g.add(M(new THREE.BoxGeometry(80, 0.16, 0.2), matte('#8f8a84', 0.8), { at: [0, 0.08, -8.95] }));
  g.add(pebbles([-14, -5.6, 14, 9], 1800, 6), tufts([-30, -9.2, 30, -8.9], 600, 5));

  // ---- the van, its mast and generator ----
  const van = makeVan();
  g.add(van);
  const { tt, tx, spk, tally } = van.userData;
  g.add(at(aerialMast(10), 4.6, 0, -3.4));
  g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(4.6, 9.6, -3.4), new THREE.Vector3(2.5, 6.5, -1.6), new THREE.Vector3(0.8, VAN.ROOF + 0.3, 0.6)]), 20, 0.008, 4), matte('#1d1c22', 0.6), { cast: false }));
  const gen = generator();
  at(gen, -5.6, 0, -2.2, 0.25);
  g.add(gen);
  g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-4.9, 0.8, -2.0), new THREE.Vector3(-4.2, 0.03, -1.4), new THREE.Vector3(-3.2, 0.03, -0.6), new THREE.Vector3(-3.0, 0.9, -0.4)]), 30, 0.025, 6), matte('#1d1c22', 0.6), { cast: false }));
  const exhaust = smoke({ at: [-5.6 - 0.78 * Math.cos(0.25), 1.6, -2.2 + 0.78 * Math.sin(0.25) + 0.2], rate: 6, life: 2.6, rise: 0.7, drift: [0.25, 0.1], size: [0.15, 0.9], color: ['#d8d2d6', '#b9b3bf'], opacity: 0.28, seed: 6 });
  g.add(exhaust.g);

  // ---- dressing: sandbags, crates, drums, a cable drum, jerrycans, a bench, a lamp, a bicycle, a field telephone ----
  g.add(at(sandbags(7, 3, 4), -8.5, 0, 2.2, 0.35), at(sandbags(5, 2, 7), 6.8, 0, 3.6, -0.5));
  g.add(at(crate(0.7, 3), 3.5, 0, 2.8, 0.2), at(crate(0.55, 5), 3.55, 0.7, 2.85, -0.1), at(crate(0.65, 8), -3.6, 0, 2.6, -0.3));
  g.add(at(drum('#c44140'), -6.9, 0, 0.6), at(drum('#3f6a5a'), -7.5, 0, 1.1), at(drum('#e3b23a'), 6.0, 0, -1.2));
  const reel = G(M(cyl(0.45, 0.06, 24), F.wood(F.PINE, 81), { at: [0, 0.45, -0.25], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.45, 0.06, 24), F.wood(F.PINE, 81), { at: [0, 0.45, 0.25], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.3, 0.44, 24), matte('#1d1c22', 0.6), { at: [0, 0.45, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(at(reel, -4.4, 0, 1.4, 0.6));
  const jerry = (c) => G(M(rbox(0.36, 0.48, 0.17, 0.03), paint(c, { roughness: 0.4 }), { at: [0, 0.24, 0] }), M(rbox(0.16, 0.04, 0.04, 0.015), steel(0.3), { at: [0, 0.51, 0] }), M(cyl(0.03, 0.05, 10), steel(0.3), { at: [0.12, 0.5, 0] }));
  g.add(at(jerry('#4f6a3a'), -6.3, 0, 1.8, 0.4), at(jerry('#4f6a3a'), -6.0, 0, 2.05, 0.1));
  const bench = G(M(rbox(1.8, 0.06, 0.4, 0.01), F.wood(F.OAK, 82), { at: [0, 0.45, 0] }));
  for (const x of [-0.75, 0.75]) bench.add(M(rbox(0.06, 0.45, 0.36, 0.01), iron(0.4), { at: [x, 0.22, 0] }));
  g.add(at(bench, 8.6, 0, 1.0, -0.3));
  for (const [x, z] of [[-11, -8.6], [9.5, -8.6]]) g.add(at(lampPole(4.4, false), x, 0.14, z, Math.PI / 2));
  g.add(at(bicycle('#2f5a8a'), 9.2, 0.14, -8.2, 0.0));
  const fon = G(M(rbox(0.3, 0.16, 0.22, 0.02), F.wood(F.WALNUT, 83), { at: [0, 0.08, 0] }), M(cyl(0.012, 0.25, 6), matte('#1d1c22', 0.5), { at: [0.05, 0.2, 0], rot: [0, 0, Math.PI / 2] }), M(cyl(0.025, 0.03, 10), brass(0.3), { at: [-0.13, 0.08, 0.11], rot: [Math.PI / 2, 0, 0] }));
  g.add(at(fon, 3.5, 1.25, 2.85, -0.4));
  g.add(at(tree(7.5, 4), -13.5, 0, -7.2), at(tree(6.5, 9), 13, 0, -7.6));
  // a sign post naming the square
  const post = G(M(cyl(0.05, 2.6, 8), steel(0.3), { at: [0, 1.3, 0] }), M(new THREE.PlaneGeometry(1.3, 0.34), mapped(signTex(['VIIPURI'], { w: 512, h: 130, bg: '#f4efe2', fg: '#27344f', border: '#27344f' }), 0.6), { at: [0, 2.4, 0.06], cast: false }));
  g.add(at(post, -8, 0.14, -8.6, 0.2));

  // ---- the city behind: a row of stucco houses, a side row, the castle tower peeping over the roofs ----
  const COLS = ['#d9c08a', '#c98a6a', '#e3d3a8', '#a9bca5', '#d9a47a', '#c4ccd4', '#e0c9a0'];
  let bx = -40;
  let k = 0;
  while (bx < 40) {
    const w = 7 + r() * 3, h = 9 + r() * 3.5;
    const b = building({ w, h, d: 9, face: COLS[k % COLS.length], floors: Math.round(h / 3.3), cols: Math.round(w / 2.2), seed: 40 + k, shop: k === 4 ? { text: 'KIRJAKAUPPA', color: '#2f4a6a' } : null });
    at(b, bx + w / 2, 0, -12);
    g.add(b);
    bx += w + 0.05;
    k++;
  }
  for (let i = 0; i < 4; i++) { const b = building({ w: 9, h: 12 + i, d: 8, face: COLS[(i + 3) % COLS.length], floors: 4, cols: 4, seed: 70 + i }); at(b, 22, 0, -4 + i * 9.2, -Math.PI / 2); g.add(b); }
  const cas = castle({ seed: 12 });
  at(cas, 40, 0, -95, 0.4);
  cas.scale.setScalar(1.1);
  g.add(cas);

  // ---- the crew and the officer ----
  const R1 = add('r1', RADIOMAN, { at: [-1.25, VAN.FLOOR, 0.18], yaw: 0, face: 'calm' });
  const R2 = add('r2', OPERATOR, { at: [-0.3, VAN.FLOOR, -0.22], yaw: 0.6, face: 'calm' });
  const OF = add('of', OFFICER, { at: [8, 0, 3.5], yaw: -1.6, face: 'stern' });
  const hp = headphones();
  g.add(hp);
  cast.attach(hp, -10, R2.actor.sockets.head, { pos: [0, 0.02, -0.01] });
  const sleeve = recordSleeve();
  g.add(sleeve);
  const SLEEVE_AT = [-0.62, VAN.COUNTER + 0.035, 0.72];
  sleeve.position.set(...SLEEVE_AT);
  sleeve.rotation.set(-Math.PI / 2, 0, 0.3);
  const OFF_SPOT = [0.3, 0, 1.75], OFF_YAW = -Math.PI / 2, US = [-3.2, 2.3, 5.4]; // where he stands, which way, and "the camera"
  const tip = (a) => ttP(stylusAt(a));
  const TXF = [0.45, 1.75, -0.55]; // the transmitter's meters

  // flight 1: the operator sets the needle down on "polka"; he looks out at us
  R1.at(-1).lookAt(() => ttP([-0.07, 0.15, 0]), { dur: 2.2 });
  R1.at(DROP1 - 0.55).tap(tip(0), [DROP1], { hand: 'L', after: 0.35 });
  R1.at(DROP1 + 0.25).lookAt(US, { dur: 1.2 }).face('smug');
  R2.at(-1).lookAt(TXF, { dur: 10 });
  R2.at(0.2).tap(() => [0.45 + (-0.36) * 0.85, VAN.FLOOR + 0.7 * 0.85, -0.82 + 0.3 * 0.85], [0.7, 1.5], { hand: 'R' });

  // flight 5: the officer walks up and hears the plan
  OF.at(CUT.s5 - 0.2).stand({ at: [3.2, 0, 2.4], yaw: -1.6 }).then.walkTo(OFF_SPOT, { speed: 1.6, yaw: OFF_YAW });
  OF.at(CUT.s5 + 1.2).lookAt(R1, { dur: 2.4 });
  R1.at(CUT.s5 - 0.5).lookAt(OF, { dur: 3.2 });
  R1.at(W.officer - 0.3).pickUp(sleeve, { hand: 'L', grip: { pos: [0, 0.05, 0.05], rot: [0, 0.4, 0] } });
  R1.at(W.plan - 0.2).says(0.6);
  // "An accordion? That's what we're putting on the air?"
  OF.at(W.accordionQ - 0.25).lookAt(US, { dur: 2.3 }).face('shock');
  OF.at(W.accordionQ - 0.1).says(2.2);
  OF.at(W.accordionQ + 0.9).shrug(1.0).face('stern');
  OF.at(W.air - 0.1).point(() => ttP([-0.07, 0.2, 0]), { hand: 'R', hold: 0.9 }).lookAt(R1, { dur: 2.2 });
  // "The radio crew put the record on anyway."
  R1.at(W.crew - 0.5).putDown(sleeve, SLEEVE_AT, { hand: 'L', rot: [-Math.PI / 2, 0, 0.3] });
  R1.at(W.crew + 0.1).lookAt(() => ttP([-0.07, 0.15, 0]), { dur: 2.6 }).face('calm');
  R1.at(DROP5 - 0.55).tap(tip(0), [DROP5], { hand: 'L', after: 0.35 });
  R2.at(CUT.s5).lookAt(TXF, { dur: 30 });
  R2.at(W.record - 0.15).tap(() => [0.45 + (-0.18) * 0.85, VAN.FLOOR + 0.7 * 0.85, -0.82 + 0.3 * 0.85], [W.record + 0.2, W.anyway + 0.35], { hand: 'R' });
  R2.at(W.anyway + 0.4).lookAt(US, { dur: 1.6 }).face('smug');
  // "It was the Säkkijärvi Polka. The tune came round again. Then it came round again."
  R1.at(W.saekki).lookAt(US, { dur: 1.3 }).face('happy');
  RESETS.forEach((rt, i) => {
    const a0 = 0.075 * (rt - (i ? RESETS[0] + 0.32 : DROP5));
    R1.at(rt - 0.45).tap(tip(a0), [rt], { hand: 'L', after: 0.35 }).lookAt(() => ttP([-0.07, 0.15, 0]), { dur: 0.9 });
  });
  OF.at(W.round1 - 0.2).lookAt(() => ttP([-0.07, 0.2, 0]), { dur: 1.2 }).face('deadpan');
  OF.at(W.again2 - 0.2).lookAt(US, { dur: 1.2 }).facepalm(1.0);

  // flight 6: weeks later, at dusk. The officer comes back.
  OF.at(CUT.s6 - 0.3).stand({ at: [2.7, 0, 2.3], yaw: -1.8 }).then.walkTo(OFF_SPOT, { speed: 1.7, yaw: OFF_YAW });
  OF.at(CUT.s6).lookAt(R1, { dur: 1.5 }).face('stern');
  OF.at(W.still - 0.3).point(() => ttP([-0.07, 0.2, 0]), { hand: 'R', hold: 1.0 }).face('shock');
  OF.at(W.still - 0.3).lookAt(US, { dur: 1.4 });
  OF.at(W.still - 0.25).says(0.95);
  R1.at(CUT.s6 - 0.2).lookAt(OF, { dur: 2.2 }).face('calm');
  R1.at(W.playing + 0.2).nod(2).face('smug');
  R2.at(CUT.s6).lookAt(US, { dur: 3 }).face('happy');
  R2.at(W.weeks).nod(3);

  // flight 9: the last line. He nods to the beat.
  R1.at(CUT.s9 - 0.2).lookAt(US, { dur: 4 }).face('happy');
  R1.at(CUT.s9 + 0.3).nod(6);
  R2.at(CUT.s9 - 0.2).lookAt(TXF, { dur: 4 });

  // ---- effects: dust under the officer's feet, smoke beyond the roofs (hook), notes from the speaker, glints ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step' && e.pos[1] < 0.2) dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 2, size: 0.22, color: '#b9ae9e', life: 0.5, spread: 0.15, opacity: 0.25, seed: Math.round(e.t * 100) });
  // a blast far off beyond the rooftops at "blasts": a grey column with a brown foot
  const BLAST = [8, 26, -50];
  dust.burst(W.blasts - 0.15, BLAST, { count: 14, size: 5.5, color: '#9a8c80', life: 3.6, spread: 5, rise: 3, opacity: 0.8, seed: 3, flash: 4 });
  const plume = smoke({ at: [BLAST[0], BLAST[1] + 2, BLAST[2]], rate: 7, life: 6, rise: 3.6, drift: [0.8, 0], size: [3, 11], color: ['#8f8690', '#c2bac4'], opacity: 0.62, from: -4, to: CUT.s2, seed: 8 });
  g.add(plume.g);
  const spkAt = [-2.2 + 0.1, VAN.COUNTER + 0.3, VAN.BZ - 0.15];
  const nts = [notes({ at: spkAt, count: 7, from: DROP1 + 0.1, to: CUT.s2 + 1, rise: 0.9, size: 0.16, seed: 1 }), notes({ at: spkAt, count: 7, from: DROP5 + 0.1, to: CUT.s6, rise: 0.9, size: 0.16, seed: 2 }), notes({ at: spkAt, count: 8, from: CUT.s9 - 0.5, to: CUT.end + 1, rise: 1.0, size: 0.16, seed: 3 })];
  nts.forEach((n) => g.add(n.g));
  const stars = glint([
    { at: [0.8, VAN.ROOF + 2.6, 0.6], size: 0.7, t0: 1.5, every: 3.1 },
    { at: [3.88, 1.4, 0.5], size: 0.6, t0: CUT.s5 + 0.6, every: 4.3 },
  ]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); plume.update(t); exhaust.update(t); stars.update(t); nts.forEach((n) => n.update(t)); });

  // ---- props driven by time ----
  timed.push((t) => {
    const s = armAt(t), lv = level(t);
    tt.userData.set(t, s.a, s.lift);
    tx.userData.set(t, lv);
    spk.userData.set(t, lv);
    tally(tallyAt(t));
  });

  // ---- cameras ----
  const shots = [
    // ONE flight: on the operator and the record as the needle goes down, then back and up: the van, the mast,
    // smoke rising beyond the roofs
    { name: 'van: the needle goes down on the polka', from: CUT.s1, to: CUT.s2, in: 'cut', mood: DAY, shadow: 22,
      T: [CUT.s1, DROP1 - 0.2, DROP1 + 0.4, CUT.s2],
      pos: [[-2.0, 2.45, 3.4], [-2.1, 2.5, 3.6], [-2.7, 3.0, 5.4], [-3.6, 6.0, 9.4]],
      look: [[-1.25, 2.02, 0.45], [-1.25, 2.02, 0.45], [-1.2, 2.5, 0.2], [-0.4, 6.5, -4]],
      fov: [38, 38, 40, 44], focus: [3.1, 3.3, 5.3, 9.6], K: [65, 65, 55, 40], band: 0.04 },
    // ONE flight: wide as the officer walks up; in on him and the operator; down to the record; the label;
    // back out as the arm is set back, and back again
    { name: 'van: an accordion? the record goes on anyway; again, and again', from: CUT.s5, to: CUT.s6, in: 'whip', dir: 1, mood: DAY, shadow: 22,
      T: [CUT.s5, W.officer, W.accordionQ, W.air, W.record, DROP5 + 0.4, W.saekki + 0.2, W.polka2 + 0.4, W.again1, W.again2 - 0.4, CUT.s6],
      pos: [[-5.6, 2.6, 9.6], [-4.6, 2.5, 8.0], [-4.0, 2.4, 7.0], [-3.8, 2.4, 6.7], [-2.2, 2.55, 3.9], [-1.9, 2.6, 3.2], [-1.6, 2.65, 2.75], [-1.6, 2.65, 2.85], [-2.6, 2.55, 4.6], [-3.8, 2.4, 6.7], [-4.0, 2.4, 7.0]],
      look: [[-0.3, 1.65, 1.4], [-0.6, 1.8, 1.7], [-0.95, 1.85, 1.85], [-0.95, 1.85, 1.85], [-1.2, 2.0, 0.5], [-1.3, 2.05, 0.6], [-1.3, 2.1, 0.6], [-1.3, 2.1, 0.6], [-1.1, 2.0, 0.9], [-0.95, 1.85, 1.85], [-0.95, 1.85, 1.85]],
      fov: [44, 40, 40, 40, 38, 34, 32, 32, 36, 40, 40], focus: [9.9, 7.3, 6.0, 5.7, 3.5, 2.7, 2.2, 2.3, 4.0, 5.7, 6.0], K: [45, 50, 55, 55, 65, 75, 80, 80, 65, 55, 55], band: 0.04 },
    // ONE flight at dusk: the officer comes back; through the hatch to the tally board; down to the record
    { name: 'van: weeks later, still playing', from: CUT.s6, to: CUT.s7, in: 'flash', mood: EVE, shadow: 22,
      T: [CUT.s6, W.back + 0.1, W.still, W.broadcasts + 0.3, W.weeks + 0.2, W.turning, CUT.s7],
      pos: [[-5.0, 2.5, 8.0], [-4.2, 2.4, 7.2], [-4.0, 2.4, 7.0], [-2.6, 2.6, 2.6], [-2.5, 2.55, 2.0], [-1.6, 2.65, 2.75], [-1.6, 2.65, 2.6]],
      look: [[-0.2, 1.7, 1.4], [-0.8, 1.8, 1.8], [-0.95, 1.85, 1.85], [-2.4, 2.3, -0.9], [-2.45, 2.3, -1.0], [-1.3, 2.05, 0.6], [-1.3, 2.05, 0.6]],
      fov: [44, 40, 38, 36, 32, 32, 32], focus: [8.0, 6.6, 6.0, 3.5, 3.0, 2.2, 2.1], K: [45, 50, 55, 65, 75, 80, 80], band: 0.04 },
    // ONE flight: on the operator nodding along and the turning record, then out and up over the van and the square
    { name: 'van: the order got lost in an accordion tune', from: CUT.s9, to: CUT.end, in: 'whip', dir: 1, mood: LATE, shadow: 24,
      T: [CUT.s9, W.lost, W.accordion2, CUT.end],
      pos: [[-2.0, 2.5, 3.2], [-2.4, 2.8, 4.6], [-3.0, 3.6, 7.0], [-3.6, 4.4, 9.6]],
      look: [[-1.25, 2.05, 0.45], [-1.2, 2.2, 0.4], [-0.8, 2.6, -1], [-0.4, 3.0, -3]],
      fov: [38, 40, 42, 44], focus: [3.0, 4.4, 7.2, 10.2], K: [65, 55, 45, 40], band: 0.04 },
  ];
  const labels = [
    ['SÄKKIJÄRVI POLKA', { at: ttP([-0.07, 0.2, 0.3]), from: W.saekki - 0.05, to: W.round1 + 0.4, size: 0.05, rim: '#f6c35a' }],
    ['FOR WEEKS', { at: [-2.45, 2.8, -0.95], from: W.weeks - 0.05, to: W.recordKept + 0.1, size: 0.055, rim: '#f6c35a' }],
  ];

  function update(t) {
    const show = { r1: true, r2: true, of: between(t, ...V5) || between(t, ...V6) };
    for (const rr of cast.roles) rr.actor.g.visible = !!show[rr.name];
    for (const f of timed) f(t);
    cast.update(t);
  }
  return { g, update, shots, labels };
}
