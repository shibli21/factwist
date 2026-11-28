// 013 place: BROAD STREET, Soho, with its pump outside No. 40. Four visits:
//   flight 1  (CUT.s1)  7 Sept 1854: a woman pumps; Snow points at the handle; a vestryman shakes his head
//   flight 3  (CUT.s3)  Snow holds up a glass of the water, walks the street with his list of the dead, asks at the
//                       door of No. 40 (the house behind the pump; it was No. 39 in the first staging); the camera rises over the black mourning bows clustered round the pump
//   flight 5  (CUT.s5)  8 Sept: a workman unbolts the handle and takes it off; Snow shrugs (already fading), walks on
//   flight 10 (CUT.s10) 1855, dusk: the pump with no handle, the handle leaning by the wall; Snow looks at us
// Local space: the street runs along x; the north house fronts at z = -4 (facing +z), the pavement from z = -4 to the
// kerb at z = -1.2 (y = PAVE), the setts beyond, the south fronts at z = 7.6. Cambridge Street runs off to -z at x = -9.5.
// Deaths are shown only as black bows on doors. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, signTex, pebbles, tufts, crate, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, smoke, glint } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { groundMax, boxGround } from '@kit/actor/ground.js';
import { SNOW, VESTRY, WOMAN, WOMAN2, WORKMAN, makePump, pumpStream, terraceHouse, gasLamp, handcart, waterButt, bucket, barrel, waterGlass, listSheet, spanner, settTex, flagTex, noticeTex, roofline, rep } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const PAVE = 0.15, FRONT = -4, KERB = -1.2, SOUTH = 7.6;
const PS = 0.75; // the pump's scale (a stickman is 1.64 m tall)
const PUMP = [0.6, PAVE, -2.5];
const DAY1 = sunAt(MOOD.GOLDEN, 28, 26);
const DAY2 = sunAt(MOOD.GOLDEN, 40, 30);
const MORNING = { ...sunAt(MOOD.GOLDEN, 22, 22), sun: '#ffe2b4', top: '#8a98bc', hor: '#dcd6d4' };
const DUSKY = { ...MOOD.DUSK, sunDir: sunAt(MOOD.DUSK, 30, 12).sunDir, sunI: 2.4, envI: 1.0, exposure: 1.08, bloom: 0.75 };
const between = (t, a, b) => t >= a && t < b;
// the handle's swing: pumped in flight 1, still after
const handleA = (t) => (t < CUT.s2 + 0.2 ? 0.08 + 0.3 * Math.sin(t * 5.2 - 0.6) : -0.12);
// a point given in the pump's own space -> this place's space
const P = (x, y, z) => [PUMP[0] + x * PS, PUMP[1] + y * PS, PUMP[2] + z * PS];
const OPEN_T = W.dead + 0.35; // the door at No. 40 opens, after the knocks (No. 40's door is at x = -1.45, 2 m from the pump)

export function buildStreet() {
  const g = new THREE.Group(), timed = [];
  // ---- ground: setts, flagged pavements with granite kerbs, a gutter, puddles, scatter ----
  const sett = mapped(rep(settTex('#7e7680', 3), 90 / 1.6, 7 / 1.6), 0.55);
  g.add(M(new THREE.PlaneGeometry(90, 6.8), sett, { rot: [-Math.PI / 2, 0, 0], at: [0, 0, (KERB + 5.6) / 2], cast: false }));
  const side = mapped(rep(settTex('#7a7278', 5), 4 / 1.6, 26 / 1.6), 0.55);
  g.add(M(new THREE.PlaneGeometry(4, 26), side, { rot: [-Math.PI / 2, 0, 0], at: [-9.5, 0, FRONT - 13 + 0.01], cast: false }));
  const pave = (x0, x1, z0, z1, seed) => {
    g.add(M(new THREE.BoxGeometry(x1 - x0, PAVE, z1 - z0), mapped(rep(flagTex(seed), (x1 - x0) / 2, (z1 - z0) / 2), 0.7), { at: [(x0 + x1) / 2, PAVE / 2, (z0 + z1) / 2], cast: false }));
  };
  pave(-45, -11.5, FRONT, KERB, 1); pave(-7.5, 45, FRONT, KERB, 2); pave(-45, 45, 5.6, SOUTH, 3);
  for (const [x0, x1, z] of [[-45, -11.5, KERB], [-7.5, 45, KERB], [-45, 45, 5.6]]) g.add(M(rbox(x1 - x0, PAVE + 0.02, 0.22, 0.03), matte('#8e8a92', 0.6), { at: [(x0 + x1) / 2, (PAVE + 0.02) / 2, z], cast: false }));
  for (const x of [-11.5, -7.5]) { pave(x - (x < -9 ? 1.6 : 0), x + (x < -9 ? 0 : 1.6), FRONT - 26, FRONT, 4); }
  const wet = new THREE.MeshPhysicalMaterial({ color: '#2e2a34', roughness: 0.04, clearcoat: 1, transparent: true, opacity: 0.6 });
  g.add(M(new THREE.PlaneGeometry(90, 0.3), wet, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.006, KERB + 0.25], cast: false }));
  const r = rng(21);
  for (let i = 0; i < 9; i++) g.add(M(new THREE.CircleGeometry(0.4 + r() * 0.7, 20), wet, { rot: [-Math.PI / 2, 0, 0], at: [-20 + r() * 40, 0.007, 0.2 + r() * 4.6], scale: [1.6, 1, 1], cast: false }));
  g.add(pebbles([-25, KERB + 0.15, 25, KERB + 0.6], 1400, 4, ['#5a5258', '#6a6066', '#7a7078']), pebbles([-25, 0, 25, 5.2], 900, 5, ['#5a5258', '#6a6066', '#7a6a5a']));
  // small tufts: straw in the gutter, weeds at the wall foot (built large, then shrunk)
  const small = (area, n, seed, colors, s, y = 0) => { const m = tufts(area.map((v) => v / s), n, seed, null, colors); m.scale.setScalar(s); m.position.y = y; return m; };
  g.add(small([-25, KERB + 0.12, 25, KERB + 0.5], 900, 6, ['#b89a5a', '#a08848', '#c8aa6a', '#8a7a4a'], 0.3));
  g.add(small([-25, FRONT + 0.03, 25, FRONT + 0.16], 500, 7, ['#6a7a44', '#5a6a3c', '#7a8a4a'], 0.35, PAVE));

  // ---- the houses ----
  const N = [ // north side, west to east: [centre x, width, number, door colour, door side, bow, shop]
    [-29.6, 5.4, 35, '#5a2a2a', 1, false], [-24.4, 5.0, 36, '#2e3e5e', -1, false], [-19.2, 5.4, 37, '#3a4a2a', 1, true, { sign: 'TAILOR', color: '#5a2a3a' }], [-14.0, 5.0, 38, '#6a2a24', -1, true],
    [-5.0, 5.0, 39, '#2e4a6a', 1, true], [0.2, 5.4, 40, '#2f5a4a', -1, true], [5.5, 5.2, 41, '#7a2a2a', 1, true, { sign: 'BAKER', color: '#2a4a3a' }], [10.6, 5.0, 42, '#3a3050', -1, true],
    [15.8, 5.4, 43, '#2a4a3a', 1, false, { sign: 'GROCER', color: '#3a2a5a' }], [21.0, 5.0, 44, '#5a3a2a', -1, true], [26.2, 5.4, 45, '#2e3e5e', 1, false],
  ];
  const bases = ['#9a5038', '#8a4a36', '#a65a3e', '#7e4632', '#94583c'];
  const houses = {};
  N.forEach(([x, w, n, door, sd, bow, shop], i) => {
    const h = terraceHouse({ w, floors: i % 3 === 1 ? 4 : 3, base: bases[i % 5], door, seed: 10 + i, shop, number: n, bow, side: sd });
    at(h, x, PAVE, FRONT);
    g.add(h);
    houses[n] = h;
  });
  const S = [[-27, 5.4, '#2a3a5a', true], [-21.8, 5.0, '#6a2a2a', false, { sign: 'COFFEE ROOM', color: '#5a2a2a' }], [-16.6, 5.4, '#2f5a4a', true], [-11.4, 5.0, '#5a3a5a', false], [-6.2, 5.4, '#2e4a6a', true],
    [-1.0, 5.0, '#7a2a2a', true], [4.2, 5.4, '#3a4a2a', false, { sign: 'BOOTMAKER', color: '#2a3a5a' }], [9.4, 5.0, '#2a3050', true], [14.6, 5.4, '#6a3a2a', false], [19.8, 5.0, '#2f5a4a', false], [25.0, 5.4, '#3a2a4a', false]];
  S.forEach(([x, w, door, bow, shop], i) => g.add(at(terraceHouse({ w, floors: 3 + (i % 2), base: bases[(i + 2) % 5], door, seed: 40 + i, shop, bow, side: i % 2 ? 1 : -1 }), x, PAVE, SOUTH, Math.PI)));
  // Cambridge Street, running north from the corner
  for (let i = 0; i < 3; i++) {
    g.add(at(terraceHouse({ w: 5.0, base: bases[(i + 1) % 5], door: ['#2e3e5e', '#5a2a2a', '#3a4a2a'][i], seed: 70 + i, bow: i === 0, side: 1 }), -7.5 - 0.0, PAVE, FRONT - 2.5 - i * 5.0, -Math.PI / 2));
    g.add(at(terraceHouse({ w: 5.0, base: bases[(i + 3) % 5], door: ['#6a2a24', '#2f5a4a', '#3a3050'][i], seed: 80 + i, bow: i < 2, side: -1 }), -11.5, PAVE, FRONT - 2.5 - i * 5.0, Math.PI / 2));
  }
  // far layers: rooftops at both ends of the street and over the north row, with a church tower
  g.add(at(roofline({ w: 40, seed: 3, h: 13 }), -46, 0, 2, Math.PI / 2), at(roofline({ w: 40, seed: 4, h: 13, church: false }), 46, 0, 2, -Math.PI / 2));
  g.add(at(roofline({ w: 70, seed: 5, h: 16 }), 6, 0, -17), at(roofline({ w: 50, seed: 6, h: 15, church: false }), -9.5, 0, -32));
  // street name plates
  const plate = (txt, x, y, z, ry = 0) => g.add(at(M(new THREE.PlaneGeometry(1.5, 0.32), mapped(signTex([txt], { w: 768, h: 164, bg: '#f2ede2', fg: '#1d1c24', border: '#1d1c24' }), 0.5), { cast: false }), x, y, z, ry));
  plate('BROAD STREET', -6.4, 3.1, FRONT + 0.02); plate('BROAD STREET', 18.0, 3.1, FRONT + 0.02);
  plate('CAMBRIDGE STREET', -7.48, 3.1, FRONT - 0.9, -Math.PI / 2);
  plate('BROAD STREET', 13, 3.1, SOUTH - 0.02, Math.PI);
  // printed notices pasted on the wall
  const notice = (lines, x, y, w, h, seed) => g.add(at(M(new THREE.PlaneGeometry(w, h), mapped(noticeTex(lines), 0.85), { cast: false }), x, y, FRONT + 0.015));
  notice([['NOTICE', 64, '#a3322e'], ['---'], ['CHOLERA', 70], ['ST JAMES', 40], ['PARISH', 40], ['...']], 2.0, 1.5, 0.5, 0.68, 1);
  notice([['BOARD', 50], ['OF HEALTH', 50], ['---'], ['...'], ['AVOID', 40, '#a3322e'], ['BAD AIR', 56, '#a3322e']], -6.85, 1.55, 0.5, 0.68, 2);

  // ---- the hero: the Broad Street pump ----
  const pump = makePump({ scale: PS });
  at(pump, PUMP[0], PUMP[1], PUMP[2]);
  g.add(pump);
  const { pivot, handle } = pump.userData;
  const stream = pumpStream(pump);
  timed.push((t) => {
    pivot.rotation.z = handleA(t);
    stream(t < CUT.s2 ? Math.max(0, Math.sin(t * 5.2 - 0.6 - 0.9)) : 0);
  });
  // the knob in this place's space at time t (for a hand on the handle)
  const knobAt = (t) => {
    const a = handleA(t), k = pump.userData.knob, b = pump.userData.boss;
    const x = k.x * Math.cos(a) - k.y * Math.sin(a), y = k.x * Math.sin(a) + k.y * Math.cos(a);
    return P(b.x + x, b.y + y, b.z);
  };
  // ---- dressing: lamps, a handcart, a water butt, buckets, barrels, crates, bollards, sacks, flower boxes ----
  const lamps = [-8.6, 3.6, 13.4].map((x) => { const l = gasLamp(3.4, false); at(l, x, PAVE, KERB + 0.35); g.add(l); return l; });
  for (const x of [-15, 4, 19]) g.add(at(gasLamp(3.4, false), x, PAVE, 5.95));
  const lit = [-8.6, 3.6, 13.4].map((x) => { const m = M(new THREE.SphereGeometry(0.06, 10, 8), glow('#ffd690', 4), { at: [x, PAVE + 3.39, KERB + 0.35], cast: false }); g.add(m); return m; });
  g.add(at(handcart(), -9.8, 0, 2.6, 0.25), at(waterButt(), 3.4, PAVE, FRONT + 0.45));
  const pails = [[1.35, -1.72, 0.1], [-0.1, -2.95, 0.5], [2.1, -2.0, 0.9], [-1.0, -3.4, 0.2]].map(([x, z, ry], i) => { const b = bucket({ water: i % 2 === 0 }); at(b, x, PAVE, z, ry); g.add(b); return b; });
  g.add(at(barrel({ seed: 7 }), 8.4, PAVE, FRONT + 0.5), at(barrel({ seed: 8, color: '#8a5a32' }), 9.1, PAVE, FRONT + 0.55), at(crate(0.55, 3), 7.7, PAVE, FRONT + 0.45, 0.2), at(crate(0.45, 4), 7.75, PAVE + 0.55, FRONT + 0.45, -0.2));
  for (const x of [-6.3, 7.2, 12.4]) g.add(M(new THREE.CylinderGeometry(0.09, 0.12, 0.8, 12), paint('#1e2a2a', { roughness: 0.35 }), { at: [x, PAVE + 0.4, KERB + 0.25] }), M(new THREE.SphereGeometry(0.1, 12, 8), paint('#1e2a2a'), { at: [x, PAVE + 0.82, KERB + 0.25] }));
  const sack = (x, z, ry) => g.add(M(new THREE.SphereGeometry(0.3, 14, 10), matte('#c7b48a', 0.95), { at: [x, PAVE + 0.24, z], scale: [1, 0.8, 0.75], rot: [0, ry, 0.1] }));
  sack(-10.2, 5.9, 0.3); sack(-9.7, 6.1, 1.2); sack(8.0, FRONT + 1.0, 0.4);
  for (const x of [-6.0, -4.0, 4.4, 6.6]) { const box = G(M(rbox(0.9, 0.18, 0.22, 0.02), paint('#2f5a4a'), { at: [0, 0, 0] })); for (let i = 0; i < 5; i++) box.add(M(new THREE.SphereGeometry(0.07, 8, 6), paint(['#d0313a', '#f0b83a', '#e9e0cc'][i % 3]), { at: [-0.34 + i * 0.17, 0.12, 0] })); at(box, x, PAVE + 4.05, FRONT + 0.15); g.add(box); }
  const broom = G(M(cyl(0.015, 1.3, 6), matte('#8a6a44'), { at: [0, 0.65, 0] }), M(rbox(0.3, 0.12, 0.08, 0.02), matte('#b89a5a', 0.95), { at: [0, 0.06, 0] }));
  broom.rotation.z = 0.25;
  g.add(at(broom, 2.6, PAVE, FRONT + 0.15));

  // ---- people ----
  // the pavements stand 0.15 m above the setts: each foot is planted on them (Cambridge Street's mouth is a gap)
  const onPave = (x, z) => (z >= FRONT && z <= KERB && !(x > -11.5 && x < -7.5)) || (z >= 5.6 && z <= SOUTH);
  const inHall = (x, z) => Math.abs(x + 1.45) < 0.6 && z < FRONT && z > FRONT - 1.9; // the hall floor of No. 40 (0.02 above the pavement)
  const cast = makeCast(g, { ground: (x, z) => (inHall(x, z) ? PAVE + 0.02 : onPave(x, z) ? PAVE : 0) });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const snow = add('snow', SNOW, { at: [-0.3, PAVE, -1.6], yaw: 0.45, face: 'calm' });
  const vest = add('vestry', VESTRY, { at: [-1.2, PAVE, -3.1], yaw: 0.55, face: 'stern' });
  const woman = add('woman', WOMAN, { at: [1.2, PAVE, -3.0], yaw: -0.35, face: 'calm' });
  const resident = add('resident', WOMAN2, { at: [-1.6, PAVE, -4.9], yaw: 0, face: 'sad' });
  const work = add('work', WORKMAN, { at: [1.22, PAVE, -3.0], yaw: -0.5, face: 'deadpan' });

  // flight 1: she pumps; he points at the handle; the vestryman shakes his head
  woman.at(-1).reach(knobAt, { hand: 'R', in: 0.01 }).lookAt([0.9, PAVE + 0.6, -1.9]);
  woman.at(W.pump + 0.35).lookAt(snow, { dur: W.cholera - W.pump });
  snow.at(-1).lookAt([1.4, 1.6, 4.0]);
  snow.at(0.05).says(W.cholera - 0.5);
  snow.at(W.handle - 0.35).point(() => P(0.7, 1.55, 0), { hold: 1.9 }).lookAt([1.6, 1.55, 3.6], { dur: 1.6 }).face('stern');
  snow.at(W.cholera - 0.4).lookAt([0.2, 1.5, 4.0], { dur: 1.2 }).face('worried');
  vest.at(-1).handsOnHips().lookAt(snow);
  vest.at(W.pump - 0.1).shakeHead(2).face('smug');
  vest.at(W.cholera).lookAt([1.2, 1.6, 4.5], { dur: 1.0 });

  // flight 3: the glass of water, the walk with the list, the door of No. 39
  const glassP = waterGlass(), list = listSheet();
  g.add(glassP, list);
  const S3 = CUT.s3;
  snow.at(S3).stand({ at: [-0.05, PAVE, -3.35], yaw: 0.2, blend: 0 });
  cast.attach(glassP, S3 - 0.01, snow.actor.sockets.handR, { pos: [0, 0.04, 0.02], rot: [-Math.PI / 2, 0, 0] });
  snow.at(S3).carry({ hand: 'R', carry: [0.6, -0.05, 0.75] }).lookAt(glassP, { dur: W.snow - S3 }).face('think');
  snow.at(W.snow).lookAt([0.6, 1.6, 3.2], { dur: W.water - W.snow }).face('stern').says(0.8);
  cast.attach(list, S3 - 0.01, snow.actor.sockets.handL, { pos: [0, 0.1, 0.03], rot: [-0.3, 0, 0] });
  snow.at(S3).carry({ hand: 'L', carry: [0.38, -0.4, 0.45] });
  snow.at(W.water - 0.1).carry({ hand: 'R', carry: [0.45, -0.38, 0.45] });
  snow.at(W.water + 0.05).walkTo([-0.7, PAVE, -3.45], { speed: 1.0, yaw: -0.85 });
  snow.at(W.house).lookAt([0.6, 1.55, 4.0], { dur: 1.6 }); // (his face toward us on the way to the door)
  snow.at(W.dead - 0.2).tap([-1.2, PAVE + 1.35, -3.9], [W.dead + 0.05, W.dead + 0.25], { hand: 'L' });
  snow.at(W.dead + 0.4).lookAt(resident, { dur: 1.2 }).says(0.9);
  snow.at(W.dead + 0.9).nod(2).face('calm');
  snow.at(W.pump2 - 0.2).lookAt(() => P(0, 1.6, 0), { dur: 2 });
  resident.at(OPEN_T + 0.15).walkTo([-1.65, PAVE, -3.88], { speed: 1.6, yaw: -0.45 });
  resident.at(OPEN_T + 0.4).lookAt(snow).face('sad');
  resident.at(OPEN_T + 0.9).nod(2);
  const hallLamp = new THREE.PointLight('#ffc890', 3, 4, 2);
  hallLamp.position.set(-1.45, PAVE + 1.9, -4.9);
  g.add(hallLamp);
  timed.push((t) => { houses[40].userData.leaf.rotation.y = between(t, CUT.s3, CUT.s4) ? 1.45 * Math.min(1, Math.max(0, (t - OPEN_T) / 0.45)) : 0; });

  // flight 5: the handle comes off; Snow says it was already fading, and goes on looking
  const S5 = CUT.s5, sp = spanner();
  g.add(sp);
  cast.attach(sp, S5 - 0.01, work.actor.sockets.handR, { pos: [0, 0.02, 0.02], rot: [0.4, 0, 0] });
  const BOSS = () => P(0.21, 1.74, 0.03);
  const TURNS = [S5 + 0.15, S5 + 0.35, S5 + 0.55, S5 + 0.75];
  work.at(S5).lookAt(BOSS);
  work.at(S5 + 0.05).hammer(BOSS, { times: TURNS, hand: 'R', lift: 0.2, after: 0.15 });
  work.at(W.off - 0.4).pickUp(handle, { hand: 'L', grip: { pos: [0, 0.03, 0.02], rot: [0, 0, -Math.PI / 2 - 0.3] } });
  work.at(W.off + 0.05).carry({ hand: 'L', carry: [0.5, 0.15, 0.62] }).lookAt([0.2, 1.6, 4.0], { dur: 1.6 }).face('happy');
  work.at(W.off + 1.8).lookAt(vest, { dur: 2.6 }).face('deadpan');
  vest.at(S5).stand({ at: [1.3, PAVE, -2.3], yaw: -0.55, blend: 0 });
  vest.at(S5).handsOnHips().lookAt(BOSS, { dur: 2.0 }).face('stern');
  vest.at(W.off + 0.3).shakeHead(2).lookAt([0.4, 1.7, 4.0], { dur: 2 });
  snow.at(S5).stand({ at: [0.15, PAVE, -1.0], yaw: 0.45, blend: 0 });
  snow.at(S5).lookAt(() => handle, { dur: W.admitted - S5 - 0.2 }).face('calm');
  snow.at(W.admitted - 0.1).lookAt([1.0, 1.7, 3.8], { dur: 2.3 }).says(1.6);
  snow.at(W.fading - 0.75).shrug(1.1, { face: 'worried' });
  snow.at(W.kept - 0.15).walkTo([4.6, 0, 2.3], { speed: 1.65 });
  snow.at(W.kept + 0.3).carry({ hand: 'L', carry: [0.38, -0.2, 0.55] }).lookAt([3.2, 1.6, 4.4], { dur: 3 }).face('think');

  // flight 10: 1855, the pump with no handle
  const S10 = CUT.s10;
  cast.attach(handle, S10 - 0.02, null, { place: [1.62, PAVE + 0.38, FRONT + 0.32], stage: g, rot: [0.15, 0.3, 1.25] });
  snow.at(S10).stand({ at: [0.2, PAVE, -1.5], yaw: 0.5, blend: 0 });
  snow.at(S10).lookAt(BOSS, { dur: W.never - S10 - 0.3 }).face('sad');
  snow.at(W.never - 0.25).lookAt([1.2, 1.65, 3.2], { dur: 2 }).face('deadpan');

  // ---- effects ----
  const dust = puffs(), splash = puffs();
  g.add(dust.g, splash.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.03, e.pos[2]], { count: 2, size: 0.18, color: '#b4aaa0', life: 0.5, spread: 0.15, opacity: 0.25, seed: Math.round(e.t * 100) });
  for (let i = 0; i < 9; i++) { const tt = (0.6 + 0.9 + i * Math.PI * 2) / 5.2; splash.burst(tt, P(0, 0.42, 0.75), { count: 4, size: 0.1, color: '#e6f4f8', life: 0.4, spread: 0.12, rise: 0.4, opacity: 0.5, seed: 40 + i }); }
  for (const tt of TURNS) splash.burst(tt, BOSS(), { count: 3, size: 0.06, color: '#d8d0c8', life: 0.35, spread: 0.06, opacity: 0.35, seed: Math.round(tt * 10) });
  const chim = [[-14.0, 1], [-5.0, 2], [5.5, 3], [10.6, 4], [21.0, 5]].map(([x, seed]) => smoke({ at: [x + 1.3, PAVE + 11.9 + (seed % 2) * 2.9, FRONT - 0.8], rate: 3, life: 6, rise: 0.8, drift: [0.5, -0.1], size: [0.4, 2.6], color: ['#c9c2c8', '#a8a2ae'], opacity: 0.3, seed }));
  chim.forEach((c) => g.add(c.g));
  const stars = glint([
    { at: P(0.87, 1.4, 0), size: 0.3, t0: W.asked + 0.8, every: 2.4 }, { at: P(0, 2.66, 0), size: 0.45, t0: W.handle + 0.6 }, { at: P(0, 2.66, 0), size: 0.4, t0: W.pump2 + 0.2 },
    { at: P(0, 0.92, 0.56), size: 0.25, t0: W.snow + 0.3 }, { at: P(0.21, 1.74, 0.09), size: 0.35, t0: W.never },
  ]);
  g.add(stars.g);
  timed.push((t) => { dust.update(t); splash.update(t); chim.forEach((c) => c.update(t)); stars.update(t); });

  // ---- flights ----
  const shots = [
    // Every flight is one push along the lens (pace 'push'): the camera comes in over the street from the south and the
    // subjects stand one behind another along the line: Snow near, the pump, the houses far.
    { name: 'street: she pumps; he points at the handle', from: CUT.s1, to: CUT.s2, in: 'cut', mood: DAY1, shadow: 16,
      T: [CUT.s1, W.handle, W.pump, CUT.s2],
      pos: [[0.6, 1.7, 6.8], [0.45, 1.65, 5.6], [0.35, 1.6, 4.9], [0.25, 1.55, 4.5]],
      look: [[0.05, 1.35, -2.3], [0.1, 1.4, -2.3], [0.05, 1.45, -2.2], [-0.05, 1.45, -2.1]],
      fov: [44, 44, 44, 44], focus: [9.1, 7.9, 7.2, 6.8], K: [60, 58, 56, 54], pace: 'push', band: 0.05 },
    { name: 'street: the water, the list of the dead, the bows round the pump', from: CUT.s3, to: CUT.s4, in: 'whip', dir: 1, mood: DAY2, shadow: 18,
      T: [CUT.s3, W.water, W.dead, W.pump2, CUT.s4],
      pos: [[1.0, 1.65, 5.6], [0.9, 1.65, 4.6], [1.3, 1.65, 3.4], [1.2, 1.75, 4.0], [0.8, 1.95, 4.8]],
      look: [[-0.3, 1.4, -3.2], [-0.6, 1.4, -3.3], [-1.1, 1.4, -3.5], [-0.8, 1.45, -3.1], [-0.5, 1.55, -2.9]],
      fov: [38, 34, 32, 36, 40], focus: [8.2, 7.3, 6.5, 7.1, 7.8], K: [60, 58, 56, 54, 50], pace: 'push', band: 0.05 },
    { name: 'street: the handle comes off; already fading; he walks on', from: CUT.s5, to: CUT.s6, in: 'cut', mood: MORNING, shadow: 16,
      T: [CUT.s5, W.off + 0.4, W.fading - 0.4, W.kept + 0.4, CUT.s6],
      pos: [[0.9, 1.7, 5.4], [0.8, 1.7, 4.4], [0.5, 1.65, 3.4], [0.4, 1.65, 2.8], [0.4, 1.65, 2.6]],
      look: [[0.9, 1.4, -2.5], [0.8, 1.4, -2.3], [0.5, 1.4, -1.8], [0.5, 1.4, -1.5], [0.5, 1.4, -1.4]],
      fov: [42, 38, 36, 34, 34], focus: [7.9, 6.7, 5.2, 4.3, 4.0], K: [60, 58, 56, 54, 54], pace: 'push', band: 0.05 },
    { name: 'street, 1855: no handle', from: CUT.s10, to: CUT.end, in: 'flash', mood: DUSKY, shadow: 14,
      T: [CUT.s10, W.advice, CUT.end],
      pos: [[2.0, 1.5, 1.6], [1.2, 1.6, 3.0], [0.8, 1.65, 3.6]],
      look: [[0.8, 1.3, -2.4], [0.25, 1.25, -2.0], [0.15, 1.25, -1.9]],
      fov: [31, 32, 32], focus: [4.2, 5.1, 5.6], K: [64, 62, 60], pace: 'push', band: 0.05 },
  ];
  const labels = [
    ['CHOLERA', { at: P(0, 3.25, 0), from: W.cholera, to: CUT.s2 - 0.03, size: 0.055, icon: 'x', rim: '#ff6b5a' }],
    ['DR JOHN SNOW', { at: (t) => { const p = snow.rootAt(t); return [p.x, p.y + 2.05, p.z]; }, from: W.snow - 0.05, to: W.house, size: 0.05 }],
    ['BROAD STREET PUMP', { at: P(0, 3.6, 0), from: W.broad, to: CUT.s4 - 0.03, size: 0.05, icon: 'dot' }],
    ['8 SEPTEMBER 1854', { at: P(-0.2, 3.5, 0), from: W.nextDay, to: W.off + 0.6, size: 0.05 }],
    ['ALREADY FADING', { at: (t) => { const p = snow.rootAt(t); return [p.x, p.y + 2.2, p.z]; }, from: W.fading - 0.2, to: W.kept + 0.3, size: 0.05 }],
  ];
  const parts = { woman: [CUT.s1, CUT.s2], resident: [CUT.s3, CUT.s4], work: [CUT.s5, CUT.s6], vestry: null };
  return {
    g, cast, shots, labels,
    update(t) {
      for (const rr of cast.roles) {
        const span = parts[rr.name];
        rr.actor.g.visible = span === undefined ? true : span === null ? t < CUT.s2 || between(t, CUT.s5, CUT.s6) : between(t, span[0], span[1]);
      }
      sp.visible = between(t, CUT.s5, CUT.s6);
      glassP.visible = between(t, CUT.s3, CUT.s4);
      list.visible = t >= CUT.s3 && t < CUT.s6;
      const dusk = t >= CUT.s10;
      lit.forEach((m) => { m.visible = dusk; });
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
