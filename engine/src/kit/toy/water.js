// "Glossy toy" look: water. A glossy animated sea surface, foam wakes behind moving boats, and a gentle bob for
// anything afloat. Added for 024 (Turbinia at Spithead); any video with open water can use it.
//
//   const sea = makeSea({ size: 1400, color: '#1d6b76' });  g.add(sea.mesh);   ...each frame: sea.update(t)
//   const w = wake({ path: (t) => [x, 0, z], len: 3, width: [1.3, 8], style: 'arms' });  g.add(w.g);  w.update(t)
//   const b = bob(t, seed)  ->  { y, pitch, roll }  (metres, radians)
//
// EVERYTHING is a pure function of time: update(t) sets the whole picture for that t (Remotion renders frames out of
// order). The surface is a flat plane at y = 0 in the caller's space; the waves are two normal maps sliding over it
// (a long swell under the paint, fine ripples in the clear coat), so the sky and sun glint off it and move.
import * as THREE from 'three';
import { canvasTex } from './mat.js';
import { rng } from './parts.js';

// A tileable height field as a normal map: a sum of waves with whole-number frequencies, so it wraps at the edges.
function waveNormals(seed, { size = 256, waves = 16, fmin = 1, fmax = 7, strength = 1, stretch = 1 } = {}) {
  const r = rng(seed), list = [];
  for (let i = 0; i < waves; i++) {
    const fx = Math.round(fmin + r() * (fmax - fmin)) * (r() > 0.5 ? 1 : -1);
    const fy = Math.max(1, Math.round((fmin + r() * (fmax - fmin)) * stretch));
    list.push({ fx, fy, ph: r() * 6.283, a: 1 / Math.pow(fx * fx + fy * fy, 0.75) });
  }
  return canvasTex(size, size, (c, w, h) => {
    const img = c.createImageData(w, h), d = img.data, TAU = Math.PI * 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x / w, v = y / h;
      let gx = 0, gy = 0;
      for (const k of list) {
        const s = Math.cos(TAU * (k.fx * u + k.fy * v) + k.ph) * k.a * TAU;
        gx += s * k.fx; gy += s * k.fy;
      }
      gx *= strength * 0.05; gy *= strength * 0.05;
      const n = 1 / Math.sqrt(gx * gx + gy * gy + 1), i = (y * w + x) * 4;
      d[i] = (-gx * n * 0.5 + 0.5) * 255; d[i + 1] = (-gy * n * 0.5 + 0.5) * 255; d[i + 2] = (n * 0.5 + 0.5) * 255; d[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
  }, { srgb: false, repeat: [1, 1] });
}

// Big soft patches of lighter and darker water (wind lanes), so a wide view of the sea is not one flat colour.
function patchTex(seed, color, { size = 256, n = 70, amount = 0.1 } = {}) {
  const r = rng(seed), base = new THREE.Color(color);
  return canvasTex(size, size, (c, w, h) => {
    c.fillStyle = '#' + base.getHexString(); c.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, rad = 20 + r() * 60, lift = (r() - 0.5) * 2 * amount;
      const col = base.clone().offsetHSL(0, -lift * 0.3, lift);
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { // drawn nine times so it tiles
        const g = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
        g.addColorStop(0, `rgba(${col.r * 255 | 0},${col.g * 255 | 0},${col.b * 255 | 0},0.55)`);
        g.addColorStop(1, `rgba(${col.r * 255 | 0},${col.g * 255 | 0},${col.b * 255 | 0},0)`);
        c.fillStyle = g; c.fillRect(0, 0, w, h);
      }
    }
  }, { repeat: [1, 1] });
}

// The sea: a glossy clear-coated plane with two layers of moving waves.
//   size     the side of the square, m           color   the water's own colour (deep teal by default)
//   swell    metres per tile of the long swell    ripple  metres per tile of the fine ripples
//   flow     [[x, z], [x, z]] how fast each layer slides, tiles per second
//   chop     bump strength of the swell (0.4 calm .. 1.6 choppy)        patches  colour variation, 0 = none
//   rough    paint roughness (lower = sharper sun glitter)
export function makeSea({ size = 1400, color = '#1d6b76', seed = 1, swell = 26, ripple = 7, flow = [[0.004, 0.011], [-0.012, 0.02]], chop = 1, patches = 0.09, rough = 0.16, coatRough = 0.05, env = 1.1 } = {}) {
  const nA = waveNormals(seed, { strength: 1.1, fmin: 1, fmax: 5, stretch: 0.7 });
  const nB = waveNormals(seed + 7, { strength: 1.4, fmin: 2, fmax: 9 });
  nA.repeat.set(size / swell, size / swell);
  nB.repeat.set(size / ripple, size / ripple);
  const map = patches > 0 ? patchTex(seed + 3, color, { amount: patches }) : null;
  if (map) map.repeat.set(size / 180, size / 180);
  const mat = new THREE.MeshPhysicalMaterial({
    color: map ? '#ffffff' : color, map, roughness: rough, metalness: 0, clearcoat: 1, clearcoatRoughness: coatRough,
    normalMap: nA, normalScale: new THREE.Vector2(0.6 * chop, 0.6 * chop), clearcoatNormalMap: nB, clearcoatNormalScale: new THREE.Vector2(0.7 * chop, 0.7 * chop),
    envMapIntensity: env,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  return {
    mesh, mat,
    update(t) {
      nA.offset.set(flow[0][0] * t, flow[0][1] * t);
      nB.offset.set(flow[1][0] * t, flow[1][1] * t);
    },
  };
}

// Foam: grey-scale noise, read as alpha. Tiled in world space (x, z), so foam stays put on the water as a boat passes.
let _foam;
function foamTex() {
  return (_foam ||= canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
    const r = rng(41);
    for (let i = 0; i < 900; i++) {
      const x = r() * w, y = r() * h, rad = 3 + r() * 14, k = 0.35 + r() * 0.65;
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
        const g = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
        g.addColorStop(0, `rgba(255,255,255,${k})`); g.addColorStop(0.6, `rgba(255,255,255,${k * 0.5})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g; c.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
      }
    }
  }, { srgb: false, repeat: [1, 1] }));
}
const ACROSS = [-1, -0.86, -0.62, -0.32, 0, 0.32, 0.62, 0.86, 1];
const PROFILE = {
  arms: [0, 1, 0.42, 0.16, 0.1, 0.16, 0.42, 1, 0], // the V of a bow wave: bright edges, a thin middle
  churn: [0, 0.3, 0.72, 0.95, 1, 0.95, 0.72, 0.3, 0], // white water behind a propeller
};
// Foam is unlit white (it is brighter than the water round it in any light), fogged like everything else.
const foamVert = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
attribute float foam;
varying float vA; varying vec2 vUv;
void main() {
  vA = foam; vUv = uv;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;
const foamFrag = /* glsl */ `
uniform vec3 uColor; uniform sampler2D uMap;
varying float vA; varying vec2 vUv;
#include <common>
#include <fog_pars_fragment>
void main() {
  float n = texture2D(uMap, vUv).g;
  float a = clamp(vA * (0.25 + 1.1 * n), 0.0, 1.0);
  gl_FragColor = vec4(uColor, a);
  #include <fog_fragment>
}`;
function foamMat(color) {
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uColor: { value: new THREE.Color(color) } }]);
  uniforms.uMap = { value: foamTex() };
  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: foamVert, fragmentShader: foamFrag, transparent: true, depthWrite: false, fog: true,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  });
}
const smooth = (x) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

// A foam trail left on the water by a moving point (a bow or a stern).
//   path(t) -> [x, y, z]   where the point is at time t, in the same space as the wake's group (y is ignored)
//   len      seconds of trail                         width  [half-width at the point, half-width at the far end] (m),
//                                                             or (age, speed) => half-width
//   style    'arms' (a bow wave's V) or 'churn' (propeller wash)   tile   metres per repeat of the foam noise
//   refSpeed foam is full strength at this speed (m/s) and fades as the point slows; still water leaves none
//   from, to the trail is only laid down between these times
export function wake({ path, len = 3, segs = 72, width = [1, 6], y = 0.035, style = 'arms', color = '#e9efee', opacity = 0.9, tile = 9, refSpeed = 8, from = -Infinity, to = Infinity, profile = null } = {}) {
  const C = ACROSS.length, prof = profile || PROFILE[style] || PROFILE.arms;
  const N = (segs + 1) * C;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(N * 3), col = new Float32Array(N), uv = new Float32Array(N * 2);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('foam', new THREE.BufferAttribute(col, 1));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const idx = [];
  for (let k = 0; k < segs; k++) for (let j = 0; j < C - 1; j++) {
    const a = k * C + j, b = a + C;
    idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
  geo.setIndex(idx);
  const mat = foamMat(color);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  mesh.renderOrder = 2;
  const g = new THREE.Group();
  g.add(mesh);
  const wf = typeof width === 'function' ? width : (a) => width[0] + (width[1] - width[0]) * Math.pow(a / len, 0.7);
  let lx = 1, lz = 0;
  return {
    g, mesh,
    update(t) {
      for (let k = 0; k <= segs; k++) {
        const a = len * Math.pow(k / segs, 1.25), b = t - a;
        const p = path(b), q = path(b - 0.06);
        let dx = p[0] - q[0], dz = p[2] - q[2];
        const dl = Math.hypot(dx, dz), speed = dl / 0.06;
        if (dl > 1e-5) { dx /= dl; dz /= dl; lx = dx; lz = dz; } else { dx = lx; dz = lz; }
        const hw = wf(a, speed);
        const on = b >= from && b <= to ? 1 : 0;
        const alpha = on * opacity * Math.pow(1 - a / len, 1.5) * smooth(a / 0.06 + 0.25) * Math.min(1, speed / refSpeed);
        for (let j = 0; j < C; j++) {
          const i = k * C + j, s = ACROSS[j] * hw;
          const x = p[0] - dz * s, z = p[2] + dx * s;
          pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
          uv[i * 2] = x / tile; uv[i * 2 + 1] = -z / tile;
          col[i] = alpha * prof[j];
        }
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.foam.needsUpdate = true;
      geo.attributes.uv.needsUpdate = true;
    },
  };
}

// A slow bob for anything afloat: heave (m), pitch and roll (rad). amp scales it (a battleship ~0.3, a launch ~1).
export function bob(t, seed = 1, amp = 1) {
  const s = seed * 1.37;
  return {
    y: amp * (0.06 * Math.sin(t * 1.1 + s) + 0.03 * Math.sin(t * 1.9 + s * 2.1)),
    pitch: amp * (0.008 * Math.sin(t * 0.9 + s * 1.3) + 0.004 * Math.sin(t * 1.7 + s)),
    roll: amp * (0.012 * Math.sin(t * 0.75 + s * 0.7) + 0.005 * Math.sin(t * 1.6 + s * 1.9)),
  };
}
