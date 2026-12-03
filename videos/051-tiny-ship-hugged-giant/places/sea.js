// 051 place: THE OPEN SEA off Barcelona: both ships seen from outside. Two visits:
//   ODDS    CUT.s3..s4   the Gamo comes out from the coast toward little Speedy; the camera pushes from behind
//                        Speedy's quarter toward the giant: EL GAMO, 32 GUNS v 14, 300+ MEN v 54
//   FIGHT   CUT.s6..s7   from above (the one flash): the Spanish crowd the Gamo's rail to board; Speedy pulls away,
//                        fires her broadside into the smoke and closes again. Nobody is shown hit: smoke hides the rail.
// The crews here are far away: small stand-in figures (body, head, cap), not actors. Everything is a pure function of t.
import * as THREE from 'three';
import { matte, charMat } from '@kit/toy/mat.js';
import { M, G, rng } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { puffs, smoke } from '@kit/toy/fx.js';
import { bob, wake } from '@kit/toy/water.js';
import { ease } from '@kit/actor';
import { makeSpeedy, makeGamo, cloth, usFlagTex, redEnsignTex, spainFlagTex, SP, GA } from '../ships.js';
import { seaSet } from '../seaset.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const NOON = sunAt(MOOD.DAY, 200, 46);
const HIGH = sunAt(MOOD.DAY, 160, 55);
const smooth = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

// a far-off sailor: a body, a head and a cap (seen at 20 to 80 m)
function tiny(seed, cap) {
  const r = rng(seed);
  const shirt = ['#efe6cf', '#3a5a8a', '#e9e2cf', '#8a3a30', '#5a7a9a', '#d9cfae'][Math.floor(r() * 6)];
  const g = G(M(new THREE.CapsuleGeometry(0.22, 0.5, 3, 8), charMat({ color: shirt }), { at: [0, 0.85, 0] }),
    M(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 5), matte('#1d1c24', 0.6), { at: [0.09, 0.3, 0] }), M(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 5), matte('#1d1c24', 0.6), { at: [-0.09, 0.3, 0] }),
    M(new THREE.SphereGeometry(0.27, 12, 10), charMat({ color: '#ffffff' }), { at: [0, 1.42, 0] }),
    M(new THREE.SphereGeometry(0.25, 10, 8, 0, Math.PI * 2, 0, 1.5), charMat({ color: cap }), { at: [0, 1.5, 0] }));
  g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  return g;
}

export function buildSea() {
  const g = new THREE.Group(), timed = [];
  const sea = seaSet({ coast: [620, -420], face: -0.55, boats: [[260, -160, 0.3], [380, -60, -1.2], [180, -300, 2.0], [520, 80, 0.8]], birds: [20, 6, -10], seed: 9 });
  g.add(sea.g);
  timed.push(sea.update);
  const sp = makeSpeedy({ propped: true });
  const ga = makeGamo();
  g.add(sp, ga);
  const S = sp.userData, Gm = ga.userData;
  // flags: Speedy shows American colours on the way in; the Gamo her own
  const usF = cloth(usFlagTex(), { w: 1.7, h: 0.95, seed: 3 }), reF = cloth(redEnsignTex(), { w: 1.7, h: 0.85, seed: 4 }), gaF = cloth(spainFlagTex(), { w: 2.6, h: 1.6, seed: 5 });
  for (const f of [usF, reF]) { f.rotation.y = Math.PI; f.position.set(S.ensign.x, S.ensign.y1 - 0.45, 0); sp.add(f); }
  gaF.rotation.y = Math.PI; gaF.position.set(Gm.ensign.x, Gm.ensign.y1 - 0.8, 0); ga.add(gaF);
  timed.push((t) => { usF.userData.update(t); reF.userData.update(t + 1); gaF.userData.update(t + 2); });
  // crews: the Gamo's rails lined two deep; a few hands on Speedy
  const gaCrew = [], spCrew = [];
  const r = rng(77);
  for (let i = 0; i < 40; i++) {
    const lx = -14 + (i % 20) * 1.45 + r() * 0.4, s = i < 20 ? -1 : 1, row = r() < 0.4 ? 1 : 0;
    const m = tiny(100 + i, '#c22a2a');
    const z = s * (Gm.sideZ(lx) - 0.6 - row * 0.8);
    m.position.set(lx, Gm.deckAt(lx), z);
    m.rotation.y = s < 0 ? Math.PI : 0;
    m.userData.home = [lx, z, s, row];
    ga.add(m);
    gaCrew.push(m);
  }
  for (let i = 0; i < 8; i++) {
    const lx = -7 + i * 1.8, z = (i % 2 ? 1 : -1) * (0.6 + r() * 1.4);
    const m = tiny(200 + i, ['#1f2228', '#2a2a32'][i % 2]);
    m.position.set(lx, S.deckAt(lx, z), z);
    m.rotation.y = 1.2 * (i % 2 ? 1 : -1);
    sp.add(m);
    spCrew.push(m);
  }

  // ---- ODDS: courses. Speedy at the origin sailing +x; the Gamo out of the haze toward her ----
  const spOdds = (t) => [2.2 * (t - CUT.s3), 0];
  const gaOdds = (t) => [78 - 3.0 * (t - CUT.s3), -14 + 0.3 * (t - CUT.s3)];
  // ---- FIGHT: around FX, the Gamo heading +x; Speedy on her −z side: alongside, off, back ----
  const FX = 600, FZ = 300;
  const off = (t) => smooth((t - (W.pulled - 0.15)) / 0.9) * (1 - smooth((t - (W.closed - 0.25)) / 0.75));
  const spFight = (t) => [FX + 1.2 * (t - CUT.s6) - 2, FZ - 9.1 - 11 * off(t)];
  const gaFight = (t) => [FX + 1.2 * (t - CUT.s6), FZ];
  const wk = wake({ path: (t) => { const p = t < CUT.s5 ? spOdds(t) : spFight(t); return [p[0] + 9, 0, p[1]]; }, len: 3, width: [0.8, 4], refSpeed: 2.2 });
  g.add(wk.g);
  timed.push((t) => wk.update(t));
  // the fight: the Spanish crowd forward to the near rail (massed to board), then duck back into the smoke
  const mass = (t) => smooth((t - (W.massed - 0.6)) / 0.9) * (1 - 0.7 * smooth((t - (W.fired2 + 0.1)) / 0.6));
  const fx = puffs();
  g.add(fx.g);
  // Speedy's broadside into them: one flash and a puff at each of her seven +z ports
  SP.PORTS.forEach((px, i) => {
    const tt = W.fired2 + i * 0.05;
    fx.burst(tt, [FX + 1.2 * (tt - CUT.s6) - 2 + px, 2.1, FZ - 9.1 - 11 + S.sideZ(px) + 0.6], { count: 8, size: 1.4, color: ['#f4f0ea', '#cfc8cc'], life: 2.6, spread: 1.6, rise: 0.3, drift: [0.6, 0, 1.2], opacity: 0.85, seed: 300 + i, flash: 1.0 });
  });
  const gs = smoke({ at: (t) => [FX + 1.2 * (t - CUT.s6) - 8 + ((t * 11) % 16), 2.6, FZ - 12], rate: 24, life: 4.0, rise: 0.4, drift: [0.4, 1.0], size: [1.5, 6.5], color: ['#f2eeea', '#c9c2c8'], opacity: 0.6, from: W.fired2, to: W.fired2 + 0.9, seed: 21 });
  g.add(gs.g);
  timed.push((t) => { fx.update(t); gs.update(t); });

  // ---- the flights ----
  const shots = [
    // from behind Speedy's quarter, low; push past her toward the Gamo coming out
    { name: 'sea: the Gamo comes out; the odds', from: CUT.s3, to: CUT.s4, in: 'cut', mood: NOON, shadow: 60, pace: 'push',
      T: [CUT.s3, W.gamo, W.g14, W.over300, CUT.s4],
      pos: [[-40, 30, 22], [-34, 27.5, 19], [-28, 25, 16], [-23, 23, 13.5], [-21, 22.2, 12.6]],
      look: [[30, 12, -8], [36, 13, -9], [41, 14, -10], [44, 14.5, -10.5], [45, 14.5, -10.6]],
      fov: [44, 42, 40, 38, 38], focus: [70, 75, 80, 80, 80], K: 10, band: 0.008 },
    // above and astern of both ships, descending: massed, away, fire, back alongside
    { name: 'sea: pull away, fire into them, close again', from: CUT.s6, to: CUT.s7, in: 'flash', mood: HIGH, shadow: 70, pace: 'push',
      T: [CUT.s6, W.massed, W.away, W.fired2, W.closed, CUT.s7],
      pos: [[FX - 30, 30, FZ - 40], [FX - 26.5, 27, FZ - 37], [FX - 24, 25, FZ - 35.5], [FX - 22, 24, FZ - 34.5], [FX - 20, 23, FZ - 33.5], [FX - 19, 22.6, FZ - 33]],
      look: [[FX + 2, 2, FZ - 4], [FX + 3, 2, FZ - 6], [FX + 4, 2, FZ - 7], [FX + 4.5, 2, FZ - 7.5], [FX + 5, 2, FZ - 6.5], [FX + 5.2, 2, FZ - 6]],
      fov: [36, 35, 34, 34, 33, 33], focus: [52, 48, 46, 45, 44, 44], K: 25, band: 0.02 },
  ];
  const gaP = (t, dy) => { const p = t < CUT.s5 ? gaOdds(t) : gaFight(t); return [p[0], dy, p[1]]; };
  const spP = (t, dy) => { const p = t < CUT.s5 ? spOdds(t) : spFight(t); return [p[0], dy, p[1]]; };
  const labels = [
    ['EL GAMO', { at: (t) => gaP(t, 30), from: W.gamo - 0.05, to: W.g32 - 0.05, size: 0.055 }],
    ['32 GUNS', { at: (t) => gaP(t, 30), from: W.g32, to: W.over300 - 0.05, size: 0.06 }],
    ['300+ MEN', { at: (t) => gaP(t, 30), from: W.over300, to: CUT.s4 - 0.02, size: 0.06 }],
    ['14 GUNS', { at: (t) => spP(t, 4.5).map((v, i) => v + [-4, 0, 5][i]), from: W.g14, to: W.m54 - 0.05, size: 0.06 }],
    ['54 MEN', { at: (t) => spP(t, 4.5).map((v, i) => v + [-4, 0, 5][i]), from: W.m54, to: CUT.s4 - 0.02, size: 0.06 }],
    ['PULLED AWAY', { at: (t) => spP(t, 18), from: W.pulled, to: W.fired2 - 0.05, size: 0.05 }],
    ['FIRED', { at: (t) => spP(t, 18), from: W.fired2, to: W.closed - 0.05, size: 0.055 }],
    ['CLOSED AGAIN', { at: (t) => spP(t, 18), from: W.closed, to: CUT.s7 - 0.02, size: 0.05 }],
  ];

  return {
    g, shots, labels,
    update(t) {
      const fight = t >= CUT.s5;
      const [sx, sz] = fight ? spFight(t) : spOdds(t), [gx, gz] = fight ? gaFight(t) : gaOdds(t);
      const bs = bob(t, 11, 0.6), bg = bob(t, 12, 0.4);
      sp.position.set(sx, bs.y, sz); sp.rotation.set(bs.roll, fight ? 0 : 0.05, bs.pitch);
      ga.position.set(gx, bg.y, gz); ga.rotation.set(bg.roll, fight ? 0 : Math.PI + 0.09, bg.pitch);
      usF.visible = !fight; reF.visible = fight;
      S.torn(fight ? 1 : 0);
      const k = fight ? mass(t) : 0;
      for (const m of gaCrew) {
        const [lx, z, s, row] = m.userData.home;
        m.position.z = s < 0 ? z + (row ? 0.75 : 0.15) * k : z;
        m.position.y = Gm.deckAt(lx) - (fight ? 0.25 * smooth((t - W.fired2 - 0.2) / 0.5) * (1 - smooth((t - W.closed) / 0.8)) : 0);
      }
      for (const f of timed) f(t);
    },
  };
}
void ease; void GA;
