// Spatial anchors and flush placement helpers for Glossy Toy props and sets.
// Eliminates half-height math bugs (floating or sunk props) and gives named anchor points for actors & labels.
import * as THREE from 'three';
import { rng } from './parts.js';

const _box = new THREE.Box3();
const _size = new THREE.Vector3();
const _center = new THREE.Vector3();

// Measure an Object3D's axis-aligned bounding box in its parent space (or world space if no parent)
// and return convenient named anchor coordinates [x, y, z].
export function boundsOf(obj) {
  obj.updateWorldMatrix(true, true);
  _box.setFromObject(obj);
  if (_box.isEmpty()) {
    const p = obj.position;
    return {
      min: [p.x, p.y, p.z], max: [p.x, p.y, p.z], size: [0, 0, 0], center: [p.x, p.y, p.z],
      top: [p.x, p.y, p.z], bottom: [p.x, p.y, p.z], front: [p.x, p.y, p.z], back: [p.x, p.y, p.z],
      left: [p.x, p.y, p.z], right: [p.x, p.y, p.z],
    };
  }
  if (obj.parent) {
    obj.parent.updateWorldMatrix(true, false);
    const inv = new THREE.Matrix4().copy(obj.parent.matrixWorld).invert();
    _box.applyMatrix4(inv);
  }
  _box.getSize(_size);
  _box.getCenter(_center);
  const { min, max } = _box;
  return {
    min: [min.x, min.y, min.z],
    max: [max.x, max.y, max.z],
    size: [_size.x, _size.y, _size.z],
    center: [_center.x, _center.y, _center.z],
    top: [_center.x, max.y, _center.z],
    bottom: [_center.x, min.y, _center.z],
    front: [_center.x, _center.y, max.z],
    back: [_center.x, _center.y, min.z],
    left: [min.x, _center.y, _center.z],
    right: [max.x, _center.y, _center.z],
  };
}

function resolveSurfaceY(surface, x, z) {
  if (typeof surface === 'number') return surface;
  if (typeof surface === 'function') return surface(x, z);
  if (surface && surface.isObject3D) return boundsOf(surface).max[1];
  return 0;
}

// Place `obj` so its lowest vertex sits flush on `surface` (number y, groundAt(x, z), or another Object3D) at (x, z).
// Returns its updated boundsOf(obj) anchor map.
export function placeOn(obj, surface, x = 0, z = 0, { yaw, rot, sink = 0 } = {}) {
  if (rot) obj.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
  else if (yaw !== undefined) obj.rotation.y = yaw;
  obj.position.set(x, 0, z);
  const b = boundsOf(obj);
  const targetY = resolveSurfaceY(surface, x, z);
  obj.position.y += targetY - b.min[1] - sink;
  return boundsOf(obj);
}

// Stack an array of Object3Ds vertically on `surface` at (x, z), each flush on top of the previous one.
export function stackOn(objs, surface, x = 0, z = 0, { gap = 0, jitter = 0, yawJitter = 0, seed = 1 } = {}) {
  const r = rng(seed);
  let y = resolveSurfaceY(surface, x, z);
  const anchors = [];
  for (let i = 0; i < objs.length; i++) {
    const dx = jitter ? (r() - 0.5) * 2 * jitter : 0;
    const dz = jitter ? (r() - 0.5) * 2 * jitter : 0;
    const dyaw = yawJitter ? (r() - 0.5) * 2 * yawJitter : 0;
    const a = placeOn(objs[i], y, x + dx, z + dz, { yaw: objs[i].rotation.y + dyaw });
    anchors.push(a);
    y = a.max[1] + gap;
  }
  return anchors;
}
