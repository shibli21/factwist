// The Glossy Toy look's side of the stage: a physically lit world, a low sun with soft shadows, sky reflections on paint
// and brass, haze, and the finishing pass. The light is the shot's `mood` (env.js), with `shadow` and `hazeD`.
import * as THREE from 'three';
import { CHAR } from '../toy/mat.js';
import { MOOD, makeSky, envFor } from '../toy/env.js';
import { makeToyPost } from '../toy/post.js';

const _up = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3(), _p = new THREE.Vector3();

export const toy = {
  name: 'toy',
  size: [1080, 1920],
  background: '#b9b1bf',
  near: 0.1,
  far: 900,
  fonts: [['Poppins', 'fonts/Poppins-ExtraBold.ttf', '800']], // canvas textures (pills, signs) are drawn at build time
  prepare() {},
  lights(root) {
    const sky = makeSky();
    root.add(sky.mesh);
    const key = new THREE.DirectionalLight('#ffffff', 2);
    key.castShadow = true;
    key.userData.sun = true; // (the stick people's two tones take this light's shadow: mat.js CharLighting)
    key.shadow.mapSize.set(4096, 4096);
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.03;
    // filtered shadows (frame.js: PCFShadowMap) over about 3 texels: a sunlit gap one texel wide becomes a steady
    // soft strip instead of switching on and off between frames
    key.shadow.radius = 3;
    root.add(key, key.target);
    const fog = new THREE.FogExp2('#b9b1bf', 0.007);
    return {
      fog, key,
      apply(c, fx, scene, gl) {
        const m = c.mood || c.path?.light || MOOD.GOLDEN;
        sky.set(m);
        sky.mesh.position.copy(c.pos);
        scene.environment = envFor(gl, m);
        scene.environmentIntensity = m.envI;
        fog.color.set(m.haze);
        fog.density = c.hazeD ?? c.path?.hazeD ?? m.hazeD;

        // the sun: a shadow box centred on what the camera looks at. It moves only in whole shadow-map texels, measured
        // in the sun's own view (its right and up axes), so the texel grid stays fixed on the world and shadow edges do
        // not redraw from frame to frame as the camera drifts (snapping along the ground made them shimmer, 2026-11-27).
        const e = c.shadow ?? c.path?.shadow ?? 16;
        const texel = (2 * e) / key.shadow.mapSize.x;
        _d.copy(m.sunDir).normalize();
        _r.crossVectors(_up, _d).normalize();
        _u.crossVectors(_d, _r);
        _p.set(c.look.x, 0, c.look.z);
        const a = Math.round(_p.dot(_r) / texel) * texel, b = Math.round(_p.dot(_u) / texel) * texel, f = _p.dot(_d);
        _p.copy(_r).multiplyScalar(a).addScaledVector(_u, b).addScaledVector(_d, f);
        // (under motion blur only the frame's first moment moves the sun: the later ones reuse its shadow map, frame.js)
        if (!c.keepShadow) {
          key.target.position.copy(_p);
          key.position.copy(_p).addScaledVector(_d, 80);
          key.target.updateMatrixWorld();
          key.updateMatrixWorld();
        }
        key.color.set(m.sun);
        key.intensity = m.sunI;
        const sc = key.shadow.camera;
        sc.left = -e; sc.right = e; sc.top = e; sc.bottom = -e; sc.near = 1; sc.far = 200;
        sc.updateProjectionMatrix();

        // the stick people's two tones follow the sun (one uniform block shared by every character material)
        CHAR.uLightDir.value.copy(m.sunDir);
        CHAR.uTint.value.set(m.charTint);
        CHAR.uShadowMul.value.setRGB(...m.charShadow);
        CHAR.uGloss.value = c.gloss ?? c.path?.gloss ?? m.gloss ?? 0; // the Ricks character finish (mat.js CHAR.uGloss)

        fx.band = c.band || 0;
        fx.whipDir = c.whipDir || 1;
        fx.flash = c.flash || 0;
        fx.bloom = m.bloom;
        fx.exposure = m.exposure;
        fx.sat = m.sat;
        // the Ricks Clips render (2026-12-05), set per shot or per mood: the world's ink line (0..1), and a stronger bloom,
        // saturation and vignette; a shot's own value wins, then the mood's, else the earlier Glossy Toy defaults
        const pick = (k) => c[k] ?? c.path?.[k] ?? m[k];
        fx.outline = pick('outline') ?? 0;
        if (c.path?.bloom != null) fx.bloom = c.path.bloom;
        if (c.path?.sat != null) fx.sat = c.path.sat;
        fx.vig = pick('vig');
      },
    };
  },
  post: makeToyPost,
};
