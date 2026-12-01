// 044 place: the ENGINE ROOM at Killingworth (one flight, CUT.s3). Stephenson, the enginewright, oils a bearing of the
// winding engine; then he turns to his bench, picks up the lamp he built and holds the flame up to look at it.
// Local space: floor y = 0, back wall z = BACK, cameras at +z look toward -z. Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, copper, glow, canvasTex } from '@kit/toy/mat.js';
import { concreteTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { fire, smoke, glint } from '@kit/toy/fx.js';
import { wallClock, framed, lightShaft } from '@kit/toy/furniture.js';
import { makeCast, makeStickman } from '@kit/actor';
import {
  M, G, at, rbox, cyl, lathe, band, pipe, rng, plankTex, TAU, STEPH, hang, geordieLamp, windingEngine, oilCan, workbench,
  benchClutter, brickTex, bucket, shovel, lumps, board,
} from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const ENGINE = {
  ...MOOD.ROOM, sunDir: dir(-20, 40), sun: '#ffe2bc', sunI: 2.4,
  top: '#b8a68e', hor: '#e2cba8', gnd: '#5a4a3e', glow: 0.5, disc: 0, envI: 1.1,
  haze: '#b89c7c', hazeD: 0.008, charTint: '#fff0d8', charShadow: [0.66, 0.62, 0.66], bloom: 0.6, exposure: 1.15, sat: 1.04,
};
const BACK = -3.6;
const ST = [-0.27, 0, -0.73]; // where Stephenson stands
const CUP = [0.45, 1.2, -0.5]; // the oil cup on the bearing pillar in front of him
const BENCH = [-1.55, 0, 0.35]; // his bench, to his right
const LAMP_AT = [-1.02, 0.9 + 0.545, 0.01]; // the lamp stands on it (its origin is the top of the ring)

function barrel(seed = 1) {
  const g = new THREE.Group();
  g.add(M(lathe([[0, 0], [0.26, 0], [0.31, 0.2], [0.33, 0.4], [0.31, 0.6], [0.26, 0.8], [0, 0.8]], 24), mapped(plankTex('#8a5a34', seed, 8), 0.8)));
  for (const y of [0.1, 0.3, 0.5, 0.7]) g.add(M(band(y === 0.3 || y === 0.5 ? 0.325 : 0.29, 0.03, 0.006), iron(0.45), { at: [0, y, 0] }));
  return g;
}

export function buildEngine() {
  const g = new THREE.Group(), timed = [];
  // ---- the room: flagstone floor, brick walls, two tall windows, a firebox in the left wall ----
  const fl = concreteTex(7, 3);
  fl.repeat.set(4, 4);
  g.add(M(new THREE.PlaneGeometry(10, 12), new THREE.MeshStandardMaterial({ map: fl, color: '#d8c8b0', roughness: 0.85 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 1.5], cast: false }));
  const bm = new THREE.MeshStandardMaterial({ map: brickTex('#a2644a', 6, [4, 2]), roughness: 0.85 });
  g.add(M(new THREE.PlaneGeometry(10, 6), bm, { at: [0, 3, BACK], cast: false }));
  g.add(M(new THREE.PlaneGeometry(12, 6), bm, { at: [-4.2, 3, 2.4], rot: [0, Math.PI / 2, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(12, 6), bm, { at: [4.6, 3, 2.4], rot: [0, -Math.PI / 2, 0], cast: false }));
  for (const x of [-2.2, 2.6]) {
    g.add(M(rbox(1.2, 2.2, 0.06, 0.04), glow('#fff1d6', 1.15), { at: [x, 3.1, BACK + 0.01], cast: false }));
    for (const y of [2.55, 3.1, 3.65]) g.add(M(rbox(1.2, 0.05, 0.08, 0.01), matte('#4a3a2e', 0.7), { at: [x, y, BACK + 0.04] }));
    g.add(M(rbox(0.05, 2.2, 0.08, 0.01), matte('#4a3a2e', 0.7), { at: [x, 3.1, BACK + 0.04] }));
    g.add(M(rbox(1.4, 0.1, 0.25, 0.02), matte('#cdbf9f', 0.8), { at: [x, 1.95, BACK + 0.12] }));
    g.add(at(lightShaft({ from: [-0.55, 0.55, -1, 1], dirn: [0.15, -0.45, 1], len: 4, opacity: 0.05 }), x, 3.1, BACK + 0.02));
  }
  // firebox: an iron door with glowing slits, the fire seen through the open stoke hole, coal and a shovel
  const fb = new THREE.Group();
  fb.add(M(rbox(1.3, 1.2, 0.3, 0.04), iron(0.45), { at: [0, 0.8, 0] }));
  fb.add(M(rbox(0.5, 0.36, 0.06, 0.02), glow('#ff8a2a', 2.4), { at: [0, 0.78, 0.14], cast: false }));
  for (let i = 0; i < 6; i++) fb.add(M(cyl(0.02, 0.03, 8), brass(0.3), { at: [-0.55 + i * 0.22, 1.32, 0.16], rot: [Math.PI / 2, 0, 0] }));
  at(fb, -4.05, 0, -1.2, Math.PI / 2);
  g.add(fb);
  const fireFx = fire({ at: [-3.9, 0.78, -1.2], size: 0.32, smoke: false, seed: 3 });
  g.add(fireFx.g);
  const glowL = new THREE.PointLight('#ff9a4a', 3.0, 5, 2); glowL.position.set(-3.5, 0.9, -1.2); g.add(glowL);
  g.add(at(lumps([-0.6, -0.5, 0.6, 0.5], 110, 41, ['#1f1c24', '#2c2834', '#3a3444'], [0.05, 0.16]), -3.5, 0, 0.3));
  const sv = shovel(); sv.rotation.z = -0.28; g.add(at(sv, -3.95, 0, 0.9, 0.3));

  // ---- the winding engine ----
  const eng = windingEngine();
  eng.g.scale.setScalar(0.8);
  at(eng.g, 0.4, 0, -1.9);
  g.add(eng.g);
  // a bearing pillar in front, with its brass oil cup
  g.add(M(rbox(0.32, 1.0, 0.32, 0.03), paint('#2f5d50', { roughness: 0.3 }), { at: [CUP[0], 0.55, CUP[2]], scale: [1, 1.1, 1] }), M(rbox(0.4, 0.08, 0.4, 0.02), iron(0.4), { at: [CUP[0], 1.11, CUP[2]] }));
  g.add(M(lathe([[0, 0], [0.04, 0.01], [0.055, 0.06], [0.03, 0.08], [0, 0.08]], 14), brass(0.2), { at: [CUP[0], 1.14, CUP[2]] }));
  g.add(M(cyl(0.05, 0.9, 12), steel(0.25), { at: [CUP[0], 0.85, CUP[2] - 0.5], rot: [Math.PI / 2, 0, 0] }));

  // ---- the bench and the walls ----
  g.add(at(workbench(1.9, 0.75, 13), BENCH[0], 0, BENCH[2], Math.PI / 2 - 0.5));
  g.add(at(benchClutter(5), BENCH[0] - 0.25, 0.9, BENCH[2] - 0.45, 0.6));
  const sketch = framed(0.7, 0.5, (c, w, h) => {
    c.fillStyle = '#efe4c8'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#3a3048'; c.lineWidth = 4;
    c.strokeRect(w * 0.42, h * 0.3, w * 0.16, h * 0.4); c.beginPath(); c.moveTo(w * 0.42, h * 0.3); c.lineTo(w * 0.5, h * 0.15); c.lineTo(w * 0.58, h * 0.3); c.stroke();
    c.beginPath(); c.arc(w * 0.5, h * 0.1, h * 0.05, 0, TAU); c.stroke(); c.strokeRect(w * 0.4, h * 0.7, w * 0.2, h * 0.1);
    c.fillStyle = '#e0702a'; c.beginPath(); c.ellipse(w * 0.5, h * 0.55, w * 0.025, h * 0.08, 0, 0, TAU); c.fill();
    c.fillStyle = '#3a3048'; c.font = `700 ${h * 0.09}px Georgia, serif`; c.fillText('safety lamp', w * 0.62, h * 0.88);
  }, { frame: '#5a4030' });
  g.add(at(sketch, -1.3, 2.0, BACK + 0.01));
  const clock = wallClock(0.22);
  g.add(at(clock, 0.6, 3.6, BACK + 0.01));
  // a tool board with spanners and hammers
  const tools = new THREE.Group();
  tools.add(M(rbox(1.4, 0.8, 0.04, 0.01), mapped(plankTex('#8a6a48', 51, 5), 0.8)));
  for (let i = 0; i < 5; i++) tools.add(M(rbox(0.05, 0.36 - i * 0.03, 0.03, 0.01), steel(0.3), { at: [-0.55 + i * 0.16, 0.05, 0.04], rot: [0, 0, 0.1] }));
  for (let i = 0; i < 2; i++) tools.add(M(cyl(0.015, 0.36, 8), matte('#a8794a', 0.8), { at: [0.35 + i * 0.2, 0.0, 0.05] }), M(rbox(0.12, 0.06, 0.06, 0.01), iron(0.4), { at: [0.35 + i * 0.2, 0.18, 0.05] }));
  g.add(at(tools, 3.0, 1.6, BACK + 0.03));
  // shelf of oil cans and jars, barrels, a coil of rope, a bucket, a stool
  g.add(M(rbox(1.6, 0.06, 0.32, 0.01), mapped(plankTex('#8a6a48', 52, 3), 0.8), { at: [-2.7, 1.5, BACK + 0.18] }));
  for (let i = 0; i < 5; i++) g.add(i % 2 ? at(oilCan(), -3.3 + i * 0.3, 1.63, BACK + 0.2) : M(cyl(0.07, 0.18, 14), paint(['#c44140', '#1981a0', '#f0b83a'][i % 3]), { at: [-3.3 + i * 0.3, 1.62, BACK + 0.2] }));
  g.add(at(barrel(3), 3.6, 0, -2.6), at(barrel(5), 3.0, 0, -2.9), at(bucket(), 2.9, 0, 0.3));
  g.add(M(new THREE.TorusGeometry(0.28, 0.06, 8, 24), matte('#b8955a', 0.9), { at: [3.6, 0.06, -1.4], rot: [Math.PI / 2, 0, 0] }), M(new THREE.TorusGeometry(0.24, 0.06, 8, 24), matte('#b8955a', 0.9), { at: [3.6, 0.17, -1.4], rot: [Math.PI / 2, 0, 0] }));
  const stool = G(M(cyl(0.2, 0.05, 16), mapped(plankTex('#9a6a3c', 53, 3), 0.8), { at: [0, 0.6, 0] }), ...[0, 1, 2].map((i) => M(cyl(0.025, 0.62, 8), matte('#6a4a30', 0.8), { at: [Math.cos(i * 2.1) * 0.13, 0.3, Math.sin(i * 2.1) * 0.13], rot: [Math.sin(i * 2.1) * 0.12, 0, -Math.cos(i * 2.1) * 0.12] })));
  g.add(at(stool, -2.3, 0, 0.6));
  g.add(at(board(['No. 2 ENGINE'], 1.0, 0.3, { bg: '#f1e2b8' }), 0.4, 3.0, BACK + 0.02));
  // a steam pipe along the back wall
  g.add(M(pipe([[-4.1, 4.2, BACK + 0.2], [4.5, 4.2, BACK + 0.2]], 0.07, 10, 2), copper(0.3)));

  // ---- Stephenson ----
  const cast = makeCast(g);
  const st = cast.add('steph', makeStickman(STEPH), { at: ST, yaw: 1.15, face: 'calm' });
  const can = oilCan(), lamp = geordieLamp({ better: false, lightI: 1.6, seed: 6 });
  at(lamp, ...LAMP_AT);
  g.add(can, lamp);
  const CAN_GRIP = { pos: [0, 0, 0.02], rot: [0, 0, 0] };
  st.at(-10).hold(can, { hand: 'R', grip: CAN_GRIP, carry: [0.42, -0.2, 0.6] });
  st.at(CUT.s3).lookAt(CUP, { dur: W.george + 0.6 - CUT.s3 });
  st.at(CUT.s3 + 0.15).pour(can, CUP, { hand: 'R', dur: 1.2, tilt: 0.9, grip: CAN_GRIP });
  st.at(W.george + 0.6).lookAt([3.0, 1.5, 6.5], { dur: W.engines - W.george - 0.5 }).face('smug');
  // he sets the can down on the pillar, turns to the bench and picks up his lamp
  st.at(W.engines - 0.05).putDown(can, [CUP[0] - 0.18, 1.15, CUP[2] - 0.14], { hand: 'R', dur: 0.3 }).face('calm');
  st.at(W.engines + 0.28).walkTo([-0.7, 0, -0.14], { speed: 1.1, yaw: -0.7 }).lookAt(LAMP_AT, { dur: 0.9 });
  st.at(W.lamp2 - 0.02).pickUp(lamp, { hand: 'R', grip: { spin: hang(0, 0.5) }, dur: 0.35 });
  st.at(W.flame2 + 0.02).turnTo(0.1, { dur: 0.4 });
  st.at(W.flame2 + 0.1).carry({ hand: 'R', carry: [0.82, 0.32, 0.5], in: 0.45 }).lookAt([0.4, 1.5, 6], { dur: W.gas3 - W.flame2 - 0.1 }).face('smug'); // presents it to us
  st.at(W.gas3).lookAt([0.6, 1.5, 6], { dur: 1.0 });

  const stars = glint([{ at: [0.4 - 0.4, 2.0, -1.9 + 0.42], size: 0.22, t0: CUT.s3 + 0.5, dur: 0.35 }, { at: [CUP[0], 1.15, CUP[2]], size: 0.15, t0: W.engines - 0.3, dur: 0.3 }]);
  g.add(stars.g);
  const chimneyWisp = smoke({ at: [-3.9, 1.5, -1.2], rate: 3, life: 3, rise: 0.4, drift: [0.15, 0.05], size: [0.2, 0.8], color: '#c8bcb0', opacity: 0.12, seed: 4, soft: true });
  g.add(chimneyWisp.g);
  timed.push((t) => {
    eng.update(t); fireFx.update(t); stars.update(t); chimneyWisp.update(t);
    glowL.intensity = 3.0 * (0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7.3));
    lamp.userData.setFlame(1, t);
    clock.userData.hands.m.rotation.z = -t * 0.5; clock.userData.hands.h.rotation.z = -1.2 - t * 0.04;
  });

  const shots = [
    { name: 'engine room: the enginewright and his lamp', from: CUT.s3, to: CUT.s4, in: 'cut', mood: ENGINE, shadow: 9, hazeD: 0.008,
      T: [CUT.s3, W.engines, W.flame2 + 0.2, CUT.s4], pace: 'push',
      pos: [[3.4, 1.6, 6.8], [2.6, 1.5, 6.5], [0.5, 1.55, 6.6], [0.0, 1.55, 6.2]],
      look: [[0.3, 1.4, -1.0], [0.0, 1.25, -0.6], [-0.55, 1.3, -0.5], [-0.55, 1.35, -0.5]],
      fov: [32, 32, 31, 30], focusOn: [-0.35, 1.3, -0.75], K: 55, band: 0.05 },
  ];
  const lampAt = () => { const v = new THREE.Vector3(); lamp.getWorldPosition(v); g.worldToLocal(v); return [v.x, v.y + 0.15, v.z]; };
  const labels = [
    ['GEORGE STEPHENSON', { at: [ST[0], 2.25, ST[2]], from: W.george, to: W.engines - 0.1, size: 0.048, rim: '#f6c35a' }],
    ['ENGINEWRIGHT', { at: [ST[0], 2.25, ST[2]], from: W.engines, to: W.built - 0.1, size: 0.05, rim: '#f6c35a' }],
    ['KEEP THE FLAME IN', { at: [ST[0] - 0.25, 2.4, ST[2]], from: W.flame2, to: CUT.s4 - 0.05, size: 0.05, icon: 'dot', rim: '#f6c35a' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
