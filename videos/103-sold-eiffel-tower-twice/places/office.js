// 103 place: André Poisson's office at his scrap yard. Two flights, at two times:
//   pay (CUT.pay, day)        Poisson slides a fat envelope across the desk to Lustig ("paid for the tower"), then lays
//                             the slim BRIBE envelope on top ("the bribe on top"); the push lands on BRIBE.
//   reveal (CUT.reveal, night, the longest flight) Poisson alone at his desk under the green lamp. Push into the BRIBE
//                             envelope ("the secret was the bribe"); it turns to x-ray and a red OFFICIAL card glows
//                             inside ("a fake official would never dare ask... only a real, crooked one would"); back
//                             out to Poisson ("kept Poisson quiet"); he reaches for the candlestick telephone ("to
//                             call the police"), his hand stops on it, he looks at the envelope ("confess") and lets go.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, at, rbox, cyl, lathe, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, dir, sunAt } from '@kit/toy/env.js';
import { desk, swivelChair, bankersLamp, filingCabinet, wallClock, framed, wasteBasket, smallTable, typewriter, paperStack, coatStand, inkwell, parquetTex, HEAVY } from '@kit/toy/furniture.js';
import { xray } from '@kit/toy/labels.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { LUSTIG, POISSON, envelope, candlestickPhone, stampCard, roomShell } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const DAYM = { ...sunAt(MOOD.ROOM, -20, 50), sunI: 1.8, hazeD: 0.006 };
const NIGHTM = { ...MOOD.NIGHT, sunDir: dir(-30, 55), sunI: 0.35, envI: 0.38, hazeD: 0.008, exposure: 1.04, charTint: '#e8dcc4' };
const night = (t) => t >= CUT.night;
const DZ = -0.6, DH = 0.76; // the desk
const ENV = [0.0, DH, -0.5]; // the BRIBE envelope's place at night
const PHONE = [-0.4, DH, -0.85];
const SEAT = [0, 0, -1.28];

export function buildOffice() {
  const g = new THREE.Group(), timed = [];
  // ---- the room ----
  g.add(roomShell({ x0: -3.0, x1: 3.2, zb: -2.3, zf: 5, h: 3.5, floorTex: parquetTex('#8a5a30', 6), wallColor: '#c9b48a', left: true, right: true }));
  g.add(M(rbox(6.2, 1.0, 0.04, 0.01), paint('#4a5a44', { roughness: 0.5 }), { at: [0.1, 0.5, -2.28] }));
  const dk = desk({ w: 1.7, d: 0.85, h: DH, leather: '#2f4a3b', seed: 9 });
  dk.position.set(0, 0, DZ); g.add(dk);
  const chair = swivelChair({ seat: 0.44 }); g.add(chair);
  timed.push((t) => { if (t >= CUT.night) at(chair, SEAT[0], 0, SEAT[2] - 0.03); else at(chair, 1.0, 0, -1.75, -0.6); }); // (by day it is pushed back by the window)
  // on the desk: the green lamp, a ledger, an inkwell, papers, the telephone
  const lamp = bankersLamp({ lit: true }); at(lamp, 0.55, DH, -0.88, -0.3); g.add(lamp);
  const lampLight = new THREE.PointLight('#fff0c8', 0, 4.5, 2); lampLight.position.set(0.5, DH + 0.42, -0.75); g.add(lampLight);
  g.add(at(inkwell(), 0.3, DH, -0.95));
  g.add(at(paperStack({ w: 0.3, d: 0.4, h: 0.06, seed: 4 }), -0.25, DH, -0.88, 0.2));
  const ledger = new THREE.Group();
  ledger.add(M(rbox(0.36, 0.05, 0.26, 0.008), paint('#7a2e2a', { roughness: 0.5 }), { at: [0, 0.025, 0] }), M(new THREE.PlaneGeometry(0.3, 0.12), mapped(signTex(['LEDGER'], { w: 256, h: 100, bg: '#7a2e2a', fg: '#e8c060', border: '#e8c060', font: 'Georgia, serif' }), 0.5), { at: [0, 0.051, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(at(ledger, 0.62, DH, -0.4, -0.2));
  const phone = candlestickPhone(); at(phone, PHONE[0], PHONE[1], PHONE[2], 0.4); g.add(phone);
  phone.traverse((o) => { o.userData.carried = true; }); // (his hand closes round it: not a surface it stops on)
  // the back wall: the firm's sign, a calendar, a clock, a framed photo of the yard, a window on the yard
  g.add(M(new THREE.PlaneGeometry(2.4, 0.42), mapped(signTex(['A. POISSON  -  FERRAILLES'], { w: 1024, h: 180, bg: '#1f3a30', fg: '#f2c76a', border: '#c9963a', font: 'Georgia, serif' }), 0.4), { at: [-0.3, 2.85, -2.29], cast: false }));
  const cal = canvasTex(256, 320, (c, w, h) => { c.fillStyle = '#f4ecd6'; c.fillRect(0, 0, w, h); c.fillStyle = '#b3262a'; c.fillRect(0, 0, w, 70); c.fillStyle = '#fff'; c.font = `bold 44px Georgia, serif`; c.textAlign = 'center'; c.fillText('MAI 1925', w / 2, 50); c.fillStyle = '#2a2430'; c.font = `bold 18px Georgia, serif`; for (let i = 0; i < 31; i++) c.fillText(String(i + 1), 30 + (i % 7) * 33, 110 + Math.floor(i / 7) * 42); });
  g.add(M(new THREE.PlaneGeometry(0.42, 0.52), mapped(cal, 0.8), { at: [1.35, 1.75, -2.29], cast: false }));
  const clock = wallClock(0.22); at(clock, -1.4, 2.2, -2.3); g.add(clock);
  const win = new THREE.Group();
  const yard = canvasTex(512, 384, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8aa8d0'); gr.addColorStop(1, '#f0d8b0'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    const r = rng(3); c.fillStyle = '#6a5a4a';
    for (let i = 0; i < 14; i++) { const x = r() * w, hh = 40 + r() * 90; c.beginPath(); c.moveTo(x - 60, h); c.lineTo(x, h - hh); c.lineTo(x + 60, h); c.fill(); }
    c.strokeStyle = '#3a3a44'; c.lineWidth = 8; c.beginPath(); c.moveTo(w * 0.7, h); c.lineTo(w * 0.72, h * 0.25); c.lineTo(w * 0.3, h * 0.2); c.stroke(); c.beginPath(); c.moveTo(w * 0.35, h * 0.2); c.lineTo(w * 0.35, h * 0.45); c.stroke();
  });
  const yardNight = canvasTex(512, 384, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1430'); gr.addColorStop(1, '#22335c'); c.fillStyle = gr; c.fillRect(0, 0, w, h); const r = rng(3); c.fillStyle = '#05070f'; for (let i = 0; i < 14; i++) { const x = r() * w, hh = 40 + r() * 90; c.beginPath(); c.moveTo(x - 60, h); c.lineTo(x, h - hh); c.lineTo(x + 60, h); c.fill(); } c.fillStyle = '#f4f0d8'; c.beginPath(); c.arc(w * 0.8, h * 0.2, 18, 0, 7); c.fill(); });
  const pane = new THREE.MeshBasicMaterial({ map: yard });
  timed.push((t) => { pane.map = t >= CUT.night ? yardNight : yard; });
  win.add(M(new THREE.PlaneGeometry(1.3, 1.0), pane, { cast: false }));
  for (const [w, h, x, y] of [[1.42, 0.08, 0, 0.54], [1.42, 0.08, 0, -0.54], [0.08, 1.16, -0.67, 0], [0.08, 1.16, 0.67, 0], [0.05, 1.0, 0, 0], [1.3, 0.05, 0, 0]]) win.add(M(rbox(w, h, 0.06, 0.01), paint('#e8e0cc', { roughness: 0.4 }), { at: [x, y, 0.03] }));
  win.position.set(0.15, 1.75, -2.29); g.add(win);
  g.add(at(framed(0.5, 0.36, (c, w, h) => { c.fillStyle = '#d8c8a8'; c.fillRect(0, 0, w, h); c.fillStyle = '#4a3a2a'; c.fillRect(w * 0.1, h * 0.55, w * 0.8, h * 0.3); c.fillRect(w * 0.3, h * 0.2, w * 0.1, h * 0.4); }, { gilt: true }), -1.45, 1.6, -2.3));
  // along the walls: filing cabinets, a safe, the coat stand with his bowler, a typing table, scrap samples, a bin
  g.add(at(filingCabinet({ color: '#566b5c', seed: 3 }), -2.6, 0, -1.9), at(filingCabinet({ color: '#566b5c', seed: 4, h: 1.1 }), -2.0, 0, -1.9));
  const safe = new THREE.Group();
  safe.add(M(rbox(0.7, 0.9, 0.6, 0.04), paint('#2f4a3e', { roughness: 0.25 }), { at: [0, 0.45, 0] }), M(cyl(0.09, 0.03, 24), brass(0.2), { at: [0.1, 0.55, 0.31], rot: [Math.PI / 2, 0, 0] }), M(rbox(0.04, 0.2, 0.04, 0.01), brass(0.2), { at: [-0.15, 0.5, 0.32] }), M(new THREE.PlaneGeometry(0.4, 0.08), mapped(signTex(['FICHET'], { w: 256, h: 50, bg: '#2f4a3e', fg: '#e8c060', border: null, font: 'Georgia, serif' }), 0.5), { at: [0, 0.8, 0.305], cast: false }));
  g.add(at(safe, 2.6, 0, -1.85, -0.3));
  g.add(at(coatStand({ coat: '#7a5a34', scarf: '#2f6f9a', hat: '#3a2a20' }), 2.6, 0, -0.6));
  const st = smallTable({ w: 0.9, d: 0.5, h: 0.7 }); at(st, 1.9, 0, -2.0); g.add(st);
  g.add(at(typewriter({ seed: 3 }), 1.9, 0.7, -2.0));
  // scrap samples on the floor: a gear, pipe ends, a rusty girder stub (he deals in iron)
  const rust = paint('#8a4a2a', { roughness: 0.7 });
  g.add(M(new THREE.TorusGeometry(0.2, 0.06, 8, 12), rust, { at: [-2.2, 0.06, -0.6], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(rbox(0.9, 0.16, 0.16, 0.02), rust, { at: [-2.4, 0.08, -0.15], rot: [0, 0.5, 0] }), M(cyl(0.08, 0.5, 12), steel(0.5), { at: [-2.0, 0.08, 0.2], rot: [0, 0, Math.PI / 2] }));
  g.add(at(wasteBasket({ seed: 5 }), -1.15, 0, -1.55));

  // ---- the envelopes ----
  const fat = envelope({ label: 'FRANCS', w: 0.42, d: 0.26, fat: 0.07, color: '#d8c49a', seed: 2 });
  const bribe = envelope({ label: 'BRIBE', w: 0.4, d: 0.24, fat: 0.016, color: '#efe2c0', seed: 3 });
  g.add(fat, bribe);
  // pay (day): fat slides from Poisson to Lustig, then bribe is laid on top
  const F0 = [-0.05, DH, -0.85], F1 = [0.62, DH, -0.6], B0 = [-0.42, DH, -0.82], B1 = [0.62, DH + 0.071, -0.6];
  const PUSH = 0.5; // his hand pushes the first half of the way; the envelope slides on
  const S0 = W.paid - 0.1, S1 = W.tower3 + 0.25, R0 = W.bribe - 0.35, R1 = W.top - 0.05;
  const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const fatAt = (t) => lerp3(F0, F1, ease((t - S0) / (S1 - S0)));
  const bribeAt = (t) => { const k = ease((t - R0) / (R1 - R0)); const p = lerp3(B0, B1, k); p[1] += 0.08 * Math.sin(Math.PI * k); return p; };
  // the x-ray: a glowing copy of the envelope, and the card inside
  const ghost = envelope({ label: '', w: 0.4, d: 0.24, fat: 0.016 });
  const xm = xray(ghost, '#59d8ff', { gain: 1.4, fill: 0.03 });
  g.add(ghost);
  const card = stampCard(0.34, 0.2); card.renderOrder = 10; g.add(card); // (drawn over the x-ray glow, so the red reads)
  const opaque = []; bribe.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; opaque.push(o.material); } });
  const X0 = W.fake - 0.35, X1 = W.fake + 0.15, X2 = W.lustig2 + 0.1, X3 = W.real2 + 0.2;
  const xk = (t) => (t < X0 ? 0 : t < X1 ? ease((t - X0) / (X1 - X0)) : t < X2 ? 1 : t < X3 ? 1 - ease((t - X2) / (X3 - X2)) : 0);
  const pulse = (t) => 1 + 0.12 * Math.max(0, 1 - Math.abs(t - W.real - 0.05) / 0.18) + 0.12 * Math.max(0, 1 - Math.abs(t - W.crooked - 0.05) / 0.18);
  for (const o of [fat, bribe, ghost]) o.traverse((m) => { m.userData.carried = true; });
  ghost.userData.floats = true; card.userData.floats = true;

  timed.push((t) => {
    const n = night(t);
    if (n) {
      fat.visible = false;
      bribe.position.set(...ENV); bribe.rotation.y = 0.12;
      const k = xk(t);
      for (const m of opaque) { m.opacity = 1 - k; m.depthWrite = k < 0.5; }
      bribe.visible = k < 0.999;
      ghost.visible = k > 0.001; ghost.position.set(ENV[0], ENV[1] + 0.001, ENV[2]); ghost.rotation.y = 0.12; xm.uniforms.uOpacity.value = k;
      card.visible = k > 0.001; card.position.set(ENV[0], ENV[1] + 0.008, ENV[2]); card.rotation.y = 0.12; card.scale.set(pulse(t), 1, pulse(t));
      card.material.opacity = k; card.material.transparent = true;
    } else {
      fat.visible = true; fat.position.set(...fatAt(t)); fat.rotation.y = -0.1;
      bribe.visible = true; bribe.position.set(...bribeAt(t)); bribe.rotation.y = 0.05;
      for (const m of opaque) { m.opacity = 1; m.depthWrite = true; }
      ghost.visible = false; card.visible = false;
    }
    lampLight.intensity = n ? 10 : 1.5;
  });

  // ---- the cast ----
  const cast = makeCast(g);
  // day: Poisson stands behind the desk, Lustig at its end
  const ps = cast.add('poisson', makeStickman({ ...POISSON, hat: 'none' }), { at: [-0.1, 0, -1.3], yaw: 0.45, face: 'worried' });
  const lus = cast.add('lustig', makeStickman(LUSTIG), { at: [1.15, 0, -0.5], yaw: -1.75, face: 'smug' });
  ps.at(S0 - 0.3).reach((t) => { const p = fatAt(Math.min(t, S0 + PUSH * (S1 - S0))); return [p[0] - 0.12, p[1] + 0.08, p[2]]; }, { hand: 'L', hold: PUSH * (S1 - S0) + 0.3 }).lookAt([0.3, DH, -0.7], { dur: 0.8 });
  ps.at(R0 - 0.3).reach((t) => { const p = bribeAt(Math.min(t, R0 + PUSH * (R1 - R0))); return [p[0] - 0.1, p[1] + 0.03, p[2]]; }, { hand: 'R', hold: PUSH * (R1 - R0) + 0.3 }).face('sad');
  ps.at(W.top + 0.2).lookAt([1.2, 1.4, -0.55], { dur: 0.6 });
  lus.at(-1).lookAt([-0.3, 1.4, -1.4]);
  lus.at(W.tower3).face('happy').lookAt([0.5, DH, -0.62], { dur: 0.6 });
  lus.at(W.top + 0.05).reach([0.7, DH + 0.11, -0.58], { hand: 'R', hold: 1.0 }).face('smug');
  // night: Poisson alone, seated
  const pn = cast.add('poisson_n', makeStickman({ ...POISSON, hat: 'none' }), { at: SEAT, yaw: 0, face: 'worried' });
  pn.at(-5).sit({ seat: 0.465, lean: 0.12 });
  pn.at(CUT.reveal - 1).lookAt([ENV[0], DH, ENV[2]], { dur: 0.5 });
  pn.at(W.quiet - 0.3).lookAt([0.4, 1.5, 2.6], { dur: 0.5 }).face('sad');
  const PH = [PHONE[0] + 0.03, DH + 0.2, PHONE[2] + 0.02];
  pn.at(W.call - 0.35).reach(PH, { hand: 'R', hold: W.bribe4 - W.call + 0.1 }).lookAt([PHONE[0], DH + 0.25, PHONE[2]], { dur: 0.5 }).face('stern');
  pn.at(W.confess - 0.1).lookAt([ENV[0], DH, ENV[2]], { dur: 0.45 }).face('worried');
  pn.at(W.bribe4 + 0.1).face('sad').lookAt([0.4, 1.4, 2.6], { dur: 0.7 });
  timed.push((t) => {
    const n = night(t);
    ps.actor.g.visible = lus.actor.g.visible = !n;
    pn.actor.g.visible = n;
    cast.update(t);
  });

  const shots = [
    { name: 'office (day): the payment, and the BRIBE on top', from: CUT.pay, to: CUT.station, in: 'cut', mood: DAYM, shadow: 7, pace: 'push', drift: 0.04,
      T: [CUT.pay, W.tower3, W.top, CUT.station],
      pos: [[-1.1, 1.8, 3.6], [-0.6, 1.72, 3.15], [-0.05, 1.68, 2.7], [-0.02, 1.67, 2.62]],
      look: [[0.25, 1.15, -0.8], [0.35, 1.0, -0.7], [0.58, 0.88, -0.6], [0.59, 0.87, -0.6]],
      fov: [42, 40, 38, 38], focus: [4.8, 4.0, 3.5, 3.4], K: 30, band: 0.05 },
    { name: 'office (night): the reveal, the BRIBE x-rayed, the telephone', from: CUT.reveal, to: CUT.end, in: 'push', mood: NIGHTM, shadow: 7, pace: 'push', drift: 0.04,
      tight: true, // (pulling back off the envelope, his head rises into the top of the frame, soft, before he is framed at 4 m)
      T: [CUT.reveal, W.bribe2, W.ask, W.would, W.real2, W.quiet, W.confess, CUT.end],
      pos: [[0.05, 1.52, 0.75], [0.0, 1.32, 0.5], [0.0, 1.29, 0.42], [0.0, 1.27, 0.36], [0.5, 1.6, 2.6], [0.4, 1.55, 2.35], [0.15, 1.5, 2.25], [0.12, 1.48, 2.15]],
      look: [[0.0, 0.7, -0.42], [0.0, 0.68, -0.42], [0.0, 0.68, -0.42], [0.0, 0.68, -0.42], [-0.05, 0.72, -0.8], [-0.05, 0.8, -0.9], [-0.2, 0.72, -0.8], [-0.2, 0.72, -0.8]],
      fov: [40, 38, 38, 38, 42, 40, 40, 40], focus: [1.45, 1.15, 1.06, 1.0, 3.6, 3.5, 3.15, 3.05], K: 30, band: 0.05 },
  ];
  return { g, cast, casts: [cast], shots, update(t) { for (const f of timed) f(t); } };
}
