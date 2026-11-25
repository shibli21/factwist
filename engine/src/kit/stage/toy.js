// The Glossy Toy look's side of the stage: a physically lit world, a low sun with soft shadows, sky reflections on paint
// and brass, haze, and the finishing pass. The light is the shot's `mood` (env.js), with `shadow` and `hazeD`.
import * as THREE from 'three';
import { CHAR } from '../toy/mat.js';
import { MOOD, makeSky, envFor } from '../toy/env.js';
import { makeToyPost } from '../toy/post.js';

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
    key.shadow.mapSize.set(4096, 4096);
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.03;
    root.add(key, key.target);
    const fog = new THREE.FogExp2('#b9b1bf', 0.007);
    return {
      fog,
      apply(c, fx, scene, gl) {
        const m = c.mood || c.path?.light || MOOD.GOLDEN;
        sky.set(m);
        sky.mesh.position.copy(c.pos);
        scene.environment = envFor(gl, m);
        scene.environmentIntensity = m.envI;
        fog.color.set(m.haze);
        fog.density = c.hazeD ?? c.path?.hazeD ?? m.hazeD;

        // the sun: shadow box centred on what the camera looks at, snapped so shadows do not crawl
        const e = c.shadow ?? c.path?.shadow ?? 16;
        const snap = e / 64;
        const cx = Math.round(c.look.x / snap) * snap, cz = Math.round(c.look.z / snap) * snap;
        key.target.position.set(cx, 0, cz);
        key.position.set(cx, 0, cz).addScaledVector(m.sunDir, 80);
        key.target.updateMatrixWorld();
        key.color.set(m.sun);
        key.intensity = m.sunI;
        const sc = key.shadow.camera;
        sc.left = -e; sc.right = e; sc.top = e; sc.bottom = -e; sc.near = 1; sc.far = 200;
        sc.updateProjectionMatrix();

        // the stick people's two tones follow the sun (one uniform block shared by every character material)
        CHAR.uLightDir.value.copy(m.sunDir);
        CHAR.uTint.value.set(m.charTint);
        CHAR.uShadowMul.value.setRGB(...m.charShadow);

        fx.band = c.band || 0;
        fx.whipDir = c.whipDir || 1;
        fx.flash = c.flash || 0;
        fx.bloom = m.bloom;
        fx.exposure = m.exposure;
        fx.sat = m.sat;
      },
    };
  },
  post: makeToyPost,
};
