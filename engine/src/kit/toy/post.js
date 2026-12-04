// "Glossy toy" look, part 3: the finishing pass. Depth of field, bloom on glints and lamps, whip-pan smear,
// white flash, a gentle filmic shoulder, grade and vignette. The scene is rendered in linear light first.
// WebGPU (2026-11-28): each pass is a TSL node material drawn on a QuadMesh into a RenderTarget; one renderer.render per
// pass, so the uniforms set between passes apply to that pass only.
import * as THREE from 'three';
import { RenderTarget, QuadMesh, MeshBasicNodeMaterial } from 'three/webgpu';
import {
  Fn, If, Loop, uniform, texture, uv, vec2, vec3, vec4, float, int, abs, max, min, clamp, mix, select, smoothstep, sqrt, cos, sin, dot, length,
  perspectiveDepthToViewZ,
} from 'three/tsl';

const passMat = (node, o = {}) => {
  const m = new MeshBasicNodeMaterial({ depthTest: false, depthWrite: false, fog: false, ...o });
  m.colorNode = node;
  return m;
};

export function makeToyPost(gl) {
  const size = gl.getDrawingBufferSize(new THREE.Vector2());
  const hf = { type: THREE.HalfFloatType, depthBuffer: false };
  const rt = new RenderTarget(size.x, size.y, { samples: 4, type: THREE.HalfFloatType });
  rt.depthTexture = new THREE.DepthTexture(size.x, size.y);
  const rtDof = new RenderTarget(size.x, size.y, hf);
  const levels = [2, 4, 8, 16].map((d) => ({ d, h: new RenderTarget(4, 4, hf), v: new RenderTarget(4, 4, hf) }));
  // motion blur: the depth-of-field image of several moments inside one frame's shutter, averaged (added at 1/N each)
  // into rtAcc; bloom and the grade then run once on the average. (Thin ink lines and text moving more than their own
  // width a frame strobed as flicker at 30 fps; 027 QA, 2026-11-27.)
  const rtAcc = new RenderTarget(size.x, size.y, hf);

  // ---- depth of field: a 64-tap golden-angle disc, each tap weighted by its own circle of confusion ----
  const D = { near: uniform(0.1), far: uniform(900), focus: uniform(5), K: uniform(8), maxR: uniform(15), band: uniform(0), res: uniform(new THREE.Vector2(1, 1)) };
  // the world's ink line (2026-12-05, the Ricks Clips render): a dark line where the depth jumps (silhouettes of walls,
  // hulls, props), O.px pixels wide, faded where the picture is out of focus. O.k = 0 (the default) draws none.
  const O = { k: uniform(0), px: uniform(2), ink: uniform(new THREE.Color('#1e1625')) };
  const dColor = texture(rt.texture), dDepth = texture(rt.depthTexture);
  const lin = (p) => perspectiveDepthToViewZ(dDepth.sample(clamp(p, 0.001, 0.999)).x, D.near, D.far).negate();
  // D.band: a zone round the focus distance (in 1/m) that stays fully sharp, so a whole group of people can be in focus
  const coc = (d) => clamp(D.K.mul(select(d.lessThan(D.focus), float(1.3), float(1))).mul(max(0, abs(float(1).div(D.focus).sub(float(1).div(d))).sub(D.band))), 0, D.maxR);
  const dof = passMat(Fn(() => {
    const vUv = uv();
    const d0 = lin(vUv).toVar(), c0 = coc(d0).toVar();
    const acc = dColor.sample(vUv).rgb.toVar(), ws = float(1).toVar();
    Loop({ start: int(1), end: int(65), type: 'int', condition: '<' }, ({ i }) => {
      const fi = float(i), r = sqrt(fi.div(64)).mul(D.maxR).toVar(), a = fi.mul(2.39996);
      const p = vUv.add(vec2(cos(a), sin(a)).mul(r).div(D.res)).toVar();
      const d = lin(p).toVar(), c = coc(d);
      const w = smoothstep(r.sub(0.8), r.add(0.8), c).toVar();
      If(d.greaterThan(d0), () => { w.assign(min(w, smoothstep(r.sub(0.8), r.add(0.8), c0))); });
      // bright out-of-focus points keep their punch (bokeh discs on brass and lamps)
      const s = dColor.sample(p).rgb.toVar();
      w.mulAssign(float(1).add(max(0, max(s.r, max(s.g, s.b)).sub(1)).mul(0.35)));
      acc.addAssign(s.mul(w));
      ws.addAssign(w);
    });
    const col = acc.div(ws).toVar();
    If(O.k.greaterThan(0), () => {
      const o = O.px.div(D.res), e = float(0).toVar();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]) {
        e.assign(max(e, lin(vUv.add(vec2(dx, dy).mul(o))).sub(d0).div(d0)));
      }
      // a nearer surface's edge against a farther one (the line sits on the near side), sharp where in focus
      const k = smoothstep(0.03, 0.09, e).mul(float(1).sub(smoothstep(1.5, 5, c0))).mul(O.k);
      col.assign(mix(col, O.ink, k));
    });
    return vec4(col, 1);
  })());

  // ---- separable 9-tap blur, the first level also keeping only what is brighter than white (bloom) ----
  const B = { step: uniform(new THREE.Vector2()), thresh: uniform(0) };
  const bSrc = texture(rtDof.texture);
  const pick = (p) => {
    const c = bSrc.sample(p).rgb.toVar();
    const pk = max(c.r, max(c.g, c.b));
    return select(B.thresh.greaterThan(0), min(c.mul(smoothstep(B.thresh, B.thresh.add(0.6), pk)), vec3(12)), c);
  };
  const blur = passMat(Fn(() => {
    const vUv = uv();
    const o1 = B.step.mul(1.3846), o2 = B.step.mul(3.2308);
    const c = pick(vUv).mul(0.227)
      .add(pick(vUv.add(o1)).add(pick(vUv.sub(o1))).mul(0.3162))
      .add(pick(vUv.add(o2)).add(pick(vUv.sub(o2))).mul(0.0703));
    return vec4(c, 1);
  })());

  // ---- one moment added into the motion-blur average ----
  const A = { w: uniform(1) };
  const aSrc = texture(rtDof.texture);
  const acc = passMat(vec4(aSrc.rgb.mul(A.w), 1), { transparent: true, blending: THREE.AdditiveBlending });

  // ---- the finish: whip and zoom smear, bloom, exposure, flash, shoulder, saturation, S-curve, lifted blacks, vignette ----
  const F = { bloom: uniform(0.5), whip: uniform(0), whipDir: uniform(1), zoom: uniform(0), flash: uniform(0), vig: uniform(0.08), exposure: uniform(1), sat: uniform(1.05) };
  const fColor = texture(rtDof.texture);
  const fB = levels.map((l) => texture(l.v.texture));
  const scene = (p) => fColor.sample(clamp(p, 0.001, 0.999)).rgb;
  // true colours below 0.9, a soft roll-off above it (after the Khronos neutral curve, without its black offset)
  const shoulder = (c) => {
    const p = max(c.r, max(c.g, c.b)).toVar();
    const np = float(1).sub(float(0.01).div(p.add(0.1).sub(0.9))).toVar();
    const g = float(1).sub(float(1).div(p.sub(np).mul(0.15).add(1)));
    return select(p.lessThan(0.9), c, mix(c.mul(np.div(p)), vec3(np), g));
  };
  const fin = passMat(Fn(() => {
    const vUv = uv();
    const col = scene(vUv).toVar();
    const mb = max(F.zoom, F.whip);
    If(mb.greaterThan(0.01), () => {
      const b = vec3(0).toVar();
      const rad = vUv.sub(0.5);
      Loop({ start: int(0), end: int(24), type: 'int', condition: '<' }, ({ i }) => {
        const f = float(i).div(23);
        const off = rad.negate().mul(f).mul(0.24).mul(F.zoom).add(vec2(f.sub(0.5).mul(0.42).mul(F.whip).mul(F.whipDir), 0));
        b.addAssign(scene(vUv.add(off)));
      });
      col.assign(mix(col, b.div(24), clamp(mb.mul(1.4), 0, 1)));
    });
    const bl = fB[0].sample(vUv).rgb.mul(0.34).add(fB[1].sample(vUv).rgb.mul(0.28)).add(fB[2].sample(vUv).rgb.mul(0.22)).add(fB[3].sample(vUv).rgb.mul(0.16));
    col.addAssign(bl.mul(F.bloom));
    col.mulAssign(F.exposure);
    col.addAssign(vec3(1.0, 0.98, 0.94).mul(F.flash).mul(3)); // white bloom flash between places
    col.assign(shoulder(col));
    const luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
    col.assign(mix(vec3(luma), col, F.sat));
    col.assign(mix(col, col.mul(col).mul(float(3).sub(col.mul(2))), 0.46)); // gentle S-curve: deeper shade, brighter light
    col.assign(col.mul(0.985).add(0.012)); // lifted blacks: almost nothing below 6%
    const q = vUv.sub(0.5).mul(vec2(0.9, 1.0));
    col.mulAssign(mix(float(1).sub(F.vig), 1, smoothstep(0.85, 0.35, length(q))));
    return vec4(clamp(col, 0, 1), 1); // (linear: the renderer writes it to the sRGB canvas)
  })());

  const quad = new QuadMesh(dof);
  const pass = (mat, target) => {
    quad.material = mat;
    gl.setRenderTarget(target);
    quad.render(gl);
  };

  return {
    target: rt, // (the scene is drawn here: frame.js precompile builds its pipelines for this target)
    // fx: { focus, K, band, bloom, whip, whipDir, zoomBlur, flash, exposure, sat, vig, outline }
    // sub / of: this is moment `sub` of `of` inside the frame's shutter (motion blur); the image is finished after the last
    render(scene3d, camera, fx, { sub = 0, of = 1, w = null } = {}) { // w: this moment's weight (a dissolve's share); default 1/of
      gl.getDrawingBufferSize(size);
      if (rt.width !== size.x || rt.height !== size.y) {
        rt.setSize(size.x, size.y);
        rtDof.setSize(size.x, size.y);
        rtAcc.setSize(size.x, size.y);
      }
      for (const l of levels) {
        const w = Math.max(4, Math.round(size.x / l.d)), h = Math.max(4, Math.round(size.y / l.d));
        if (l.h.width !== w || l.h.height !== h) { l.h.setSize(w, h); l.v.setSize(w, h); }
      }
      const k = size.x / 720;
      gl.setRenderTarget(rt);
      gl.render(scene3d, camera);

      D.res.value.set(size.x, size.y);
      D.near.value = camera.near; D.far.value = camera.far;
      D.focus.value = fx.focus; D.K.value = fx.K * k; D.maxR.value = 16 * k; D.band.value = fx.band || 0;
      O.k.value = fx.outline || 0; O.px.value = 2.2 * (size.x / 1080);
      pass(dof, rtDof);
      let src = rtDof.texture;
      if (of > 1) {
        const ac = gl.autoClear;
        if (sub === 0) { gl.setRenderTarget(rtAcc); gl.setClearColor(0x000000, 1); gl.clear(); }
        A.w.value = w ?? 1 / of;
        gl.autoClear = false; // (each moment adds to the others)
        pass(acc, rtAcc);
        gl.autoClear = ac;
        if (sub < of - 1) return;
        src = rtAcc.texture;
      }
      fColor.value = src;

      let first = true;
      for (const l of levels) {
        bSrc.value = src;
        B.thresh.value = first ? 1.0 : 0;
        B.step.value.set(1 / l.h.width, 0);
        pass(blur, l.h);
        bSrc.value = l.h.texture;
        B.thresh.value = 0;
        B.step.value.set(0, 1 / l.h.height);
        pass(blur, l.v);
        src = l.v.texture;
        first = false;
      }
      F.bloom.value = fx.bloom ?? 0.5;
      F.whip.value = fx.whip || 0; F.whipDir.value = fx.whipDir || 1; F.zoom.value = fx.zoomBlur || 0; F.flash.value = fx.flash || 0;
      F.exposure.value = fx.exposure ?? 1; F.sat.value = fx.sat ?? 1.05;
      F.vig.value = fx.vig ?? 0.08;
      pass(fin, null);
    },
  };
}
