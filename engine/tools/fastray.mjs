// Faster ray tests for the checks that run before a render (spatialcheck.mjs), 2026-12-06.
// The checks cast thousands of rays into detailed sets, which made preflight take 1 to 11 minutes on a real video. Two
// costs, two fixes; the hits are the same as three's own, only the time changes. The render does not use this.
//   useFastRays(THREE)   three tests a ray against every triangle of every mesh whose bounds it crosses: this puts a
//                        bounding-volume tree (three-mesh-bvh) on each big mesh rays keep coming near, so a ray visits
//                        only the triangles near it.
//   intersectVisible()   three walks every object in the world for every ray, hidden places included: this skips
//                        hidden subtrees.
//   import { useFastRays, intersectVisible } from './fastray.mjs'; useFastRays(THREE);
// Left to three's own test: small meshes (a tree costs more than it saves), skinned and morphing meshes (their
// triangles move without the geometry changing), and geometry whose vertices an animation rewrites (water, jets):
// a change of the position or index buffer after the tree was built drops the tree for good.
import { MeshBVH, acceleratedRaycast } from 'three-mesh-bvh';

const MIN_TRIS = 256; // under this, three's own loop is as fast
const WARM = 2; // build the tree on the third ray that comes near a mesh (geometry built anew each frame rarely gets one)

export function useFastRays(THREE) {
  const proto = THREE.Mesh.prototype;
  if (proto.raycast.__fast) return;
  const plain = proto.raycast;
  const sphere = new THREE.Sphere(), ray = new THREE.Ray(), at = new THREE.Vector3();
  const fast = function (raycaster, intersects) {
    const g = this.geometry, pos = g?.attributes?.position;
    if (!pos || this.isSkinnedMesh || g.__noTree || (g.morphAttributes?.position?.length && this.morphTargetInfluences)) return plain.call(this, raycaster, intersects);
    const tris = (g.index ? g.index.count : pos.count) / 3;
    if (tris < MIN_TRIS || this.material === undefined) return plain.call(this, raycaster, intersects);
    // the cheap test three makes first (the tree's own raycast skips it): a ray that misses the bounding sphere is done
    if (g.boundingSphere === null) g.computeBoundingSphere();
    sphere.copy(g.boundingSphere).applyMatrix4(this.matrixWorld);
    ray.copy(raycaster.ray).recast(raycaster.near);
    if (!sphere.containsPoint(ray.origin)) {
      if (ray.intersectSphere(sphere, at) === null) return;
      if (ray.origin.distanceToSquared(at) > (raycaster.far - raycaster.near) ** 2) return;
    }
    if (g.boundsTree) {
      if (g.__treeVer !== pos.version || g.__treeIdx !== (g.index ? g.index.version : -1)) { g.boundsTree = undefined; g.__noTree = true; return plain.call(this, raycaster, intersects); }
      return acceleratedRaycast.call(this, raycaster, intersects);
    }
    if ((g.__rays = (g.__rays || 0) + 1) <= WARM) return plain.call(this, raycaster, intersects);
    g.boundsTree = new MeshBVH(g);
    g.__treeVer = pos.version; g.__treeIdx = g.index ? g.index.version : -1;
    return acceleratedRaycast.call(this, raycaster, intersects);
  };
  fast.__fast = true;
  proto.raycast = fast;
}

// raycaster.intersectObject(root, true), but it does not walk into hidden objects: three tests them all (the nine
// places off screen, hidden poses, held props), and the checks then throw those hits away. For a check whose filter
// keeps only visible objects, the hits are the same, in the same order (depth first, then sorted by distance).
export function intersectVisible(raycaster, root, out = []) {
  const walk = (o) => {
    if (!o.visible) return;
    if (o.layers.test(raycaster.layers) && o.raycast(raycaster, out) === false) return;
    for (const c of o.children) walk(c);
  };
  walk(root);
  return out.sort((a, b) => a.distance - b.distance);
}
