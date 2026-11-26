// "Glossy toy" look, part 7: effects. Smoke, dust and flak puffs, tracers, fire, sparks, glints, propeller discs.
//
// EVERY effect is a pure function of time. Nothing is stepped from frame to frame: Remotion renders frames out of
// order in several tabs, so update(t) rebuilds the whole picture for that t from closed-form motion (a particle born at
// b has age t - b and sits at f(age)). Randomness comes from rng(seed) at build time or from a hash of the particle's
// number, never from Math.random or a clock.
//
// Each effect returns { g, update(t) }: add g to the scene (or to a moving parent) and call update(t) every frame.
// Soft particles are camera-facing quads with a radial-alpha canvas texture; they do not write depth.
import * as THREE from 'three';
import { glow, canvasTex } from './mat.js';
import { rng } from './parts.js';

// ---- helpers -------------------------------------------------------------------
// A repeatable 0..1 number for particle i, channel k.
const hash = (i, k, seed = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7 + seed * 74.7) * 43758.5453;
  return x - Math.floor(x);
};
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const fnOf = (v) => (typeof v === 'function' ? v : () => v);
const colPair = (c) => (Array.isArray(c) && typeof c[0] !== 'number' ? c : [c, c]).map((x) => new THREE.Color(x));
const _Y = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3();
const _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _m = new THREE.Matrix4(), _c = new THREE.Color();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

// Alpha masks, drawn white on black and read from the red channel.
let _puff, _soft, _star;
const blob = (c, w, x, y, rad, k, mid = 0.5) => {
  const g = c.createRadialGradient(x, y, 0, x, y, rad);
  g.addColorStop(0, `rgba(255,255,255,${k})`);
  g.addColorStop(mid, `rgba(255,255,255,${k * 0.5})`);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, w);
};
// a lumpy soft puff: one big blob with smaller ones round its edge
const puffTex = () => (_puff ||= canvasTex(256, 256, (c, w) => {
  c.fillStyle = '#000'; c.fillRect(0, 0, w, w);
  c.globalCompositeOperation = 'lighter';
  const r = rng(11);
  blob(c, w, 128, 128, 100, 0.8);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283 + r() * 0.5, d = 30 + r() * 26;
    blob(c, w, 128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 40 + r() * 24, 0.42);
  }
}, { srgb: false, aniso: 1 }));
const softTex = () => (_soft ||= canvasTex(128, 128, (c, w) => {
  c.fillStyle = '#000'; c.fillRect(0, 0, w, w);
  blob(c, w, 64, 64, 62, 1, 0.35);
}, { srgb: false, aniso: 1 }));
// a four-point star: a hot core and two long thin lobes
const starTex = () => (_star ||= canvasTex(256, 256, (c, w) => {
  c.fillStyle = '#000'; c.fillRect(0, 0, w, w);
  c.globalCompositeOperation = 'lighter';
  for (const [rot, sy, len, k] of [[0, 0.05, 126, 1], [Math.PI / 2, 0.05, 126, 1], [Math.PI / 4, 0.045, 44, 0.5], [-Math.PI / 4, 0.045, 44, 0.5]]) {
    c.save(); c.translate(128, 128); c.rotate(rot); c.scale(1, sy);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, len);
    g.addColorStop(0, `rgba(255,255,255,${k})`); g.addColorStop(0.3, `rgba(255,255,255,${k * 0.5})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, len, 0, 6.283); c.fill();
    c.restore();
  }
  blob(c, w, 128, 128, 30, 1, 0.3);
}, { srgb: false, aniso: 1 }));

// A batch of camera-facing quads. Each frame: begin(), put(...) per live particle, end().
const spriteVert = /* glsl */ `
attribute vec3 iPos;
attribute vec4 iPar;   // size (m), turn (rad), width / height, unused
attribute vec4 iCol;   // linear rgb (may exceed 1 so the bloom picks it up) and alpha
uniform float uPull;
varying vec2 vUv;
varying vec4 vCol;
varying float vUp;
#include <common>
#include <fog_pars_vertex>
void main() {
  vUv = uv;
  vCol = iCol;
  float c = cos(iPar.y), s = sin(iPar.y);
  vec2 q = position.xy * vec2(iPar.x * iPar.z, iPar.x);
  vec2 p = vec2(c * q.x - s * q.y, s * q.x + c * q.y);
  vUp = p.y / max(iPar.x, 1e-5) + 0.5;
  vec4 mvPosition = modelViewMatrix * vec4(iPos, 1.0);
  mvPosition.xy += p;
  mvPosition.z += uPull;   // toward the camera, so a glint is not cut by the surface it sits on
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;
const spriteFrag = /* glsl */ `
uniform sampler2D uMap;
uniform float uShade;
varying vec2 vUv;
varying vec4 vCol;
varying float vUp;
#include <common>
#include <fog_pars_fragment>
void main() {
  float a = texture2D(uMap, vUv).r * vCol.a;
  if (a < 0.004) discard;
  // lit from above: the top of a puff is brighter than its underside
  vec3 col = vCol.rgb * mix(1.0 - uShade, 1.0 + uShade * 0.35, clamp(vUp, 0.0, 1.0));
  gl_FragColor = vec4(col, a);
  #include <fog_fragment>
}`;
function sprites(max, { map = puffTex(), shade = 0.3, additive = false, order = 6, pull = 0 } = {}) {
  const base = new THREE.PlaneGeometry(1, 1);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  geo.setAttribute('position', base.attributes.position);
  geo.setAttribute('uv', base.attributes.uv);
  const P = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
  const Q = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
  const C = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
  for (const a of [P, Q, C]) a.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('iPos', P); geo.setAttribute('iPar', Q); geo.setAttribute('iCol', C);
  const mat = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uMap: { value: null }, uShade: { value: shade }, uPull: { value: pull } }]),
    vertexShader: spriteVert, fragmentShader: spriteFrag, transparent: true, depthWrite: false, fog: !additive,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  mat.uniforms.uMap.value = map;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.castShadow = mesh.receiveShadow = false;
  mesh.renderOrder = order;
  let n = 0;
  return {
    mesh, max,
    begin() { n = 0; },
    put(x, y, z, size, turn, r, g, b, a, aspect = 1) {
      if (n >= max || a <= 0 || size <= 0) return;
      P.array[n * 3] = x; P.array[n * 3 + 1] = y; P.array[n * 3 + 2] = z;
      Q.array[n * 4] = size; Q.array[n * 4 + 1] = turn; Q.array[n * 4 + 2] = aspect; Q.array[n * 4 + 3] = 0;
      C.array[n * 4] = r; C.array[n * 4 + 1] = g; C.array[n * 4 + 2] = b; C.array[n * 4 + 3] = a;
      n++;
    },
    end() {
      geo.instanceCount = n;
      mesh.visible = n > 0;
      P.needsUpdate = Q.needsUpdate = C.needsUpdate = true;
    },
  };
}
// A batch of thin glowing streaks (tracers, sparks): tapered rods drawn from tail to head.
function streaks(max, gain) {
  const geo = new THREE.CylinderGeometry(1, 0.18, 1, 6, 1, false);
  const im = new THREE.InstancedMesh(geo, glow('#ffffff', gain), max);
  im.frustumCulled = false;
  im.castShadow = im.receiveShadow = false;
  for (let i = 0; i < max; i++) { im.setMatrixAt(i, ZERO); im.setColorAt(i, _c.setRGB(1, 1, 1)); }
  return {
    im,
    // tail and head are Vector3; w = radius at the head
    set(i, tail, head, w, col) {
      _d.subVectors(head, tail);
      const len = _d.length();
      if (len < 1e-5 || w <= 0) { im.setMatrixAt(i, ZERO); return; }
      _q.setFromUnitVectors(_Y, _d.multiplyScalar(1 / len));
      _a.addVectors(tail, head).multiplyScalar(0.5);
      im.setMatrixAt(i, _m.compose(_a, _q, _s.set(w, len, w)));
      if (col) im.setColorAt(i, col);
    },
    hide(i) { im.setMatrixAt(i, ZERO); },
    end() { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; },
  };
}

// ---- smoke -------------------------------------------------------------------
// Soft semi-transparent smoke or steam that swells and fades as it rises: chimney smoke, engine smoke, contrails.
//   at        [x,y,z] or (t) => [x,y,z]. With a function the emitter moves and leaves a trail: each puff starts
//             where the emitter was when the puff was born.
//   rate      puffs per second            life   seconds a puff lasts
//   rise      m/s upward                  drift  [x, z] m/s sideways (the wind)
//   size      [start, end] diameter in m  grow   below 1 = swells fast at first
//   color     one colour or [young, old]  opacity  0..1, or (birthTime) => 0..1
//   spread    how far puffs wander off the line, as a share of their size
//   from, to  the emitter only runs between these times (default: always)
//   shade     0..1 how much darker the underside of a puff is
//   soft      true = smooth round puffs with no lumps (thin vapour, contrails)
export function smoke(o = {}) {
  const { at = [0, 0, 0], rate = 14, life = 2.4, rise = 0.9, drift = [0, 0], size = [0.3, 1.6], color = '#d9d6dc', opacity = 0.55, seed = 1, from = -Infinity, to = Infinity, spread = 0.35, grow = 0.6, shade = 0.3, order = 6, soft = false } = o;
  const S = sprites(Math.ceil(rate * life) + 2, { map: soft ? softTex() : puffTex(), shade, order });
  const [c0, c1] = colPair(color), atF = fnOf(at), opF = fnOf(opacity);
  const g = new THREE.Group();
  g.add(S.mesh);
  const t0 = Number.isFinite(from) ? from : 0;
  return {
    g,
    update(t) {
      S.begin();
      const i0 = Math.ceil((t - life - t0) * rate), i1 = Math.floor((t - t0) * rate);
      for (let i = i0; i <= i1; i++) {
        const b = t0 + i / rate, age = t - b;
        if (b < from || b > to || age < 0 || age >= life) continue;
        const u = age / life, e = Math.pow(u, grow), p = atF(b);
        const sz = (size[0] + (size[1] - size[0]) * e) * (0.78 + 0.44 * hash(i, 1, seed));
        const ang = hash(i, 2, seed) * 6.283, off = spread * sz * e * (0.3 + hash(i, 3, seed));
        const x = p[0] + drift[0] * age + Math.cos(ang) * off;
        const y = p[1] + rise * age + Math.sin(ang * 1.7) * off * 0.6;
        const z = p[2] + drift[1] * age + Math.sin(ang) * off;
        const a = opF(b) * smooth(u / 0.07) * Math.pow(1 - u, 1.4);
        _c.copy(c0).lerp(c1, u);
        S.put(x, y, z, sz, hash(i, 4, seed) * 6.283 + age * (hash(i, 5, seed) - 0.5) * 0.9, _c.r, _c.g, _c.b, a);
      }
      S.end();
    },
  };
}

// ---- puffs: dust and flak ---------------------------------------------------------
// One-shot puff clusters, registered at build time and replayed from t.
//   const pf = puffs(); scene.add(pf.g);
//   pf.burst(t0, [x,y,z], { count, size, color, life, spread, rise, drift: [x,y,z], opacity, seed, flash })
//       a dust puff: `count` soft puffs swell out to `spread` metres and fade over `life` seconds (footsteps, landings).
//       flash: a number adds a two-frame flash of about that radius (a hot ball, a soft halo and a four-point star).
//   pf.flak(t0, [x,y,z], { size, drift, seed })
//       an anti-aircraft burst: a bright flash for two frames, then a dark grey-brown cluster that swells and drifts
//       for about 2.5 s.
//   Both return the kit, so calls chain. Call update(t) every frame.
export function puffs({ fps = 30, order = 6 } = {}) {
  const list = [], g = new THREE.Group();
  let S = null, H = null, X = null, F = null, total = 0, flashes = 0;
  const api = {
    g,
    burst(t0, pos, o = {}) {
      if (S) throw new Error('puffs: register every burst before the first update');
      const { count = 7, size = 0.5, color = '#cdbf9f', life = 0.8, spread = 0.5, rise = 0.25, drift = [0, 0, 0], opacity = 0.7, seed = list.length + 1, flash = 0, hold = 0.25, flashColor = '#ffe2a6' } = o;
      const r = rng(seed * 977 + 13), parts = [];
      for (let k = 0; k < count; k++) {
        const th = r() * 6.283, cz = r() * 2 - 1, sx = Math.sqrt(1 - cz * cz);
        parts.push({ d: [sx * Math.cos(th), cz * 0.7, sx * Math.sin(th)], m: 0.35 + r() * 0.65, s: 0.7 + r() * 0.6, rot: r() * 6.283, spin: (r() - 0.5) * 0.8, late: r() * 0.08 });
      }
      list.push({ t0, pos, parts, size, cols: colPair(color), life, spread, rise, drift, opacity, flash, hold, fc: new THREE.Color(flashColor) });
      total += count;
      if (flash) flashes++;
      return api;
    },
    flak(t0, pos, o = {}) {
      const { size = 3, drift = [0, 0.3, 0], seed = list.length + 1, life = 2.6, count = 13 } = o;
      return api.burst(t0, pos, { count, size: size * 0.95, spread: size * 0.8, life, rise: 0, drift, color: ['#231b1e', '#665a5d'], opacity: 0.9, seed, flash: size * 0.4, hold: 0.5 });
    },
    update(t) {
      if (!S) {
        S = sprites(Math.max(1, total), { shade: 0.34, order });
        g.add(S.mesh);
        if (flashes) {
          F = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), glow('#ffffff', 9), flashes);
          F.frustumCulled = false;
          F.castShadow = F.receiveShadow = false;
          H = sprites(flashes, { map: softTex(), additive: true, shade: 0, order: order + 1 });
          X = sprites(flashes, { map: starTex(), additive: true, shade: 0, order: order + 1 });
          g.add(F, H.mesh, X.mesh);
        }
      }
      S.begin();
      if (H) { H.begin(); X.begin(); }
      let fi = 0;
      for (const b of list) {
        const age = t - b.t0;
        if (b.flash) {
          const on = age >= 0 && age < 1.9 / fps, k = on ? (age < 0.9 / fps ? 0.7 : 1) : 0;
          F.setMatrixAt(fi, on ? _m.compose(_a.set(b.pos[0] + b.drift[0] * age, b.pos[1] + b.drift[1] * age, b.pos[2] + b.drift[2] * age), _q.identity(), _s.setScalar(b.flash * 0.5 * k)) : ZERO);
          F.setColorAt(fi, b.fc);
          if (on) {
            H.put(b.pos[0], b.pos[1], b.pos[2], b.flash * 3 * k, 0, b.fc.r * 2, b.fc.g * 2, b.fc.b * 2, 0.6);
            X.put(b.pos[0], b.pos[1], b.pos[2], b.flash * 7 * k, 0.5, b.fc.r * 5, b.fc.g * 5, b.fc.b * 5, 1);
          }
          fi++;
        }
        if (age < 0 || age >= b.life) continue;
        for (const p of b.parts) {
          const a2 = age - p.late * b.life;
          if (a2 <= 0) continue;
          const u = a2 / (b.life * (1 - p.late)), e = 1 - Math.pow(1 - clamp01(u), 3);
          const rad = b.spread * p.m * e;
          const x = b.pos[0] + p.d[0] * rad + b.drift[0] * age;
          const y = b.pos[1] + p.d[1] * rad + b.drift[1] * age + b.rise * age;
          const z = b.pos[2] + p.d[2] * rad + b.drift[2] * age;
          const al = b.opacity * smooth(a2 / 0.05) * (1 - smooth((u - b.hold) / (1 - b.hold)));
          _c.copy(b.cols[0]).lerp(b.cols[1], clamp01(u));
          S.put(x, y, z, b.size * p.s * (0.4 + 0.6 * e + 0.25 * u), p.rot + p.spin * a2, _c.r, _c.g, _c.b, al);
        }
      }
      S.end();
      if (H) { H.end(); X.end(); F.instanceMatrix.needsUpdate = true; F.instanceColor.needsUpdate = true; }
    },
  };
  return api;
}

// ---- tracers -------------------------------------------------------------------
// Glowing bullet streaks, brighter than white so the bloom catches them.
//   const tr = tracers(); scene.add(tr.g);
//   const hitTime = tr.shot(t0, from, to, { speed, color, length, width });
//       a streak leaves `from` at t0 and flies to `to` at `speed` m/s, `length` metres long; it shrinks into the hit
//       point on arrival. Returns the arrival time, for timing the hit. To land on a given time, pass
//       t0 = hitTime - distance / speed, or use tr.shotAt(hitTime, from, to, opts).
export function tracers({ gain = 6 } = {}) {
  const list = [], g = new THREE.Group();
  let K = null;
  const api = {
    g,
    shot(t0, from, to, o = {}) {
      if (K) throw new Error('tracers: register every shot before the first update');
      const { speed = 140, color = '#ffd98a', length = 5, width = 0.07 } = o;
      const a = new THREE.Vector3(...from), d = new THREE.Vector3(...to).sub(a), dist = d.length();
      d.multiplyScalar(1 / (dist || 1));
      list.push({ t0, a, d, dist, speed, length, width, col: new THREE.Color(color) });
      return t0 + dist / speed;
    },
    shotAt(t1, from, to, o = {}) {
      const dist = new THREE.Vector3(...to).distanceTo(new THREE.Vector3(...from));
      api.shot(t1 - dist / (o.speed || 140), from, to, o);
      return t1;
    },
    update(t) {
      if (!K) { K = streaks(Math.max(1, list.length), gain); g.add(K.im); }
      list.forEach((s, i) => {
        const head = s.speed * (t - s.t0), tail = head - s.length;
        if (head <= 0 || tail >= s.dist) return K.hide(i);
        _a.copy(s.a).addScaledVector(s.d, Math.max(0, tail));
        _b.copy(s.a).addScaledVector(s.d, Math.min(s.dist, head));
        K.set(i, _a.clone(), _b.clone(), s.width, s.col);
      });
      K.end();
    },
  };
  return api;
}

// ---- fire -------------------------------------------------------------------
// An orange-yellow licking flame cluster that blooms, with a black smoke trail.
//   at        [x,y,z] or (t) => [x,y,z]: where it burns (a function lets it ride a moving engine)
//   size      flame width in m
//   from, to  it burns between these times
//   drift     [x, z] m/s wind: the smoke streams away at this speed, the flames lean the same way
//   lick      how far the flames reach, as a share of the wind (default 0.2)
//   rise      m/s the smoke climbs
//   smoke     false for flames only; smokeLife, smokeSize [start, end] as shares of `size`
export function fire(o = {}) {
  const { at = [0, 0, 0], size = 1, from = -Infinity, to = Infinity, drift = [0, 0], lick = 0.2, rise = 0.5, seed = 1, rate = 54, life = 0.42, smokeLife = 2.6, smokeSize = [0.7, 3.4], smokeRate = 34, order = 6 } = o;
  const atF = fnOf(at), g = new THREE.Group();
  const S = sprites(Math.ceil(rate * life) + 3, { map: softTex(), shade: 0, order: order + 1 });
  const trail = o.smoke === false ? null : smoke({ at, rate: smokeRate, life: smokeLife, rise, drift, size: [size * smokeSize[0], size * smokeSize[1]], color: ['#120f11', '#4b4549'], opacity: 0.9, from, to, seed: seed + 7, spread: 0.3, shade: 0.25, order });
  if (trail) g.add(trail.g);
  g.add(S.mesh);
  const t0 = Number.isFinite(from) ? from : 0;
  // hot yellow-white at the root, orange, then deep red at the tip (linear light; above 1 so it blooms)
  const HOT = [7.5, 5.2, 1.7], MID = [5.2, 1.7, 0.22], END = [1.5, 0.22, 0.04];
  return {
    g,
    update(t) {
      if (trail) trail.update(t);
      S.begin();
      const i0 = Math.ceil((t - life - t0) * rate), i1 = Math.floor((t - t0) * rate);
      for (let i = i0; i <= i1; i++) {
        const b = t0 + i / rate, age = t - b;
        if (b < from || b > to || age < 0) continue;
        const lf = life * (0.55 + 0.45 * hash(i, 1, seed));
        if (age >= lf) continue;
        const u = age / lf, p = atF(b);
        const j = size * 0.28, wob = Math.sin(age * 22 + hash(i, 6, seed) * 6.283) * size * 0.1 * u;
        const x = p[0] + drift[0] * lick * age + (hash(i, 2, seed) - 0.5) * j;
        const y = p[1] + (hash(i, 3, seed) - 0.3) * j + size * 0.9 * u * u + wob;
        const z = p[2] + drift[1] * lick * age + (hash(i, 4, seed) - 0.5) * j + wob;
        const k = u < 0.4 ? u / 0.4 : (u - 0.4) / 0.6, A = u < 0.4 ? HOT : MID, B = u < 0.4 ? MID : END;
        const sz = size * (0.62 - 0.4 * u) * (0.75 + 0.5 * hash(i, 5, seed));
        S.put(x, y, z, sz, hash(i, 7, seed) * 6.283, A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k, smooth(u / 0.06) * (1 - u * u) * 0.95);
      }
      // a flickering hot core at the root
      if (t >= from && t <= to) {
        const p = atF(t), f = 0.8 + 0.4 * hash(Math.round(t * 60), 9, seed);
        S.put(p[0], p[1], p[2], size * 0.7 * f, 0, HOT[0], HOT[1], HOT[2], 0.9);
      }
      S.end();
    },
  };
}

// ---- sparks -------------------------------------------------------------------
// Orange-yellow streaks that fly out, arc under gravity and die.
//   const sp = sparks(); scene.add(sp.g);
//   sp.burst(t0, [x,y,z], { count, speed, life, gravity, color, streak, width, dir, cone, drift: [x,y,z], seed })
//       speed   m/s at the start (each spark gets 45 to 100% of it); air drag slows it
//       streak  seconds of travel a spark's tail covers: its length on screen is about speed x streak
//       dir     [x,y,z] to throw them one way (e.g. the surface normal); cone 0..1 = how wide round dir (1 = any way)
//       drift   m/s added to every spark (the air stream past a flying plane)
export function sparks({ gain = 7 } = {}) {
  const list = [], g = new THREE.Group();
  let K = null, total = 0;
  const pt = (s, p, a, out) => {
    const k = 2.2, e = (1 - Math.exp(-k * a)) / k; // drag
    return out.set(s.pos[0] + p.v[0] * e + s.drift[0] * a, s.pos[1] + p.v[1] * e + s.drift[1] * a - 0.5 * s.gravity * a * a, s.pos[2] + p.v[2] * e + s.drift[2] * a);
  };
  const api = {
    g,
    burst(t0, pos, o = {}) {
      if (K) throw new Error('sparks: register every burst before the first update');
      const { count = 14, speed = 7, life = 0.5, gravity = 9.8, color = ['#fff0b8', '#ff8a2a'], streak = 0.05, width = 0.02, dir = null, cone = 1, drift = [0, 0, 0], seed = list.length + 1 } = o;
      const r = rng(seed * 613 + 7), parts = [], D = dir ? new THREE.Vector3(...dir).normalize() : null;
      for (let k = 0; k < count; k++) {
        const th = r() * 6.283, cz = r() * 2 - 1, sx = Math.sqrt(1 - cz * cz);
        _d.set(sx * Math.cos(th), cz, sx * Math.sin(th));
        if (D) _d.multiplyScalar(cone).addScaledVector(D, 1 - cone * 0.5).normalize();
        const v = speed * (0.45 + 0.55 * r());
        parts.push({ v: [_d.x * v, _d.y * v, _d.z * v], life: life * (0.5 + 0.5 * r()), w: width * (0.6 + 0.8 * r()) });
      }
      list.push({ t0, pos, parts, gravity, drift, streak, cols: colPair(color), base: total });
      total += count;
      return api;
    },
    update(t) {
      if (!K) { K = streaks(Math.max(1, total), gain); g.add(K.im); }
      for (const s of list) {
        const age = t - s.t0;
        s.parts.forEach((p, k) => {
          if (age <= 0 || age >= p.life) return K.hide(s.base + k);
          const u = age / p.life;
          pt(s, p, age, _b);
          pt(s, p, Math.max(0, age - s.streak), _a);
          K.set(s.base + k, _a.clone(), _b.clone(), p.w * (1 - u * u), _c.copy(s.cols[0]).lerp(s.cols[1], u));
        });
      }
      K.end();
    },
  };
  return api;
}

// ---- glint -------------------------------------------------------------------
// A four-point star that flashes on polished metal for about 0.3 s.
//   glint({ at, size, t0, dur, every, color, gain, spin })   or   glint([{...}, {...}]) for several in one draw
//   at     [x,y,z] or (t) => [x,y,z]      size   the star's span in m
//   t0     when it flashes                dur    how long (default 0.3 s)
//   every  repeat period in s (0 = once)  spin   how far it turns while it shows, rad
export function glint(spec = {}) {
  const list = (Array.isArray(spec) ? spec : [spec]).map((o, i) => ({ size: 0.6, t0: 0, dur: 0.3, every: 0, gain: 5, spin: 0.5, ...o, at: fnOf(o.at || [0, 0, 0]), col: new THREE.Color(o.color || '#fff3d4'), i }));
  const S = sprites(list.length, { map: starTex(), additive: true, shade: 0, order: 8, pull: Math.max(...list.map((o) => o.size)) * 0.35 });
  const g = new THREE.Group();
  g.add(S.mesh);
  return {
    g,
    update(t) {
      S.begin();
      for (const o of list) {
        if (t < o.t0) continue;
        const n = o.every > 0 ? Math.floor((t - o.t0) / o.every) : 0, u = (t - o.t0 - n * o.every) / o.dur;
        if (u < 0 || u >= 1) continue;
        const e = Math.pow(Math.sin(Math.PI * u), 1.5), p = o.at(t);
        S.put(p[0], p[1], p[2], o.size * (0.35 + 0.65 * e), o.spin * (u - 0.5) + hash(n, o.i, 3) * 0.6, o.col.r * o.gain, o.col.g * o.gain, o.col.b * o.gain, e);
      }
      S.end();
    },
  };
}

// ---- propeller disc -------------------------------------------------------------
// A translucent blurred disc that stands in for a spinning propeller: a dark smear, three ghost blades and a faint
// ring where the tips are. It faces along +x (the way an engine on a plane with its nose on +x points); put it where
// the blades were and hide them. update(t) turns the ghost blades slowly, like a strobing propeller.
export function propDisc(r = 1.44, color = '#24262e', { tip = '#f0b83a', opacity = 0.55, turn = 7 } = {}) {
  const col = new THREE.Color(color), rgb = `${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)}`;
  const tex = canvasTex(256, 256, (c, w) => {
    const R = w / 2 - 2;
    c.translate(w / 2, w / 2);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, R);
    g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.14, `rgba(${rgb},0.62)`); g.addColorStop(0.6, `rgba(${rgb},0.44)`); g.addColorStop(0.92, `rgba(${rgb},0.26)`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, 6.283); c.fill();
    for (let i = 0; i < 3; i++) { // ghost blades: wide soft wedges
      for (let k = 0; k < 9; k++) {
        const a = (i / 3) * 6.283 + (k - 4) * 0.075;
        c.fillStyle = `rgba(${rgb},${0.1 * (1 - Math.abs(k - 4) / 5)})`;
        c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R * 0.95, a - 0.16, a + 0.16); c.closePath(); c.fill();
      }
    }
    c.strokeStyle = tip; c.globalAlpha = 0.2; c.lineWidth = R * 0.05;
    c.beginPath(); c.arc(0, 0, R * 0.9, 0, 6.283); c.stroke();
    c.globalAlpha = 0.1; c.lineWidth = R * 0.13;
    c.beginPath(); c.arc(0, 0, R * 0.9, 0, 6.283); c.stroke();
  }, { aniso: 4 });
  const geo = new THREE.CircleGeometry(r, 48);
  geo.rotateY(Math.PI / 2);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide }));
  mesh.castShadow = mesh.receiveShadow = false;
  mesh.renderOrder = 4;
  const g = new THREE.Group();
  g.add(mesh);
  return { g, update(t) { mesh.rotation.x = (t * turn) % (Math.PI * 2); } };
}

// ---- shatter -------------------------------------------------------------------
// Glass bursting into powder: hundreds of tiny glassy shards fly out, spin, fall and settle on a floor, a few of them
// glinting, inside a soft white cloud of glass dust. Added for 009 (Prince Rupert's drop); works for any breaking glass.
//   const sh = shatter(); scene.add(sh.g);
//   sh.burst(t0, [x,y,z], { count, size, speed, life, gravity, dir, cone, floor, color, seed, dust, dustColor, dustSize, along })
//       size    a shard's span in m (each gets 40 to 100% of it)     speed  m/s at the start (25 to 100% of it)
//       life    seconds a shard stays after it lands (then it shrinks away; Infinity = it stays on the floor)
//       floor   the height it lands on (default pos[1] - 0.5)       dir/cone as for sparks
//       dust    puffs in the glass-dust cloud (0 = none)             along: [x,y,z] spreads the start points along a
//               line from pos to pos + along (a whole drop going at once, not one point)
//   Register every burst before the first update(t). Pure function of t.
export function shatter({ order = 6 } = {}) {
  const list = [], g = new THREE.Group(), dustK = puffs({ order });
  g.add(dustK.g);
  let IM = null, X = null, total = 0;
  const geo = new THREE.TetrahedronGeometry(1, 0);
  const mat = new THREE.MeshPhysicalMaterial({ color: '#e4f6ff', roughness: 0.04, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.6, emissive: '#8fcfff', emissiveIntensity: 0.25, transparent: true, opacity: 0.9 });
  const api = {
    g,
    burst(t0, pos, o = {}) {
      if (IM) throw new Error('shatter: register every burst before the first update');
      const { count = 160, size = 0.02, speed = 2.4, life = 1.6, gravity = 9.8, dir = null, cone = 1, floor = pos[1] - 0.5, seed = list.length + 1, dust = 9, dustColor = '#eef3f6', dustSize = size * 16, along = null } = o;
      const r = rng(seed * 811 + 5), parts = [], D = dir ? new THREE.Vector3(...dir).normalize() : null, k = 2.4;
      for (let i = 0; i < count; i++) {
        const th = r() * 6.283, cz = r() * 2 - 1, sx = Math.sqrt(1 - cz * cz);
        _d.set(sx * Math.cos(th), cz, sx * Math.sin(th));
        if (D) _d.multiplyScalar(cone).addScaledVector(D, 1 - cone * 0.5).normalize();
        const v = speed * (0.25 + 0.75 * r()), u = along ? r() : 0;
        const p0 = [pos[0] + (along ? along[0] * u : 0), pos[1] + (along ? along[1] * u : 0), pos[2] + (along ? along[2] * u : 0)];
        const vel = [_d.x * v, _d.y * v, _d.z * v];
        // when it reaches the floor (worked out once, here, by bisection on the closed-form path)
        const yAt = (a) => p0[1] + (vel[1] * (1 - Math.exp(-k * a))) / k - 0.5 * gravity * a * a;
        let lo = 0, hi = 4;
        if (yAt(hi) > floor) hi = 1e9; else for (let n = 0; n < 30; n++) { const m = (lo + hi) / 2; if (yAt(m) > floor) lo = m; else hi = m; }
        const s = size * (0.4 + 0.6 * r());
        parts.push({ p0, vel, land: hi, s, sc: [s, s * (0.15 + 0.15 * r()), s * (0.5 + 0.5 * r())], ax: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), spin: 8 + r() * 26, rot0: r() * 6.283, glint: r() < 0.22 ? r() * 0.9 : -1 });
      }
      list.push({ t0, parts, life, k, gravity, floor, base: total });
      total += count;
      if (dust) {
        dustK.burst(t0, pos, { count: dust, size: dustSize, spread: dustSize * 0.9, life: 2.4, rise: 0.05, color: [dustColor, '#cfd6dc'], opacity: 0.55, seed: seed * 3 + 1, flash: dustSize * 0.35, flashColor: '#f4fbff', hold: 0.35 });
        if (along) dustK.burst(t0 + 0.02, [pos[0] + along[0] * 0.6, pos[1] + along[1] * 0.6, pos[2] + along[2] * 0.6], { count: Math.ceil(dust / 2), size: dustSize * 0.8, spread: dustSize * 0.7, life: 2.0, rise: 0.04, color: [dustColor, '#cfd6dc'], opacity: 0.45, seed: seed * 3 + 2 });
      }
      return api;
    },
    update(t) {
      if (!IM) {
        IM = new THREE.InstancedMesh(geo, mat, Math.max(1, total));
        IM.frustumCulled = false;
        IM.castShadow = false;
        IM.receiveShadow = false;
        X = sprites(Math.max(1, total), { map: starTex(), additive: true, shade: 0, order: order + 2, pull: 0.02 });
        g.add(IM, X.mesh);
      }
      X.begin();
      for (const b of list) {
        const age = t - b.t0;
        b.parts.forEach((p, i) => {
          const idx = b.base + i;
          if (age <= 0 || age > p.land + b.life) { IM.setMatrixAt(idx, ZERO); return; }
          const a = Math.min(age, p.land), e = (1 - Math.exp(-b.k * a)) / b.k;
          _a.set(p.p0[0] + p.vel[0] * e, Math.max(b.floor, p.p0[1] + p.vel[1] * e - 0.5 * b.gravity * a * a), p.p0[2] + p.vel[2] * e);
          const fade = Number.isFinite(b.life) ? 1 - smooth((age - p.land - b.life * 0.6) / (b.life * 0.4)) : 1;
          _q.setFromAxisAngle(p.ax, p.rot0 + p.spin * Math.min(a, 0.6) + p.spin * 0.3 * Math.max(0, Math.min(a, p.land) - 0.6));
          IM.setMatrixAt(idx, _m.compose(_a, _q, _s.set(p.sc[0] * fade, p.sc[1] * fade, p.sc[2] * fade)));
          if (p.glint >= 0) { // a short sparkle while it flies, at its own moment
            const u = (age - p.glint * Math.min(1, p.land)) / 0.16;
            if (u > 0 && u < 1) { const k2 = Math.sin(Math.PI * u); X.put(_a.x, _a.y, _a.z, p.s * 9 * k2, p.rot0, 5, 5.4, 6, k2); }
          }
        });
      }
      IM.instanceMatrix.needsUpdate = true;
      X.end();
      dustK.update(t);
    },
  };
  return api;
}

// ---- star field -------------------------------------------------------------------
// A clear night sky full of stars: soft glowing points spread over the upper sky, brighter than white so the bloom
// gives the big ones a halo, each twinkling a little at its own rate. Added for 011 (desert nights); works for any night.
//   const st = starField({ count, radius, size, seed, low, gain, color });  place.add(st.g)
//   st.update(t, center)   center: where the camera is, in the space st.g sits in (the sky follows the camera)
//       count   stars             radius  how far away they sit (keep it under the camera's far plane, 900)
//       size    span of a big star in m at that radius     low  lowest elevation, 0..1 of the way up (0 = horizon)
//       gain    brightness        color   one colour or a list the stars pick from
// Pure function of t.
export function starField({ count = 1400, radius = 600, size = 2.6, seed = 7, low = 0.04, gain = 3.2, color = ['#ffffff', '#dfe8ff', '#fff0d6', '#cfe0ff'] } = {}) {
  const r = rng(seed), list = [], cols = (Array.isArray(color) ? color : [color]).map((c) => new THREE.Color(c));
  for (let i = 0; i < count; i++) {
    const az = r() * 6.283, el = Math.asin(low + (1 - low) * Math.pow(r(), 0.8)), m = Math.pow(r(), 3.2); // most stars are faint
    list.push({ p: [Math.cos(az) * Math.cos(el) * radius, Math.sin(el) * radius, Math.sin(az) * Math.cos(el) * radius], s: size * (0.22 + 0.78 * m), b: 0.35 + 0.65 * m, c: cols[i % cols.length], f: 1.5 + r() * 4, ph: r() * 6.283 });
  }
  const S = sprites(count, { map: softTex(), additive: true, shade: 0, order: -5 });
  S.mesh.renderOrder = -5;
  const g = new THREE.Group();
  g.add(S.mesh);
  return {
    g,
    update(t, center) {
      if (center) g.position.set(center.x ?? center[0], center.y ?? center[1], center.z ?? center[2]);
      S.begin();
      for (const o of list) {
        const k = o.b * gain * (0.8 + 0.2 * Math.sin(t * o.f + o.ph));
        S.put(o.p[0], o.p[1], o.p[2], o.s, 0, o.c.r * k, o.c.g * k, o.c.b * k, 1);
      }
      S.end();
    },
  };
}

// ---- snowfall ----------------------------------------------------------------------
// Soft flakes falling through a box, drifting and swaying (added for 023). Each flake falls on a closed-form loop, so
// any t can be drawn on its own.
//   const snow = snowfall({ box: [x0, x1, y0, y1, z0, z1], count: 900, size: 0.05, speed: 0.9, drift: [0.25, 0.1], seed: 3 });
//   g.add(snow.g); ... snow.update(t)
export function snowfall({ box = [-10, 10, 0, 8, -10, 10], count = 900, size = 0.05, speed = 0.9, drift = [0.2, 0.08], sway = 0.25, color = '#ffffff', opacity = 0.9, seed = 3 } = {}) {
  const [x0, x1, y0, y1, z0, z1] = box, H = y1 - y0, col = new THREE.Color(color);
  const S = sprites(count, { map: softTex(), shade: 0, order: 7 });
  const g = new THREE.Group();
  g.add(S.mesh);
  const f = Array.from({ length: count }, (_, i) => [hash(i, 1, seed), hash(i, 2, seed), hash(i, 3, seed), 0.6 + 0.8 * hash(i, 4, seed), hash(i, 5, seed) * 6.283, 0.5 + hash(i, 6, seed)]);
  return {
    g,
    update(t) {
      S.begin();
      for (const [u, v, w, sp, ph, sz] of f) {
        const fall = t * speed * sp + v * H, y = y1 - (fall % H);
        const x = x0 + ((u * (x1 - x0) + t * drift[0] * sp + sway * Math.sin(t * 1.3 * sp + ph)) % (x1 - x0) + (x1 - x0)) % (x1 - x0);
        const z = z0 + ((w * (z1 - z0) + t * drift[1] * sp + sway * Math.cos(t * 1.1 * sp + ph)) % (z1 - z0) + (z1 - z0)) % (z1 - z0);
        S.put(x, y, z, size * sz, 0, col.r, col.g, col.b, opacity);
      }
      S.end();
    },
  };
}
