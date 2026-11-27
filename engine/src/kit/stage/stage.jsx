// The stage every video and gym scene is rendered on. It owns the camera, the frame loop and the finishing pass; the
// look (toy.js, the Glossy Toy look) supplies the lights, the fog, the background, the fonts and the post pass.
// A video is { look: 'toy', fps, frames, buildWorld() -> { g, update(t, camPos, camera, c), cameraAt(t) } }.
// makeWorld() (world.js) builds that from places. cameraAt(t) returns at least { pos, look, focus, K }; see flight.js.
import React, { useMemo, useRef, useState, useEffect } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, delayRender, continueRender, staticFile, getInputProps } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { toy } from './toy.js';

export const LOOKS = { toy };
export function lookOf(video) {
  const look = LOOKS[video.look || 'toy'];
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
  const refCam = new THREE.PerspectiveCamera();
  return {
    root, fog: light.fog, fx,
    shotAt: (t) => world.cameraAt(t).shot,
    // how far the picture moves in one frame, in pixels of the 1920-high frame (turn + travel at the aim depth + zoom)
    pxPerFrame(t, fps) {
      const a = world.cameraAt(t - 0.5 / fps), b = world.cameraAt(t + 0.5 / fps);
      if (a.shot !== b.shot) return 0;
      const da = a.look.clone().sub(a.pos), db = b.look.clone().sub(b.pos), d = Math.max(0.3, da.length());
      const fov = ((a.fov ?? 40) * Math.PI) / 180;
      const turn = da.angleTo(db), travel = a.pos.distanceTo(b.pos) / d, zoom = Math.abs((b.fov ?? 40) - (a.fov ?? 40)) / (a.fov ?? 40);
      return ((turn + travel * 0.7) / fov) * 1920 + zoom * 960;
    },
    // the camera of the frame itself (for labels under motion blur)
    refAt(t) {
      const c = world.cameraAt(t);
      refCam.fov = c.fov ?? c.path?.fov ?? 42; refCam.near = look.near; refCam.far = look.far; refCam.aspect = 1080 / 1920;
      refCam.position.copy(c.pos); refCam.up.set(0, 1, 0); refCam.lookAt(c.look); refCam.updateProjectionMatrix(); refCam.updateMatrixWorld(true);
      return { t, camera: refCam };
    },
    update(t, camera, scene, gl, ref) {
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
      world.update(t, c.pos, camera, c, ref);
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
  // Motion blur (2026-11-27): `motionBlur` moments spread over a 180-degree shutter centred on the frame, averaged in the
  // post pass. Set by the render (input prop motionBlur, tools/common.mjs: FACTWIST_MB, default 8); stills use 1.
  // A moment never crosses into another shot, so a cut stays clean. Everything is a pure function of time, so this is exact.
  // The prop is the most moments a frame; a frame takes ceil(picture motion / 3 px) + 2 of them, at least 3, so slow
  // shots stay quick and fast moves get a smooth smear instead of stepped copies.
  const maxSamples = Math.max(1, Math.round(getInputProps()?.motionBlur ?? video.motionBlur ?? 1));
  useFrame(() => {
    scene.fog = stage.fog;
    const t = fr.current / video.fps;
    const samples = maxSamples === 1 ? 1 : Math.min(maxSamples, Math.max(3, Math.ceil(stage.pxPerFrame(t, video.fps) / 3) + 2));
    if (samples === 1) {
      stage.update(t, camera, scene, gl);
      post.render(scene, camera, stage.fx);
      return;
    }
    const shot = stage.shotAt(t), shutter = 0.5 / video.fps, ref = stage.refAt(t);
    for (let k = 0; k < samples; k++) {
      let tk = t + ((k + 0.5) / samples - 0.5) * shutter;
      if (stage.shotAt(tk) !== shot) tk = t;
      stage.update(tk, camera, scene, gl, ref);
      post.render(scene, camera, stage.fx, { sub: k, of: samples });
    }
  }, 1);
  return <primitive object={stage.root} />;
};

// Canvas textures are drawn when the world is built, so the look's fonts (and optional video.prepare, e.g. Rapier WASM)
// must be loaded before buildWorld() runs.
function useReady(fonts, prepare) {
  const needs = fonts.length > 0 || typeof prepare === 'function';
  const [ok, setOk] = useState(!needs);
  const [handle] = useState(() => (needs ? delayRender('load stage assets') : null));
  useEffect(() => {
    if (!needs) return;
    const tasks = fonts.map(([family, file, weight]) => {
      const f = new FontFace(family, `url(${staticFile(file)})`, { weight });
      return f.load().then(() => document.fonts.add(f));
    });
    if (typeof prepare === 'function') tasks.push(Promise.resolve().then(() => prepare()));
    Promise.allSettled(tasks).then(() => { setOk(true); continueRender(handle); });
  }, [fonts, prepare, needs, handle]);
  return ok;
}

export const makeClip = (video) => () => {
  const look = lookOf(video);
  const { width, height } = useVideoConfig();
  const ready = useReady(look.fonts, video.prepare);
  if (!ready) return <AbsoluteFill style={{ backgroundColor: look.background }} />;
  return (
    <AbsoluteFill style={{ backgroundColor: look.background }}>
      <ThreeCanvas
        width={width}
        height={height}
        flat
        shadows="percentage"
        gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
        camera={{ fov: 42, near: look.near, far: look.far }}
      >
        <Scene video={video} look={look} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
