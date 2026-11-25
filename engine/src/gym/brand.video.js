// Gym scene 3: the brand pictures. Twist, the channel mascot, in the Glossy Toy look.
//   gym-brand   1080x1920   frame 0 = avatar view (brand/build.py crops the square), frame 1 = full figure
//   gym-banner  2560x1440   the channel banner picture (the wordmark is added by brand/build.py)
// Rebuild every brand file with:  python brand/build.py      (from the workspace root)
import * as THREE from 'three';
import { mapped, brass, glow, ink } from '../kit/toy/mat.js';
import { M, at, cyl, drum, crate, forestHill, grassTex, concreteTex, pebbles, tufts } from '../kit/toy/parts.js';
import { MOOD, sunAt } from '../kit/toy/env.js';
import { makeStickman } from '../kit/actor/index.js';
import { makeBomber } from '../../../videos/005-missing-bullet-holes/bomber.js';

// Twist: deep-teal jacket, golden tie, gold lapel pin, dark hair with one golden fringe, a knowing half-lidded smirk,
// holding up a lit bulb (the "twist" in every story).
export const TWIST = { costume: { kind: 'suit', jacket: '#1f8a88', tie: '#f59e2d', shirt: '#f6efe0', pin: '#f5be32', square: '#f5be32' }, hair: 'side', hairColor: '#2e2224', hairAccent: '#f5be32' };

export function makeTwist() {
  const twist = makeStickman(TWIST);
  const bulb = new THREE.Group();
  bulb.add(M(new THREE.SphereGeometry(0.1, 20, 14), glow('#ffe08a', 3.2), { at: [0, 0.2, 0], cast: false }));
  bulb.add(ink(M(cyl(0.05, 0.09, 12), brass(0.2), { at: [0, 0.08, 0] }), 0.01));
  twist.sockets.handL.add(bulb);
  const d = twist.spec.D, p = twist.rest();
  Object.assign(p, { handL: [0.72 * d, 2.3 * d, 0.3 * d], poleL: [1, -0.4, -0.1], gripL: 1, handR: [-0.37 * d, 1.08 * d, 0.08 * d], poleR: [-1, 0, -0.3], head: [0.18, -0.06, 0.05], face: 'smug', look: [0.1, 0], roll: 0.03 });
  twist.setPose(p);
  return twist;
}

function world(banner) {
  const g = new THREE.Group();
  g.add(M(new THREE.PlaneGeometry(400, 400), mapped(grassTex(2, '#73894c', [100, 100]), 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -0.03, 0], cast: false }));
  g.add(at(forestHill({ w: 150, h: 60, d: 100, trees: 30000, seed: 5, size: 0.21 }), 0, -5, -66));
  const twist = makeTwist();
  twist.g.rotation.y = 0.35;
  g.add(twist.g);
  if (banner) {
    const slab = M(new THREE.PlaneGeometry(80, 26), mapped(concreteTex(4, 4), 0.86), { rot: [-Math.PI / 2, 0, 0], at: [6, 0, -4], cast: false });
    slab.material.map.repeat.set(20, 6.5);
    g.add(slab, at(makeBomber({ seed: 5, propTurn: () => 0 }), 8.5, 0, -8.0, Math.PI - 0.3), pebbles([-10, 8.6, 20, 9.8], 700, 3), tufts([-12, 9.2, 24, 13], 1500, 4));
    g.add(at(drum('#c44140'), -2.6, 0, -1.4), at(drum('#1981a0'), -3.3, 0, -0.9), at(crate(0.7, 2), 3.1, 0, -1.6, 0.3), at(drum('#f0b83a'), 3.9, 0, -1.0));
  } else g.add(at(drum('#c44140'), -1.5, 0, -1.6), at(drum('#1981a0'), -2.2, 0, -1.2));
  return { g, update() {} };
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SUN = sunAt(MOOD.GOLDEN, 70, 26);
const VIEWS = [{ pos: V(1.0, 1.55, 5.4), look: V(0.26, 1.33, 0), fov: 22 }, { pos: V(1.6, 1.5, 6.4), look: V(0.1, 1.0, 0), fov: 26 }];
const brandCam = (t) => {
  const v = VIEWS[Math.min(1, Math.round(t * 30))];
  return { pos: v.pos.clone(), look: v.look.clone(), fov: v.fov, focus: v.pos.distanceTo(V(0, 1.4, 0)), K: 70, band: 0.06, mood: SUN, shadow: 8 };
};
// banner: Twist's head sits left of centre inside the 1546 x 423 safe band; the wordmark goes to his right
const bannerCam = () => ({ pos: V(2.3, 1.5, 9.0), look: V(1.22, 1.36, 0), fov: 19, focus: 9.2, K: 110, band: 0.03, mood: SUN, shadow: 24 });

export default { id: 'gym-brand', look: 'toy', fps: 30, frames: 2, buildWorld: () => ({ ...world(false), cameraAt: brandCam }) };
export const banner = { id: 'gym-banner', look: 'toy', width: 2560, height: 1440, fps: 30, frames: 1, buildWorld: () => ({ ...world(true), cameraAt: bannerCam }) };
