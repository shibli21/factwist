// 008 place: the SEWER, June 1902. A brick tunnel with a foul channel between two walkways, daylight falling down a
// manhole shaft, lanterns on the walls.
//   flight 3 (CUT.s3-s4)  a worker climbs down the shaft; the crews net rats and stack cages full of them
//                           (20,000+ in one day); a flood of rats runs past (not enough); the crews wade toward us
//                           through the filth, throw down their nets and strike
// The camera stays on the tunnel's axis at the Z1 end and pushes in along it (x slides about a metre): the shaft far left,
// the crews and their nets down the tunnel, the cages on the left walkway, the flood coming along the channel and the crews
// wading toward us all sit on the same line of the lens.
// Local space: the tunnel runs along z, walkways at y = 0 (x beyond +-1.1), the channel floor at y = -0.5, its water
// at y = -0.15. Cameras look mostly toward -z. Everything is a pure function of t. No rat is hurt on screen.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, ladder, signTex, rng } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { puffs, smoke } from '@kit/toy/fx.js';
import { makeRat, ratRun } from '@kit/toy/animals.js';
import { makeCast, makeStickman } from '@kit/actor';
import { WORKER, conicalHat, net, cage, sack, brickTex, lantern, handcart } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
// lamp-lit gloom: a cool shaft of daylight from straight above, warm lanterns, deep brown haze
export const SEWER_MOOD = {
  sunDir: dir(20, 78), sun: '#fff2d8', sunI: 3.4,
  top: '#6a5444', hor: '#8a6a52', gnd: '#3a2c26', glow: 0.4, disc: 0, envI: 1.2,
  haze: '#4a3a30', hazeD: 0.03, charTint: '#ffe8c8', charShadow: [0.66, 0.6, 0.62], bloom: 0.8, exposure: 1.5, sat: 1.12,
};
const HW = 2.5, WALK = 1.1, ARCH_Y = 1.8, CH_Y = -0.5, WATER = -0.15;
const SHAFT = [-1.85, 0]; // x, z of the manhole, above the left walkway
const Z0 = -42, Z1 = 14;

export function buildSewer() {
  const g = new THREE.Group();
  const timed = [];
  const len = Z1 - Z0, zc = (Z0 + Z1) / 2;
  // ---- the tunnel: walls, arch, walkways, channel, water ----
  const bt = brickTex('#8e5a42', 4, 8);
  bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(len / 2.2, 1);
  const wallM = new THREE.MeshStandardMaterial({ map: bt, roughness: 0.62 });
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(len, ARCH_Y + 0.6), wallM, { at: [s * HW, (ARCH_Y - 0.6) / 2, zc], rot: [0, -s * Math.PI / 2, 0] }));
  const at2 = brickTex('#8e5a42', 5, 8);
  at2.wrapS = at2.wrapT = THREE.RepeatWrapping; // the arch geometry carries the repeat in its uv
  const archMat = new THREE.MeshStandardMaterial({ map: at2, roughness: 0.62, side: THREE.DoubleSide });
  // the manhole's gap: where the arch is above the shaft (x from -1.23 to -2.47)
  g.add(M(archGeo(Z0, -0.62), archMat), M(archGeo(0.62, Z1), archMat), M(archGeo(-0.62, 0.62, [Math.acos(-1.21 / HW), Math.PI]), archMat));
  // arch ribs every 3 m: they give the long tunnel its depth
  for (let z = Z0 + 1; z < Z1; z += 3) g.add(M(new THREE.TorusGeometry(HW - 0.06, 0.1, 6, 28, Math.PI), matte('#6e4434', 0.8), { at: [0, ARCH_Y, z], cast: false }));
  for (const s of [-1, 1]) for (let z = Z0 + 1; z < Z1; z += 3) g.add(M(rbox(0.18, ARCH_Y + 0.5, 0.2, 0.02), matte('#6e4434', 0.8), { at: [s * (HW - 0.08), (ARCH_Y - 0.5) / 2, z], cast: false }));
  // walkways of stone flags, with a kerb
  const flags = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#7a6a5c'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(30,22,18,0.6)'; c.lineWidth = 4; for (let y = 0; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } const r = rng(3); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(40,30,24,${r() * 0.15})`; c.fillRect(r() * w, r() * h, 4 + r() * 10, 3 + r() * 6); } }, { repeat: [1, len / 2] });
  for (const s of [-1, 1]) {
    g.add(M(new THREE.BoxGeometry(HW - WALK, 0.6, len), mapped(flags, 0.75), { at: [s * (HW + WALK) / 2, -0.3, zc] }));
    g.add(M(new THREE.BoxGeometry(0.14, 0.08, len), matte('#9a8a7a', 0.6), { at: [s * (WALK + 0.07), 0.04, zc], cast: false }));
  }
  g.add(M(new THREE.PlaneGeometry(WALK * 2, len), matte('#3a3028', 0.9), { rot: [-Math.PI / 2, 0, 0], at: [0, CH_Y, zc], cast: false }));
  const water = M(new THREE.PlaneGeometry(WALK * 2, len), new THREE.MeshPhysicalMaterial({ color: '#4a5232', roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.6, transparent: true, opacity: 0.94 }), { rot: [-Math.PI / 2, 0, 0], at: [0, WATER, zc], cast: false });
  g.add(water);
  const mr = rng(9);
  for (let i = 0; i < 70; i++) g.add(M(new THREE.SphereGeometry(0.05 + mr() * 0.07, 8, 5), matte(['#3a3424', '#5a4a30', '#2e3020', '#6a5a3a'][i % 4], 0.9), { at: [(mr() - 0.5) * 2, WATER + 0.005, Z0 + mr() * len], scale: [1, 0.25, 1], cast: false }));
  // the far end: an iron grille in a darker arch
  const gr = new THREE.Group();
  gr.position.z = Z0 + 0.5;
  g.add(gr);
  gr.add(M(new THREE.PlaneGeometry(HW * 2, ARCH_Y + HW + 0.6), matte('#0e0a0a', 1), { at: [0, (ARCH_Y + HW - 0.6) / 2, -0.3], cast: false }));
  for (let i = -6; i <= 6; i++) gr.add(M(cyl(0.025, 3.6, 6), iron(0.5), { at: [i * 0.36, 1.2, 0] }));

  // ---- the manhole shaft above the left walkway: brick tube, iron rungs in the wall, daylight ----
  const sh = new THREE.Group();
  sh.position.set(SHAFT[0], 0, SHAFT[1]);
  g.add(sh);
  const sy = 3.9; // the shaft starts where the arch's gap is highest
  sh.add(M(new THREE.CylinderGeometry(0.64, 0.64, 4, 24, 1, true), new THREE.MeshStandardMaterial({ map: brickTex('#8e5a42', 7, 10), roughness: 0.7, side: THREE.BackSide }), { at: [0, sy + 2, 0] }));
  sh.add(M(new THREE.CircleGeometry(0.64, 24), glow('#fff3d8', 2.4), { at: [0, sy + 3.9, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  const rung = new THREE.TorusGeometry(0.17, 0.022, 6, 12, Math.PI);
  rung.applyMatrix4(new THREE.Matrix4().set(0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1)); // ends in the wall, the loop standing out of it
  for (let i = 0; i < 26; i++) sh.add(M(rung, iron(0.4), { at: [-HW - SHAFT[0] + 0.02, 0.3 + i * 0.3, 0] }));
  const pool = new THREE.PointLight('#fff0d0', 6, 6, 2);
  pool.position.set(0.3, 2.6, 0.3);
  sh.add(pool);

  // ---- lanterns on hooks, drain pipes, a plaque, the chalk tally ----
  const lamps = [];
  for (const [s, z] of [[1, 4.5], [-1, -3.5], [1, -9], [-1, -15], [1, -21], [-1, 9]]) {
    const hook = G(M(pipe([[0, 0, 0], [s * -0.3, 0.05, 0], [s * -0.32, -0.1, 0]], 0.015, 5, 8), iron(0.4)));
    const l = lantern('#f0b040', true);
    l.scale.setScalar(0.8);
    l.position.set(s * -0.32, -0.1, 0);
    hook.add(l);
    at(hook, s * (HW - 0.05), 2.1, z);
    g.add(hook);
    const pl = new THREE.PointLight('#ffc070', 3.2, 7, 2);
    pl.position.set(s * (HW - 0.45), 1.5, z);
    g.add(pl);
    lamps.push(pl);
  }
  for (const [s, z] of [[1, -1.5], [-1, -7], [1, -13], [-1, 3]]) {
    const d = G(M(cyl(0.16, 0.4, 16), paint('#a8573a', { roughness: 0.45 }), { rot: [0, 0, Math.PI / 2] }), M(new THREE.CircleGeometry(0.12, 16), matte('#100c0c'), { at: [-s * 0.21, 0, 0], rot: [0, -s * Math.PI / 2, 0], cast: false }));
    at(d, s * (HW - 0.15), 1.1, z);
    g.add(d);
    g.add(M(new THREE.PlaneGeometry(0.12, 1.2), new THREE.MeshPhysicalMaterial({ color: '#6a7a5a', roughness: 0.1, transparent: true, opacity: 0.55 }), { at: [s * (HW - 0.22), 0.5, z + 0.02], rot: [0, -s * Math.PI / 2, 0], cast: false }));
  }
  g.add(M(new THREE.PlaneGeometry(0.9, 0.4), mapped(signTex(['ÉGOUT  N° 3'], { w: 512, h: 228, bg: '#1f3a6a', fg: '#f4f1e8', border: '#f4f1e8' }), 0.5), { at: [-HW + 0.02, 2.0, -1.4], rot: [0, Math.PI / 2, 0], cast: false }));
  const tally = canvasTex(512, 384, (c, w, h) => {
    c.fillStyle = '#26282a'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(236,240,226,0.9)'; c.lineWidth = 6; c.lineCap = 'round';
    const r = rng(12);
    for (let row = 0; row < 6; row++) for (let k = 0; k < 7; k++) { const x = 24 + k * 68, y = 30 + row * 58; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + i * 12 + (r() - 0.5) * 3, y); c.lineTo(x + i * 12, y + 40); c.stroke(); } c.beginPath(); c.moveTo(x - 6, y + 34); c.lineTo(x + 46, y + 6); c.stroke(); }
  });
  const board = G(M(rbox(1.3, 1.0, 0.05, 0.01), matte('#5a3a26', 0.7)), M(new THREE.PlaneGeometry(1.2, 0.9), mapped(tally, 0.9), { at: [0, 0, 0.03], cast: false }));
  at(board, HW - 0.03, 1.35, -3.2, -Math.PI / 2);
  g.add(board);
  // tools and gear on the walkways
  const shovel = () => G(M(cyl(0.02, 1.2, 6), matte('#8a6a44'), { at: [0, 0.6, 0] }), M(rbox(0.22, 0.28, 0.02, 0.01), steel(0.4), { at: [0, 0.05, 0] }));
  g.add(at(shovel(), HW - 0.25, 0, 1.2, 0.2), at(shovel(), -HW + 0.25, 0, -5.5, -0.3));
  for (const [x, z] of [[2.0, 2.2], [-2.0, -2.6]]) { const b = G(M(lathe([[0.15, 0], [0.19, 0.32], [0.2, 0.33]], 16), steel(0.45)), M(new THREE.TorusGeometry(0.19, 0.008, 5, 16, Math.PI), steel(0.4), { at: [0, 0.33, 0], rot: [0, 0, 0] })); g.add(at(b, x, 0, z)); }
  g.add(at(sack('#a8946a'), -2.05, 0.38, -1.5), at(sack('#b8a47a'), 2.1, 0.38, -6.0));
  const cart = handcart('#6a5a44');
  cart.scale.setScalar(0.6);
  g.add(at(cart, 1.85, 0, -11, Math.PI));
  // the cages full of rats, stacked on the right walkway; more are added through the shot
  const CAGE_AT = (i) => [-1.55 - (i % 2) * 0.55, Math.floor(i / 4) * 0.37, -2.5 - (Math.floor(i / 2) % 2) * 0.4];
  const cages = [];
  for (let i = 0; i < 8; i++) {
    const c = cage(0.5, 0.35, 0.36);
    const [x, y, z] = CAGE_AT(i);
    at(c, x, y, z, (i % 3) * 0.08);
    g.add(c);
    for (let k = 0; k < 2; k++) { const r = makeRat({ size: 0.2, seed: 100 + i * 2 + k, fur: ['#7f7477', '#6e6468'][k] }); at(r.g, -0.1 + k * 0.2, 0.014, (k - 0.5) * 0.08, k * 2 + i); c.add(r.g); cages.push(r); }
  }
  timed.push((t) => cages.forEach((r) => r.pose({ t })));

  // ---- the crews ----
  // the walkways are at y = 0; the channel between them at y = -0.5, with a short slope for the step down
  const groundAt = (x) => { const a = Math.abs(x); return a <= WALK ? CH_Y : a >= WALK + 0.3 ? 0 : CH_Y * (1 - (a - WALK) / 0.3); };
  const cast = makeCast(g, { ground: (x) => groundAt(x) });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const w1 = add('w1', WORKER[2], { at: [-2.15, 2.9, 0], yaw: -Math.PI / 2, face: 'calm' });
  const w2 = add('w2', WORKER[0], { at: [1.65, 0, -3.7], yaw: -0.45, face: 'stern' });
  const w3 = add('w3', WORKER[3], { at: [-1.7, 0, -5.1], yaw: 0.45, face: 'stern' });
  const w4 = add('w4', WORKER[1], { at: [0.2, CH_Y, -6.7], yaw: 0.1, face: 'stern' });
  conicalHat(w1.actor, '#d9c490'); conicalHat(w3.actor);
  const n2 = net(1.2), n3 = net(1.2), n4 = net(1.2), c3 = cage(0.5, 0.35, 0.36);
  g.add(n2, n3, n4, c3);
  for (const o of [n2, n3, n4, c3]) o.userData.floats = true; // carried, then laid down
  const NET_GRIP = { pos: [0, -0.3, 0.02] };
  for (const [r, n, h] of [[w2, n2, 'R'], [w3, n3, 'L'], [w4, n4, 'R']]) { cast.attach(n, -10, r.actor.sockets['hand' + h], NET_GRIP); r.at(-10).carry({ hand: h, carry: [0.4, -0.2, 0.55] }); }
  // w1 climbs down the shaft on "down", then goes to the cages
  w1.at(CUT.s3 + 0.02).climbTo([-2.15, 0, 0], { dur: 1.6 });
  w1.at(W.down + 0.23).walkTo([-1.7, 0, 1.0], { speed: 1.1, yaw: 0.5 });
  w1.at(W.kill - 0.55).lookAt([-1.6, 0.6, -2.7], { dur: 4 });
  // the nets come down on the walkway as rats dart past ("to kill them")
  const swing = (r, pts, times) => r.at(times[0] - 0.4).hammer(pts, { times, hand: r === w3 ? 'L' : 'R', lift: 0.7 });
  swing(w2, [1.5, 0.15, -3.0], [W.kill, W.kill + 0.57, W.kill + 1.17]);
  swing(w3, [-1.45, 0.15, -4.4], [W.kill + 0.27, W.kill + 0.87]);
  swing(w4, [0.35, WATER + 0.1, -5.7], [W.kill + 0.12, W.kill + 0.82]);
  w2.at(W.kill - 0.13).lookAt([1.4, 0.7, -2.6], { dur: 2 });
  w3.at(W.kill + 0.07).lookAt([-1.3, 0.7, -4.0], { dur: 1.6 });
  // a cage set down on the stack on "twenty thousand"
  cast.attach(c3, -10, w3.actor.sockets.handR, { pos: [0, 0.4, 0], rot: [Math.PI, 0, 0] });
  w3.at(-10).carry({ hand: 'R', carry: [0.35, -0.42, 0.25] });
  w3.at(W.june + 0.24).walkTo([-1.4, 0, -3.8], { speed: 1.4 }).then.walkTo([-1.0, 0, -3.0], { speed: 1.3, yaw: -Math.PI / 2 - 0.2 });
  w3.at(W.n20000 + 0.26).putDown(c3, [-1.6, 0.74, -2.6], { hand: 'R', dur: 0.4 });
  // "it wasn't enough": they turn to the flood of rats
  for (const [r, d] of [[w1, 0], [w2, 0.1], [w3, 0.2], [w4, 0.05]]) r.at(W.enough - 0.4 + d).lookAt([0, 0.3, -14], { dur: 1.1 }).face('worried');
  w2.at(W.enough).gasp(0.7);
  // "wading through filth, the workers went on strike": down into the channel, toward us, nets thrown down
  const STRIKE = [[-0.85, CH_Y, 0.3], [0.3, CH_Y, 0.85], [0.95, CH_Y, -0.2], [-0.25, CH_Y, -0.7]];
  w1.at(W.wading - 0.25).walkTo([-0.75, CH_Y, 0.4], { speed: 1.1 }).then.walkTo(STRIKE[0], { speed: 1.0, yaw: 0.1 });
  w2.at(W.wading - 0.4).walkTo([0.6, CH_Y, -2.0], { speed: 1.4 }).then.walkTo(STRIKE[2], { speed: 1.2, yaw: -0.1 });
  w3.at(W.wading - 0.15).walkTo([0.4, CH_Y, -2.4], { speed: 1.3 }).then.walkTo(STRIKE[3], { speed: 1.0, yaw: 0 });
  w4.at(W.wading - 0.6).walkTo([0.2, CH_Y, -3.6], { speed: 1.5 }).then.walkTo(STRIKE[1], { speed: 1.3, yaw: 0 });
  w2.at(W.strike - 0.38).putDown(n2, [2.0, 0.03, -0.1], { hand: 'R', dur: 0.3, rot: [Math.PI / 2, 0, 0.4] });
  w4.at(W.strike - 0.28).putDown(n4, [1.6, 0.03, 0.9], { hand: 'R', dur: 0.3, rot: [Math.PI / 2, 0, 0.9] });
  w3.at(W.strike - 0.23).putDown(n3, [-1.6, 0.03, -0.4], { hand: 'L', dur: 0.3, rot: [Math.PI / 2, 0, -0.6] });
  for (const [r, d] of [[w1, 0.05], [w2, 0.4], [w3, 0.45], [w4, 0.4]]) r.at(W.strike - 0.33 + d).handsOnHips().face('angry').lookAt([0.1, 1.3, 9], { dur: 1.2 });
  w1.at(W.strike - 0.1).shakeHead(2);

  // ---- rats ----
  const runs = [];
  const fr = rng(44);
  const mk = (o, path, t0, speed, more = {}) => { const r = makeRat(o); r.g.userData.floats = true; g.add(r.g); runs.push({ r, path, t0, speed, ...more }); return r; };
  // darting along the walkways while the nets come down: each runs out of the dark and past
  for (let i = 0; i < 8; i++) {
    const s = i % 2 ? -1 : 1, x = s * (1.7 + fr() * 0.5);
    mk({ size: 0.36, seed: 200 + i, fur: '#a0948e' }, [[x, 0, 7 + fr() * 2], [x + (fr() - 0.5) * 0.4, 0, -4], [x, 0, -20]], W.kill - 0.93 + i * 0.3, 2.6 + fr() * 0.6, { before: 'wait', after: 'hide' });
  }
  // the flood: "it wasn't enough"
  for (let i = 0; i < 22; i++) {
    const s = i % 2 ? -1 : 1, x = s * (1.4 + fr() * 0.9);
    mk({ size: 0.36, seed: 300 + i, fur: ['#a0948e', '#8f8580', '#aa9c94', '#968a86'][i % 4] }, [[x, 0, -30 - fr() * 6], [x + (fr() - 0.5) * 0.3, 0, -3], [x, 0, 10]], W.n20000 - 0.14 + i * 0.09 + fr() * 0.2, 4.0 + fr() * 0.8, { before: 'hide', after: 'hide' });
  }
  timed.push((t) => { for (const o of runs) { if (o.before === 'hide' && t < o.t0) { o.r.g.visible = false; continue; } ratRun(o.r, t, o); } });

  // ---- effects: splashes where they wade, steam off the water, dust on the walkway ----
  const fx = puffs();
  g.add(fx.g);
  for (const e of cast.events()) {
    if (e.kind !== 'step' && e.kind !== 'drop') continue;
    const wet = e.pos[1] < -0.2;
    fx.burst(e.t, [e.pos[0], wet ? WATER + 0.02 : 0.04, e.pos[2]], wet ? { count: 4, size: 0.22, color: '#b9c4a0', life: 0.5, spread: 0.25, rise: 0.4, opacity: 0.5, seed: Math.round(e.t * 100) } : { count: 2, size: 0.18, color: '#8a7a6a', life: 0.45, spread: 0.15, opacity: 0.25, seed: Math.round(e.t * 100) });
  }
  const steam = smoke({ at: [0, WATER + 0.1, -6], rate: 3, life: 4, rise: 0.25, drift: [0.05, 0.25], size: [0.8, 2.6], color: ['#8a8a70', '#5a5a48'], opacity: 0.18, spread: 2.2, seed: 7, soft: true });
  const steam2 = smoke({ at: [0, WATER + 0.1, -14], rate: 3, life: 4, rise: 0.25, drift: [-0.05, 0.25], size: [0.8, 2.6], color: ['#8a8a70', '#5a5a48'], opacity: 0.18, spread: 2.2, seed: 8, soft: true });
  g.add(steam.g, steam2.g);
  timed.push((t) => { fx.update(t); steam.update(t); steam2.update(t); lamps.forEach((l, i) => { l.intensity = 3.2 * (0.92 + 0.08 * Math.sin(t * 9 + i * 2.1)); }); });

  const shots = [
    // ONE push along the tunnel's axis from its near end: the climber in the shaft far left, the nets down the tunnel, the
    // cages on the left walkway, the flood along the channel (the aim runs far down the axis), the crews wading toward us
    { name: 'sewer: down the shaft, nets and cages, the flood of rats, the strike', from: CUT.s3, to: CUT.s4, in: 'whip', dir: 1, mood: SEWER_MOOD, shadow: 12, hazeD: 0.03,
      T: [CUT.s3, W.down, W.kill, W.n20000, W.enough, W.strike, CUT.s4],
      pos: [[-0.9, 1.6, 11.2], [-0.6, 1.55, 10.6], [0.0, 1.5, 10.2], [-0.2, 1.5, 9.8], [0.0, 1.5, 9.5], [0.0, 1.5, 9.2], [0.0, 1.5, 9.1]],
      look: [[-1.9, 2.0, 0.0], [-1.7, 1.0, 0.0], [0.2, 0.8, -5.0], [-1.0, 0.9, -3.0], [0.0, 0.6, -10.0], [0.0, 0.8, -0.5], [0.0, 0.8, -0.5]],
      fov: [36, 35, 34, 33, 32, 30, 29], focus: [11.2, 10.6, 15.2, 13.0, 19.5, 9.7, 9.6], K: 40, pace: 'push', band: 0.05 },
  ];
  const labels = [
    ['20,000+ IN ONE DAY', { at: [-0.8, 2.0, -2.8], from: W.n20000, to: W.enough - 0.4, size: 0.05, icon: 'dot' }],
    ['NOT ENOUGH', { at: [0, 1.2, -6], from: W.enough, to: W.wading + 0.1, size: 0.06, icon: 'x', rim: '#ff6b5a' }],
    ['ON STRIKE', { at: [0.1, 1.55, 0.6], from: W.strike, to: CUT.s4 - 0.05, size: 0.07, icon: 'x', rim: '#ff6b5a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      cast.update(t);
      for (const f of timed) f(t);
    },
  };
}

// The tunnel's arch: half a ring from x = +HW over to x = -HW, run from z0 to z1; skip = [a, b] leaves a gap in it.
function archGeo(z0, z1, skip = null) {
  const pos = [], uv = [], idx = [], N = 40;
  for (let i = 0; i <= N; i++) {
    const f = (i / N) * Math.PI, x = HW * Math.cos(f), y = ARCH_Y + HW * Math.sin(f);
    pos.push(x, y, z0, x, y, z1);
    uv.push((f / Math.PI) * 4, z0 / 2.2, (f / Math.PI) * 4, z1 / 2.2);
  }
  for (let i = 0; i < N; i++) {
    const f = ((i + 0.5) / N) * Math.PI;
    if (skip && f > skip[0] && f < skip[1]) continue;
    const a = i * 2;
    idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}
