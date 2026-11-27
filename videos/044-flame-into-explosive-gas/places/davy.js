// 044 place: HUMPHRY DAVY'S LABORATORY, late 1815 (one flight, CUT.s7). Davy, working on the same danger, holds up his
// own lamp (a flame inside wire gauze) at his bench of glassware and jars of gas.
// Local space: floor y = 0, back wall z = BACK, cameras at +z look toward -z. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glass, glow } from '@kit/toy/mat.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { glint, smoke } from '@kit/toy/fx.js';
import { bookcase, sashWindow, parquetTex, rug, wallClock, blackboard, globe, smallTable, paperStack, inkwell, coatStand, wasteBasket, labelTex, wood, OAK, WALNUT, CHALK } from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import { M, G, at, rbox, cyl, lathe, pipe, TAU, DAVY, hang, davyLamp, candle, workbench } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const LAB = {
  ...MOOD.ROOM, sunDir: dir(-25, 42), sun: '#fff0dc', sunI: 2.4,
  top: '#c2c8cc', hor: '#ece4d6', gnd: '#6a5a4c', glow: 0.5, disc: 0, envI: 1.1,
  haze: '#d8ccb8', hazeD: 0.006, charTint: '#fff6e8', charShadow: [0.7, 0.68, 0.74], bloom: 0.55, exposure: 0.88, sat: 1.06,
};
const BACK = -2.9;
const DV = [-0.1, 0, -1.75];
const JAR = [-0.85, 0.9, -1.0];

function flask(h = 0.26, liquid = '#bfe0ee') {
  const g = new THREE.Group();
  g.add(M(lathe([[0, 0], [h * 0.36, 0.005], [h * 0.42, h * 0.25], [h * 0.3, h * 0.52], [h * 0.1, h * 0.66], [h * 0.09, h], [h * 0.11, h * 1.02]], 24), glass('#e6f2f6', 0.3), { cast: false }));
  g.add(M(lathe([[0, 0], [h * 0.33, 0.006], [h * 0.38, h * 0.22], [0, h * 0.22]], 20), glass(liquid, 0.7), { at: [0, 0.004, 0], cast: false }));
  return g;
}
function gasJar(label, tint, h = 0.36) {
  const g = new THREE.Group();
  g.add(M(cyl(0.09, h, 24), glass('#e6f2f6', 0.26), { at: [0, h / 2, 0], cast: false }));
  g.add(M(cyl(0.085, h * 0.9, 20), glass(tint, 0.22), { at: [0, h * 0.45 + 0.01, 0], cast: false }));
  g.add(M(cyl(0.1, 0.03, 24), brass(0.25), { at: [0, h + 0.015, 0] }), M(cyl(0.03, 0.04, 12), brass(0.2), { at: [0, h + 0.05, 0] }));
  g.add(M(new THREE.PlaneGeometry(0.13, 0.07), mapped(labelTex([label], { w: 256, h: 128, bg: '#f4ecd4', border: '#2a2430' }), 0.7), { at: [0, h * 0.55, 0.093], cast: false }));
  return g;
}
function retortStand() {
  const g = new THREE.Group();
  g.add(M(rbox(0.3, 0.03, 0.2, 0.01), matte('#2a2a30', 0.6), { at: [0, 0.015, 0] }), M(cyl(0.01, 0.6, 8), steel(0.25), { at: [-0.1, 0.3, 0] }));
  g.add(M(new THREE.TorusGeometry(0.07, 0.008, 6, 20), steel(0.25), { at: [0, 0.3, 0], rot: [Math.PI / 2, 0, 0] }), M(cyl(0.006, 0.1, 6), steel(0.25), { at: [-0.05, 0.3, 0], rot: [0, 0, Math.PI / 2] }));
  const f = flask(0.2, '#f0c8a0');
  at(f, 0, 0.3, 0);
  g.add(f);
  const sl = candle({ h: 0.06, seed: 12 });
  at(sl, 0, 0.03, 0);
  g.add(sl);
  g.userData = { flame: sl };
  return g;
}

export function buildDavy() {
  const g = new THREE.Group(), timed = [];
  // ---- the room ----
  const pq = parquetTex('#9a643a', 3);
  pq.wrapS = pq.wrapT = THREE.RepeatWrapping; pq.repeat.set(3, 3);
  g.add(M(new THREE.PlaneGeometry(9, 9), mapped(pq, 0.5), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 1], cast: false }));
  const wallM = matte('#a89f86', 0.9), dado = matte('#5f6e5a', 0.8);
  // back wall with an opening for the window at x = WX
  const WX = 1.55, WW = 1.3, SILL = 1.0, TOPW = 2.7, WH = 3.6;
  const piece = (x0, x1, y0, y1) => g.add(M(new THREE.PlaneGeometry(x1 - x0, y1 - y0), wallM, { at: [(x0 + x1) / 2, (y0 + y1) / 2, BACK], cast: false }));
  piece(-4.5, WX - WW / 2, 0, WH); piece(WX + WW / 2, 4.5, 0, WH); piece(WX - WW / 2, WX + WW / 2, 0, SILL); piece(WX - WW / 2, WX + WW / 2, TOPW, WH);
  g.add(M(new THREE.PlaneGeometry(WW + 0.4, TOPW - SILL + 0.4), glow('#eaf2ff', 1.1), { at: [WX, (SILL + TOPW) / 2, BACK - 0.4], cast: false }));
  g.add(at(sashWindow({ w: WW, sill: SILL, top: TOPW, blind: TOPW - 0.25, wall: 0.24, color: '#e0d6c0', curtain: '#3e5a7a', cols: 2, rows: 3 }), WX, 0, BACK));
  g.add(M(new THREE.PlaneGeometry(9, 0.9), dado, { at: [0, 0.45, BACK + 0.005], cast: false }));
  g.add(M(new THREE.PlaneGeometry(9, WH), wallM, { at: [-3.6, WH / 2, 1], rot: [0, Math.PI / 2, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(9, WH), wallM, { at: [4.0, WH / 2, 1], rot: [0, -Math.PI / 2, 0], cast: false }));
  g.add(at(bookcase({ w: 1.5, h: 2.5, seed: 6, base: WALNUT }), -2.6, 0, BACK + 0.2));
  const bb = blackboard({ w: 1.4, h: 0.95, seed: 3, draw: (c, w, h) => {
    c.strokeStyle = '#f2efe4'; c.lineWidth = 6; c.fillStyle = '#f2efe4';
    // a chalk lamp with a gauze cylinder
    c.strokeRect(w * 0.18, h * 0.3, w * 0.14, h * 0.42);
    for (let x = w * 0.18; x < w * 0.32; x += 14) { c.beginPath(); c.moveTo(x, h * 0.3); c.lineTo(x, h * 0.72); c.lineWidth = 2; c.stroke(); }
    for (let y = h * 0.3; y < h * 0.72; y += 14) { c.beginPath(); c.moveTo(w * 0.18, y); c.lineTo(w * 0.32, y); c.stroke(); }
    c.lineWidth = 6; c.strokeRect(w * 0.15, h * 0.72, w * 0.2, h * 0.1);
    c.font = `${h * 0.11}px ${CHALK}`; c.fillText('fire-damp', w * 0.45, h * 0.35); c.fillText('+ air', w * 0.5, h * 0.52); c.fillText('wire gauze', w * 0.45, h * 0.75);
  } });
  g.add(at(bb, -0.7, 1.95, BACK + 0.01));
  const clock = wallClock(0.2);
  g.add(at(clock, 0.55, 2.65, BACK + 0.01));
  g.add(at(rug(3.2, 2.2, { seed: 4, field: '#5a2e34', border: '#25334f' }), 0, 0.005, 0.6));
  g.add(at(coatStand({ coat: '#2c3f6e', scarf: '#d9cdb0', hat: '#2a2228' }), 3.3, 0, -1.9), at(wasteBasket({ color: '#5a4a3a', seed: 3 }), 1.7, 0, -1.6));
  const side = smallTable({ w: 0.9, d: 0.5, h: 0.75, base: OAK });
  g.add(at(side, -2.8, 0, -0.4, Math.PI / 2), at(globe({ r: 0.22, seed: 5 }), -2.8, 0.75, -0.6));
  // a pneumatic trough: a wooden tub of water with a jar upside down in it
  const trough = G(M(rbox(0.7, 0.25, 0.45, 0.03), mapped((() => { const t = pq.clone(); return t; })(), 0.6), { at: [0, 0.125, 0] }), M(new THREE.PlaneGeometry(0.62, 0.37), new THREE.MeshPhysicalMaterial({ color: '#8ab8c8', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.8 }), { at: [0, 0.22, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  trough.add(at(gasJar('', '#d8f0e0', 0.22), 0.15, 0.2, 0));

  // ---- the bench ----
  g.add(at(workbench(2.6, 0.85, 22), 0, 0, -1.0));
  g.add(at(trough, 1.1, 0.9, -1.05));
  g.add(at(gasJar('FIREDAMP', '#c8f0d0'), ...JAR), at(gasJar('AIR', '#e8eef2', 0.3), JAR[0] - 0.24, JAR[1], JAR[2] - 0.12), at(gasJar('', '#f0e8c8', 0.26), JAR[0] + 0.22, JAR[1], JAR[2] - 0.2));
  const rs = retortStand();
  g.add(at(rs, 0.55, 0.9, -1.2));
  g.add(at(flask(0.22, '#e0c0f0'), 0.25, 0.9, -0.8), at(flask(0.16, '#c0e8d0'), 0.85, 0.9, -0.7));
  const proto = davyLamp({ light: false, seed: 9 });
  proto.userData.setFlame(0, 0);
  g.add(at(proto, 0.48, 0.9 + 0.455, -0.62));
  g.add(at(paperStack({ w: 0.3, d: 0.4, h: 0.04, seed: 7 }), -1.05, 0.9, -0.62, 0.2), at(inkwell(), -0.55, 0.9, -0.6, -0.1));
  for (let i = 0; i < 3; i++) g.add(M(rbox(0.26, 0.06, 0.2, 0.01), paint(['#7a2e2e', '#2e4a6e', '#3e5a3a'][i], { roughness: 0.6 }), { at: [1.05, 0.93 + i * 0.06, -0.62], rot: [0, 0.1 * i, 0] }));
  // gauze off-cuts
  const gz = G(M(rbox(0.2, 0.004, 0.16, 0.002), steel(0.3), { at: [0, 0.002, 0] }));
  g.add(at(gz, -0.7, 0.9, -1.3, 0.4));

  // ---- Davy ----
  const cast = makeCast(g);
  const dv = cast.add('davy', makeStickman(DAVY), { at: DV, yaw: 0.05, face: 'calm' });
  const lamp = davyLamp({ lightI: 1.6, seed: 5 });
  g.add(lamp);
  dv.at(-10).hold(lamp, { hand: 'R', grip: { spin: hang(0, 0.5) }, carry: [1.0, 0.8, 0.45] });
  dv.at(CUT.s7).lookAt(() => lamp, { dur: W.davy - CUT.s7 + 0.3 }).face('think');
  dv.at(W.davy + 0.2).lookAt([-1.2, 1.6, 5], { dur: 1.2 }).face('smug');
  dv.at(W.same - 0.3).lookAt([JAR[0], 1.15, JAR[2]], { dur: 1.0 }).face('stern');
  dv.at(W.same - 0.25).point([JAR[0], 1.15, JAR[2]], { hand: 'L', hold: 0.9 });

  const stars = glint([{ at: () => { const v = new THREE.Vector3(); lamp.getWorldPosition(v); g.worldToLocal(v); return [v.x + 0.05, v.y - 0.1, v.z + 0.05]; }, size: 0.16, t0: W.humphry, dur: 0.35 }]);
  g.add(stars.g);
  const steam = smoke({ at: [0.55, 1.42, -1.2], rate: 4, life: 2.2, rise: 0.25, drift: [0.05, 0.02], size: [0.04, 0.3], color: '#f4f0ec', opacity: 0.25, seed: 7, soft: true });
  g.add(steam.g);
  timed.push((t) => { lamp.userData.setFlame(1, t); rs.userData.flame.userData.update(t); stars.update(t); steam.update(t); clock.userData.hands.m.rotation.z = -t * 0.5; clock.userData.hands.h.rotation.z = -2.2 - t * 0.04; });

  const shots = [
    { name: "Davy's laboratory: the same danger", from: CUT.s7, to: CUT.s8, in: 'whip', dir: 1, mood: LAB, shadow: 7, hazeD: 0.006,
      T: [CUT.s7, CUT.s8],
      pos: [[-1.2, 1.85, 4.6], [-0.4, 1.75, 4.2]],
      look: [[-0.15, 1.2, -1.5], [-0.2, 1.2, -1.5]],
      fov: [32, 31], focusOn: [-0.1, 1.3, -1.7], K: 55, band: 0.05 },
  ];
  const labels = [
    ['HUMPHRY DAVY', { at: [DV[0], 2.25, DV[2]], from: W.humphry, to: W.same - 0.15, size: 0.05, rim: '#7fc4f0' }],
    ['SAME DANGER', { at: [JAR[0], 1.55, JAR[2]], from: W.same, to: CUT.s8 - 0.05, size: 0.05, rim: '#8fe0a8' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
