// 102 place: a Berlin street on a cold October day, blue light, warm shop windows, leaves blowing. "He stopped a
// patrol of soldiers in the street. 'Orders from the very top. Follow me.' They followed."
// The patrol marches in from the left in profile; the captain, at the right, flings up a hand and they halt; he points
// at the sky on "very top" and they snap a salute; on "Follow me" he turns to the lens and strides off, and they turn
// and fall in behind him. One push from the wide street to the captain and the column turning after him.
//
// Local space: the roadway y = 0, running along x; the shop fronts behind it at z = -5 (a raised pavement in front of
// them, nobody stands on it); the camera side is +z.
import * as THREE from 'three';
import { paint, matte, mapped, metal, steel, glow } from '@kit/toy/mat.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { M, G, at, rbox, cyl, rng, scatter, crate } from '@kit/toy/parts.js';
import { snowfall } from '@kit/toy/fx.js';
import { facade, streetLamp, tree, bench, planter, paverTex } from '@kit/toy/town.js';
import { puffs } from '@kit/toy/fx.js';
import { makeCast, makeStickman } from '@kit/actor';
import { LOOK, soldierLook, rifle, dressCaptain, cobbleTex, inked } from '../lib.js';
import timing from '../timing.json';

const { W, CUT } = timing;
export const STREET = { ...sunAt(MOOD.R_COLD, 35, 34), sunI: 2.2, top: '#2f5aa8', hor: '#b9d6ee', haze: '#b4cce4', hazeD: 0.012, sat: 1.32 };

export function buildStreet() {
  const g = new THREE.Group();
  // ---- the street: cobbles, tram rails, a raised pavement, shop fronts ----
  g.add(M(new THREE.PlaneGeometry(70, 40), mapped(cobbleTex(6, [30, 18], '#7a7a86'), 0.7), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  for (const z of [-2.0, -1.0]) g.add(M(rbox(60, 0.02, 0.06, 0.005), steel(0.2), { at: [0, 0.005, z], cast: false }));
  g.add(inked(M(rbox(60, 0.14, 2.4, 0.02), mapped(paverTex('#a8a49c', 4, [20, 1]), 0.85), { at: [0, 0.07, -3.9] })));
  [['TABAK', '#e6b24a'], ['KAFFEE', '#d8603a'], [null, '#7fb0c8'], ['HÜTE', '#9ac27a'], [null, '#e88a8a'], ['BUCHHANDLUNG', '#b08ad0']].forEach(([sign, color], i) => {
    const f = facade({ color, w: 5, h: 7 + (i % 2) * 1.4, seed: i + 11, sign, signBg: '#1e2a6e', signFg: '#ffd23a', shutter: '#2f6a5a', awning: ['#2a5fd0', '#fff4dc'] });
    f.position.set(-12.5 + i * 5.05, 0.14, -5.1);
    g.add(f);
  });
  for (let i = 0; i < 5; i++) { const f = facade({ color: ['#c88a5a', '#8aa0c0', '#c8b070', '#a08ab0', '#7aa090'][i], w: 6, h: 11, seed: 30 + i }); f.position.set(-14 + i * 6.2, 0, -12); g.add(f); }
  // ---- dressing: gas lamps, a tree in autumn, a cart of barrels, crates, a bench, puddles, leaves ----
  const put = (o, x, z, ry = 0, y = 0) => { o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  for (const x of [-6.5, 0.5, 7.0]) put(streetLamp(), x, -3.2, 0, 0.14);
  put(tree(6.5, 7, ['#e08a2a', '#d4562a', '#f0b23a']), 4.2, -3.6, 0, 0.14);
  put(bench('#2a4a3a'), -3.2, -3.5, 0, 0.14);
  put(planter('#2a5fd0', 4), 2.2, -3.4, 0, 0.14);
  const cart = new THREE.Group(), cw = paint('#6a8a3a', { roughness: 0.45 });
  cart.add(inked(M(rbox(1.6, 0.12, 1.0, 0.02), cw, { at: [0, 0.6, 0] })));
  for (const s of [-1, 1]) cart.add(inked(M(new THREE.TorusGeometry(0.36, 0.04, 8, 20), paint('#3a2a22'), { at: [0, 0.36, s * 0.55] })));
  for (let i = 0; i < 3; i++) cart.add(inked(M(cyl(0.22, 0.5, 16, 0.19), paint('#8a5a2a', { roughness: 0.5 }), { at: [-0.5 + i * 0.5, 0.91, 0] })));
  put(cart, -6.0, 2.4, 0.3);
  put(crate(0.6, 5, '#a9855a'), 5.6, 2.2, 0.4);
  put(crate(0.45, 6, '#c98a4e'), 5.7, 2.2, 0.1, 0.6);
  for (const [x, z, r] of [[-1.8, 2.6, 0.5], [2.6, 1.6, 0.35], [-4.0, 0.6, 0.4]]) g.add(M(new THREE.CircleGeometry(r, 24), new THREE.MeshPhysicalMaterial({ color: '#3a5a8a', roughness: 0.05, clearcoat: 1 }), { rot: [-Math.PI / 2, 0, 0], at: [x, 0.006, z], scale: [1.6, 1, 1], cast: false }));
  const r = rng(5);
  const leaf = new THREE.CircleGeometry(0.06, 6); leaf.rotateX(-Math.PI / 2);
  g.add(scatter(leaf, new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide }), 700, (i, d) => { d.position.set(-12 + r() * 24, 0.01, -2.6 + r() * 8); d.rotation.y = r() * 6; d.scale.set(0.7 + r(), 1, 0.5 + r() * 0.6); }, { colors: ['#e0782a', '#d4482a', '#f0b23a', '#b8542a'] }));
  const falling = snowfall({ box: [-6, 6, 0, 6, -3, 5], count: 70, size: 0.07, speed: 0.6, drift: [0.6, 0.1], sway: 0.4, color: '#e8902a', opacity: 0.95, seed: 4 });
  g.add(falling.g);

  // ---- the patrol and the captain ----
  const cast = makeCast(g, { ground: () => 0 });
  const HALT = W.soldiers + 0.1; // the patrol halts as "soldiers" is said
  const rows = [[-0.3, 0, 'sarge'], [-1.4, -0.48], [-1.4, 0.48], [-2.55, -0.48], [-2.55, 0.48]];
  const pat = rows.map(([x, z], i) => {
    const look = i === 0 ? { ...soldierLook(3), moustache: { style: 'handlebar', color: '#5a3a22' } } : soldierLook(i);
    const s = cast.add(i === 0 ? 'sarge' : 'p' + i, makeStickman(look), { at: [x - 4.2, 0, z], yaw: Math.PI / 2, face: 'stern' });
    const rf = rifle({ seed: i }); g.add(rf);
    cast.attach(rf, -10, s.actor.sockets.body, { pos: [-0.12, -0.33, -0.26], rot: [0.12, 0, 0.3] });
    s.at(HALT - 4.2 / 1.15).walkTo([x, 0, z], { speed: 1.15, yaw: Math.PI / 2 });
    return { s, x, z };
  });
  const voigt = cast.add('voigt', makeStickman(LOOK.voigt), { at: [0.8, 0, 0.25], yaw: -0.75, face: 'stern' });
  dressCaptain(cast, voigt, g);
  voigt.at(W.stopped - 0.2).point([-3, 2.0, 0.2], { hand: 'R', hold: 1.3 }).face('stern');
  voigt.at(W.stopped).lookAt([-0.3, 1.4, 0], { dur: W.orders - W.stopped });
  voigt.at(W.orders).lookAt([0.4, 1.5, 6], { dur: 1.5 });
  voigt.at(W.orders - 0.05).says(W.top + 0.4 - W.orders).face('stern');
  voigt.at(W.top - 0.3).point([2.2, 4.2, 1.6], { hand: 'L', hold: 0.9 });
  voigt.at(W.follow - 0.15).says(0.5).face('smug');
  voigt.at(W.follow - 0.1).turnTo(0.5, { dur: 0.35 }).then.walkTo([3.6, 0, 2.2], { speed: 1.25 });
  pat[0].s.at(W.stopped).gag('alert');
  pat[0].s.at(HALT + 0.1).turnTo(0.95, { dur: 0.4 }); // the sergeant turns to face the captain and the lens
  pat.forEach(({ s, x, z }, i) => {
    s.at(W.top + 0.05 + i * 0.05).salute(0.8, { face: 'wide' });
    s.at(W.followed - 0.25 + i * 0.08).turnTo(0.75, { dur: 0.3 }).then.walkTo([x + 2.2, 0, z + 1.0], { speed: 1.25 });
  });

  const dust = puffs();
  g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], { count: 2, size: 0.18, color: '#c8c4c0', life: 0.45, spread: 0.15, opacity: 0.25, seed: Math.round(e.t * 100) });

  const shots = [
    // 5. the patrol halts on "soldiers"; the push closes on the captain and the sergeant for "very top", then on the
    // captain turning to the lens on "Follow me", the column wheeling after him on "followed"
    { name: 'street: he stopped a patrol of soldiers', from: CUT.street, to: CUT.cafe, in: 'dissolve', mood: STREET, shadow: 16, hazeD: 0.008,
      T: [CUT.street, W.soldiers, W.top, W.follow, CUT.cafe],
      pos: [[-0.5, 1.8, 10.0], [-0.4, 1.7, 8.6], [0.2, 1.6, 6.6], [0.5, 1.55, 6.0], [0.55, 1.55, 5.9]],
      look: [[-0.6, 1.1, 0], [-0.5, 1.1, 0], [0.25, 1.3, 0.1], [0.5, 1.2, 0.5], [0.55, 1.2, 0.6]],
      fov: [46, 46, 44, 44, 44], focus: [10.0, 8.6, 6.5, 5.6, 5.4], K: [50, 60, 80, 90, 90], band: 0.04, pace: 'push' },
  ];
  function update(t) { cast.update(t); dust.update(t); falling.update(t); }
  return { g, cast, shots, update };
}
