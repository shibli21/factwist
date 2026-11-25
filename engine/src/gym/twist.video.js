// Gym scene 3: a draft of the mascot Twist in the Glossy Toy look (frame 0 close for an avatar, frame 1 full figure).
// A proposal only: brand/avatar-800.png and the rest of brand/ are replaced only after the user approves.
import * as THREE from 'three';
import { matte, mapped, paint, brass, glow, canvasTex, ink } from '../kit/toy/mat.js';
import { M, at, rbox, cyl, lathe, drum, forestHill, grassTex } from '../kit/toy/parts.js';
import { MOOD, sunAt } from '../kit/toy/env.js';
import { makeStickman } from '../kit/actor/skins/stick.js';

export const TWIST = { costume: { kind: 'suit', jacket: '#1f8a88', tie: '#f59e2d', shirt: '#f6efe0', pin: '#f5be32', square: '#f5be32' }, hair: 'side', hairColor: '#2e2224', hairAccent: '#f5be32' };

function buildWorld() {
  const g = new THREE.Group();
  g.add(M(new THREE.PlaneGeometry(300, 300), mapped(grassTex(2, '#73894c', [80, 80]), 1), { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(at(forestHill({ w: 120, h: 60, d: 100, trees: 24000, seed: 5, size: 0.21 }), 0, -5, -62));
  g.add(at(drum('#c44140'), -1.5, 0, -1.6), at(drum('#1981a0'), -2.2, 0, -1.2));
  const twist = makeStickman(TWIST);
  g.add(twist.g);
  twist.g.rotation.y = 0.35;
  // the lightbulb he holds up: brass cap, glowing glass, with the ink line because it is held
  const bulb = new THREE.Group();
  bulb.add(M(new THREE.SphereGeometry(0.1, 20, 14), glow('#ffe08a', 3.2), { at: [0, 0.2, 0], cast: false }));
  bulb.add(ink(M(cyl(0.05, 0.09, 12), brass(0.2), { at: [0, 0.08, 0] }), 0.01));
  twist.sockets.handL.add(bulb);
  const d = twist.spec.D, p = twist.rest();
  Object.assign(p, { handL: [0.72 * d, 2.3 * d, 0.3 * d], poleL: [1, -0.4, -0.1], gripL: 1, handR: [-0.37 * d, 1.08 * d, 0.08 * d], poleR: [-1, 0, -0.3], head: [0.18, -0.06, 0.05], face: 'smug', look: [0.1, 0], roll: 0.03 });
  twist.setPose(p);
  return { g, update() {} };
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const VIEWS = [{ pos: V(1.0, 1.55, 5.4), look: V(0.2, 1.3, 0), fov: 22 }, { pos: V(1.6, 1.5, 6.4), look: V(0.1, 1.0, 0), fov: 26 }];
function cameraAt(t) {
  const v = VIEWS[Math.min(1, Math.round(t * 30))];
  return { pos: v.pos.clone(), look: v.look.clone(), fov: v.fov, focus: v.pos.distanceTo(V(0, 1.4, 0)), K: 70, band: 0.06, mood: sunAt(MOOD.GOLDEN, 70, 26), shadow: 8 };
}
export default { id: 'gym-twist', look: 'toy', fps: 30, frames: 2, buildWorld, cameraAt };
