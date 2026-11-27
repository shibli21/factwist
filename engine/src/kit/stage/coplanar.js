// Flat surfaces that share a plane and overlap z-fight: the depth test cannot tell which is in front, so they flicker
// from frame to frame (027's corkboard slips, map fields and stacked sheets, 2026-11-28).
//   findCoplanar(root)      -> [{ a, b, size: [w, h], at: Vector3 }]  pairs of visible flat meshes (planes, shapes, discs,
//                              rings) whose planes are within 0.5 mm and whose areas overlap
//   separateCoplanar(root)  moves the later mesh of each pair 1.5 mm off along its own face normal, until nothing is left
//                              (makeWorld runs it on every place when a video is built, so it happens in every video)
// A surface meant to share a plane and never show (always hidden behind another) can say userData.coplanar = true.
import * as THREE from 'three';

const FLAT = new Set(['PlaneGeometry', 'ShapeGeometry', 'CircleGeometry', 'RingGeometry']);
const TOL = 0.0005, STEP = 0.0015;
const _m3 = new THREE.Matrix3();

const visibleUp = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };

function flatOf(m) {
  if (!m.isMesh || m.isInstancedMesh || !FLAT.has(m.geometry?.type) || m.userData?.hull || m.userData?.coplanar) return null;
  if (m.material?.depthTest === false || (m.renderOrder ?? 0) >= 50) return null; // (labels draw on top anyway)
  const na = m.geometry.attributes.normal;
  const local = na ? new THREE.Vector3(na.getX(0), na.getY(0), na.getZ(0)) : new THREE.Vector3(0, 0, 1);
  const nrm = local.applyMatrix3(_m3.getNormalMatrix(m.matrixWorld)).normalize();
  const box = new THREE.Box3().setFromObject(m);
  return { m, nrm, box, d: nrm.dot(box.getCenter(new THREE.Vector3())) };
}

function clash(A, B) {
  const dot = A.nrm.dot(B.nrm);
  if (Math.abs(dot) < 0.9995 || Math.abs(A.d - Math.sign(dot) * B.d) > TOL) return null;
  const ov = A.box.clone().expandByScalar(TOL).intersect(B.box.clone().expandByScalar(TOL));
  if (ov.isEmpty()) return null;
  const sz = ov.getSize(new THREE.Vector3()), e = [sz.x, sz.y, sz.z].sort((p, q) => q - p);
  if (e[1] < 0.003) return null; // (touching along an edge only)
  return { size: [e[0], e[1]], at: ov.getCenter(new THREE.Vector3()) };
}

function flats(root, all) {
  root.updateWorldMatrix(true, true);
  const out = [];
  root.traverse((o) => { if (!all && !visibleUp(o)) return; const f = flatOf(o); if (f) out.push(f); });
  return out;
}

export function findCoplanar(root) {
  const F = flats(root, false), found = [];
  for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) {
    const c = clash(F[i], F[j]);
    if (c) found.push({ a: F[i].m, b: F[j].m, ...c });
  }
  return found;
}

export function separateCoplanar(root) {
  const F = flats(root, true); // (hidden ones too: a place shows them later)
  const _p = new THREE.Vector3();
  let moved = 0;
  for (let j = 1; j < F.length; j++) {
    const B = F[j];
    for (let step = 0; step < 8; step++) {
      if (!F.slice(0, j).some((A) => clash(A, B))) break;
      // 1.5 mm along its own face normal, in world space, turned into its parent's space
      const w = B.m.getWorldPosition(new THREE.Vector3()).addScaledVector(B.nrm, STEP);
      if (B.m.parent) B.m.parent.worldToLocal(_p.copy(w)); else _p.copy(w);
      B.m.position.copy(_p);
      B.m.updateWorldMatrix(false, true);
      B.box.setFromObject(B.m);
      B.d = B.nrm.dot(B.box.getCenter(new THREE.Vector3()));
      moved += step === 0 ? 1 : 0;
    }
  }
  return moved;
}
