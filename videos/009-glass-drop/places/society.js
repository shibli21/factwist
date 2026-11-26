// 009 place: the ROYAL SOCIETY's meeting room, 1661. One flight (shot 3, CUT.s3-s4): the king's casket of drops is
// opened on the long table; the fellows lean in with a magnifier and a microscope, and nobody can explain them.
// Local space: floor y = 0, back wall at z = -3.9, the camera stands at +z. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, plankTex, signTex, scatter, rng } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint, puffs } from '@kit/toy/fx.js';
import { makeStickman, makeCast, ease } from '@kit/actor';
import { makeDrop, wig, candelabrum, flames, velvet, gold, F } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));

export const SOCIETY = {
  ...MOOD.ROOM, sunDir: dir(-48, 38), sun: '#ffe2b8', sunI: 2.9,
  top: '#5a4a44', hor: '#e0c49c', gnd: '#3a2c26', glow: 0.6, disc: 0, envI: 1.0,
  haze: '#8a6c58', hazeD: 0.014, charTint: '#fff3de', charShadow: [0.66, 0.6, 0.64], bloom: 0.65, exposure: 1.0, sat: 1.08,
};
const X0 = -4.2, X1 = 4.2, ZB = -3.9, ZF = 5, H = 4.2;
const TABLE = { x: 0, z: -0.85, w: 3.0, d: 1.1, h: 0.8 };
const T_OPEN = W.sent - 0.1; // the lid swings up

// a magnifying glass: brass ring, a lens, a turned wooden handle (held, so inked)
function magnifier() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.016, 0.16, 10), paint('#6b3f24', { roughness: 0.4 }), { at: [0, 0.08, 0] }), 0.007));
  const ring = ink(M(new THREE.TorusGeometry(0.075, 0.011, 8, 32), brass(0.2), { at: [0, 0.24, 0] }), 0.006);
  g.add(ring, M(new THREE.CircleGeometry(0.072, 32), glass('#dff2fb', 0.32), { at: [0, 0.24, 0], cast: false }));
  return g;
}
// the king's casket: a small walnut box with gilt corners, a crowned seal and a velvet lining; the lid is userData.lid
function casket() {
  const g = new THREE.Group(), wd = F.wood('#4a2a18', 61, 0.35, 0.6);
  const W2 = 0.42, D = 0.3, Hb = 0.13;
  g.add(M(rbox(W2, 0.02, D, 0.006), wd, { at: [0, 0.01, 0] }));
  for (const s of [-1, 1]) { g.add(M(rbox(W2, Hb, 0.02, 0.006), wd, { at: [0, Hb / 2, s * (D / 2 - 0.01)] })); g.add(M(rbox(0.02, Hb, D, 0.006), wd, { at: [s * (W2 / 2 - 0.01), Hb / 2, 0] })); }
  g.add(M(rbox(W2 - 0.04, 0.03, D - 0.04, 0.01), velvet('#24438f'), { at: [0, 0.035, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(rbox(0.04, Hb + 0.01, 0.04, 0.006), gold(0.25), { at: [x * (W2 / 2 - 0.012), Hb / 2, z * (D / 2 - 0.012)] }));
  const lid = new THREE.Group();
  lid.position.set(0, Hb, -D / 2);
  lid.add(M(rbox(W2 + 0.01, 0.05, D + 0.01, 0.012), wd, { at: [0, 0.025, D / 2] }));
  lid.add(M(new THREE.CylinderGeometry(0.05, 0.05, 0.012, 24), paint('#a3202e', { roughness: 0.3 }), { at: [0, 0.056, D / 2] })); // wax seal
  lid.add(M(new THREE.ConeGeometry(0.022, 0.03, 5), gold(0.2), { at: [0, 0.072, D / 2] }));
  lid.add(M(rbox(W2 - 0.1, 0.006, 0.02, 0.002), gold(0.25), { at: [0, 0.052, D / 2 - 0.08] }), M(rbox(W2 - 0.1, 0.006, 0.02, 0.002), gold(0.25), { at: [0, 0.052, D / 2 + 0.08] }));
  g.add(lid);
  g.add(M(rbox(0.04, 0.05, 0.012, 0.004), gold(0.2), { at: [0, Hb - 0.01, D / 2 + 0.006] })); // the clasp
  g.userData.lid = lid;
  return g;
}
// Hooke's microscope: a tooled leather tube on a brass ball joint and pillar, with an oil lamp and a water-globe
function microscope() {
  const g = new THREE.Group();
  g.add(M(cyl(0.11, 0.04, 24), F.wood('#4a2a18', 62, 0.4, 0.5), { at: [0, 0.02, 0] }));
  g.add(M(cyl(0.012, 0.38, 10), brass(0.2), { at: [0.05, 0.23, 0] }), M(new THREE.SphereGeometry(0.025, 12, 8), brass(0.2), { at: [0.05, 0.42, 0] }));
  const tube = G(M(lathe([[0.035, 0], [0.042, 0.02], [0.04, 0.12], [0.032, 0.14], [0.03, 0.24], [0.022, 0.27], [0.016, 0.3]], 20), mapped(F.leatherTex('#7a3a1e', 4, '#d9a640'), 0.6)), M(new THREE.TorusGeometry(0.041, 0.006, 6, 20), brass(0.2), { at: [0, 0.12, 0], rot: [Math.PI / 2, 0, 0] }), M(lathe([[0.02, 0], [0.026, 0.015], [0.012, 0.04]], 16), brass(0.2), { at: [0, -0.03, 0] }));
  tube.position.set(0.05, 0.42, 0);
  tube.rotation.z = 0.5;
  g.add(tube);
  g.add(M(new THREE.SphereGeometry(0.05, 20, 14), glass('#d8f0ff', 0.4), { at: [-0.12, 0.2, 0.05], cast: false }), M(cyl(0.006, 0.16, 6), brass(0.2), { at: [-0.12, 0.1, 0.05] }));
  return g;
}
// a glass receiver on Boyle's air pump: a bell of glass on a brass plate, with the pump barrel beside it
function airPump() {
  const g = new THREE.Group();
  g.add(M(cyl(0.16, 0.025, 28), brass(0.2), { at: [0, 0.012, 0] }));
  g.add(M(lathe([[0.13, 0], [0.14, 0.05], [0.135, 0.2], [0.11, 0.3], [0.06, 0.35], [0.03, 0.36], [0.025, 0.4], [0, 0.41]], 28), glass('#cfe6f0', 0.3), { at: [0, 0.025, 0], cast: false }));
  g.add(M(cyl(0.035, 0.34, 16), brass(0.22), { at: [0.24, 0.17, 0] }), M(pipe([[0.24, 0.05, 0], [0.12, 0.03, 0], [0.0, 0.03, 0]], 0.008, 6, 8), brass(0.22)));
  g.add(M(rbox(0.16, 0.012, 0.03, 0.004), steel(0.3), { at: [0.24, 0.36, 0], rot: [0, 0, 0.3] }));
  return g;
}

export function buildSociety() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  // ---- the room ----
  g.add(M(new THREE.PlaneGeometry(X1 - X0, ZF - ZB), mapped(plankTex('#7a5232', 3, 8, [4, 5]), 0.6), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, (ZB + ZF) / 2], cast: false }));
  const plaster = matte('#c9b89a', 0.92), wd = F.wood('#5a3420', 63, 0.5, 0.4);
  const box = (x0, x1, y0, y1, z0, z1, mat) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  g.add(box(X0 - 0.25, X1 + 0.25, 0, H, ZB - 0.25, ZB, plaster), box(X0 - 0.25, X0, 0, H, ZB, ZF, plaster), box(X1, X1 + 0.25, 0, H, ZB, ZF, plaster));
  g.add(box(X0, X1, 0, 1.5, ZB, ZB + 0.05, wd), box(X0, X0 + 0.05, 0, 1.5, ZB, ZF, wd), box(X1 - 0.05, X1, 0, 1.5, ZB, ZF, wd));
  g.add(scatter(rbox(0.55, 0.95, 0.02, 0.01), F.wood('#6a3e26', 64, 0.45, 0.5), 13, (i, d) => { d.position.set(X0 + 0.45 + i * 0.64, 0.72, ZB + 0.06); }, { cast: false }));
  g.add(box(X0, X1, 1.48, 1.54, ZB, ZB + 0.09, F.wood('#4a2a18', 65, 0.4, 0.5)));
  g.add(at(F.rug(3.8, 2.6, { seed: 4, field: '#2f4a6e', border: '#7a2f2b', cream: '#e0c48a' }), 0, 0, -0.85, 0));
  // the sign over the table, and the Society's arms
  const sign = M(new THREE.PlaneGeometry(2.6, 0.56), mapped(signTex(['ROYAL SOCIETY'], { w: 1300, h: 280, bg: '#1d2248', fg: '#f2c54e', border: '#f2c54e' }), 0.5), { at: [0, 2.75, ZB + 0.08], cast: false });
  g.add(sign, M(rbox(2.72, 0.66, 0.05, 0.01), gold(0.25), { at: [0, 2.75, ZB + 0.04] }));
  // bookcases, portraits, a globe, a long-case clock-ish cabinet, a skeleton of a bird? no: a telescope on its stand
  for (const x of [-2.9, 2.9]) { const bc = F.bookcase({ w: 1.7, h: 2.5, d: 0.38, shelves: 5, seed: x > 0 ? 7 : 8 }); bc.position.set(x, 0, ZB + 0.22); g.add(bc); }
  const portrait = (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a2c24'); gr.addColorStop(1, '#1e1612'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#2a1d18'; c.beginPath(); c.ellipse(w / 2, h * 0.42, w * 0.3, h * 0.3, 0, 0, 6.283); c.fill(); c.fillStyle = '#e8cfa6'; c.beginPath(); c.ellipse(w / 2, h * 0.4, w * 0.16, h * 0.17, 0, 0, 6.283); c.fill(); c.fillStyle = '#222'; c.fillRect(w * 0.25, h * 0.68, w * 0.5, h * 0.32); c.fillStyle = '#f4efe2'; c.fillRect(w * 0.44, h * 0.62, w * 0.12, h * 0.1); };
  for (const [x, z, ry] of [[X0 + 0.02, -1.6, Math.PI / 2], [X0 + 0.02, 0.8, Math.PI / 2], [X1 - 0.02, -1.6, -Math.PI / 2], [X1 - 0.02, 0.8, -Math.PI / 2]]) { const f = F.framed(0.7, 0.9, portrait, { gilt: true }); f.position.set(x, 2.3, z); f.rotation.y = ry; g.add(f); }
  const gl = F.globe();
  gl.position.set(-2.4, 0, 0.3);
  g.add(gl);
  const scope = new THREE.Group(); // a brass telescope on a tripod by the wall
  scope.add(M(lathe([[0.06, 0], [0.065, 0.1], [0.05, 0.9], [0.04, 1.1]], 20), brass(0.22), { at: [0, 0, 0], rot: [0, 0, 1.1] }));
  scope.position.set(2.7, 1.45, 0.6);
  g.add(scope);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; g.add(M(cyl(0.015, 1.5, 6), F.wood('#4a2a18', 66, 0.4, 0.5), { at: [2.7 + Math.cos(a) * 0.22, 0.72, 0.6 + Math.sin(a) * 0.22], rot: [Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15] })); }
  // ---- the long table and what is on it ----
  const top = M(rbox(TABLE.w, 0.06, TABLE.d, 0.015), F.wood('#5a3420', 67, 0.35, 0.6), { at: [TABLE.x, TABLE.h - 0.03, TABLE.z] });
  const baize = M(new THREE.PlaneGeometry(TABLE.w - 0.2, TABLE.d - 0.2), matte('#2f6a46', 0.9), { rot: [-Math.PI / 2, 0, 0], at: [TABLE.x, TABLE.h + 0.002, TABLE.z], cast: false });
  g.add(top, baize);
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(lathe([[0.05, 0], [0.06, 0.05], [0.035, 0.15], [0.055, 0.35], [0.03, 0.55], [0.045, 0.74]], 14), F.wood('#4a2a18', 68, 0.4, 0.5), { at: [TABLE.x + x * (TABLE.w / 2 - 0.12), 0, TABLE.z + z * (TABLE.d / 2 - 0.12)] }));
  const onT = (o, x, z, ry = 0) => { o.position.set(TABLE.x + x, TABLE.h, TABLE.z + z); o.rotation.y = ry; g.add(o); return o; };
  const box1 = onT(casket(), 0.0, 0.25, 0);
  const lid = box1.userData.lid;
  const drops = [[0.07, 0.03, 0.4], [-0.06, -0.05, -0.2], [0.0, 0.08, 1.2]].map(([x, z, ry]) => { const d = makeDrop({ R: 0.03, len: 0.24, curl: 0.04 }); d.position.set(x, 0.083, z); d.rotation.y = ry; box1.add(d); return d; });
  onT(microscope(), 0.95, -0.1, -0.4);
  onT(airPump(), -1.05, -0.15, 0.3);
  onT(F.paperStack({ w: 0.3, d: 0.4, h: 0.06, seed: 12, top: F.typedTex({ seed: 13, head: ['OBSERVATIONS', 'ON GLASSE DROPS'], lines: 12 }) }), -0.45, 0.2, 0.15);
  onT(F.inkwell(), -0.62, -0.25, 0.1);
  onT(F.paperStack({ w: 0.26, d: 0.34, h: 0.12, seed: 14 }), 0.5, -0.3, -0.2);
  for (const [x, z, ry] of [[1.25, 0.25, 0.3], [-1.3, 0.3, -0.2]]) { const bk = G(M(rbox(0.26, 0.05, 0.34, 0.008), paint('#7a2f2b', { roughness: 0.5, clearcoat: 0.3 }), { at: [0, 0.025, 0] }), M(rbox(0.25, 0.04, 0.33, 0.006), matte('#efe2c2', 0.8), { at: [0.004, 0.025, 0] })); onT(bk, x, z, ry); }
  const quill = G(M(cyl(0.004, 0.24, 6), matte('#efe6d6', 0.6), { at: [0, 0.12, 0] }), M(new THREE.PlaneGeometry(0.035, 0.18), matte('#f4efe6', 0.7, { side: THREE.DoubleSide }), { at: [0.012, 0.16, 0], cast: false }));
  onT(quill, -0.62, -0.25, 0).rotation.set(0.3, 0, -0.35);
  const cands = [];
  for (const [x, z] of [[-1.35, -0.3], [1.35, -0.3]]) { const c = candelabrum(0.55, 3); onT(c, x, z, 0); for (const f of c.userData.flames) cands.push([TABLE.x + x + f[0], TABLE.h + f[1], TABLE.z + z + f[2]]); }
  const fl = flames(cands);
  g.add(fl.g);
  timed.push((t) => fl.update(t));
  for (const [x, z] of [[-1.3, -0.3], [1.3, -0.3], [0, 1.5]]) { const L = new THREE.PointLight('#ffc98a', 1.6, 5, 2); L.position.set(TABLE.x + x, TABLE.h + 0.7, TABLE.z + z); g.add(L); }
  // chairs round the table
  for (const [x, z, ry] of [[-0.6, -1.7, 0], [0.55, -1.7, 0], [-1.85, -0.85, Math.PI / 2], [1.85, -0.85, -Math.PI / 2]]) { const ch = F.sideChair({ base: '#4a2a18', pad: '#7a2f2b' }); ch.position.set(x, 0, z); ch.rotation.y = ry; g.add(ch); }
  g.add(at(F.wasteBasket({ seed: 3 }), 2.0, 0, -2.6, 0.2));

  // ---- the fellows and the king's page ----
  const FELLOWS = [
    ['f1', { costume: { kind: 'suit', jacket: '#2a2a34', tie: '#f4efe2', square: '#f4efe2' }, hair: 'bald' }, '#b8b2aa', [-0.5, 0, -1.55], 0.05],
    ['f2', { costume: { kind: 'suit', jacket: '#4a3a2c', tie: '#f4efe2' }, hair: 'bald', glasses: true }, '#6a4a30', [0.4, 0, -1.6], -0.1],
    ['f3', { costume: { kind: 'suit', jacket: '#2f3f5a', tie: '#f4efe2' }, hair: 'bald', moustache: true }, '#d9c8a0', [1.55, 0, -0.7], -1.3],
  ];
  const fel = FELLOWS.map(([name, look, wc, pos, yaw]) => { const a = makeStickman(look); wig(a, wc, { length: 1.15 }); return cast.add(name, a, { at: pos, yaw, face: 'calm' }); });
  const page = cast.add('page', makeStickman({ costume: { kind: 'plain', color: '#a3202e', button: '#f2c54e' }, hair: 'short', hairColor: '#7a4a2a' }), { at: [-1.5, 0, 0.15], yaw: 1.0, face: 'calm' });
  const BOX = [TABLE.x, TABLE.h + 0.1, TABLE.z + 0.25];
  page.at(CUT.s3 - 0.3).lookAt(BOX, { dur: 1.6 });
  page.at(W.puzzled - 0.3).nod(2);
  page.at(W.royal).lookAt(() => fel[0].headStage(W.royal).toArray()).face('smug');
  // f1 lifts the lid
  const lidEdge = (t) => { lid.updateWorldMatrix(true, false); g.updateMatrixWorld(true); const v = new THREE.Vector3(0, 0.03, 0.3).applyMatrix4(lid.matrixWorld); return g.worldToLocal(v).toArray(); };
  fel[0].at(T_OPEN - 0.45).reach(lidEdge, { hand: 'L', hold: 0.9, in: 0.4 });
  fel[0].at(CUT.s3).lookAt(BOX).face('calm');
  fel[0].at(W.explain - 0.1).shrug(1.0, { face: 'worried' });
  // f2 brings the magnifier over the drops
  const mag = magnifier();
  g.add(mag);
  cast.attach(mag, -10, fel[1].actor.sockets.handR, { pos: [0, 0.0, 0], rot: [0.0, 0, 0] });
  fel[1].at(-10).carry({ hand: 'R', carry: [0.4, -0.3, 0.45] });
  fel[1].at(W.royal - 0.5).reach([BOX[0] + 0.05, BOX[1] + 0.2, BOX[2] - 0.15], { hand: 'R', hold: 2.2, in: 0.5 });
  fel[1].at(CUT.s3).lookAt(BOX).face('think');
  fel[1].at(W.explain).face('worried');
  // f3 at the end of the table scratches his wig
  fel[2].at(CUT.s3).lookAt(BOX).face('think');
  fel[2].at(W.royal + 0.2).reach(() => { const h = fel[2].headStage(W.royal); return [h.x + 0.05, h.y + 0.32, h.z + 0.05]; }, { hand: 'L', hold: 1.4, in: 0.35 });
  fel[2].at(W.explain + 0.05).shakeHead(2);

  timed.push((t) => {
    lid.rotation.x = -1.95 * ease(seg(t, T_OPEN, T_OPEN + 0.45));
  });
  const stars = glint([
    { at: () => { const v = new THREE.Vector3(); drops[0].getWorldPosition(v); return g.worldToLocal(v).toArray(); }, size: 0.08, t0: T_OPEN + 0.5 },
    { at: () => { const v = new THREE.Vector3(); drops[1].getWorldPosition(v); return g.worldToLocal(v).toArray(); }, size: 0.07, t0: W.royal + 0.3 },
    { at: [-1.05, TABLE.h + 0.32, TABLE.z - 0.15], size: 0.14, t0: 13.9 },
  ]);
  g.add(stars.g);
  timed.push((t) => stars.update(t));

  const shots = [
    { name: 'society: the casket opens, nobody can explain', from: CUT.s3, to: CUT.s4, in: 'whip', dir: -1, mood: SOCIETY, shadow: 5,
      T: [CUT.s3, W.puzzled, T_OPEN + 0.3, W.royal + 0.2, W.explain, CUT.s4],
      pos: [[0.55, 1.35, 0.75], [0.45, 1.4, 0.95], [0.25, 1.6, 1.4], [0.0, 1.85, 2.7], [-0.15, 1.9, 3.05], [-0.2, 1.92, 3.2]],
      look: [[0.0, 0.95, -0.6], [0.0, 0.95, -0.6], [0.0, 1.0, -0.7], [0.0, 1.45, -1.6], [0.05, 1.45, -1.6], [0.05, 1.45, -1.6]],
      fov: [32, 32, 34, 36, 37, 37], focus: [1.4, 1.6, 2.2, 4.0, 4.4, 4.6], K: 34, band: 0.1 },
  ];
  const labels = [
    ['ROYAL SOCIETY', { at: [0, 2.3, ZB + 0.3], from: W.royal, to: CUT.s4 - 0.05, size: 0.058, icon: 'tri', rim: '#f2c54e' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      cast.update(t);
      for (const f of timed) f(t);
    },
  };
}
