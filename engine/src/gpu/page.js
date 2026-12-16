// The GPU renderer's page (option B, 2026-11-28): draws a video's frames in order on one WebGPU canvas with the same
// frame.js the Remotion stage uses, and hands each finished frame straight to the graphics card's H.264 encoder through
// WebCodecs (VideoEncoder, hardware). No screenshot, no JPEG, no frames sent to Node: only the encoded MP4 bytes, posted
// to the driver (tools/gpurender.mjs) as the muxer writes them. Bundled per video by the driver; started with run().
import * as THREE from 'three';
import { Muxer, StreamTarget } from 'mp4-muxer';
import { lookOf, makeRenderer, buildStage, drawFrame, precompile } from '../kit/stage/frame.js';

const W = 1080, H = 1920;
const post = (path, body) => fetch(path, { method: 'POST', body });
const log = (msg) => post('/log', String(msg));

// The word captions (tools/captions.py writes out/.build/captions.json): each group's text is drawn once into its own
// small canvas (a black outline 2 x style.outline wide, round joins, then the white fill) and stamped on the frame with a
// hard drop shadow of the whole outlined word, as the earlier libass burn drew it (2026-11-28: no processor re-encode).
function makeCaptions({ style: st, caps }) {
  const cache = new Map();
  const tile = (text) => {
    if (cache.has(text)) return cache.get(text);
    const m = document.createElement('canvas').getContext('2d');
    m.font = st.font;
    const tm = m.measureText(text), pad = Math.ceil(st.outline * 2 + 4);
    const asc = Math.ceil(tm.actualBoundingBoxAscent), desc = Math.ceil(tm.actualBoundingBoxDescent);
    const c = document.createElement('canvas');
    c.width = Math.ceil(tm.width) + pad * 2; c.height = asc + desc + pad * 2;
    const x = c.getContext('2d');
    x.font = st.font; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.lineCap = 'round';
    x.lineWidth = st.outline * 2; x.strokeStyle = st.stroke; x.strokeText(text, c.width / 2, pad + asc);
    x.fillStyle = st.fill; x.fillText(text, c.width / 2, pad + asc);
    const t = { c, ox: c.width / 2, oy: pad + asc };
    cache.set(text, t);
    return t;
  };
  return (ctx, t) => {
    const cap = caps.find((k) => t >= k.s && t < k.e);
    if (!cap) return;
    const { c, ox, oy } = tile(cap.text);
    ctx.save();
    ctx.shadowColor = st.shadowColor; ctx.shadowOffsetX = st.shadow; ctx.shadowOffsetY = st.shadow; ctx.shadowBlur = 0;
    ctx.drawImage(c, Math.round(st.x - ox), Math.round(st.baseline - oy));
    ctx.restore();
  };
}

export async function run(video) {
  const q = new URLSearchParams(location.search);
  const from = Number(q.get('from') ?? 0), to = Number(q.get('to') ?? video.frames - 1), part = q.get('part') ?? '0';
  const maxSamples = Number(q.get('mb') ?? 8), bitrate = Number(q.get('bitrate') ?? 40e6), fps = video.fps, hw = q.get('hw') || 'prefer-hardware', png = q.get('png') === '1', withCaps = q.get('cap') === '1';
  try {
    const look = lookOf(video);
    // fonts and video.prepare (Rapier WASM) before buildWorld: canvas textures are drawn when the world is built
    await Promise.all(look.fonts.map(([family, file, weight]) => new FontFace(family, `url(/${file})`, { weight }).load().then((f) => document.fonts.add(f))));
    if (typeof video.prepare === 'function') await video.prepare();

    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    document.body.appendChild(canvas);
    const gl = await makeRenderer(canvas, W, H);
    const copy = document.createElement('canvas');
    copy.width = W; copy.height = H;
    const ctx2d = copy.getContext('2d', { alpha: false, desynchronized: false });
    const caption = withCaps ? makeCaptions(await (await fetch('/captions.json')).json()) : null;
    gl.backend.device.lost.then((i) => log(`GPU device lost: ${i.reason} ${i.message}`));
    gl.backend.device.addEventListener('uncapturederror', (e) => log(`GPU error: ${e.error.message}`));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, W / H, look.near, look.far);
    const stage = buildStage(video, look);
    scene.add(stage.root);
    const fin = look.post(gl);
    const tc = performance.now();
    await precompile({ stage, post: fin, gl, scene, camera, frames: [from, to], fps });
    log(`part ${part}: pipelines compiled in ${((performance.now() - tc) / 1000).toFixed(1)} s`);

    // the MP4 is written in 8 MB pieces, each posted with its byte position (the muxer goes back to fill in sizes)
    const sends = [];
    const muxer = new Muxer({
      target: new StreamTarget({ onData: (data, pos) => sends.push(post(`/chunk?part=${part}&pos=${pos}`, data)), chunked: true, chunkSize: 8 * 2 ** 20 }),
      video: { codec: 'avc', width: W, height: H, frameRate: fps },
      fastStart: false,
    });
    let encErr = null;
    const enc = new VideoEncoder({ output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: (e) => { encErr = e; log('encoder error: ' + e); } });
    enc.configure({ codec: 'avc1.640033', width: W, height: H, bitrate, framerate: fps, hardwareAcceleration: hw, avc: { format: 'avc' } });

    const t0 = performance.now();
    gl.info.autoReset = false; // (count every draw of a frame: all blur moments, the shadow map and the post passes)
    let drawMs = 0, statCalls = 0, statTris = 0, statSamples = 0, statFrames = 0;
    for (let f = from; f <= to; f++) {
      gl.info.reset();
      const td = performance.now();
      const samples = drawFrame({ stage, post: fin, gl, scene, camera, frame: f, fps, maxSamples });
      drawMs += performance.now() - td;
      statCalls += gl.info.render.drawCalls; statTris += gl.info.render.triangles; statSamples += samples; statFrames++;
      // the hardware encoder cannot read a WebGPU canvas's buffer (all-zero frames, then "Encoding error"), so the frame is
      // copied, on the card, into a 2D canvas in the same task (before the WebGPU canvas is presented) and encoded from there
      ctx2d.drawImage(canvas, 0, 0);
      if (caption) caption(ctx2d, f / fps); // the word captions, drawn on the card into the frame before it is encoded
      const frame = new VideoFrame(copy, { timestamp: Math.round(((f - from) * 1e6) / fps), duration: Math.round(1e6 / fps) });
      if (png && f === from) await post(`/png?part=${part}&f=${f}`, await canvas.convertToBlob?.() ?? await new Promise((r) => canvas.toBlob(r)));
      while (enc.encodeQueueSize > 4) await new Promise((r) => setTimeout(r, 0));
      // A short dissolve can leave blocks from the old set on a flat wall or
      // floor for several frames. Reset prediction on the first clear view.
      const clearArrival = video.camera === 'travel' && f > from &&
        stage.blendAt((f - 1) / fps) && !stage.blendAt(f / fps);
      enc.encode(frame, { keyFrame: (f - from) % 60 === 0 || !!clearArrival });
      frame.close();
      if (encErr) throw encErr;
      if ((f - from) % 150 === 149) log(`part ${part}: frame ${f} (${(((f - from + 1) / (performance.now() - t0)) * 1000).toFixed(1)} fps)`);
    }
    await enc.flush();
    muxer.finalize();
    await Promise.all(sends);
    const total = performance.now() - t0;
    log(`part ${part} stats: ${statFrames} frames, ${(total / statFrames).toFixed(0)} ms a frame (drawing ${(drawMs / statFrames).toFixed(0)} ms of it, the CPU side of issuing draws), ${(statCalls / statFrames).toFixed(0)} draw calls and ${(statTris / statFrames / 1e6).toFixed(2)} M triangles a frame, ${(statSamples / statFrames).toFixed(1)} blur moments a frame; scene: ${gl.info.memory.geometries} geometries, ${gl.info.memory.textures} textures`);
    await post(`/done?part=${part}&ms=${Math.round(total)}`, '');
  } catch (e) {
    await post(`/error?part=${part}`, String(e && e.stack ? e.stack : e));
  }
}
