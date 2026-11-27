// Gym scene: the character sheet (the detailed look, approved 2026-11-27). Each of twelve characters stands alone in a
// close frame, one per frame, between them covering the hats, hair styles, beards, moustaches and costumes.
// Render every frame: FACTWIST_ONLY=none bunx remotion render src/index.jsx gym-faces out-gym/faces/seq --sequence
//   --image-format=png --gl=angle   (in engine/), then tile them (see out-gym/faces/).
import * as THREE from 'three';
import { matte } from '../kit/toy/mat.js';
import { MOOD } from '../kit/toy/env.js';
import { makeStickman } from '../kit/actor/index.js';

const hips = (p, d) => { p.handL = [0.36 * d, 1.08 * d, 0.1 * d]; p.handR = [-0.36 * d, 1.08 * d, 0.1 * d]; p.poleL = [1, 0, -0.2]; p.poleR = [-1, 0, -0.2]; };
const POSE = {
  hips,
  wave: (p, d) => { p.handR = [-0.85 * d, 2.25 * d, 0.2 * d]; },
  cheer: (p, d) => { p.handL = [0.8 * d, 2.45 * d, 0.1 * d]; p.handR = [-0.8 * d, 2.45 * d, 0.1 * d]; },
  chin: (p, d, a) => { const c = a.spec.chin, h = a.spec.head; p.handR = [-0.04 * d, a.spec.hipY + h[1] + c[1], h[2] + c[2]]; p.poleR = [-0.7, -0.7, 0.8]; }, // the hand on the chin, or on the front of a beard
  point: (p, d) => { p.handL = [0.8 * d, 1.5 * d, 0.3 * d]; },
  salute: (p, d) => { p.handR = [-0.54 * d, 2.3 * d, 0.3 * d]; p.poleR = [-1, -0.2, -0.1]; }, // the hand at the temple, clear of the head (a sleeve that dips into the head leaves its ink line standing out of it)
};

// The cast of twelve: [name, face, pose, options]. The motion test (motion.video.js) uses the same ones.
export const CAST = [
  ['railwayman', 'smug', 'point', { costume: { kind: 'overalls', denim: '#56677a', kerchief: '#c8452e' }, hat: 'cap', hatOpt: { color: '#4f6a4a', goggles: true }, hairColor: '#7a4a2a', boots: '#3a2a20', sideburns: true }],
  ['navvy', 'laugh', 'cheer', { costume: { kind: 'worker' }, hat: 'flat', hatOpt: { color: '#6e6252' }, hairColor: '#2b2420', moustache: { style: 'walrus', color: '#4a3020' }, boots: '#3a2a20' }],
  ['engineer', 'smug', 'hips', { costume: { kind: 'suit', jacket: '#5a2230', tie: '#d9b45a' }, hair: 'side', hairColor: '#c4521e', glasses: true, moustache: { style: 'handlebar' }, shoes: '#1d1c22', sideburns: true }],
  ['officer', 'angry', 'salute', { costume: { kind: 'uniform' }, hat: 'peaked', hatOpt: { band: '#8a2a2a' }, moustache: { style: 'chevron' }, hairColor: '#3a2a20', boots: '#1d1c22' }],
  ['lady', 'wide', 'wave', { costume: { kind: 'dress' }, hair: 'bun', hairColor: '#c9a15a', freckles: true, shoes: '#6a2a34', eyeColor: '#2e8a5a' }],
  ['professor', 'think', 'chin', { costume: { kind: 'labcoat' }, hair: 'balding', hairColor: '#8a8580', beard: 'full', moustache: { style: 'walrus', color: '#8a8580' }, glasses: true, wrinkles: true, shoes: '#3a2a20' }],
  ['detective', 'smug', 'hips', { costume: { kind: 'suit', jacket: '#6a5a48', tie: '#2e7d4f' }, hat: 'fedora', hairColor: '#2b2420', moustache: { style: 'pencil' }, shoes: '#2a2018' }],
  ['banker', 'happy', 'wave', { costume: { kind: 'suit', jacket: '#36405e', tie: '#7c2530' }, hat: 'topper', hairColor: '#4a3020', moustache: { style: 'handlebar', color: '#4a3020' }, beard: 'goatee', sideburns: true, shoes: '#1d1c22' }],
  ['clerk', 'worried', null, { costume: { kind: 'waistcoat' }, hat: 'bowler', hairColor: '#4a3020', sideburns: true, shoes: '#1d1c22' }],
  ['student', 'happy', 'wave', { costume: { kind: 'plain', color: '#d97a2c' }, hair: 'curly', hairColor: '#3a2a22', shoes: '#6a4a30' }],
  ['singer', 'calm', null, { costume: { kind: 'dress', color: '#7a4a8a', cardigan: false }, hair: 'long', hairColor: '#3a2018', shoes: '#2a2018', eyeColor: '#8a5a2a' }],
  ['elder', 'stern', 'chin', { costume: { kind: 'robe' }, hat: 'turban', beard: 'long', beardColor: '#bdb6a8', moustache: { style: 'walrus', color: '#d6cfc0' }, hair: 'bald', shoes: '#5a3a24' }],
];
const GAP = 12;

function buildWorld() {
  const g = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(GAP * (CAST.length + 2), 60), matte('#8f8a93', 0.9));
  floor.rotation.x = -Math.PI / 2;
  floor.position.x = (GAP * CAST.length) / 2;
  floor.receiveShadow = true;
  g.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(GAP * (CAST.length + 2), 30), matte('#a79fae', 0.95));
  wall.position.set((GAP * CAST.length) / 2, 15, -5);
  wall.receiveShadow = true;
  g.add(wall);
  CAST.forEach(([, face, pose, o], i) => {
    const a = makeStickman(o);
    a.g.position.set(i * GAP, 0, 0);
    a.g.rotation.y = 0.26;
    const p = a.rest();
    p.face = face;
    if (pose) POSE[pose](p, a.spec.D, a);
    a.setPose(p);
    g.add(a.g);
  });
  return { g, update() {} };
}

function cameraAt(t) {
  const i = Math.min(CAST.length - 1, Math.round(t * 30));
  const pos = new THREE.Vector3(i * GAP + 0.5, 1.8, 9), look = new THREE.Vector3(i * GAP - 0.02, 1.1, 0);
  return { pos, look, focus: pos.distanceTo(look), K: 0, fov: 15.8, mood: MOOD.GOLDEN, shadow: 9, hazeD: 0.0006 };
}

export default { id: 'gym-faces', look: 'toy', fps: 30, frames: CAST.length, buildWorld: () => ({ ...buildWorld(), cameraAt }) };
