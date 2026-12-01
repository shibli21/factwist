// 046 place: TODAY. A modern scrub room: white tiles, a steel trough sink with long-handled taps, soap dispensers, a
// boxed glove rack, a round window into a bright theatre. A surgeon in teal scrubs washes her hands under the tap.
// ONE flight (CUT.s10 to CUT.back), a push from the room onto the hands, then up to the face.
import * as THREE from 'three';
import { paint, matte, mapped, steel, glass, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, signTex } from '@kit/toy/parts.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { makeCast, makeStickman } from '@kit/actor';
import { SURGEON, tileTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const CLINIC = { ...MOOD.DAY, sunDir: dir(25, 50), sun: '#f4f8ff', sunI: 2.4, top: '#c8d8e0', hor: '#eef4f6', gnd: '#7a8a90', envI: 1.2, haze: '#e0ecf0', hazeD: 0.006, charTint: '#ffffff', charShadow: [0.66, 0.7, 0.76], bloom: 0.55, exposure: 1.08, sat: 1.08 };
const SINK = [0, 0, -0.55];

export function buildToday() {
  const g = new THREE.Group(), timed = [];
  const tiles = tileTex('#f2f4f4', '#e4eaec', 4, 4); tiles.repeat.set(5, 2);
  const tileM = new THREE.MeshPhysicalMaterial({ map: tiles, roughness: 0.2, clearcoat: 0.8 });
  g.add(M(new THREE.BoxGeometry(8, 3.4, 0.2), tileM, { at: [0, 1.7, -2.0], cast: false }));
  g.add(M(new THREE.BoxGeometry(0.2, 3.4, 6), tileM, { at: [-3.2, 1.7, 1.0], cast: false }), M(new THREE.BoxGeometry(0.2, 3.4, 6), tileM, { at: [3.2, 1.7, 1.0], cast: false }));
  const floor = tileTex('#9ab0b4', '#8aa2a8', 6, 4); floor.repeat.set(6, 6);
  g.add(M(new THREE.PlaneGeometry(8, 8), new THREE.MeshPhysicalMaterial({ map: floor, roughness: 0.3, clearcoat: 0.6 }), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 1], cast: false }));
  g.add(M(new THREE.PlaneGeometry(8, 8), matte('#f4f6f6', 0.9), { rot: [Math.PI / 2, 0, 0], at: [0, 3.4, 1], cast: false }));
  g.add(M(rbox(7.8, 0.1, 0.06, 0.02), paint('#3f9a92', { roughness: 0.3 }), { at: [0, 1.25, -1.88] }));
  // the trough sink on two legs, with three long-handled taps
  const sink = new THREE.Group();
  sink.add(M(rbox(2.4, 0.32, 0.7, 0.08), steel(0.14), { at: [0, 0.92, 0] }), M(rbox(2.3, 0.05, 0.6, 0.04), matte('#6a7478', 0.3), { at: [0, 0.98, 0.0] }));
  for (const x of [-1.0, 1.0]) sink.add(M(rbox(0.08, 0.76, 0.5, 0.02), steel(0.25), { at: [x, 0.38, -0.05] }));
  for (const x of [-0.75, 0, 0.75]) {
    sink.add(M(cyl(0.025, 0.42, 10), steel(0.12), { at: [x, 1.27, -0.3] }));
    sink.add(M(cyl(0.025, 0.56, 10), steel(0.12), { at: [x, 1.42, -0.06], rot: [1.3, 0, 0] }), M(cyl(0.03, 0.07, 10), steel(0.12), { at: [x, 1.33, 0.18] }));
    sink.add(M(rbox(0.04, 0.2, 0.02, 0.01), steel(0.12), { at: [x + 0.12, 1.28, -0.28], rot: [0, 0, 0.6] }));
  }
  at(sink, SINK[0], 0, SINK[2], Math.PI);
  sink.scale.y = 0.78;
  g.add(sink);
  // the running water: a glossy column from the middle tap, and a splash ring in the trough
  const water = M(cyl(0.022, 0.34, 12), new THREE.MeshPhysicalMaterial({ color: '#cfeaf4', roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.75 }), { at: [SINK[0], 0.9, SINK[2] - 0.17], scale: [1, 0.7, 1], cast: false });
  g.add(water);
  const splash = M(new THREE.TorusGeometry(0.06, 0.012, 6, 18), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 }), { rot: [Math.PI / 2, 0, 0], at: [SINK[0], 0.775, SINK[2] - 0.17], cast: false });
  g.add(splash);
  timed.push((t) => { const k = (t * 3) % 1; splash.scale.setScalar(1 + k * 1.2); splash.material.opacity = 0.7 * (1 - k); });
  // soap dispensers, a mirror, a clock, a box of gloves, a poster with the five moments of hand hygiene (our own drawing)
  for (const x of [-0.55, 0.55]) g.add(at(G(M(rbox(0.14, 0.26, 0.1, 0.03), matte('#f8f8f8', 0.3)), M(rbox(0.05, 0.05, 0.06, 0.01), matte('#3f9a92', 0.3), { at: [0, -0.15, 0.03] })), x, 1.75, -1.86));
  g.add(at(G(M(rbox(0.7, 0.5, 0.04, 0.02), steel(0.2)), M(new THREE.PlaneGeometry(0.64, 0.44), new THREE.MeshPhysicalMaterial({ color: '#c8d8e0', roughness: 0.02, metalness: 0.6 }), { at: [0, 0, 0.021], cast: false })), 0, 2.15, -1.88));
  g.add(at(G(M(rbox(0.3, 0.6, 0.12, 0.02), paint('#3f6a8a', { roughness: 0.3 })), ...[0, 1, 2].map((i) => M(rbox(0.24, 0.14, 0.11, 0.01), matte(['#7ab8e0', '#e0f0f8', '#a8d8b8'][i], 0.6), { at: [0, 0.18 - i * 0.18, 0.02] }))), 1.6, 1.7, -1.84));
  const poster = canvasTex(400, 560, (c, w, h) => {
    c.fillStyle = '#f8fbfc'; c.fillRect(0, 0, w, h); c.fillStyle = '#3f9a92'; c.fillRect(0, 0, w, 90);
    c.fillStyle = '#ffffff'; c.font = '800 44px Poppins, Arial Black, sans-serif'; c.fillText('CLEAN HANDS', 30, 62);
    for (let i = 0; i < 5; i++) { c.fillStyle = '#e0f0f0'; c.beginPath(); c.arc(80, 150 + i * 85, 32, 0, 6.28); c.fill(); c.fillStyle = '#3f6a8a'; c.font = '800 34px Poppins, sans-serif'; c.fillText(String(i + 1), 70, 162 + i * 85); c.fillStyle = '#9aaab0'; c.fillRect(140, 140 + i * 85, 220, 14); c.fillRect(140, 162 + i * 85, 160, 10); }
  });
  g.add(M(new THREE.PlaneGeometry(0.7, 0.98), mapped(poster, 0.5), { at: [-1.7, 1.9, -1.89], cast: false }));
  // the round window into the theatre, bright
  g.add(M(new THREE.CircleGeometry(0.42, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color('#e8f8ff').multiplyScalar(1.6) }), { at: [3.09, 1.75, -0.6], rot: [0, -Math.PI / 2, 0], cast: false }), M(new THREE.TorusGeometry(0.44, 0.04, 8, 32), steel(0.2), { at: [3.08, 1.75, -0.6], rot: [0, -Math.PI / 2, 0] }));
  const lamp = new THREE.PointLight('#f4f8ff', 10, 7, 2); lamp.position.set(0, 3.0, 0.4); g.add(lamp);

  // the surgeon washes her hands under the middle tap
  const cast = makeCast(g, { ground: () => 0 });
  const doc = cast.add('surgeon', makeStickman({ ...SURGEON, hair: 'bun', hairColor: '#3b281c' }), { at: [SINK[0], 0, SINK[2] - 0.62], yaw: 0, face: 'calm' });
  const rub = (side, ph) => (t) => [SINK[0] + side * 0.06 + 0.035 * Math.sin(t * 6 + ph), 0.93 + 0.02 * Math.sin(t * 4 + ph), SINK[2] - 0.2 + 0.03 * Math.cos(t * 6 + ph)];
  doc.at(-5).reach(rub(1, 0), { hand: 'L' }).reach(rub(-1, 2), { hand: 'R' });
  doc.at(-5).lookAt([SINK[0], 0.9, SINK[2] - 0.2], { dur: W.laughed - 0.2 + 5 });
  doc.at(W.laughed).lookAt([SINK[0] + 0.4, 1.5, SINK[2] + 2.5], { dur: 4 }).face('happy');
  // the surgeon faces the wall; the camera looks from the side so her face shows at the end
  const shots = [
    { name: 'today: every doctor starts with washing their hands', from: CUT.s10, to: CUT.back, in: 'flash', mood: CLINIC, shadow: 8, hazeD: 0.006, pace: 'push',
      T: [CUT.s10, W.starts, W.washing, CUT.back],
      pos: [[0.9, 2.65, 2.9], [0.6, 2.42, 1.8], [0.38, 1.92, 1.0], [0.36, 1.92, 0.9]],
      look: [[0.0, 1.1, -0.9], [0.0, 1.15, -0.95], [0.0, 1.38, -1.1], [0.0, 1.42, -1.15]],
      fov: [40, 38, 36, 36], focusOn: [0.0, 1.25, -0.4], K: 60, band: 0.05 },
  ];
  const labels = [
    ['TODAY', { at: [-0.3, 2.3, -1.3], from: W.today, to: W.laughed - 0.1, size: 0.06 }],
    ['WASHING HANDS', { at: [-0.05, 1.78, -1.15], from: W.washing - 0.1, to: CUT.back - 0.05, size: 0.05, icon: 'tick', rim: '#49d67c' }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
