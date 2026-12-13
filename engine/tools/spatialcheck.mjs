// Check a video's places for physical and spatial mistakes, without rendering (2026-11-27).
//   bun tools/spatialcheck.mjs 027-irelands-worst-driver [--every 0.25]
// While each shot is on screen, at every sample time (default every 0.25 s), with the place updated to that moment:
//   FEET     an actor's lowest point floats above, or sinks into, the surface under them (more than 3 cm)
//   FLOAT    a prop (a direct child of the place, under 3 m) hangs in the air: more than 3 cm over what is under it, and
//            nothing beside or above it holds it (a wall sign, a hanging lamp or a held card is fine). Mark a prop that
//            is meant to fly or hang in the air with userData.floats = true
//   SUNK     a flat prop (under 10 cm tall) lies more than 5 cm under the surface it should rest on (paper inside a desk)
//   BLOCK    set or prop geometry sits between the camera and what it looks at, short of the subject's own space (a shot
//            that frames on purpose through something near, a trophy before a crowd, says foreground: true; a shot about
//            a thing, not a person, names it: subject: car)
//   INSIDE   the camera is inside solid geometry (a wall, a prop): black or cut-open frames
//   LIMB     an arm or a drawn leg still passes through the set after the contact solver (kit/actor/contact.js) has
//            done what it can: re-stage the actor or move the furniture
//   REACH    a hand sent to touch something (reach, pickUp, putDown, write, tap...) stops more than 6 cm short of it:
//            out of reach, or stopped on a surface on the way. Move the actor (or the chair) closer
//   INSIDE   an actor's legs or body are inside a solid (walked through a truck, stands in a desk)
//   SEAT     a seated actor's seat of the trousers is more than 3 cm above or into what is under it
//   ACTOR    two people inside each other (2026-12-05: a man who trips lands with his head under another's foot): a head,
//            a body or a hat of one crosses the head, body, hat or a limb of another by more than 2 cm. Limbs touching
//            limbs are not reported. Two who are meant to touch (an arm round a shoulder, a carry) say so:
//            cast.add(name, actor, { touch: ['other'] })
//   TIGHT    the camera is so close that a person's head fills more than 45% of the frame's width (a 9:16 frame is
//            narrow: a 0.6 m head at 2.5 m with a 26 degree lens fills it). Ricks' close-ups keep the head to 25-40%.
//            A shot meant as an extreme close-up says tight: true
//   TANGENT  in the picture, one person's foot lands on another's head (a man lying in front of another who stands
//            behind him reads as being stood on, though they are metres apart): move one, or the camera
//   HIDDEN   set or props stand between the camera and a person in the middle of the frame (a planter in front of the
//            man the shot is about). A shot that frames through something on purpose says foreground: true
//   ZFIGHT   two visible flat surfaces (planes, shapes, discs) lie in one plane, within 0.5 mm, and overlap: the depth test
//            cannot tell which is in front, so they flicker from frame to frame (027's corkboard slips, 2026-11-28).
//            makeWorld separates every such pair it is built with (kit/stage/coplanar.js), so a finding here is one the
//            animation makes (a prop set down on another): move it 1 to 3 mm in front
// Run it with flightcheck.mjs, or both at once: bun tools/preflight.mjs <id>. A gym id (gym-...) works too.
// Only what is visible is tested; labels, effects and see-through materials are ignored. Each finding is printed once per
// object with the first time it happens and where. Exit code 1 if anything is found. It uses the same scene code as the
// render (the places' own update(t)), so what it reports is what the camera will see.
// Not covered: instanced scatter (trees, pebbles) is not tested piece by piece, and parts inside one prop group are not
// tested against each other; moving things are tested at the sample times only.
import { findCoplanar } from '../src/kit/stage/coplanar.js';
import { loadScene, sceneFile } from './headless.mjs';

const id = process.argv[2];
const every = Number(process.argv[process.argv.indexOf('--every') + 1]) || 0.25;
if (process.argv.includes('--no-contact')) globalThis.FACTWIST_NO_CONTACT = true;
if (process.argv.includes('--debug-contact')) globalThis.FACTWIST_CONTACT_DEBUG = process.argv[process.argv.indexOf('--debug-contact') + 1]?.startsWith('-') === false ? process.argv[process.argv.indexOf('--debug-contact') + 1] : true; // (to see what the contact solver fixes)
if (!sceneFile(id)) {
  console.error('usage: bun tools/spatialcheck.mjs NNN-slug | gym-id [--every 0.25]');
  process.exit(2);
}
const scene = await loadScene(id);

let found = 0;
try {
  const THREE = await import('three');
  const { useFastRays, intersectVisible } = await import('./fastray.mjs');
  useFastRays(THREE); // (bounding-volume trees on big meshes, and rays that skip hidden objects: the same hits, 2026-12-06)
  const { makeContact } = await import('../src/kit/actor/contact.js');
  const v = scene.v;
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
    ray.set(origin, dir); ray.near = 0; ray.far = far; ray.firstHitOnly = true; // (the filters below judge whole objects, so each mesh's nearest hit is enough)
    const hits = intersectVisible(ray, root); // (every filter here keeps only visible objects)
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
      ray.set(ctr, d); ray.near = 0; ray.far = reach; ray.firstHitOnly = true;
      return intersectVisible(ray, w.g).some((h) => (h.object.isMesh || h.object.isInstancedMesh) && visibleUp(h.object) && (h.object.renderOrder ?? 0) < 50 && !h.object.userData?.hull && !(h.object.material?.transparent && (h.object.material.opacity ?? 1) < 0.25) && !under(h.object, p) && !skip(h.object)); // (glass holds a slip; a faint light beam holds nothing)
    });
  };

  // a person as simple shapes in world space: head ball, body capsule, hat box (the solid parts) and limb segments
  const segDist = (p1, q1, p2, q2) => { // the closest distance between two segments
    const d1 = q1.clone().sub(p1), d2 = q2.clone().sub(p2), r = p1.clone().sub(p2);
    const a = d1.dot(d1), e = d2.dot(d2), f = d2.dot(r);
    let sN, tN;
    if (a < 1e-9 && e < 1e-9) return p1.distanceTo(p2);
    if (a < 1e-9) { sN = 0; tN = Math.min(1, Math.max(0, f / e)); }
    else {
      const c = d1.dot(r);
      if (e < 1e-9) { tN = 0; sN = Math.min(1, Math.max(0, -c / a)); }
      else {
        const b = d1.dot(d2), den = a * e - b * b;
        sN = den > 1e-9 ? Math.min(1, Math.max(0, (b * f - c * e) / den)) : 0;
        tN = (b * sN + f) / e;
        if (tN < 0) { tN = 0; sN = Math.min(1, Math.max(0, -c / a)); } else if (tN > 1) { tN = 1; sN = Math.min(1, Math.max(0, (b - c) / a)); }
      }
    }
    return p1.clone().addScaledVector(d1, sN).distanceTo(p2.clone().addScaledVector(d2, tN));
  };
  const overlap = (A, B) => { // how far two shapes cross (m); a box is tested at points along the other shape
    if (A.box || B.box) {
      const [bx, o] = A.box ? [A, B] : [B, A];
      if (o.box) return bx.box.intersectsBox(o.box) ? Math.min(...['x', 'y', 'z'].map((k) => Math.min(bx.box.max[k], o.box.max[k]) - Math.max(bx.box.min[k], o.box.min[k]))) : 0;
      let pen = 0;
      for (let k = 0; k <= 4; k++) { const p = o.a.clone().lerp(o.b, k / 4); pen = Math.max(pen, o.r - bx.box.distanceToPoint(p)); }
      return pen;
    }
    return A.r + B.r - segDist(A.a, A.b, B.a, B.b);
  };
  const personShapes = (a) => {
    const r = a.role, act = r.actor, sp = r.spec, M = a.g.matrixWorld;
    const W = (v) => v.clone().applyMatrix4(M);
    const head = act.head.getWorldPosition(new THREE.Vector3()), R = sp.headR ?? (sp.D || 0.6) * 0.48;
    const body0 = act.body.getWorldPosition(new THREE.Vector3());
    const up = new THREE.Vector3(0, (sp.torso?.h ?? 0.48) * 0.8, 0).applyQuaternion(act.body.getWorldQuaternion(new THREE.Quaternion()));
    const tr = (sp.torso?.r ?? 0.22) * 0.85;
    const solid = [
      { part: 'head', a: head, b: head, r: R * 0.95, at: head },
      { part: 'body', a: body0.clone().addScaledVector(up, 0.25), b: body0.clone().add(up), r: tr, at: body0 },
    ];
    const hat = act.skin?.hat;
    if (hat && visibleUp(hat)) { const hb = drawnBox(hat, new THREE.Box3()); if (!hb.isEmpty()) solid.push({ part: 'hat', box: hb.expandByScalar(-0.01), at: hb.getCenter(new THREE.Vector3()) }); }
    const J = act.J, limbs = [];
    for (const s of ['L', 'R']) {
      limbs.push({ part: `${s === 'L' ? 'left' : 'right'} leg`, limb: true, a: W(J.hip[s]), b: W(J.ank[s]), r: 0.025 });
      limbs.push({ part: `${s === 'L' ? 'left' : 'right'} arm`, limb: true, a: W(J.S[s]), b: W(J.H[s]), r: 0.025 });
    }
    return { name: a.name, role: r, solid, limbs };
  };

  const seen = new Map();
  const report = (key, line) => { if (!seen.has(key)) { seen.set(key, line); found++; } };
  const fmt = (a) => a.map((x) => x.toFixed(2)).join(', ');

  w.shots.forEach((s, si) => {
    const place = w.places[s.place], o = s.o || new THREE.Vector3();
    const casts = [place.cast, ...(place.casts || [])].filter(Boolean);
    const actors = [...new Set(casts.flatMap((k) => k.roles))].map((r) => ({ name: r.name, g: r.actor.g, role: r, cast: casts.find((k) => k.roles.includes(r)) }));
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
        const foot = box.min.y; // (replaced below by the lowest vertex)
        // which part is lowest (so a finding says what to fix: the hat, the head, the body, an arm or a leg)
        // (measured on the vertices: the box of a tilted mesh pokes below its real surface, and a man lying on the floor
        // read as sunk into it)
        let low = null, lowY = Infinity;
        const pv = new THREE.Vector3();
        a.g.traverse((m) => { if (m.isMesh && visibleUp(m) && !m.userData?.hull && m.geometry?.attributes?.position) { const pos = m.geometry.attributes.position; for (let i = 0; i < pos.count; i += 1) { pv.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); if (pv.y < lowY) { lowY = pv.y; low = m; } } } });
        const act = a.role.actor, J = act.J, lowP = new THREE.Vector3(c3.x, lowY, c3.z);
        const near = (pts) => pts.some((q) => q.clone().applyMatrix4(a.g.matrixWorld).distanceTo(lowP) < 0.6); // (horizontal box centre: a loose test)
        const part = !low ? 'feet' : under(low, act.skin?.hat || {}) ? 'hat' : under(low, act.head) ? 'head' : low === act.skin?.torso ? 'body'
          : low.geometry?.type === 'CapsuleGeometry' ? 'feet' : low.geometry?.type === 'SphereGeometry' && low.scale.x > 0.03 && near([J.H.L, J.H.R]) ? 'hands' : 'arms or legs';
        const hit = firstHit(place.g, new THREE.Vector3(c3.x, lowY + 0.12, c3.z), down, 3, isActor);
        if (!hit) { report(`feet:${a.name}:none`, `FEET    shot ${si} t=${tt}  ${a.name}: nothing under the feet (at ${fmt([c3.x - o.x, foot - o.y, c3.z - o.z])})`); continue; }
        const gap = lowY - hit.point.y;
        if (gap > TOL) report(`feet:${a.name}:up`, `FEET    shot ${si} t=${tt}  ${a.name}: ${part} ${(gap * 100).toFixed(0)} cm above the surface (at ${fmt([c3.x - o.x, foot - o.y, c3.z - o.z])})`);
        if (gap < -TOL) report(`feet:${a.name}:down`, `FEET    shot ${si} t=${tt}  ${a.name}: ${part} ${(-gap * 100).toFixed(0)} cm into the surface (at ${fmt([c3.x - o.x, foot - o.y, c3.z - o.z])})`);
      }

      // LIMB / REACH / SEAT: people against the set (a limb crossing where the camera cannot see it, behind a tablecloth
      // or a podium, is not reported)
      const seenFromCamera = (p) => { const d = p.clone().sub(c.pos), len = d.length(); return !firstHit(place.g, c.pos, d.normalize(), Math.max(0.01, len - 0.04), isActor); };
      const where = (p) => fmt([p.x - o.x, p.y - o.y, p.z - o.z]);
      const what = (obj) => { let n = obj; while (n.parent && n.parent !== place.g && !n.name) n = n.parent; return n.name || `a ${obj.geometry?.type?.replace('Geometry', '').toLowerCase() || 'mesh'}`; };
      for (const a of actors) {
        const r = a.role;
        if (!visibleUp(a.g)) continue;
        const probe = a.cast.contact || (place._probe ??= makeContact(place.g));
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

      // ACTOR / TIGHT / HIDDEN: people against each other and against the camera
      const shapes = actors.filter((a) => visibleUp(a.g)).map((a) => personShapes(a));
      for (let i = 0; i < shapes.length; i++) for (let j = 0; j < shapes.length; j++) {
        if (i === j) continue;
        const A = shapes[i], B = shapes[j];
        if (A.role.touch?.includes(B.name) || B.role.touch?.includes(A.name)) continue;
        for (const pa of A.solid) for (const pb of [...B.solid, ...B.limbs]) {
          if (!pb.limb && i > j) continue; // (each solid-vs-solid pair once; solid-vs-limb both ways)
          const pen = overlap(pa, pb);
          if (pen > 0.02) { const k = [A.name, B.name].sort().join('+'); report(`actor:${k}`, `ACTOR   shot ${si} t=${tt}  ${A.name}'s ${pa.part} is inside ${B.name}'s ${pb.part} by ${(pen * 100).toFixed(0)} cm at ${where(pa.at)}: move one of them, or send the fall or walk another way`); }
        }
      }
      // TANGENT: a foot of one sits on the head of another in the picture (screen space, different depths)
      const scr = (p) => { const q = p.clone().project(camera); return { x: q.x * 0.5625, y: q.y, z: q.z, d: p.distanceTo(camera.position) }; };
      for (const A of shapes) for (const B of shapes) {
        if (A === B) continue;
        const h = A.solid[0], hc = scr(h.a);
        if (Math.abs(hc.x) > 0.6 || Math.abs(hc.y) > 1 || hc.z > 1) continue;
        const hr = (h.r / (Math.tan((camera.fov * Math.PI) / 360) * hc.d)) * 1.1; // the head's radius on screen (NDC y units)
        for (const leg of B.limbs.filter((l) => l.part.endsWith('leg'))) {
          const f = scr(leg.b);
          if (f.z > 1 || Math.abs(f.d - hc.d) < 0.4) continue;
          if (Math.hypot(f.x - hc.x, f.y - hc.y) < hr) report(`tangent:${si}:${A.name}:${B.name}`, `TANGENT shot ${si} t=${tt}  in the picture ${B.name}'s foot is on ${A.name}'s head (${Math.abs(f.d - hc.d).toFixed(1)} m apart in depth): move one of them, or the camera`);
        }
      }
      const fw = 2 * Math.tan((camera.fov * Math.PI) / 360) * (1080 / 1920); // the frame's width 1 m from the camera
      for (const A of shapes) {
        const h = A.solid[0], ndc = h.a.clone().project(camera);
        if (!(Math.abs(ndc.x) < 1 && Math.abs(ndc.y) < 1 && ndc.z < 1)) continue;
        const dist = h.a.distanceTo(camera.position), share = (2 * h.r) / (fw * dist);
        if (share > 0.45 && !s.tight) report(`tight:${si}:${A.name}`, `TIGHT   shot ${si} t=${tt}  ${A.name}'s head fills ${(share * 100).toFixed(0)}% of the frame's width (camera ${dist.toFixed(2)} m away, fov ${camera.fov.toFixed(0)}): pull back or widen (25-40% is a Ricks close-up)`);
        if (Math.abs(ndc.x) < 0.6 && Math.abs(ndc.y) < 0.7 && !s.foreground) {
          const d = h.a.clone().sub(camera.position), len = d.length();
          const home = A.role.actor.g.parent; // (the car a driver sits in, the boat a sailor stands in: their own frame is not a blocker)
          const hit = firstHit(place.g, camera.position, d.normalize(), Math.max(0.01, len - h.r - 0.02), (obj) => isActor(obj) || (home && home !== place.g && under(obj, home)));
          if (hit && hit.distance < len - 0.5) report(`hidden:${si}:${A.name}`, `HIDDEN  shot ${si} t=${tt}  ${A.name} (mid-frame) is hidden behind ${what(hit.object)} ${hit.distance.toFixed(2)} m from the camera, at ${where(hit.point)}`);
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
      // (s.subject: what the shot is about, when it is not a person: a car driving up to the lens does not block itself)
      const subj = [s.subject].flat().filter(Boolean);
      const blk = firstHit(place.g, c.pos.clone().addScaledVector(dir, 0.15), dir, Math.max(0.05, total * 0.85 - 0.35), (obj) => isActor(obj) || subj.some((x) => under(obj, x)));
      if (blk && !s.foreground && Math.abs(blk.distance + 0.15 - (c.focus ?? 1e9)) > 0.45) report(`block:${si}:${blk.object.uuid}`, `BLOCK   shot ${si} t=${tt}  something ${(blk.distance + 0.15).toFixed(2)} m from the camera hides the aim point (${total.toFixed(2)} m away) at ${fmt([blk.point.x - o.x, blk.point.y - o.y, blk.point.z - o.z])}`);
      // INSIDE: a ray straight up from the camera that hits a back face means the camera is inside a closed mesh
      // ZFIGHT: flat surfaces sharing a plane and overlapping (makeWorld has already separated what was built that way:
      // what is left is something the animation moves into another surface's plane)
      for (const z of findCoplanar(place.g)) report(`zfight:${z.a.uuid}:${z.b.uuid}`, `ZFIGHT  shot ${si} t=${tt}  two flat surfaces in one plane overlap (${(z.size[0] * 100).toFixed(0)} x ${(z.size[1] * 100).toFixed(0)} cm) at ${fmt(z.at.clone().sub(o).toArray())}: they will flicker; move one 1-3 mm in front`);

      ray.set(c.pos, new THREE.Vector3(0.01, 1, 0.013).normalize()); ray.near = 0; ray.far = 0.6; ray.firstHitOnly = false; // (judged face by face: every hit)
      const inside = intersectVisible(ray, place.g).find((h) => solid(h.object) && h.face && h.face.normal.clone().transformDirection(h.object.matrixWorld).y > 0.2 && h.object.material.side !== THREE.DoubleSide);
      if (inside) report(`inside:${si}:${inside.object.uuid}`, `INSIDE  shot ${si} t=${tt}  the camera is inside geometry at ${fmt([c.pos.x - o.x, c.pos.y - o.y, c.pos.z - o.z])}`);
    }
  });
  console.log(`${id}: ${w.shots.length} shots, sampled every ${every} s`);
  for (const line of seen.values()) console.log('  ' + line);
  console.log(found ? `${found} finding(s)` : 'no findings');
} finally {
  scene.done();
}
process.exit(found ? 1 : 0);
