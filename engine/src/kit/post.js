// Post-processing: 01_exact_beach_taper silky directional calligraphic silhouette stroke
// (thin sunlit upper-left rim -> bold weighted lower-right shadow sweep), shallow DoF bokeh, vignette, dip to cream.
import * as THREE from 'three';
import { CREAM, INK, STYLE } from './kit.js';

const frag = /* glsl */ `
uniform sampler2D tColor; uniform sampler2D tDepth;
uniform float uNear, uFar, uFocus, uK, uMaxR, uDip, uVig, uScale, uZoom, uWhip, uTaper;
uniform vec2 uRes; uniform vec3 uCream; uniform vec3 uInk;
varying vec2 vUv;

float lin(vec2 uv){
  float z = texture2D(tDepth, clamp(uv, 0.001, 0.999)).x * 2.0 - 1.0;
  return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear));
}
float coc(float d){
  float fg = d < uFocus ? 1.38 : 1.0;
  return clamp(uK * fg * abs(1.0 / uFocus - 1.0 / d), 0.0, uMaxR);
}

// Compute directional calligraphic silhouette edge (01_exact_beach_taper: 1:5 thin lit -> bold shadow sweep)
float calligraphicSilhouette(vec2 uv, float scalePx, float dCenter){
  // Estimate local silhouette normal from depth gradient (points from foreground object outward to deeper background)
  vec2 gStep = vec2(1.4 * scalePx) / uRes;
  float dR = lin(uv + vec2(gStep.x, 0.0));
  float dL = lin(uv - vec2(gStep.x, 0.0));
  float dU = lin(uv + vec2(0.0, gStep.y));
  float dD = lin(uv - vec2(0.0, gStep.y));
  vec2 grad = vec2(dR - dL, dU - dD);
  float gLen = length(grad);
  vec2 nrm = gLen > 0.001 ? grad / gLen : vec2(0.707, -0.707);

  // Lower-right shadow direction in UV coordinates (+x right, -y down)
  vec2 shDir = normalize(vec2(0.72, -0.69));
  float shadowAlign = clamp(0.5 + 0.5 * dot(nrm, shDir), 0.0, 1.0);
  // 01_exact_beach_taper 1:5 calligraphic radius (thin sunlit rim -> bold weighted lower-right sweep!)
  // uTaper = 1: 01_exact_beach_taper sweep; uTaper = 0: 00_clean_base thin even line
  float radPx = mix(1.15, mix(0.7, 6.2, pow(shadowAlign, 1.35)), uTaper) * scalePx;

  // Sample 8-tap ring at calibrated directional radius + directional shadow offset
  // Only ink pixels on the OUTSIDE/BOUNDARY of a closer object (where dCenter > neighbor or right on jump)
  float maxJump = 0.0;
  float minD = dCenter;
  vec2 shShift = shDir * (radPx * 0.42 * uTaper) / uRes;
  for (int k = 0; k < 8; k++) {
    float a = float(k) * 0.78539816;
    vec2 dir = vec2(cos(a), sin(a));
    // Shift sampling slightly toward sun (-shDir) so ink extends outward onto the shadow side (lower-right)!
    vec2 suv = uv + (dir * radPx) / uRes - shShift;
    float ds = lin(suv);
    float jump = max(0.0, dCenter - ds); // closer object is in -shDir (upper-left) -> we are on its lower-right shadow rim!
    maxJump = max(maxJump, jump);
    minD = min(minD, ds);
  }
  // Also preserve crisp thin 1px outline on the sunlit upper-left side so silhouettes stay completely sealed
  float thinJump = 0.0;
  vec2 oThin = vec2(0.95 * scalePx) / uRes;
  thinJump = max(thinJump, abs(lin(uv + vec2(oThin.x, 0.0)) - dCenter));
  thinJump = max(thinJump, abs(lin(uv - vec2(oThin.x, 0.0)) - dCenter));
  thinJump = max(thinJump, abs(lin(uv + vec2(0.0, oThin.y)) - dCenter));
  thinJump = max(thinJump, abs(lin(uv - vec2(0.0, oThin.y)) - dCenter));

  float relShadow = maxJump / max(minD, 0.4);
  float relThin = thinJump / max(minD, 0.4);
  float aShadow = smoothstep(0.055, 0.14, relShadow);
  float aThin = smoothstep(0.075, 0.17, relThin) * 0.62;
  return clamp(max(aShadow, aThin), 0.0, 1.0);
}

void main(){
  float d0 = lin(vUv), c0 = coc(d0);
  // Crisp silky 56-tap bokeh DoF
  vec3 acc = texture2D(tColor, vUv).rgb; float ws = 1.0;
  for (int i = 1; i <= 56; i++) {
    float fi = float(i), r = sqrt(fi / 56.0) * uMaxR, a = fi * 2.39996;
    vec2 uv = vUv + vec2(cos(a), sin(a)) * r / uRes;
    float d = lin(uv), c = coc(d);
    float w = smoothstep(r - 0.8, r + 0.8, c);
    if (d > d0) w = min(w, smoothstep(r - 0.8, r + 0.8, c0));
    acc += texture2D(tColor, uv).rgb * w; ws += w;
  }
  vec3 col = acc / ws;

  // Apply silky 01_exact_beach_taper calligraphic silhouette stroke on in-focus 3D objects
  // Keep out-of-focus foreground bokeh creamy and distant mist hills atmospheric!
  float sharpMask = smoothstep(5.0 * uScale, 1.1 * uScale, c0);
  float distFade = smoothstep(95.0, 26.0, d0);
  float silA = calligraphicSilhouette(vUv, uScale, d0) * sharpMask * distFade;
  col = mix(col, uInk, silA * 0.88);

  // Subtle cel vibrancy lift so colors sing cleanly
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(luma), col, 1.10);
  // Ricks Clips-style kinetic transitions: radial zoom blur (push-through) and horizontal whip smear
  float mb = max(uZoom, uWhip);
  if (mb > 0.01) {
    vec3 b = vec3(0.0);
    vec2 rad = vUv - 0.5;
    for (int i = 0; i < 18; i++) {
      float f = float(i) / 17.0;
      vec2 off = -rad * f * 0.24 * uZoom + vec2((f - 0.5) * 0.30 * uWhip, 0.0);
      b += texture2D(tColor, clamp(vUv + off, 0.001, 0.999)).rgb;
    }
    b /= 18.0;
    col = mix(col, b, clamp(mb * 1.35, 0.0, 1.0));
  }
  vec2 q = (vUv - 0.5) * vec2(0.9, 1.0);
  col *= mix(1.0 - uVig, 1.0, smoothstep(0.82, 0.34, length(q)));
  col = mix(col, uCream, uDip);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

export function makePost(gl) {
  const size = gl.getDrawingBufferSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, { samples: 4, type: THREE.HalfFloatType });
  rt.depthTexture = new THREE.DepthTexture(size.x, size.y);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      tColor: { value: rt.texture }, tDepth: { value: rt.depthTexture },
      uNear: { value: 0.1 }, uFar: { value: 500 }, uFocus: { value: 5 }, uK: { value: 8 }, uMaxR: { value: 15 },
      uDip: { value: 0 }, uVig: { value: 0.16 }, uScale: { value: 1 }, uZoom: { value: 0 }, uWhip: { value: 0 }, uTaper: { value: 0 },
      uRes: { value: new THREE.Vector2(720, 1280) },
      uCream: { value: new THREE.Color(CREAM) },
      uInk: { value: new THREE.Color(INK) },
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: frag, depthTest: false, depthWrite: false,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  quad.frustumCulled = false;
  const pscene = new THREE.Scene();
  pscene.add(quad);
  const pcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  return {
    render(scene, camera, fx) {
      gl.getDrawingBufferSize(size);
      if (rt.width !== size.x || rt.height !== size.y) rt.setSize(size.x, size.y);
      const k = size.x / 720, u = mat.uniforms;
      u.uRes.value.set(size.x, size.y);
      u.uScale.value = k;
      u.uNear.value = camera.near;
      u.uFar.value = camera.far;
      u.uFocus.value = fx.focus;
      u.uK.value = fx.K * k;
      u.uMaxR.value = 15 * k;
      u.uDip.value = fx.dip;
      u.uTaper.value = STYLE.stroke === 'clean' ? 0 : 1;
      u.uZoom.value = fx.zoomBlur || 0;
      u.uWhip.value = fx.whip || 0;
      gl.setRenderTarget(rt);
      gl.clear();
      gl.render(scene, camera);
      gl.setRenderTarget(null);
      gl.render(pscene, pcam);
    },
  };
}
