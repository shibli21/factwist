// Ground height helpers for actor foot contact: pure functions (x, z) => y in stage space.
// Pass to makeCast(g, { ground }) or cast.add(name, actor, { ground }).
import * as THREE from 'three';

// Combine several ground surfaces: the highest surface at (x, z) wins (floor + ramp + platform).
export function groundMax(...fns) {
  return (x, z) => {
    let best = -Infinity;
    for (let i = 0; i < fns.length; i++) {
      const y = fns[i](x, z);
      if (y > best) best = y;
    }
    return Number.isFinite(best) ? best : 0;
  };
}

// Flat rectangular deck / platform top at height `top`. Returns `base` outside the footprint.
export function boxGround({ x = 0, z = 0, w, d, top, base = -Infinity }) {
  const hw = w / 2, hd = d / 2;
  return (px, pz) => (Math.abs(px - x) <= hw && Math.abs(pz - z) <= hd ? top : base);
}

// Straight ramp from (x0, y0, z0) to (x1, y1, z1) with given half-width perpendicular to travel.
export function rampGround({ x0, z0, x1, z1, y0 = 0, y1 = 1, halfWidth = 1, base = -Infinity }) {
  const dx = x1 - x0, dz = z1 - z0, len2 = dx * dx + dz * dz || 1e-6, len = Math.sqrt(len2);
  const nx = -dz / len, nz = dx / len;
  return (px, pz) => {
    const rx = px - x0, rz = pz - z0;
    const u = (rx * dx + rz * dz) / len2;
    if (u < 0 || u > 1) return base;
    const lat = Math.abs(rx * nx + rz * nz);
    if (lat > halfWidth) return base;
    return y0 + (y1 - y0) * u;
  };
}

// Flight of stairs from (x0, y0, z0) to (x1, y1, z1) with `steps` treads.
export function stairsGround({ x0, z0, x1, z1, y0 = 0, y1 = 1, steps = 5, halfWidth = 1, base = -Infinity }) {
  const dx = x1 - x0, dz = z1 - z0, len2 = dx * dx + dz * dz || 1e-6, len = Math.sqrt(len2);
  const nx = -dz / len, nz = dx / len;
  return (px, pz) => {
    const rx = px - x0, rz = pz - z0;
    const u = (rx * dx + rz * dz) / len2;
    if (u < 0 || u > 1) return base;
    const lat = Math.abs(rx * nx + rz * nz);
    if (lat > halfWidth) return base;
    const step = Math.min(steps, Math.max(1, Math.floor(u * steps) + 1));
    return y0 + ((y1 - y0) * step) / steps;
  };
}

// Raycast straight down against one or more Three.js meshes/groups in stage space.
// Call after positioning the set geometry so world matrices are current.
export function groundFromMeshes(objects, { defaultY = 0, fromY = 50, stage = null } = {}) {
  const list = Array.isArray(objects) ? objects : [objects];
  const ray = new THREE.Raycaster();
  const origin = new THREE.Vector3();
  const down = new THREE.Vector3(0, -1, 0);
  const hits = [];
  for (const o of list) o.updateWorldMatrix(true, true);
  if (stage) stage.updateWorldMatrix(true, false);
  return (x, z) => {
    origin.set(x, fromY, z);
    if (stage) stage.localToWorld(origin);
    ray.set(origin, down);
    hits.length = 0;
    ray.intersectObjects(list, true, hits);
    if (!hits.length) return defaultY;
    const pt = hits[0].point;
    if (stage) stage.worldToLocal(pt);
    return pt.y;
  };
}
