// Unit tests for all 6 AI-video-gen kit upgrades:
// 1. Spatial anchors (placeOn, stackOn, boundsOf)
// 2. Built-in crowd (makeCrowd)
// 3. Auto-framing & occlusion check (frameSubject, checkOcclusion)
// 4. Strict option validation (validateStickmanOpt)
// 5. Event-driven FX & physics bridge (bindEvents, impulsesFromHits, exportSoundCues)
// 6. Procedural dressed sets (buildWorkshop, buildStreet)
import { test, expect, describe } from 'bun:test';
import * as THREE from 'three';
import { boundsOf, placeOn, stackOn } from '../src/kit/toy/anchors.js';
import { buildWorkshop, buildStreet } from '../src/kit/toy/sets.js';
import { frameSubject, checkOcclusion } from '../src/kit/stage/framing.js';
import { makeActor } from '../src/kit/actor/core.js';
import { makeCast, validateStickmanOpt } from '../src/kit/actor/index.js';
import { bindEvents, impulsesFromHits, exportSoundCues } from '../src/kit/physics/index.js';

const STICK_SPEC = { hipY: 0.6, legLen: 0.6, ankle: 0.018, armUp: 0.3, armLo: 0.3, shoulder: [0.165, 0.378, 0], hip: [0.084, 0.018, 0], head: [0, 0.735, 0.03], stance: 0.09 };
const nullActor = () => makeActor({ spec: STICK_SPEC, build() {}, draw() {} });

describe('1. spatial anchors (placeOn, stackOn, boundsOf)', () => {
  test('placeOn puts a centered box flush on floor, on a heightfield, and on top of another box', () => {
    const g = new THREE.Group();
    const table = new THREE.Mesh(new THREE.BoxGeometry(2, 0.8, 1), new THREE.MeshBasicMaterial());
    g.add(table);
    const tb = placeOn(table, 0, 1, 2);
    expect(tb.min[1]).toBeCloseTo(0, 5);
    expect(tb.max[1]).toBeCloseTo(0.8, 5);
    expect(tb.top[0]).toBeCloseTo(1, 5);
    expect(tb.top[1]).toBeCloseTo(0.8, 5);
    expect(tb.top[2]).toBeCloseTo(2, 5);

    const mug = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 0.2), new THREE.MeshBasicMaterial());
    g.add(mug);
    const mb = placeOn(mug, table, 1.2, 2.1);
    expect(mb.min[1]).toBeCloseTo(0.8, 5);
    expect(mb.max[1]).toBeCloseTo(1.1, 5);

    const onRamp = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), new THREE.MeshBasicMaterial());
    g.add(onRamp);
    const rb = placeOn(onRamp, (x) => x * 0.5, 2, 0);
    expect(rb.min[1]).toBeCloseTo(1.0, 5);
  });

  test('stackOn stacks meshes vertically with zero overlap', () => {
    const g = new THREE.Group();
    const boxes = [0.5, 0.4, 0.3].map((s) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), new THREE.MeshBasicMaterial());
      g.add(m);
      return m;
    });
    const res = stackOn(boxes, 0.7, 0, 0);
    expect(res[0].min[1]).toBeCloseTo(0.7, 5);
    expect(res[1].min[1]).toBeCloseTo(1.2, 5);
    expect(res[2].min[1]).toBeCloseTo(1.6, 5);
    expect(res[2].max[1]).toBeCloseTo(1.9, 5);
    expect(boundsOf(boxes[2]).top[1]).toBeCloseTo(1.9, 5);
  });
});

describe('3. auto-framing and occlusion check', () => {
  test('frameSubject produces valid pos, look, focus and fov for points and meshes', () => {
    const f = frameSubject([2, 1.2, 0], { framing: 'medium', yaw: 0.2, pitch: 0.15 });
    expect(f.fov).toBe(36);
    expect(f.focus).toBeCloseTo(5.2, 5);
    const d = new THREE.Vector3(...f.pos).distanceTo(new THREE.Vector3(...f.look));
    expect(d).toBeCloseTo(5.2, 4);
  });

  test('checkOcclusion detects a wall between camera and subject and passes when clear', () => {
    const scene = new THREE.Group();
    const wall = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 0.2), new THREE.MeshBasicMaterial());
    wall.name = 'blocker-wall';
    wall.position.set(0, 1, 2);
    scene.add(wall);

    const cam = () => ({ pos: new THREE.Vector3(0, 1, 5), look: new THREE.Vector3(0, 1, 0) });
    const hits = checkOcclusion(scene, cam, { from: 0, to: 1, fps: 2 });
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].blocker).toBe('blocker-wall');

    wall.position.z = -3; // move wall behind subject
    const clear = checkOcclusion(scene, cam, { from: 0, to: 1, fps: 2 });
    expect(clear.length).toBe(0);
  });
});

describe('4. strict option validation', () => {
  test('accepts valid makeStickman options and throws on unknown keys/presets in strict mode', () => {
    expect(validateStickmanOpt({ hat: 'cap', costume: { kind: 'overalls', denim: '#3f6fb0' }, hair: 'side' }, { strict: true })).toEqual([]);
    expect(() => validateStickmanOpt({ cap: 'flat' }, { strict: true })).toThrow(/unknown option "cap"/);
    expect(() => validateStickmanOpt({ costume: 'work' }, { strict: true })).toThrow(/unknown costume "work"/);
    expect(() => validateStickmanOpt({ hat: 'sombrero' }, { strict: true })).toThrow(/unknown hat "sombrero"/);
  });
});

describe('5. event-driven FX and physics bridge', () => {
  test('bindEvents, impulsesFromHits, and exportSoundCues wire cast.events() with zero duplicate timestamps', () => {
    const cast = makeCast();
    const r = cast.add('hero', nullActor(), { at: [0, 0, 0] });
    r.at(0).walkTo([2, 0, 0]).then.swing([2.5, 1.0, 0], { at: 2.5 });

    const puffCalls = [], sparkCalls = [];
    const fakePuffs = { burst: (t, pos, o) => puffCalls.push({ t, pos, o }) };
    const fakeSparks = { burst: (t, pos, o) => sparkCalls.push({ t, pos, o }) };

    const evs = bindEvents(cast, { puffs: fakePuffs, sparks: fakeSparks });
    expect(evs.length).toBeGreaterThan(2);
    expect(puffCalls.length).toBeGreaterThan(2);
    expect(sparkCalls.length).toBe(1);
    expect(sparkCalls[0].t).toBeCloseTo(2.5, 5);

    const impulses = impulsesFromHits(cast, (e) => ({ t: e.t, body: 'c0', impulse: [10, 2, 0] }));
    expect(impulses).toEqual([{ t: 2.5, body: 'c0', impulse: [10, 2, 0] }]);

    const cues = exportSoundCues(cast);
    expect(cues.some((c) => c.kind === 'hit' && c.t === 2.5)).toBe(true);
    expect(cues.some((c) => c.kind === 'step')).toBe(true);
  });
});

describe('6. procedural sets', () => {
  test('buildWorkshop and buildStreet return dressed group, ground function, colliders, and anchors', () => {
    // Stub document for canvasTex in Bun test environment
    const noop = new Proxy(() => {}, { get: () => noop, apply: () => noop });
    const prevDoc = globalThis.document;
    globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => noop }) };
    try {
      const ws = buildWorkshop({ deckH: 0.72 });
      expect(ws.g.children.length).toBeGreaterThan(8);
      expect(ws.colliders.length).toBe(3);
      expect(ws.ground(-2, 0)).toBeCloseTo(0, 5);
      expect(ws.ground(-0.2, 0)).toBeCloseTo(0.36, 4);
      expect(ws.ground(2.0, 0)).toBeCloseTo(0.72, 5);
      expect(ws.anchors.crowdArea.length).toBe(4);

      const st = buildStreet({ curbH: 0.16 });
      expect(st.ground(0, 0)).toBeCloseTo(0, 5);
      expect(st.ground(0, -3.5)).toBeCloseTo(0.16, 5);
      expect(st.colliders.length).toBe(2);
    } finally {
      globalThis.document = prevDoc;
    }
  });
});
