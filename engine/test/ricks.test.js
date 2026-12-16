import { test, expect } from 'bun:test';
import { makeRicksActor, RICKS_ROLES } from '../src/kit/actor/index.js';

test('all Ricks roles can blink and change faces without scaling the next portrait', () => {
  const prior = [globalThis.document, globalThis.Path2D];
  let scale = 1;
  const noop = new Proxy(() => noop, { get: (_, k) => {
    if (k === 'setTransform') return (x) => { scale = x; };
    if (k === 'scale') return (x) => { scale *= x; };
    return noop;
  }});
  globalThis.document = { createElement: () => ({getContext: () => noop}) };
  globalThis.Path2D = class {};
  try {
    for (const role of RICKS_ROLES) {
      const a = makeRicksActor({role, D: 1});
      // A single UV used to stretch one hair pixel over the whole rear.
      // Check both atlas isolation and temple-to-temple coverage.
      const {position,uv} = a.skin.skull.geometry.attributes;
      const rear = new Set();
      let frontMax = 0, backMin = 1, backMax = 0;
      for (let i=0; i<position.count; i++) {
        const z=position.getZ(i), u=uv.getX(i);
        if (z>1e-5) frontMax=Math.max(frontMax,u);
        if (z< -1e-5) {
          backMin=Math.min(backMin,u);
          backMax=Math.max(backMax,u);
          rear.add(u);
        }
      }
      expect(frontMax).toBeLessThan(2/3);
      expect(backMin).toBeGreaterThan(2/3);
      expect(backMax).toBeLessThan(1);
      expect(backMax-backMin).toBeGreaterThan(.29);
      expect(rear.size).toBeGreaterThan(25);
      expect(a.spec.shoulder[1]).toBeCloseTo(.68);
      expect(a.J.H.L.x).toBeGreaterThan(.44);
      for (const face of ['shock','happy','smug','calm']) {
        a.setPose({...a.rest(),face});
        expect(scale).toBeCloseTo(896/300);
        expect(a.J.H.L.x).toBeCloseTo(-a.J.H.R.x);
      }
    }
  } finally {
    [globalThis.document, globalThis.Path2D] = prior;
  }
});
