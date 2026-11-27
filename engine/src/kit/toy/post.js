// "Glossy toy" look, part 3: the finishing pass. Depth of field, bloom on glints and lamps, whip-pan smear,
// white flash, a gentle filmic shoulder, grade and vignette. The scene is rendered in linear light first.
import * as THREE from 'three';

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

const dofFrag = /* glsl */ `
uniform sampler2D tColor; uniform sampler2D tDepth;
uniform float uNear, uFar, uFocus, uK, uMaxR, uBand;
uniform vec2 uRes;
varying vec2 vUv;
float lin(vec2 uv){
  float z = texture2D(tDepth, clamp(uv, 0.001, 0.999)).x * 2.0 - 1.0;
  return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear));
}
float coc(float d){
  float fg = d < uFocus ? 1.3 : 1.0;
  // uBand: a zone round the focus distance (in 1/m) that stays fully sharp, so a whole group of people can be in focus
  return clamp(uK * fg * max(0.0, abs(1.0 / uFocus - 1.0 / d) - uBand), 0.0, uMaxR);
}
void main(){
  float d0 = lin(vUv), c0 = coc(d0);
  vec3 acc = texture2D(tColor, vUv).rgb; float ws = 1.0;
  for (int i = 1; i <= 64; i++) {
    float fi = float(i), r = sqrt(fi / 64.0) * uMaxR, a = fi * 2.39996;
    vec2 uv = vUv + vec2(cos(a), sin(a)) * r / uRes;
    float d = lin(uv), c = coc(d);
    float w = smoothstep(r - 0.8, r + 0.8, c);
    if (d > d0) w = min(w, smoothstep(r - 0.8, r + 0.8, c0));
    // bright out-of-focus points keep their punch (bokeh discs on brass and lamps)
    vec3 s = texture2D(tColor, uv).rgb;
    w *= 1.0 + 0.35 * max(0.0, max(s.r, max(s.g, s.b)) - 1.0);
    acc += s * w; ws += w;
  }
  gl_FragColor = vec4(acc / ws, 1.0);
}`;

const blurFrag = /* glsl */ `
uniform sampler2D tSrc; uniform vec2 uStep; uniform float uThresh;
varying vec2 vUv;
vec3 pick(vec2 uv){
  vec3 c = texture2D(tSrc, uv).rgb;
  if (uThresh > 0.0) {
    float p = max(c.r, max(c.g, c.b));
    c *= smoothstep(uThresh, uThresh + 0.6, p);
    c = min(c, vec3(12.0));
  }
  return c;
}
void main(){
  vec3 c = pick(vUv) * 0.2270;
  c += (pick(vUv + uStep * 1.3846) + pick(vUv - uStep * 1.3846)) * 0.3162;
  c += (pick(vUv + uStep * 3.2308) + pick(vUv - uStep * 3.2308)) * 0.0703;
  gl_FragColor = vec4(c, 1.0);
}`;

const finalFrag = /* glsl */ `
uniform sampler2D tColor, tB1, tB2, tB3, tB4;
uniform float uBloom, uWhip, uZoom, uFlash, uVig, uExposure, uSat, uWhipDir;
varying vec2 vUv;
vec3 shoulder(vec3 c){
  // true colours below 0.9, a soft roll-off above it (after the Khronos neutral curve, without its black offset)
  float p = max(c.r, max(c.g, c.b));
  const float s = 0.9;
  if (p < s) return c;
  float d = 1.0 - s;
  float np = 1.0 - d * d / (p + d - s);
  c *= np / p;
  float g = 1.0 - 1.0 / (0.15 * (p - np) + 1.0);
  return mix(c, vec3(np), g);
}
vec3 scene(vec2 uv){ return texture2D(tColor, clamp(uv, 0.001, 0.999)).rgb; }
void main(){
  vec3 col = scene(vUv);
  float mb = max(uZoom, uWhip);
  if (mb > 0.01) {
    vec3 b = vec3(0.0);
    vec2 rad = vUv - 0.5;
    for (int i = 0; i < 24; i++) {
      float f = float(i) / 23.0;
      vec2 off = -rad * f * 0.24 * uZoom + vec2((f - 0.5) * 0.42 * uWhip * uWhipDir, 0.0);
      b += scene(vUv + off);
    }
    col = mix(col, b / 24.0, clamp(mb * 1.4, 0.0, 1.0));
  }
  vec3 bl = texture2D(tB1, vUv).rgb * 0.34 + texture2D(tB2, vUv).rgb * 0.28 + texture2D(tB3, vUv).rgb * 0.22 + texture2D(tB4, vUv).rgb * 0.16;
  col += bl * uBloom;
  col *= uExposure;
  col += vec3(1.0, 0.98, 0.94) * uFlash * 3.0;       // white bloom flash between places
  col = shoulder(col);
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(luma), col, uSat);
  col = mix(col, col * col * (3.0 - 2.0 * col), 0.46); // gentle S-curve: deeper shade, brighter light
  col = col * 0.985 + 0.012;                          // lifted blacks: almost nothing below 6%
  vec2 q = (vUv - 0.5) * vec2(0.9, 1.0);
  col *= mix(1.0 - uVig, 1.0, smoothstep(0.85, 0.35, length(q)));
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  #include <colorspace_fragment>
}`;

export function makeToyPost(gl) {
  const size = gl.getDrawingBufferSize(new THREE.Vector2());
  const hf = { type: THREE.HalfFloatType, depthBuffer: false };
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, { samples: 4, type: THREE.HalfFloatType });
  rt.depthTexture = new THREE.DepthTexture(size.x, size.y);
  const rtDof = new THREE.WebGLRenderTarget(size.x, size.y, hf);
  const levels = [2, 4, 8, 16].map((d) => ({ d, h: new THREE.WebGLRenderTarget(4, 4, hf), v: new THREE.WebGLRenderTarget(4, 4, hf) }));

  const dof = new THREE.ShaderMaterial({
    uniforms: { tColor: { value: rt.texture }, tDepth: { value: rt.depthTexture }, uNear: { value: 0.1 }, uFar: { value: 900 }, uFocus: { value: 5 }, uK: { value: 8 }, uMaxR: { value: 15 }, uBand: { value: 0 }, uRes: { value: new THREE.Vector2() } },
    vertexShader: VERT, fragmentShader: dofFrag, depthTest: false, depthWrite: false,
  });
  const blur = new THREE.ShaderMaterial({
    uniforms: { tSrc: { value: null }, uStep: { value: new THREE.Vector2() }, uThresh: { value: 0 } },
    vertexShader: VERT, fragmentShader: blurFrag, depthTest: false, depthWrite: false,
  });
  const fin = new THREE.ShaderMaterial({
    uniforms: {
      tColor: { value: rtDof.texture }, tB1: { value: levels[0].v.texture }, tB2: { value: levels[1].v.texture }, tB3: { value: levels[2].v.texture }, tB4: { value: levels[3].v.texture },
      uBloom: { value: 0.5 }, uWhip: { value: 0 }, uWhipDir: { value: 1 }, uZoom: { value: 0 }, uFlash: { value: 0 }, uVig: { value: 0.08 }, uExposure: { value: 1 }, uSat: { value: 1.05 },
    },
    vertexShader: VERT, fragmentShader: finalFrag, depthTest: false, depthWrite: false,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), dof);
  quad.frustumCulled = false;
  const pscene = new THREE.Scene();
  pscene.add(quad);
  const pcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  // motion blur: the depth-of-field image of several moments inside one frame's shutter, averaged (added at 1/N each)
  // into rtAcc; bloom and the grade then run once on the average. (Thin ink lines and text moving more than their own
  // width a frame strobed as flicker at 30 fps; 027 QA, 2026-11-27.)
  const rtAcc = new THREE.WebGLRenderTarget(size.x, size.y, hf);
  const acc = new THREE.ShaderMaterial({
    uniforms: { tSrc: { value: null }, uW: { value: 1 } },
    vertexShader: VERT, fragmentShader: 'uniform sampler2D tSrc; uniform float uW; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tSrc, vUv).rgb * uW, 1.0); }',
    depthTest: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending,
  });
  const pass = (mat, target) => {
    quad.material = mat;
    gl.setRenderTarget(target);
    gl.render(pscene, pcam);
  };

  return {
    // fx: { focus, K, band, bloom, whip, whipDir, zoomBlur, flash, exposure, sat }
    // sub / of: this is moment `sub` of `of` inside the frame's shutter (motion blur); the image is finished after the last
    render(scene, camera, fx, { sub = 0, of = 1 } = {}) {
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
      gl.clear();
      gl.render(scene, camera);

      const u = dof.uniforms;
      u.uRes.value.set(size.x, size.y);
      u.uNear.value = camera.near; u.uFar.value = camera.far;
      u.uFocus.value = fx.focus; u.uK.value = fx.K * k; u.uMaxR.value = 16 * k; u.uBand.value = fx.band || 0;
      pass(dof, rtDof);
      let src = rtDof.texture;
      if (of > 1) {
        if (sub === 0) { const cc = gl.getClearColor(new THREE.Color()), ca = gl.getClearAlpha(); gl.setRenderTarget(rtAcc); gl.setClearColor(0x000000, 1); gl.clear(); gl.setClearColor(cc, ca); }
        acc.uniforms.tSrc.value = rtDof.texture;
        acc.uniforms.uW.value = 1 / of;
        const ac = gl.autoClear;
        gl.autoClear = false; // (each moment adds to the others)
        pass(acc, rtAcc);
        gl.autoClear = ac;
        if (sub < of - 1) return;
        src = rtAcc.texture;
      }
      fin.uniforms.tColor.value = src;

      let first = true;
      for (const l of levels) {
        blur.uniforms.tSrc.value = src;
        blur.uniforms.uThresh.value = first ? 1.0 : 0;
        blur.uniforms.uStep.value.set(1 / l.h.width, 0);
        pass(blur, l.h);
        blur.uniforms.tSrc.value = l.h.texture;
        blur.uniforms.uThresh.value = 0;
        blur.uniforms.uStep.value.set(0, 1 / l.h.height);
        pass(blur, l.v);
        src = l.v.texture;
        first = false;
      }
      const f = fin.uniforms;
      f.uBloom.value = fx.bloom ?? 0.5;
      f.uWhip.value = fx.whip || 0; f.uWhipDir.value = fx.whipDir || 1; f.uZoom.value = fx.zoomBlur || 0; f.uFlash.value = fx.flash || 0;
      f.uExposure.value = fx.exposure ?? 1; f.uSat.value = fx.sat ?? 1.05;
      pass(fin, null);
    },
  };
}
