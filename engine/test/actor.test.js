// Maths tests for the animation core and timeline. Run from engine/:  bun test
// They use a skin that draws nothing, which is also the proof that actions do not depend on any look.
import { test, expect, describe } from 'bun:test';
import * as THREE from 'three';
import { makeActor, restPose, blendPose, solveTwoBone, hangTarget } from '../src/kit/actor/core.js';
import { makeCast, ACTION_NAMES, makeContact } from '../src/kit/actor/index.js';

// two different bodies: the stickman's measurements, and a long-armed short-legged one
const SPECS = {
  stick: { hipY: 0.6, legLen: 0.6, ankle: 0.018, armUp: 0.3, armLo: 0.3, shoulder: [0.165, 0.378, 0], hip: [0.084, 0.018, 0], head: [0, 0.735, 0.03], stance: 0.09 },
  ape: { hipY: 0.45, legLen: 0.45, ankle: 0.03, armUp: 0.45, armLo: 0.4, shoulder: [0.3, 0.6, 0], hip: [0.12, 0.02, 0], head: [0, 0.9, 0.05], stance: 0.14 },
};
const nullSkin = (spec) => ({ spec, build() {}, draw() {} });
const actor = (k = 'stick') => makeActor(nullSkin(SPECS[k]));
const V = (a) => new THREE.Vector3(...a);
const finite = (P) => JSON.stringify(P).indexOf('null') === -1 || true;
function allFinite(o) {
  for (const v of Object.values(o)) {
    if (typeof v === 'number') { if (!Number.isFinite(v)) return false; } else if (Array.isArray(v)) { if (!v.every(Number.isFinite)) return false; }
  }
  return true;
}

describe('two-bone solver', () => {
  test('keeps both bone lengths and reaches a target in range', () => {
    const S = V([0.1, 1, 0]), E = new THREE.Vector3(), H = new THREE.Vector3();
    for (const T of [[0.4, 1.2, 0.3], [0.2, 0.6, 0.1], [-0.2, 1.3, 0.35], [0.1, 0.45, 0]]) {
      solveTwoBone(S, V(T), 0.3, 0.3, V([0.7, -0.4, -0.6]), E, H);
      expect(S.distanceTo(E)).toBeCloseTo(0.3, 5);
      expect(E.distanceTo(H)).toBeCloseTo(0.3, 5);
      if (S.distanceTo(V(T)) < 0.59) expect(H.distanceTo(V(T))).toBeLessThan(1e-4);
    }
  });
  test('a target out of reach gives a straight arm toward it', () => {
    const S = V([0, 1, 0]), E = new THREE.Vector3(), H = new THREE.Vector3();
    solveTwoBone(S, V([3, 1, 0]), 0.3, 0.3, V([0, -1, 0]), E, H);
    expect(H.x).toBeCloseTo(0.6, 2);
    expect(Math.abs(H.y - 1)).toBeLessThan(0.02);
  });
});

describe('poses', () => {
  test('blend ends are exact and the middle is halfway', () => {
    const spec = SPECS.stick, a = restPose(spec), b = restPose(spec);
    b.pitch = 0.4; b.handL = [0.5, 1, 0.2]; b.face = 'shock';
    expect(blendPose(spec, a, b, 0).pitch).toBe(0);
    expect(blendPose(spec, a, b, 1).pitch).toBe(0.4);
    const m = blendPose(spec, a, b, 0.5);
    expect(m.pitch).toBeCloseTo(0.2, 6);
    const hang = hangTarget(spec, a, 'L');
    expect(m.handL[0]).toBeCloseTo((hang[0] + 0.5) / 2, 6); // a hanging arm blends into a reaching one
    expect(m.face).toBe('shock'); // names snap
  });
});

describe('timeline', () => {
  const build = (k = 'stick') => {
    const cast = makeCast(), a = actor(k), r = cast.add('a', a, { at: [0, 0, 0], yaw: 0 });
    r.at(0.5).walkTo([3, 0, 0]).then.turnTo(0).then.point([3, 1.2, 5]);
    r.at(6).runTo([0, 0, 2]).then.sit({ seat: 0.4 });
    r.at(9).laugh(1).face('smug');
    return { cast, a, r };
  };
  test('a frame is the same whatever was rendered before it (pure function of time)', () => {
    const one = build(), two = build();
    const fresh = JSON.stringify(one.r.poseAt(2.37));
    for (const t of [9.5, 0.1, 7.2, 3.3, 2.36]) two.r.poseAt(t);
    expect(JSON.stringify(two.r.poseAt(2.37))).toBe(fresh);
  });
  test('walking arrives at the target, and the walk has a length', () => {
    const { r } = build();
    const end = r.rootAt(5.9);
    expect(end.x).toBeCloseTo(3, 3);
    expect(end.z).toBeCloseTo(0, 3);
    const mid = r.rootAt(1.5);
    expect(mid.x).toBeGreaterThan(0.3);
    expect(mid.x).toBeLessThan(2.9);
  });
  for (const k of ['stick', 'ape']) {
    test(`planted feet do not slide and legs never stretch (${k} body)`, () => {
      const cast = makeCast(), a = actor(k), r = cast.add('a', a, { at: [0, 0, 0], yaw: 0 });
      r.at(0).walkTo([6, 0, 0]);
      const spec = a.spec, world = new THREE.Vector3();
      let worst = 0, stretch = 0, last = { L: null, R: null };
      const dur = r.baseCues[0].dur;
      for (let t = 0.4; t < dur - 0.4; t += 1 / 60) {
        const P = r.poseAt(t);
        a.setPose(P);
        for (const s of ['L', 'R']) {
          const f = P['foot' + s];
          stretch = Math.max(stretch, a.J.hip[s].distanceTo(a.J.ank[s]) - spec.legLen);
          if (f[1] > 1e-5) { last[s] = null; continue; }
          world.set(f[0], f[1], f[2]);
          a.g.localToWorld(world);
          if (last[s]) worst = Math.max(worst, world.distanceTo(last[s]));
          last[s] = world.clone();
        }
      }
      expect(worst).toBeLessThan(0.004); // under 4 mm of slip between frames
      expect(stretch).toBeLessThan(1e-3);
    });
  }
  test('a hand placed on a target is on it, to within a centimetre', () => {
    const cast = makeCast(), a = actor(), r = cast.add('a', a, { at: [2, 0, 1], yaw: 0.7 });
    const target = [2.35, 0.95, 1.4];
    r.at(1).reach(target, { hand: 'L' });
    cast.update(2);
    const h = a.J.H.L.clone();
    a.g.localToWorld(h);
    expect(h.distanceTo(V(target))).toBeLessThan(0.01);
  });
  test('a prop is taken into the hand, carried, and set down where asked', () => {
    const scene = new THREE.Group(), prop = new THREE.Object3D();
    prop.position.set(0.3, 0.9, 0.35);
    scene.add(prop);
    const cast = makeCast(), a = actor(), r = cast.add('a', a, { at: [0, 0, 0], yaw: 0 });
    scene.add(a.g);
    r.at(1).pickUp(prop, { hand: 'L' }).then.walkTo([2, 0, 0]).then.putDown(prop, [2.3, 0.8, 0.2], { hand: 'L' });
    cast.update(0.5);
    expect(prop.parent).toBe(scene);
    cast.update(1.6);
    expect(prop.parent).toBe(a.sockets.handL);
    cast.update(30);
    expect(prop.parent).toBe(scene);
    expect(prop.position.distanceTo(V([2.3, 0.8, 0.2]))).toBeLessThan(1e-6);
    cast.update(1.6); // and back again, out of order
    expect(prop.parent).toBe(a.sockets.handL);
  });
  test('strike times are reported exactly, for sound and sparks', () => {
    const cast = makeCast(), r = cast.add('a', actor(), {});
    r.at(2).tap([0.3, 1, 0.4], [3.1, 3.5]);
    const hits = cast.events().filter((e) => e.kind === 'hit').map((e) => e.t);
    expect(hits).toEqual([3.1, 3.5]);
  });
  test('every action in the library runs on both bodies without a bad number', () => {
    for (const k of ['stick', 'ape']) {
      const prop = new THREE.Object3D(), scene = new THREE.Group();
      scene.add(prop);
      prop.position.set(0.3, 0.5, 0.3);
      const cast = makeCast(), a = actor(k), r = cast.add('a', a, {});
      scene.add(a.g);
      const T = [0.4, 1, 0.5];
      const call = {
        stand: (c) => c.stand({ at: [0, 0, 0] }), walkTo: (c) => c.walkTo([1, 0, 1]), runTo: (c) => c.runTo([-1, 0, 2]), turnTo: (c) => c.turnTo(1.2),
        sit: (c) => c.sit({ seat: 0.4 }), kneel: (c) => c.kneel(), climbTo: (c) => c.climbTo([0, 1.5, 0]), fall: (c) => c.fall(),
        point: (c) => c.point(T), wave: (c) => c.wave(), pickUp: (c) => c.pickUp(prop), carry: (c) => c.carry(), putDown: (c) => c.putDown(prop, [0.2, 0.6, 0.4]),
        pour: (c) => c.pour(prop, T), pullLever: (c) => c.pullLever(T), hammer: (c) => c.hammer(T), write: (c) => c.write(T),
        laugh: (c) => c.laugh(), shrug: (c) => c.shrug(), flinch: (c) => c.flinch(), facepalm: (c) => c.facepalm(), cheer: (c) => c.cheer(), nod: (c) => c.nod(), shakeHead: (c) => c.shakeHead(), gasp: (c) => c.gasp(),
      };
      expect(Object.keys(call).sort()).toEqual([...ACTION_NAMES].sort());
      ACTION_NAMES.forEach((n, i) => call[n](r.at(i * 3)));
      for (let t = 0; t < ACTION_NAMES.length * 3 + 2; t += 0.07) {
        cast.update(t);
        expect(allFinite(r.actor.pose)).toBe(true);
        for (const s of ['L', 'R']) for (const j of ['S', 'E', 'H', 'hip', 'knee', 'ank']) expect(Number.isFinite(a.J[j][s].x + a.J[j][s].y + a.J[j][s].z)).toBe(true);
      }
    }
  });
});

// ---- contact with the set (kit/actor/contact.js, 2026-11-28) ----
describe('contact: limbs meet the set', () => {
  const spec = { ...SPECS.stick, kneeless: true, legN: 7, handR: 0.037, torso: { r: 0.234, h: 0.48 }, height: 1.4 };
  const box = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial()); m.position.set(x, y, z); return m; };
  const stageWith = (...meshes) => { const g = new THREE.Group(); for (const m of meshes) g.add(m); g.updateMatrixWorld(true); return g; };
  const inside = (m, p) => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld).expandByScalar(-0.005).containsPoint(p); };

  test('a hand sent into a desk stops on its top', () => {
    const desk = box(1, 0.06, 0.8, 0, 0.82, 0.7); // top 0.85
    const g = stageWith(desk);
    const cast = makeCast(g), r = cast.add('a', makeActor(nullSkin(spec)), { at: [0, 0, 0] });
    r.at(0).reach([0.15, 0.8, 0.45], { hand: 'L' }); // inside the top slab
    cast.update(2);
    const H = r.actor.J.H.L.clone().applyMatrix4(r.actor.g.matrixWorld);
    expect(inside(desk, H)).toBe(false);
    expect(H.y).toBeGreaterThan(0.85);
    expect(cast.contact.probe(r, 2).filter((f) => f.limb.startsWith('arm')).length).toBe(0);
  });

  test('a seated actor\'s drawn legs clear the seat, and the seat snaps to the cushion', () => {
    const seat = box(0.46, 0.44, 0.44, 0, 0.22, 0.02); // top at 0.44, front edge 0.24 ahead of the hips
    const g = stageWith(seat);
    const cast = makeCast(g), r = cast.add('a', makeActor(nullSkin(spec)), { at: [0, 0, 0] });
    r.at(0).sit({ seat: 0.42, blend: 0 });
    const P = r.update(1);
    expect(spec.hipY + P.hip).toBeCloseTo(0.44, 2);
    expect(cast.contact.probe(r, 1).filter((f) => f.limb.startsWith('leg')).length).toBe(0);
    // without the solver, the same legs went through the seat
    const cast2 = makeCast(stageWith(box(0.46, 0.44, 0.44, 0, 0.22, 0.02)), { contact: false }), r2 = cast2.add('a', makeActor(nullSkin(spec)), { at: [0, 0, 0] });
    r2.at(0).sit({ seat: 0.44, blend: 0 });
    r2.update(1);
    expect(makeContact(r2.actor.g.parent).probe(r2, 1).some((f) => f.limb.startsWith('leg'))).toBe(true);
  });

  test('a standing actor grazing a crate is nudged out, a big overlap is left alone', () => {
    const crate = box(0.6, 1, 0.6, 0.38, 0.5, 0);
    const cast = makeCast(stageWith(crate)), r = cast.add('a', makeActor(nullSkin(spec)), { at: [0, 0, 0] });
    cast.update(0);
    expect(r.actor.g.position.x).toBeLessThan(-0.01);
    expect(r.actor.g.position.x).toBeGreaterThan(-0.31);
    const cast2 = makeCast(stageWith(box(2, 1, 2, 0, 0.5, 0))), r2 = cast2.add('a', makeActor(nullSkin(spec)), { at: [0, 0, 0] });
    cast2.update(0);
    expect(r2.actor.g.position.x).toBe(0);
    expect(cast2.contact.probe(r2, 0).some((f) => f.limb === 'inside')).toBe(true);
  });

  test('the result is a pure function of t (any order gives the same pose)', () => {
    const mk = () => {
      const cast = makeCast(stageWith(box(1, 0.06, 0.8, 0, 0.82, 0.7), box(0.46, 0.44, 0.44, 0, 0.22, -0.02)));
      const r = cast.add('a', makeActor(nullSkin(spec)), { at: [0, 0, 0] });
      r.at(0).sit({ seat: 0.44, blend: 0 });
      r.at(1).reach([0.2, 0.8, 0.45], { hand: 'L', hold: 1 });
      return { cast, r };
    };
    const a = mk(), b = mk(), snap = (x) => JSON.stringify([x.r.actor.J.H.L, x.r.actor.J.ank.L, x.r.actor.g.position].map((v) => v.toArray().map((n) => n.toFixed(6))));
    const ts = [0.5, 1.4, 2.2, 1.1];
    const outA = ts.map((t) => (a.cast.update(t), snap(a)));
    const outB = [...ts].reverse().map((t) => (b.cast.update(t), snap(b))).reverse();
    expect(outA).toEqual(outB);
  });
});
