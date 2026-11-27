// 041's people: one look per person, used in every place, and the props they hold.
// Robert Smalls and the crew and families are drawn with plain, period working clothes, never in chains, never as a
// caricature. Skin tones vary, as people's do. The Confederate side is shown only as a plain grey uniform and the
// steamer itself; the Union side as navy blue.
import * as THREE from 'three';
import { makeStickman } from '@kit/actor';
import { makeHat } from '@kit/actor/wardrobe.js';
import { ink, matte, brass, steel, paint, glow, iron } from '@kit/toy/mat.js';
import { M, G, cyl, rbox, band, lathe } from '@kit/toy/parts.js';

export const D = 0.6; // head diameter of an adult (the stickman default)
export const KID_D = 0.42;

const COAT = { kind: 'suit', jacket: '#2c3350', shirt: '#efe6d2', tie: '#1d1c22', square: '#efe6d2' };
// Robert Smalls at work: a blue-grey work shirt. In the escape he wears the captain's dark coat and straw hat.
export const SMALLS = { costume: { kind: 'plain', color: '#5f7088', button: '#efe6d2' }, hair: 'short', hairColor: '#1d1614', moustache: true, skin: '#8a5a3e' };
export const SMALLS_COAT = { costume: COAT, hair: 'short', hairColor: '#1d1614', moustache: true, skin: '#8a5a3e' };
export const SMALLS_HAT = { ...SMALLS_COAT, hat: 'straw', hatOpt: { color: '#e2c27a', band: '#2a2420' } };
export const SMALLS_1875 = { costume: { kind: 'suit', jacket: '#23242c', shirt: '#f4efe2', tie: '#1d1c22' }, hair: 'short', hairColor: '#1d1614', moustache: true, skin: '#8a5a3e' };
// the ship's captain (one of the three white officers): the same dark coat and the straw hat Smalls borrows
export const CAPTAIN = { costume: COAT, hat: 'straw', hatOpt: { color: '#e2c27a', band: '#2a2420' }, hairColor: '#8a7a6a', moustache: true, wrinkles: true };
// crewmen: work shirts in muted colours
export const CREW = [
  { costume: { kind: 'plain', color: '#a8583e', button: '#efe6d2' }, hair: 'short', hairColor: '#17110f', skin: '#6e4630' },
  { costume: { kind: 'plain', color: '#4f6f5a', button: '#efe6d2' }, hat: 'cap', hatOpt: { color: '#5a4a3a', band: '#2a2420' }, hairColor: '#17110f', skin: '#9a6a48' },
  { costume: { kind: 'overalls', denim: '#4a5a7a', shirt: '#e9d9b8', kerchief: '#b5654a' }, hair: 'short', hairColor: '#17110f', skin: '#7d5238', moustache: true },
  { costume: { kind: 'plain', color: '#c9a46a', button: '#5a4030' }, hat: 'cap', hatOpt: { color: '#3a3a44', band: '#2a2420' }, hairColor: '#17110f', skin: '#5e3c2a' },
];
// the women of the families: plain dresses, hair in a bun
export const WOMEN = [
  { costume: { kind: 'dress', color: '#7a4a5a', print: '#e9d9b8', cardigan: false, collar: '#efe6d2', brooch: '#efe6d2' }, hair: 'bun', hairColor: '#17110f', skin: '#7d5238' },
  { costume: { kind: 'dress', color: '#4f6a8a', print: '#efe6d2', cardigan: '#8a6a4a', collar: '#efe6d2', brooch: '#c8a24a' }, hair: 'bun', hairColor: '#17110f', skin: '#9a6a48' },
  { costume: { kind: 'dress', color: '#6a7a4a', print: '#efe6d2', cardigan: false, collar: '#f4efe2', brooch: '#efe6d2' }, hair: 'bun', hairColor: '#17110f', skin: '#6e4630' },
  { costume: { kind: 'dress', color: '#a86a3a', print: '#f4e6c8', cardigan: '#5a4a5a', collar: '#efe6d2', brooch: '#efe6d2' }, hair: 'bun', hairColor: '#17110f', skin: '#8a5a3e' },
  { costume: { kind: 'dress', color: '#5a4a6a', print: '#e9d9b8', cardigan: false, collar: '#f4efe2', brooch: '#c8a24a' }, hair: 'bun', hairColor: '#17110f', skin: '#5e3c2a' },
];
export const KIDS = [
  { D: KID_D, costume: { kind: 'plain', color: '#d9a84a', button: '#5a4030' }, hair: 'short', hairColor: '#17110f', skin: '#8a5a3e' },
  { D: KID_D, costume: { kind: 'dress', color: '#c45a5a', print: '#f4e6c8', cardigan: false, collar: '#f4efe2', brooch: '#f4efe2' }, hair: 'bun', hairColor: '#17110f', skin: '#9a6a48' },
  { D: KID_D, costume: { kind: 'plain', color: '#5a8aa8', button: '#efe6d2' }, hair: 'short', hairColor: '#17110f', skin: '#7d5238' },
];
// a soldier of the garrison: a plain grey uniform and cap, no badges
export const SOLDIER = { costume: { kind: 'uniform', cloth: '#80828a', shirt: '#c9c2b0', tie: '#5a5c64' }, hat: 'cap', hatOpt: { color: '#7a7c84', band: '#4a4c54' }, hairColor: '#6a5a4a' };
export const SOLDIER2 = { costume: { kind: 'uniform', cloth: '#8a8478', shirt: '#c9c2b0', tie: '#5a5c64' }, hat: 'cap', hatOpt: { color: '#84807a', band: '#4a4c54' }, hairColor: '#3a2a20', moustache: true };
// the Union side: a navy officer (a composite; no rank marks that point at a real man) and sailors
export const UNION_OFF = { costume: { kind: 'uniform', cloth: '#1f2a4c', shirt: '#f2efe6', tie: '#16161c' }, hat: 'peaked', hatOpt: { color: '#1f2a4c', band: '#c9a23a' }, hairColor: '#6a5a4a', moustache: true };
export const SAILOR = { costume: { kind: 'plain', color: '#2a3c6e', button: '#f4f0e6' }, hat: 'cap', hatOpt: { color: '#f2efe6', band: '#1d1c22' }, hairColor: '#5a3a22' };
export const SAILOR2 = { costume: { kind: 'plain', color: '#24345e', button: '#f4f0e6' }, hat: 'cap', hatOpt: { color: '#f2efe6', band: '#1d1c22' }, hairColor: '#2b2420', moustache: true };
export const SAILOR3 = { costume: { kind: 'plain', color: '#2f4270', button: '#f4f0e6' }, hat: 'cap', hatOpt: { color: '#f2efe6', band: '#1d1c22' }, hairColor: '#8a6a40' };
// members of the House in 1875
export const MEMBERS = [
  { costume: { kind: 'suit', jacket: '#3a3a44', shirt: '#f4efe2', tie: '#1d1c22' }, hairColor: '#8a7a6a', moustache: true, wrinkles: true },
  { costume: { kind: 'suit', jacket: '#4a3a30', shirt: '#f4efe2', tie: '#5a2a2a' }, hair: 'side', hairColor: '#3a2a20' },
  { costume: { kind: 'suit', jacket: '#2f3a4a', shirt: '#f4efe2', tie: '#1d1c22' }, hairColor: '#c9c2b8', wrinkles: true, glasses: true },
  { costume: { kind: 'suit', jacket: '#3a4436', shirt: '#f4efe2', tie: '#2a2a32' }, hairColor: '#17110f', skin: '#7d5238', moustache: true },
  { costume: { kind: 'suit', jacket: '#44403a', shirt: '#f4efe2', tie: '#1d1c22' }, hair: 'side', hairColor: '#6a4a30', moustache: true },
];

export const actor = (look) => makeStickman({ D, ...look });

// ---- held props (they carry the ink line, like the people) --------------------------------------------------
// the captain's straw hat as a prop: built exactly as the worn hat is, so it can move from a peg to a hand to a head
const R = (0.5 - 0.016) * D, LW = 0.032 * D * 0.8;
export function strawHat() {
  const h = makeHat(R, 'straw', { color: '#e2c27a', band: '#2a2420' }, LW);
  const g = new THREE.Group();
  g.add(h);
  return g;
}
// on the head: the hat group sits at the head centre, as a worn hat does
export const HAT_ON_HEAD = { pos: [0, 0, 0], rot: [0, 0, 0] };
// in the hand: held by the brim, crown up, in front of the body
export const HAT_IN_HAND = { pos: [0.0, -0.06, 0.12], rot: [0.25, 0, 0] };
export function telescope() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.03, 0.34, 14), brass(0.2), { at: [0, 0.17, 0] }), 0.008));
  g.add(ink(M(cyl(0.024, 0.22, 14), brass(0.2), { at: [0, 0.44, 0] }), 0.008));
  g.add(ink(M(cyl(0.036, 0.06, 14), matte('#2a2430', 0.6), { at: [0, 0.02, 0] }), 0.008));
  return g;
}
export const SCOPE_GRIP = { pos: [0, 0.05, 0.02], rot: [0, 0, 0] };
export function lantern() {
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.13, 0.04, 0.13, 0.01), iron(0.4), { at: [0, -0.18, 0] }), 0.006));
  g.add(M(cyl(0.05, 0.16, 10), glow('#ffcf7a', 3.2), { at: [0, -0.08, 0], cast: false }));
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) g.add(ink(M(cyl(0.008, 0.2, 4), iron(0.4), { at: [x * 0.055, -0.08, z * 0.055] }), 0.004));
  g.add(ink(M(new THREE.ConeGeometry(0.08, 0.07, 8), iron(0.4), { at: [0, 0.04, 0] }), 0.006));
  g.add(ink(M(new THREE.TorusGeometry(0.035, 0.007, 4, 10, Math.PI), iron(0.4), { at: [0, 0.08, 0] }), 0.004));
  return g;
}
export const LANTERN_GRIP = { pos: [0, -0.1, 0], rot: [0, 0, 0] };
// a wooden crate with rope handles, carried in front with both hands (put it in one hand; carry it at the chest)
export function smallCrate(col = '#a9855a') {
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.5, 0.32, 0.36, 0.02), matte(col, 0.8)), 0.01));
  for (const x of [-0.18, 0.18]) g.add(M(rbox(0.05, 0.33, 0.37, 0.01), matte('#7a5a3a', 0.85), { at: [x, 0, 0] }));
  return g;
}
export const CRATE_GRIP = { pos: [0.2, -0.05, 0.2], rot: [0, 0, 0] };
export function logArm() { // an armful of firewood
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) g.add(ink(M(cyl(0.05, 0.55, 7).rotateZ(Math.PI / 2), matte(['#7a5236', '#8a6040'][i % 2], 0.9), { at: [0, (i % 2) * 0.08, (i - 1.5) * 0.08] }), 0.006));
  return g;
}
// Move a prop smoothly from one socket to another between t0 and t1 (a hat from the hand onto the head, or back), so it
// never jumps when it changes hands. During [t0, t1) the cast must hold the prop at home (cast.attach(prop, t0, null,
// { place })) and this runs after cast.update(t). Pure function of t: it reads only the poses set for t.
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _qg = new THREE.Quaternion(), _e = new THREE.Euler();
export function glide(prop, home, [fromSock, fromGrip], [toSock, toGrip], t0, t1) {
  const at = (sock, grip, v, q) => {
    sock.updateWorldMatrix(true, false);
    v.set(...(grip.pos || [0, 0, 0])).applyMatrix4(sock.matrixWorld);
    sock.getWorldQuaternion(q).multiply(_qg.setFromEuler(_e.set(...(grip.rot || [0, 0, 0]))));
  };
  return (t) => {
    if (t < t0 || t >= t1) return;
    const u = (t - t0) / (t1 - t0), k = u * u * (3 - 2 * u);
    at(fromSock, fromGrip, _a, _qa);
    at(toSock, toGrip, _b, _qb);
    _a.lerp(_b, k);
    _qa.slerp(_qb, k);
    home.updateWorldMatrix(true, false);
    home.worldToLocal(_a);
    home.getWorldQuaternion(_qg).invert();
    prop.position.copy(_a);
    prop.quaternion.copy(_qg.multiply(_qa));
  };
}
void G; void band; void lathe; void steel; void paint;
