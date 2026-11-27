// Tests for ground contact (item 1) and baked rigid-body physics (item 3). Run from engine/:  bun test
import { test, expect, describe, beforeAll } from 'bun:test';
import * as THREE from 'three';
import { makeActor, restPose } from '../src/kit/actor/core.js';
import { makeCast, GRIP, groundMax, rampGround, stairsGround, boxGround, groundFromMeshes } from '../src/kit/actor/index.js';
import { initPhysics, bakePhysics } from '../src/kit/physics/index.js';

const STICK_SPEC = { hipY: 0.6, legLen: 0.6, ankle: 0.018, armUp: 0.3, armLo: 0.3, shoulder: [0.165, 0.378, 0], hip: [0.084, 0.018, 0], head: [0, 0.735, 0.03], stance: 0.09 };
const nullActor = () => makeActor({ spec: STICK_SPEC, build() {}, draw() {} });

describe('ground contact', () => {
  test('actor walking up a ramp plants both feet on the slope and never stretches legs', () => {
    const ramp = rampGround({ x0: 1, z0: 0, x1: 4, z1: 0, y0: 0, y1: 0.9, halfWidth: 1.2 });
    const deck = boxGround({ x: 5.5, z: 0, w: 3, d: 2.4, top: 0.9 });
    const ground = groundMax(() => 0, ramp, deck);

    const cast = makeCast(null, { ground });
    const a = nullActor();
    const r = cast.add('walker', a, { at: [0, 0, 0], yaw: Math.PI / 2 });
    r.at(0).walkTo([5, 0, 0]);

    const dur = r.baseCues[0].dur;
    const world = new THREE.Vector3();
    let maxStretch = 0;
    let maxFootErr = 0;
    let rampSamples = 0;

    for (let t = 0; t <= dur + 0.2; t += 1 / 30) {
      const P = r.poseAt(t);
      a.setPose(P);
      a.g.updateMatrixWorld(true);
      const root = r.rootAt(t);
      expect(root.y).toBeCloseTo(ground(root.x, root.z), 5);
      if (root.x > 1.3 && root.x < 3.7) rampSamples++;

      for (const s of ['L', 'R']) {
        maxStretch = Math.max(maxStretch, a.J.hip[s].distanceTo(a.J.ank[s]) - STICK_SPEC.legLen);
        const f = P['foot' + s];
        world.set(f[0], f[1], f[2]);
        a.g.localToWorld(world);
        const gy = ground(world.x, world.z);
        // foot sole should never sink below ground (within 1mm)
        expect(world.y).toBeGreaterThanOrEqual(gy - 0.002);
        // when standing after arrival, both feet rest exactly on the deck
        if (t > dur + 0.05) maxFootErr = Math.max(maxFootErr, Math.abs(world.y - gy));
      }
    }
    expect(rampSamples).toBeGreaterThan(10);
    expect(maxStretch).toBeLessThan(1e-3);
    expect(maxFootErr).toBeLessThan(1e-3);
    expect(r.rootAt(dur + 0.2).y).toBeCloseTo(0.9, 4);
  });

  test('stairsGround steps monotonically and stepEvents carry ground heights', () => {
    const ground = groundMax(() => 0, stairsGround({ x0: 0, z0: 0, x1: 2, z1: 0, y0: 0, y1: 0.8, steps: 4, halfWidth: 1 }));
    expect(ground(0.1, 0)).toBeCloseTo(0.2, 5);
    expect(ground(0.6, 0)).toBeCloseTo(0.4, 5);
    expect(ground(1.1, 0)).toBeCloseTo(0.6, 5);
    expect(ground(1.9, 0)).toBeCloseTo(0.8, 5);

    const cast = makeCast(null, { ground });
    const r = cast.add('climber', nullActor(), { at: [-0.5, 0, 0] });
    r.at(0).walkTo([1.9, 0, 0]);
    const steps = cast.events().filter((e) => e.kind === 'step');
    expect(steps.length).toBeGreaterThan(2);
    expect(steps[steps.length - 1].pos[1]).toBeGreaterThan(0.5);
  });

  test('groundFromMeshes raycasts a Three.js box top accurately', () => {
    const group = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(2, 0.5, 2), new THREE.MeshBasicMaterial());
    box.position.set(3, 0.25, 0);
    group.add(box);
    const ground = groundFromMeshes(group, { defaultY: 0, stage: group });
    expect(ground(3, 0)).toBeCloseTo(0.5, 4);
    expect(ground(0, 0)).toBe(0);
  });
});

describe('baked rigid-body physics', () => {
  beforeAll(async () => {
    await initPhysics();
  });

  test('is 100% deterministic across independent bakes and out-of-order sampling', () => {
    const makeSpec = () => ({
      duration: 3,
      fps: 60,
      colliders: [{ shape: 'box', size: [20, 0.2, 20], at: [0, -0.1, 0], friction: 0.7 }],
      bodies: [
        { id: 'b0', shape: 'box', size: [0.5, 0.5, 0.5], at: [0, 0.25, 0], mass: 2 },
        { id: 'b1', shape: 'box', size: [0.5, 0.5, 0.5], at: [0, 0.76, 0], mass: 2 },
      ],
      impulses: [{ t: 0.5, body: 'b0', impulse: [8, 1.5, 0.4] }],
    });

    const simA = bakePhysics(makeSpec());
    const simB = bakePhysics(makeSpec());

    for (const t of [2.4, 0.0, 0.5, 1.13, 0.49, 2.99, 1.13]) {
      const a = simA.sample('b1', t);
      const b = simB.sample('b1', t);
      expect(a.pos.distanceTo(b.pos)).toBeLessThan(1e-6);
      expect(Math.abs(a.quat.dot(b.quat))).toBeCloseTo(1, 6);
    }

    // before impulse at t=0.5, stack is at rest near x=0; after impulse, crates fly in +x
    expect(Math.abs(simA.sample('b0', 0.4).pos.x)).toBeLessThan(0.02);
    expect(simA.sample('b0', 1.5).pos.x).toBeGreaterThan(0.8);
    // crates never fall through the floor
    expect(simA.sample('b0', 2.9).pos.y).toBeGreaterThan(0.2);
    expect(simA.sample('b1', 2.9).pos.y).toBeGreaterThan(0.2);
  });

  test('apply(t) drives Three.js meshes directly and radial explode scatters bodies', () => {
    const m0 = new THREE.Object3D();
    const m1 = new THREE.Object3D();
    const sim = bakePhysics({
      duration: 2,
      fps: 60,
      colliders: [{ shape: 'box', size: [20, 0.2, 20], at: [0, -0.1, 0] }],
      bodies: [
        { id: 'left', mesh: m0, shape: 'box', size: [0.4, 0.4, 0.4], at: [-0.4, 0.2, 0], mass: 1 },
        { id: 'right', mesh: m1, shape: 'box', size: [0.4, 0.4, 0.4], at: [0.4, 0.2, 0], mass: 1 },
      ],
      impulses: [{ t: 0.2, kind: 'explode', at: [0, 0.1, 0], radius: 3, strength: 6, lift: 3 }],
    });

    sim.apply(1.0);
    expect(m0.position.x).toBeLessThan(-0.7);
    expect(m1.position.x).toBeGreaterThan(0.7);
    // rewind to t=0 cleanly restores initial positions
    sim.apply(0);
    expect(m0.position.x).toBeCloseTo(-0.4, 4);
    expect(m1.position.x).toBeCloseTo(0.4, 4);
  });
});

describe('generic actor grips and torso clearance', () => {
  test('GRIP presets attach props with standard orientation and allow overrides', () => {
    const scene = new THREE.Group(), prop = new THREE.Object3D();
    scene.add(prop);
    const cast = makeCast(scene), a = nullActor();
    cast.add('w', a, {});
    cast.attach(prop, 0, a.sockets.handR, 'hammer');
    cast.update(0.1);
    expect(prop.parent).toBe(a.sockets.handR);
    expect(prop.position.z).toBeCloseTo(GRIP.hammer.pos[2], 5);
    const expectedQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(...GRIP.hammer.rot));
    expect(Math.abs(prop.quaternion.dot(expectedQ))).toBeCloseTo(1, 5);
    expect(() => cast.attach(prop, 1, a.sockets.handR, 'nonexistent')).toThrow();
  });

  test('torso clearance keeps elbow outside torso while preserving exact hand reach and bone lengths', () => {
    const spec = { ...STICK_SPEC, torso: { r: 0.23, h: 0.48 } };
    const a = makeActor({ spec, build() {}, draw() {} });
    const P = restPose(spec);
    // Low front-center target with an inward pole that would normally pull the elbow through the belly
    P.handR = [0.02, 0.72, 0.34];
    P.poleR = [0.4, -0.3, -0.4];
    a.setPose(P);
    expect(a.J.S.R.distanceTo(a.J.E.R)).toBeCloseTo(spec.armUp, 5);
    expect(a.J.E.R.distanceTo(a.J.H.R)).toBeCloseTo(spec.armLo, 5);
    expect(a.J.H.R.distanceTo(new THREE.Vector3(0.02, 0.72, 0.34))).toBeLessThan(1e-4);
    // Elbow should be pushed out to the right side (-x) clear of the centerline
    expect(a.J.E.R.x).toBeLessThan(-0.18);
  });
});
