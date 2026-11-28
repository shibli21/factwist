// Check a video's places for physical and spatial mistakes, without rendering (2026-11-27).
//   bun tools/spatialcheck.mjs 027-irelands-worst-driver [--every 0.25]
// While each shot is on screen, at every sample time (default every 0.25 s), with the place updated to that moment:
//   FEET     an actor's lowest point floats above, or sinks into, the surface under them (more than 3 cm)
//   FLOAT    a prop (a direct child of the place, under 3 m) hangs in the air: more than 3 cm over what is under it, and
//            nothing beside or above it holds it (a wall sign, a hanging lamp or a held card is fine). Mark a prop that
//            is meant to fly or hang in the air with userData.floats = true
//   SUNK     a flat prop (under 10 cm tall) lies more than 5 cm under the surface it should rest on (paper inside a desk)
//   BLOCK    set or prop geometry sits between the camera and what it looks at, short of the subject's own space (a shot
//            that frames on purpose through something near, a trophy before a crowd, says foreground: true)
//   INSIDE   the camera is inside solid geometry (a wall, a prop): black or cut-open frames
//   LIMB     an arm or a drawn leg still passes through the set after the contact solver (kit/actor/contact.js) has
//            done what it can: re-stage the actor or move the furniture
//   REACH    a hand sent to touch something (reach, pickUp, putDown, write, tap...) stops more than 6 cm short of it:
//            out of reach, or stopped on a surface on the way. Move the actor (or the chair) closer
//   INSIDE   an actor's legs or body are inside a solid (walked through a truck, stands in a desk)
//   SEAT     a seated actor's seat of the trousers is more than 3 cm above or into what is under it
//   ZFIGHT   two visible flat surfaces (planes, shapes, discs) lie in one plane, within 0.5 mm, and overlap: the depth test
//            cannot tell which is in front, so they flicker from frame to frame (027's corkboard slips, 2026-11-28).
//            makeWorld separates every such pair it is built with (kit/stage/coplanar.js), so a finding here is one the
//            animation makes (a prop set down on another): move it 1 to 3 mm in front
// Only what is visible is tested; labels, effects and see-through materials are ignored. Each finding is printed once per
// object with the first time it happens and where. Exit code 1 if anything is found. It uses the same scene code as the
// render (the places' own update(t)), so what it reports is what the camera will see.
// Not covered: instanced scatter (trees, pebbles) is not tested piece by piece, and parts inside one prop group are not
// tested against each other; moving things are tested at the sample times only.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { findCoplanar } from '../src/kit/stage/coplanar.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const VIDEOS = path.resolve(HERE, '../../videos');
const id = process.argv[2];
const every = Number(process.argv[process.argv.indexOf('--every') + 1]) || 0.25;
if (process.argv.includes('--no-contact')) globalThis.FACTWIST_NO_CONTACT = true;
if (process.argv.includes('--debug-contact')) globalThis.FACTWIST_CONTACT_DEBUG = process.argv[process.argv.indexOf('--debug-contact') + 1]?.startsWith('-') === false ? process.argv[process.argv.indexOf('--debug-contact') + 1] : true; // (to see what the contact solver fixes)
if (!id || !fs.existsSync(path.join(VIDEOS, id, 'video.js'))) {
  console.error('usage: bun tools/spatialcheck.mjs NNN-slug [--every 0.25]');
  process.exit(2);
}

// the same headless setup as flightcheck.mjs: the '@kit' alias for bun, canvas drawing stubbed
const TS = path.join(VIDEOS, 'tsconfig.json');
const hadTs = fs.existsSync(TS);
if (!hadTs) fs.writeFileSync(TS, JSON.stringify({ compilerOptions: { baseUrl: '.', paths: { '@kit/actor': ['../engine/src/kit/actor/index.js'], '@kit/physics': ['../engine/src/kit/physics/index.js'], '@kit/*': ['../engine/src/kit/*'] } } }));
const noop = new Proxy(function () {}, {
  get: (t, k) => (k === 'measureText' ? () => ({ width: 10, actualBoundingBoxAscent: 5, actualBoundingBoxDescent: 2 })
    : k === 'getImageData' || k === 'createImageData' ? (x, y, w = 1, h = 1) => ({ data: new Uint8ClampedArray((w || 1) * (h || 1) * 4), width: w, height: h })
      : k === 'canvas' ? { width: 1, height: 1 } : noop),
  apply: () => noop, set: () => true,
});
const canvas = () => ({ width: 1, height: 1, style: {}, getContext: () => noop, addEventListener() {}, toDataURL: () => '' });
globalThis.document ??= { createElement: canvas, createElementNS: canvas, fonts: { load: async () => {}, check: () => true } };
globalThis.OffscreenCanvas ??= class { constructor(w, h) { this.width = w; this.height = h; } getContext() { return noop; } };
globalThis.window ??= globalThis;
globalThis.Image ??= class {};
globalThis.Path2D ??= class { constructor() { return noop; } };
globalThis.ImageData ??= class { constructor(a, w, h) { if (typeof a === 'number') { h = w; w = a; a = new Uint8ClampedArray(w * h * 4); } this.data = a; this.width = w; this.height = h; } };

let found = 0;
try {
  const THREE = await import('three');
  const { makeContact } = await import('../src/kit/actor/contact.js');
  const v = (await import(pathToFileURL(path.join(VIDEOS, id, 'video.js')).href)).default;
  if (v.prepare) await v.prepare();
  const w = v.buildWorld();
  if (!w.places) throw new Error('makeWorld() must return places (engine/src/kit/stage/world.js)');
  const camera = new THREE.PerspectiveCamera(34, 1080 / 1920, 0.05, 900);
  const ray = new THREE.Raycaster(); ray.camera = camera; // (three needs a camera on the raycaster for sprites and lines)
  const box = new THREE.Box3(), c3 = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0);
  const TOL = 0.03;

  // what counts as solid: visible, opaque meshes that are not labels, effects or ink hulls
  const visibleUp = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const solid = (o) => {
    if (!(o.isMesh || o.isInstancedMesh) || !visibleUp(o) || o.userData?.hull || o.userData?.noOcclude) return false;
    if ((o.renderOrder ?? 0) >= 2) return false; // labels (50), face patches (2)
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!m || m.transparent || m.visible === false || m.depthWrite === false || m.side === THREE.BackSide) return false;
    return true;
  };
  const firstHit = (root, origin, dir, far, skip) => {
    ray.set(origin, dir); ray.near = 0; ray.far = far;
    const hits = ray.intersectObject(root, true);
    return hits.find((h) => solid(h.object) && !skip(h.object));
  };
  const under = (o, root) => { for (let p = o; p; p = p.parent) if (p === root) return true; return false; };
  // the box of what is actually drawn (Box3.setFromObject also counts hidden parts: held props, hidden poses)
  const tmp = new THREE.Box3();
  const drawnBox = (root, out) => {
    out.makeEmpty();
    root.traverse((m) => { if ((m.isMesh || m.isInstancedMesh) && visibleUp(m) && !m.userData?.hull && m.geometry) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); tmp.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); out.union(tmp); } });
    return out;
  };
  // is a prop held up by something beside or above it (a wall, a bracket, a ceiling)? rays out from its sides and top
  const SIDES = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]].map((d) => new THREE.Vector3(...d));
  const supported = (p, b, skip) => {
    const ctr = b.getCenter(new THREE.Vector3()), half = b.getSize(new THREE.Vector3()).multiplyScalar(0.5);
    return SIDES.some((d) => {
      const reach = Math.abs(d.x) * half.x + Math.abs(d.y) * half.y + Math.abs(d.z) * half.z + 0.06;
      ray.set(ctr, d); ray.near = 0; ray.far = reach;
      return ray.intersectObject(w.g, true).some((h) => (h.object.isMesh || h.object.isInstancedMesh) && visibleUp(h.object) && (h.object.renderOrder ?? 0) < 50 && !h.object.userData?.hull && !(h.object.material?.transparent && (h.object.material.opacity ?? 1) < 0.25) && !under(h.object, p) && !skip(h.object)); // (glass holds a slip; a faint light beam holds nothing)
    });
  };

  const seen = new Map();
  const report = (key, line) => { if (!seen.has(key)) { seen.set(key, line); found++; } };
  const fmt = (a) => a.map((x) => x.toFixed(2)).join(', ');

  w.shots.forEach((s, si) => {
    const place = w.places[s.place], o = s.o || new THREE.Vector3();
    const actors = (place.cast?.roles || []).map((r) => ({ name: r.name, g: r.actor.g, role: r }));
    const isActor = (obj) => actors.some((a) => under(obj, a.g));
    const end = w.shots[si + 1]?.from ?? v.frames / v.fps;
    for (let t = s.from + 0.02; t < end - 0.02; t += every) {
      const c = w.cameraAt(t);
      if (c.shot !== si || c.whip > 0.3 || c.flash > 0.3) continue;
      camera.fov = c.fov; camera.position.copy(c.pos); camera.lookAt(c.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
      w.update(t, c.pos, camera, c);
      w.g.updateWorldMatrix(true, true);
      const tt = t.toFixed(2);

      // FEET: the actor's lowest point against the surface straight under it
      for (const a of actors) {
        if (!visibleUp(a.g) || a.role.actor.pose?.seated) continue; // (seated: SEAT below)
        drawnBox(a.g, box);
        if (box.isEmpty()) continue;
        box.getCenter(c3);
        const foot = box.min.y;
        const hit = firstHit(place.g, new THREE.Vector3(c3.x, foot + 0.12, c3.z), down, 3, isActor);
        if (!hit) { report(`feet:${a.name}:none`, `FEET    shot ${si} t=${tt}  ${a.name}: nothing under the feet (at ${fmt([c3.x - o.x, foot - o.y, c3.z - o.z])})`); continue; }
        const gap = foot - hit.point.y;
        if (gap > TOL) report(`feet:${a.name}:up`, `FEET    shot ${si} t=${tt}  ${a.name}: feet ${(gap * 100).toFixed(0)} cm above the surface (at ${fmt([c3.x - o.x, foot - o.y, c3.z - o.z])})`);
        if (gap < -TOL) report(`feet:${a.name}:down`, `FEET    shot ${si} t=${tt}  ${a.name}: feet ${(-gap * 100).toFixed(0)} cm into the surface (at ${fmt([c3.x - o.x, foot - o.y, c3.z - o.z])})`);
      }

      // LIMB / REACH / SEAT: people against the set (a limb crossing where the camera cannot see it, behind a tablecloth
      // or a podium, is not reported)
      const seenFromCamera = (p) => { const d = p.clone().sub(c.pos), len = d.length(); return !firstHit(place.g, c.pos, d.normalize(), Math.max(0.01, len - 0.04), isActor); };
      const where = (p) => fmt([p.x - o.x, p.y - o.y, p.z - o.z]);
      const what = (obj) => { let n = obj; while (n.parent && n.parent !== place.g && !n.name) n = n.parent; return n.name || `a ${obj.geometry?.type?.replace('Geometry', '').toLowerCase() || 'mesh'}`; };
      for (const a of actors) {
        const r = a.role;
        if (!visibleUp(a.g)) continue;
        const probe = place.cast.contact || (place._probe ??= makeContact(place.g));
        if (r.contact) for (const f of probe.probe(r, t)) {
          const side = f.limb.endsWith('L') ? 'left' : 'right';
          if (f.limb === 'inside') report(`inside:${a.name}`, `INSIDE  shot ${si} t=${tt}  ${a.name}: the ${f.part} are inside ${what(f.object)} at ${where(f.point)}: walk round it, or move it`);
          else if (f.limb.startsWith('reach')) report(`reach:${a.name}:${f.limb}`, `REACH   shot ${si} t=${tt}  ${a.name}: the ${side} hand stops ${(f.miss * 100).toFixed(0)} cm short of what it was sent to touch (at ${where(f.point)}): move the actor closer`);
          else if (seenFromCamera(f.point) || (f.exit && seenFromCamera(f.exit))) report(`limb:${a.name}:${f.limb}`, `LIMB    shot ${si} t=${tt}  ${a.name}: the ${side} ${f.limb.startsWith('arm') ? 'arm' : 'leg'} passes through ${what(f.object)} at ${where(f.point)}`);
        }
        const P = r.actor.pose;
        if (P?.seated) {
          const pel = new THREE.Vector3(0, r.spec.hipY + P.hip, 0).applyMatrix4(a.g.matrixWorld);
          const hit = firstHit(place.g, pel.clone().add(new THREE.Vector3(0, 0.25, 0)), down, 1.2, isActor);
          const gap = hit ? pel.y - hit.point.y : Infinity;
          if (Math.abs(gap) > TOL) report(`seat:${a.name}`, `SEAT    shot ${si} t=${tt}  ${a.name}: ${gap === Infinity ? 'nothing to sit on' : gap > 0 ? `sits ${(gap * 100).toFixed(0)} cm above the seat` : `sinks ${(-gap * 100).toFixed(0)} cm into the seat`} (at ${where(pel)})`);
        }
      }

      // FLOAT / SUNK: props standing in the place (direct children under 3 m across)
      for (const p of place.g.children) {
        if (!visibleUp(p) || actors.some((a) => a.g === p) || p.userData?.floats) continue; // (userData.floats: meant to be in the air)
        let any = false;
        p.traverse((m) => { if (solid(m)) any = true; });
        if (!any) continue;
        drawnBox(p, box);
        if (box.isEmpty()) continue;
        const size = box.getSize(new THREE.Vector3());
        if (Math.max(size.x, size.z) > 3 || size.y > 3 || box.min.y - o.y < 0.005) continue; // walls, floors, things on the floor plane
        box.getCenter(c3);
        // test five points over the footprint (centre and four inset corners); from just above the prop's top, so a part
        // sunk into its base (a post in a plinth, a peak on a hill) finds the base around it. The smallest gap counts.
        const skipSelf = (obj) => under(obj, p) || isActor(obj);
        let gap = Infinity, sunk = 0, sunkBy = "";
        for (const [fx, fz] of [[0, 0], [-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) {
          const ox = c3.x + fx * size.x, oz = c3.z + fz * size.z;
          const top = firstHit(w.g, new THREE.Vector3(ox, box.max.y + 0.02, oz), down, size.y + 4, skipSelf);
          if (!top) continue;
          gap = Math.min(gap, box.min.y - top.point.y);
          if (fx === 0 && fz === 0 && !top.object.isInstancedMesh) { const hb = drawnBox(top.object, new THREE.Box3()); if (hb.min.y < box.min.y - 0.005) { sunk = top.point.y - box.min.y; sunkBy = top.object.type + (top.object.isInstancedMesh ? " instanced" : ""); } }
        }
        const key = `prop:${p.uuid}`;
        const where = fmt([c3.x - o.x, box.min.y - o.y, c3.z - o.z]);
        const dims = `${size.x.toFixed(2)} x ${size.y.toFixed(2)} x ${size.z.toFixed(2)} m`;
        if (gap > TOL && !supported(p, box, () => false)) report(key, gap === Infinity ? `FLOAT   shot ${si} t=${tt}  a ${dims} prop at ${where}: nothing under it` : `FLOAT   shot ${si} t=${tt}  a ${dims} prop at ${where}: ${(gap * 100).toFixed(0)} cm over the surface`);
        else if (size.y < 0.1 && sunk > 0.05 && sunk < size.y + 0.3) report(key, `SUNK    shot ${si} t=${tt}  a flat ${dims} prop at ${where}: ${(sunk * 100).toFixed(0)} cm under the surface it lies on [${sunkBy}]`);
      }

      // BLOCK: solid geometry between the camera and its aim point (more than 35 cm in front of the aim point)
      const dir = c.look.clone().sub(c.pos), total = dir.length();
      dir.normalize();
      // (the actors are usually the subject, so only set and props count; the last 15% before the aim point is the subject's own space)
      const blk = firstHit(place.g, c.pos.clone().addScaledVector(dir, 0.15), dir, Math.max(0.05, total * 0.85 - 0.35), isActor);
      if (blk && !s.foreground && Math.abs(blk.distance + 0.15 - (c.focus ?? 1e9)) > 0.45) report(`block:${si}:${blk.object.uuid}`, `BLOCK   shot ${si} t=${tt}  something ${(blk.distance + 0.15).toFixed(2)} m from the camera hides the aim point (${total.toFixed(2)} m away) at ${fmt([blk.point.x - o.x, blk.point.y - o.y, blk.point.z - o.z])}`);
      // INSIDE: a ray straight up from the camera that hits a back face means the camera is inside a closed mesh
      // ZFIGHT: flat surfaces sharing a plane and overlapping (makeWorld has already separated what was built that way:
      // what is left is something the animation moves into another surface's plane)
      for (const z of findCoplanar(place.g)) report(`zfight:${z.a.uuid}:${z.b.uuid}`, `ZFIGHT  shot ${si} t=${tt}  two flat surfaces in one plane overlap (${(z.size[0] * 100).toFixed(0)} x ${(z.size[1] * 100).toFixed(0)} cm) at ${fmt(z.at.clone().sub(o).toArray())}: they will flicker; move one 1-3 mm in front`);

      ray.set(c.pos, new THREE.Vector3(0.01, 1, 0.013).normalize()); ray.near = 0; ray.far = 0.6;
      const inside = ray.intersectObject(place.g, true).find((h) => solid(h.object) && h.face && h.face.normal.clone().transformDirection(h.object.matrixWorld).y > 0.2 && h.object.material.side !== THREE.DoubleSide);
      if (inside) report(`inside:${si}:${inside.object.uuid}`, `INSIDE  shot ${si} t=${tt}  the camera is inside geometry at ${fmt([c.pos.x - o.x, c.pos.y - o.y, c.pos.z - o.z])}`);
    }
  });
  console.log(`${id}: ${w.shots.length} shots, sampled every ${every} s`);
  for (const line of seen.values()) console.log('  ' + line);
  console.log(found ? `${found} finding(s)` : 'no findings');
} finally {
  if (!hadTs) fs.rmSync(TS, { force: true });
}
process.exit(found ? 1 : 0);
