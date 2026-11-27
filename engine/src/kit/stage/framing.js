// Auto-framing camera helpers & line-of-sight occlusion checker for Glossy Toy flights.
// Eliminates guesswork on pos/look/fov coordinates and keeps subjects clear of walls and the 69% caption band.
import * as THREE from 'three';
import { boundsOf } from '../toy/anchors.js';

export const FRAMING = {
  wide:    { dist: 7.8, fov: 40, lift: 0.15 },
  medium:  { dist: 5.2, fov: 36, lift: 0.12 },
  twoShot: { dist: 6.2, fov: 36, lift: 0.14 },
  closeup: { dist: 2.6, fov: 32, lift: 0.08 },
};

function resolveTarget(target, t = 0) {
  if (Array.isArray(target)) return new THREE.Vector3(target[0], target[1] ?? 1.0, target[2] ?? 0);
  if (target?.isVector3) return target.clone();
  if (typeof target?.headStage === 'function') {
    const h = target.headStage(t, new THREE.Vector3());
    h.y -= 0.25; // aim near chest/neck so head + torso sit cleanly above the 69% caption band
    return h;
  }
  if (target?.isObject3D) {
    const b = boundsOf(target);
    return new THREE.Vector3(...b.center);
  }
  throw new Error('framing: target must be [x,y,z], Vector3, Object3D, or Role');
}

// Compute { pos, look, focus, fov } that frames `target` cleanly at the chosen framing preset, angle, and elevation.
export function frameSubject(target, o = {}) {
  const preset = FRAMING[o.framing || 'medium'] || FRAMING.medium;
  const dist = o.dist ?? preset.dist;
  const fov = o.fov ?? preset.fov;
  const yaw = o.yaw ?? 0;       // radians around Y (0 = camera on +Z looking toward -Z)
  const pitch = o.pitch ?? 0.16; // radians above horizontal
  const captionClear = o.captionClear ?? preset.lift; // slight downward shift of look target lifts subject above caption band
  const off = o.offset || [0, 0, 0];

  const look = resolveTarget(target, o.t ?? 0);
  look.x += off[0];
  look.y += off[1] - captionClear;
  look.z += off[2];

  const horiz = dist * Math.cos(pitch);
  const pos = new THREE.Vector3(
    look.x + Math.sin(yaw) * horiz,
    look.y + dist * Math.sin(pitch),
    look.z + Math.cos(yaw) * horiz
  );

  return {
    pos: [pos.x, pos.y, pos.z],
    look: [look.x, look.y, look.z],
    focus: dist,
    fov,
  };
}

// Raycast from camera position to look target across sampled times to detect any occluding geometry blocking the view.
// Returns an array of { t, dist, totalDist, blocker } hits where geometry sits between the camera and subject.
export function checkOcclusion(scene, cameraAt, { from = 0, to = 5, fps = 5, margin = 0.35, ignore = [] } = {}) {
  const ignoreSet = new Set(ignore);
  const ray = new THREE.Raycaster();
  const dir = new THREE.Vector3();
  const hits = [];
  const blocked = [];
  scene.updateWorldMatrix(true, true);

  const isIgnored = (obj) => {
    let cur = obj;
    while (cur) {
      if (ignoreSet.has(cur) || cur.userData?.hull || cur.userData?.noOcclude) return true;
      cur = cur.parent;
    }
    return false;
  };

  const steps = Math.max(1, Math.ceil((to - from) * fps));
  for (let i = 0; i <= steps; i++) {
    const t = from + ((to - from) * i) / steps;
    const c = cameraAt(t);
    dir.subVectors(c.look, c.pos);
    const totalDist = dir.length();
    if (totalDist < 1e-4) continue;
    dir.multiplyScalar(1 / totalDist);
    ray.set(c.pos, dir);
    ray.near = 0.15;
    ray.far = Math.max(0.2, totalDist - margin);
    hits.length = 0;
    ray.intersectObject(scene, true, hits);
    const hit = hits.find((h) => h.object.visible && !isIgnored(h.object));
    if (hit) {
      blocked.push({ t: Number(t.toFixed(3)), dist: Number(hit.distance.toFixed(3)), totalDist: Number(totalDist.toFixed(3)), blocker: hit.object.name || hit.object.type });
    }
  }
  return blocked;
}
