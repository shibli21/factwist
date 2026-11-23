// Post-processing: depth-of-field focused at the look-at distance, light vignette, dip to cream.
import * as THREE from 'three';
import { CREAM } from './kit.js';

const frag = /* glsl */ `
uniform sampler2D tColor; uniform sampler2D tDepth;
uniform float uNear, uFar, uFocus, uK, uMaxR, uDip, uVig;
uniform vec2 uRes; uniform vec3 uCream;
varying vec2 vUv;
float lin(vec2 uv){ float z = texture2D(tDepth, uv).x * 2.0 - 1.0; return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear)); }
float coc(float d){ return clamp(uK * abs(1.0 / uFocus - 1.0 / d), 0.0, uMaxR); }
void main(){
  float d0 = lin(vUv), c0 = coc(d0);
  vec3 acc = texture2D(tColor, vUv).rgb; float ws = 1.0;
  for (int i = 1; i <= 56; i++) {
    float fi = float(i), r = sqrt(fi / 56.0) * uMaxR, a = fi * 2.39996;
    vec2 uv = vUv + vec2(cos(a), sin(a)) * r / uRes;
    float d = lin(uv), c = coc(d);
    float w = smoothstep(r - 0.8, r + 0.8, c);           // the tap's own blur reaches this pixel
    if (d > d0) w = min(w, smoothstep(r - 0.8, r + 0.8, c0)); // background never bleeds over sharper foreground
    acc += texture2D(tColor, uv).rgb * w; ws += w;
  }
  vec3 col = acc / ws;
  vec2 q = (vUv - 0.5) * vec2(0.9, 1.0);
  col *= mix(1.0 - uVig, 1.0, smoothstep(0.78, 0.32, length(q)));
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
      uNear: { value: 0.1 }, uFar: { value: 500 }, uFocus: { value: 5 }, uK: { value: 8 }, uMaxR: { value: 11 },
      uDip: { value: 0 }, uVig: { value: 0.2 }, uRes: { value: new THREE.Vector2(720, 1280) }, uCream: { value: new THREE.Color(CREAM) },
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
      u.uNear.value = camera.near;
      u.uFar.value = camera.far;
      u.uFocus.value = fx.focus;
      u.uK.value = fx.K * k;
      u.uMaxR.value = 11 * k;
      u.uDip.value = fx.dip;
      gl.setRenderTarget(rt);
      gl.clear();
      gl.render(scene, camera);
      gl.setRenderTarget(null);
      gl.render(pscene, pcam);
    },
  };
}
