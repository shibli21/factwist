// The stage every video and gym scene is rendered on. It owns the camera, the frame loop and the finishing pass; the
// look (painted.js or toy.js) supplies the lights, the fog, the background, the fonts and the post pass.
// A video is { look: 'toy' | 'painted', fps, frames, buildWorld() -> { g, update(t, camPos, camera, c), cameraAt(t) } }.
// makeWorld() (world.js) builds that from places. cameraAt(t) returns at least { pos, look, focus, K }; see flight.js.
import React, { useMemo, useRef, useState, useEffect } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, delayRender, continueRender, staticFile } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { painted } from './painted.js';
import { toy } from './toy.js';

export const LOOKS = { painted, toy };
export function lookOf(video) {
  const look = LOOKS[video.look || 'painted'];
  if (!look) throw new Error(`${video.id}: unknown look "${video.look}"`);
  return look;
}

function buildStage(video, look) {
  look.prepare(video);
  const root = new THREE.Group();
  const world = video.buildWorld();
  if (!world.cameraAt) throw new Error(`${video.id}: buildWorld() must return cameraAt (use makeWorld)`);
  root.add(world.g);
  const light = look.lights(root);
  const fx = { focus: 5, K: 8 };
  return {
    root, fog: light.fog, fx,
    update(t, camera, scene, gl) {
      const c = world.cameraAt(t);
      camera.fov = c.fov ?? c.path?.fov ?? 42;
      camera.near = look.near;
      camera.far = look.far;
      camera.position.copy(c.pos);
      camera.up.set(0, 1, 0);
      camera.lookAt(c.look);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);
      light.apply(c, fx, scene, gl);
      world.update(t, c.pos, camera, c);
      fx.focus = c.focus;
      fx.K = c.K;
      fx.zoomBlur = c.zoomBlur || 0;
      fx.whip = c.whip || 0;
    },
  };
}

const Scene = ({ video, look }) => {
  const frame = useCurrentFrame();
  const { gl, scene, camera } = useThree();
  const stage = useMemo(() => buildStage(video, look), [video, look]);
  const post = useMemo(() => look.post(gl), [gl, look]);
  const fr = useRef(frame);
  fr.current = frame;
  useFrame(() => {
    scene.fog = stage.fog;
    stage.update(fr.current / video.fps, camera, scene, gl);
    post.render(scene, camera, stage.fx);
  }, 1);
  return <primitive object={stage.root} />;
};

// Canvas textures are drawn when the world is built, so the look's fonts must be loaded first.
function useFonts(fonts) {
  const [ok, setOk] = useState(!fonts.length);
  const [handle] = useState(() => (fonts.length ? delayRender('load fonts') : null));
  useEffect(() => {
    if (!fonts.length) return;
    Promise.allSettled(fonts.map(([family, file, weight]) => {
      const f = new FontFace(family, `url(${staticFile(file)})`, { weight });
      return f.load().then(() => document.fonts.add(f));
    })).then(() => { setOk(true); continueRender(handle); });
  }, [fonts, handle]);
  return ok;
}

export const makeClip = (video) => () => {
  const look = lookOf(video);
  const { width, height } = useVideoConfig();
  const ready = useFonts(look.fonts);
  if (!ready) return <AbsoluteFill style={{ backgroundColor: look.background }} />;
  return (
    <AbsoluteFill style={{ backgroundColor: look.background }}>
      <ThreeCanvas
        width={width}
        height={height}
        flat
        shadows="soft"
        gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
        camera={{ fov: 42, near: look.near, far: look.far }}
      >
        <Scene video={video} look={look} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
