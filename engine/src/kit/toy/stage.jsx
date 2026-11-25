// "Glossy toy" look, part 4: the stage. Physically lit world, a low sun with soft shadows, sky reflections on paint
// and brass, haze, and the finishing pass. A video opts in with `look: 'toy'` in its video.js.
// A video is { id, fps, frames, look: 'toy', buildWorld() -> { g, update(t, cameraPos, camera) }, cameraAt(t) }.
// cameraAt(t) returns { pos, look, focus, K, band?, fov?, mood?, shadow?, whip?, whipDir?, zoomBlur?, flash?, path? }.
// focus = distance in metres; K = blur strength; band = sharp zone round the focus distance, in 1/m.
import React, { useMemo, useRef, useState, useEffect } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, delayRender, continueRender, staticFile } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CHAR } from './mat.js';
import { MOOD, makeSky, envFor } from './env.js';
import { makeToyPost } from './post.js';

function buildStage(video) {
  const root = new THREE.Group();
  const world = video.buildWorld();
  root.add(world.g);
  const sky = makeSky();
  root.add(sky.mesh);
  const key = new THREE.DirectionalLight('#ffffff', 2);
  key.castShadow = true;
  key.shadow.mapSize.set(4096, 4096);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.03;
  root.add(key, key.target);
  const fog = new THREE.FogExp2('#b9b1bf', 0.007);
  const fx = { focus: 5, K: 8 };
  return {
    root, fog, fx,
    update(t, camera, scene, gl) {
      const c = video.cameraAt(t);
      const m = c.mood || c.path?.light || MOOD.GOLDEN;
      camera.fov = c.fov ?? c.path?.fov ?? 42;
      camera.near = 0.1;
      camera.far = 900;
      camera.position.copy(c.pos);
      camera.up.set(0, 1, 0);
      camera.lookAt(c.look);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);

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

      CHAR.uLightDir.value.copy(m.sunDir);
      CHAR.uTint.value.set(m.charTint);
      CHAR.uShadowMul.value.setRGB(...m.charShadow);

      world.update(t, c.pos, camera, c);
      fx.focus = c.focus;
      fx.K = c.K;
      fx.band = c.band || 0;
      fx.whip = c.whip || 0;
      fx.whipDir = c.whipDir || 1;
      fx.zoomBlur = c.zoomBlur || 0;
      fx.flash = c.flash || 0;
      fx.bloom = m.bloom;
      fx.exposure = m.exposure;
      fx.sat = m.sat;
    },
  };
}

const Scene = ({ video }) => {
  const frame = useCurrentFrame();
  const { gl, scene, camera } = useThree();
  const stage = useMemo(() => buildStage(video), [video]);
  const post = useMemo(() => makeToyPost(gl), [gl]);
  const fr = useRef(frame);
  fr.current = frame;
  useFrame(() => {
    scene.fog = stage.fog;
    stage.update(fr.current / video.fps, camera, scene, gl);
    post.render(scene, camera, stage.fx);
  }, 1);
  return <primitive object={stage.root} />;
};

// Canvas textures (pill labels, signs) are drawn when the world is built, so the font must be loaded first.
function useFont() {
  const [ok, setOk] = useState(false);
  const [handle] = useState(() => delayRender('load Poppins'));
  useEffect(() => {
    const f = new FontFace('Poppins', `url(${staticFile('fonts/Poppins-ExtraBold.ttf')})`, { weight: '800' });
    const done = () => { setOk(true); continueRender(handle); };
    f.load().then(() => { document.fonts.add(f); done(); }, done);
  }, [handle]);
  return ok;
}

export const makeToyClip = (video) => () => {
  const { width, height } = useVideoConfig();
  const fontReady = useFont();
  if (!fontReady) return <AbsoluteFill style={{ backgroundColor: '#b9b1bf' }} />;
  return (
    <AbsoluteFill style={{ backgroundColor: '#b9b1bf' }}>
      <ThreeCanvas
        width={width}
        height={height}
        flat
        shadows="soft"
        gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
        camera={{ fov: 42, near: 0.1, far: 900 }}
      >
        <Scene video={video} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
