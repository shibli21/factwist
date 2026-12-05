// "Glossy toy" look, part 1: physically lit materials for the world (no ink outline on the world),
// and the flat two-tone + ink materials for stick people. Measured targets: research/SegmentZero/style-study.md.
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { NodeMaterial, MeshBasicNodeMaterial, LightingModel } from 'three/webgpu';
import { uniform, texture, vec3, vec4, float, dot, mix, clamp, smoothstep, cos, sin, pow, max, diffuseColor, positionLocal, positionGeometry, positionView, positionWorld, normalLocal, normalWorldGeometry, cameraProjectionMatrix, cameraPosition } from 'three/tsl';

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
// One set of uniforms shared by every character material; the stage updates it per shot. (TSL uniform nodes: `.value`
// works as it did on the old ShaderMaterial uniforms.)
export const CHAR = {
  uLightDir: uniform(new THREE.Vector3(0.5, 0.5, 0.7).normalize()),
  uTint: uniform(new THREE.Color(1, 1, 1)),
  uShadowMul: uniform(new THREE.Color(0.6, 0.6, 0.74)),
  // The Ricks Clips finish (2026-12-05, research/RicksClips3000/rea/chars.md): 0 = the flat two-tone cel of the earlier
  // videos; 1 = a soft gradient instead of the hard band, a hot specular streak and a rim light on every character.
  // The stage sets it from the mood (`gloss` on the R_ moods) or the shot; each material scales the streak with `spec`.
  uGloss: uniform(0),
};

// turned about the upright axis, more with depth below tw.y: a long beard that stays hanging in front of the chest
// while the head turns. tw = (angle, the height it starts at, the height it is whole at).
const twisted = (p, tw) => {
  const k = smoothstep(0, 1, clamp(tw.y.sub(p.y).div(tw.y.sub(tw.z)), 0, 1));
  const ta = tw.x.mul(k), tc = cos(ta), ts = sin(ta);
  return vec3(tc.mul(p.x).add(ts.mul(p.z)), p.y, ts.negate().mul(p.x).add(tc.mul(p.z)));
};
// a vertex drawn `bias` metres nearer the camera along its view ray (a hull's line over the body behind it)
const biased = (bias) => cameraProjectionMatrix.mul(vec4(positionView.add(positionView.negate().normalize().mul(bias)), 1));

// The two tones, lit only by the sun (the light the stage marks userData.sun): base x tint, the dark band below the
// edge, and the sun's shadow taken from a point pushed out of the body toward the light (material
// receivedShadowPositionNode), so a character never shadows itself. Other lights and the sky leave it alone.
class CharLighting extends LightingModel {
  constructor(m) { super(); this.m = m; }
  direct({ lightNode, reflectedLight }) {
    if (!lightNode.light?.userData?.sun) return;
    const u = this.m.uniforms;
    const N = normalWorldGeometry.normalize(), gl = CHAR.uGloss;
    const ndl = dot(N, CHAR.uLightDir);
    const hard = smoothstep(u.uEdge.sub(0.012), u.uEdge.add(0.012), ndl);
    // glossy: a wide soft ramp from the dark side into the light (the Ricks heads and beans are shaded, not banded)
    const soft = smoothstep(u.uEdge.sub(0.5), u.uEdge.add(0.75), ndl);
    const lit = mix(hard, soft, gl);
    const tone = vec3(u.uTone.mul(0.985), u.uTone.mul(0.99), u.uTone.mul(1.01));
    // (the soft ramp goes a little deeper than the cel band, so a round body still reads as round)
    const toneG = mix(tone, tone.mul(tone), gl.mul(0.55));
    let col = diffuseColor.rgb.mul(CHAR.uTint).mul(mix(toneG, vec3(1), lit));
    let shade = float(1);
    if (lightNode.shadowNode) { shade = float(lightNode.shadowNode.x ?? lightNode.shadowNode); col = col.mul(mix(CHAR.uShadowMul, vec3(1), shade)); }
    // the specular streak: a tight, slightly stepped Blinn highlight (a toy's clear coat), only where the sun reaches
    const V = cameraPosition.sub(positionWorld).normalize();
    const H = CHAR.uLightDir.add(V).normalize();
    const nh = max(dot(N, H), 0);
    const spot = smoothstep(0.86, 0.93, pow(nh, 18)).mul(0.55).add(pow(nh, 60).mul(0.35));
    const rim = smoothstep(0.55, 0.85, float(1).sub(max(dot(N, V), 0))).mul(smoothstep(-0.3, 0.4, ndl));
    const hi = spot.mul(u.uSpec).add(rim.mul(0.16).mul(u.uRim)).mul(gl).mul(shade);
    col = col.add(CHAR.uTint.mul(hi));
    reflectedLight.directDiffuse.addAssign(col);
  }
}
class CharMaterial extends NodeMaterial {
  static get type() { return 'CharMaterial'; }
  constructor(o) { super(); this.lights = true; this.fog = true; this.setValues(o); }
  setupLightingModel() { return new CharLighting(this); }
}

// Flat two-tone character surface. `tone` is the dark band as a share of the lit one (0.92 measured).
export function charMat({ color = '#ffffff', map = null, tone = 0.92, edge = -0.25, push = 0.7, side = THREE.FrontSide, bias = 0, cutout = false, twist = null, spec = 1, rim = 1 } = {}) {
  const u = { uColor: uniform(new THREE.Color(color)), uTone: uniform(tone), uEdge: uniform(edge), uPush: uniform(push), uBias: uniform(bias), uSpec: uniform(spec), uRim: uniform(rim) };
  if (map) u.uMap = texture(map);
  if (twist) u.uTwist = uniform(new THREE.Vector3(0, twist[0], twist[1])); // twist: [the height it starts at, the height it is whole at]
  u.uLightDir = CHAR.uLightDir; u.uTint = CHAR.uTint; u.uShadowMul = CHAR.uShadowMul;
  const m = new CharMaterial({ side });
  m.uniforms = u;
  m.colorNode = map ? vec4(u.uColor.mul(u.uMap.rgb), u.uMap.a) : vec4(u.uColor, 1);
  if (map && cutout) m.alphaTest = 0.5; // a painted shape (a moustache) on a clear patch
  if (twist) m.positionNode = twisted(positionLocal, u.uTwist);
  if (bias) m.vertexNode = biased(u.uBias); // drawn nearer the camera, like a hull's bias
  m.receivedShadowPositionNode = positionWorld.add(CHAR.uLightDir.mul(u.uPush));
  return m;
}

// Unlit ink for limbs, hands and face lines.
export const inkMat = new THREE.MeshBasicMaterial({ color: INK });

// Inverted-hull ink line of even world thickness. `bias` pulls the line toward the camera so a head's
// outline stays visible where it overlaps the body behind it.
// fade = [y0, y1] (the mesh's own y): the bias is whole below y0 and gone above y1 (a head's line comes forward over its
// collar, not over its hat). twist: a charMat's uTwist uniform, so the line turns with its fill (a beard).
function makeHull(thick, bias, fade, twist) {
  const u = { uColor: uniform(new THREE.Color(INK)), uThick: uniform(thick), uBias: uniform(bias), uFade: uniform(new THREE.Vector2(...(fade || [0, 1]))) };
  if (twist) u.uTwist = twist;
  const m = new MeshBasicNodeMaterial({ side: THREE.BackSide, fog: true });
  m.uniforms = u;
  m.colorNode = u.uColor;
  const p = positionLocal.add(normalLocal.normalize().mul(u.uThick));
  m.positionNode = twist ? twisted(p, twist) : p;
  m.vertexNode = biased(fade ? u.uBias.mul(float(1).sub(smoothstep(u.uFade.x, u.uFade.y, positionGeometry.y))) : u.uBias);
  m.userData.hull = { thick, bias, fade };
  return m;
}
export function hullMat(thick, bias = 0, fade = null, twist = null) {
  if (twist) return makeHull(thick, bias, fade, twist);
  return memo('hull' + thick.toFixed(4) + '_' + bias.toFixed(4) + (fade ? '_' + fade.map((v) => v.toFixed(4)).join('_') : ''), () => makeHull(thick, bias, fade, null));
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
