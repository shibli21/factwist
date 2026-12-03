// 051 place: THE GAMO'S DECK, aft, during the boarding. The Gamo at the origin, bow +x; Speedy alongside on her −z side
// (her torn topsails show over the rail). One visit, CUT.s8..s9: a sooty-faced sailor from Speedy hauls the Spanish
// ensign down its staff at the stern; the Spanish hands in the waist, belaying pins raised, see it come down, think
// their officers have struck, and lower their arms. The camera starts behind the staff, high on the falling flag,
// and pushes forward over the stern rail onto the Spanish faces. No blades are drawn. Everything is a pure function of t.
import * as THREE from 'three';
import { matte, ink } from '@kit/toy/mat.js';
import { M, cyl } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { bob } from '@kit/toy/water.js';
import { makeCast, makeStickman, ease } from '@kit/actor';
import { makeSpeedy, makeGamo, cloth, spainFlagTex, redEnsignTex, sootable, TARS, SPANISH, GA } from '../ships.js';
import { seaSet } from '../seaset.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.DAY, 280, 44); // from astern, lighting the faces that look aft

function belayingPin() {
  const m = M(cyl(0.028, 0.42, 8, 0.045), matte('#8a5a34', 0.6));
  m.geometry.translate(0, 0.12, 0);
  ink(m, 0.012);
  return m;
}

export function buildGamoDeck() {
  const g = new THREE.Group(), timed = [];
  const sea = seaSet({ coast: [-300, 820], face: Math.PI + 0.3, boats: [[-200, 300, 0.4]], birds: [-14, 8, 0], seed: 13 });
  g.add(sea.g);
  timed.push(sea.update);
  const PR = new THREE.Group();
  g.add(PR);
  const ga = makeGamo();
  const sp = makeSpeedy({ propped: true });
  sp.position.set(-2, 0, -9.1);
  PR.add(ga, sp);
  const Gm = ga.userData;
  sp.userData.torn(1);
  const spEns = cloth(redEnsignTex(), { w: 1.6, h: 0.8, seed: 2 });
  spEns.rotation.y = Math.PI;
  spEns.position.set(sp.userData.ensign.x, sp.userData.ensign.y1 - 0.4, 0);
  sp.add(spEns);
  // the Spanish ensign: at the truck, then hauled down to the rail on "tore down"
  const flag = cloth(spainFlagTex(), { w: 2.6, h: 1.6, seed: 5 });
  flag.rotation.y = Math.PI;
  ga.add(flag);
  const DOWN = [W.tore2 - 0.05, W.flag2 + 0.25];
  const fy = (t) => Gm.ensign.y1 - 0.8 - (Gm.ensign.y1 - 0.8 - (Gm.ensign.y0 + 0.9)) * ease((t - DOWN[0]) / (DOWN[1] - DOWN[0]));
  timed.push((t) => { flag.position.set(Gm.ensign.x, fy(t), 0); flag.userData.update(t, 1 - 0.55 * ease((t - DOWN[0]) / 0.9)); spEns.userData.update(t + 2, 1); });

  const ground = (x, z) => (Math.abs(z) < Gm.sideZ(x) - 0.12 && Math.abs(x) < GA.L / 2 - 0.6 ? Gm.deckAt(x, z) : -Infinity);
  const cast = makeCast(ga, { ground });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const yD = (x, z = 0) => Gm.deckAt(x, z);
  // the sailor at the staff, facing aft (toward the camera), hauling hand over hand
  const SX = Gm.ensign.x + 0.26;
  const tar = add('flagtar', TARS[3], { at: [SX, yD(SX), -0.22], yaw: -Math.PI / 2 - 0.3, face: 'angry' });
  sootable(tar.actor)(1);
  const haul = (t, s) => { const y = Math.max(yD(SX) + 0.8, Math.min(fy(t) - 0.5, yD(SX) + 1.25)); return [Gm.ensign.x + 0.17, y + 0.15 * (1 + s * Math.sin(t * 10)), s * 0.09]; };
  tar.at(DOWN[0] - 0.35).reach((t) => haul(t, -1), { hand: 'R', hold: DOWN[1] - DOWN[0] + 0.5 }).reach((t) => haul(t, 1), { hand: 'L', hold: DOWN[1] - DOWN[0] + 0.45 });
  tar.at(CUT.s8 - 1).lookAt([-27, 6.6, -2.4], { dur: 0.3 });
  tar.at(W.tore2 + 0.3).lookAt([-27, 6.8, -2.4], { dur: 0.6 }).face('smug');
  tar.at(W.thought).lookAt([-7, yD(-7) + 1.5, 0], { dur: 0.9 }).face('smug');
  // a second boarder by the rail, sooty too, watching the Spanish
  const b2 = add('boarder', TARS[0], { at: [-13.8, yD(-13.8), 2.3], yaw: 1.9, face: 'angry' });
  sootable(b2.actor)(1);
  b2.at(-10).lookAt([-7, yD(-7) + 1.4, 0.5], { dur: 0.1 });
  b2.at(W.stopped + 0.1).face('smug');
  // the Spanish in the waist, belaying pins up, facing aft
  const SPN = [[-8.4, -2.6, 0], [-7.6, -1.65, 1], [-8.9, 1.5, 2], [-6.3, -2.2, 3], [-4.9, 0.6, 0], [-9.6, -1.4, 1]];
  SPN.forEach(([x, z, k], i) => {
    const r = add('sp' + i, SPANISH[k], { at: [x, yD(x, z), z], yaw: -Math.PI / 2 + (z > 0 ? 0.25 : -0.25), face: 'angry' });
    const pin = belayingPin();
    ga.add(pin);
    cast.attach(pin, -10, r.actor.sockets.handR, 'tool');
    r.at(-10).reach([x - 0.3, yD(x) + 1.45, z - 0.12], { hand: 'R', hold: W.surrendered - 0.1 + 10 + i * 0.12 });
    r.at(-10).lookAt([-15, yD(-15) + 1.4, -2.4], { dur: 0.1 });
    r.at(W.flag2 - 0.3 + i * 0.1).lookAt([Gm.ensign.x, fy(W.flag2) + 0.5, 0], { dur: 0.7 }).face('wide');
    r.at(W.thought + i * 0.1).lookAt([-17, yD(-17) + 1.6, -2.5], { dur: 0.6 }).face('shock');
    r.at(W.stopped + i * 0.08).face('sad');
    if (i % 2) r.at(W.stopped + 0.1 + i * 0.08).shakeHead(1);
  });

  const shots = [
    { name: "gamo deck: the flag comes down; they stop", from: CUT.s8, to: CUT.s9, in: 'cut', mood: SUN, shadow: 26, pace: 'push',
      T: [CUT.s8, W.down, W.flag2, W.officers, W.stopped, CUT.s9],
      pos: [[-28.5, 6.0, -2.4], [-28.0, 6.0, -2.42], [-26.2, 6.2, -2.5], [-20.6, 6.2, -2.65], [-17.0, 6.1, -2.7], [-16.5, 6.05, -2.7]],
      look: [[-12.0, 7.6, -0.6], [-11.8, 7.4, -0.6], [-11.0, 6.8, -0.7], [-9.0, 5.8, -0.9], [-7.8, 5.4, -1.0], [-7.6, 5.35, -1.0]],
      fov: [58, 56, 52, 46, 42, 42], focusOn: [-12, 5.6, 0], K: 30, band: 0.03 },
  ];
  const labels = [
    ['FLAG DOWN', { at: [Gm.ensign.x - 0.2, Gm.ensign.y0 + 2.6, 0], from: W.flag2, to: W.officers, size: 0.055 }],
    ['GAMO TAKEN', { at: [-7.4, yD(-7.4) + 2.7, 0.2], from: W.stopped, to: CUT.s9 - 0.02, size: 0.06, icon: 'tick' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      const b = bob(t, 4, 0.35);
      PR.position.y = b.y;
      PR.rotation.set(b.roll, 0, b.pitch);
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
