// 007 place: a TEST ROOM in the 1990s, bright and tidy. Two workers at two test consoles: a row of lamps lights one
// at a time and they press the matching button. The worker on the left only looks and presses, and now and then a
// red cross lights on his console; the worker on the right points at each lamp and calls it before pressing, and
// gets green ticks. A researcher with a clipboard watches. On the back wall the result: errors per 100, a tall red
// bar (neither) and a short green one (both), which grow on "almost eighty-five percent fewer".
// ONE flight (CUT.s8 to s9). Local space: floor y = 0, back wall z = -2.6, side walls x = +-3.4, the camera at +z.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, glass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import { makeStickman, makeCast, back } from '@kit/actor';
import { addFinger } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const ZB = -2.6, X0 = -3.4, X1 = 3.4, H = 3.3;
export const LAB = {
  ...MOOD.DAY, sunDir: dir(18, 42), sun: '#fff1e0', sunI: 1.5,
  top: '#8e98a6', hor: '#c9ced2', gnd: '#5a5c62', glow: 0.4, disc: 0, envI: 0.7,
  haze: '#a9b0ba', hazeD: 0.01, charTint: '#fffaf0', charShadow: [0.7, 0.7, 0.78], bloom: 0.45, exposure: 0.86, sat: 1.1,
};
const LAMP_C = ['#ff4a3a', '#ffc23a', '#3cff8a', '#59a8ff', '#e8e8f0'];
const TX = [-0.95, 0.95]; // the two consoles
const TABLE_H = 0.74, LAMP_Y = 2.15; // above the seated workers' heads (at 1.62 the lamp box hid their eyes)
// the lamp sequence: one lamp every 0.55 s, the same order on both consoles
const STEP = 0.55, T0 = CUT.s8 - 1;
const lampIdx = (t) => { const n = Math.floor((t - T0) / STEP); return Math.abs((n * 7 + 3) % 5); };
const BAR_T = W.almost - 0.1;

function chartTex() {
  return canvasTex(1024, 720, (c, w, h) => {
    c.fillStyle = '#f6f6f2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1c2648'; c.font = `64px ${F.HEAVY}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('MISTAKES PER 100', w / 2, 70);
    c.strokeStyle = '#1c2648'; c.lineWidth = 6; c.beginPath(); c.moveTo(120, 140); c.lineTo(120, 600); c.lineTo(w - 80, 600); c.stroke();
    c.strokeStyle = 'rgba(28,38,72,0.18)'; c.lineWidth = 3;
    for (let i = 1; i <= 4; i++) { const y = 600 - i * 100; c.beginPath(); c.moveTo(120, y); c.lineTo(w - 80, y); c.stroke(); c.fillStyle = '#1c2648'; c.font = `34px ${F.HEAVY}`; c.fillText(String(i * 0.6 === 2.4 ? 2.4 : (i * 0.6).toFixed(1)), 72, y); }
    c.font = `40px ${F.HEAVY}`; c.fillStyle = '#1c2648';
    c.fillText('LOOK ONLY', 340, 655); c.fillText('POINT + CALL', 740, 655);
  });
}

export function buildLab() {
  const g = new THREE.Group(), timed = [];
  const box = (x0, x1, y0, y1, z0, z1, mat) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  // vinyl tiles, pale walls with a blue stripe, a skirting board
  const tile = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#9a9e98'; c.fillRect(0, 0, w, h); c.fillStyle = '#7f8580'; c.fillRect(0, 0, w / 2, h / 2); c.fillRect(w / 2, h / 2, w / 2, h / 2); c.strokeStyle = 'rgba(0,0,0,0.12)'; c.strokeRect(0, 0, w, h); }, { repeat: [10, 12] });
  g.add(M(new THREE.PlaneGeometry(X1 - X0 + 0.5, 9), new THREE.MeshPhysicalMaterial({ map: tile, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 1.8], cast: false }));
  const wall = matte('#b9c4c8', 0.9);
  const WIN = { x: 2.25, w: 1.5, sill: 0.9, top: 2.5 };
  const wx0 = WIN.x - WIN.w / 2, wx1 = WIN.x + WIN.w / 2;
  g.add(box(X0, wx0, 0, H, ZB - 0.2, ZB, wall), box(wx1, X1, 0, H, ZB - 0.2, ZB, wall), box(wx0, wx1, 0, WIN.sill, ZB - 0.2, ZB, wall), box(wx0, wx1, WIN.top, H, ZB - 0.2, ZB, wall));
  g.add(box(X0 - 0.2, X0, 0, H, ZB, 5, wall), box(X1, X1 + 0.2, 0, H, ZB, 5, wall));
  g.add(box(X0, X1, 1.05, 1.15, ZB, ZB + 0.02, paint('#2f6fb3', { roughness: 0.4 })), box(X0, X1, 0, 0.1, ZB, ZB + 0.03, matte('#5a5e66', 0.6)));
  // a window with venetian blinds, green outside
  g.add(M(new THREE.PlaneGeometry(WIN.w, WIN.top - WIN.sill), glow('#cfe8c8', 1.2), { at: [WIN.x, (WIN.top + WIN.sill) / 2, ZB - 0.15], cast: false }));
  for (let y = WIN.sill + 0.08; y < WIN.top; y += 0.09) { const sl = M(rbox(WIN.w, 0.06, 0.01, 0.003), paint('#f2f0e8', { roughness: 0.4 }), { at: [WIN.x, y, ZB + 0.02], rot: [0.5, 0, 0] }); sl.userData.floats = true; g.add(sl); } // blind slats hang from the head rail
  g.add(M(rbox(WIN.w + 0.12, 0.06, 0.12, 0.01), steel(0.3), { at: [WIN.x, WIN.sill, ZB + 0.04] }));
  const hung = (o) => { o.userData.floats = true; return o; }; // hung from the ceiling on rods
  // ceiling light panels (hanging), so the room reads as lit
  for (const x of [-1.6, 0, 1.6]) for (const z of [-1.2, 0.6]) g.add(hung(G(M(rbox(1.2, 0.05, 0.4, 0.01), glow('#f4f8ff', 1.6), { at: [x, H - 0.25, z], cast: false }), M(rbox(1.26, 0.04, 0.46, 0.01), steel(0.3), { at: [x, H - 0.21, z] }), M(cyl(0.008, 0.2, 4), steel(0.3), { at: [x, H - 0.1, z] }))));

  // ---- the chart on the back wall, with real bars that grow ----
  const CH = { x: 0, y: 1.95, w: 2.4, h: 1.7 };
  g.add(M(rbox(CH.w + 0.1, CH.h + 0.1, 0.04, 0.02), steel(0.3), { at: [CH.x, CH.y, ZB + 0.02] }));
  g.add(M(new THREE.PlaneGeometry(CH.w, CH.h), mapped(chartTex(), 0.6), { at: [CH.x, CH.y, ZB + 0.045], cast: false }));
  // chart space: baseline at canvas y 600 of 720, 100 canvas px per 0.6 errors
  const px = (u, v) => [CH.x - CH.w / 2 + (u / 1024) * CH.w, CH.y + CH.h / 2 - (v / 720) * CH.h];
  const base = px(0, 600)[1], per = ((100 / 720) * CH.h) / 0.6;
  const bars = [[340, 2.38, '#d9342c'], [740, 0.38, '#2e9a5a']].map(([u, v, c]) => {
    const b = M(rbox(0.36, 1, 0.12, 0.03), paint(c, { roughness: 0.25 }), { at: [px(u, 0)[0], base, ZB + 0.11] });
    g.add(b);
    return { b, v };
  });
  timed.push((t) => bars.forEach(({ b, v }, i) => { const k = back(Math.min(1, Math.max(0, (t - BAR_T - i * 0.35) / 0.45))); const hgt = Math.max(0.001, v * per * k); b.scale.y = hgt; b.position.y = base + hgt / 2; b.visible = k > 0.001; }));
  const barTop = (i) => [px(i ? 740 : 340, 0)[0], base + bars[i].v * per + 0.18, ZB + 0.2];

  // ---- the two test consoles ----
  const consoles = TX.map((x, ci) => {
    const c = new THREE.Group();
    c.position.set(x, 0, -0.5);
    g.add(c);
    c.add(M(rbox(1.2, 0.05, 0.7, 0.02), paint('#d9dcd6', { roughness: 0.4 }), { at: [0, TABLE_H, 0] }));
    for (const [dx, dz] of [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]]) c.add(M(cyl(0.025, TABLE_H, 8), steel(0.3), { at: [dx, TABLE_H / 2, dz] }));
    // the lamp box (domes on top, seen from both sides) and the button strip
    c.add(M(rbox(0.82, 0.2, 0.16, 0.03), paint('#2b3038', { roughness: 0.35 }), { at: [0, LAMP_Y - 0.1, 0.08] }));
    c.add(M(cyl(0.025, LAMP_Y - 0.2 - TABLE_H, 8), steel(0.3), { at: [0.36, (LAMP_Y - 0.2 + TABLE_H) / 2, 0.08] }));
    const lamps = LAMP_C.map((col, i) => {
      const on = glow(col, 3), off = paint(new THREE.Color(col).multiplyScalar(0.25).getStyle(), { roughness: 0.15 });
      const m = M(new THREE.SphereGeometry(0.06, 16, 12), off, { at: [-0.3 + i * 0.15, LAMP_Y, 0.08], cast: false });
      c.add(m, M(new THREE.TorusGeometry(0.063, 0.01, 6, 18), steel(0.2), { at: [-0.3 + i * 0.15, LAMP_Y, 0.08], cast: false }));
      return { m, on, off };
    });
    c.add(M(rbox(0.82, 0.04, 0.16, 0.02), paint('#2b3038', { roughness: 0.35 }), { at: [0, TABLE_H + 0.045, -0.2] }));
    const btns = LAMP_C.map((col, i) => { const b = M(cyl(0.035, 0.03, 14), paint(col, { roughness: 0.2 }), { at: [-0.3 + i * 0.15, TABLE_H + 0.075, -0.2] }); c.add(b); return b; });
    // the result light on a little post: a red cross or a green tick
    const res = new THREE.Group();
    res.position.set(0.5, TABLE_H + 0.32, 0.08);
    c.add(res, M(cyl(0.012, 0.22, 6), steel(0.3), { at: [0.5, TABLE_H + 0.12, 0.08] }));
    res.add(M(rbox(0.2, 0.2, 0.05, 0.03), paint('#2b3038'), {}));
    const cross = G(M(rbox(0.16, 0.035, 0.02, 0.01), glow('#ff4a3a', 3), { rot: [0, 0, 0.785], cast: false }), M(rbox(0.16, 0.035, 0.02, 0.01), glow('#ff4a3a', 3), { rot: [0, 0, -0.785], cast: false }));
    const tick = G(M(rbox(0.07, 0.03, 0.02, 0.01), glow('#3cff8a', 3), { at: [-0.04, -0.02, 0], rot: [0, 0, -0.785], cast: false }), M(rbox(0.13, 0.03, 0.02, 0.01), glow('#3cff8a', 3), { at: [0.03, 0.01, 0], rot: [0, 0, 0.9], cast: false }));
    for (const z of [0.03, -0.03]) { const cc = cross.clone(), tt = tick.clone(); cc.position.z = tt.position.z = z; if (z < 0) { cc.rotation.y = tt.rotation.y = Math.PI; } res.add(cc, tt); }
    res.userData = { cross: res.children.filter((_, i) => i % 2 === 1), tick: res.children.filter((_, i) => i && i % 2 === 0) };
    // a chair (its back to the console's far side)
    const ch = F.swivelChair({ seat: 0.5, pad: ci ? '#2e9a5a' : '#d9342c' });
    ch.position.set(x, 0, -1.25);
    g.add(ch);
    return { c, lamps, btns, res, x };
  });
  // which presses are wrong for the worker who only looks: a few, by the press number
  const WRONG = new Set([1, 4, 6, 9]);
  timed.push((t) => {
    const k = lampIdx(t), n = Math.floor((t - T0) / STEP), ph = (t - T0) / STEP - n;
    consoles.forEach((C, ci) => {
      C.lamps.forEach((L, i) => { L.m.material = i === k && ph < 0.75 ? L.on : L.off; });
      const pressed = ph > 0.55 && ph < 0.75;
      C.btns.forEach((b, i) => { b.position.y = TABLE_H + 0.075 - (pressed && i === k ? 0.012 : 0); });
      const bad = ci === 0 && WRONG.has(((n % 10) + 10) % 10);
      const showRes = ph > 0.6;
      C.res.userData.cross.forEach((o) => { o.visible = showRes && bad; });
      C.res.userData.tick.forEach((o) => { o.visible = showRes && !bad; });
    });
  });

  // ---- dressing: a desk with a computer, filing cabinets, a whiteboard, a plant, a clock, a water cooler,
  // shelves of binders, a poster ----
  const dk = F.desk({ w: 1.4, d: 0.7, h: 0.74 });
  dk.position.set(-2.55, 0, -1.6); dk.rotation.y = Math.PI / 2;
  g.add(dk);
  const crt = G(M(rbox(0.46, 0.4, 0.42, 0.05), paint('#e8e4d8', { roughness: 0.4 }), { at: [0, 0.2, 0] }), M(new THREE.PlaneGeometry(0.36, 0.28), glow('#4a8ad8', 1.2), { at: [0, 0.22, 0.212], cast: false }), M(rbox(0.5, 0.04, 0.2, 0.01), paint('#e8e4d8', { roughness: 0.4 }), { at: [0, 0.02, 0.35] }));
  g.add(at(crt, -2.55, 0.74, -1.6, Math.PI / 2));
  for (const x of [2.85]) g.add(at(F.filingCabinet({ color: '#8a96a0', seed: 7 }), x, 0, ZB + 0.33, 0));
  g.add(at(F.filingCabinet({ color: '#8a96a0', seed: 8 }), 2.85 - 0.58, 0, ZB + 0.33, 0));
  const wb = G(M(rbox(1.3, 0.9, 0.04, 0.02), steel(0.3), {}), M(new THREE.PlaneGeometry(1.22, 0.82), mapped(canvasTex(512, 340, (c, w, h) => { c.fillStyle = '#fbfbf8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2f6fb3'; c.lineWidth = 5; c.beginPath(); c.moveTo(40, 280); c.lineTo(160, 120); c.lineTo(260, 220); c.lineTo(440, 60); c.stroke(); c.fillStyle = '#d9342c'; c.font = `40px ${F.CHALK}`; c.fillText('LOOK  vs  POINT + CALL', 40, 50); }), 0.5), { at: [0, 0, 0.025], cast: false }));
  wb.position.set(X0 + 0.03, 1.6, -0.4); wb.rotation.y = Math.PI / 2;
  g.add(wb);
  g.add(at(G(M(cyl(0.22, 0.4, 16, 0.18), paint('#2f6fb3', { roughness: 0.35 }), { at: [0, 0.2, 0] }), M(new THREE.IcosahedronGeometry(0.35, 1), matte('#4f7a3c', 0.9), { at: [0, 0.65, 0] }), M(new THREE.IcosahedronGeometry(0.26, 1), matte('#6a8f45', 0.9), { at: [0.12, 0.95, 0.05] })), 1.3, 0, ZB + 0.35));
  const clock = F.wallClock(0.2);
  clock.position.set(1.3, 2.55, ZB);
  g.add(clock);
  g.add(at(G(M(rbox(0.36, 1.0, 0.36, 0.04), paint('#e8e4d8', { roughness: 0.4 }), { at: [0, 0.5, 0] }), M(cyl(0.16, 0.45, 18), glass('#bfe0f2', 0.55), { at: [0, 1.25, 0] }), M(rbox(0.06, 0.05, 0.05, 0.01), paint('#2f6fb3'), { at: [0, 0.8, 0.2] })), X0 + 0.35, 0, 1.2));
  const shelf = G(M(rbox(1.2, 0.04, 0.3, 0.01), steel(0.3), { at: [0, 0, 0] }));
  const r = rng(8);
  for (let i = 0; i < 9; i++) shelf.add(M(rbox(0.09, 0.3, 0.26, 0.01), paint(['#2f6fb3', '#d9342c', '#2e9a5a', '#f0b83a', '#1c2648'][Math.floor(r() * 5)], { roughness: 0.4 }), { at: [-0.5 + i * 0.12, 0.17, 0] }));
  shelf.position.set(X1 - 0.17, 2.0, -0.6); shelf.rotation.y = -Math.PI / 2;
  g.add(shelf);
  const poster = F.framed(0.6, 0.8, (c, w, h) => { c.fillStyle = '#f0b83a'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c2648'; c.font = `${w * 0.16}px ${F.HEAVY}`; c.textAlign = 'center'; c.fillText('SAFETY', w / 2, h * 0.3); c.fillText('FIRST', w / 2, h * 0.48); c.fillStyle = '#d9342c'; c.beginPath(); c.arc(w / 2, h * 0.72, w * 0.15, 0, 6.283); c.fill(); }, { frame: '#2b3038' });
  poster.position.set(-2.6, 1.85, ZB);
  g.add(poster);

  // ---- people ----
  const cast = makeCast(g);
  const A = cast.add('look', makeStickman({ costume: { kind: 'overalls', denim: '#3f6fb0', shirt: '#efe6cf' }, hat: 'cap', hatOpt: { color: '#2f6fb3', band: '#f2f0ea' }, hairColor: '#2b2420' }), { at: [TX[0], 0, -1.2], yaw: 0, face: 'deadpan' });
  const B = cast.add('call', makeStickman({ costume: { kind: 'overalls', denim: '#2e7d4f', shirt: '#efe6cf' }, hat: 'cap', hatOpt: { color: '#2e9a5a', band: '#f2f0ea' }, hairColor: '#4a3020', gloves: true }), { at: [TX[1], 0, -1.2], yaw: 0, face: 'calm' });
  const sci = cast.add('sci', makeStickman({ costume: { kind: 'labcoat' }, hair: 'side', hairColor: '#7a7a7a', glasses: true }), { at: [1.05, 0, -2.0], yaw: -0.4, face: 'calm' });
  for (const p of [A, B]) p.at(-10).sit({ seat: 0.5 });
  const lampPos = (ci) => (t) => [TX[ci] - 0.3 + lampIdx(t) * 0.15, LAMP_Y, -0.42];
  const btnPos = (ci) => (t) => [TX[ci] - 0.3 + lampIdx(t) * 0.15, TABLE_H + 0.09, -0.7];
  // each lamp: A presses (no pointing); B points at the lamp and calls, then presses
  const presses = [];
  for (let n = Math.ceil((CUT.s8 - 0.6 - T0) / STEP); T0 + n * STEP < CUT.s9 + 0.5; n++) presses.push(T0 + (n + 0.6) * STEP);
  A.at(CUT.s8 - 0.6).tap(btnPos(0), presses, { hand: 'R', after: 0.2 }).lookAt(lampPos(0), { dur: 9 });
  B.at(CUT.s8 - 0.6).lookAt(lampPos(1), { dur: 9 });
  B.at(CUT.s8 - 0.6).tap(btnPos(1), presses, { hand: 'L', after: 0.2 });
  const finger = addFinger(B.actor, 'R');
  const fOn = [];
  for (let n = Math.ceil((CUT.s8 - 0.6 - T0) / STEP); T0 + n * STEP < CUT.s9 + 0.5; n++) { const t0 = T0 + n * STEP + 0.05; B.at(t0).point(lampPos(1), { hand: 'R', hold: 0.3 }); B.at(t0 + 0.08).says(0.25); fOn.push([t0 + 0.1, t0 + 0.42]); }
  A.at(W.pointed).face('worried', 0.6);
  B.at(W.called + 0.4).face('smug');
  // the researcher watches, writes, and turns to the chart as it fills
  const cb = G(M(rbox(0.24, 0.32, 0.015, 0.006), matte('#8a5a34', 0.7)), M(new THREE.PlaneGeometry(0.2, 0.27), matte('#f6f1e2', 0.8), { at: [0, -0.01, 0.009], cast: false }));
  g.add(cb);
  cast.attach(cb, -10, sci.actor.sockets.handL, { pos: [0.02, 0.14, 0.05], rot: [-0.5, -0.2, 0.15] });
  sci.at(-10).carry({ hand: 'L', carry: [0.42, -0.3, 0.5] });
  sci.at(CUT.s8).lookAt(A, { dur: 1.2 }).after(1.2).lookAt(B, { dur: 1.4 });
  sci.at(W.workers).write([0.08, 1.05, -1.6], { dur: 1.0, hand: 'R' });
  sci.at(W.almost - 0.35).turnTo(-1.1, { dur: 0.35 }).then.point(barTop(1), { hand: 'R', hold: 1.3 });
  sci.at(W.almost - 0.25).lookAt([CH.x, CH.y, ZB], { dur: 1.4 });
  sci.at(W.fewer).lookAt([0.3, 1.5, 3], { dur: 1 }).face('smug');
  timed.push((t) => { finger.visible = fOn.some(([a, b]) => t >= a && t < b); });
  const stars = glint([{ at: barTop(1), size: 0.4, t0: BAR_T + 0.75 }]);
  g.add(stars.g);
  timed.push((t) => { stars.update(t); const mins = 10 * 60 + 5 + t / 60, hd = clock.userData.hands; hd.s.rotation.z = -((t % 60) / 60) * 6.283; hd.m.rotation.z = -((mins % 60) / 60) * 6.283; hd.h.rotation.z = -((mins / 60) / 12) * 6.283; });

  const shots = [{
    name: 'test room, 1990s: point and call, almost 85 percent fewer mistakes', from: CUT.s8, to: CUT.s9, in: 'cut', mood: LAB, shadow: 7, hazeD: 0.01, pace: 'push',
    T: [CUT.s8, W.test, W.workers, W.called, W.almost, W.fewer, CUT.s9],
    pos: [[0.0, 2.4, 6.2], [0.1, 2.25, 5.0], [0.3, 1.95, 3.7], [0.35, 1.95, 3.3], [0.3, 2.2, 3.3], [0.3, 2.3, 3.4], [0.3, 2.3, 3.4]],
    look: [[0, 1.2, -0.8], [0.05, 1.2, -0.8], [0.35, 1.2, -0.8], [0.4, 1.35, -1.2], [0.3, 1.75, -2.2], [0.3, 1.8, -2.4], [0.3, 1.8, -2.45]],
    fov: [36, 36, 34, 34, 40, 42, 42], focus: [6.4, 5.6, 3.5, 4.0, 5.0, 4.9, 4.75], K: 44, band: 0.05,
  }];
  const labels = [
    ['1990s TEST', { at: [0, 2.35, -1.2], from: W.test - 0.05, to: W.workers - 0.1, size: 0.055 }],
    ['POINT + CALL', { at: [TX[1], 2.5, -1.0], from: W.pointed - 0.1, to: W.almost - 0.2, icon: 'tick', rim: '#49d67c', size: 0.048 }],
    ['ALMOST 85% FEWER', { at: [CH.x, CH.y + CH.h / 2 + 0.12, ZB + 0.2], from: W.eightyFive - 0.05, to: CUT.s9 - 0.05, icon: 'tick', rim: '#49d67c', size: 0.055 }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
