// One frame of a video, drawn with three.js on WebGPU: the renderer, the stage (world, light, camera) and the per-frame
// loop with motion blur. Shared by the Remotion stage (stage.jsx) and the GPU renderer (src/gpu/page.js), so both draw
// the same picture. A video is { look: 'toy', fps, frames, buildWorld() -> { g, update(t, camPos, camera, c), cameraAt(t) } }.
// WebGPU only (2026-11-28, the user's decision): there is no WebGL path and no fallback; every custom material is a TSL
// node material. makeRenderer() fails loudly if the browser gives no WebGPU device.
import * as THREE from 'three';
import { WebGPURenderer } from 'three/webgpu';
import { toy } from './toy.js';

export const LOOKS = { toy };
export function lookOf(video) {
  const look = LOOKS[video.look || 'toy'];
  if (!look) throw new Error(`${video.id}: unknown look "${video.look}"`);
  return look;
}

// A WebGPU renderer on `canvas`, drawing W x H pixels: no antialias on the canvas (the post pass renders the scene into
// a 4x multisampled target), no tone mapping (the post pass has its own shoulder), sRGB out, filtered shadow maps.
export async function makeRenderer(canvas, W, H) {
  if (typeof navigator === 'undefined' || !navigator.gpu) throw new Error('WebGPU is not available in this browser (Chrome needs --enable-unsafe-webgpu); there is no WebGL fallback');
  const gl = new WebGPURenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  await gl.init();
  if (!gl.backend.isWebGPUBackend) throw new Error('three.js fell back to WebGL: no WebGPU adapter. There is no WebGL path; fix the browser flags or the GPU driver');
  gl.setPixelRatio(1);
  gl.setSize(W, H, false);
  gl.toneMapping = THREE.NoToneMapping;
  gl.outputColorSpace = THREE.SRGBColorSpace;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFShadowMap;
  return gl;
}
// Wait until the graphics card has finished everything submitted so far (before a screenshot or a VideoFrame).
export const gpuDone = (gl) => gl.backend.device.queue.onSubmittedWorkDone();

export function buildStage(video, look) {
  look.prepare(video);
  const root = new THREE.Group();
  const world = video.buildWorld();
  if (!world.cameraAt) throw new Error(`${video.id}: buildWorld() must return cameraAt (use makeWorld)`);
  root.add(world.g);
  const light = look.lights(root);
  const fx = { focus: 5, K: 8 };
  const refCam = new THREE.PerspectiveCamera();
  return {
    root, fog: light.fog, fx, places: world.places || [],
    // whether the sun's shadow map is drawn on the next render (motion blur draws it at the first moment only)
    shadow(on) { light.key.shadow.autoUpdate = on; if (on) light.key.shadow.needsUpdate = true; },
    shotAt: (t) => world.cameraAt(t).shot,
    // how fast a fly join is travelling at t (0..1 of its peak; 0 outside a fly)
    flyAt: (t) => world.cameraAt(t).fly || 0,
    placeAt: (t) => world.cameraAt(t).path?.place,
    // a dissolve's two shots at t, { out, in, a } (a = share of the incoming shot), or null
    blendAt: (t) => world.blendAt?.(t) ?? null,
    placeOfShot: (i) => world.shots[i]?.place,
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
    update(t, camera, scene, gl, ref, keepShadow = false, force = null) {
      const c = world.cameraAt(t, force);
      c.keepShadow = keepShadow;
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

// Build every render pipeline the video will need before its first frame. WebGPU compiles a pipeline the first time a
// material is drawn, synchronously, which stalled the frames where a new place came into view; compileAsync builds them
// in parallel instead. It compiles only what is visible and in view, and a pipeline also depends on the lights in the
// scene, so each place is compiled on its own, with everything in it shown, into the post pass's scene target.
// frames = [from, to] (with fps): only the places those frames show. Compiling also uploads each place's textures and
// geometry, and three render pages holding all of 027 at once filled the card's 6 GB (2026-11-28).
export async function precompile({ stage, post, gl, scene, camera, frames = null, fps = 30 }) {
  scene.fog = stage.fog;
  stage.update(0, camera, scene, gl);
  const saved = [];
  stage.root.traverse((o) => saved.push([o, o.visible, o.frustumCulled]));
  let places = stage.places.length ? stage.places : [null];
  if (frames && stage.places.length) {
    const used = new Set();
    for (let f = frames[0]; f <= frames[1]; f++) {
      used.add(stage.placeAt(f / fps));
      const b = stage.blendAt(f / fps);
      if (b) { used.add(stage.placeOfShot(b.out)); used.add(stage.placeOfShot(b.in)); }
    }
    places = stage.places.filter((p, i) => used.has(i));
  }
  gl.setRenderTarget(post.target ?? null);
  for (const p of places) {
    for (const [o] of saved) { o.visible = true; o.frustumCulled = false; }
    for (const q of stage.places) q.g.visible = q === p;
    await gl.compileAsync(scene, camera);
  }
  for (const [o, v, f] of saved) { o.visible = v; o.frustumCulled = f; }
  gl.setRenderTarget(null);
}

// Draw frame `frame` (an integer) into the canvas. Motion blur (2026-11-27): up to `maxSamples` moments spread over a
// 180-degree shutter centred on the frame, averaged in the post pass; a frame takes ceil(picture motion / 3 px) + 2 of
// them (at least 3), and a nearly still camera (under 1 px a frame) takes one. A moment never crosses into another shot,
// so a cut stays clean. The shadow map is drawn once, at the first moment, and reused: it barely changes in 1/60 s.
export function drawFrame({ stage, post, gl, scene, camera, frame, fps, maxSamples = 1 }) {
  scene.fog = stage.fog;
  const t = frame / fps;
  const px = maxSamples === 1 ? 0 : stage.pxPerFrame(t, fps);
  // a fly join (2026-12-06): the world streaks past, as in Ricks Clips: up to 3 times the moments (at most 24) over a
  // 360-degree shutter, so the smear is long and smooth instead of a few ghosts
  const fly = maxSamples === 1 ? 0 : stage.flyAt(t), flying = fly > 0.05;
  const cap = flying ? Math.max(maxSamples, Math.min(24, maxSamples * 3)) : maxSamples;
  const samples = maxSamples === 1 || px < 1 ? 1 : Math.min(cap, Math.max(3, Math.ceil(px / 3) + 2));
  stage.shadow(true);
  // a dissolve (2026-12-05): each of its two shots is drawn (with its own motion blur moments) and added with its share
  const blend = stage.blendAt(t);
  if (blend) {
    const n = Math.max(1, Math.min(samples, 4)), shutter = 0.5 / fps, of = 2 * n;
    let sub = 0;
    for (const [shot, share] of [[blend.out, 1 - blend.a], [blend.in, blend.a]]) {
      for (let k = 0; k < n; k++) {
        const tk = n === 1 ? t : Math.max(0, t + ((k + 0.5) / n - 0.5) * shutter);
        stage.shadow(k === 0);
        stage.update(tk, camera, scene, gl, stage.refAt(t), k > 0, shot);
        post.render(scene, camera, stage.fx, { sub: sub++, of, w: share / n });
      }
    }
    return of;
  }
  if (samples === 1) {
    stage.update(t, camera, scene, gl);
    post.render(scene, camera, stage.fx);
    return 1;
  }
  const shot = stage.shotAt(t), shutter = (flying ? 1 : 0.5) / fps, ref = stage.refAt(t);
  for (let k = 0; k < samples; k++) {
    let tk = Math.max(0, t + ((k + 0.5) / samples - 0.5) * shutter); // (never before the start: frame 0 has no past)
    if (stage.shotAt(tk) !== shot) tk = t;
    stage.shadow(k === 0);
    stage.update(tk, camera, scene, gl, ref, k > 0);
    post.render(scene, camera, stage.fx, { sub: k, of: samples });
  }
  return samples;
}
