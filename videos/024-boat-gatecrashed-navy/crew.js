// 024's people: one look per person, used in every place, and a posed rider for people aboard a moving boat.
import * as THREE from 'three';
import { makeStickman } from '@kit/actor';
import { ink, matte, brass, steel, paint } from '@kit/toy/mat.js';
import { M, G, cyl, rbox, band } from '@kit/toy/parts.js';

// Charles Parsons: a dark grey suit, a red tie, dark side-parted hair and a moustache. No hat (the same in every place).
export const PARSONS = { costume: { kind: 'suit', jacket: '#4b4f5e', shirt: '#f4efe2', tie: '#b5342c' }, hair: 'side', hairColor: '#3a2a20', moustache: true };
// The naval officer: a made-up composite, no rank marks that point at a real man. Navy uniform, a peaked cap.
export const OFFICER = { costume: { kind: 'uniform', cloth: '#1f2a4c', shirt: '#f2efe6', tie: '#16161c' }, hat: 'peaked', hatOpt: { color: '#1f2a4c', band: '#c9a23a' }, hairColor: '#6a5a4a', wrinkles: true };
// Works hands at the turbine company
export const MECH = { costume: { kind: 'overalls', denim: '#3f6fb0', shirt: '#efe6cf', kerchief: '#e3b23a' }, hat: 'cap', hatOpt: { color: '#4a4036', band: '#2a2420' }, hairColor: '#7a4a2a' };
export const MECH2 = { costume: { kind: 'overalls', denim: '#7a5a3a', shirt: '#e9d9b8', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#3a3a44', band: '#2a2420' }, hairColor: '#2b2420', moustache: true };
// Sailors: blue jumpers, white caps
export const SAILOR = { costume: { kind: 'plain', color: '#2a3c6e', button: '#f4f0e6' }, hat: 'cap', hatOpt: { color: '#f2efe6', band: '#1d1c22' }, hairColor: '#5a3a22' };
export const SAILOR2 = { costume: { kind: 'plain', color: '#24345e', button: '#f4f0e6' }, hat: 'cap', hatOpt: { color: '#f2efe6', band: '#1d1c22' }, hairColor: '#2b2420', moustache: true };

// Somebody standing in a boat's open conning position: only the body above the coaming shows, posed by hand each
// frame (they never walk), a child of the boat. look: a look above; pos/yaw in the boat's space (the actor faces +z).
export function rider(parent, look, pos, yaw = 0, D = 0.6) {
  const a = makeStickman({ ...look, D });
  for (const c of a.g.children) if (c !== a.body) c.visible = false; // limbs: hidden by the coaming
  a.g.position.set(...pos);
  a.g.rotation.y = yaw;
  parent.add(a.g);
  return {
    a,
    pose(t, { face = 'calm', head = [0, 0, 0], pitch = 0 } = {}) {
      const p = a.rest();
      p.face = face;
      p.head = head;
      p.pitch = pitch;
      const k = (t + pos[0] * 0.37) % 3.4;
      p.blink = k > 1.2 && k < 1.3 ? 1 : 0;
      p.time = t;
      a.setPose(p);
    },
  };
}

// Held props (they carry the ink line, like the people)
export function stopwatch() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.05, 0.022, 20).rotateX(Math.PI / 2), brass(0.18)), 0.008));
  g.add(M(new THREE.CircleGeometry(0.043, 20), matte('#f6f1e2', 0.5), { at: [0, 0, 0.012], cast: false }));
  g.add(M(rbox(0.004, 0.034, 0.003, 0.001), matte('#1d1c22', 0.6), { at: [0.006, 0.012, 0.015], rot: [0, 0, -0.5] }));
  g.add(ink(M(cyl(0.012, 0.02, 10), brass(0.2), { at: [0, 0.058, 0] }), 0.006));
  return g;
}
export const WATCH_GRIP = { pos: [0, 0.04, 0.03], rot: [-0.6, 0, 0] };
export function telescope() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.028, 0.32, 14), brass(0.2), { at: [0, 0.16, 0] }), 0.008));
  g.add(ink(M(cyl(0.022, 0.2, 14), brass(0.2), { at: [0, 0.4, 0] }), 0.008));
  g.add(ink(M(cyl(0.034, 0.05, 14), matte('#2a2430', 0.6), { at: [0, 0.02, 0] }), 0.008));
  return g;
}
export const SCOPE_GRIP = { pos: [0, 0.05, 0.02], rot: [0, 0, 0] };
export function spanner() {
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.03, 0.28, 0.012, 0.005), steel(0.3), { at: [0, 0.12, 0] }), 0.008));
  g.add(ink(M(new THREE.TorusGeometry(0.035, 0.012, 6, 14, Math.PI * 1.5), steel(0.3), { at: [0, 0.28, 0] }), 0.006));
  return g;
}
export const SPANNER_GRIP = { pos: [0, 0, 0.02], rot: [1.2, 0, 0] };
export function hammer() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.014, 0.3, 8), matte('#a8794a', 0.8), { at: [0, 0.1, 0] }), 0.01));
  g.add(ink(M(rbox(0.12, 0.06, 0.06, 0.012), steel(0.3), { at: [0, 0.26, 0] }), 0.01));
  return g;
}
export const HAMMER_GRIP = { pos: [0, 0, 0.02], rot: [1.25, 0, 0] };
export function orderPaper() {
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.22, 0.3, 0.006, 0.002), paint('#f4efe0', { roughness: 0.8, clearcoat: 0 })), 0.006));
  g.add(M(new THREE.CircleGeometry(0.03, 16), matte('#b5342c', 0.6), { at: [0.05, -0.09, 0.005], cast: false }));
  for (let i = 0; i < 5; i++) g.add(M(new THREE.PlaneGeometry(0.15 - (i % 2) * 0.04, 0.008), matte('#3b3542', 0.8), { at: [-0.01, 0.1 - i * 0.035, 0.005], cast: false }));
  return g;
}
void G; void band;
