// 027 place: the PRIZE. A small theatre stage under spotlights, in ONE flight (CUT.s9): an invented gold trophy on a
// pedestal centre stage, with a framed licence card on the pedestal's front; an audience in the front row laughs and
// claps. The camera starts on the stage looking out at their faces past the trophy, swings round the trophy and ends
// close on the framed card's heading: "Ireland's worst driver was the heading."
// Nothing here copies the real prize's design: the trophy, the banner and the stage are our own.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeStickman, makeCast } from '@kit/actor';
import { trophy, licenceTex, licenceCard, LIC } from '../props.js';
import { AUDIENCE } from '../people.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const THEATRE = { ...MOOD.ROOM, sunDir: dir(115, 42), sun: '#ffe2b8', sunI: 2.9, top: '#8a6a60', hor: '#f0c890', gnd: '#4a2a28', glow: 0.6, envI: 1.25, haze: '#3a2028', hazeD: 0.01, charTint: '#fff2e0', charShadow: [0.66, 0.6, 0.66], bloom: 0.45, exposure: 1.1, sat: 1.08 };
const SY = 0.8; // stage height
const PED = [0, SY, -0.6]; // the pedestal on the stage

export function buildAward() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const r = rng(9);
  // ---- the hall floor and the stage ----
  g.add(M(new THREE.PlaneGeometry(30, 30), new THREE.MeshPhysicalMaterial({ map: F.parquetTex('#8a5a34', 7), roughness: 0.35, clearcoat: 0.6 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 6], cast: false }));
  const stageTop = new THREE.MeshPhysicalMaterial({ map: F.woodTex('#7a4a2a', 3, [6, 3]), roughness: 0.3, clearcoat: 0.8 });
  g.add(M(new THREE.BoxGeometry(12, SY, 5), stageTop, { at: [0, SY / 2, -2.5] }), M(rbox(12.1, 0.12, 0.2, 0.03), brass(0.25), { at: [0, SY - 0.02, 0.02] }));
  g.add(M(new THREE.PlaneGeometry(12, SY - 0.1), matte('#2a1418', 0.8), { at: [0, (SY - 0.1) / 2, 0.011], cast: false }));
  // curtains: red velvet folds behind, and swags at the sides
  const velvet = new THREE.MeshPhysicalMaterial({ color: '#9a1e2a', roughness: 0.55, sheen: 1, sheenColor: new THREE.Color('#ff7a7a'), sheenRoughness: 0.5 });
  for (let i = 0; i < 26; i++) g.add(M(cyl(0.26, 5.2, 12), velvet, { at: [-6 + i * 0.48, SY + 2.6, -4.6 + (i % 2) * 0.12] }));
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.add(M(cyl(0.3, 5.4, 12, 0.22), velvet, { at: [s * (5.3 - i * 0.42), SY + 2.7, -0.4 - i * 0.3], rot: [0, 0, s * 0.05] }));
  g.add(M(rbox(12.4, 0.9, 0.4, 0.05), velvet, { at: [0, SY + 5.0, -0.3] }), M(rbox(12.4, 0.08, 0.42, 0.02), brass(0.2), { at: [0, SY + 4.56, -0.3] }));
  // a banner: 2009 (our own design)
  const banner = G(M(rbox(3.6, 0.8, 0.05, 0.02), paint('#1f3a6e', { roughness: 0.3 })), M(new THREE.PlaneGeometry(3.4, 0.62), mapped(signTex(['PRIZES  2009'], { w: 1024, h: 186, bg: '#1f3a6e', fg: '#f6d27a', border: '#f6d27a' }), 0.4), { at: [0, 0, 0.03], cast: false }));
  g.add(at(banner, 0, SY + 3.9, -3.9));
  // the pedestal, the trophy, the framed card on its front
  const ped = G(M(rbox(0.9, 1.0, 0.9, 0.04), paint('#1a1820', { roughness: 0.2 }), { at: [0, 0.5, 0] }), M(rbox(1.0, 0.08, 1.0, 0.03), brass(0.2), { at: [0, 1.02, 0] }), M(rbox(1.0, 0.08, 1.0, 0.03), brass(0.2), { at: [0, 0.04, 0] }));
  g.add(at(ped, PED[0], PED[1], PED[2]));
  const cup = trophy();
  cup.scale.setScalar(1.35);
  at(cup, PED[0], PED[1] + 1.06, PED[2], 0);
  g.add(cup);
  const card = licenceCard(licenceTex({ surname: 'NOWAK', first: 'ANNA', face: 3 }), 0.62);
  const [cw, ch] = card.userData.size;
  const frameG = G(M(rbox(cw + 0.12, ch + 0.12, 0.05, 0.02), brass(0.18)), M(rbox(cw + 0.04, ch + 0.04, 0.02, 0.01), matte('#1a1820', 0.6), { at: [0, 0, 0.02] }));
  card.position.z = 0.04;
  frameG.add(card);
  frameG.position.set(PED[0], PED[1] + 0.55, PED[2] + 0.455);
  g.add(frameG);
  // spotlight beams (soft cones) and their lamps up in the rig
  const beamMat = new THREE.MeshBasicMaterial({ color: '#fff0c8', transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide });
  for (const [x, z] of [[-2.2, 2.5], [2.2, 2.5]]) {
    const top = new THREE.Vector3(x, SY + 5.5, z), to = new THREE.Vector3(PED[0], PED[1] + 1.4, PED[2]), d = to.clone().sub(top), L = d.length();
    const cone = M(new THREE.ConeGeometry(0.9, L, 24, 1, true), beamMat, { cast: false });
    cone.position.copy(top).addScaledVector(d, 0.5);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize());
    g.add(cone, M(cyl(0.18, 0.3, 14), paint('#1c1a20', { roughness: 0.4 }), { at: [x, SY + 5.5, z] }), M(new THREE.CircleGeometry(0.15, 16), glow('#fff2c8', 3), { at: [x, SY + 5.34, z], rot: [Math.PI / 2, 0, 0], cast: false }));
  }
  const key = new THREE.PointLight('#fff0d0', 40, 12, 2);
  key.position.set(1.2, SY + 3.4, 3.2);
  const fill = new THREE.PointLight('#ffd0b0', 30, 10, 2);
  fill.position.set(0, 2.6, 5.0);
  g.add(key, fill);
  // a microphone stand and a lectern at the side, flowers in pots at the stage edge
  const mic = G(M(cyl(0.18, 0.03, 18), steel(0.3), { at: [0, 0.015, 0] }), M(cyl(0.015, 1.5, 8), steel(0.25), { at: [0, 0.75, 0] }), M(new THREE.SphereGeometry(0.05, 12, 8), matte('#1c1a20', 0.5), { at: [0, 1.55, 0.03] }));
  g.add(at(mic, 1.6, SY, -0.9));
  const lectern = G(M(rbox(0.7, 1.15, 0.5, 0.03), F.wood(F.WALNUT, 61), { at: [0, 0.575, 0] }), M(rbox(0.8, 0.06, 0.6, 0.02), F.wood(F.WALNUT, 62), { at: [0, 1.2, 0.03], rot: [0.2, 0, 0] }), M(rbox(0.3, 0.3, 0.02, 0.01), brass(0.2), { at: [0, 0.75, 0.26] }));
  g.add(at(lectern, -2.6, SY, -1.4, 0.35));
  for (const x of [-4.4, -3.3, 3.3, 4.4]) { const pot = G(M(lathe([[0, 0], [0.18, 0], [0.22, 0.32], [0, 0.32]], 16), paint('#1a1820', { roughness: 0.3 }))); for (let i = 0; i < 12; i++) pot.add(M(new THREE.SphereGeometry(0.07, 8, 6), matte(['#f4efe2', '#e85a9c', '#f2c12e', '#4f7a3c'][i % 4], 0.7), { at: [(r() - 0.5) * 0.35, 0.4 + r() * 0.3, (r() - 0.5) * 0.35], cast: false })); g.add(at(pot, x, SY, -0.25)); }
  // the audience: a front row of seats, five people laughing and clapping, a second row of empty seats behind
  const seatAt = [];
  for (let i = 0; i < 7; i++) {
    const x = -3 + i * 1.0;
    const ch2 = F.sideChair({ pad: '#9a1e2a' });
    ch2.position.set(x, 0, 2.4);
    ch2.rotation.y = Math.PI;
    g.add(ch2);
    seatAt.push(x);
    const c3 = F.sideChair({ pad: '#9a1e2a' });
    c3.position.set(x + 0.5, 0.0, 3.6);
    c3.rotation.y = Math.PI;
    g.add(c3);
  }
  const people = [1, 2, 3, 4, 5].map((k, i) => {
    const p = cast.add('a' + i, makeStickman(AUDIENCE[i]), { at: [seatAt[k], 0, 2.42], yaw: Math.PI, face: 'happy' });
    p.at(-5).sit({ seat: 0.5, lean: -0.04 });
    p.at(CUT.s9 - 0.3).lookAt([PED[0], PED[1] + 1.3, PED[2]], { dur: 8 });
    p.at(W.mistake - 0.1 + i * 0.07).laugh(1.6);
    p.at(W.ig + 0.1 + i * 0.05).cheer(1.4);
    p.at(W.worst).face('laugh');
    return p;
  });
  const stars = glint([{ at: [PED[0] + 0.1, PED[1] + 1.75, PED[2] + 0.2], size: 0.8, t0: W.won + 0.1 }, { at: [PED[0] - 0.15, PED[1] + 1.45, PED[2] + 0.2], size: 0.6, t0: W.prize }, { at: [PED[0] + 0.3, PED[1] + 0.85, PED[2] + 0.5], size: 0.5, t0: W.heading - 0.3 }]);
  g.add(stars.g);
  timed.push((t) => { cup.rotation.y = 0.15 * Math.sin(t * 0.6); stars.update(t); });

  // the heading on the framed card, in place space
  const HEAD = [PED[0] + (((LIC.heading[0] + LIC.heading[2]) / 2) - 0.5) * cw, PED[1] + 0.55 + (0.5 - (LIC.heading[1] + LIC.heading[3]) / 2) * ch, PED[2] + 0.5];
  const shots = [
    // ONE flight: from the stage over the trophy's shoulder at the laughing front row, round to the front, onto the heading
    { name: 'prize: the Ig Nobel; the worst driver was the heading', from: CUT.s9, to: CUT.end, in: 'flash', mood: THEATRE, shadow: 10, hazeD: 0.008,
      T: [CUT.s9, W.mistake + 0.4, W.ig, W.worst, W.heading + 0.2, CUT.end],
      pos: [[-0.9, SY + 1.45, -1.25], [-1.1, SY + 1.35, -0.85], [-1.0, 1.8, 1.7], [-0.25, 1.75, 1.35], [HEAD[0] - 0.05, PED[1] + 0.62, HEAD[2] + 1.55], [HEAD[0] - 0.02, PED[1] + 0.6, HEAD[2] + 1.35]],
      look: [[0.0, 0.95, 2.5], [-0.1, 0.95, 2.5], [0.0, SY + 1.3, PED[2]], [HEAD[0], HEAD[1] + 0.15, PED[2]], [PED[0], PED[1] + 0.5, HEAD[2]], [PED[0], PED[1] + 0.5, HEAD[2]]],
      fov: [40, 38, 36, 34, 32, 32], focus: [4.4, 3.6, 4.2, 2.7, 1.55, 1.35], K: [40, 40, 50, 60, 80, 80], band: 0.05 },
  ];
  const labels = [
    ['IG NOBEL PRIZE, 2009', { at: [PED[0], PED[1] + 1.95, PED[2] + 0.5], from: W.ig - 0.05, to: W.worst - 0.05, size: 0.06, rim: '#f6c35a' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
