// 017 place: her 122nd BIRTHDAY, 1997, in the bright lounge of the home where she lived her last years. ONE flight
// (CUT.s9): the cake and 122, the oldest person ever recorded, then in on her for her verdict.
// Local space: floor y = 0, back wall (with the window) at z = -2.6, side walls at x = -3.2 and +3.2, the fourth wall
// missing: the camera stands at +z and looks toward -z. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { glint, smoke } from '@kit/toy/fx.js';
import { makeStickman, makeCast } from '@kit/actor';
import { armchair, sideboard, cake, balloon, present, bunting, photoFrame, planter, arlesSkyline, wallCalendar } from '../props.js';
import { CALMENT, NURSE } from '../cast.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const TAU = Math.PI * 2;
const X0 = -3.2, X1 = 3.2, ZB = -2.6, ZF = 6, H = 3.1, WT = 0.24;
const WIN = { x: -1.3, w: 1.8, sill: 0.85, top: 2.7 };

export const LOUNGE_MOOD = {
  ...MOOD.ROOM, sunDir: dir(155, 32), sun: '#fff0d4', sunI: 4.0,
  top: '#a8b4c4', hor: '#f4e6cc', gnd: '#6a5a4a', glow: 1.0, disc: 0, envI: 1.0,
  haze: '#e8dcc4', hazeD: 0.01, charTint: '#fffaf0', charShadow: [0.86, 0.84, 0.88], bloom: 0.5, exposure: 0.7, sat: 1.1,
};
const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });

export function buildParty() {
  const g = new THREE.Group(), timed = [];
  const wallTex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#b9c29a'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,240,0.18)'; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 12, h); }, { repeat: [12, 3] });
  const wallM = mapped(wallTex, 0.92);

  // ---- shell ----
  const fl = F.parquetTex('#b88a5a', 9).clone();
  fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(7 / 1.4, (ZF - ZB) / 1.4); fl.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(7, ZF - ZB), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.16 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, (ZF + ZB) / 2], cast: false }));
  const wx0 = WIN.x - WIN.w / 2, wx1 = WIN.x + WIN.w / 2;
  g.add(box(X0 - WT, wx0, 0, H, ZB - WT, ZB, wallM), box(wx1, X1 + WT, 0, H, ZB - WT, ZB, wallM), box(wx0, wx1, 0, WIN.sill, ZB - WT, ZB, wallM), box(wx0, wx1, WIN.top, H, ZB - WT, ZB, wallM));
  g.add(box(X0 - WT, X0, 0, H, ZB - WT, ZF, wallM), box(X1, X1 + WT, 0, H, ZB - WT, ZF, wallM), box(X0 - WT, X1 + WT, H, H + 0.2, ZB - WT, ZF, matte('#f4ecdc', 0.95)));
  const skirt = paint('#f4efe2', { roughness: 0.4 });
  g.add(box(X0, X1, 0, 0.12, ZB, ZB + 0.03, skirt, { cast: false }), box(X0, X0 + 0.03, 0, 0.12, ZB, ZF, skirt, { cast: false }), box(X1 - 0.03, X1, 0, 0.12, ZB, ZF, skirt, { cast: false }));
  g.add(box(X0, X1, 0.92, 0.97, ZB, ZB + 0.03, skirt, { cast: false })); // dado rail
  const win = F.sashWindow({ w: WIN.w, sill: WIN.sill, top: WIN.top, blind: 2.5, wall: WT, color: '#f4efe2', curtain: '#3f7a6a' });
  win.position.set(WIN.x, 0, ZB);
  g.add(win);
  const sky = arlesSkyline({ seed: 21, n: 12, span: 60, z: -20 });
  sky.position.set(WIN.x, -5, ZB);
  g.add(sky);
  for (let i = 0; i < 6; i++) g.add(M(new THREE.IcosahedronGeometry(1.8, 1), new THREE.MeshStandardMaterial({ color: ['#6f9a48', '#86ad52'][i % 2], roughness: 0.95, flatShading: true }), { at: [WIN.x - 6 + i * 2.4, -1.5 + (i % 2), ZB - 8], cast: false }));
  g.add(at(F.radiator({ w: 1.4, color: '#f4efe2' }), WIN.x, 0, ZB + 0.12));

  // ---- her armchair, the side table with the cake, presents and balloons, flowers ----
  const ARM = { x: -0.35, z: -1.0, yaw: 0.18 };
  g.add(at(armchair({ fabric: '#3f7a8a', seat: 0.46 }), ARM.x, 0, ARM.z, ARM.yaw));
  const TBL = { x: 0.68, z: -0.62, h: 0.66 };
  const tb = F.smallTable({ w: 0.75, d: 0.6, h: TBL.h, base: F.OAK });
  at(tb, TBL.x, 0, TBL.z, -0.15);
  g.add(tb);
  g.add(M(cyl(0.36, 0.006, 32), matte('#fbf7ee', 0.9), { at: [TBL.x, TBL.h + 0.004, TBL.z], cast: false })); // doily
  const ck = cake({ text: '122', candles: 12, color: '#fbf2e2', icing: '#f2a0b4', r0: 0.22 });
  at(ck, TBL.x, TBL.h + 0.008, TBL.z, -0.3);
  g.add(ck);
  for (const [c, r2, x, z, s] of [['#3f7fd0', '#f2c230', 1.3, -0.95, 0.26], ['#d9342c', '#f4efe2', 1.55, -0.6, 0.2], ['#49a36a', '#d9342c', 1.2, -0.45, 0.17]]) g.add(at(present(c, r2, s), x, 0, z, x));
  const balloons = [['#d9342c', -1.0, 1.95, -1.35], ['#f2c230', -0.7, 2.15, -1.55], ['#3f7fd0', -1.25, 2.25, -1.6], ['#e88aa0', 1.05, 2.0, -1.2], ['#49a36a', 1.35, 2.2, -1.35]].map(([c, x, y, z], i) => {
    const b = balloon(c, y - 0.75);
    b.userData.floats = true; // balloons: meant to be in the air
    b.position.set(x, y, z);
    g.add(b);
    return { b, x, y, z, i };
  });
  timed.push((t) => { for (const { b, x, y, z, i } of balloons) { b.position.set(x + 0.03 * Math.sin(t * 0.9 + i), y + 0.025 * Math.sin(t * 1.3 + i * 2), z); b.rotation.z = 0.05 * Math.sin(t * 0.8 + i); } });
  // flowers in a vase on the sideboard, cards, photographs
  const sb = sideboard({ w: 1.5, h: 0.9, d: 0.45, base: F.OAK });
  at(sb, 1.75, 0, ZB + 0.25);
  g.add(sb);
  const vase = G(M(lathe([[0, 0], [0.08, 0], [0.1, 0.12], [0.06, 0.28], [0.07, 0.32], [0, 0.32]], 18), paint('#f4efe2', { roughness: 0.15 })));
  const fr = rng(5);
  for (let i = 0; i < 14; i++) vase.add(M(new THREE.SphereGeometry(0.05, 8, 6), matte(['#d9342c', '#f2c230', '#f4efe2', '#e88aa0'][i % 4], 0.7), { at: [(fr() - 0.5) * 0.3, 0.42 + fr() * 0.2, (fr() - 0.5) * 0.2] }));
  for (let i = 0; i < 8; i++) vase.add(M(cyl(0.008, 0.3, 4), matte('#4f7a3c', 0.8), { at: [(fr() - 0.5) * 0.1, 0.38, (fr() - 0.5) * 0.1], rot: [(fr() - 0.5) * 0.5, 0, (fr() - 0.5) * 0.5] }));
  at(vase, 1.3, 0.9, ZB + 0.25);
  g.add(vase);
  for (let i = 0; i < 4; i++) { const card = G(M(rbox(0.16, 0.2, 0.006, 0.002), paint(['#f4efe2', '#e88aa0', '#7fb8e6', '#f2c230'][i], { roughness: 0.5 }))); card.position.set(1.65 + i * 0.16, 0.9 + 0.1, ZB + 0.3); card.rotation.set(-0.15, (i - 1.5) * 0.2, 0); g.add(card); }
  g.add(at(photoFrame('woman', { seed: 4 }), 2.3, 0.9, ZB + 0.22, -0.2));
  // banner: JOYEUX ANNIVERSAIRE over the window, bunting along the wall, a 122 placard
  const ban = M(new THREE.PlaneGeometry(2.4, 0.36), mapped(signTex(['JOYEUX ANNIVERSAIRE'], { w: 1024, h: 160, bg: '#f2c230', fg: '#7a2f2b', border: '#d9342c' }), 0.5), { at: [0.2, 2.85, ZB + 0.03], cast: false });
  g.add(ban);
  g.add(bunting([X0 + 0.05, 2.75, ZB + 0.2], [X0 + 0.05, 2.75, 1.5], 12, 0.35), bunting([1.5, 2.8, ZB + 0.04], [X1 - 0.05, 2.8, ZB + 0.04], 8, 0.25));
  const clock = F.wallClock(0.2); clock.position.set(2.4, 2.1, ZB); g.add(clock);
  g.add(at(F.framed(0.62, 0.46, (c, w, h) => { c.fillStyle = '#e8c88a'; c.fillRect(0, 0, w, h); c.fillStyle = '#6a8ab0'; c.fillRect(0, h * 0.5, w, h * 0.5); c.fillStyle = '#f4efe2'; c.beginPath(); c.arc(w * 0.7, h * 0.3, h * 0.12, 0, TAU); c.fill(); }, { gilt: true }), X0, 1.8, -1.0, Math.PI / 2));
  g.add(at(F.framed(0.4, 0.52, (c, w, h) => { c.fillStyle = '#d8ccb0'; c.fillRect(0, 0, w, h); c.fillStyle = '#efe6d6'; c.beginPath(); c.arc(w / 2, h * 0.4, w * 0.2, 0, TAU); c.fill(); c.fillStyle = '#efece6'; c.beginPath(); c.arc(w / 2, h * 0.32, w * 0.22, Math.PI, TAU); c.fill(); c.fillStyle = '#6a5a9a'; c.beginPath(); c.ellipse(w / 2, h, w * 0.36, h * 0.3, 0, 0, TAU); c.fill(); }, { seed: 6 }), X0, 1.75, 0.5, Math.PI / 2));
  g.add(at(F.rug(2.6, 1.8, { seed: 9, field: '#3f7a8a', border: '#f2c230', cream: '#fbf2e2' }), 0.2, 0, -0.4));
  g.add(at(planter('round', 11), wx1 + 0.45, 0, ZB + 0.35), at(F.sideChair({ pad: '#3f7a8a' }), -2.2, 0, -0.3, 0.6));
  const lampS = G(M(lathe([[0, 0], [0.12, 0], [0.04, 0.05], [0.025, 1.4], [0, 1.4]], 16), brass(0.2)), M(lathe([[0.25, 1.32], [0.15, 1.62], [0, 1.62]], 20), new THREE.MeshStandardMaterial({ color: '#f6ead0', roughness: 0.9, emissive: new THREE.Color('#f2c88a'), emissiveIntensity: 0.4, side: THREE.DoubleSide })));
  g.add(at(lampS, -1.35, 0, -1.6));
  g.add(at(wallCalendar(1997, 'FÉVRIER', { day: 21 }), -2.4, 1.75, ZB + 0.02));
  const pl = new THREE.PointLight('#fff0d6', 2.8, 10, 2); pl.position.set(0.3, 2.5, 2.2);
  const pl2 = new THREE.PointLight('#ffdcae', 1.4, 4, 2); pl2.position.set(-1.35, 1.45, -1.6);
  g.add(pl, pl2);

  // ---- the people: Calment (122) in her armchair; a nurse beside her who claps ----
  const cast = makeCast(g);
  const cal = cast.add('cal', makeStickman(CALMENT[122]), { at: [ARM.x, 0, ARM.z + 0.05], yaw: ARM.yaw, face: 'happy' });
  cal.at(-10).sit({ seat: 0.48, lean: 0.06, blend: 0 });
  cal.at(CUT.s9).lookAt([TBL.x + 0.2, TBL.h + 0.4, 1.2], { dur: W.oldest - CUT.s9 }); // toward the cake and us
  cal.at(W.oldest + 0.1).lookAt([0.4, 1.3, 4], { dur: 1.2 }).face('calm');
  cal.at(W.verdict - 0.1).lookAt([0.3, 1.25, 4.5], { dur: 3 }).face('smug');
  cal.at(W.inLife).says(W.deals + 0.3 - W.inLife);
  cal.at(W.bad - 0.1).shrug(0.9, { face: 'smug' });
  const nurse = cast.add('nurse', makeStickman(NURSE), { at: [1.1, 0, -1.5], yaw: -0.35, face: 'happy' });
  nurse.at(CUT.s9).lookAt(cal, { dur: 10 });
  nurse.at(W.h122 + 0.05).cheer(1.1);

  // ---- effects: candle flames flicker, glints ----
  const stars = glint([{ at: [TBL.x + 0.1, TBL.h + 0.35, TBL.z + 0.1], size: 0.2, t0: W.h122 + 0.2 }, { at: [1.3, 1.5, ZB + 0.35], size: 0.18, t0: W.recorded }]);
  g.add(stars.g);
  const wisp = smoke({ at: [TBL.x, TBL.h + 0.4, TBL.z], rate: 3, life: 2, rise: 0.25, drift: [0.03, 0], size: [0.03, 0.12], color: '#fff6e6', opacity: 0.12, seed: 9, soft: true });
  g.add(wisp.g);
  timed.push((t) => { stars.update(t); wisp.update(t); ck.userData.flames.forEach((fm, i) => { const k = 1 + 0.12 * Math.sin(t * 21 + i * 1.9); fm.scale.set(k, 1.9 * k, k); }); });

  function update(t) {
    const mins = 16 * 60 + t / 60, hands = clock.userData.hands;
    hands.s.rotation.z = -((t % 60) / 60) * TAU; hands.m.rotation.z = -((mins % 60) / 60) * TAU; hands.h.rotation.z = -((mins / 60) / 12) * TAU;
    for (const f of timed) f(t);
    cast.update(t);
  }
  update(0);

  const shots = [{
    // ONE flight: on her and the cake, a little round and up for "oldest", then in on her face for the verdict
    name: 'party: 122, the oldest person ever recorded; her verdict', from: CUT.s9, to: CUT.end, in: 'whip', dir: 1, mood: LOUNGE_MOOD, pace: 'push', shadow: 7, hazeD: 0.01, band: 0.03,
    T: [CUT.s9, W.h122, W.oldest + 0.3, W.verdict, W.bad, CUT.end],
    pos: [[1.15, 1.45, 3.1], [0.95, 1.5, 2.85], [0.25, 1.75, 3.4], [0.1, 1.5, 2.9], [0.0, 1.35, 2.45], [-0.05, 1.32, 2.3]],
    look: [[0.05, 0.95, -0.85], [0.05, 0.95, -0.85], [-0.05, 1.05, -0.9], [-0.25, 1.0, -0.95], [-0.3, 1.0, -0.95], [-0.3, 1.0, -0.95]],
    fov: [36, 35, 38, 34, 32, 32], focus: [4.1, 3.8, 4.4, 3.9, 3.45, 3.3], K: [40, 42, 38, 44, 48, 50],
  }];
  const labels = [
    ['122', { at: [TBL.x - 0.3, TBL.h + 0.8, TBL.z], from: W.h122, to: W.verdict - 0.1, size: 0.075, rim: '#f6c35a' }],
    ['OLDEST PERSON EVER RECORDED', { at: [ARM.x + 0.2, 1.95, ARM.z], from: W.oldest, to: W.verdict - 0.1, size: 0.04, icon: 'tick', rim: '#49d67c' }],
  ];
  return { g, cast, shots, labels, update, events: () => cast.events() };
}
