// The dissolve join (2026-12-05): both shots are drawn in its window and cross-faded.
import { expect, test } from 'bun:test';
import { makeFlight } from '../src/kit/stage/flight.js';

const shot = (from, to, x, extra = {}) => ({ from, to, pos: [[x, 1, 5], [x, 1, 3]], look: [[x, 1, 0], [x, 1, 0]], ...extra });

test('a dissolve blends the leaving and arriving shots round the join', () => {
  const f = makeFlight([shot(0, 2, 0), shot(2, 4, 10, { in: 'dissolve', w: 0.4 })]);
  expect(f.blendAt(1.0)).toBeNull();
  expect(f.blendAt(3.0)).toBeNull();
  const mid = f.blendAt(2.0);
  expect(mid.out).toBe(0);
  expect(mid.in).toBe(1);
  expect(mid.a).toBeCloseTo(0.5, 5);
  expect(f.blendAt(1.85).a).toBeLessThan(0.5);
  expect(f.blendAt(2.15).a).toBeGreaterThan(0.5);
  // each shot can be drawn at any time in the window
  expect(f.cameraAt(1.9, 1).pos.x).toBeCloseTo(10, 5);
  expect(f.cameraAt(2.1, 0).pos.x).toBeCloseTo(0, 5);
});

test('a dissolve not at a shot start is refused', () => {
  expect(() => makeFlight([shot(0, 2, 0), shot(2, 4, 10)], { joins: [{ at: 1, type: 'dissolve' }] })).toThrow();
});
