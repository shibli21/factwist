// 055 place: the CONFERENCE HALL, 1881. A wood-panelled hall; at the front, a raised dais with a long green-clothed
// table where five delegates in frock coats sit facing the room (and us). Carlos Finlay stands before the dais, facing
// the room, and holds up a jar with a mosquito in it. They laugh him down.
// One flight (s2b, 7.1): on Finlay with his jar, then the push goes past his shoulder to the laughing delegates.
// Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, signTex, lathe } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import * as F from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { FINLAY, EXPERTS, specimenJar, mosquito, boardsTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const X0 = -4.5, X1 = 4.5, Z0 = -5.2, Z1 = 6;
const DAIS = { z0: -4.0, z1: -1.2, h: 0.45 };
export const HALL = {
  ...MOOD.ROOM, sunDir: dir(30, 40), sun: '#ffe6c4', sunI: 2.2, top: '#7a5a44', hor: '#e8cfa8', gnd: '#4a3a2e', glow: 0.7, envI: 1.0,
  haze: '#c9a57c', hazeD: 0.006, charTint: '#fff4e0', charShadow: [0.62, 0.58, 0.64], bloom: 0.55, exposure: 1.1, sat: 1.04,
};

export function buildHall() {
  const g = new THREE.Group();
  const box = (x0, x1, y0, y1, z0, z1, mat, cast = false) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], cast });
  // floor, panelled walls, the dais
  const pq = F.parquetTex('#9a6a3c', 5); pq.repeat.set(5, 6);
  g.add(M(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), new THREE.MeshPhysicalMaterial({ map: pq, roughness: 0.35, clearcoat: 0.5 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, (Z0 + Z1) / 2], cast: false }));
  const pt = boardsTex('#6a4a32', 7, 8); pt.wrapS = pt.wrapT = THREE.RepeatWrapping; pt.repeat.set(4, 1);
  const panel = mapped(pt, 0.55), plaster = matte('#e6d6b8', 0.9), trim = paint('#4a3020', { roughness: 0.4 });
  g.add(box(X0, X1, 0, 1.6, Z0 - 0.2, Z0, panel), box(X0, X1, 1.6, 5.5, Z0 - 0.2, Z0, plaster), box(X0, X1, 1.58, 1.68, Z0, Z0 + 0.06, trim));
  for (const [x0, x1] of [[X0 - 0.2, X0], [X1, X1 + 0.2]]) g.add(box(x0, x1, 0, 1.6, Z0, Z1, panel), box(x0, x1, 1.6, 5.5, Z0, Z1, plaster), box(x0 + (x0 < 0 ? 0.2 : -0.06), x0 + (x0 < 0 ? 0.26 : 0), 1.58, 1.68, Z0, Z1, trim));
  g.add(box(X0, X1, 5.5, 5.7, Z0, Z1, matte('#f2e8d4', 0.9)));
  // two tall windows in the back wall with curtains, a banner between them, portraits on the side walls
  for (const x of [-2.6, 2.6]) { const wnd = F.sashWindow({ w: 1.4, sill: 1.8, top: 4.4, blind: 4.0, wall: 0.2, curtain: '#7a2a2a' }); at(wnd, x, 0, Z0); g.add(wnd); }
  for (const x of [-2.6, 2.6]) g.add(M(new THREE.PlaneGeometry(1.3, 2.5), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff2d8').multiplyScalar(1.4) }), { at: [x, 3.1, Z0 - 0.25], cast: false }));
  g.add(M(new THREE.PlaneGeometry(2.6, 0.7), mapped(signTex(['CONFERENCE · 1881'], { w: 900, h: 240, bg: '#efe2c4', fg: '#3a2a20', border: '#7a2a2a' }), 0.6), { at: [0, 3.9, Z0 + 0.01], cast: false }));
  for (const [x, z] of [[X0 + 0.03, -1.0], [X1 - 0.03, -1.0], [X0 + 0.03, 2.4]]) {
    const pf = F.framed(0.7, 0.9, (c, w, h) => { c.fillStyle = '#3a3040'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8d0b0'; c.beginPath(); c.arc(w / 2, h * 0.4, w * 0.2, 0, 6.283); c.fill(); c.fillStyle = '#1a1820'; c.fillRect(w * 0.22, h * 0.6, w * 0.56, h * 0.4); }, { gilt: true, seed: z });
    at(pf, x, 2.6, z, x < 0 ? Math.PI / 2 : -Math.PI / 2);
    g.add(pf);
  }
  // pendant lamps (gas globes)
  for (const [x, z] of [[-1.6, -1.8], [1.6, -1.8], [0, 1.5]]) { const p = F.pendant({ drop: 1.8, r: 0.2, lit: true }); at(p, x, 5.5, z); g.add(p); }
  // the dais and the delegates' table
  g.add(box(X0 + 0.4, X1 - 0.4, 0, DAIS.h, DAIS.z0 - 1.0, DAIS.z1, mapped(boardsTex('#7a5232', 4, 10), 0.5), true));
  g.add(box(X0 + 0.38, X1 - 0.38, DAIS.h - 0.04, DAIS.h + 0.02, DAIS.z1 - 0.06, DAIS.z1 + 0.02, trim, true));
  g.add(at(F.rug(5.2, 1.8, { seed: 3, field: '#2f4a6a', border: '#7a2a2a' }), 0, DAIS.h + 0.004, -2.6));
  const TZ = -2.35, TT = DAIS.h + 0.76;
  const cloth = paint('#2f5a3a', { roughness: 0.75, clearcoat: 0.1 });
  const CH = TT - DAIS.h - 0.01; // the cloth hangs to the dais
  g.add(M(rbox(4.2, 0.04, 0.9, 0.012), cloth, { at: [0, TT - 0.02, TZ] }), M(rbox(4.24, CH, 0.02, 0.008), cloth, { at: [0, TT - CH / 2, TZ + 0.46] }));
  for (const s of [-1, 1]) g.add(M(rbox(0.02, CH, 0.9, 0.008), cloth, { at: [s * 2.12, TT - CH / 2, TZ] }));
  for (const x of [-1.9, 1.9]) for (const z of [TZ - 0.38]) g.add(M(rbox(0.06, 0.76, 0.06, 0.01), paint('#4a3020'), { at: [x, DAIS.h + 0.38, z] }));
  // on the table: papers, inkwells, a carafe and glasses, a bell
  for (const [x, s] of [[-1.3, 2], [-0.55, 3], [0.55, 4], [1.3, 5]]) {
    const ps = F.paperStack({ w: 0.3, d: 0.4, h: 0.03, seed: s });
    at(ps, x, TT, TZ + 0.15, (s - 3.5) * 0.15);
    g.add(ps);
    const iw = F.inkwell(); at(iw, x + 0.22, TT, TZ - 0.15); g.add(iw);
  }
  g.add(M(lathe([[0, 0], [0.07, 0], [0.09, 0.1], [0.05, 0.2], [0.03, 0.3], [0, 0.3]], 18), glass('#cfe6ee', 0.4), { at: [0.0, TT, TZ - 0.1], cast: false }));
  g.add(M(lathe([[0, 0], [0.05, 0], [0.06, 0.05], [0.015, 0.06], [0.015, 0.1], [0.03, 0.12], [0, 0.12]], 16), brass(0.2), { at: [-0.25, TT, TZ - 0.2] }));
  // the delegates' chairs
  const seatZ = TZ - 0.72;
  const DX = [-1.6, -0.8, 0, 0.8, 1.6];
  for (const x of DX) { const c = F.sideChair({ seat: 0.46, base: F.WALNUT, pad: '#7a2a2a' }); at(c, x, DAIS.h, seatZ, 0); g.add(c); }
  // Finlay's lectern (to his right) with his notes, a microscope and a jar stand on a side table (to his left)
  const lec = G(M(rbox(0.5, 1.0, 0.4, 0.02), paint('#5a3a22', { roughness: 0.4 }), { at: [0, 0.5, 0] }), M(rbox(0.6, 0.04, 0.5, 0.01), paint('#5a3a22', { roughness: 0.4 }), { at: [0, 1.12, 0.02], rot: [0.3, 0, 0] }), M(rbox(0.66, 0.06, 0.06, 0.01), brass(0.25), { at: [0, 1.03, 0.27] }));
  lec.add(M(new THREE.PlaneGeometry(0.3, 0.38), mapped(F.typedTex({ seed: 3 }), 0.8), { at: [0, 1.15, 0.03], rot: [-Math.PI / 2 + 0.3, 0, 0], cast: false }));
  at(lec, -1.25, 0, 0.55, 0.35);
  g.add(lec);
  const side = F.smallTable({ w: 0.7, d: 0.45, h: 0.78, base: F.WALNUT });
  at(side, 0.75, 0, 0.8, -0.2);
  g.add(side);
  const scope = G(M(cyl(0.08, 0.04, 16), paint('#1f2230', { roughness: 0.3 }), { at: [0, 0.02, 0] }), M(rbox(0.04, 0.24, 0.04, 0.01), paint('#1f2230'), { at: [0, 0.14, -0.04] }), M(cyl(0.025, 0.2, 12), brass(0.2), { at: [0, 0.26, 0.02], rot: [0.35, 0, 0] }), M(rbox(0.12, 0.012, 0.1, 0.004), paint('#1f2230'), { at: [0, 0.12, 0.03] }));
  at(scope, 0.6, 0.78, 0.8);
  g.add(scope);
  const jar2 = specimenJar({ h: 0.16, r: 0.06 }); at(jar2, 0.95, 0.78, 0.85); g.add(jar2);
  // rows of chairs for the room, empty in the foreground edges (the audience is behind the camera)
  for (const [x, z] of [[-3.4, 3.4], [3.4, 3.4], [-3.4, 2.4], [3.4, 2.4]]) { const c = F.sideChair({ seat: 0.46, base: F.WALNUT, pad: '#2f4a3b' }); at(c, x, 0, z, Math.PI); g.add(c); }

  const cast = makeCast(g, { ground: () => 0 });
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  // Finlay faces the room; holds up the jar on "blamed mosquitoes"
  const fin = add('finlay', FINLAY, { at: [-0.5, 0, 0.75], yaw: 0.12, face: 'calm' });
  const jar = specimenJar({ h: 0.24, r: 0.085 });
  g.add(jar);
  const mq = mosquito({ S: 0.16, detail: false });
  mq.position.set(0, 0.1, 0);
  mq.rotation.set(0.3, 0.8, 0);
  jar.add(mq);
  fin.at(-5).hold(jar, { hand: 'L', grip: { pos: [0.0, 0.0, 0.08], rot: [-1.45, 0, 0] }, carry: [0.25, -0.25, 0.55] });
  fin.at(-5).lookAt([0.3, 1.6, 4.5], { dur: 100 });
  fin.at(W.finlay + 0.3).hold(jar, { hand: 'L', grip: { pos: [0.0, 0.0, 0.08], rot: [-1.45, 0, 0] }, carry: [0.95, 0.55, 0.55] });
  fin.at(W.blamed - 0.2).says(0.9).face('talk');
  fin.at(W.blamed + 0.8).face('calm');
  fin.at(W.laughed + 0.2).lookAt([0, 1.7, -2.6], { dur: 1.4 }).face('worried');
  // the delegates behind him: stern, then laughing; one points, one shakes his head
  const dels = DX.map((x, i) => {
    const r = add('del' + i, EXPERTS[i], { at: [x, DAIS.h, seatZ], yaw: 0, face: i === 2 ? 'stern' : 'deadpan', ignoreGround: true });
    r.at(-5).sit({ seat: 0.46 });
    r.at(-5).lookAt(fin, { dur: 100 });
    r.at(W.blamed + 0.3 + i * 0.07).face('smug');
    r.at(W.laughed - 0.12 + (i % 3) * 0.1).laugh(1.8);
    return r;
  });
  dels[1].at(W.laughed + 0.1).point(fin, { hand: 'L', hold: 1.4 });
  dels[3].at(W.experts).shakeHead(2);

  const shots = [
    { name: 'the hall, 1881: a Cuban doctor, Carlos Finlay, blamed mosquitoes; experts laughed him down', from: CUT.s2b, to: CUT.s3, in: 'cut', mood: HALL, shadow: 12, hazeD: 0.006, pace: 'push',
      T: [CUT.s2b, W.mosquitoes + 0.4, W.laughed + 0.3, CUT.s3],
      pos: [[0.3, 1.6, 4.4], [0.3, 1.62, 3.75], [0.36, 1.8, 2.05], [0.38, 1.84, 1.7]],
      look: [[-0.15, 1.45, 0.4], [-0.1, 1.5, 0.3], [0.1, 1.45, -2.6], [0.1, 1.45, -2.8]],
      fov: [40, 38, 38, 38], focus: [4.1, 3.4, 4.4, 4.6], K: 55, band: 0.04 },
  ];
  const headOf = (r, dy) => (t) => { const p = r.headStage(t, new THREE.Vector3()); return [p.x, p.y + dy, p.z]; };
  const labels = [
    ['1881', { at: [0.4, 2.55, 0.0], from: W.y1881, to: W.carlos - 0.1, size: 0.06 }],
    ['CARLOS FINLAY · CUBA', { at: headOf(fin, 0.75), from: W.carlos, to: W.experts - 0.1, size: 0.045 }],
  ];

  return {
    g, cast, shots, labels,
    update(t) {
      cast.update(t);
    },
  };
}
