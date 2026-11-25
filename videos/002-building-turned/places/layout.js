// 002: the layout and helpers the three places share: how the building turns, the story clock, small builders.
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, wear, brickTex, woodTex, mudTex, plasterTex, signTex,
  Batch, boxMesh, cylMesh, building, lampPost, barrel, crate, cribStack, hullMat,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import timing from '../timing.json';

const { W, CUT: SH } = timing;

// The building turns about its rear right corner, which is the world origin. prog 0 = front faces +z (the street),
// prog 1 = front faces -x. L() turns a point given in the building's own frame into world coordinates at that prog.
export const PHI = (prog) => (-Math.PI / 2) * prog;
export function L(prog, x, y, z) {
  const c = Math.cos(PHI(prog)), s = Math.sin(PHI(prog));
  return [x * c + z * s, y, -x * s + z * c];
}
export const BX = 80; // boardroom
export const OX = 160; // operators' room
export const P_HOOK = 0.106, P_WHY = 0.3015, P_DOOR = 0.56;

export const TAU = Math.PI * 2, DEG = Math.PI / 180;
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const lerp = (a, b, u) => a + (b - a) * u;
export const frac = (x) => x - Math.floor(x);
export const hash = (n) => frac(Math.sin(n * 127.1 + 3.7) * 43758.5453);

export const BW = 9, BD = 10, BASE = 0.86, LIFT = 0.1; // building width, depth, height of its underside, how far the jacks lift it
export const STONE = '#b9ad98', IRON = '#59666b', TIMBER = '#b98954';
export const JX = [-8.5, -7.5, -6.5]; // jacks along the front, building frame
export const RW = 14.6, A0 = 98 * DEG; // curved plank walk: radius, and the angle of its street end
export const RAMP_LEN = 3.9, RAMP_A = Math.atan2(BD + RAMP_LEN, -4.5); // foot of the door ramp, building frame

// ---- the story clock: how far it has turned (0..1), how far it is lifted (0..1), and who is on site
export function story(t) {
  if (t < SH.setup) return { prog: 0.1 + 0.012 * (t / SH.setup), lift: 1, before: false, crew: 'push' };
  if (t < SH.push) return { prog: 0, lift: smooth((t - (W.lifted - 0.15)) / 1.1), before: true, crew: t >= SH.lift ? 'lift' : 'none' };
  if (t < SH.why) return { prog: 0.007 * smooth((t - (W.began - 0.1)) / 3), lift: 1, before: false, crew: 'push' };
  if (t < SH.hoses) return { prog: P_WHY - 0.0015 + 0.0006 * (t - SH.why), lift: 1, before: false, crew: 'none' };
  if (t < SH.door) return { prog: 0.2 + 0.3 * ((t - SH.hoses) / (SH.door - SH.hoses)), lift: 1, before: false, crew: 'none' };
  if (t < SH.last) return { prog: 0.548 + 0.0045 * (t - SH.door), lift: 1, before: false, crew: 'none', walkers: true };
  return { prog: 0.66 + 0.34 * smooth((t - SH.last) / (W.month + 0.2 - SH.last)), lift: 1, before: false, crew: 'none' };
}

export const noCast = (m) => { m.userData.noCast = true; return m; };
export const circleMat = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
export const _up = new THREE.Vector3(0, 1, 0);
export function rod(B, mat, r, a, b, hull = 0) { // a thin cylinder between two points
  const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), dir = Bv.clone().sub(A), len = dir.length();
  const m = new THREE.Matrix4().compose(A.clone().add(Bv).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(_up, dir.normalize()), new THREE.Vector3(1, 1, 1));
  B.add(new THREE.CylinderGeometry(r, r, len, 6), mat, m);
  if (hull) B.add(new THREE.CylinderGeometry(r + hull, r + hull, len, 6), hullMat, m);
}
export function signBoard(B, lines, w, h, x, y, z, o = {}) { // ink backing and a painted face, facing +z before o.ry / o.M
  const { ry = 0, M = null, ...texO } = o;
  const base = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
  const m = M ? M.clone().multiply(base) : base;
  B.box(flat(INK), w + 0.12, h + 0.12, 0.06, 0, 0, 0, { M: m, noEdge: true });
  B.plane(toonMap(signTex(lines, { w: 1024, h: Math.round((1024 * h) / w), ...texO })), w, h, 0, 0, 0.04, { M: m });
}
export function makeHose(color, r) {
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), toon(color));
  mesh.castShadow = true;
  const hull = new THREE.Mesh(new THREE.BufferGeometry(), hullMat);
  const grp = new THREE.Group();
  grp.add(mesh, hull);
  mesh.frustumCulled = hull.frustumCulled = false;
  return {
    grp,
    set(pts) {
      const c = new THREE.CatmullRomCurve3(pts);
      mesh.geometry.dispose();
      hull.geometry.dispose();
      mesh.geometry = new THREE.TubeGeometry(c, 72, r, 7);
      hull.geometry = new THREE.TubeGeometry(c, 72, r + 0.014, 7);
    },
  };
}
export const idle = (t, ph, o = {}) => ({
  hip: 0.012 * Math.sin(t * 3.1 + ph), head: 0.05 * Math.sin(t * 1.3 + ph), mouth: 'smile', blink: frac(t / 2.7 + ph * 0.37) < 0.05,
  armL: { hang: -0.1 }, armR: { hang: 0.12 }, ...o,
});

// =====================================================================================================
// SITE
// =====================================================================================================

export function room(B, cx, cz, w, d, h, wallMat, floorMat) {
  B.box(floorMat, w, 0.2, d, cx, -0.1, cz, { noEdge: true });
  B.box(wallMat, 0.3, h, d, cx - w / 2 - 0.15, h / 2, cz);
  B.box(wallMat, 0.3, h, d, cx + w / 2 + 0.15, h / 2, cz);
  B.plane(flat('#e9dcc0'), w + 0.6, d + 0.6, cx, h, cz, { rx: Math.PI / 2 });
}
