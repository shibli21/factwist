// The fly join (2026-12-06): the camera travels from one shot's end pose onto the next shot's flight, with no jump.
import { test, expect, describe } from 'bun:test';
import * as THREE from 'three';
import { makeFlight, flyEase, flySpeed, orbit } from '../src/kit/stage/flight.js';
import { makeWorld } from '../src/kit/stage/world.js';

const A = { name: 'a', from: 0, to: 2, pos: [[0, 2, 10], [0, 2, 8]], look: [[0, 1, 0], [0, 1, 0]], place: 0 };
const B = { name: 'b', from: 2, to: 5, pos: [[40, 3, 10], [40, 3, 6]], look: [[40, 1, 0], [40, 1, 0]], place: 0, in: 'fly', w: 0.8 };

describe('flyEase', () => {
  test('runs 0 to 1, monotone, and settles', () => {
    let last = 0;
    for (let i = 0; i <= 100; i++) { const v = flyEase(i / 100); expect(v).toBeGreaterThanOrEqual(last - 1e-9); last = v; }
    expect(flyEase(0)).toBe(0);
    expect(flyEase(1)).toBe(1);
    expect(flyEase(0.999)).toBeCloseTo(1, 4); // arrives slowly
    expect(flySpeed(0.3)).toBe(1);
  });
});

describe('fly join', () => {
  const f = makeFlight([{ ...A }, { ...B }]);
  test('starts where the shot before ended and ends on the shot\'s own flight', () => {
    const end = f.cameraAt(2, 0), start = f.cameraAt(2.0001);
    expect(start.pos.distanceTo(end.pos)).toBeLessThan(0.01);
    const after = makeFlight([{ ...A }, { ...B, in: 'cut' }]).cameraAt(2.81);
    expect(f.cameraAt(2.81).pos.distanceTo(after.pos)).toBeLessThan(0.01);
  });
  test('reports its speed for the motion blur, and travels fast', () => {
    const c = f.cameraAt(2.24);
    expect(c.fly).toBeGreaterThan(0.9);
    const d = f.cameraAt(2.25).pos.distanceTo(f.cameraAt(2.23).pos) / 0.02;
    expect(d).toBeGreaterThan(40); // m/s: the world streaks past
  });
  test('refuses to fly between places that are not one world', () => {
    expect(() => makeFlight([{ ...A }, { ...B, place: 1 }])).toThrow();
  });
  test('a continuous world lets places fly into each other', () => {
    const g = () => new THREE.Group();
    const w = makeWorld({ continuous: true, places: [
      { g: g(), update() {}, shots: [{ ...A }], origin: [0, 0, 0] },
      { g: g(), update() {}, shots: [{ ...B }], origin: [0, 0, 0] },
      { g: g(), update() {}, shots: [{ ...A, name: 'c', from: 5, to: 7, in: 'dissolve' }], origin: [0, 500, 0], apart: true },
    ] });
    w.update(2.5, new THREE.Vector3(), null, w.cameraAt(2.5));
    expect(w.places[0].g.visible && w.places[1].g.visible).toBe(true);
    expect(w.places[2].g.visible).toBe(false);
  });
});

test('orbit', () => {
  const o = orbit([0, 1, 0], { r: 5, y: 2, from: 0, to: 90, n: 3 });
  expect(o.pos[0][2]).toBeCloseTo(5);
  expect(o.pos[2][0]).toBeCloseTo(5);
  expect(o.look.length).toBe(3);
});
