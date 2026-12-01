// 045 place: the tunnel OPENED, 1843. ONE flight (CUT.s7): the finished twin passages, gas-lit, paved; visitors stroll
// under the Thames. (The entrance-shaft stairs flight was cut in the loop rewrite.)
// Tunnel space as in props.js (passages along z, floor y = 0). Everything is a pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, iron, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, pipe, signTex, rng } from '@kit/toy/parts.js';
import { dir } from '@kit/toy/env.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { GENT, LADY, LADY2, BOY, BRUNEL, PW, WH, PX, TW, TH, twinTunnel, sectionShape, gasLamp, brickTex, pavingTex } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const GASLIT = {
  sunDir: dir(8, 28), sun: '#ffe2b8', sunI: 2.2,
  top: '#7a6048', hor: '#c8a078', gnd: '#4a3a2e', glow: 0.5, disc: 0, envI: 1.1,
  haze: '#7a5c42', hazeD: 0.012, charTint: '#fff0d8', charShadow: [0.66, 0.62, 0.64], bloom: 0.8, exposure: 1.3, sat: 1.12,
};
const between = (t, a, b) => t >= a && t < b;

export function buildOpened() {
  const g = new THREE.Group(), timed = [];
  const cast = makeCast(g);
  const add = (name, look, o) => cast.add(name, makeStickman(look), o);
  const lamps = [];
  const lampAt = (x, y, z, yaw) => { const l = gasLamp(); at(l, x, y, z, yaw); g.add(l); return l; };

  // ================= ARCHES =================
  const OPEN = [-27, -18, -9, 0, 9];
  g.add(twinTunnel(14, -40, { openings: OPEN, brick: '#c47a4e', floor: 'road', seed: 7 }));
  // gas lamps on the middle wall between the arches and on the outer walls, with their pools of light
  for (const z of [-22.5, -13.5, -4.5, 4.5]) for (const s of [-1, 1]) {
    lampAt(s * 0.6, 2.7, z, s > 0 ? Math.PI / 2 : -Math.PI / 2);
    lampAt(s * (PX + PW / 2), 2.7, z + 2, s > 0 ? -Math.PI / 2 : Math.PI / 2);
    if (z > -15) { const pl = new THREE.PointLight('#ffcf8a', 4.5, 9, 2); pl.position.set(s * 1.3, 2.4, z); g.add(pl); lamps.push(pl); }
  }
  // a kerb along each passage, benches, a plaque
  for (const s of [-1, 1]) for (const k of [-1, 1]) g.add(M(rbox(0.25, 0.12, 54, 0.03), matte('#cfc4b2', 0.7), { at: [s * PX + k * (PW / 2 - 0.5), 0.06, -13] }));
  const bench = () => G(M(rbox(1.6, 0.08, 0.45, 0.02), paint('#5a3a26', { roughness: 0.4 }), { at: [0, 0.48, 0] }), M(rbox(1.6, 0.4, 0.06, 0.02), paint('#5a3a26', { roughness: 0.4 }), { at: [0, 0.75, -0.2] }), ...[-0.7, 0.7].map((x) => M(rbox(0.06, 0.48, 0.4, 0.01), iron(0.4), { at: [x, 0.24, 0] })));
  for (const [x, z, y] of [[-4.2, -6, Math.PI / 2], [-4.2, -15, Math.PI / 2], [4.2, -10, -Math.PI / 2], [-1.0, 2, -Math.PI / 2]]) g.add(at(bench(), x, 0, z, y));
  g.add(M(new THREE.PlaneGeometry(1.6, 0.8), mapped(signTex(['THAMES TUNNEL', 'OPENED 1843'], { w: 512, h: 256, bg: '#24323a', fg: '#f2c25a', border: '#f2c25a' }), 0.4), { at: [-PX - PW / 2 + 0.02, 2.2, -1.2], rot: [0, Math.PI / 2, 0], cast: false }));
  // visitors walking toward us down the left passage
  const L = -PX;
  const v1 = add('gent', GENT, { at: [L + 0.5, 0, -9], yaw: 0, face: 'happy' });
  const v2 = add('lady', LADY, { at: [L - 0.45, 0, -8.6], yaw: 0, face: 'happy' });
  const v3 = add('boy', BOY, { at: [L - 1.2, 0, -7.6], yaw: 0.1, face: 'happy' });
  const v4 = add('lady2', LADY2, { at: [L + 1.0, 0, -15], yaw: 0, face: 'calm' });
  const v5 = add('gent2', BRUNEL, { at: [PX, 0, -12], yaw: Math.PI, face: 'calm' });
  v1.at(CUT.s7 - 1).walkTo([L + 0.5, 0, -2.4], { speed: 1.2 });
  v2.at(CUT.s7 - 1).walkTo([L - 0.45, 0, -2.0], { speed: 1.2 });
  v3.at(CUT.s7 - 1).walkTo([L - 1.2, 0, -1.0], { speed: 1.25 });
  v4.at(CUT.s7 - 1).walkTo([L + 1.0, 0, -9], { speed: 1.1 });
  v5.at(CUT.s7 - 1).walkTo([PX, 0, -22], { speed: 1.1 });
  v2.at(W.walked - 0.3).lookAt([L - 0.6, 5.2, -4.5], { dur: 1.4 });
  v1.at(W.y1843 + 0.2).lookAt(v2, { dur: 0.8 }).then.lookAt([L + 1, 3.6, 5], { dur: 1.2 });
  v3.at(W.walked).point([L - 0.8, 5.0, -6], { hand: 'R', hold: 1.1 }).lookAt([L - 0.8, 5.0, -6], { dur: 1.1 });

  // ---- footfall dust ----
  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 2, size: 0.2, color: '#c9b9a0', life: 0.5, spread: 0.15, opacity: 0.22, seed: Math.round(e.t * 100) });
  timed.push((t) => { dust.update(t); lamps.forEach((l, i) => { l.intensity = l.intensity * 0 + (i < 6 ? 4.5 : 6) * (0.94 + 0.06 * Math.sin(t * 7 + i)); }); });

  const shots = [
    { name: 'opened: 1843, people walk under the Thames', from: CUT.s7, to: CUT.s8, in: 'cut', mood: GASLIT, shadow: 18, hazeD: 0.012,
      T: [CUT.s7, W.y1843, W.walked, CUT.s8],
      pos: [[L + 0.1, 1.7, 5.6], [L + 0.1, 1.75, 5.0], [L + 0.05, 1.9, 4.2], [L, 2.0, 3.6]],
      look: [[L, 1.5, -6], [L, 1.6, -6], [L, 2.4, -6], [L, 2.7, -6]],
      fov: [36, 36, 37, 38], focusOn: [L, 1.5, -1.6], K: 70, band: 0.05 },
  ];
  const labels = [
    ['1843', { at: [L, 3.6, -3], from: W.y1843, to: CUT.s8 - 0.05, size: 0.065 }],
  ];
  return {
    g, cast, shots, labels,
    update(t) {
      for (const f of timed) f(t);
      cast.update(t);
    },
  };
}
