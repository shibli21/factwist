// 030 place: the OFFICE of Desforts, the finance chief (controller-general), 1729. One visit, one flight (CUT.s3):
//   Desforts at his desk over the lottery plan; "so bondholders could get their money back" (he points at the pot);
//   a royal clerk pours a sack of the state's money into the pot; he leans over his plan; "That should give people a
//   reason to buy a ticket", smug, to us.
// Local space: floor y = 0, back wall at z = -3.2, side walls at x = -3.8 and +3.8, cameras at +z.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { fire, glint } from '@kit/toy/fx.js';
import { makeStickman, makeCast } from '@kit/actor';
import { coinChest, coinSack, candelabrum, flames, banner, frenchWindow, panelRoom, person, quill, stampSeal, bondPile, gold, ROYAL, CLARET, SERIF, drawFleur } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

export const OFFICE_MOOD = {
  ...MOOD.ROOM, sunDir: dir(-30, 36), sun: '#ffe0b4', sunI: 3.0,
  top: '#9aa08a', hor: '#efdcb4', gnd: '#5a4a3a', glow: 1.0, disc: 0, envI: 0.85,
  haze: '#d8c09a', hazeD: 0.01, charTint: '#fff4e0', charShadow: [0.82, 0.78, 0.82], bloom: 0.6, exposure: 0.9, sat: 1.1,
};
const DESK = { x: -0.2, z: -1.1, w: 2.0, d: 1.0, h: 0.85 };
const TOP = DESK.h;
const PLAN = [-0.25, TOP + 0.004, -1.05];
const CHEST = { x: 1.75, z: -0.85 };
const POUR0 = W.state + 0.05, POUR1 = W.pot + 0.2; // the sack is tipped over the pot
const FILL0 = POUR0 + 0.45, FILL1 = POUR1 - 0.3;

// the plan: a big sheet with the drum drawn on it, arrows from bonds to tickets to the drum, and the pot
function planTex() {
  return canvasTex(768, 576, (c, w, h) => {
    c.fillStyle = '#efe4c8'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#6a4a2a'; c.lineWidth = 8; c.strokeRect(12, 12, w - 24, h - 24);
    c.fillStyle = '#3a2a22'; c.textAlign = 'center'; c.font = `700 54px ${SERIF}`; c.fillText('PLAN DE LOTERIE', w / 2, 80);
    c.strokeStyle = '#3a2a22'; c.lineWidth = 5;
    // the drum
    c.beginPath(); c.ellipse(w * 0.5, h * 0.52, 110, 80, 0, 0, TAU); c.stroke();
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(w * 0.5 + i * 42, h * 0.52 - 76 + Math.abs(i) * 6); c.lineTo(w * 0.5 + i * 42, h * 0.52 + 76 - Math.abs(i) * 6); c.stroke(); }
    c.beginPath(); c.moveTo(w * 0.5 - 90, h * 0.66); c.lineTo(w * 0.5 - 130, h * 0.82); c.moveTo(w * 0.5 + 90, h * 0.66); c.lineTo(w * 0.5 + 130, h * 0.82); c.stroke();
    // bonds on the left, the pot on the right, arrows between
    for (let k = 0; k < 3; k++) { c.strokeRect(40 + k * 8, h * 0.38 + k * 8, 90, 110); }
    c.fillStyle = '#b3262a'; c.beginPath(); c.arc(w * 0.85, h * 0.6, 50, Math.PI, 0); c.lineTo(w * 0.85 + 50, h * 0.72); c.lineTo(w * 0.85 - 50, h * 0.72); c.fill();
    c.strokeStyle = '#b3262a'; c.lineWidth = 6;
    const arrow = (x0, y0, x1, y1) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); const a = Math.atan2(y1 - y0, x1 - x0); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - 18 * Math.cos(a - 0.5), y1 - 18 * Math.sin(a - 0.5)); c.lineTo(x1 - 18 * Math.cos(a + 0.5), y1 - 18 * Math.sin(a + 0.5)); c.closePath(); c.fill(); };
    arrow(150, h * 0.5, w * 0.5 - 125, h * 0.5);
    arrow(w * 0.5 + 125, h * 0.5, w * 0.85 - 40, h * 0.56);
    c.fillStyle = 'rgba(58,42,34,0.7)';
    for (let y = h * 0.86; y < h - 30; y += 16) c.fillRect(60, y, w - 120, 5);
    drawFleur(c, w * 0.85, h * 0.64, 22, '#f2c86a');
  });
}

export function buildOffice() {
  const g = new THREE.Group(), timed = [];
  const X0 = -3.8, X1 = 3.8, ZB = -3.2, H = 4.1;
  g.add(panelRoom({ X0, X1, ZB, ZF: 8, H, wall: '#bccab8', gilt: '#c2913a', floor: '#9a6236', seed: 21 }));
  const view = (c, w, h) => { c.fillStyle = 'rgba(110,120,140,0.6)'; for (let i = 0; i < 6; i++) { c.fillRect(i * 46, h * (0.6 + (i % 3) * 0.05), 40, h); c.beginPath(); c.moveTo(i * 46, h * (0.6 + (i % 3) * 0.05)); c.lineTo(i * 46 + 20, h * (0.52 + (i % 3) * 0.05)); c.lineTo(i * 46 + 40, h * (0.6 + (i % 3) * 0.05)); c.fill(); } };
  g.add(at(frenchWindow({ w: 1.2, h: 2.5, sill: 0.8, view, curtain: '#2f5a4a' }), 1.0, 0, ZB));
  // a fireplace on the back wall, with a fire, a mirror over it, a clock and candlesticks on the mantel
  const fp = new THREE.Group();
  at(fp, -2.0, 0, ZB + 0.01);
  g.add(fp);
  const marble = paint('#e8e0d2', { roughness: 0.3 });
  fp.add(M(rbox(1.6, 1.15, 0.4, 0.03), marble, { at: [0, 0.575, 0.2] }), M(rbox(1.8, 0.08, 0.5, 0.02), marble, { at: [0, 1.19, 0.25] }));
  fp.add(M(new THREE.PlaneGeometry(0.9, 0.75), matte('#1a1416', 0.9), { at: [0, 0.45, 0.405], cast: false }));
  for (const x of [-0.25, 0, 0.25]) fp.add(M(cyl(0.05, 0.6, 8), F.wood('#4a2e1c', 22), { at: [x * 0.8, 0.12, 0.45], rot: [0, x, Math.PI / 2] }));
  const fireFx = fire({ at: [-2.0, 0.18, ZB + 0.5], size: 0.32, smoke: false, seed: 4 });
  g.add(fireFx.g);
  const mirror = F.framed(1.1, 1.2, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#c8d6dc'); gr.addColorStop(1, '#8a9aa6'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.3)'; c.beginPath(); c.moveTo(w * 0.1, 0); c.lineTo(w * 0.4, 0); c.lineTo(w * 0.1, h * 0.5); c.fill(); }, { gilt: true });
  at(mirror, 0, 1.95, 0.05);
  fp.add(mirror);
  fp.add(at(F.wallClock(0.15), 0, 1.35, 0.25));
  const cdl = [candelabrum(0.42, 3), candelabrum(0.42, 3)];
  cdl.forEach((cb, i) => { at(cb, i ? 0.62 : -0.62, 1.23, 0.3); fp.add(cb); });
  // the king's arms in a banner, a bookcase, a globe, a portrait
  g.add(at(banner(0.9, 1.6), 2.95, 3.4, ZB + 0.05));
  const bc = F.bookcase({ w: 1.3, h: 2.5, d: 0.36, base: F.WALNUT, seed: 6 });
  at(bc, X1 - 0.2, 0, -0.4, -Math.PI / 2);
  g.add(bc);
  g.add(at(F.globe({ r: 0.24 }), -2.9, 0, -0.6));
  const port = F.framed(0.8, 1.0, (c, w, h) => { c.fillStyle = '#3a3a4a'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9b08a'; c.beginPath(); c.arc(w / 2, h * 0.38, w * 0.16, 0, TAU); c.fill(); c.fillStyle = '#e8e2d6'; c.beginPath(); c.ellipse(w / 2, h * 0.42, w * 0.28, h * 0.2, 0, Math.PI * 1.05, Math.PI * 1.95, false); c.fill(); c.fillStyle = CLARET; c.fillRect(w * 0.25, h * 0.58, w * 0.5, h * 0.42); }, { gilt: true });
  at(port, X0 + 0.03, 2.4, -1.4, Math.PI / 2);
  g.add(port);
  g.add(at(F.rug(3.4, 2.4, { seed: 3, field: '#7a3530', border: '#27344f' }), 0, 0.006, -0.2));

  // ---- the desk and what is on it ----
  const desk = F.desk({ w: DESK.w, d: DESK.d, h: DESK.h, base: F.WALNUT, leather: '#2f4a3b' });
  at(desk, DESK.x, 0, DESK.z);
  g.add(desk);
  const on = (o, x, z, ry = 0, y = TOP) => { o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  const plan = F.sheet(planTex(), 0.72, 0.54);
  on(plan, PLAN[0], PLAN[2], 0.04, PLAN[1]);
  on(F.inkwell(), 0.45, -1.42, -0.2);
  const qd = quill(); qd.position.set(0.5, TOP + 0.1, -1.45); qd.rotation.z = -0.35; g.add(qd);
  on(candelabrum(0.48, 5), -0.95, -1.42, 0);
  on(stampSeal(), 0.65, -0.82, 0);
  on(F.paperStack({ w: 0.3, d: 0.4, h: 0.1, seed: 12 }), -0.95, -0.85, 0.2);
  const bp = bondPile(3, 41); on(bp, 0.55, -1.0, -0.3);
  const chair = F.sideChair({ seat: 0.5, base: F.WALNUT, pad: CLARET });
  at(chair, DESK.x - 0.05, 0, -2.2, Math.PI);
  g.add(chair);
  const chair2 = F.sideChair({ seat: 0.5, base: F.WALNUT, pad: CLARET });
  at(chair2, -1.6, 0, 0.3, 0.6);
  g.add(chair2);

  // ---- the pot: an iron-bound chest on a low stand, filling as the clerk pours ----
  const stand = G(M(rbox(1.0, 0.3, 0.64, 0.02), F.wood('#5a3220', 23), { at: [0, 0.15, 0] }), M(rbox(1.04, 0.04, 0.68, 0.01), gold(0.25), { at: [0, 0.3, 0] }));
  at(stand, CHEST.x, 0, CHEST.z, -0.3);
  g.add(stand);
  const chest = coinChest({ w: 0.86, d: 0.54, h: 0.48 });
  at(chest, CHEST.x, 0.32, CHEST.z, -0.3);
  g.add(chest);
  timed.push((t) => chest.userData.setFill(0.35 + 0.65 * ease((t - FILL0) / (FILL1 - FILL0))));
  const MOUTH = [CHEST.x, 0.32 + 0.6, CHEST.z];
  // the falling coins: a stream from the sack's lip to the heap while it is tipped (pure function of t)
  const N = 46, coinGeo = cyl(0.024, 0.006, 12);
  const coins = new THREE.InstancedMesh(coinGeo, gold(0.16), N);
  coins.castShadow = true;
  g.add(coins);
  const LIP = [CHEST.x + 0.25, 1.35, CHEST.z - 0.05];
  const _o = new THREE.Object3D(), q = rng(7);
  const born = Array.from({ length: N }, (_, i) => ({ t0: FILL0 + ((FILL1 - FILL0) * i) / N, dx: (q() - 0.5) * 0.16, dz: (q() - 0.5) * 0.16, sp: q() * 10 }));
  timed.push((t) => {
    let n = 0;
    for (const b of born) {
      const a = t - b.t0, fall = LIP[1] - MOUTH[1] + 0.05;
      const dur = Math.sqrt((2 * fall) / 9.8);
      if (a < 0 || a > dur) continue;
      const k = a / dur;
      _o.position.set(LIP[0] + (MOUTH[0] + b.dx - LIP[0]) * k, LIP[1] - 4.9 * a * a, LIP[2] + (MOUTH[2] + b.dz - LIP[2]) * k);
      _o.rotation.set(b.sp + a * 9, 0, a * 7);
      _o.updateMatrix();
      coins.setMatrixAt(n++, _o.matrix);
    }
    coins.count = n;
    coins.instanceMatrix.needsUpdate = true;
  });

  // ---- light: a lamp over the desk, the fire's glow ----
  const l1 = new THREE.PointLight('#ffd9a0', 4, 8, 2); l1.position.set(-0.6, 2.6, 0.6);
  const l2 = new THREE.PointLight('#ff9a50', 2.5, 4, 2); l2.position.set(-2.0, 0.6, ZB + 0.9);
  g.add(l1, l2);
  g.updateMatrixWorld(true);
  const pts = [];
  g.traverse((o) => { if (o.userData.flames) for (const p of o.userData.flames) pts.push(o.localToWorld(new THREE.Vector3(...p)).toArray()); });
  const fl = flames(pts, { size: 1.1 });
  g.add(fl.g);

  // ---- the people ----
  const cast = makeCast(g);
  const desf = cast.add('desforts', person(makeStickman, 'desforts'), { at: [DESK.x, 0, -1.95], yaw: 0, face: 'calm' });
  const clerk = cast.add('clerk', person(makeStickman, 'clerk', { costume: { kind: 'suit', jacket: ROYAL, shirt: '#f6f0e0', tie: '#f6f0e0', square: '#f2c54e' }, glasses: false }), { at: [3.3, 0, 1.6], yaw: -2.3, face: 'calm' });
  const sack = coinSack();
  g.add(sack);
  cast.attach(sack, -10, clerk.actor.sockets.handR, { pos: [0, 0.02, 0.05], rot: [Math.PI, 0, 0] });
  clerk.at(-10).carry({ hand: 'R', carry: [0.45, -0.25, 0.5] });
  // Desforts: looks over his plan; to us on his name; points at the plan, then at the pot
  desf.at(CUT.s3 - 1).lookAt(PLAN, { dur: 1.6 });
  desf.at(W.desforts - 0.2).lookAt([0.3, 1.6, 6], { dur: 1.2 }).face('smug');
  desf.at(W.setUp).point(PLAN, { hand: 'R', hold: 1.0 });
  desf.at(W.bondholders).point(MOUTH, { hand: 'L', hold: 1.4 }).lookAt(MOUTH, { dur: 1.3 });
  desf.at(W.extra).lookAt(clerk, { dur: 1.2 }).nod(2);
  // he leans over his plan, both hands on the desk
  desf.at(W.looked - 0.2).lookAt([PLAN[0], TOP + 0.55, PLAN[2] + 0.6], { dur: 1.3 }).face('think');
  desf.at(W.looked - 0.2).reach([PLAN[0] - 0.42, TOP + 0.03, PLAN[2] - 0.12], { hand: 'L', hold: 1.4 });
  desf.at(W.looked - 0.15).reach([PLAN[0] + 0.42, TOP + 0.03, PLAN[2] - 0.12], { hand: 'R', hold: 1.4 });
  // "That should give people a reason to buy a ticket." Up, to us, smug, tapping the plan
  desf.at(W.that - 0.2).lookAt([0.4, 2.0, 6], { dur: 0.8 }).after(0.8).lookAt([0.4, 2.0, 6], { dur: 2.0 }).face('smug');
  desf.at(W.that).says(2.45);
  desf.at(W.reason - 0.25).tap([PLAN[0] + 0.1, TOP + 0.01, PLAN[2]], [W.reason, W.ticket], { hand: 'R' });
  // the clerk: in from the right with the sack, tips it over the pot, steps back
  clerk.at(W.lottery2 + 0.2).walkTo([CHEST.x + 0.8, 0, CHEST.z - 0.1], { speed: 1.6, yaw: -1.3 });
  clerk.at(POUR0).pour(sack, MOUTH, { hand: 'R', dur: POUR1 - POUR0, tilt: 1.9, grip: { pos: [0, 0.02, 0.05], rot: [Math.PI, 0, 0] } }).lookAt([2.8, 1.7, 6], { dur: POUR1 - POUR0 });
  clerk.at(POUR1 + 0.3).lookAt(desf, { dur: 1.5 }).after(1.5).walkTo([3.2, 0, 1.2], { speed: 1.3, yaw: -0.4 }).face('happy');

  const stars = glint([{ at: [CHEST.x, 0.95, CHEST.z + 0.1], size: 0.55, t0: W.pot }, { at: [CHEST.x - 0.2, 0.9, CHEST.z + 0.2], size: 0.4, t0: W.extra + 0.3 }]);
  g.add(stars.g);
  timed.push((t) => { fl.update(t); fireFx.update(t); stars.update(t); });

  const shots = [{
    name: 'office: Desforts, his lottery, the state tops up the pot, his plan, "a reason to buy a ticket"', from: CUT.s3, to: CUT.s4, in: 'whip', dir: -1, mood: OFFICE_MOOD, shadow: 7, band: 0.04,
    T: [CUT.s3, W.desforts + 0.1, W.lottery2, W.moneyBack, W.extra + 0.2, W.pot + 0.2, W.looked + 0.3, W.plan + 0.1, W.reason, CUT.s4],
    pos: [[1.4, 2.4, 6.6], [0.4, 2.0, 5.4], [-0.3, 2.5, 3.9], [0.9, 2.1, 4.6], [2.6, 1.6, 4.6], [2.7, 1.6, 4.8], [0.0, 1.75, 3.9], [-0.1, 1.8, 3.8], [-0.1, 1.8, 3.0], [-0.05, 1.75, 2.8]],
    look: [[0.0, 1.35, -1.6], [-0.15, 1.4, -1.9], [-0.2, 1.0, -1.3], [0.8, 1.1, -1.2], [2.0, 1.25, -1.1], [2.0, 1.25, -1.1], [-0.22, 1.05, -1.3], [-0.22, 1.15, -1.45], [-0.2, 1.4, -1.85], [-0.2, 1.4, -1.85]],
    fov: [34, 31, 33, 34, 33, 32, 34, 33, 31, 31], focus: [8.6, 7.4, 6.0, 6.3, 6.0, 6.2, 5.0, 5.2, 4.9, 4.7], K: 70,
  }];
  const labels = [
    ['DESFORTS', { at: [DESK.x, 2.25, -1.95], from: W.desforts - 0.05, to: W.bondholders - 0.2, size: 0.05 }],
    ['FINANCE CHIEF', { at: [DESK.x, 2.02, -1.95], from: W.desforts + 0.15, to: W.bondholders - 0.2, size: 0.036, rim: '#f6c35a' }],
    ['+ STATE MONEY', { at: [CHEST.x, 1.75, CHEST.z], from: W.extra, to: W.looked - 0.1, size: 0.05, icon: 'tri', rim: '#f6c35a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
