// 015 place: AN OFFICE FLOOR INSIDE THE TOWER, August 1978. Open-plan desks; along the window wall a steel brace runs
// up through a plywood enclosure built round one of its joints.
// Two visits (the time jumps between them, so they are joined by a cut):
//   s5  29.08-33.16  night: "So every night, after the offices emptied, welders climbed inside the tower." The floor is
//                    empty; a welder works inside the box in a shower of sparks, a carpenter nails up the next box, a
//                    second welder walks in from the lifts with his helmet up
//   s6  33.16-35.60  the next morning: "Tenants were told only that the bracing was being strengthened." The box is
//                    closed with a notice on it; a tenant with a coffee reads it and shrugs; another types
// Local space: floor y = 0, window wall at z = -3.0, side walls x = -5 and +5 (lift lobby door on the right), open
// toward +z. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, steel, metal, glow, canvasTex } from '@kit/toy/mat.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { M, G, at, rbox, cyl, lathe, rng, scatter } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { sparks, smoke, glint } from '@kit/toy/fx.js';
import { makeStickman, makeCast } from '@kit/actor';
import { shell, skylineTex } from '../room.js';
import { plywoodBox, cageLamp, weldingMachine, gasBottles, cable, noticeCard, coffeeCup, torch } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const between = (t, a, b) => t >= a && t < b;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const NIGHT_ROOM = {
  ...MOOD.NIGHT, sunDir: dir(18, 52), sun: '#d6e0ff', sunI: 1.6,
  top: '#1a2440', hor: '#3a4a70', gnd: '#141822', glow: 0.3, disc: 0, envI: 0.75,
  haze: '#1a2034', hazeD: 0.016, charTint: '#e6ecff', charShadow: [0.62, 0.64, 0.8], bloom: 1.0, exposure: 1.06, sat: 1.06,
};
const DAY_ROOM = {
  ...MOOD.ROOM, sunDir: dir(20, 50), sun: '#fff6ea', sunI: 2.4,
  top: '#a9b8d0', hor: '#eee8dc', gnd: '#57524c', glow: 0.8, disc: 0, envI: 1.0,
  haze: '#d8d6d2', hazeD: 0.01, charTint: '#fffaf0', charShadow: [0.8, 0.8, 0.86], bloom: 0.45, exposure: 0.64, sat: 1.1,
};
const BOX = { x: 0, z: -2.42, w: 1.9, h: 2.25, d: 1.15 };
const JOINT = [0.05, 1.25, -2.05];
export const WELD_T = []; // the arc strikes (the sound follows them)
for (let t = CUT.s5 + 0.1; t < CUT.s6 - 0.1; t += 0.32) WELD_T.push(+(t + hash(t) * 0.12).toFixed(2));
export const NAIL_T = [CUT.s5 + 0.35, CUT.s5 + 0.75, CUT.s5 + 1.15, W.emptied + 0.1, W.emptied + 0.5];

function deskUnit(seed = 1, { typewriter = false, lamp = true } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const top = paint('#c9b48a', { roughness: 0.35, clearcoat: 0.4 }), leg = metal('#8a9098', 0.3);
  g.add(M(rbox(1.5, 0.04, 0.8, 0.01), top, { at: [0, 0.74, 0] }));
  g.add(M(rbox(0.42, 0.68, 0.74, 0.02), paint('#6f7a86', { roughness: 0.4 }), { at: [0.5, 0.36, 0] }));
  for (let i = 0; i < 3; i++) g.add(at(F.pull(0.1), 0.5, 0.18 + i * 0.2, 0.375));
  for (const [x, z] of [[-0.7, -0.36], [-0.7, 0.36]]) g.add(M(cyl(0.02, 0.72, 8), leg, { at: [x, 0.36, z] }));
  g.add(M(rbox(1.4, 0.4, 0.02, 0.01), paint('#6f7a86', { roughness: 0.4 }), { at: [0, 0.5, -0.38] }));
  if (typewriter) g.add(at(F.typewriter({ seed }), -0.2, 0.76, -0.05, 0.05));
  else g.add(at(F.paperStack({ w: 0.28, d: 0.36, h: 0.06 + r() * 0.08, seed }), -0.25, 0.76, 0.0, (r() - 0.5) * 0.4));
  g.add(at(F.telephone(), 0.45, 0.76, -0.2, -0.4));
  if (lamp) {
    const l = G(M(cyl(0.08, 0.03, 14), paint('#2a2a33'), { at: [0, 0.015, 0] }), M(cyl(0.012, 0.4, 8), steel(0.3), { at: [0, 0.2, 0] }), M(cyl(0.05, 0.12, 14, 0.09), paint('#e2622c', { roughness: 0.3 }), { at: [0.05, 0.42, 0], rot: [0, 0, 0.6] }));
    g.add(at(l, -0.6, 0.76, -0.25));
  }
  const ch = F.swivelChair({ seat: 0.48, pad: ['#2f6fb0', '#c44140', '#2f8a4c'][seed % 3] });
  at(ch, -0.05 + (r() - 0.5) * 0.3, 0, 0.75, Math.PI + (r() - 0.5) * 0.7);
  g.add(ch);
  return g;
}

export function buildFloor() {
  const g = new THREE.Group(), timed = [];
  const carpet = canvasTex(256, 256, (c, w, h) => { const r = rng(3); c.fillStyle = '#6f6a7a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '40,30,50' : '200,190,210'},0.08)`; c.fillRect(r() * w, r() * h, 2, 2); } c.strokeStyle = 'rgba(30,24,40,0.25)'; c.lineWidth = 2; c.strokeRect(0, 0, w, h); });
  const { g: room } = shell({ x0: -5, x1: 5, zb: -3.0, zf: 6, h: 2.9, wall: '#d6d0c2', ribbon: { y0: 0.85, y1: 2.5 }, night: true, floor: mapped(carpet, 0.9), door: { z0: 0.4, z1: 1.6, h: 2.2 }, seed: 7 });
  room.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  g.add(room);
  const daySky = M(new THREE.PlaneGeometry(140, 70), new THREE.MeshBasicMaterial({ map: skylineTex({ night: false, seed: 7 }), fog: false }), { at: [0, 9.7, -42.9], cast: false, receive: false });
  daySky.material.color.setScalar(1.1);
  g.add(daySky);
  const nightSky = room.children.find((o) => o.material?.map && o.geometry?.parameters?.width === 140);

  // ---- the brace and its enclosure ----
  const B0 = new THREE.Vector3(-1.9, 0, -2.05), B1 = new THREE.Vector3(2.0, 2.9, -2.05), d = B1.clone().sub(B0);
  const brace = new THREE.Group();
  const primer = paint('#7a5446', { roughness: 0.5, clearcoat: 0.2 });
  brace.add(M(new THREE.BoxGeometry(0.34, d.length(), 0.05), primer), M(new THREE.BoxGeometry(0.34, d.length(), 0.05), primer, { at: [0, 0, 0.3] }), M(new THREE.BoxGeometry(0.03, d.length(), 0.3), primer, { at: [0, 0, 0.15] }));
  brace.position.copy(B0).add(B1).multiplyScalar(0.5).add(new THREE.Vector3(0, 0, -0.15));
  brace.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  g.add(brace);
  const box = plywoodBox({ w: BOX.w, h: BOX.h, d: BOX.d, open: true });
  at(box, BOX.x, 0, BOX.z);
  g.add(box);
  const note = noticeCard();
  note.position.set(BOX.x + 0.2, 1.35, BOX.z + BOX.d / 2 + 0.03);
  g.add(note);
  // a second box along the wall, half built (the carpenter's)
  const box2 = plywoodBox({ w: 1.6, h: 2.1, d: 1.0, open: true });
  at(box2, -3.7, 0, -2.45);
  g.add(box2);
  const sheet = M(rbox(1.2, 2.0, 0.03, 0.01), mapped(F.woodTex('#c9a26a', 9), 0.8), { at: [-2.55, 1.0, -1.6], rot: [0, 0.4, 0.08] });
  g.add(sheet);
  // gear: welding machine, cables, gas bottles, work lamps, a stepladder, sheetrock leaning on the wall
  const gear = new THREE.Group();
  gear.add(at(weldingMachine(), 1.6, 0, -1.3, -0.5), at(gasBottles(), 2.4, 0, -2.5, 0.2), cable([1.5, 0, -1.1], [0.3, 0, -1.9], 0.025), cable([1.7, 0, -1.2], [-0.2, 0, -1.95], 0.02, '#c44140', 3));
  const lampA = cageLamp(1.9), lampB = cageLamp(1.7);
  gear.add(at(lampA, 1.7, 0, -1.55, Math.PI + 1.0), at(lampB, -1.55, 0, -1.5, Math.PI - 1.0));
  const step = new THREE.Group();
  for (const s of [-1, 1]) step.add(M(rbox(0.05, 1.6, 0.05, 0.01), paint('#e2a52c'), { at: [s * 0.25, 0.78, 0], rot: [s * 0.0, 0, 0] }));
  for (let i = 0; i < 4; i++) step.add(M(rbox(0.5, 0.03, 0.12, 0.01), paint('#e2a52c'), { at: [0, 0.3 + i * 0.36, 0.03] }));
  gear.add(at(step, -2.0, 0, -0.4, 0.5));
  g.add(gear);
  const torchProp = torch();
  g.add(torchProp);

  // ---- desks, cabinets, the clock, plants, a water cooler ----
  [[-3.3, 0.7, 1, true], [-1.1, 0.9, 2, false], [2.9, 0.8, 3, true], [-2.6, 3.0, 4, false], [0.2, 3.2, 5, true], [2.8, 3.1, 6, false]].forEach(([x, z, s, tw]) => g.add(at(deskUnit(s, { typewriter: tw }), x, 0, z, (s % 2 ? 0.08 : -0.06))));
  for (let i = 0; i < 4; i++) g.add(at(F.filingCabinet({ seed: 10 + i, color: '#7a8a7a' }), -4.68, 0, -1.6 + i * 0.6, Math.PI / 2));
  const clock = F.wallClock(0.22);
  clock.position.set(4.98, 2.25, -1.4);
  clock.rotation.y = -Math.PI / 2;
  g.add(clock);
  const cooler = G(M(rbox(0.36, 1.0, 0.36, 0.03), paint('#e9e4d8', { roughness: 0.4 }), { at: [0, 0.5, 0] }), M(lathe([[0, 0], [0.15, 0], [0.16, 0.3], [0.08, 0.42], [0, 0.44]], 16), new THREE.MeshPhysicalMaterial({ color: '#8fc8e8', transparent: true, opacity: 0.55, roughness: 0.05 }), { at: [0, 1.0, 0] }));
  g.add(at(cooler, 4.5, 0, 2.6));
  for (const [x, z, s] of [[-4.4, 2.0, 2], [4.4, -2.5, 5]]) {
    const pl = G(M(lathe([[0, 0], [0.18, 0], [0.22, 0.45], [0, 0.45]], 16), paint('#e2d6bc', { roughness: 0.4 })));
    const pr = rng(s);
    for (let i = 0; i < 10; i++) pl.add(M(new THREE.IcosahedronGeometry(0.18 + pr() * 0.08, 0), matte(['#4f7a3c', '#6a8f45'][i % 2], 0.8), { at: [(pr() - 0.5) * 0.4, 0.65 + pr() * 0.9, (pr() - 0.5) * 0.4] }));
    g.add(at(pl, x, 0, z));
  }
  g.add(at(F.coatStand({ coat: '#8a5a34' }), 4.3, 0, 0.0));
  // a calendar for the month
  const cal = F.card(canvasTex(256, 360, (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f6fb0'; c.fillRect(0, 0, w, 100); c.fillStyle = '#f6efdc'; c.font = '800 54px Poppins, sans-serif'; c.textAlign = 'center'; c.fillText('AUG', w / 2, 60); c.font = '800 26px Poppins, sans-serif'; c.fillText('1978', w / 2, 90); c.fillStyle = '#3b3542'; for (let k = 0; k < 31; k++) c.fillRect(20 + (k % 7) * 32, 120 + Math.floor(k / 7) * 46, 22, 30); }), 0.36, 0.5);
  at(cal, 4.98, 1.7, -0.6, -Math.PI / 2);
  g.add(cal);

  // ---- lights: the arc inside the box, the work lamps ----
  const arc = new THREE.PointLight('#ff9a4a', 0, 6, 2);
  arc.position.set(JOINT[0], JOINT[1], JOINT[2] - 0.15);
  const work = new THREE.PointLight('#fff0d0', 2.2, 7, 2);
  work.position.set(1.6, 1.95, -1.3);
  const work2 = new THREE.PointLight('#fff0d0', 1.6, 6, 2);
  work2.position.set(-1.45, 1.75, -1.25);
  g.add(arc, work, work2);
  const flare = M(new THREE.SphereGeometry(0.06, 10, 8), glow('#cfe6ff', 6), { at: [JOINT[0], JOINT[1], JOINT[2] - 0.02], cast: false });
  g.add(flare);

  // ---- people ----
  const cast = makeCast(g);
  const add = (n, look, o) => cast.add(n, makeStickman(look), o);
  const W1 = add('welder', { costume: { kind: 'overalls', denim: '#4a5a6a', shirt: '#c9b98a', kerchief: '#c44140' }, hat: 'welder', hatOpt: { down: true }, hairColor: '#3a2a20', gloves: '#c9a26a' }, { at: [0.05, 0, -2.7], yaw: 0, face: 'stern' });
  cast.attach(torchProp, -10, W1.actor.sockets.handR, { pos: [0, 0, 0.03], rot: [1.4, 0, 0] });
  W1.at(-10).reach([JOINT[0] - 0.05, JOINT[1], JOINT[2] - 0.12], { hand: 'R', hold: 1e4, in: 0.01 });
  W1.at(-10).reach([JOINT[0] + 0.25, JOINT[1] + 0.1, JOINT[2] - 0.12], { hand: 'L', hold: 1e4, in: 0.01 });
  W1.at(-10).lookAt(JOINT);
  const W2 = add('welder2', { costume: { kind: 'overalls', denim: '#7a4a2a', shirt: '#e9d9b8', kerchief: '#2f6fb0' }, hat: 'welder', hatOpt: { color: '#3a5a8a' }, hairColor: '#2b2420', moustache: true }, { at: [4.4, 0, 1.0], yaw: -Math.PI / 2, face: 'stern' });
  const tb = G(M(rbox(0.5, 0.22, 0.22, 0.02), paint('#c44140', { roughness: 0.35 })), M(rbox(0.3, 0.04, 0.04, 0.01), steel(0.3), { at: [0, 0.16, 0] }));
  g.add(tb);
  cast.attach(tb, -10, W2.actor.sockets.handR, { pos: [0, -0.14, 0] });
  W2.at(-10).carry({ hand: 'R', carry: [0.45, -0.85, 0.1] });
  W2.at(CUT.s5).walkTo([1.05, 0, -0.05], { speed: 1.5, yaw: 0.5 });
  W2.at(W.climbed - 0.1).lookAt([-0.6, 1.6, 3.6], { dur: 1.3 }).face('calm');
  W2.at(W.climbed).nod(2);
  const carp = add('carpenter', { costume: { kind: 'plain', color: '#2f8a4c', button: '#f4efe2' }, hat: 'cap', hatOpt: { color: '#e2a52c', band: '#8a5a2a' }, hairColor: '#7a4a2a' }, { at: [-2.85, 0, -1.25], yaw: -2.0, face: 'stern' });
  const ham = G(M(cyl(0.014, 0.3, 8), matte('#a8794a', 0.8), { at: [0, 0.1, 0] }), M(rbox(0.12, 0.06, 0.06, 0.012), steel(0.3), { at: [0, 0.26, 0] }));
  g.add(ham);
  cast.attach(ham, -10, carp.actor.sockets.handR, { pos: [0, 0, 0.02], rot: [1.25, 0, 0] });
  carp.at(CUT.s5 - 0.1).hammer([-2.95, 1.25, -1.95], { times: NAIL_T, hand: 'R', lift: 0.5 }).lookAt([-2.95, 1.2, -1.95]);
  carp.at(W.welders).lookAt([0.3, 1.6, 3], { dur: 0.9 });
  // the morning: two tenants
  const ten1 = add('tenant', { costume: { kind: 'plain', color: '#c44140', button: '#f4efe2' }, hair: 'bun', hairColor: '#5b3a26', glasses: true }, { at: [1.6, 0, 0.4], yaw: -2.6, face: 'calm' });
  const cup = coffeeCup();
  g.add(cup);
  cast.attach(cup, -10, ten1.actor.sockets.handR, { pos: [0, 0.02, 0.03] });
  ten1.at(-10).carry({ hand: 'R', carry: [0.4, -0.25, 0.5] });
  ten1.at(CUT.s6 - 0.3).walkTo([0.85, 0, -1.15], { speed: 1.45, yaw: Math.PI + 0.15 });
  ten1.at(W.only - 0.4).lookAt([BOX.x + 0.2, 1.4, BOX.z + 0.6], { dur: 1.3 });
  ten1.at(W.bracing - 0.1).turnTo(0.75, { dur: 0.45 });
  ten1.at(W.bracing + 0.4).lookAt([2.6, 1.6, 2.6], { dur: 1.6 });
  ten1.at(W.strengthened - 0.45).shrug(1.0).face('smug');
  const ten2 = add('tenant2', { costume: { kind: 'suit', jacket: '#5c6a48', tie: '#f0b83a' }, hair: 'side', hairColor: '#2b2420' }, { at: [2.85, 0, 1.6], yaw: Math.PI, face: 'calm' });
  ten2.at(-10).sit({ seat: 0.48 });
  ten2.at(CUT.s6).write([2.65, 0.78, 0.85], { hand: 'R', dur: 1.6 });
  ten2.at(W.bracing).lookAt(ten1, { dur: 1.6 }).nod(2);

  // ---- sparks, smoke, glints ----
  const sp = sparks();
  g.add(sp.g);
  WELD_T.forEach((wt, i) => sp.burst(wt, [JOINT[0], JOINT[1] - 0.03, JOINT[2] + 0.02], { count: 16, speed: 3.6, life: 0.6, streak: 0.04, width: 0.012, dir: [0.1, 0.2, 1], cone: 0.75, gravity: 9, seed: 50 + i }));
  const fume = smoke({ at: [JOINT[0], JOINT[1] + 0.2, JOINT[2]], rate: 6, life: 2.2, rise: 0.4, drift: [0.05, 0.12], size: [0.15, 0.8], color: ['#cfd4dc', '#9aa0aa'], opacity: 0.25, seed: 4, from: CUT.s5 - 1, to: CUT.s6 - 0.2, soft: true });
  g.add(fume.g);
  const stars = glint([{ at: [JOINT[0], JOINT[1], JOINT[2] + 0.04], size: 0.7, t0: CUT.s5, every: 0.32, dur: 0.18, color: '#dff0ff' }]);
  g.add(stars.g);
  timed.push((t) => {
    const night = t < CUT.s6;
    // the arc flickers while he welds (a pure function of t)
    const f = night ? 0.55 + 0.45 * hash(Math.floor(t * 24)) : 0;
    arc.intensity = 7 * f;
    flare.visible = night && f > 0.25;
    flare.scale.setScalar(0.6 + f);
    sp.update(t); fume.update(t); stars.update(t);
    sp.g.visible = fume.g.visible = stars.g.visible = night; // nothing of the night welding shows in the morning
  });

  return {
    g, cast,
    shots: [
      // ONE flight: across the dark floor between the empty desks, past the welder walking in, to the sparks in the box
      { name: 'floor: every night, welders climbed inside the tower', from: CUT.s5, to: CUT.s6, in: 'flash', pace: 'push', mood: NIGHT_ROOM, shadow: 7, hazeD: 0.016, band: 0.035,
        T: [CUT.s5, W.offices, W.welders, W.climbed + 0.3, CUT.s6],
        pos: [[-2.6, 1.9, 4.6], [-1.6, 1.85, 4.0], [-0.3, 1.75, 3.6], [0.3, 1.72, 3.3], [0.45, 1.7, 3.2]],
        look: [[0.0, 1.35, -2.4], [0.2, 1.3, -2.2], [0.5, 1.25, -1.4], [0.6, 1.22, -1.2], [0.6, 1.2, -1.2]],
        fov: [40, 40, 40, 40, 40], focus: [7.4, 6.5, 5.2, 4.6, 4.5], K: 55 },
      // ONE flight: the morning, from the notice to the tenant who shrugs
      { name: 'floor: tenants were told only that the bracing was being strengthened', from: CUT.s6, to: CUT.s7, in: 'cut', pace: 'push', mood: DAY_ROOM, shadow: 7, hazeD: 0.01, band: 0.035,
        T: [CUT.s6, W.only, W.bracing, W.strengthened, CUT.s7],
        pos: [[0.5, 1.5, 1.7], [0.5, 1.5, 1.55], [0.5, 1.5, 1.25], [0.5, 1.52, 0.95], [0.5, 1.52, 0.85]],
        look: [[0.35, 1.32, -1.85], [0.42, 1.3, -1.65], [0.55, 1.3, -1.4], [0.62, 1.3, -1.2], [0.62, 1.3, -1.15]],
        fov: [38, 38, 42, 46, 46], focus: [3.6, 3.4, 3.0, 2.7, 2.6], K: 50 },
    ],
    labels: [
      ['8 PM TO 4 AM', { at: [-0.9, 2.45, -2.2], from: W.everyNight - 0.05, to: W.welders - 0.2, size: 0.045 }],
      ['TOLD: "STRENGTHENING"', { at: [BOX.x + 0.2, 1.7, BOX.z + 0.6], from: W.only, to: CUT.s7 - 0.05, size: 0.04 }],
    ],
    update(t) {
      const night = t < CUT.s6;
      if (nightSky) nightSky.visible = night;
      daySky.visible = !night;
      box.userData.flap.visible = note.visible = !night;
      gear.visible = night;
      const show = { welder: night, welder2: night, carpenter: night, tenant: !night, tenant2: !night };
      for (const r of cast.roles) r.actor.g.visible = !!show[r.name];
      torchProp.visible = night; tb.visible = night; ham.visible = night; cup.visible = !night;
      // the clock: about 9 pm at night, about 9 am in the morning
      const mins = 9 * 60 + 4 + (night ? (t - CUT.s5) : (t - CUT.s6)) / 60, hands = clock.userData.hands;
      hands.m.rotation.z = -((mins % 60) / 60) * Math.PI * 2;
      hands.h.rotation.z = -((mins / 60) / 12) * Math.PI * 2;
      hands.s.rotation.z = -((t % 60) / 60) * Math.PI * 2;
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
