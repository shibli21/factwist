// 103 place: the Champ de Mars under the Eiffel Tower. Two flights:
//   day (CUT.tower, GOLDEN)  the hook: wide on the tower, pushing down to Lustig at the front-right pier, where he slaps a
//                            SOLD board on the stone ("sold") and a second one ("came back"), then turns to us, smug
//   night (CUT.night, NIGHT) the return: Lustig shakes a new buyer's hand under the lit arch; the police run in with
//                            lanterns; Lustig flees past the Morris column with the liner poster (America)
// The tower is the kit's eiffelTower (h 96 m), its centre at the origin; +z is the side the camera works from.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pebbles, tufts, tree, grassTex, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { eiffelTower } from '@kit/toy/landmarks.js';
import { makeCast, makeStickman, ease, back } from '@kit/actor';
import { LUSTIG, POLICE, BUYER, soldSign, parisLamp, morrisColumn, poster, linerArt, parkBench } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const H = 96;
const DAY = { ...sunAt(MOOD.GOLDEN, 38, 20), hazeD: 0.0028 };
const NIGHT = { ...MOOD.NIGHT, sunI: 0.9, envI: 0.7, hazeD: 0.006, exposure: 1.08 };

function gravelTex(seed = 1) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#cdb68e'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = r(); c.fillStyle = v < 0.5 ? `rgba(120,96,64,${0.15 + r() * 0.2})` : `rgba(245,230,200,${0.15 + r() * 0.25})`; c.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
  }, { repeat: [60, 60] });
}
// A Haussmann block for the far ring of Paris: cream stone, rows of windows, a grey-blue mansard roof.
function haussmann(w, d, h, seed) {
  const r = rng(seed), g = new THREE.Group();
  const tex = canvasTex(256, 256, (c, W, Hh) => {
    c.fillStyle = ['#e9dcc0', '#e2d2b2', '#efe3c8'][seed % 3]; c.fillRect(0, 0, W, Hh);
    for (let y = 30; y < Hh - 10; y += 44) for (let x = 12; x < W - 10; x += 30) { c.fillStyle = '#6d7a8c'; c.fillRect(x, y, 14, 26); }
    c.fillStyle = 'rgba(120,100,80,0.3)'; for (let y = 26; y < Hh; y += 44) c.fillRect(0, y, W, 3);
  }, { repeat: [Math.max(1, Math.round(w / 8)), Math.max(1, Math.round(h / 10))] });
  g.add(M(new THREE.BoxGeometry(w, h, d), mapped(tex, 0.8), { at: [0, h / 2, 0], cast: false }));
  const roof = M(new THREE.CylinderGeometry(d * 0.35, d * 0.55, w, 4, 1), matte('#5f6b80', 0.6), { at: [0, h + d * 0.18, 0], cast: false });
  roof.rotation.set(0, 0, Math.PI / 2); roof.scale.set(1, 1, 1);
  g.add(roof);
  for (let i = 0; i < 3; i++) g.add(M(rbox(0.8, 2.4, 0.8, 0.05), matte('#a8705a', 0.8), { at: [(r() - 0.5) * w * 0.8, h + d * 0.4, 0], cast: false }));
  return g;
}

export function buildTower() {
  const g = new THREE.Group(), timed = [];
  const isNight = (t) => t >= CUT.night - 0.5;
  // ---- ground: gravel paths, lawns either side, scatter ----
  g.add(M(new THREE.PlaneGeometry(900, 900), mapped(gravelTex(3), 0.95), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(60, 300), mapped(grassTex(4, '#6f8a4a', [20, 100]), 1), { rot: [-Math.PI / 2, 0, 0], at: [s * 62, 0.01, 120], cast: false }));
  g.add(pebbles([8, 18, 26, 36], 900, 7, ['#b8a07a', '#a89068', '#cbb48e', '#8a7658']));
  g.add(pebbles([-12, 20, 6, 36], 700, 8, ['#b8a07a', '#a89068', '#cbb48e', '#8a7658']));
  g.add(tufts([-40, 30, 40, 120], 1600, 5, (x) => Math.abs(x) > 32));

  // ---- the tower ----
  const tower = eiffelTower({ h: H, lights: true });
  g.add(tower);
  const lamps = tower.userData.lamps;
  // a brass plaque on the pier we work at
  const [px, py, pz] = tower.userData.pier(1, 1), [pw, , pd] = tower.userData.pierSize(1, 1);
  const FACE = pz + pd / 2; // the pier's front face (z)
  const plaque = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#c9963a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a5420'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#4a3010'; c.font = 'bold 34px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TOUR EIFFEL', w / 2, 46); c.font = '26px Georgia, serif'; c.fillText('1889', w / 2, 88); });
  g.add(M(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshStandardMaterial({ map: plaque, roughness: 0.3, metalness: 0.6 }), { at: [px + 1.7, 1.9, FACE + 0.004], cast: false }));

  // ---- dressing: lamps, benches, trees, kiosk, column, the city ring ----
  const lampSpots = [[9.5, 26], [24, 26], [-9.5, 26], [-24, 26], [9.5, 40], [-9.5, 40]];
  const lampGlow = [];
  for (const [x, z] of lampSpots) { const l = parisLamp(3.6, true); at(l, x, 0, z); g.add(l); lampGlow.push(l.children[l.children.length - 1]); }
  for (const [x, z, ry] of [[13.5, 27.5, Math.PI], [-13.5, 27.5, Math.PI], [26, 31, -Math.PI / 2], [-26, 31, Math.PI / 2]]) g.add(at(parkBench(1.8), x, 0, z, ry));
  for (let i = 0; i < 14; i++) for (const s of [-1, 1]) g.add(at(tree(9 + (i % 3), 20 + i + (s > 0 ? 50 : 0)), s * (36 + (i % 2) * 6), 0, 20 + i * 9));
  for (let i = 0; i < 10; i++) for (const s of [-1, 1]) g.add(at(tree(10, 90 + i), s * (30 + i * 9), 0, -40 - (i % 3) * 6));
  // the lift ticket kiosk by the pier
  const kiosk = new THREE.Group();
  kiosk.add(M(rbox(1.6, 2.2, 1.3, 0.04), paint('#2f5a46', { roughness: 0.35 }), { at: [0, 1.1, 0] }));
  kiosk.add(M(lathe([[1.15, 0], [1.1, 0.1], [0.7, 0.5], [0.1, 0.8], [0, 0.85]], 6), paint('#2f5a46', { roughness: 0.3 }), { at: [0, 2.2, 0], rot: [0, Math.PI / 6, 0] }));
  kiosk.add(M(new THREE.PlaneGeometry(1.2, 0.3), mapped(canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#f2e6c8'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2430'; c.font = 'bold 34px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ASCENSEUR', w / 2, h / 2 + 2); }), 0.6), { at: [0, 1.85, 0.66], cast: false }));
  kiosk.add(M(new THREE.PlaneGeometry(0.9, 0.6), new THREE.MeshStandardMaterial({ color: '#e9d8a8', emissive: '#ffcf80', emissiveIntensity: 0.25 }), { at: [0, 1.25, 0.66], cast: false }));
  g.add(at(kiosk, 24.5, 0, 22.5, -0.3));
  // the Morris column with the liner poster, for the flight to America
  const column = morrisColumn([
    poster('#f2e6c8', '#1d1c24', [{ t: 'PARIS', s: 34, y: 0.12 }, { t: 'NEW YORK', s: 40, y: 0.24 }], linerArt),
    poster('#c23a34', '#fbf3e0', [{ t: 'CIRQUE', s: 44, y: 0.3 }, { t: 'MEDRANO', s: 30, y: 0.45 }]),
    poster('#2f6aa0', '#fbf3e0', [{ t: 'OPÉRA', s: 46, y: 0.3 }, { t: 'CE SOIR', s: 30, y: 0.45 }]),
    poster('#f2c230', '#1d1c24', [{ t: 'CHOCOLAT', s: 40, y: 0.3 }, { t: 'MENIER', s: 34, y: 0.45 }]),
  ]);
  column.rotation.y = -0.35;
  g.add(at(column, -3.4, 0, 28.0, -0.17 + Math.PI / 2)); // (in the left of the night frame: the liner poster, PARIS - NEW YORK)
  // the city ring
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI * 0.1 + (i / 26) * Math.PI * 2.2, R = 190 + (i % 4) * 22;
    const b = haussmann(26 + (i % 3) * 8, 14, 18 + (i % 4) * 3, i);
    b.position.set(Math.sin(a) * R, 0, Math.cos(a) * R * 0.9 - 20);
    b.rotation.y = a + Math.PI;
    g.add(b);
  }

  // ---- the SOLD boards ----
  const sign1 = soldSign(1), sign2 = soldSign(2);
  const S1 = [px + 0.45, 1.62, FACE + 0.004], S2 = [px + 0.3, 1.2, FACE + 0.045];
  g.add(sign1, sign2);
  sign2.userData.carried = true; // (in his hand on its way to the pier: the hand does not meet it)
  // board 2 leans against the pier at Lustig's left until he picks it up
  const LEAN = { pos: [px - 0.98, 0.0, FACE + 0.2], rot: [-0.2, 0.25, 0] };

  // ---- the cast ----
  const cast = makeCast(g);
  const LZ = FACE + 0.38, LX = px - 0.36;
  const lus = cast.add('lustig', makeStickman(LUSTIG), { at: [LX, 0, LZ], yaw: Math.PI - 0.15, face: 'smug' });
  const CAM_END = [13.9, 1.5, 25.6];
  // board 1: his right hand is on it as it lands, then lets go
  lus.at(-0.4).reach([S1[0] - 0.56, S1[1] - 0.2, S1[2] + 0.05], { hand: 'R', hold: 0.75 });
  // board 2: he picks it up off the pier's foot and slaps it on beside the first
  lus.at(W.then - 0.05).lookAt([LEAN.pos[0], 0.5, LEAN.pos[2]], { dur: 0.8 });
  lus.at(W.then + 0.02).reach([LEAN.pos[0] + 0.05, 0.62, LEAN.pos[2] + 0.02], { hand: 'L', hold: 0.32 });
  lus.at(W.then + 0.3).reach([S2[0] - 0.42, S2[1], S2[2] + 0.05], { hand: 'R', hold: W.back + 0.35 - W.then - 0.3 });
  // then he turns to us
  lus.at(W.sell - 0.3).turnTo(-0.65, { dur: 0.5 }).lookAt(CAM_END, { dur: 1.2 }).face('smug');
  lus.at(W.sell - 0.1).face('laugh', 0.5);

  // the boards: where they are at t (board 1 slams in from his hand; board 2 rides in his hand, then is slapped on)
  const slap1 = 0.18, slap2 = W.back + 0.02;
  const _p = new THREE.Vector3();
  timed.push((t) => {
    const k1 = back((t + 0.15) / (slap1 + 0.15));
    sign1.position.set(S1[0], S1[1], S1[2] + 0.28 * (1 - k1));
    sign1.rotation.set(0, 0, 0.05 * (1 - k1));
    sign1.scale.setScalar(1 + 0.05 * Math.max(0, 1 - Math.abs(t - slap1) / 0.12));
    const night = isNight(t);
    sign1.visible = sign2.visible = !night;
    if (t < W.then + 0.36) {
      sign2.position.set(...LEAN.pos); sign2.position.y = 0.33;
      sign2.rotation.set(...LEAN.rot);
    } else if (t < slap2) {
      // in his left hand: a straight lift from the pier's foot to the slap spot
      const k = ease((t - W.then - 0.36) / (slap2 - W.then - 0.36));
      sign2.position.set(LEAN.pos[0] + (S2[0] - LEAN.pos[0]) * k, 0.33 + (S2[1] - 0.33) * k + 0.25 * Math.sin(Math.PI * k), LEAN.pos[2] + (S2[2] + 0.25 - LEAN.pos[2]) * k);
      sign2.rotation.set(LEAN.rot[0] * (1 - k), LEAN.rot[1] * (1 - k), 0.1 * k);
    } else {
      const k = back((t - slap2) / 0.12);
      sign2.position.set(S2[0], S2[1], S2[2] + 0.25 * (1 - k));
      sign2.rotation.set(0, 0, 0.1);
    }
    sign2.scale.setScalar(1 + 0.05 * Math.max(0, 1 - Math.abs(t - slap2) / 0.12));
  });
  const dust = puffs();
  g.add(dust.g);
  dust.burst(slap1, [S1[0], S1[1] - 0.2, S1[2] + 0.1], { count: 7, size: 0.22, color: '#e8d6b0', life: 0.6, spread: 0.5, opacity: 0.55, seed: 3 });
  dust.burst(slap2, [S2[0], S2[1] - 0.2, S2[2] + 0.1], { count: 7, size: 0.22, color: '#e8d6b0', life: 0.6, spread: 0.5, opacity: 0.55, seed: 4 });

  // ---- night: a new buyer, the police, the flight ----
  const ncast = makeCast(g);
  // they face each other across x, both turned a little to the camera (+z), so both faces read
  const NL = [-0.8, 0, 26.0], NB = [-1.75, 0, 26.0];
  const nl = ncast.add('lustig_n', makeStickman(LUSTIG), { at: [1.6, 0, 26.9], yaw: -1.6, face: 'smug', touch: ['buyer'] });
  const buyer = ncast.add('buyer', makeStickman(BUYER), { at: NB, yaw: 0.95, face: 'happy', touch: ['lustig_n'] });
  nl.at(CUT.night - 1.2).walkTo(NL, { speed: 1.3, yaw: -0.95 });
  nl.at(W.came2).point([-2, 14, 4], { hand: 'R', hold: 0.6 }).face('smug');
  const HAND = [(NL[0] + NB[0]) / 2, 1.0, (NL[2] + NB[2]) / 2 + 0.22];
  nl.at(W.found - 0.15).reach(HAND, { hand: 'R', hold: 0.95 });
  buyer.at(W.found - 0.12).reach([HAND[0], HAND[1], HAND[2]], { hand: 'R', hold: 0.9 }).nod(2);
  // the police come in from the right, behind the buyer, lanterns up
  const cops = [];
  const lantern = () => {
    const l = new THREE.Group();
    l.add(M(cyl(0.07, 0.18, 8), new THREE.MeshStandardMaterial({ color: '#ffe0a0', emissive: '#ffc060', emissiveIntensity: 2.5 }), { at: [0, -0.14, 0], cast: false }));
    l.add(M(cyl(0.08, 0.02, 8), paint('#1d1c22'), { at: [0, -0.04, 0] }), M(cyl(0.08, 0.02, 8), paint('#1d1c22'), { at: [0, -0.24, 0] }));
    l.add(M(new THREE.TorusGeometry(0.05, 0.008, 6, 12, Math.PI), paint('#1d1c22'), { at: [0, 0, 0] }));
    const pl = new THREE.PointLight('#ffc070', 6, 7, 2); pl.position.set(0, -0.14, 0); l.add(pl);
    return l;
  };
  [[4.6, 0, 23.2], [5.6, 0, 24.4]].forEach((p0, i) => {
    const c = ncast.add('cop' + i, makeStickman(POLICE), { at: p0, yaw: -1.5, face: 'angry' });
    const lan = lantern();
    g.add(lan);
    c.at(CUT.night - 1).hold(lan, { hand: 'R', grip: 'carry', carry: [0.5, 0.1, 0.55] });
    c.at(W.police - 0.9 + i * 0.15).jogTo([0.35 + i * 1.05, 0, 24.9 + i * 1.1], { speed: 3.2, yaw: -1.9 }).face('angry');
    cops.push(c);
  });
  nl.at(W.police + 0.1).lookAt([2.5, 1.5, 24.5], { dur: 0.6 }).face('shock');
  buyer.at(W.police + 0.25).lookAt([2.5, 1.5, 24.5], { dur: 0.6 }).face('wide');
  nl.at(W.fled - 0.45).jogTo([-0.9, 0, 27.4], { speed: 3.6 }).then.jogTo([-2.6, 0, 28.9], { speed: 3.6 }).then.jogTo([-6.8, 0, 30.2], { speed: 4.2 });
  buyer.at(W.fled + 0.1).lookAt([-3, 1.4, 30], { dur: 0.6 }).face('shock');
  const steps = puffs();
  g.add(steps.g);
  for (const e of ncast.events()) if (e.kind === 'step' && e.t > CUT.night) steps.burst(e.t, [e.pos[0], 0.05, e.pos[2]], { count: 3, size: 0.2, color: '#9a8a70', life: 0.5, spread: 0.2, opacity: 0.3, seed: Math.round(e.t * 100) });
  // a night lamp over the meeting place, so faces read
  const key = new THREE.PointLight('#ffd49a', 0, 14, 2);
  key.position.set(-1.2, 4.0, 28.6);
  g.add(key);

  timed.push((t) => {
    const night = isNight(t);
    lamps.visible = night;
    for (const l of lampGlow) l.visible = night;
    key.intensity = night ? 26 : 0;
    cast.update(t);
    ncast.update(t);
    for (const r of [nl, buyer, ...cops]) r.actor.g.visible = night;
    lus.actor.g.visible = !night;
    dust.update(t);
    steps.update(t);
  });

  const shots = [
    { name: 'tower day: the tower, the SOLD boards, Lustig turns to us', from: CUT.tower, to: CUT.cafe, in: 'cut', mood: DAY, shadow: 24, pace: 'push', drift: 0.04,
      T: [CUT.tower, W.scrap, W.back, CUT.cafe],
      pos: [[5.5, 1.1, 46], [10.6, 1.3, 33.5], [13.0, 1.45, 27.4], [13.7, 1.5, 25.9]],
      look: [[13.5, 21, 10], [16.2, 5.0, 19.5], [17.2, 1.75, 21.0], [17.3, 1.6, 21.1]],
      fov: [58, 48, 40, 38], focus: [30, 15, 7.0, 5.6], K: 40, band: 0.04 },
    { name: 'tower night: the new buyer, the police, the flight', from: CUT.night, to: CUT.reveal, in: 'cut', mood: NIGHT, shadow: 16, pace: 'push', drift: 0.04,
      T: [CUT.night, W.buyer, W.police + 0.4, W.america, CUT.reveal],
      pos: [[0.2, 2.0, 33.6], [-0.75, 1.7, 30.9], [-0.55, 1.72, 31.6], [-0.95, 1.7, 31.5], [-1.0, 1.7, 31.4]],
      look: [[-0.6, 2.6, 25.5], [-1.25, 1.25, 26.0], [-0.5, 1.3, 25.6], [-2.3, 1.4, 27.4], [-2.4, 1.4, 27.4]],
      fov: [46, 40, 52, 52, 52], focus: [8.2, 4.9, 6.0, 4.6, 4.5], K: 45, band: 0.05 },
  ];
  return { g, cast, casts: [cast, ncast], shots, update(t) { for (const f of timed) f(t); } };
}
