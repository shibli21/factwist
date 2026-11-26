// 012: the world is six places, each built in its own file with its own acting, flights and labels.
// makeWorld puts them far apart, shows only the one on screen and joins their flights into one camera.
//
// Texture warm-up: the full render runs several browser tabs on a shared integrated graphics card. In the first full
// render, textures first drawn late in a tab (costumes, faces, signs) came out black. So every texture of the world,
// and every face expression a stick figure can make, is created at build time and sent to the graphics card on the
// first frame each tab draws, before anything else competes for memory.
import * as THREE from 'three';
import { makeWorld } from '@kit/stage/world.js';
import { makeFace } from '@kit/actor/face.js';
import { EXPR } from '@kit/actor';
import { buildRuin } from './places/ruin.js';
import { buildPantheon } from './places/pantheon.js';
import { buildModern } from './places/modern.js';
import { buildSite } from './places/site.js';
import { buildLab } from './places/lab.js';
import { buildReveal } from './places/reveal.js';

const MAPS = ['map', 'emissiveMap', 'alphaMap', 'roughnessMap', 'normalMap'];
function texturesOf(root, out = new Set()) {
  root.traverse((o) => {
    const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    for (const m of ms) {
      for (const k of MAPS) if (m[k]?.isTexture) out.add(m[k]);
      if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u?.value?.isTexture) out.add(u.value);
    }
  });
  return out;
}
// every expression, open-eyed and blinking, for plain faces and faces with a moustache: their textures are cached by the
// face module, so the stick figures pick up these same ones
function faceTextures() {
  const out = new Set();
  for (const o of [{}, { moustache: true }]) {
    const f = makeFace(0.3, o);
    for (const name of Object.keys(EXPR)) for (const b of [false, true]) { f.set(name); f.blink(b); if (f.mesh.material.map) out.add(f.mesh.material.map); }
    f.blink(false);
  }
  return out;
}
function warmUp(g) {
  const all = texturesOf(g, faceTextures());
  const done = new WeakSet();
  const m = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3)), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false }));
  m.frustumCulled = false;
  m.onBeforeRender = (renderer) => {
    if (done.has(renderer)) return;
    done.add(renderer);
    for (const t of texturesOf(g, all)) renderer.initTexture(t); // includes the pill labels, built with the world
  };
  g.add(m);
}

export const buildWorld = () => {
  const w = makeWorld({
    look: 'toy',
    places: [
      buildRuin(),                                  // flights 1 and 5
      buildPantheon(),                              // flight 2
      buildModern(),                                // flight 3
      buildSite(),                                  // flights 4 and 9
      buildLab(),                                   // flights 6 and 7
      buildReveal(),                                // flight 8
    ],
  });
  warmUp(w.g);
  return w;
};
