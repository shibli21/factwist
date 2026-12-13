// The animation framework, part 3: contact. People touch the set instead of passing through it (2026-11-28).
//
// Before this, a pose was solved with no idea of what stood around the actor: a hand sent to a contract it could not
// reach stopped inside the desk, a hanging arm went through an armrest, the knee-less legs of a seated actor arced
// through the front of the seat, a man tapping a truck stood with his legs inside its wheel. Every place gets this for
// free: makeCast() makes one contact solver for its stage, and every role's pose passes through it after the timeline
// has worked it out (timeline.js, Role.update). Nothing to call in a place.
//
//   arms    if the upper arm or forearm crosses a surface, the elbow is tried on other sides first; if the arm still
//           crosses, the hand stops on the surface it meets (a hand on the desk top, on the armrest, against the truck)
//   seated  if a seated actor's legs cross the seat, a table or a step, the feet go forward (and only then up) to the
//           nearest place where the whole drawn leg is clear: worked out once per sit, not per frame
//   body    a standing or walking actor whose legs or body graze the set is nudged out sideways, smoothly, by the
//           overlap, at most MAX_PUSH. A bigger overlap, or a body inside something, is a staging mistake and is left
//           alone for spatialcheck.mjs to report (moving the chair or the path is the fix)
//
// The set is every visible, opaque mesh under the cast's stage that is not a person (userData.actor), not something a
// person holds or has held (userData.carried, set by cast.attach), not marked userData.noCollide, and not a big mesh
// (more than MAX_TRIS triangles: terrain is ground, and kit/actor/ground.js handles it). Tests are rays along the drawn
// limbs, so round things (wheels, armrests, cushions) count with their real shape.
//
// It is a pure function of t like everything else: the result depends only on the pose and on what is in the set at
// that moment. The once-per-sit and the standing-push results are kept, keyed by everything they depend on.
//
// Off: makeCast(stage, { contact: false }) for a whole cast, cast.add(..., { contact: false }) for one role, or a base
// cue with `contact: false` (ride, climbTo, fall: the actor is meant to be on or in the thing).
import * as THREE from 'three';
import { solveTwoBone, legArc, hipAt, hangTarget, restPose } from './core.js';

const MAX_TRIS = 6000;
const MAX_PUSH = 0.3; // the most a standing actor is nudged sideways out of the set (m)
const LIFT = 0.012; // a limb lying on a surface (a forearm on a desk, a thigh on a cushion) is not crossing it
const ray = new THREE.Raycaster();
const hits = [];
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), _n = new THREE.Vector3(), _o = new THREE.Vector3(), _p = new THREE.Vector3();
const _q = new THREE.Quaternion(), _sph = new THREE.Sphere();

const h3 = (v) => v.toArray().map((x) => x.toFixed(2)).join(',');
const triCount = (g) => (g.index ? g.index.count : g.attributes.position?.count || 0) / 3;
function solidKind(o) {
  if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return false;
  const u = o.userData || {};
  if (u.hull || u.noOcclude || u.noCollide || u.actor) return false;
  if ((o.renderOrder ?? 0) >= 2) return false; // labels, face patches
  const m = Array.isArray(o.material) ? o.material[0] : o.material;
  if (!m || m.transparent || m.visible === false || m.depthWrite === false || m.side === THREE.BackSide) return false;
  const g = o.geometry;
  if (!g?.attributes?.position || triCount(g) > MAX_TRIS) return false;
  if (!g.boundingSphere) g.computeBoundingSphere();
  if (!g.boundingBox) g.computeBoundingBox();
  return true;
}
// part of the set at this moment: shown, still under the stage, not a person or a carried thing
function live(o, stage) {
  for (let p = o; p; p = p.parent) {
    if (!p.visible) return false;
    const u = p.userData;
    if (u.actor || u.carried || u.noCollide) return false;
    if (p === stage) return true;
  }
  return false;
}

// is a world point inside a closed mesh? (its box first, then the parity of crossings along one ray, both faces)
const _l = new THREE.Vector3(), _t0 = new THREE.Vector3(), _t1 = new THREE.Vector3(), _t2 = new THREE.Vector3(), _hit = new THREE.Vector3(), _bx = new THREE.Box3();
const _inv = new THREE.Matrix4(), _pray = new THREE.Ray();
// three directions (up, down, sideways): an open shape (a tube, a ring wall, a bowl) lets at least one of them out
// through its open end with an even count, a closed one gives an odd count every way
const PDIRS = [[0.36, 0.86, 0.36], [-0.5, -0.8, 0.33], [0.85, 0.12, -0.51]].map((d) => new THREE.Vector3(...d).normalize());
function insideMesh(o, pw, shrink = 0.02) {
  _inv.copy(o.matrixWorld).invert();
  _l.copy(pw).applyMatrix4(_inv);
  _bx.copy(o.geometry.boundingBox).expandByScalar(-shrink / Math.max(1e-6, o.matrixWorld.getMaxScaleOnAxis()));
  if (_bx.isEmpty() || !_bx.containsPoint(_l)) return false;
  const pos = o.geometry.attributes.position, idx = o.geometry.index, n = idx ? idx.count : pos.count;
  for (const dir of PDIRS) {
    _pray.set(_l, dir);
    let k = 0;
    for (let i = 0; i < n; i += 3) {
      const a = idx ? idx.getX(i) : i, b = idx ? idx.getX(i + 1) : i + 1, c = idx ? idx.getX(i + 2) : i + 2;
      _t0.fromBufferAttribute(pos, a); _t1.fromBufferAttribute(pos, b); _t2.fromBufferAttribute(pos, c);
      if (_pray.intersectTriangle(_t0, _t1, _t2, false, _hit)) k++;
    }
    if (k % 2 === 0) return false;
  }
  return true;
}

export function makeContact(stage) {
  let all = null, frame = NaN;
  const set = [], near = [];
  const memo = new Map();
  function refresh(t) {
    if (t === frame) return;
    frame = t;
    if (!all) { all = []; stage.traverse((o) => { if (solidKind(o)) all.push(o); }); }
    stage.updateMatrixWorld(true);
    set.length = 0;
    for (const o of all) if (live(o, stage)) set.push(o);
  }
  // the meshes whose bounding sphere comes within R of a world point; also a signature of them for the memo
  function around(c, R) {
    near.length = 0;
    let sig = 0;
    for (const o of set) {
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); // (a geometry made or swapped after the set was gathered: 002 crashed, 2026-12-06)
      _sph.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
      if (_sph.center.distanceTo(c) < _sph.radius + R) {
        near.push(o);
        sig = (sig * 31 + o.id + Math.round(_sph.center.x * 100) * 7 + Math.round(_sph.center.y * 100) * 13 + Math.round(_sph.center.z * 100) * 17) % 2147483647;
      }
    }
    return sig;
  }
  // the first surface a world segment a -> b crosses (front faces only: a limb leaving a thing it starts in is fine)
  function cross(a, b, list = near) {
    _d.subVectors(b, a);
    const len = _d.length();
    if (len < 1e-5 || !list.length) return null;
    ray.set(a, _d.multiplyScalar(1 / len));
    ray.near = 0;
    ray.far = len;
    hits.length = 0;
    ray.intersectObjects(list, false, hits);
    return hits.length ? hits[0] : null;
  }
  const normalOf = (h, out) => (h.face ? out.copy(h.face.normal).transformDirection(h.object.matrixWorld) : out.set(0, 1, 0));

  // ---- the three solvers ----------------------------------------------------------------------------------------
  // how far to push a standing actor (stage space [dx, dz]) out of what its legs and body overlap
  function pushOut(role, g) {
    const spec = role.spec, L = spec.legLen, th = spec.torso?.h ?? L * 0.7, tr = spec.torso ? spec.torso.r * 0.92 : L * 0.3;
    const lr = spec.stance + 0.06 * L;
    const levels = [[0.22 * L, lr], [0.62 * L, lr], [spec.hipY + 0.3 * th, tr], [spec.hipY + 0.68 * th, tr * 0.85]];
    g.getWorldQuaternion(_q);
    let px = 0, nx = 0, pz = 0, nz = 0;
    for (const [y, r] of levels) {
      _o.set(0, y, 0);
      g.localToWorld(_o);
      // (an axis inside something, an actor who walked into a truck, is not pushed: which way is out is a staging
      // question, and spatialcheck.mjs reports it as INSIDE)
      for (let k = 0; k < 12; k++) {
        const ang = (k / 12) * Math.PI * 2;
        _a.set(Math.sin(ang), 0, Math.cos(ang)).applyQuaternion(_q);
        _b.copy(_o).addScaledVector(_a, r);
        const h = cross(_o, _b);
        if (!h) continue;
        const depth = r - h.distance;
        const dx = -_a.x * depth, dz = -_a.z * depth;
        px = Math.max(px, dx); nx = Math.min(nx, dx); pz = Math.max(pz, dz); nz = Math.min(nz, dz);
      }
    }
    let dx = px + nx, dz = pz + nz;
    const m = Math.hypot(dx, dz);
    if (m < 0.004) return null;
    if (m > MAX_PUSH * 1.5) return null; // a big overlap is a staging mistake, not a nudge: leave it to spatialcheck
    if (m > MAX_PUSH) { dx *= MAX_PUSH / m; dz *= MAX_PUSH / m; }
    // world -> stage: a direction, so only the stage's turn matters
    stage.getWorldQuaternion(_q).invert();
    _a.set(dx, 0, dz).applyQuaternion(_q);
    return [_a.x, _a.z];
  }

  // the drawn leg of side s for a hip socket and a sole target, in the actor's space -> pts (world), true if clear
  const PTS = Array.from({ length: 9 }, () => new THREE.Vector3());
  const _hip = new THREE.Vector3(), _sole = new THREE.Vector3(), _kn = new THREE.Vector3(), _an = new THREE.Vector3(), _bow = new THREE.Vector3();
  function legClear(role, g, hip, sole, bow) {
    const spec = role.spec, L = spec.legLen;
    _sole.set(sole[0], sole[1] + spec.ankle, sole[2]);
    _bow.set(bow[0], bow[1], bow[2]);
    solveTwoBone(hip, _sole, L / 2, L / 2, _bow, _kn, _an);
    let pts;
    if (spec.kneeless) { pts = PTS.slice(0, (spec.legN || 7) + 1); legArc(hip, _an, _bow, L, pts); }
    else { pts = PTS.slice(0, 3); pts[0].copy(hip); pts[1].copy(_kn); pts[2].copy(_an); }
    let bad = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      _a.copy(pts[i]); _a.y += LIFT; g.localToWorld(_a);
      _b.copy(pts[i + 1]); _b.y += LIFT; g.localToWorld(_b);
      if (cross(_a, _b)) bad++;
    }
    return bad;
  }
  // seated: [dz, lift] to add to each foot so the drawn legs clear the seat and whatever is in front of it
  const CANDS = (() => {
    const c = [];
    for (let i = 0; i <= 15; i++) for (let j = 0; j <= 10; j++) c.push([i * 0.04, j * 0.07, i * 0.04 + j * 0.07 * 1.8]);
    return c.sort((a, b) => a[2] - b[2]);
  })();
  function seatLegs(role, cue, P, g) {
    const spec = role.spec, L = spec.legLen;
    const Q = restPose(spec);
    cue.pose(1e3, Q, role); // the sit itself: no breath, no gesture laid over it
    const out = { hip: 0 };
    // the seat of the trousers on the seat: snap to the surface under the pelvis when it is within 10 cm of where the
    // sit put it (a cushion 3 cm higher than the `seat` number, a chair a little lower)
    _p.set(Q.shift[0], spec.hipY + Q.hip, Q.shift[1]);
    g.localToWorld(_p);
    _a.copy(_p); _a.y += 0.15;
    const h = cross(_a, _b.copy(_p).add(_d.set(0, -0.35, 0)));
    if (h) {
      const off = h.point.y - _p.y;
      if (Math.abs(off) > 0.004 && Math.abs(off) < 0.1) { out.hip = off; Q.hip += off; }
    }
    for (const s of ['L', 'R']) {
      hipAt(spec, Q, s, _hip);
      const f = P['foot' + s], bow = P['bow' + s];
      if (!legClear(role, g, _hip, f, bow)) continue;
      let best = null, bestBad = Infinity;
      for (const [dz, lift] of CANDS) {
        const bad = legClear(role, g, _hip, [f[0], f[1] + lift * L, f[2] + dz * L], bow);
        if (bad === 0) { best = [dz * L, lift * L]; break; }
        if (bad < bestBad) { bestBad = bad; best = [dz * L, lift * L]; }
      }
      if (best) out[s] = best;
    }
    return out;
  }

  // arms: the elbow goes elsewhere, or the hand stops on the surface. Returns true if the pose was changed.
  const POLES = (sx) => [[sx, -0.4, -0.6], [sx, 0, 0], [sx, -1, 0], [sx * 0.5, -0.5, -1], [sx, 0.6, -0.3], [sx * 0.2, -1, -0.5], [sx, -0.3, 0.8], [sx, 1, 0], [sx * 0.6, 1, -0.5], [sx * 0.3, 0.8, 0.6]];
  const _S = new THREE.Vector3(), _E = new THREE.Vector3(), _H = new THREE.Vector3(), _T = new THREE.Vector3(), _pl = new THREE.Vector3();
  function armHit(g, S, E, H) {
    _a.copy(S); _a.y += LIFT; g.localToWorld(_a);
    _b.copy(E); _b.y += LIFT; g.localToWorld(_b);
    const h1 = cross(_a, _b);
    if (h1) return { h: h1, upper: true };
    _a.copy(H); _a.y += LIFT; g.localToWorld(_a);
    const h2 = cross(_b, _a);
    return h2 ? { h: h2, upper: false, k: h2.distance / Math.max(1e-6, _b.distanceTo(_a)) } : null;
  }
  // the core swings an elbow that lands inside the belly outward (core.js setPose); a candidate that would be swung is
  // not the candidate that gets drawn, so it does not count
  const _bm = new THREE.Matrix4(), _be = new THREE.Euler(0, 0, 0, 'YXZ'), _bq = new THREE.Quaternion(), _one = new THREE.Vector3(1, 1, 1);
  function elbowInBelly(spec, P, E) {
    if (!spec.torso) return false;
    _be.set(P.pitch, P.twist, -P.roll);
    _bm.compose(_a.set(P.shift[0], spec.hipY + P.hip, P.shift[1]), _bq.setFromEuler(_be), _one).invert();
    _b.copy(E).applyMatrix4(_bm);
    return _b.y > -0.02 && _b.y < spec.torso.h + 0.02 && Math.hypot(_b.x, _b.z) < spec.torso.r + 0.02;
  }
  function arms(role, P, g) {
    const spec = role.spec, J = role.actor.J, handR = spec.handR ?? spec.armLo * 0.12;
    let changed = false;
    for (const s of ['L', 'R']) {
      const first = armHit(g, J.S[s], J.E[s], J.H[s]);
      if (!first) continue;
      if (globalThis.FACTWIST_CONTACT_DEBUG) { const o = first.h.object, b = o.geometry.boundingBox.getSize(new THREE.Vector3()); console.log(`contact: arm ${role.name}${s} ${first.upper ? 'upper' : 'fore k=' + first.k.toFixed(2)} hits ${o.geometry.type} ${b.toArray().map((v) => v.toFixed(2))} at ${h3(first.h.point)} parent ${o.parent?.type}`); }
      const sx = s === 'L' ? 1 : -1;
      const tgt = P['hand' + s] || hangTarget(spec, P, s);
      _T.set(tgt[0], tgt[1], tgt[2]);
      // 0. a hand sent under an overhang (the lap under a desk top, a hand on its way up onto a table) goes over it:
      // onto the top of the surface just above it
      if (P['hand' + s]) {
        _a.copy(_T); _a.y += LIFT; g.localToWorld(_a);
        const up = cross(_a, _b.copy(_a).add(_d.set(0, 0.3, 0)));
        const inMesh = !up && near.find((m) => insideMesh(m, _a, 0.004)); // (sent into the thing itself: onto its top)
        if (up || inMesh) {
          const floorY = up ? up.point.y : _a.y;
          _o.copy(_a); _o.y = floorY + 0.32;
          const top = cross(_o, _b.copy(_o).add(_d.set(0, -0.34, 0)));
          if (top && top.point.y > floorY - 1e-4) {
            _p.copy(top.point); _p.y += handR * 0.9;
            g.worldToLocal(_p);
            _T.y = _p.y; _T.x = _p.x; _T.z = _p.z;
            P['hand' + s] = [_T.x, _T.y, _T.z];
            for (const pole of [P['pole' + s], ...POLES(sx)]) {
              _pl.set(pole[0], pole[1], pole[2]);
              solveTwoBone(J.S[s], _T, spec.armUp, spec.armLo, _pl, _E, _H);
              if (!elbowInBelly(spec, P, _E) && !armHit(g, J.S[s], _E, _H)) { P['pole' + s] = pole; changed = true; break; }
            }
            if (changed && P['hand' + s][1] === _T.y) { role.actor.setPose(P); g.updateMatrixWorld(true); if (!armHit(g, J.S[s], J.E[s], J.H[s])) continue; }
          }
        }
      }
      // 1. the elbow on another side, the hand where it was sent (unless the hand itself is what goes in)
      let fixed = false;
      if (first.upper || first.k < 0.6) {
        for (const pole of POLES(sx)) {
          _pl.set(pole[0], pole[1], pole[2]);
          solveTwoBone(J.S[s], _T, spec.armUp, spec.armLo, _pl, _E, _H);
          if (globalThis.FACTWIST_CONTACT_DEBUG === role.name + s) { const hh = armHit(g, J.S[s], _E, _H); console.log(`   pole ${pole} belly=${elbowInBelly(spec, P, _E)} hit=${hh ? hh.h.object.geometry.type + ' ' + h3(hh.h.point) + (hh.upper ? ' upper' : ' fore') : 'none'} E=${h3(_E)} H=${h3(_H)} T=${h3(_T)} S=${h3(J.S[s])}`); }
          if (!elbowInBelly(spec, P, _E) && !armHit(g, J.S[s], _E, _H)) { P['pole' + s] = pole; fixed = true; break; }
        }
      }
      // 2. the hand stops on the surface the arm meets first (with the elbow side that then crosses nothing)
      if (!fixed) {
        const h = first.h;
        normalOf(h, _n);
        _p.copy(h.point).addScaledVector(_n, handR + 0.006);
        g.worldToLocal(_p);
        _p.y -= LIFT;
        P['hand' + s] = [_p.x, _p.y, _p.z];
        for (const pole of [P['pole' + s], ...POLES(sx)]) {
          _pl.set(pole[0], pole[1], pole[2]);
          solveTwoBone(J.S[s], _p, spec.armUp, spec.armLo, _pl, _E, _H);
          if (!elbowInBelly(spec, P, _E) && !armHit(g, J.S[s], _E, _H)) { P['pole' + s] = pole; break; }
        }
      }
      changed = true;
    }
    return changed;
  }

  // ---- the pass every role's pose goes through (timeline.js) ---------------------------------------------------------
  // P has been set on the actor already. Returns the pose to use (P itself, changed in place, or a new one).
  function resolve(role, P, t) {
    const cur = role.baseAt(t)[0];
    if (cur && cur.contact === false) return P;
    refresh(t);
    const g = role.actor.g;
    g.updateMatrixWorld(true);
    _o.set(0, role.spec.hipY, 0);
    g.localToWorld(_o);
    const sig = around(_o, role.spec.height ?? role.spec.legLen * 3);
    if (!near.length) return P;
    const intent = { L: P.touchL > 0.97 && P.handL ? [...P.handL] : null, R: P.touchR > 0.97 && P.handR ? [...P.handR] : null }; // (set by the actions that touch something)
    let changed = false;
    // body: standing and walking only, on the stage itself (not inside a vehicle)
    const standing = !P.seated && (!cur || cur.solid) && g.parent === stage;
    if (standing) {
      const key = `p|${role.name}|${g.position.x}|${g.position.z}|${g.rotation.y}|${sig}`;
      let push = memo.get(key);
      if (push === undefined) {
        push = pushOut(role, g);
        if (push) { // one more pass from the pushed place, for what the first push moved it into
          g.position.x += push[0]; g.position.z += push[1]; g.updateMatrixWorld(true);
          const more = pushOut(role, g);
          g.position.x -= push[0]; g.position.z -= push[1]; g.updateMatrixWorld(true);
          if (more) { push[0] += more[0]; push[1] += more[1]; }
          const m2 = Math.hypot(push[0], push[1]);
          if (m2 > MAX_PUSH) { push[0] *= MAX_PUSH / m2; push[1] *= MAX_PUSH / m2; }
        }
        memo.set(key, push);
        if (push && globalThis.FACTWIST_CONTACT_DEBUG) console.log(`contact: push ${role.name} t=${t.toFixed(2)} by ${push.map((v) => v.toFixed(2))}`);
      }
      if (push) {
        P = role.poseAt(t, push);
        role.actor.setPose(P);
        g.updateMatrixWorld(true);
        changed = true;
      }
    }
    // seated legs: once per sit cue and set
    if (P.seated && cur && g.parent === stage) {
      const key = `s|${role.name}|${cur.t0}|${g.position.x}|${g.position.z}|${g.rotation.y}|${P.footL}|${P.footR}|${sig}`;
      let fix = memo.get(key);
      if (fix === undefined) { fix = seatLegs(role, cur, P, g); memo.set(key, fix); }
      if (fix.hip) { P.hip += fix.hip; changed = true; }
      for (const s of ['L', 'R']) {
        const d = fix[s];
        if (!d) continue;
        const f = P['foot' + s];
        P['foot' + s] = [f[0], f[1] + d[1], f[2] + d[0]];
        changed = true;
      }
      if (changed) role.actor.setPose(P);
    }
    if (arms(role, P, g)) { changed = true; role.actor.setPose(P); }
    if (memo.size > 50000) memo.clear();
    role._intent = intent;
    return P;
  }

  // ---- for spatialcheck.mjs: what still crosses the set after the solve --------------------------------------------
  function probe(role, t) {
    const cur = role.baseAt(t)[0];
    if (cur && cur.contact === false) return [];
    refresh(t);
    const g = role.actor.g, J = role.actor.J, spec = role.spec, out = [];
    g.updateMatrixWorld(true);
    _o.set(0, spec.hipY, 0);
    g.localToWorld(_o);
    around(_o, spec.height ?? spec.legLen * 3);
    if (!near.length) return out;
    const segs = [];
    for (const s of ['L', 'R']) {
      segs.push(['arm' + s, J.S[s], J.E[s]], ['arm' + s, J.E[s], J.H[s]]);
      if (spec.kneeless) {
        const pts = legArc(J.hip[s], J.ank[s], J.bow[s], spec.legLen, Array.from({ length: (spec.legN || 7) + 1 }, () => new THREE.Vector3()));
        for (let i = 0; i < pts.length - 1; i++) segs.push(['leg' + s, pts[i], pts[i + 1]]);
      } else segs.push(['leg' + s, J.hip[s], J.knee[s]], ['leg' + s, J.knee[s], J.ank[s]]);
    }
    // the body inside something (walked into a truck, stands in a desk)
    for (const [y, nm] of [[spec.legLen * 0.4, 'legs'], [spec.hipY + (spec.torso?.h ?? spec.legLen * 0.7) * 0.4, 'body']]) {
      _a.set(0, y, 0);
      g.localToWorld(_a);
      const m = near.find((x) => insideMesh(x, _a, 0.03));
      if (m) { out.push({ limb: 'inside', part: nm, point: _a.clone(), object: m }); break; }
    }
    const seen = new Set();
    for (const [limb, p0, p1] of segs) {
      if (seen.has(limb)) continue;
      _a.copy(p0); _a.y += LIFT; g.localToWorld(_a);
      _b.copy(p1); _b.y += LIFT; g.localToWorld(_b);
      const h = cross(_a, _b);
      if (h) {
        seen.add(limb);
        const back = cross(_b, _a); // where it comes out again
        out.push({ limb, point: h.point.clone(), exit: back ? back.point.clone() : null, object: h.object });
      }
    }
    // a hand sent somewhere it does not get to (out of reach, or stopped on a surface on the way)
    for (const s of ['L', 'R']) {
      const want = role._intent?.[s];
      if (!want) continue;
      const miss = J.H[s].distanceTo(_a.set(want[0], want[1], want[2]));
      if (miss > 0.06) out.push({ limb: 'reach' + s, miss, point: g.localToWorld(_b.copy(J.H[s])).clone() });
    }
    return out;
  }

  return { resolve, probe, get set() { return set; } };
}
