// Baked deterministic rigid-body physics powered by Rapier3D (WASM).
//
// Because Remotion renders frames out of order across parallel browser tabs, physics CANNOT step live in update(t).
// Instead, bakePhysics() runs the full simulation once when a place is built, stores every body's position and
// quaternion per fixed step in compact Float32Arrays, frees the WASM world, and returns pure O(1) lookup functions:
//
//   import { initPhysics, bakePhysics } from '@kit/physics';
//   // In video.js:  export default { ..., prepare: initPhysics, buildWorld };
//   // In place.js:
//   const sim = bakePhysics({
//     duration: 6, fps: 60,
//     colliders: [{ shape: 'box', size: [20, 0.2, 20], at: [0, -0.1, 0] }],
//     bodies: [{ id: 'c0', mesh: crate0, shape: 'box', size: [0.6, 0.6, 0.6], at: [2, 0.3, 0], mass: 2 }],
//     impulses: [{ t: W.crash, body: 'c0', impulse: [7, 1.5, 0] }],
//   });
//   // In update(t):  sim.apply(t);
import * as THREE from 'three';

let RAPIER = null;
let initPromise = null;

export function isPhysicsReady() {
  return RAPIER !== null;
}

// Idempotent async initializer. Call once via `prepare: initPhysics` on a video, or `await initPhysics()` in tests.
export function initPhysics() {
  if (RAPIER) return Promise.resolve(RAPIER);
  if (!initPromise) {
    initPromise = import('@dimforge/rapier3d-compat').then(async (mod) => {
      const api = mod.default || mod;
      await api.init();
      RAPIER = api;
      return api;
    });
  }
  return initPromise;
}

const _e = new THREE.Euler();
const _q = new THREE.Quaternion();
const _q0 = new THREE.Quaternion();
const _q1 = new THREE.Quaternion();
const _v = new THREE.Vector3();

function toQuat(rot) {
  if (!rot) return { x: 0, y: 0, z: 0, w: 1 };
  if (rot.isQuaternion) return { x: rot.x, y: rot.y, z: rot.z, w: rot.w };
  if (Array.isArray(rot) && rot.length === 4) return { x: rot[0], y: rot[1], z: rot[2], w: rot[3] };
  _e.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
  _q.setFromEuler(_e);
  return { x: _q.x, y: _q.y, z: _q.z, w: _q.w };
}

function makeColliderDesc(R, spec) {
  const shape = spec.shape || 'box';
  let desc;
  if (shape === 'box') {
    const s = Array.isArray(spec.size) ? spec.size : [spec.size || 1, spec.size || 1, spec.size || 1];
    desc = R.ColliderDesc.cuboid(s[0] / 2, s[1] / 2, s[2] / 2);
  } else if (shape === 'sphere') {
    const r = Array.isArray(spec.size) ? spec.size[0] : (spec.radius ?? spec.size ?? 0.5);
    desc = R.ColliderDesc.ball(r);
  } else if (shape === 'cylinder') {
    const r = Array.isArray(spec.size) ? spec.size[0] : (spec.radius ?? 0.3);
    const h = Array.isArray(spec.size) ? spec.size[1] : (spec.height ?? 1);
    desc = R.ColliderDesc.cylinder(h / 2, r);
  } else if (shape === 'trimesh') {
    const geo = spec.mesh?.geometry || spec.geometry;
    if (!geo) throw new Error('physics: trimesh collider needs mesh or geometry');
    const pos = geo.attributes.position;
    const verts = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      verts[i * 3] = pos.getX(i);
      verts[i * 3 + 1] = pos.getY(i);
      verts[i * 3 + 2] = pos.getZ(i);
    }
    let indices;
    if (geo.index) {
      indices = new Uint32Array(geo.index.array);
    } else {
      indices = new Uint32Array(pos.count);
      for (let i = 0; i < pos.count; i++) indices[i] = i;
    }
    desc = R.ColliderDesc.trimesh(verts, indices);
  } else {
    throw new Error(`physics: unknown collider shape "${shape}"`);
  }
  if (spec.friction !== undefined) desc.setFriction(spec.friction);
  if (spec.restitution !== undefined) desc.setRestitution(spec.restitution);
  if (spec.mass !== undefined) desc.setMass(spec.mass);
  else if (spec.density !== undefined) desc.setDensity(spec.density);
  return desc;
}

export function bakePhysics(spec) {
  if (!RAPIER) throw new Error('physics: call await initPhysics() (or set prepare: initPhysics on the video) before bakePhysics()');
  const R = RAPIER;
  const tStart = typeof performance !== 'undefined' ? performance.now() : 0;
  const fps = spec.fps ?? 60;
  const duration = spec.duration ?? 5;
  const steps = Math.max(1, Math.ceil(duration * fps));
  const dt = 1 / fps;
  const g = spec.gravity || [0, -9.81, 0];

  const world = new R.World({ x: g[0], y: g[1], z: g[2] });
  world.timestep = dt;

  // 1. Static colliders (floors, ramps, walls, tables)
  for (const c of spec.colliders || []) {
    const desc = makeColliderDesc(R, c);
    const p = c.at || [0, 0, 0];
    const q = toQuat(c.rot);
    desc.setTranslation(p[0], p[1], p[2]);
    desc.setRotation(q);
    world.createCollider(desc);
  }

  // 2. Dynamic rigid bodies
  const records = [];
  const byId = new Map();
  for (let idx = 0; idx < (spec.bodies || []).length; idx++) {
    const b = spec.bodies[idx];
    const id = b.id ?? `body-${idx}`;
    const p = b.at || (b.mesh ? [b.mesh.position.x, b.mesh.position.y, b.mesh.position.z] : [0, 0, 0]);
    const q = toQuat(b.rot || (b.mesh ? b.mesh.quaternion : null));
    const rbDesc = R.RigidBodyDesc.dynamic()
      .setTranslation(p[0], p[1], p[2])
      .setRotation(q)
      .setLinearDamping(b.linearDamping ?? 0.05)
      .setAngularDamping(b.angularDamping ?? 0.1)
      .setCanSleep(b.canSleep !== false);
    if (b.vel) rbDesc.setLinvel(b.vel[0], b.vel[1], b.vel[2]);
    if (b.angvel) rbDesc.setAngvel({ x: b.angvel[0], y: b.angvel[1], z: b.angvel[2] });
    const rb = world.createRigidBody(rbDesc);
    const colDesc = makeColliderDesc(R, b);
    world.createCollider(colDesc, rb);

    const track = new Float32Array((steps + 1) * 7);
    track[0] = p[0]; track[1] = p[1]; track[2] = p[2];
    track[3] = q.x;  track[4] = q.y;  track[5] = q.z;  track[6] = q.w;
    const rec = { id, rb, mesh: b.mesh || null, track };
    records.push(rec);
    byId.set(id, rec);
  }

  // 3. Bucket impulses by integer simulation step
  const eventsByStep = new Map();
  for (const imp of spec.impulses || []) {
    const step = Math.max(0, Math.min(steps, Math.round((imp.t || 0) * fps)));
    if (!eventsByStep.has(step)) eventsByStep.set(step, []);
    eventsByStep.get(step).push(imp);
  }

  function applyEvents(step) {
    const list = eventsByStep.get(step);
    if (!list) return;
    for (const ev of list) {
      if (ev.kind === 'explode') {
        const at = ev.at || [0, 0, 0], radius = ev.radius ?? 3, strength = ev.strength ?? 8, lift = ev.lift ?? 2;
        for (const rec of records) {
          const pos = rec.rb.translation();
          const dx = pos.x - at[0], dy = pos.y - at[1], dz = pos.z - at[2];
          const dist = Math.hypot(dx, dy, dz);
          if (dist > radius) continue;
          const falloff = 1 - dist / radius;
          const inv = dist > 1e-4 ? 1 / dist : 0;
          rec.rb.applyImpulse(
            { x: dx * inv * strength * falloff, y: (dy * inv * strength + lift) * falloff, z: dz * inv * strength * falloff },
            true
          );
        }
        continue;
      }
      const rec = byId.get(ev.body);
      if (!rec) continue;
      if (ev.impulse) {
        const v = { x: ev.impulse[0], y: ev.impulse[1], z: ev.impulse[2] };
        if (ev.point) rec.rb.applyImpulseAtPoint(v, { x: ev.point[0], y: ev.point[1], z: ev.point[2] }, true);
        else rec.rb.applyImpulse(v, true);
      }
      if (ev.torque) {
        rec.rb.applyTorqueImpulse({ x: ev.torque[0], y: ev.torque[1], z: ev.torque[2] }, true);
      }
    }
  }

  // 4. Step simulation and record tracks
  applyEvents(0);
  for (let i = 1; i <= steps; i++) {
    applyEvents(i);
    world.step();
    const off = i * 7;
    for (let j = 0; j < records.length; j++) {
      const rec = records[j];
      const p = rec.rb.translation();
      const r = rec.rb.rotation();
      const tr = rec.track;
      tr[off] = p.x; tr[off + 1] = p.y; tr[off + 2] = p.z;
      tr[off + 3] = r.x; tr[off + 4] = r.y; tr[off + 5] = r.z; tr[off + 6] = r.w;
    }
  }

  world.free();
  const bakeMs = (typeof performance !== 'undefined' ? performance.now() : 0) - tStart;

  function sampleRec(rec, t, outPos = _v, outQuat = _q) {
    const clamped = Math.max(0, Math.min(duration, t));
    const f = clamped * fps;
    const i0 = Math.min(steps, Math.floor(f));
    const i1 = Math.min(steps, i0 + 1);
    const a = f - i0;
    const tr = rec.track;
    const o0 = i0 * 7, o1 = i1 * 7;
    outPos.set(
      tr[o0] + (tr[o1] - tr[o0]) * a,
      tr[o0 + 1] + (tr[o1 + 1] - tr[o0 + 1]) * a,
      tr[o0 + 2] + (tr[o1 + 2] - tr[o0 + 2]) * a
    );
    _q0.set(tr[o0 + 3], tr[o0 + 4], tr[o0 + 5], tr[o0 + 6]);
    if (i0 === i1 || a < 1e-6) {
      outQuat.copy(_q0);
    } else {
      _q1.set(tr[o1 + 3], tr[o1 + 4], tr[o1 + 5], tr[o1 + 6]);
      outQuat.slerpQuaternions(_q0, _q1, a);
    }
    return { pos: outPos, quat: outQuat };
  }

  return {
    ids: records.map((r) => r.id),
    duration,
    fps,
    steps,
    bakeMs,
    sample(id, t, outPos = new THREE.Vector3(), outQuat = new THREE.Quaternion()) {
      const rec = byId.get(id);
      if (!rec) throw new Error(`physics: unknown body "${id}"`);
      return sampleRec(rec, t, outPos, outQuat);
    },
    apply(t) {
      for (let j = 0; j < records.length; j++) {
        const rec = records[j];
        if (!rec.mesh) continue;
        sampleRec(rec, t, rec.mesh.position, rec.mesh.quaternion);
      }
    },
  };
}

export async function bakePhysicsAsync(spec) {
  await initPhysics();
  return bakePhysics(spec);
}
