// "Glossy toy" look, part 1: physically lit materials for the world (no ink outline on the world),
// and the flat two-tone + ink materials for stick people. Measured targets: research/SegmentZero/style-study.md.
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const INK = '#130c10'; // character line, near-black with a warm tint
export const BRASS = '#f2b24a';
export const GOLD = '#f6c35a';
export const STEEL = '#c3c9cb';
export const COPPER = '#c9602c';
export const IRON = '#23232d';

const cache = new Map();
const memo = (k, f) => {
  if (!cache.has(k)) cache.set(k, f());
  return cache.get(k);
};
const key = (o) => Object.keys(o).sort().map((k) => k + ':' + (o[k]?.uuid || o[k])).join(',');

// ---- world materials --------------------------------------------------------
// Clear-coated toy paint: a long soft sky highlight runs along curved parts.
export const paint = (color, o = {}) => memo('paint' + color + key(o), () => new THREE.MeshPhysicalMaterial({ color, roughness: 0.26, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.35, ...o }));
// Polished metal trim (brass bands, steel rods, copper pipes).
export const metal = (color, rough = 0.2, o = {}) => memo('metal' + color + rough + key(o), () => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 1, ...o }));
export const brass = (rough = 0.2) => metal(BRASS, rough);
export const steel = (rough = 0.28) => metal(STEEL, rough);
export const copper = (rough = 0.35) => metal(COPPER, rough);
export const iron = (rough = 0.4) => metal(IRON, rough, { metalness: 0.7 });
// Wood, concrete, cloth, rubber, earth.
export const matte = (color, rough = 0.88, o = {}) => memo('matte' + color + rough + key(o), () => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...o }));
export const mapped = (map, rough = 0.88, o = {}) => new THREE.MeshStandardMaterial({ map, roughness: rough, metalness: 0, ...o });
export const glass = (color = '#bfe0ee', opacity = 0.42) => memo('glass' + color + opacity, () => new THREE.MeshPhysicalMaterial({ color, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity, envMapIntensity: 2.2, depthWrite: false }));
// Unlit and brighter than white, so the bloom pass picks it up (lamps, sparks, glints).
export const glow = (color, gain = 4) => memo('glow' + color + gain, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(gain), fog: false }));

// ---- canvas textures --------------------------------------------------------
export function canvasTex(w, h, draw, { repeat = null, srgb = true, aniso = 8 } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = aniso;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

// ---- stick people: two flat tones that take the colour of the scene light, plus ink ----
// One set of uniforms shared by every character material; the stage updates it per shot.
export const CHAR = {
  uLightDir: { value: new THREE.Vector3(0.5, 0.5, 0.7).normalize() },
  uTint: { value: new THREE.Color(1, 1, 1) },
  uShadowMul: { value: new THREE.Color(0.6, 0.6, 0.74) },
};

const charVert = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
#include <shadowmap_pars_vertex>
uniform vec3 uLightDir;
uniform float uPush, uBias;
#ifdef USE_TWIST
uniform vec3 uTwist; // angle, the height it starts at, the height it is whole at
#endif
varying vec3 vWN;
varying vec2 vUv;
void main() {
  vUv = uv;
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #ifdef USE_TWIST
    { // turned about the upright axis, more with depth below uTwist.y: a long beard that stays hanging in front of the chest while the head turns
      float k = clamp((uTwist.y - transformed.y) / (uTwist.y - uTwist.z), 0.0, 1.0); k = k * k * (3.0 - 2.0 * k);
      float ta = uTwist.x * k, tc = cos(ta), ts = sin(ta);
      transformed.xz = vec2(tc * transformed.x + ts * transformed.z, -ts * transformed.x + tc * transformed.z);
    }
  #endif
  #include <project_vertex>
  #ifdef USE_BIAS
    mvPosition.xyz += normalize(-mvPosition.xyz) * uBias; // drawn nearer the camera, like a hull's bias
    gl_Position = projectionMatrix * mvPosition;
  #endif
  vec4 worldPosition = modelMatrix * vec4(transformed, 1.0);
  vWN = normalize(mat3(modelMatrix) * objectNormal);
  // sample the shadow map from a point pushed out of the body toward the light, so a character never shadows itself
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
    vDirectionalShadowCoord[0] = directionalShadowMatrix[0] * (worldPosition + vec4(uLightDir * uPush, 0.0));
  #endif
  #include <fog_vertex>
}`;
const charFrag = /* glsl */ `
uniform vec3 uColor, uLightDir, uTint, uShadowMul;
uniform float uTone, uEdge;
#ifdef USE_MAP2
uniform sampler2D uMap;
#endif
varying vec3 vWN;
varying vec2 vUv;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
  vec3 base = uColor;
  #ifdef USE_MAP2
    vec4 tx = texture2D(uMap, vUv);
    #ifdef USE_CUT
      if (tx.a < 0.5) discard; // a painted shape (a moustache) on a clear patch
    #endif
    base *= tx.rgb;
  #endif
  float ndl = dot(normalize(vWN), uLightDir);
  float lit = smoothstep(uEdge - 0.012, uEdge + 0.012, ndl);
  vec3 col = base * uTint * mix(vec3(uTone * 0.985, uTone * 0.99, uTone * 1.01), vec3(1.0), lit);
  float sh = getShadowMask();
  col *= mix(uShadowMul, vec3(1.0), sh);
  gl_FragColor = vec4(col, 1.0);
  #include <fog_fragment>
}`;

// Flat two-tone character surface. `tone` is the dark band as a share of the lit one (0.92 measured).
export function charMat({ color = '#ffffff', map = null, tone = 0.92, edge = -0.25, push = 0.7, side = THREE.FrontSide, bias = 0, cutout = false, twist = null } = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.lights, THREE.UniformsLib.fog, {
      uColor: { value: new THREE.Color(color) }, uTone: { value: tone }, uEdge: { value: edge }, uPush: { value: push }, uBias: { value: bias }, uMap: { value: null },
    }]),
    vertexShader: charVert, fragmentShader: charFrag, lights: true, fog: true, side,
    defines: { ...(map ? { USE_MAP2: 1 } : {}), ...(bias ? { USE_BIAS: 1 } : {}), ...(cutout ? { USE_CUT: 1 } : {}), ...(twist ? { USE_TWIST: 1 } : {}) },
  });
  if (twist) m.uniforms.uTwist = { value: new THREE.Vector3(0, twist[0], twist[1]) }; // twist: [the height it starts at, the height it is whole at]
  m.uniforms.uMap.value = map; // UniformsUtils.merge clones values, so textures and the shared uniforms go in afterwards
  m.uniforms.uLightDir = CHAR.uLightDir;
  m.uniforms.uTint = CHAR.uTint;
  m.uniforms.uShadowMul = CHAR.uShadowMul;
  return m;
}

// Unlit ink for limbs, hands and face lines.
export const inkMat = new THREE.MeshBasicMaterial({ color: INK });

// Inverted-hull ink line of even world thickness. `bias` pulls the line toward the camera so a head's
// outline stays visible where it overlaps the body behind it.
const hullVert = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
uniform float uThick, uBias;
#ifdef USE_TWIST
uniform vec3 uTwist;
#endif
#ifdef USE_FADE
uniform vec2 uFade;
#endif
void main() {
  vec3 transformed = position + normalize(normal) * uThick;
  #ifdef USE_TWIST
    { // turned about the upright axis, more with depth below uTwist.y: a long beard that stays hanging in front of the chest while the head turns
      float k = clamp((uTwist.y - transformed.y) / (uTwist.y - uTwist.z), 0.0, 1.0); k = k * k * (3.0 - 2.0 * k);
      float ta = uTwist.x * k, tc = cos(ta), ts = sin(ta);
      transformed.xz = vec2(tc * transformed.x + ts * transformed.z, -ts * transformed.x + tc * transformed.z);
    }
  #endif
  vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
  float bias = uBias;
  #ifdef USE_FADE
    bias *= 1.0 - smoothstep(uFade.x, uFade.y, position.y); // a head's line comes forward over its collar, not over its hat
  #endif
  mvPosition.xyz += normalize(-mvPosition.xyz) * bias;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;
const hullFrag = /* glsl */ `
uniform vec3 uColor;
#include <common>
#include <fog_pars_fragment>
void main() {
  gl_FragColor = vec4(uColor, 1.0);
  #include <fog_fragment>
}`;
// fade = [y0, y1] (the mesh's own y): the bias is whole below y0 and gone above y1.
export function hullMat(thick, bias = 0, fade = null) {
  return memo('hull' + thick.toFixed(4) + '_' + bias.toFixed(4) + (fade ? '_' + fade.map((v) => v.toFixed(4)).join('_') : ''), () => new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uColor: { value: new THREE.Color(INK) }, uThick: { value: thick }, uBias: { value: bias }, uFade: { value: new THREE.Vector2(...(fade || [0, 1])) } }]),
    vertexShader: hullVert, fragmentShader: hullFrag, side: THREE.BackSide, fog: true, defines: fade ? { USE_FADE: 1 } : {},
  }));
}
// Geometry for a hull: same shape with normals averaged across hard edges, so the line never splits at a corner.
export function hullGeo(geo) {
  const g = geo.clone();
  for (const n of Object.keys(g.attributes)) if (n !== 'position') g.deleteAttribute(n);
  const m = mergeVertices(g, 1e-4);
  m.computeVertexNormals();
  return m;
}
// Add an ink outline to a mesh (as its child, so it follows every move).
export function ink(mesh, thick = 0.018, bias = 0) {
  const h = new THREE.Mesh(hullGeo(mesh.geometry), hullMat(thick, bias));
  h.userData.hull = true;
  mesh.add(h);
  return mesh;
}
