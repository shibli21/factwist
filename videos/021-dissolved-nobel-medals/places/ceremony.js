// 021 place: the CEREMONY, Chicago, 1952, a hall lit gold. One flight (CUT.y1952):
//   "In 1952, Franck got his back. New medal. Same gold."
//   The banner UNIVERSITY OF CHICAGO 1952 over red curtains ("1952"); down to the dais, where a presenter in a robe
//   hands James Franck the open red box ("Franck"); Franck lifts it toward us, beaming ("New medal"); the push comes
//   down onto the medal in the box, and it flashes ("Same gold"). The video ends 0.3 s after the last word.
// Local space: floor y = 0, curtains at z = ZB, cameras at +z.
import * as THREE from 'three';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { glint, puffs } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { LOOK, medalBox, signBoard, M, G, at, rbox, cyl, lathe, rng, paint, matte, mapped, metal, brass, glow, canvasTex, inked, seg, sm, lerp, lerp3, TAU } from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const HALL = { ...sunAt(MOOD.R_ROOM, -15, 42), sun: '#ffe0a0', sunI: 2.3, top: '#8a5a2a', hor: '#ffcf7a', sat: 1.35, bloom: 1.1, vig: 0.22, exposure: 1.04 };
const ZB = -3.2;
const PRES = [-0.26, 0, -1.25], FR = [0.48, 0, -1.25];
const GIVE = [W.franck2 - 0.5, W.franck2 + 0.25], LIFT = [W.back2 + 0.1, W.medal5 + 0.1];
const A = [0.04, 1.04, -0.97], B = [0.36, 1.0, -0.95], C = [0.46, 0.92, -0.88]; // (C: low on his chest: the lid stays below his chin)

function curtainGeo(w, h) {
  const geo = new THREE.PlaneGeometry(w, h, 80, 8), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 9) * 0.07);
  geo.computeVertexNormals();
  return geo;
}

export function buildCeremony() {
  const g = new THREE.Group(), timed = [];
  const fl = F.parquetTex('#a86a34', 13).clone(); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(5, 5); fl.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(10, 9), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0.8], cast: false }));
  g.add(M(curtainGeo(10, 4.6), new THREE.MeshStandardMaterial({ color: '#b01e2e', roughness: 0.7, side: THREE.DoubleSide }), { at: [0, 2.3, ZB], cast: false }));
  g.add(inked(M(rbox(10.2, 0.4, 0.3, 0.05), metal('#d9a53a', 0.25), { at: [0, 4.55, ZB + 0.1], cast: false }), 0.02));
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.2, 5, 8), F.wood('#6a4028', 502), { at: [s * 4.6, 2.5, ZB + 4], cast: false }));
  // the banner with the year and the place, in the world
  { const ban = signBoard(['UNIVERSITY OF CHICAGO', { t: '1952', size: 1.1 }], 2.8, 1.0, { bg: '#f6ead0', fg: '#5a1a2a', border: '#c9a24a', frame: '#c9a24a' }); ban.userData.floats = true; g.add(at(ban, 0, 3.15, ZB + 0.15)); } // (hung on the curtain)
  // gold columns, palms, a lectern, a table with flowers, rows of chairs, a chandelier
  for (const x of [-2.6, 2.6]) {
    const col = G(inked(M(cyl(0.2, 3.6, 24), paint('#f2e2b8', { roughness: 0.3 }), { at: [0, 1.8, 0] }), 0.01), M(cyl(0.3, 0.2, 24), metal('#d9a53a', 0.2), { at: [0, 3.65, 0] }), M(cyl(0.28, 0.2, 24), metal('#d9a53a', 0.2), { at: [0, 0.1, 0] }));
    at(col, x, 0, ZB + 0.6); g.add(col);
  }
  const palm = () => { const p = G(inked(M(lathe([[0.001, 0], [0.16, 0], [0.2, 0.4], [0.001, 0.4]], 20), paint('#c8642a', { roughness: 0.4 })), 0.006)); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; p.add(M(new THREE.ConeGeometry(0.08, 0.9, 6), paint(['#3fa34d', '#5ec25a'][i % 2], { roughness: 0.5 }), { at: [Math.cos(a) * 0.25, 0.9, Math.sin(a) * 0.25], rot: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9] })); } return p; };
  g.add(at(palm(), -3.4, 0, ZB + 0.8), at(palm(), 3.4, 0, ZB + 0.8));
  g.add(inked(M(rbox(5.2, 0.16, 2.4, 0.03), F.wood(F.OAK, 503), { at: [0, 0.08, ZB + 1.2] }), 0.01)); // the dais
  const lect = G(inked(M(rbox(0.6, 1.1, 0.45, 0.03), F.wood(F.WALNUT, 504), { at: [0, 0.55, 0] }), 0.008), inked(M(rbox(0.7, 0.05, 0.55, 0.02), F.wood(F.WALNUT, 505), { at: [0, 1.15, 0.02], rot: [0.25, 0, 0] }), 0.006));
  g.add(at(lect, -1.8, 0.16, ZB + 0.95, 0.3));
  const table = G(inked(M(rbox(1.2, 0.05, 0.6, 0.01), matte('#f6f0e2', 0.8), { at: [0, 0.76, 0] }), 0.006), M(rbox(1.22, 0.7, 0.62, 0.01), matte('#f2ead8', 0.85), { at: [0, 0.35, 0] }));
  const vase = G(inked(M(lathe([[0.001, 0], [0.08, 0], [0.11, 0.12], [0.06, 0.25], [0.08, 0.3], [0.001, 0.3]], 20), paint('#2a5fd0', { roughness: 0.25 })), 0.005));
  const r = rng(6);
  for (let i = 0; i < 9; i++) vase.add(M(new THREE.SphereGeometry(0.06, 10, 8), paint(['#e8322d', '#ffd23a', '#ffffff', '#ff8fb8'][i % 4], { roughness: 0.5 }), { at: [(r() - 0.5) * 0.25, 0.4 + r() * 0.15, (r() - 0.5) * 0.2] }));
  table.add(at(vase, -0.3, 0.78, 0));
  g.add(at(table, 1.85, 0.16, ZB + 1.0, -0.2));
  for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) { const c = F.sideChair({ pad: '#b01e2e' }); at(c, -3.7 + row * 0.7, 0, 0.0 + i * 0.6, Math.PI / 2); g.add(c); }
  const chand = G(M(cyl(0.012, 0.8, 6), brass(0.2), { at: [0, -0.4, 0] }), M(new THREE.TorusGeometry(0.4, 0.025, 8, 32), brass(0.2), { at: [0, -0.85, 0], rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; chand.add(M(new THREE.SphereGeometry(0.05, 10, 8), glow('#ffe6b4', 2), { at: [Math.cos(a) * 0.4, -0.78, Math.sin(a) * 0.4], cast: false })); }
  chand.position.set(0, 4.6, -0.6); g.add(chand);
  g.add(M(new THREE.PlaneGeometry(10, 9), matte('#6a3a22'), { at: [0, 4.6, 0.8], rot: [Math.PI / 2, 0, 0], cast: false })); // the ceiling
  const cl = new THREE.PointLight('#ffd890', 7, 8, 1.8); cl.position.set(0, 3.2, -0.4); g.add(cl);
  const spot = new THREE.PointLight('#fff0c8', 5, 5, 2); spot.position.set(0.3, 2.4, 0.6); g.add(spot);

  // the open box with the new medal: from the presenter's hands to Franck's, then lifted toward us (a pure function of t)
  const boxH = new THREE.Group(), box = medalBox('JAMES FRANCK', 1925, { color: '#b8302e', medalName: 'JAMES FRANCK' });
  box.position.y = -0.045; box.scale.setScalar(1.5); box.userData.lid.rotation.x = -2.25; // (the lid leans further back: lower) // (a presentation case, larger than life, so the medal reads in the last shot)
  boxH.add(box);
  boxH.userData.floats = true; boxH.userData.carried = true; boxH.userData.noCollide = true; // (always in a hand)
  g.add(boxH);
  const boxAt = (t) => {
    const k1 = sm(seg(t, GIVE[0], GIVE[1])), k2 = sm(seg(t, LIFT[0], LIFT[1]));
    const p = lerp3(lerp3(A, B, k1), C, k2);
    p[1] += Math.sin(Math.PI * k1) * 0.04;
    boxH.position.set(...p);
    boxH.rotation.set(lerp(0.1, 0.3, k2), lerp(0.3, -0.35, k1), 0);
    return p;
  };
  timed.push(boxAt);
  const side = (dx, dz = 0) => (t) => { const p = boxAt(t); return [p[0] + dx * 1.4, p[1] - 0.01, p[2] + dz]; };

  const cast = makeCast(g, { ground: () => 0.16 });
  const pres = cast.add('presenter', makeStickman(LOOK.presenter), { at: [PRES[0], 0.16, PRES[2]], yaw: 0.55, face: 'happy' });
  const fr = cast.add('franck', makeStickman(LOOK.franck), { at: [FR[0], 0.16, FR[2]], yaw: -0.2, face: 'happy' });
  pres.at(-1).reach(side(-0.1), { hand: 'L', hold: GIVE[1] - 0.1 + 1 });
  pres.at(-1).reach(side(0.1, -0.02), { hand: 'R', hold: GIVE[0] + 0.05 + 1 });
  pres.at(-1).lookAt([FR[0], 1.5, FR[2]], { dur: 100 });
  pres.at(GIVE[1] + 0.2).walkTo([-1.2, 0.16, -1.9], { speed: 1.2 }); // (steps back out of the last push)
  fr.at(GIVE[0]).reach(side(0.1), { hand: 'R', hold: 100, in: 0.4 });
  fr.at(GIVE[0] + 0.2).reach(side(-0.1), { hand: 'L', hold: 100, in: 0.4 });
  fr.at(-1).lookAt(() => { const p = boxAt(W.franck2); return [p[0], p[1], p[2]]; }, { dur: LIFT[1] + 1 });
  fr.at(LIFT[1] - 0.1).lookAt([0.4, 1.45, 2.5], { dur: 100 }).face('laugh');
  // applause confetti of light and the flash on the medal
  const st = glint([{ at: () => [boxH.position.x + 0.01, boxH.position.y + 0.06, boxH.position.z + 0.05], size: 0.45, t0: W.sameGold, dur: 0.55 }, { at: () => [boxH.position.x - 0.02, boxH.position.y + 0.07, boxH.position.z + 0.04], size: 0.22, t0: W.medal5, dur: 0.4 }]);
  g.add(st.g);
  timed.push((t) => st.update(t));

  const shots = [
    // 13. the banner ("1952"), down to the hand-over ("Franck"), Franck lifts the box ("New medal"); the push comes
    // down onto the medal, which flashes ("Same gold")
    { name: 'ceremony, 1952: Franck gets his back. New medal, same gold', from: CUT.y1952, to: CUT.end, in: 'dissolve', mood: HALL, shadow: 7, hazeD: 0.004,
      T: [CUT.y1952, W.y1952, W.franck2, W.medal5, W.medal5 + 0.15, W.sameGold, CUT.end],
      pos: [[0.05, 2.08, 3.9], [0.06, 2.05, 3.6], [0.34, 1.62, 2.4], [0.44, 1.55, 1.6], [0.44, 1.54, 1.55], [0.444, 1.473, 1.16], [0.444, 1.468, 1.13]],
      look: [[0.15, 1.78, -1.5], [0.22, 1.7, -1.45], [0.41, 1.24, -0.9], [0.46, 1.06, -0.86], [0.46, 1.06, -0.86], [0.46, 1.06, -0.86], [0.46, 1.06, -0.86]],
      fov: [46, 46, 46, 48, 48, 46, 46], focus: [5.5, 5.2, 3.6, 2.5, 2.45, 2.05, 2.02], K: [35, 35, 45, 55, 57, 70, 70], band: 0.05, pace: 'push', tight: true },
  ];
  return { g, cast, shots, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
