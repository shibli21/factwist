// Gym scene: the character sheet in motion (2026-11-27). Each of the twelve stands on a turntable that makes one
// full turn in SEG seconds while the character acts, so every part is seen from every side and with the limbs moving:
// a hand in front of a beard, a hat brim from behind, sleeves on a swinging arm, hair from the back.
//   reel:    FACTWIST_ONLY=none bunx remotion render src/index.jsx gym-motion out-gym/motion.mp4 --gl=angle --scale=0.5
//   frames:  ... render src/index.jsx gym-motion out-gym/motion/seq --sequence --image-format=png --frames=8-1439 --every-nth-frame=15
//            (eight views of each character, 45 degrees apart)                                       (in engine/)
import * as THREE from 'three';
import { matte } from '../kit/toy/mat.js';
import { MOOD } from '../kit/toy/env.js';
import { makeStickman, makeCast } from '../kit/actor/index.js';
import { CAST } from './faces.video.js';

export const SEG = 4, FPS = 30;
const GAP = 14;
// what each one does during its turn: three things, at 0.15 s, 1.45 s and 2.75 s
const far = [1.4, 1.5, 1.6];
const ACTS = {
  railwayman: [(c) => c.point(far, { hold: 0.7 }), (c) => c.walkTo([0, 0, 0.45]).then.walkTo([0, 0, 0], { yaw: 0 }), (c) => c.nod(2)],
  navvy: [(c) => c.cheer(1.15), (c) => c.laugh(1.1), (c) => c.wave({ dur: 1.1 })],
  engineer: [(c) => c.shrug(1.1), (c) => c.facepalm(1.15), (c) => c.strokeChin(1.1)],
  officer: [(c) => c.point(far, { hold: 0.7 }), (c) => c.shakeHead(2), (c) => c.nod(2)],
  lady: [(c) => c.wave({ dur: 1.15 }), (c) => c.gasp(1.0), (c) => c.nod(2)],
  professor: [(c) => c.strokeChin(1.2), (c) => c.nod(2), (c) => c.point(far, { hold: 0.7 })],
  detective: [(c) => c.shrug(1.1), (c) => c.facepalm(1.15), (c) => c.strokeChin(1.1)],
  banker: [(c) => c.laugh(1.1), (c) => c.strokeChin(1.15), (c) => c.wave({ dur: 1.1 })],
  clerk: [(c) => c.flinch(0.9), (c) => c.gasp(1.0), (c) => c.shakeHead(2)],
  student: [(c) => c.cheer(1.15), (c) => c.walkTo([0, 0, 0.45]).then.walkTo([0, 0, 0], { yaw: 0 }), (c) => c.wave({ dur: 1.1 })],
  singer: [(c) => c.nod(2), (c) => c.shakeHead(2), (c) => c.wave({ dur: 1.1 })],
  elder: [(c) => c.strokeChin(1.2), (c) => c.shakeHead(2), (c) => c.point(far, { hold: 0.7 })],
};

function buildWorld() {
  const g = new THREE.Group(), n = CAST.length;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(GAP * (n + 2), 60), matte('#8f8a93', 0.9));
  floor.rotation.x = -Math.PI / 2;
  floor.position.x = (GAP * n) / 2;
  floor.receiveShadow = true;
  g.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(GAP * (n + 2), 30), matte('#a79fae', 0.95));
  wall.position.set((GAP * n) / 2, 15, -5);
  wall.receiveShadow = true;
  g.add(wall);
  const stages = CAST.map(([name, o], i) => {
    const stage = new THREE.Group(); // the turntable
    stage.position.set(i * GAP, 0, 0);
    g.add(stage);
    const actor = makeStickman(o), cast = makeCast();
    stage.add(actor.g);
    const role = cast.add(name, actor, { at: [0, 0, 0], yaw: 0, seed: i * 2.7 });
    (ACTS[name] || ACTS.lady).forEach((act, k) => act(role.at(i * SEG + 0.15 + k * 1.3)));
    return { stage, cast };
  });
  return {
    g,
    update(t) {
      const i = Math.min(n - 1, Math.floor(t / SEG)), s = stages[i];
      s.stage.rotation.y = 0.26 + ((t - i * SEG) / SEG) * Math.PI * 2; // a pure function of time
      s.cast.update(t);
    },
  };
}

function cameraAt(t) {
  const i = Math.min(CAST.length - 1, Math.floor(t / SEG));
  const pos = new THREE.Vector3(i * GAP + 0.5, 1.8, 9.6), look = new THREE.Vector3(i * GAP, 1.12, 0);
  return { pos, look, focus: pos.distanceTo(look), K: 0, fov: 17, mood: MOOD.GOLDEN, shadow: 9, hazeD: 0.0006 };
}

export default { id: 'gym-motion', look: 'toy', fps: FPS, frames: CAST.length * SEG * FPS, buildWorld: () => ({ ...buildWorld(), cameraAt }) };
