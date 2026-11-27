// The stage every video and gym scene is rendered on in Remotion (stills, thumbnails, regress, the studio). It owns one
// WebGPU canvas; the frame itself is drawn by frame.js, which the GPU renderer (src/gpu/page.js) shares.
// A video is { look: 'toy', fps, frames, buildWorld() -> { g, update(t, camPos, camera, c), cameraAt(t) } }.
// makeWorld() (world.js) builds that from places. cameraAt(t) returns at least { pos, look, focus, K }; see flight.js.
// WebGPU initialises asynchronously, so each frame holds Remotion (delayRender) until the card has finished drawing it.
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, delayRender, continueRender, cancelRender, staticFile, getInputProps } from 'remotion';
import { LOOKS, lookOf, makeRenderer, buildStage, drawFrame, precompile, gpuDone } from './frame.js';

export { LOOKS, lookOf };

const nextPaint = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

export const makeClip = (video) => () => {
  const look = lookOf(video);
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  const canvas = useRef(null);
  const ready = useRef(null);
  // Motion blur: `motionBlur` moments at most (input prop motionBlur, tools/common.mjs: FACTWIST_MB, default 8 in a
  // render; stills use 1).
  const maxSamples = Math.max(1, Math.round(getInputProps()?.motionBlur ?? video.motionBlur ?? 1));

  // once per tab: fonts and video.prepare (canvas textures are drawn when the world is built), the renderer, the world
  if (!ready.current) {
    let go;
    const wait = new Promise((r) => { go = r; });
    ready.current = { wait, go };
  }
  useEffect(() => {
    const h = delayRender('WebGPU stage');
    (async () => {
      await Promise.all(look.fonts.map(([family, file, weight]) => new FontFace(family, `url(${staticFile(file)})`, { weight }).load().then((f) => document.fonts.add(f))));
      if (typeof video.prepare === 'function') await video.prepare();
      const gl = await makeRenderer(canvas.current, width, height);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, look.near, look.far);
      const stage = buildStage(video, look);
      scene.add(stage.root);
      const post = look.post(gl);
      await precompile({ stage, post, gl, scene, camera });
      ready.current.go({ gl, scene, camera, stage, post });
      continueRender(h);
    })().catch((e) => cancelRender(e));
  }, []);

  useLayoutEffect(() => {
    const h = delayRender(`frame ${frame}`);
    ready.current.wait
      .then(async ({ gl, scene, camera, stage, post }) => {
        drawFrame({ stage, post, gl, scene, camera, frame, fps: video.fps, maxSamples });
        await gpuDone(gl);
        await nextPaint(); // (the canvas is shown at the next paint; the screenshot comes after continueRender)
        continueRender(h);
      })
      .catch((e) => cancelRender(e));
  }, [frame]);

  return (
    <AbsoluteFill style={{ backgroundColor: look.background }}>
      <canvas ref={canvas} width={width} height={height} style={{ width: '100%', height: '100%', display: 'block' }} />
    </AbsoluteFill>
  );
};
