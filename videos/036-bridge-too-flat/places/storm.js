// 036 place: THE STORM. The same river in a grey downpour with the water up and brown. ONE flight (CUT.s7):
// the lowered timber frame under the first arch is torn away (the lagging drops into the flood, the rib frames topple
// downstream, everything drifts off), and the brick arch stays exactly where it was: 128 FT, STILL STANDING.
// Every piece's fall and drift is a pure function of t.
import * as THREE from 'three';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { bob } from '@kit/toy/water.js';
import { puffs } from '@kit/toy/fx.js';
import { makeBridge, XC, XE, PW, HW, YS, GAP, S } from '../bridge.js';
import { rain, dimension } from '../props.js';
import { makeRiverSet } from '../set.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const STORM = { ...MOOD.OVERCAST, top: '#6c707e', hor: '#a3a5ae', gnd: '#4a4b52', sunI: 1.1, envI: 1.15, haze: '#8e919c', hazeD: 0.011, bloom: 0.4, sat: 0.98 };
const SKY = sunAt(STORM, 20, 55);
const FLOOD = 0.75; // the water is up
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const FLOW = 2.2; // m/s downstream
const T0 = W.weather; // the first pieces go

export function buildStorm() {
  const g = new THREE.Group(), timed = [];
  const env = makeRiverSet({ storm: true, water: FLOOD });
  g.add(env.g);
  const b = makeBridge({ centring: true });
  g.add(b.g);
  b.centring[1].g.visible = false; // the second arch is out of view the whole flight; only the first one's frame goes

  const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0);
  const c = b.centring[0];
  c.setDrop(GAP);
  c.setWedges(99, 0);
  // lagging sections: drop into the water one after another, tip, then drift downstream with the flood
  c.lagging.forEach((p, i) => {
    const h = p.userData.home, t0 = T0 + 0.1 + ((i * 5) % 8) * 0.09, yHome = h.p.y - GAP;
    const fallDur = Math.sqrt((2 * Math.max(0.5, yHome - FLOOD)) / 9.8);
    timed.push((t) => {
      const s = t - t0;
      if (s <= 0) { p.position.set(h.p.x, yHome, h.p.z); p.quaternion.copy(h.q); return; }
      const f = Math.min(s, fallDur), y = Math.max(FLOOD + 0.05, yHome - 4.9 * f * f);
      const drift = Math.max(0, s - fallDur * 0.6), o = bob(t, i + 4, 1.6);
      p.position.set(h.p.x + Math.sin(i * 2.1) * 0.6 * drift, (s > fallDur ? FLOOD + 0.05 + o.y : y), h.p.z + FLOW * drift * (0.8 + 0.1 * (i % 3)));
      _e.set(ease(s / 0.8) * (0.5 + 0.2 * Math.sin(i)) + o.roll * 2, drift * 0.12 * (i % 2 ? 1 : -1), ease(s / 0.8) * 0.25 * (i % 2 ? 1 : -1));
      p.quaternion.copy(h.q).multiply(_q.setFromEuler(_e));
    });
  });
  // rib frames: topple downstream about their foot at the waterline, lie in the flood and drift
  c.frames.forEach((fr, i) => {
    const t0 = T0 + 0.45 + (4 - i) * 0.12, z = [-4.2, -2.1, 0, 2.1, 4.2][i], pivot = new THREE.Vector3(XC[0], FLOOD, z);
    timed.push((t) => {
      const s = t - t0;
      if (s <= 0) { fr.position.set(0, 0, 0); fr.quaternion.identity(); return; }
      const a = Math.min(1.45, 0.5 * 3.2 * s * s); // tips faster and faster, then lies nearly flat
      const sink = Math.min(1, Math.max(0, s - 0.95)) * 4.6; // settles low in the water
      const drift = Math.max(0, s - 0.7) * FLOW * (0.75 + 0.08 * i), o = bob(t, 9 + i, 1.2);
      _q.setFromAxisAngle(X, a);
      _v.copy(pivot).applyQuaternion(_q).negate().add(pivot); // rotate about the pivot
      fr.quaternion.copy(_q);
      fr.position.set(_v.x + Math.sin(i * 1.7) * 0.4 * drift, _v.y - sink * 0.5 + o.y * 0.5, _v.z + drift);
    });
  });
  // splashes where things hit the flood
  const fx = puffs();
  g.add(fx.g);
  c.lagging.forEach((p, i) => { const t0 = T0 + 0.1 + ((i * 5) % 8) * 0.09, h = p.userData.home; fx.burst(t0 + Math.sqrt((2 * Math.max(0.5, h.p.y - GAP - FLOOD)) / 9.8), [h.p.x, FLOOD + 0.2, h.p.z + 2], { count: 8, size: 0.7, color: '#e9edf0', life: 0.8, spread: 1.6, opacity: 0.6, seed: 80 + i }); });
  c.frames.forEach((fr, i) => { const t0 = T0 + 0.45 + (4 - i) * 0.12; for (const dx of [-12, 0, 12]) fx.burst(t0 + 0.95, [XC[0] + dx, FLOOD + 0.2, [-4.2, -2.1, 0, 2.1, 4.2][i] + 6.5], { count: 7, size: 0.9, color: '#e9edf0', life: 0.9, spread: 2.0, opacity: 0.55, seed: 90 + i * 3 + dx }); });
  const downpour = rain({ box: [-90, 30, 0, 32, -30, 70], count: 3200, speed: 17, len: 1.1, wind: [0.22, 0.12], opacity: 0.5 });
  g.add(downpour.g);

  // the clear span of each arch: 128 ft
  const span = dimension([-XE + 0.1, YS + 0.8, HW + 1.0], [-PW / 2 - 0.1, YS + 0.8, HW + 1.0], { r: 0.14, tick: 1.6 });
  g.add(span.g);
  timed.push((t) => span.update(ease((t - (W.twentyEight - 0.35)) / 0.5)));

  const shots = [
    { name: 'storm: the weather takes the timber away; the arch stays', from: CUT.s7, to: CUT.s8, in: 'flash', mood: SKY, shadow: 70, hazeD: 0.009,
      T: [CUT.s7, W.took, W.away, W.hundred, W.feet2 + 0.3, W.stayed, CUT.s8],
      pos: [[-12, 3.2, 26], [-13, 3.0, 25], [-15, 3.2, 27], [-16, 6, 44], [-18, 8, 62], [-19, 8.5, 66], [-19.5, 8.6, 68]],
      look: [[-24, 4.6, 4], [-24, 4.0, 5], [-24, 3.6, 7], [-23, 4.5, 3], [-23, 5, 2], [-23, 5, 2], [-23, 5, 2]],
      fov: [36, 36, 36, 36, 34, 34, 34], focus: [22, 21, 20, 40, 60, 64, 66], K: 40, band: 0.03 },
  ];
  const labels = [
    ['128 FT', { at: [XC[0], YS + 3.4, HW + 1.0], from: W.twentyEight, to: W.stayed - 0.1, size: 0.07, rim: '#ffd36a' }],
    ['STILL STANDING', { at: [XC[0], 13.5, HW], from: W.stayed, to: CUT.s8 - 0.05, size: 0.06, icon: 'tick' }],
  ];

  return {
    g, shots, labels,
    update(t) {
      env.sea.update(t);
      downpour.update(t);
      for (const f of timed) f(t);
      fx.update(t);
    },
  };
}
