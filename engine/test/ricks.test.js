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
