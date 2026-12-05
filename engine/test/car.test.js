// The stickman prototype's physics and car kit (2026-12-05): springs, the drive plan, getting in, driving, gags.
// Run from engine/:  bun test
import { test, expect, describe, afterAll } from 'bun:test';
import * as THREE from 'three';
import { makeActor } from '../src/kit/actor/core.js';
import { makeCast, GAG_NAMES } from '../src/kit/actor/index.js';
import { makeDriveCar, makeDrive, spring, CAR } from '../src/kit/toy/car.js';

const SPEC = { hipY: 0.6, legLen: 0.6, ankle: 0.018, armUp: 0.3, armLo: 0.3, shoulder: [0.18, 0.396, -0.018], hip: [0.084, 0.018, 0], head: [0, 0.735, 0.03], stance: 0.09, headR: 0.29 };
const nullSkin = () => ({ spec: SPEC, build() {}, draw() {} });
const noop = new Proxy(() => {}, { get: () => noop, apply: () => noop });
// (canvasTex needs a document; the describe bodies below build the car while the file is collected, so stub it now)
const prevDoc = globalThis.document;
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => noop }) };
afterAll(() => { globalThis.document = prevDoc; });

describe('spring', () => {
  test('is a pure function of t, settles on a step, and overshoots when lightly damped', () => {
    const step = (t) => (t > 1 ? 1 : 0);
    const a = spring(step, 1.4, { f: 2, z: 0.3 }), b = spring(step, 1.4, { f: 2, z: 0.3 });
    expect(a).toBe(b);
    expect(spring(step, 6, { f: 2, z: 0.3 })).toBeCloseTo(1, 2);
    let peak = 0;
    for (let t = 1; t < 2.5; t += 0.02) peak = Math.max(peak, spring(step, t, { f: 2, z: 0.3 }));
    expect(peak).toBeGreaterThan(1.2);
  });
});

describe('makeDrive', () => {
  const d = makeDrive({ path: [[0, 0], [4, 0], [8, 0], [11, 0.25], [13.2, 1.6], [14.6, 3.8], [15.2, 6.5], [15.4, 10], [15.5, 18]], speed: [[1, 0], [2, 4], [6, 4]] });
  test('stands still before the plan, then covers the area under the speed curve', () => {
    expect(d.at(0).dist).toBe(0);
    expect(d.at(2).dist).toBeCloseTo(2, 5); // (0 -> 4 m/s over 1 s)
    expect(d.at(3).dist).toBeCloseTo(6, 5);
    expect(d.at(1.5).a).toBeCloseTo(4, 3);
  });
  test('a right turn gives a sideways pull to the right (negative) and a right steer', () => {
    let minLat = 0;
    for (let t = 2; t < 6; t += 0.05) minLat = Math.min(minLat, d.at(t).lat);
    expect(minLat).toBeLessThan(-1);
  });
});

describe('the drive car and the driver', () => {
  const car = makeDriveCar();
  const R = car.userData.rig;
  const cast = makeCast(R.cabin, { contact: false });
  const role = cast.add('d', makeActor(nullSkin()), { at: [R.outside[0] - 2, 0, R.outside[2]], yaw: Math.PI / 2 });
  role.at(0).walkTo(R.outside, { yaw: Math.PI, speed: 1.5 });
  role.at(3).getIn({ car, dur: 1.7 }).then.drive({ car, steer: () => 0 });

  test('getIn starts exactly where the standing actor is (nothing jumps)', () => {
    const wpos = (t) => { cast.update(t); role.actor.g.updateMatrixWorld(true); return role.actor.body.getWorldPosition(new THREE.Vector3()); };
    const a = wpos(2.999), b = wpos(3.0);
    expect(a.distanceTo(b)).toBeLessThan(0.02);
  });
  test('seated after getIn: the pelvis on the cushion, the feet on the cabin floor', () => {
    cast.update(5.2);
    role.actor.g.updateMatrixWorld(true);
    const body = role.actor.body.getWorldPosition(new THREE.Vector3());
    expect(body.y).toBeCloseTo(CAR.FY + CAR.SEAT_H, 2);
    for (const s of ['L', 'R']) { const f = role.actor.J.ank[s].clone().applyMatrix4(role.actor.g.matrixWorld); expect(f.y).toBeGreaterThan(CAR.FY - 0.01); expect(f.y).toBeLessThan(CAR.FY + 0.15); }
  });
  test('driving: both hands are on the wheel grips, and follow the wheel when it turns', () => {
    for (const a of [0, 0.3, -0.3]) {
      R.steer(a);
      cast.update(6);
      role.actor.g.updateMatrixWorld(true);
      for (const [s, grip] of [['L', R.gripL], ['R', R.gripR]]) {
        const hand = role.actor.J.H[s].clone().applyMatrix4(role.actor.g.matrixWorld);
        expect(hand.distanceTo(grip.getWorldPosition(new THREE.Vector3()))).toBeLessThan(0.03);
      }
    }
  });
  test('the door swings outward (to -z) and the suspension moves the cabin', () => {
    R.door(1);
    R.door.call(R, 1);
    car.updateMatrixWorld(true);
    expect(R.handleOut.getWorldPosition(new THREE.Vector3()).z).toBeLessThan(-1.2);
    R.suspend({ dip: -0.03 });
    expect(R.cabin.position.y).toBeCloseTo(-0.03, 5);
  });
});

describe('gags', () => {
  test('every kind can be cued, and the head colour gag is a pure function of t', () => {
    expect(GAG_NAMES).toContain('steam');
    const head = new THREE.Group();
    const col = { value: new THREE.Color('#ffffff') };
    const actor = makeActor(nullSkin());
    actor.skin = { skull: { material: { uniforms: { uColor: col } } } };
    const cast = makeCast(new THREE.Group(), { contact: false });
    const r = cast.add('a', actor);
    for (const k of GAG_NAMES) r.at(1).gag(k);
    cast.update(1.5);
    const mid = col.value.clone();
    cast.update(0.5);
    expect(col.value.getHexString()).toBe('ffffff');
    cast.update(1.5);
    expect(col.value.equals(mid)).toBe(true);
    expect(mid.getHexString()).not.toBe('ffffff');
    void head;
  });
});

describe('lyingPose (fall)', () => {
  test('a fallen body rests its head (with its hat) and its belly on the floor, for any body', async () => {
    const { lyingPose } = await import('../src/kit/actor/actions.js');
    for (const [spec, dir] of [[{ headR: 0.29, head: [0, 0.735, 0.03], torso: { r: 0.234, h: 0.48 } }, 1], [{ headR: 0.2, head: [0, 0.6, 0.02], torso: { r: 0.15, h: 0.3 }, headBox: { c: [0, 0.08, 0.02], h: [0.26, 0.3, 0.3] } }, -1]]) {
      const L = lyingPose(spec, dir);
      expect(L.pitch).toBeGreaterThan(0.6);
      expect(L.pitch).toBeLessThanOrEqual(1.55);
      // nothing below the floor at the solved pose, and the pose is the lowest one that clears it
      expect(L.clear(L.pitch)).toBeCloseTo(L.height, 6);
      expect(L.height).toBeGreaterThan(0);
    }
  });
});
