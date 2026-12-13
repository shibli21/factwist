// 102 place: the mayor's office in Köpenick town hall: warm red walls, a green desk lamp, the Kaiser's portrait.
// Three flights at three times:
//   flight 1, THE HOOK (CUT.hook): "This captain is arresting a mayor. But he isn't a captain." Frame 1 is the act: the
//     captain roaring and pointing at the sweating mayor, hands half up, two bayonets behind; on "isn't a captain" a
//     crash in to the price tag dangling from his coat: SECOND-HAND.
//   flight 3 (CUT.phone): "And if one phone call reaches Berlin, he's finished." A telephoto close-up of the desk
//     telephone with its BERLIN tag, rattling as it rings; the focus racks up to the captain behind it, sweating.
//   flight 9 (CUT.mayor): "The mayor demanded a warrant. Voigt pointed at the bayonets. 'These are my authority.'"
//     From the front right: the mayor points, angry; the captain jerks a thumb back at the bayonets over his
//     soldiers' shoulders and says the line to the lens; the mayor goes pale.
//
// Local space: floor y = 0; the desk at the origin (top 0.85); the back wall at z = -2.8; the captain at the desk's
// left end, turned to the lens, his two soldiers behind him; the mayor behind the desk.
import * as THREE from 'three';
import { paint, matte, mapped, metal, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { M, G, at, rbox, cyl, signTex } from '@kit/toy/parts.js';
import { spring } from '@kit/toy/car.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { LOOK, soldierLook, rifle, dressCaptain, priceTag, inked, signBoard } from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const MAYOR = { ...sunAt(MOOD.R_ROOM, 25, 44), sunI: 2.3, sat: 1.3 };
const TOP = 0.85, BZ = -2.8;

function damaskTex() {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#a83a2c'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,210,150,0.12)';
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 128 + (j % 2 ? 64 : 0), y = j * 128 + 64; c.beginPath(); c.ellipse(x, y, 26, 44, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(x, y - 52, 10, 14, 0, 0, 7); c.fill(); }
  }, { repeat: [4, 2] });
}
function kaiserTex() {
  return canvasTex(512, 640, (c, w, h) => {
    c.fillStyle = '#2a4a3a'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#24407e'; c.beginPath(); c.ellipse(w / 2, h * 0.95, w * 0.42, h * 0.36, 0, 0, 7); c.fill();
    c.fillStyle = '#c8262e'; c.fillRect(w / 2 - 70, h * 0.6, 140, 30);
    for (let i = 0; i < 5; i++) { c.fillStyle = '#f2c14a'; c.beginPath(); c.arc(w / 2 - 90 + i * 45, h * 0.75, 12, 0, 7); c.fill(); }
    c.fillStyle = '#fbf6ec'; c.beginPath(); c.arc(w / 2, h * 0.42, 110, 0, 7); c.fill();
    c.strokeStyle = '#1e1a24'; c.lineWidth = 10; c.stroke();
    c.fillStyle = '#17151b'; c.beginPath(); c.arc(w / 2, h * 0.36, 118, Math.PI, 0); c.fill();
    c.fillStyle = '#f2c14a'; c.beginPath(); c.moveTo(w / 2 - 16, h * 0.36 - 116); c.lineTo(w / 2, h * 0.36 - 190); c.lineTo(w / 2 + 16, h * 0.36 - 116); c.fill();
    c.strokeStyle = '#1e1a24'; c.lineWidth = 14; c.lineCap = 'round';
    c.beginPath(); c.moveTo(w / 2 - 6, h * 0.47); c.quadraticCurveTo(w / 2 - 60, h * 0.5, w / 2 - 80, h * 0.4); c.stroke();
    c.beginPath(); c.moveTo(w / 2 + 6, h * 0.47); c.quadraticCurveTo(w / 2 + 60, h * 0.5, w / 2 + 80, h * 0.4); c.stroke();
    c.lineWidth = 9; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w / 2 + s * 30, h * 0.41); c.lineTo(w / 2 + s * 55, h * 0.4); c.stroke(); }
  });
}

export function buildMayor() {
  const g = new THREE.Group();
  // ---- the room ----
  const wall = mapped(damaskTex(), 0.85);
  g.add(M(new THREE.PlaneGeometry(12, 10), mapped(F.parquetTex('#8a4a22', 7), 0.5), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(12, 4), wall, { at: [0, 2, BZ] }));
  g.add(M(new THREE.PlaneGeometry(9, 4), wall, { at: [-3.6, 2, 1.0], rot: [0, Math.PI / 2, 0] }));
  g.add(M(new THREE.PlaneGeometry(9, 4), wall, { at: [3.6, 2, 1.0], rot: [0, -Math.PI / 2, 0] }));
  g.add(M(new THREE.PlaneGeometry(12, 1.0), F.wood('#5a2a1a', 3), { at: [0, 0.5, BZ + 0.01] }));
  g.add(M(new THREE.PlaneGeometry(12, 10), matte('#f2e0c0'), { at: [0, 4, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  // the Kaiser in a gilt frame, flags either side, the town's coat of arms
  const portrait = F.framed(1.1, 1.4, (c, w, h) => c.drawImage(kaiserTex().image, 0, 0, w, h), { gilt: true, seed: 5 });
  at(portrait, 0.35, 2.35, BZ + 0.03); g.add(portrait);
  for (const [x, cols] of [[-0.8, ['#151318', '#f4f2ea', '#d22a2e']], [1.5, ['#151318', '#f4f2ea']]]) {
    g.add(inked(M(cyl(0.025, 2.6, 8), brass(0.2), { at: [x, 1.3, BZ + 0.25], rot: [0.12, 0, x < 0 ? -0.15 : 0.15] }), 0.005));
    const tex = canvasTex(128, 256, (c, w, h) => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect((i * w) / cols.length, 0, w / cols.length + 1, h); }));
    const fl = M(new THREE.PlaneGeometry(0.45, 0.9), matte('#ffffff', 0.8, { map: tex, side: THREE.DoubleSide }), { at: [x + (x < 0 ? -0.25 : 0.25), 2.05, BZ + 0.22], rot: [0, 0, x < 0 ? -0.15 : 0.15] });
    fl.userData.floats = true; // (hung from its pole)
    g.add(fl);
  }
  const win = F.sashWindow({ w: 1.3, sill: 0.9, top: 3.0, blind: 2.7, wall: 0.24, color: '#efe0c0', curtain: '#2f7a4a' });
  at(win, 2.6, 0, BZ); g.add(win);
  const sky = M(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#9ccaf0', fog: false }), { at: [2.6, 2, BZ - 0.8], cast: false });
  sky.userData.floats = true;
  g.add(sky);
  const bc = F.bookcase({ w: 1.4, h: 2.3, seed: 6 }); at(bc, -2.3, 0, BZ + 0.2); g.add(bc);
  const globe = F.globe(); at(globe, -3.0, 0, -1.0); g.add(globe);
  const cs = F.coatStand({ coat: '#2b2a38', scarf: '#7a2030', hat: '#17151b' }); at(cs, 3.0, 0, -1.4); g.add(cs);
  const fc = F.filingCabinet({ color: '#5a3a2a', seed: 4 }); at(fc, -3.2, 0, BZ + 0.5, 0.4); g.add(fc);
  const rug = F.rug(4, 3, { seed: 2, field: '#2a4a3a', border: '#a83a2c' }); at(rug, 0, 0, 0.3); g.add(rug);
  const pend = F.pendant({ drop: 0.9, lit: true }); at(pend, 0, 4, 0.2); g.add(pend);
  const warm = new THREE.PointLight('#ffcf8a', 16, 8, 1.8); warm.position.set(0, 3.0, 0.6); g.add(warm);
  const rad = F.radiator({ color: '#c9b48a' }); at(rad, -1.2, 0, BZ + 0.1); g.add(rad);
  // ---- the desk and what is on it: the green lamp, a telephone, papers, an inkwell, a stamp, the chain of office ----
  const desk = F.desk({ w: 1.7, d: 0.85, h: TOP, base: '#5a2a1a', leather: '#2f5a3b', seed: 9 });
  g.add(desk);
  const lamp = F.bankersLamp({ green: '#0f8048', lit: true }); at(lamp, 0.55, TOP, -0.2, -0.3); g.add(lamp);
  const lampL = new THREE.PointLight('#a8ff9a', 5, 3, 2); lampL.position.set(0.55, TOP + 0.35, -0.05); g.add(lampL);
  const PHONE = [-0.3, TOP, 0.3];
  const phone = new THREE.Group(); phone.add(F.telephone()); at(phone, PHONE[0], PHONE[1], PHONE[2], 0.5); g.add(phone);
  const phoneTag = M(new THREE.PlaneGeometry(0.13, 0.065), new THREE.MeshStandardMaterial({ map: signTex(['BERLIN'], { w: 256, h: 128, bg: '#fff4dc', fg: '#b5262c', border: '#b5262c' }), roughness: 0.6, side: THREE.DoubleSide }), { at: [0.0, 0.035, 0.105], rot: [-0.5, 0, 0], cast: false });
  phone.add(phoneTag); // a paper tag tucked under the receiver's cradle: the line to Berlin
  const papers = F.paperStack({ seed: 7, h: 0.08 }); at(papers, 0.05, TOP, 0.05, 0.1); g.add(papers);
  const ink = F.inkwell(); at(ink, -0.2, TOP, -0.28); g.add(ink);
  const stamp = F.rubberStamp({ w: 0.1, d: 0.07 }); at(stamp, 0.3, TOP, 0.22); g.add(stamp);
  const chain = new THREE.Group();
  for (let i = 0; i < 14; i++) { const a = (i / 13) * Math.PI; chain.add(M(new THREE.TorusGeometry(0.018, 0.005, 6, 10), brass(0.15), { at: [Math.cos(a) * 0.16, 0.006, Math.sin(a) * 0.12], rot: [Math.PI / 2, 0, a] })); }
  chain.add(M(cyl(0.045, 0.01, 18), brass(0.15), { at: [0, 0.006, -0.03] }));
  at(chain, -0.15, TOP, 0.2); g.add(chain);
  const plate = signBoard(['MAYOR'], 0.36, 0.09, { bg: '#f3e2b8', fg: '#2a1e18', border: '#b8862c' }); plate.rotation.x = -0.35; at(plate, 0.05, TOP + 0.06, 0.36); g.add(plate);

  // ---- the people ----
  const cast = makeCast(g, { ground: () => 0 });
  const mayor = cast.add('mayor', makeStickman(LOOK.mayor), { at: [0.0, 0, -0.85], yaw: -0.4, face: 'worried' });
  const voigt = cast.add('voigt', makeStickman(LOOK.voigt), { at: [-1.15, 0, -0.45], yaw: 0.6, face: 'angry' });
  dressCaptain(cast, voigt, g);
  // the price tag he forgot to take off, on a string from a coat button: it swings when he jerks (a spring from a fixed
  // start, so any frame can be drawn alone)
  const tag = priceTag(['SECOND-', 'HAND']);
  tag.scale.setScalar(1.25);
  g.add(tag);
  cast.attach(tag, -100, voigt.actor.sockets.body, { pos: [0.07, 0.36, 0.205], rot: [Math.PI, 0, 0] });
  const kick = (t) => (t > -0.55 && t < -0.45) || (t > W.hookBut - 0.05 && t < W.hookBut + 0.05) ? 0.9 : 0;
  const guards = [[-2.3, -1.45], [-0.75, -1.75]].map(([x, z], i) => {
    const s = cast.add('g' + i, makeStickman(soldierLook(i + 2)), { at: [x, 0, z], yaw: 0.45, face: 'stern' });
    const rf = rifle({ seed: i }); g.add(rf);
    cast.attach(rf, -10, s.actor.sockets.body, { pos: [-0.12, -0.33, -0.26], rot: [0.12, 0, 0.3] });
    return s;
  });
  // 1. the hook: he roars and points at the mayor, who has his hands half up and sweats
  voigt.at(-1.5).point([0.0, 1.05, -0.85], { hand: 'L', hold: 4.2 }).lookAt([0.9, 1.5, 1.6], { dur: 4.2 }).face('angry'); // (roaring half to the lens, so his face shows)
  voigt.at(-0.5).says(2.2);
  mayor.at(-1.5).handsUp(4.6, { face: 'worried', high: 0.35 }).lookAt([0.7, 1.5, 2.6], { dur: 4.6 }); // terrified, to the lens, so his face reads in frame 1
  mayor.at(-0.2).gag('sweat', { dur: 1.5 });
  mayor.at(W.hookBut).gag('sweat', { dur: 1.0 });
  guards.forEach((s, i) => s.at(-1).face('angry'));
  // 3. the phone rings: he stares at it, sweats on "finished", looks to the lens
  voigt.at(W.phone - 0.2).lookAt([PHONE[0], PHONE[1] + 0.08, PHONE[2]], { dur: W.finished - W.phone - 0.1 }).face('worried');
  voigt.at(W.finished - 0.1).gag('sweat', { dur: 1.0 }).face('shock');
  voigt.at(W.finished + 0.1).lookAt([1.2, 1.4, 3.6], { dur: 0.6 });
  // 9. the warrant and the bayonets
  voigt.at(CUT.mayor - 1).face('stern').lookAt([0.4, 1.5, 2.5], { dur: W.pointed - CUT.mayor + 0.9 });
  mayor.at(CUT.mayor - 1).face('calm');
  mayor.at(W.demanded - 0.2).point([-1.1, 1.25, -0.45], { hand: 'R', hold: 1.6 }).face('angry').says(W.warrant + 0.3 - W.demanded).gag('anger', { dur: 1.5 });
  mayor.at(W.authority - 0.1).face('worried').gag('pale', { dur: 1.6 }).gag('sweat', { dur: 0.9 });
  const TIPS = [-2.55, 2.0, -1.65]; // about where the two bayonet tips stand, over the soldiers' right shoulders
  voigt.at(W.pointed - 0.1).point(TIPS, { hand: 'R', hold: 1.6 }).lookAt([0.7, 1.7, 3.0], { dur: 1.0 });
  voigt.at(W.these - 0.15).lookAt([0.35, 1.6, 2.5], { dur: 2 }).face('smug').says(W.authority + 0.4 - W.these);
  guards.forEach((s, i) => s.at(W.bayonets + i * 0.1).face('angry'));

  const TAG = [-0.93, 0.85, -0.29]; // where the tag hangs in the hook (on his coat front)
  const shots = [
    // 1. THE HOOK: big and close on the arrest from the first frame, a slow push; a crash in to the tag on "isn't a captain"
    { name: 'mayor: this captain is arresting a mayor, but he isn\'t a captain', from: CUT.hook, to: CUT.cell, in: 'cut', mood: MAYOR, shadow: 8, hazeD: 0.005, tight: true,
      T: [CUT.hook, W.mayorHook, W.hookBut, W.captainNot - 0.18, W.captainNot, CUT.cell],
      pos: [[1.06, 1.66, 3.06], [0.8, 1.56, 2.65], [0.55, 1.46, 2.23], [-0.557, 1.028, 0.42], [-0.68, 0.98, 0.22], [-0.71, 0.968, 0.17]],
      look: [[-0.55, 1.15, -0.6], [-0.78, 1.0, -0.42], TAG, TAG, TAG, TAG],
      fov: [52, 50, 48, 40, 38, 38], focus: [4.3, 3.9, 3.4, 0.75, 0.55, 0.5], K: [50, 60, 70, 60, 50, 50], band: 0.05, pace: 'push' },
    // 3. THE THREAT: a telephoto close-up of the ringing BERLIN telephone; the focus racks up to the captain on "finished"
    { name: 'mayor: if one phone call reaches Berlin, he is finished', from: CUT.phone, to: CUT.police, in: 'dissolve', mood: MAYOR, shadow: 8, hazeD: 0.005, tight: true,
      T: [CUT.phone, W.phone, W.finished, CUT.police],
      pos: [[1.25, 1.27, 2.08], [1.18, 1.26, 2.0], [1.1, 1.25, 1.9], [1.09, 1.25, 1.89]],
      look: [[-0.72, 1.13, -0.08], [-0.72, 1.13, -0.08], [-0.72, 1.14, -0.08], [-0.72, 1.14, -0.08]],
      fov: [32, 32, 32, 32], focus: [2.3, 2.2, 3.2, 3.2], K: [120, 130, 120, 120], band: 0.03, pace: 'push' },
    // 9. the warrant, then the bayonets and the line: one push from the front right
    { name: 'mayor: the mayor demanded a warrant; these are my authority', from: CUT.mayor, to: CUT.post, in: 'dissolve', mood: MAYOR, shadow: 8, hazeD: 0.005,
      T: [CUT.mayor, W.warrant, W.bayonets, W.authority, CUT.post],
      pos: [[1.1, 1.75, 4.4], [0.95, 1.75, 3.95], [0.75, 1.74, 3.35], [0.45, 1.62, 2.6], [0.43, 1.61, 2.55]],
      look: [[-0.6, 1.4, -0.8], [-0.65, 1.45, -0.8], [-1.2, 1.65, -0.95], [-1.15, 1.45, -0.5], [-1.15, 1.45, -0.5]],
      fov: [50, 50, 50, 48, 48], focus: [5.0, 4.6, 4.8, 3.9, 3.85], K: [50, 60, 70, 100, 100], band: 0.04, pace: 'push' },
  ];
  function update(t) {
    // the telephone rings from "phone" to "finished": the whole set rattles and hops a little
    const ring = t > W.phone - 0.05 && t < W.finished + 0.3 ? Math.sin((t - W.phone) * 2 * Math.PI * 7) : 0;
    phone.rotation.z = 0.05 * ring; phone.position.y = PHONE[1] + 0.006 * Math.abs(ring);
    cast.update(t);
    tag.rotation.z += 0; // (the attached tag's own swing:)
    const sw = spring(kick, t, { f: 1.5, z: 0.12, t0: -1.2 });
    tag.rotateZ(sw * 0.3);
  }
  return { g, cast, shots, update };
}
