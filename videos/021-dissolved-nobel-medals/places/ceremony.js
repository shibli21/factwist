// 021 place: the CEREMONY, 1952. ONE flight (CUT.s10): in a panelled hall a presenter hands James Franck an open case
// with his new medal; Franck lifts it to us. New medal, same gold.
// Local space: floor y = 0, curtains at z = ZB, cameras at +z. A pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint } from '@kit/toy/fx.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { makeMedal, medalCase, FRANCK, PRESENTER, TAU, seg, sm, lerp } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const HALL = {
  ...MOOD.ROOM, sunDir: dir(-20, 40), sun: '#fff0d8', sunI: 2.6, top: '#9a7860', hor: '#f0d6b0', gnd: '#4d3a2e',
  envI: 1.0, haze: '#c9a57c', hazeD: 0.006, charTint: '#fff4e4', charShadow: [0.8, 0.76, 0.78], bloom: 0.6, exposure: 0.95, sat: 1.08,
};
const ZB = -3.2;
const PRES = [-0.55, 0, -1.25], FR = [0.6, 0, -1.2];
const GIVE = [W.franck2 + 0.1, W.received + 0.35], LIFT = [W.y1952 + 0.1, W.newMedal + 0.1];

function curtainGeo(w, h) {
  const geo = new THREE.PlaneGeometry(w, h, 60, 8), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 9) * 0.07);
  geo.computeVertexNormals();
  return geo;
}
export function buildCeremony() {
  const g = new THREE.Group(), timed = [];
  const fl = F.parquetTex('#9a6438', 13).clone(); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(5, 5); fl.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(9, 8), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0.6], cast: false }));
  g.add(M(curtainGeo(9, 4), new THREE.MeshStandardMaterial({ color: '#7a2228', roughness: 0.8, side: THREE.DoubleSide }), { at: [0, 2.0, ZB] }));
  g.add(M(rbox(9.2, 0.35, 0.3, 0.05), F.wood(F.WALNUT, 501), { at: [0, 3.9, ZB + 0.1] }));
  for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(0.2, 4, 7), F.wood('#6a4028', 502), { at: [s * 4.4, 2, ZB + 3.4] }));
  // a dais, a lectern, a table with a cloth and flowers, two palms, a row of chairs at the side, chandelier
  g.add(M(rbox(6, 0.18, 2.4, 0.03), F.wood(F.OAK, 503), { at: [0, 0.09, ZB + 1.2] }));
  const lect = G(M(rbox(0.6, 1.1, 0.45, 0.03), F.wood(F.WALNUT, 504), { at: [0, 0.55, 0] }), M(rbox(0.7, 0.05, 0.55, 0.02), F.wood(F.WALNUT, 505), { at: [0, 1.15, 0.02], rot: [0.25, 0, 0] }), M(cyl(0.012, 0.3, 8), brass(0.2), { at: [0.15, 1.3, 0.1], rot: [0.6, 0, 0] }));
  g.add(at(lect, -1.9, 0.18, ZB + 1.0, 0.3));
  const table = G(M(rbox(1.4, 0.05, 0.7, 0.01), matte('#f4efe2', 0.8), { at: [0, 0.76, 0] }), M(rbox(1.42, 0.7, 0.72, 0.01), matte('#efe8d8', 0.85), { at: [0, 0.4, 0] }));
  const vase = G(M(lathe([[0.001, 0], [0.08, 0], [0.11, 0.12], [0.06, 0.25], [0.08, 0.3], [0.001, 0.3]], 20), paint('#27344f', { roughness: 0.25 })));
  const r = rng(6);
  for (let i = 0; i < 9; i++) vase.add(M(new THREE.SphereGeometry(0.06, 10, 8), matte(['#e2593a', '#f0c84a', '#ffffff', '#e7a1a8'][i % 4], 0.7), { at: [(r() - 0.5) * 0.25, 0.4 + r() * 0.15, (r() - 0.5) * 0.2] }));
  table.add(at(vase, -0.4, 0.78, 0));
  for (let i = 0; i < 2; i++) table.add(at(medalCase('#2a3a5a'), 0.2 + i * 0.25, 0.78, 0.05, 0.1));
  g.add(at(table, 1.8, 0.18, ZB + 1.1, -0.2));
  const palm = () => { const p = G(M(lathe([[0.001, 0], [0.16, 0], [0.2, 0.4], [0.001, 0.4]], 20), paint('#b5633c', { roughness: 0.5 }))); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; p.add(M(new THREE.ConeGeometry(0.08, 0.9, 6), matte(['#4f7a3c', '#6a8f45'][i % 2], 0.8), { at: [Math.cos(a) * 0.25, 0.9, Math.sin(a) * 0.25], rot: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9] })); } return p; };
  g.add(at(palm(), -3.4, 0, ZB + 0.6), at(palm(), 3.4, 0, ZB + 0.6));
  for (let i = 0; i < 4; i++) { const c = F.sideChair(); c.position.set(-3.6 + i * 0.0, 0, -0.6 + i * 0.6); c.rotation.y = Math.PI / 2; g.add(c); }
  const chand = G(M(cyl(0.012, 0.8, 6), brass(0.2), { at: [0, -0.4, 0] }), M(new THREE.TorusGeometry(0.4, 0.025, 8, 32), brass(0.2), { at: [0, -0.85, 0], rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; chand.add(M(new THREE.SphereGeometry(0.05, 10, 8), glow('#ffe6b4', 1.6), { at: [Math.cos(a) * 0.4, -0.78, Math.sin(a) * 0.4], cast: false })); }
  chand.position.set(0, 4.0, -0.8); g.add(chand);
  const cl = new THREE.PointLight('#ffe0b0', 4, 7, 2); cl.position.set(0, 3.0, -0.8); g.add(cl);
  // a banner over the curtain with the year
  g.add(M(new THREE.PlaneGeometry(2.4, 0.5), mapped(canvasTex(512, 110, (c, w, h) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c9a24a'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#27344f'; c.font = '800 64px Poppins, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1952', w / 2, h / 2 + 4); }), 0.6), { at: [0, 3.25, ZB + 0.12], cast: false }));

  // the case and the new medal: from the presenter's hands to Franck's, then lifted toward us (a pure function of t)
  const box = medalCase('#7a2a2e');
  const medal = makeMedal({ name: 'J. FRANCK' });
  medal.rotation.x = -Math.PI / 2 + 0.35; medal.position.copy(box.userData.bed).add(new THREE.Vector3(0, 0.012, 0));
  box.add(medal);
  g.add(box);
  const A = new THREE.Vector3(-0.15, 0.98, -0.95), B = new THREE.Vector3(0.32, 0.98, -0.9), C = new THREE.Vector3(0.36, 0.98, -0.42);
  function caseAt(t) {
    const k1 = sm(seg(t, GIVE[0], GIVE[1])), k2 = sm(seg(t, LIFT[0], LIFT[1]));
    box.position.copy(A).lerp(B, k1).lerp(C, k2);
    box.position.y += Math.sin(Math.PI * k1) * 0.04;
    box.rotation.set(lerp(0.15, 0.85, k2), lerp(0.25, -0.25, k1), 0);
  }
  timed.push(caseAt);
  const side = (dx) => (t) => { caseAt(t); return [box.position.x + dx, box.position.y + 0.02, box.position.z + 0.02]; };

  const cast = makeCast(g);
  const pres = cast.add('presenter', makeStickman(PRESENTER), { at: PRES, yaw: 0.3, face: 'happy' });
  const fr = cast.add('franck', makeStickman(FRANCK), { at: FR, yaw: -0.5, face: 'happy' });
  pres.at(-1).reach(side(-0.09), { hand: 'L', hold: GIVE[1] + 1.2 }).lookAt(() => [box.position.x, box.position.y + 0.3, box.position.z + 0.6], { dur: 100 });
  pres.at(GIVE[1] + 0.5).face('happy').nod(2);
  fr.at(GIVE[0] - 0.2).reach(side(0.09), { hand: 'R', hold: 100 });
  fr.at(GIVE[0] - 0.4).reach(side(-0.06), { hand: 'L', hold: 100 });
  fr.at(-1).lookAt(() => [box.position.x, box.position.y, box.position.z], { dur: LIFT[1] - 0.2 + 1 });
  fr.at(LIFT[1] - 0.1).lookAt([0.6, 1.4, 3], { dur: 100 }).face('laugh');
  const st = glint([{ at: () => [box.position.x + 0.02, box.position.y + 0.12, box.position.z + 0.06], size: 0.2, t0: W.sameGold, dur: 0.45 }, { at: () => [box.position.x - 0.03, box.position.y + 0.08, box.position.z + 0.08], size: 0.12, t0: W.newMedal + 0.1, dur: 0.35 }]);
  g.add(st.g);
  timed.push((t) => st.update(t));

  const shots = [{
    name: 'ceremony: Franck receives his new medal, 1952', from: CUT.s10, to: CUT.end, in: 'flash', mood: HALL, shadow: 6, band: 0.04,
    T: [CUT.s10, W.y1952 + 0.2, W.sameGold, CUT.end],
    pos: [[0.0, 1.85, 3.9], [0.15, 1.7, 2.9], [0.45, 1.32, 1.7], [0.45, 1.3, 1.55]],
    look: [[0.05, 1.1, -1.2], [0.15, 1.05, -1.0], [0.45, 1.12, -0.55], [0.45, 1.12, -0.55]],
    fov: [34, 34, 32, 31], focus: [5.15, 4.0, 2.23, 2.08], K: [45, 45, 40, 40],
  }];
  const labels = [
    ['JAMES FRANCK', { at: [FR[0] + 0.1, 2.0, FR[2] + 0.2], from: W.franck2, to: W.y1952 - 0.1, size: 0.046 }],
    ['1952', { at: [-0.2, 2.0, -1.0], from: W.y1952, to: W.newMedal + 0.2, size: 0.07, rim: '#f6c35a' }],
    ['SAME GOLD', { at: [0.45, 1.6, -0.6], from: W.sameGold, to: CUT.end + 1, size: 0.06, icon: 'tick', rim: '#49d67c' }],
  ];
  return { g, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
