// Tests for the camera (flight.js), the World (world.js) and the tools' manifest (tools/common.mjs). Run: bun test
import { test, expect, describe } from 'bun:test';
import * as THREE from 'three';
import { warp, warpPush, keyed, makeFlight, loopBack, PROFILE } from '../src/kit/stage/flight.js';
import { voiceSeam } from '../tools/loopcheck.mjs';
import { makeWorld, SPACING } from '../src/kit/stage/world.js';
import { xstackFilter, remotionArgs, idOf, lookOf } from '../tools/common.mjs';

const shot = (from, to, extra = {}) => ({ name: `${from}`, from, to, pos: [[0, 1, 10], [5, 1, 10]], look: [[0, 1, 0], [5, 1, 0]], ...extra });
const place = (shots, extra = {}) => {
  const seen = [];
  return { g: new THREE.Group(), shots, seen, update(t) { seen.push(t); }, ...extra };
};

describe('warp', () => {
  test('runs from 0 to 1 through the beat times, never backwards', () => {
    for (const ease of ['glide', 'settle']) {
      const T = [0, 1, 1.5, 4];
      expect(warp(T, -1, ease)).toBe(0);
      expect(warp(T, 9, ease)).toBe(1);
      expect(warp(T, 1, ease)).toBeCloseTo(1 / 3, 9);
      let last = 0;
      for (let t = 0; t <= 4; t += 0.01) { const u = warp(T, t, ease); expect(u).toBeGreaterThanOrEqual(last - 1e-12); last = u; }
    }
  });
  test('glide keeps moving at the ends, settle eases in', () => {
    const T = [0, 1, 2];
    expect(warp(T, 0.01, 'glide')).toBeGreaterThan(warp(T, 0.01, 'settle') * 5);
  });
  test('warpPush lands on every point, slowing into it, never backwards', () => {
    const T = [0, 2, 4];
    expect(warpPush(T, 2)).toBeCloseTo(0.5, 9);
    expect(warpPush(T, 0)).toBe(0);
    expect(warpPush(T, 4)).toBe(1);
    let last = 0;
    for (let t = 0; t <= 4; t += 0.01) { const u = warpPush(T, t); expect(u).toBeGreaterThanOrEqual(last - 1e-12); last = u; }
    const v = (t) => (warpPush(T, t + 0.01) - warpPush(T, t)) / 0.01;
    expect(v(0.4)).toBeGreaterThan(v(1.9) * 5); // fast after the start of a leg, a crawl just before its point
  });
  test('a shot with pace push uses it; one without keeps gliding', () => {
    const glide = makeFlight([shot(0, 4, { T: [0, 4] })]), push = makeFlight([shot(0, 4, { T: [0, 4], pace: 'push', drift: 0 })]);
    expect(push.cameraAt(1).pos.x).not.toBeCloseTo(glide.cameraAt(1).pos.x, 3);
  });
  test('keyed reads numbers and lists', () => {
    expect(keyed(7, 0.3)).toBe(7);
    expect(keyed([0, 10], 0.25)).toBe(2.5);
    expect(keyed([4], 0.9)).toBe(4);
  });
});

describe('makeFlight', () => {
  test('a shot is on screen from its start until the next one, and positions are relative to its origin', () => {
    const f = makeFlight([shot(2, 4, { origin: [100, 0, 0] }), shot(0, 2)]);
    expect(f.cameraAt(1).shot).toBe(0);
    expect(f.cameraAt(2).shot).toBe(1);
    expect(f.cameraAt(4).pos.x).toBeCloseTo(105, 9);
    expect(f.cameraAt(2.5).pos.x).toBeGreaterThan(100);
  });
  test('a whip swings the aim across the join in one direction and is gone outside its window', () => {
    const f = makeFlight([shot(0, 2), shot(2, 4, { in: 'whip', dir: 1 })]);
    const before = f.cameraAt(1.95), after = f.cameraAt(2.05), far = f.cameraAt(3);
    expect(before.whip).toBeGreaterThan(0);
    expect(after.whip).toBeGreaterThan(0);
    expect(far.whip).toBe(0);
    const side = (c) => c.look.clone().sub(c.pos).x;
    expect(Math.sign(side(before) - 0)).not.toBe(Math.sign(side(after) - 0));
  });
  test('flash, push and dip joins', () => {
    const f = makeFlight([shot(0, 2), shot(2, 4, { in: 'flash' })], { look: 'toy', joins: [{ at: 3, type: 'push' }, { at: 3.5, type: 'dip' }] });
    expect(f.cameraAt(2).flash).toBe(1);
    expect(f.cameraAt(3).zoomBlur).toBe(1);
    expect(f.cameraAt(3.5).dip).toBe(1);
    expect(f.cameraAt(1).dip).toBe(0);
  });
  test('a look sets the defaults', () => {
    expect(() => makeFlight([shot(0, 1)], { look: 'painted' })).toThrow(); // the Painted Cel look is gone
    expect(makeFlight([shot(0, 1)]).cameraAt(0.5).fov).toBe(PROFILE.toy.fov);
    expect(() => makeFlight([shot(0, 1)], { look: 'nope' })).toThrow();
    expect(() => makeFlight([shot(0, 1), shot(1, 2, { in: 'spin' })])).toThrow();
  });
  test('the same time always gives the same camera (frames render out of order)', () => {
    const f = makeFlight([shot(0, 2), shot(2, 4, { in: 'whip' })]);
    const a = f.cameraAt(2.03);
    f.cameraAt(0.4); f.cameraAt(3.9);
    expect(f.cameraAt(2.03).look.equals(a.look)).toBe(true);
  });
});

describe('makeWorld', () => {
  test('places are spaced apart unless they give an origin, and only the one on screen is shown and updated', () => {
    const a = place([shot(0, 2), shot(4, 6)]), b = place([shot(2, 4)]), sky = place([shot(6, 8)], { origin: [0, 900, 3000] });
    const w = makeWorld({ places: [a, b, sky] });
    expect(a.g.position.x).toBe(0);
    expect(b.g.position.x).toBe(SPACING);
    expect(sky.g.position.toArray()).toEqual([0, 900, 3000]);
    w.update(3, new THREE.Vector3(), null, w.cameraAt(3));
    expect([a.g.visible, b.g.visible, sky.g.visible]).toEqual([false, true, false]);
    w.update(5, new THREE.Vector3(), null, w.cameraAt(5));
    expect([a.g.visible, b.g.visible]).toEqual([true, false]);
    expect(a.seen).toEqual([5]);
    expect(b.seen).toEqual([3]);
    expect(w.cameraAt(3).pos.x).toBeGreaterThanOrEqual(SPACING);
    expect(w.cameraAt(7).pos.y).toBeCloseTo(901, 9);
  });
  test('a place without shots is refused', () => {
    expect(() => makeWorld({ places: [place([])] })).toThrow();
  });
});

describe('tools manifest', () => {
  test('ids, looks and Remotion command lines', () => {
    expect(idOf('005-missing-bullet-holes')).toBe('missing-bullet-holes');
    expect(lookOf("export default { look: 'toy', fps: 30 }")).toBe('toy');
    expect(lookOf('export default { fps: 30 }')).toBe('toy');
    expect(remotionArgs('still', 'x', 'o.png', { frame: 12, scale: 1.5 })).toEqual(['remotion', 'still', 'src/index.jsx', 'x', 'o.png', '--gl=angle', '--timeout=120000', '--frame=12', '--log=error', '--scale=1.5']);
    expect(remotionArgs('render', 'x', 'o.mp4', { scale: 1 })).not.toContain('--scale=1');
  });
  test('contact sheet layout', () => {
    const f = xstackFilter(3, { cols: 2, w: 10, h: 20 });
    expect(f).toContain('xstack=inputs=3:layout=0_0|10_0|0_20');
    expect(() => xstackFilter(1)).toThrow();
  });
});

describe('loop seam', () => {
  test('loopBack lands on the opening pose at the end, moving the way the opening moves', () => {
    const open = shot(0, 4, { fov: [30, 40] });
    const f = makeFlight([open, shot(4, 8, { origin: [1500, 0, 0] }), loopBack(open, 8, 10)]);
    const start = f.cameraAt(0), end = f.cameraAt(10), before = f.cameraAt(10 - 1 / 30);
    expect(end.pos.distanceTo(start.pos)).toBeLessThan(1e-9);
    expect(end.look.distanceTo(start.look)).toBeLessThan(1e-9);
    expect(end.fov).toBe(start.fov);
    expect(before.pos.x).toBeLessThan(start.pos.x); // the opening flies toward +x, so the frame before is behind it
    expect(f.cameraAt(1 / 30).pos.x).toBeGreaterThan(start.pos.x);
  });
  test('voiceSeam wants the voice from the first instant to just before the end', () => {
    expect(voiceSeam([{ s: 0.05, e: 1 }, { s: 1, e: 59.9 }], 60).ok).toBe(true);
    expect(voiceSeam([{ s: 0.05, e: 1 }, { s: 1, e: 59.5 }], 60).ok).toBe(false);
    expect(voiceSeam([{ s: 0.4, e: 1 }, { s: 1, e: 59.9 }], 60).ok).toBe(false);
  });
});
