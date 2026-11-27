// 037 props: the objects and textures the places share.
//   people looks      PETER, DORIS, FRANK, ANDREAS (the Strelzyks), GUNTER, PETRA, PETER_W, ANDI (the Wetzels),
//                     GUARD (border troops), POLICE (Bavarian state police). Stick figures, not likenesses.
//   makeBalloon()     the home-made balloon: a patchwork envelope that can fill, droop and collapse (a pure function of
//                     its shape numbers), load and crown rings, cables, the steel platform with corner posts and a rope
//                     rail, four gas bottles, the burner on its mast with a pulsing flame and a warm light
//   sewingMachine()   a black and gold sewing machine with its handwheel, spool, needle and presser foot
//   fabricHeap(), fabricStrip(), bolt()   finished panels in a heap, the length running through the machine, rolls
//   house(), watchtower(), borderFence(), pylon(), bush(), policeCar(), searchBeam(), mapTex(), roomShell()
// Everything is built once; the places move it as a pure function of time.
import * as THREE from 'three';
import { paint, matte, mapped, metal, brass, steel, iron, glass, glow, canvasTex, ink } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, rng, signTex, plankTex } from '@kit/toy/parts.js';
import { makeCar } from '@kit/toy/vehicles.js';

export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
export const sm = (x) => { const k = clamp01(x); return k * k * (3 - 2 * k); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const FONT = 'Poppins, "Arial Black", sans-serif';

// ---- the people ----
export const PETER = { costume: { kind: 'overalls', denim: '#4a6a8a', shirt: '#d9c9a8' }, hair: 'short', hairColor: '#3a2a20', moustache: true };
export const DORIS = { costume: { kind: 'dress', color: '#b5463c', print: '#f3e6c8', cardigan: '#e8d8b0' }, hair: 'bun', hairColor: '#6a4a30' };
export const FRANK = { D: 0.55, costume: { kind: 'plain', color: '#3f8a5a', button: '#f4efe2' }, hair: 'tuft', hairColor: '#3a2a20' };
export const ANDREAS = { D: 0.48, costume: { kind: 'plain', color: '#e2b23a', button: '#fbf7ee' }, hair: 'side', hairColor: '#5b3a26', freckles: true };
export const GUNTER = { costume: { kind: 'plain', color: '#c9733a', button: '#f4efe2' }, hair: 'side', hairColor: '#8a5a34', glasses: true };
export const PETRA = { costume: { kind: 'dress', color: '#3f7a8a', print: '#f6ecd4', cardigan: '#f0e2c0' }, hair: 'bun', hairColor: '#c9a060' };
export const PETER_W = { D: 0.4, costume: { kind: 'plain', color: '#d9342c', button: '#fbf7ee' }, hair: 'short', hairColor: '#a87a4a' };
export const ANDI = { D: 0.33, costume: { kind: 'plain', color: '#4f7fc0', button: '#fbf7ee' }, hair: 'tuft', hairColor: '#c9a060' };
export const GUARD = { costume: { kind: 'uniform', cloth: '#7d8275', shirt: '#c9c4b0', tie: '#5a5e54', ribbons: false }, hat: 'helmet', hatOpt: { color: '#5d6256' } };
export const POLICE = { costume: { kind: 'uniform', cloth: '#4f6b4c', shirt: '#e9e1c8', tie: '#2f3a2a', ribbons: false, belt: '#e9e4d8' }, hat: 'peaked', hatOpt: { color: '#4f6b4c', band: '#2f3a2a' } };
export const POLICE2 = { ...POLICE, moustache: true };

// ---- fabric -----------------------------------------------------------------------
// Taffeta panels in many colours, sewn into gores: what the balloon and the heaps are made of.
export const TAFFETA = ['#c8362e', '#e98a2c', '#f2c33c', '#2f6fb6', '#3f8a5a', '#7a4a2e', '#efe6d2', '#b23a6a', '#1f8f9a', '#5a4a8a'];
function patchTex(seed = 1, { gores = 16, rows = 9, plain = false, glowGrad = false } = {}) {
  const r = rng(seed);
  return canvasTex(1024, 1024, (c, w, h) => {
    const gw = w / gores;
    for (let i = 0; i < gores; i++) {
      let y = 0;
      while (y < h) {
        const ph = (h / rows) * (0.6 + r() * 0.9);
        c.fillStyle = plain ? ['#efe6d2', '#e8dcc2', '#f2ead8'][Math.floor(r() * 3)] : TAFFETA[Math.floor(r() * TAFFETA.length)];
        c.fillRect(i * gw, y, gw + 1, ph + 1);
        c.strokeStyle = 'rgba(40,24,30,0.35)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(i * gw, y); c.lineTo(i * gw + gw, y); c.stroke(); // the seam
        y += ph;
      }
      // the load tape down the gore seam
      c.fillStyle = plain ? 'rgba(120,100,80,0.55)' : 'rgba(30,22,26,0.6)';
      c.fillRect(i * gw - 3, 0, 6, h);
    }
    if (glowGrad) { // the glow from the burner: bright at the mouth (v = 0, the bottom of the canvas), dim at the crown
      const gr = c.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, 'rgba(0,0,0,0.9)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
    }
  });
}

// ---- the balloon -------------------------------------------------------------------
// Envelope profile: [radius share, height share], mouth to crown.
const PROF = [[0.24, 0], [0.33, 0.05], [0.5, 0.15], [0.7, 0.27], [0.86, 0.4], [0.97, 0.53], [1.0, 0.64], [0.96, 0.75], [0.85, 0.85], [0.66, 0.93], [0.4, 0.985], [0.1, 1.0], [0, 1.0]];
function profAt(u) {
  for (let i = 0; i < PROF.length - 1; i++) {
    const [r0, y0] = PROF[i], [r1, y1] = PROF[i + 1];
    if (u <= y1 || i === PROF.length - 2) { const k = y1 > y0 ? (u - y0) / (y1 - y0) : 1; const s = k * k * (3 - 2 * k) * 0.35 + k * 0.65; return r0 + (r1 - r0) * s; }
  }
  return 0;
}
export const PLAT = { w: 1.9, d: 1.6, top: 0.06, post: 1.0 }; // the platform: people stand at y = PLAT.top

// makeBalloon({ R, H, mouthY, plain, seed, people })
//   g (root: stands on y = 0 under the platform), env (the envelope mesh), setShape({ fill, bend, dir, sag, ground }),
//   setBurn(k 0..1), crown, mouthY, H, R, flameAt (local [x,y,z] of the flame)
// fill 1 = full and round; lower = slack and wrinkled. bend = how far it bows over (radians) toward `dir` (yaw, 0 = +x).
// sag pulls the top down; ground (local y) is where the fabric lies flat. Shape numbers in, positions out: pure.
export function makeBalloon({ R = 4.4, H = 12.5, mouthY = 3.1, plain = false, seed = 3, platform = true } = {}) {
  const g = new THREE.Group();
  const N = 34, S = 48;
  const pos = new Float32Array((N + 1) * (S + 1) * 3), uv = new Float32Array((N + 1) * (S + 1) * 2), idx = [];
  const base = []; // [r, y, a] per vertex
  for (let i = 0; i <= N; i++) {
    const u = i / N, r = profAt(u) * R, y = u * H;
    for (let j = 0; j <= S; j++) {
      const a = (j / S) * TAU, k = i * (S + 1) + j;
      base.push([r, y, a]);
      pos[k * 3] = r * Math.cos(a); pos[k * 3 + 1] = y; pos[k * 3 + 2] = r * Math.sin(a);
      uv[k * 2] = j / S; uv[k * 2 + 1] = u;
      if (i < N && j < S) { const b = k + S + 1; idx.push(k, b, k + 1, k + 1, b, b + 1); }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const map = patchTex(seed, { plain }), emap = patchTex(seed, { plain, glowGrad: true });
  const mat = new THREE.MeshPhysicalMaterial({ map, roughness: plain ? 0.8 : 0.42, clearcoat: plain ? 0 : 0.45, clearcoatRoughness: 0.3, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: emap, emissiveIntensity: 0, envMapIntensity: 1.1 });
  const env = M(geo, mat, { at: [0, mouthY, 0] });
  env.frustumCulled = false;
  g.add(env);
  // rings and the crown cap (steel), which follow the fabric
  const mouthR = PROF[0][0] * R;
  const mouth = M(new THREE.TorusGeometry(mouthR, 0.045, 8, 40), steel(0.3), { at: [0, mouthY, 0], rot: [Math.PI / 2, 0, 0] });
  const crown = M(new THREE.TorusGeometry(0.42, 0.05, 8, 28), steel(0.3), { rot: [Math.PI / 2, 0, 0] });
  const cap = M(new THREE.CircleGeometry(0.42, 24), plain ? matte('#e8dcc2', 0.8) : paint('#c8362e', { side: THREE.DoubleSide }), { rot: [-Math.PI / 2, 0, 0], cast: false });
  crown.add(cap);
  cap.rotation.set(0, 0, 0);
  g.add(mouth, crown);
  const parts = { mouth, crown };

  // ---- the platform, bottles, burner ----
  let flame = null, light = null, cables = null;
  const flameAt = [0, 2.62, 0];
  if (platform) {
    const tread = canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#8c9096'; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(220,226,232,0.55)'; c.lineWidth = 6; c.lineCap = 'round';
      for (let y = 16; y < h; y += 32) for (let x = 16 + ((y / 32) % 2) * 16; x < w; x += 32) { c.beginPath(); c.moveTo(x - 8, y + (x % 64 ? 6 : -6)); c.lineTo(x + 8, y - (x % 64 ? 6 : -6)); c.stroke(); }
    }, { repeat: [3, 2.5] });
    const plate = M(rbox(PLAT.w, PLAT.top, PLAT.d, 0.012), new THREE.MeshStandardMaterial({ map: tread, roughness: 0.4, metalness: 0.75 }), { at: [0, PLAT.top / 2, 0] });
    g.add(plate);
    // edge angle iron, four corner posts with caps, a rope rail (a washing line) at two heights
    for (const s of [-1, 1]) {
      g.add(M(rbox(PLAT.w + 0.04, 0.06, 0.05, 0.01), iron(0.4), { at: [0, 0.05, s * PLAT.d / 2] }));
      g.add(M(rbox(0.05, 0.06, PLAT.d + 0.04, 0.01), iron(0.4), { at: [s * PLAT.w / 2, 0.05, 0] }));
    }
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [x * (PLAT.w / 2 - 0.03), z * (PLAT.d / 2 - 0.03)]);
    for (const [x, z] of corners) {
      g.add(M(cyl(0.028, PLAT.post, 10), steel(0.3), { at: [x, PLAT.post / 2 + 0.05, z] }));
      g.add(M(new THREE.SphereGeometry(0.045, 10, 8), brass(0.25), { at: [x, PLAT.post + 0.06, z] }));
    }
    const rope = matte('#efe8d6', 0.9);
    for (const y of [0.55, 0.95]) for (let k = 0; k < 4; k++) {
      const [x0, z0] = corners[k], [x1, z1] = corners[(k + 1) % 4];
      g.add(M(pipe([[x0, y, z0], [(x0 + x1) / 2, y - 0.05, (z0 + z1) / 2], [x1, y, z1]], 0.012, 5, 10), rope, { cast: false }));
    }
    // four gas bottles in the middle, strapped together, with brass valves and hoses up to the burner
    const bottleGeo = lathe([[0, 0], [0.15, 0], [0.16, 0.03], [0.16, 0.56], [0.13, 0.64], [0.05, 0.68], [0.05, 0.71], [0, 0.71]], 24);
    const BOT = [[-0.17, -0.17], [0.17, -0.17], [0.17, 0.17], [-0.17, 0.17]];
    BOT.forEach(([x, z], i) => {
      g.add(M(bottleGeo, paint(['#c8362e', '#d8d2c2', '#c8362e', '#d8d2c2'][i]), { at: [x, PLAT.top, z] }));
      g.add(M(cyl(0.035, 0.06, 10), brass(0.2), { at: [x, PLAT.top + 0.74, z] }), M(rbox(0.07, 0.025, 0.025, 0.006), brass(0.2), { at: [x, PLAT.top + 0.76, z] }));
      g.add(M(pipe([[x, PLAT.top + 0.77, z], [x * 0.6, PLAT.top + 1.3, z * 0.6], [0.05, 2.25, 0.05]], 0.013, 6, 16), matte('#1c1b20', 0.6), { cast: false }));
    });
    g.add(M(new THREE.TorusGeometry(0.27, 0.018, 6, 24), matte('#5a3a22', 0.7), { at: [0, PLAT.top + 0.42, 0], rot: [Math.PI / 2, 0, 0] }));
    // the mast and the burner: a square frame, a copper coil, a brass jet, a pilot light
    g.add(M(cyl(0.035, 2.3 - PLAT.top - 0.7, 10), steel(0.3), { at: [0, (2.3 + PLAT.top + 0.7) / 2, 0] }));
    const fr = steel(0.3);
    for (const s of [-1, 1]) {
      g.add(M(rbox(0.7, 0.04, 0.04, 0.01), fr, { at: [0, 2.32, s * 0.33] }), M(rbox(0.04, 0.04, 0.7, 0.01), fr, { at: [s * 0.33, 2.32, 0] }));
    }
    const coil = [];
    for (let k = 0; k <= 60; k++) { const a = (k / 60) * TAU * 3.5; coil.push([Math.cos(a) * 0.2, 2.34 + (k / 60) * 0.22, Math.sin(a) * 0.2]); }
    g.add(M(pipe(coil, 0.018, 6, 160), metal('#c9602c', 0.3)));
    g.add(M(lathe([[0.05, 0], [0.06, 0.06], [0.035, 0.12], [0.02, 0.14]], 16), brass(0.2), { at: [0, 2.44, 0] }));
    g.add(M(new THREE.SphereGeometry(0.025, 8, 6), glow('#7fb4ff', 3), { at: [0.12, 2.5, 0], cast: false }));
    // cables: corner posts up to the load ring at the mouth (in a group that squashes toward the post tops when the
    // ring comes down on a landing)
    const cable = matte('#2a2a30', 0.5);
    cables = new THREE.Group();
    cables.position.y = PLAT.post + 0.06;
    g.add(cables);
    for (const [x, z] of corners) {
      const a = Math.atan2(z, x), y0 = PLAT.post + 0.06;
      cables.add(M(pipe([[x, 0, z], [Math.cos(a) * mouthR, mouthY - y0, Math.sin(a) * mouthR]], 0.01, 4, 2), cable, { cast: false }));
    }
    // the flame: nested glowing cones, and a warm light that pulses with it
    flame = new THREE.Group();
    flame.position.set(...flameAt);
    const cone = (r, h, col, gain) => { const m = M(new THREE.ConeGeometry(r, h, 14, 1, true), glow(col, gain), { at: [0, h / 2, 0], cast: false }); m.material.side = THREE.DoubleSide; return m; };
    flame.add(cone(0.24, 1.25, '#ff7a2a', 2.2), cone(0.15, 0.95, '#ffb84a', 3.2), cone(0.07, 0.6, '#fff0c0', 5));
    g.add(flame);
    light = new THREE.PointLight('#ffb468', 0, 22, 1.6);
    light.position.set(0, 3.2, 0);
    g.add(light);
  }

  const P = geo.attributes.position;
  let last = '';
  function setShape({ fill = 1, bend = 0, dir = 0, sag = 0, ground = -1e9, wob = 0, flat = 0, drop = 0, flatFrom = 0 } = {}) {
    // drop 0..1: the mouth ring comes down toward the tops of the corner posts (the cables go slack)
    const y0 = PLAT.post + 0.06, envY = y0 + (mouthY - y0) * (1 - drop);
    env.position.y = envY;
    mouth.position.y = envY;
    if (cables) cables.scale.y = Math.max(0.02, 1 - drop);
    const key = [fill, bend, dir, sag, ground, wob, flat, drop, flatFrom].map((v) => (typeof v === 'number' ? v.toFixed(4) : v)).join('|');
    if (key === last) return;
    last = key;
    const cd = Math.cos(dir), sd = Math.sin(dir), slack = 1 - fill;
    const len = H * lerp(0.82, 1, fill), kap = bend / len;
    const gy = ground - envY; // ground in envelope space
    for (let n = 0; n < base.length; n++) {
      const [r0, y0, a] = base[n], u = y0 / H;
      const r = r0 * lerp(0.62, 1, fill) * (1 + slack * 0.16 * Math.sin(a * 7 + u * 11 + seed) + wob * 0.04 * Math.sin(a * 5 + u * 8));
      const lx = r * Math.cos(a), lz = r * Math.sin(a);
      const dx = lx * cd + lz * sd, dz = -lx * sd + lz * cd; // along the droop, across it
      const s = u * len;
      let X, Y;
      if (Math.abs(kap) < 1e-5) { X = dx; Y = s; } else {
        const th = kap * s, cs = Math.cos(th), sn = Math.sin(th);
        X = (1 - cs) / kap + dx * cs; Y = sn / kap - dx * sn;
      }
      Y -= sag * u * u * H;
      if (flat > 0 && u > flatFrom) { const k = flat * Math.min(1, (u - flatFrom) / 0.2); Y = Y + (gy + 0.1 + 0.25 * (r / R) * (1 + Math.sin(a * 2 + u * 6)) - Y) * k; } // lying on the ground
      if (Y < gy + 0.06) Y = gy + 0.06 + 0.08 * (1 + Math.sin(a * 3 + u * 5)) * (r / R); // fabric lying on the ground
      P.setXYZ(n, X * cd - dz * sd, Y, X * sd + dz * cd);
    }
    P.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    // the crown ring sits on the top of the fabric
    const top = base.length - 1;
    crown.position.set(P.getX(top), P.getY(top) + envY, P.getZ(top));
    crown.visible = fill > 0.55 && bend < 0.6;
  }
  setShape({});
  // burn k 0..1: flame size and the glow through the fabric (pure: the place passes k(t))
  function setBurn(k, t = 0) {
    if (!flame) { mat.emissiveIntensity = 0; return; }
    const f = k * (0.85 + 0.15 * hash(Math.floor(t * 24) + seed));
    flame.visible = f > 0.02;
    flame.scale.set(0.7 + 0.3 * f, Math.max(0.01, f), 0.7 + 0.3 * f);
    light.intensity = 26 * f;
    mat.emissiveIntensity = 0.55 * f;
  }
  setBurn(0);
  return { g, env, mat, setShape, setBurn, parts, mouthY, H, R, flameAt, light, flame };
}
// A burner that fires in bursts: on for `on` seconds out of every `every`, with a soft start and end. Pure.
export const pulse = (t, { every = 1.7, on = 1.1, phase = 0, from = -1e9, to = 1e9 } = {}) => {
  if (t < from || t > to) return 0;
  const x = (((t + phase) % every) + every) % every;
  return sm(x / 0.12) * sm((on - x) / 0.15);
};

// ---- the sewing machine ------------------------------------------------------------
// A black japanned machine with gold scrolls: bed, pillar, arm, head, handwheel, spool and thread, needle bar and
// needle, presser foot, a bobbin plate, a stitch lever and a little lamp. Needle at +x; the sewer sits at -z.
// userData.needle = local position of the needle tip; userData.wheel = the handwheel (turn it with t).
export function sewingMachine() {
  const g = new THREE.Group(), black = paint('#16141a', { roughness: 0.18 });
  const decal = canvasTex(512, 128, (c, w, h) => {
    c.fillStyle = '#16141a'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#e2b24a'; c.lineWidth = 5;
    for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(40 + i * 86, h / 2, 26, 0.3, 5.5); c.stroke(); c.beginPath(); c.arc(70 + i * 86, h / 2, 12, 3, 8); c.stroke(); }
    c.fillStyle = '#e2b24a'; c.font = `800 46px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('VERITAS', w / 2, h / 2 + 3);
  });
  g.add(M(rbox(0.46, 0.045, 0.2, 0.012), black, { at: [0, 0.0225, 0] }));
  g.add(M(rbox(0.09, 0.22, 0.1, 0.03), black, { at: [-0.16, 0.15, 0] })); // pillar
  const arm = M(rbox(0.38, 0.08, 0.09, 0.035), new THREE.MeshPhysicalMaterial({ map: decal, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 }), { at: [0.0, 0.29, 0] });
  g.add(arm);
  g.add(M(rbox(0.08, 0.13, 0.09, 0.03), black, { at: [0.16, 0.23, 0] })); // head
  g.add(M(cyl(0.006, 0.12, 6), steel(0.2), { at: [0.17, 0.12, 0.0] })); // needle bar
  g.add(M(cyl(0.0022, 0.04, 4), steel(0.1), { at: [0.17, 0.05, 0.0] })); // needle
  g.add(M(rbox(0.03, 0.008, 0.035, 0.003), steel(0.2), { at: [0.17, 0.05, 0.01] })); // presser foot
  g.add(M(cyl(0.035, 0.004, 20), steel(0.15), { at: [0.17, 0.047, 0.0] })); // needle plate
  g.add(M(rbox(0.07, 0.004, 0.05, 0.002), steel(0.2), { at: [0.08, 0.047, 0.03] })); // bobbin slide
  const wheel = new THREE.Group();
  wheel.position.set(-0.23, 0.27, 0);
  wheel.add(M(cyl(0.065, 0.025, 28), steel(0.25), { rot: [0, 0, Math.PI / 2] }), M(new THREE.TorusGeometry(0.06, 0.008, 6, 28), brass(0.2), { rot: [0, Math.PI / 2, 0] }));
  for (let k = 0; k < 3; k++) wheel.add(M(rbox(0.006, 0.1, 0.014, 0.002), black, { rot: [(k * TAU) / 3, 0, 0], at: [-0.016, 0, 0] }));
  g.add(wheel);
  g.add(M(cyl(0.004, 0.06, 6), steel(0.2), { at: [-0.04, 0.36, 0] }), M(lathe([[0.012, 0], [0.024, 0.004], [0.022, 0.044], [0.026, 0.048], [0.012, 0.048]], 16), matte('#e98a2c', 0.6), { at: [-0.04, 0.335, 0] })); // spool
  g.add(M(pipe([[-0.04, 0.36, 0.02], [0.1, 0.34, 0.05], [0.17, 0.3, 0.05], [0.17, 0.1, 0.02]], 0.0015, 4, 20), matte('#e98a2c', 0.6), { cast: false })); // thread
  g.add(M(rbox(0.012, 0.05, 0.01, 0.003), steel(0.2), { at: [-0.12, 0.14, 0.055], rot: [0, 0, 0.5] })); // stitch lever
  g.add(M(rbox(0.05, 0.03, 0.04, 0.008), brass(0.25), { at: [0.17, 0.2, 0.05] }), M(new THREE.SphereGeometry(0.012, 8, 6), glow('#ffe2a6', 3), { at: [0.17, 0.185, 0.07], cast: false })); // lamp
  g.add(M(rbox(0.12, 0.06, 0.08, 0.02), paint('#3a3440', { roughness: 0.4 }), { at: [-0.24, 0.12, -0.03] })); // motor
  g.userData.needle = [0.17, 0.05, 0];
  g.userData.wheel = wheel;
  return g;
}

// ---- fabric pieces -----------------------------------------------------------------
// A heap of finished panels: folded slabs in every colour, piled into a soft mound. Stands on y = 0.
export function fabricHeap({ w = 1.6, d = 1.0, h = 0.7, n = 60, seed = 4, plain = false } = {}) {
  const r = rng(seed), g = new THREE.Group();
  const mats = (plain ? ['#efe6d2', '#e8dcc2', '#f2ead8'] : TAFFETA).map((c) => paint(c, { roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3 }));
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, k = Math.sqrt(r()), x = Math.cos(a) * k * w * 0.45, z = Math.sin(a) * k * d * 0.45;
    const top = h * (1 - k * k) * (0.7 + 0.3 * r());
    const sw = 0.35 + r() * 0.4, sd = 0.25 + r() * 0.3, st = 0.05 + r() * 0.05;
    g.add(M(rbox(sw, st, sd, 0.02), mats[Math.floor(r() * mats.length)], { at: [x, Math.max(st / 2, top - st / 2 + r() * 0.04), z], rot: [(r() - 0.5) * 0.4, r() * TAU, (r() - 0.5) * 0.4] }));
  }
  return g;
}
// A long strip of patchwork along a path of points (it can drape over a table edge onto the floor). Its texture can
// slide along the strip: strip.userData.feed(metres) moves the pattern as if the strip were running through a machine.
export function fabricStrip(points, { width = 0.36, seed = 6, plain = false } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.4);
  const n = 80, L = curve.getLength(), pos = [], uvs = [], idx = [];
  const side = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = curve.getPointAt(u), tg = curve.getTangentAt(u);
    side.set(-tg.z, 0, tg.x).normalize();
    if (side.lengthSq() < 0.1) side.set(1, 0, 0);
    for (const s of [-1, 1]) { pos.push(p.x + side.x * s * width / 2, p.y + 0.003 * (1 + Math.sin(i * 1.7)), p.z + side.z * s * width / 2); uvs.push((s + 1) / 2, (u * L) / 1.2); }
    if (i < n) { const b = i * 2; idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const tex = patchTex(seed, { gores: 2, rows: 6, plain });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  const m = M(geo, new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.42, clearcoat: 0.35, side: THREE.DoubleSide }), { cast: false });
  m.userData.feed = (d) => { tex.offset.y = -d / 1.2; };
  return m;
}
// A roll of cloth lying on its side along x.
export function bolt(color, len = 0.9, r = 0.09) {
  return G(M(cyl(r, len, 20), paint(color, { roughness: 0.45, clearcoat: 0.3 }), { rot: [0, 0, Math.PI / 2] }), M(cyl(0.025, len + 0.06, 10), matte('#b08a52', 0.8), { rot: [0, 0, Math.PI / 2] }));
}

// ---- buildings ---------------------------------------------------------------------
function plasterTex(base, seed) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { col.set(base).offsetHSL(0, (r() - 0.5) * 0.05, (r() - 0.5) * 0.08); c.fillStyle = '#' + col.getHexString(); c.globalAlpha = 0.35; c.beginPath(); c.arc(r() * w, r() * h, 2 + r() * 9, 0, TAU); c.fill(); }
    c.globalAlpha = 0.18; c.fillStyle = '#3a3036';
    for (let i = 0; i < 5; i++) c.fillRect(r() * w, 0, 3 + r() * 6, h * (0.2 + r() * 0.5)); // rain streaks
    c.globalAlpha = 1;
  });
}
function tileTex(base, seed) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    for (let y = 0; y < h; y += 32) for (let x = -((y / 32) % 2) * 24; x < w; x += 48) {
      col.set(base).offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.1, (r() - 0.5) * 0.12);
      c.fillStyle = '#' + col.getHexString(); c.fillRect(x, y, 47, 31);
      c.fillStyle = 'rgba(30,16,16,0.35)'; c.fillRect(x, y + 27, 47, 4);
    }
  }, { repeat: [3, 3] });
}
// A two-storey house with a tiled roof. Front at +z. lit: windows glow (a night view).
export function house({ w = 7, d = 6, h = 5.6, wall = '#d8cdb5', roof = '#a8553c', seed = 1, lit = false, door = '#3f6a66' } = {}) {
  const g = new THREE.Group();
  g.add(M(rbox(w, h, d, 0.04), mapped(plasterTex(wall, seed), 0.92), { at: [0, h / 2, 0] }));
  g.add(M(rbox(w + 0.06, 0.5, d + 0.06, 0.02), matte('#7d7470', 0.95), { at: [0, 0.25, 0] })); // plinth
  // roof: two slopes, a ridge and the eaves board
  const rise = d * 0.42, slope = Math.hypot(d / 2 + 0.4, rise), ang = Math.atan2(rise, d / 2 + 0.4);
  const tm = mapped(tileTex(roof, seed + 2), 0.75);
  for (const s of [-1, 1]) g.add(M(rbox(w + 0.6, 0.12, slope, 0.02), tm, { at: [0, h + rise / 2, s * (d / 4 + 0.2)], rot: [s * ang, 0, 0] }));
  g.add(M(cyl(0.12, w + 0.6, 10), paint(roof, { roughness: 0.5 }), { at: [0, h + rise + 0.04, 0], rot: [0, 0, Math.PI / 2] }));
  const gable = new THREE.Shape(); gable.moveTo(-d / 2, 0); gable.lineTo(d / 2, 0); gable.lineTo(0, rise); gable.closePath();
  for (const s of [-1, 1]) g.add(M(new THREE.ShapeGeometry(gable), mapped(plasterTex(wall, seed + 5), 0.92, { side: THREE.DoubleSide }), { at: [s * (w / 2 + 0.005), h, 0], rot: [0, Math.PI / 2, 0] }));
  g.add(M(rbox(0.7, 1.4, 0.7, 0.03), matte('#8a5a48', 0.9), { at: [w * 0.28, h + rise * 0.7, -d * 0.12] }), M(rbox(0.82, 0.1, 0.82, 0.02), matte('#5a4a44', 0.9), { at: [w * 0.28, h + rise * 0.7 + 0.72, -d * 0.12] }));
  // gutter and downpipe
  g.add(M(cyl(0.07, w + 0.6, 10), steel(0.45), { at: [0, h + 0.02, d / 2 + 0.4], rot: [0, 0, Math.PI / 2] }), M(cyl(0.05, h, 8), steel(0.45), { at: [w / 2 - 0.15, h / 2, d / 2 + 0.36] }));
  // a TV aerial
  g.add(M(cyl(0.02, 1.6, 6), steel(0.3), { at: [-w * 0.25, h + rise + 0.8, 0] }));
  for (let k = 0; k < 4; k++) g.add(M(cyl(0.012, 0.9 - k * 0.12, 4), steel(0.3), { at: [-w * 0.25, h + rise + 1.1 + k * 0.14, 0], rot: [Math.PI / 2, 0, 0] }));
  // windows: frame, glass (dark or lit), a cross bar, sill, curtains, window boxes on the ground floor
  const frame = paint('#f4efe2', { roughness: 0.4 }), glassM = lit ? glow('#ffcf7a', 1.4) : paint('#2a3a52', { roughness: 0.08 });
  const win = (x, y) => {
    g.add(M(rbox(1.0, 1.25, 0.08, 0.02), frame, { at: [x, y, d / 2 + 0.01] }));
    g.add(M(new THREE.PlaneGeometry(0.86, 1.1), glassM, { at: [x, y, d / 2 + 0.056], cast: false }));
    g.add(M(rbox(0.05, 1.1, 0.04, 0.01), frame, { at: [x, y, d / 2 + 0.07] }), M(rbox(0.86, 0.05, 0.04, 0.01), frame, { at: [x, y + 0.15, d / 2 + 0.07] }));
    for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(0.22, 1.05), matte(seed % 2 ? '#e8d8b0' : '#c9a6a0', 0.9), { at: [x + s * 0.32, y, d / 2 + 0.06], cast: false }));
    g.add(M(rbox(1.14, 0.06, 0.2, 0.01), matte('#8a8078', 0.8), { at: [x, y - 0.66, d / 2 + 0.08] }));
  };
  const xs = [-w * 0.32, 0, w * 0.32];
  for (const x of xs) win(x, h * 0.74);
  for (const x of [xs[0], xs[2]]) {
    win(x, h * 0.3);
    g.add(M(rbox(0.9, 0.18, 0.2, 0.02), paint('#7a4a2e', { roughness: 0.6 }), { at: [x, h * 0.3 - 0.78, d / 2 + 0.16] }));
    for (let k = 0; k < 6; k++) g.add(M(new THREE.IcosahedronGeometry(0.08, 0), paint(['#d9342c', '#f2c33c', '#e98ab0'][k % 3], { roughness: 0.6 }), { at: [x - 0.36 + k * 0.144, h * 0.3 - 0.64, d / 2 + 0.17], cast: false }));
  }
  // the door with a canopy and two steps
  g.add(M(rbox(1.1, 2.1, 0.1, 0.02), paint(door, { roughness: 0.4 }), { at: [0, 1.25, d / 2 + 0.02] }), M(new THREE.SphereGeometry(0.04, 8, 6), brass(0.2), { at: [0.38, 1.2, d / 2 + 0.1] }));
  g.add(M(rbox(1.6, 0.08, 0.7, 0.02), matte('#7d7470', 0.9), { at: [0, 2.5, d / 2 + 0.32] }));
  for (let k = 0; k < 2; k++) g.add(M(rbox(1.5 - k * 0.2, 0.16, 0.5 - k * 0.2, 0.02), matte('#9a948e', 0.95), { at: [0, 0.08 + k * 0.16, d / 2 + 0.25 - k * 0.1] }));
  return g;
}
// A concrete watchtower of the border troops: a square shaft, a wider glazed cabin, a roof slab, a searchlight on top
// (userData.lamp, turn it with t), a door, an aerial. Stands on y = 0.
export function watchtower(h = 9, { lit = false } = {}) {
  const g = new THREE.Group(), conc = mapped(plasterTex('#b8b4ac', 21), 0.9);
  g.add(M(rbox(1.2, h, 1.2, 0.03), conc, { at: [0, h / 2, 0] }));
  for (let y = 1.5; y < h; y += 1.5) g.add(M(rbox(1.24, 0.04, 1.24, 0.01), matte('#8a8680', 0.9), { at: [0, y, 0] })); // ring joints
  g.add(M(rbox(0.6, 1.9, 0.06, 0.02), paint('#5d6256', { roughness: 0.5 }), { at: [0, 0.95, 0.61] }));
  g.add(M(rbox(2.6, 0.3, 2.6, 0.03), conc, { at: [0, h + 0.15, 0] }));
  g.add(M(rbox(2.4, 1.3, 2.4, 0.03), conc, { at: [0, h + 0.3 + 0.65, 0] }));
  const win = lit ? glow('#ffd28a', 1.2) : paint('#31455e', { roughness: 0.06 });
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2, wnd = M(new THREE.PlaneGeometry(1.9, 0.7), win, { cast: false });
    wnd.position.set(Math.sin(a) * 1.215, h + 1.05, Math.cos(a) * 1.215); wnd.rotation.y = a;
    g.add(wnd);
  }
  g.add(M(rbox(2.8, 0.22, 2.8, 0.03), conc, { at: [0, h + 1.72, 0] }));
  g.add(M(cyl(0.02, 2.2, 6), steel(0.3), { at: [-1, h + 2.9, -1] }));
  const lamp = new THREE.Group();
  lamp.position.set(0.5, h + 2.0, 0.5);
  lamp.add(M(cyl(0.04, 0.3, 8), iron(0.4), { at: [0, -0.1, 0] }));
  const head = G(M(cyl(0.26, 0.42, 20), paint('#3a3e36', { roughness: 0.4 }), { rot: [Math.PI / 2, 0, 0] }), M(new THREE.CircleGeometry(0.23, 20), lit ? glow('#fff6dc', 6) : glass('#d8e8f0', 0.8), { at: [0, 0, 0.215], cast: false }));
  head.position.y = 0.2;
  lamp.add(head);
  g.add(lamp);
  g.userData.lamp = lamp;
  g.userData.lampHead = head;
  return g;
}
// The border: a mesh fence on concrete posts along x from x0 to x1 (at z = 0, facing +z), with a top rail of wire.
export function borderFence(x0, x1, { h = 3.2, post = 3.0 } = {}) {
  const g = new THREE.Group();
  const meshTex = canvasTex(128, 128, (c, w, hh) => {
    c.clearRect(0, 0, w, hh);
    c.strokeStyle = '#b9bec2'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(w, hh); c.moveTo(w, 0); c.lineTo(0, hh); c.stroke();
  }, { repeat: [(x1 - x0) / 0.28, h / 0.28] });
  g.add(M(new THREE.PlaneGeometry(x1 - x0, h), new THREE.MeshStandardMaterial({ map: meshTex, alphaTest: 0.4, transparent: false, roughness: 0.4, metalness: 0.7, side: THREE.DoubleSide }), { at: [(x0 + x1) / 2, h / 2, 0], cast: false }));
  const conc = matte('#a8a49c', 0.9);
  for (let x = x0; x <= x1 + 0.01; x += post) {
    g.add(M(rbox(0.18, h + 0.3, 0.18, 0.02), conc, { at: [x, (h + 0.3) / 2, 0] }));
    g.add(M(rbox(0.12, 0.5, 0.12, 0.02), conc, { at: [x, h + 0.45, -0.18], rot: [-0.6, 0, 0] }));
  }
  for (const y of [h, h + 0.3, h + 0.55]) g.add(M(new THREE.BoxGeometry(x1 - x0, 0.02, 0.02), steel(0.4), { at: [(x0 + x1) / 2, y, y > h ? -0.15 - (y - h) * 0.3 : 0], cast: false }));
  return g;
}
// A lattice pylon for a power line (far background). Stands on y = 0.
export function pylon(h = 28) {
  const g = new THREE.Group(), m = matte('#5a5e66', 0.7);
  const leg = (x, z) => g.add(M(new THREE.CylinderGeometry(0.12, 0.16, h, 5), m, { at: [x * 0.8, h / 2, z * 0.8], rot: [-z * 0.07, 0, x * 0.07] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) leg(x * 1.6, z * 1.6);
  for (let k = 1; k < 7; k++) { const y = (h * k) / 7, s = 2.6 * (1 - y / h) + 0.6; g.add(M(new THREE.BoxGeometry(s * 2, 0.1, 0.1), m, { at: [0, y, s] }), M(new THREE.BoxGeometry(s * 2, 0.1, 0.1), m, { at: [0, y, -s] }), M(new THREE.BoxGeometry(0.1, 0.1, s * 2), m, { at: [s, y, 0] }), M(new THREE.BoxGeometry(0.1, 0.1, s * 2), m, { at: [-s, y, 0] })); }
  for (const y of [h * 0.72, h * 0.88]) g.add(M(new THREE.BoxGeometry(9, 0.25, 0.25), m, { at: [0, y, 0] }));
  g.add(M(new THREE.SphereGeometry(0.3, 8, 6), glow('#ff3a2a', 3), { at: [0, h + 0.3, 0], cast: false }));
  return g;
}
// A dark leafy bush (a thicket: brambles with a few berries). Stands on y = 0.
export function bush(s = 1, seed = 1) {
  const r = rng(seed), g = new THREE.Group();
  const greens = ['#2f5a32', '#3f6a38', '#24502c', '#4c7a3c'];
  for (let i = 0; i < 9; i++) {
    const a = r() * TAU, k = r() * 0.6;
    g.add(M(new THREE.IcosahedronGeometry(s * (0.35 + r() * 0.3), 1), new THREE.MeshStandardMaterial({ color: greens[i % 4], roughness: 1, flatShading: true }), { at: [Math.cos(a) * k * s, s * (0.35 + r() * 0.4), Math.sin(a) * k * s] }));
  }
  for (let i = 0; i < 8; i++) { const a = r() * TAU; g.add(M(new THREE.SphereGeometry(0.035 * s, 6, 4), paint(i % 2 ? '#2a1a2a' : '#8a1a2a'), { at: [Math.cos(a) * s * 0.62, s * (0.4 + r() * 0.4), Math.sin(a) * s * 0.62], cast: false })); }
  return g;
}
// A green-and-white police car with a blue roof light (userData.blue: flash it with t) and POLIZEI on the doors.
export function policeCar() {
  const car = makeCar({ color: '#2f6a4a', roof: '#ece8dc', lit: true });
  const blue = G(M(rbox(0.5, 0.14, 0.26, 0.04), glow('#3a6aff', 3), { cast: false }), M(rbox(0.56, 0.04, 0.3, 0.01), steel(0.3), { at: [0, -0.08, 0] }));
  blue.position.set(-0.25, 1.7, 0);
  car.add(blue);
  const word = mapped(signTex(['POLIZEI'], { w: 512, h: 128, bg: '#ece8dc', fg: '#1f4a34', border: null }), 0.6);
  for (const s of [-1, 1]) { const p = M(new THREE.PlaneGeometry(1.2, 0.3), word, { at: [-0.2, 0.68, s * 0.885], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }); car.add(p); }
  car.userData.blue = blue;
  return car;
}
// A soft cone of light (a searchlight or headlight beam) along +z from the origin, additive and faint.
export function searchBeam(len = 60, r = 4, color = '#e8f0ff', opacity = 0.12) {
  const geo = new THREE.ConeGeometry(r, len, 24, 1, true);
  geo.translate(0, -len / 2, 0);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = false;
  m.renderOrder = 4;
  return m;
}
// A hand-drawn map of the border country: EAST on the left, the border line, WEST on the right.
export function mapTex() {
  return canvasTex(1024, 640, (c, w, h) => {
    c.fillStyle = '#eadfbe'; c.fillRect(0, 0, w, h);
    const r = rng(17);
    for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(90,130,70,0.35)'; c.beginPath(); c.arc(r() * w, r() * h, 20 + r() * 50, 0, TAU); c.fill(); } // woods
    c.strokeStyle = '#9a7a52'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, h * 0.7); c.bezierCurveTo(w * 0.3, h * 0.5, w * 0.6, h * 0.8, w, h * 0.55); c.stroke(); // a road
    c.strokeStyle = '#4a7ab0'; c.lineWidth = 8; c.beginPath(); c.moveTo(w * 0.2, 0); c.bezierCurveTo(w * 0.3, h * 0.4, w * 0.15, h * 0.7, w * 0.25, h); c.stroke(); // a river
    c.strokeStyle = '#c8362e'; c.lineWidth = 16; c.setLineDash([34, 18]); c.beginPath(); c.moveTo(w * 0.55, 0); c.bezierCurveTo(w * 0.62, h * 0.3, w * 0.48, h * 0.65, w * 0.57, h); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#2a2430'; c.font = `800 74px ${FONT}`; c.textAlign = 'center';
    c.fillText('EAST', w * 0.27, h * 0.2); c.fillText('WEST', w * 0.8, h * 0.2);
    c.strokeStyle = 'rgba(60,40,30,0.5)'; c.lineWidth = 3; c.strokeRect(10, 10, w - 20, h - 20);
  });
}
// A room: wood floor, three walls with window holes (a blanket over each: it is a secret), a ceiling.
export function roomShell({ x0 = -4.5, x1 = 4.5, back = -3, front = 5, h = 2.7, wall = '#c9b89a', dado = '#7a5a42', floor = '#8a6a48', windows = [], seed = 1 } = {}) {
  const g = new THREE.Group();
  const fl = plankTex(floor, seed, 8, [(x1 - x0) / 2.4, (front - back) / 2.4]);
  g.add(M(new THREE.PlaneGeometry(x1 - x0, front - back), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.3 }), { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, 0, (back + front) / 2], cast: false }));
  const wm = mapped(plasterTex(wall, seed + 3), 0.9), dm = paint(dado, { roughness: 0.6, clearcoat: 0.2 });
  const box = (a, b, y0, y1, z0, z1, m) => g.add(M(new THREE.BoxGeometry(b - a, y1 - y0, z1 - z0), m, { at: [(a + b) / 2, (y0 + y1) / 2, (z0 + z1) / 2] }));
  const T = 0.2, holes = [...windows].sort((a, b) => a.x - b.x);
  let cx = x0 - T;
  for (const wdw of holes) {
    const a = wdw.x - wdw.w / 2, b = wdw.x + wdw.w / 2;
    box(cx, a, 0, h, back - T, back, wm); box(a, b, 0, wdw.y0, back - T, back, wm); box(a, b, wdw.y1, h, back - T, back, wm);
    cx = b;
  }
  box(cx, x1 + T, 0, h, back - T, back, wm);
  box(x0 - T, x0, 0, h, back, front, wm);
  box(x1, x1 + T, 0, h, back, front, wm);
  g.add(M(new THREE.PlaneGeometry(x1 - x0, 0.9), dm, { at: [(x0 + x1) / 2, 0.45, back + 0.004], cast: false }));
  for (const s of [x0, x1]) g.add(M(new THREE.PlaneGeometry(front - back, 0.9), dm, { at: [s + (s === x0 ? 0.004 : -0.004), 0.45, (back + front) / 2], rot: [0, s === x0 ? Math.PI / 2 : -Math.PI / 2, 0], cast: false }));
  g.add(M(rbox(x1 - x0, 0.04, 0.03, 0.008), paint('#e8dcc2', { roughness: 0.5 }), { at: [(x0 + x1) / 2, 0.9, back + 0.015], cast: false }));
  const beam = mapped(plankTex('#6a4a32', seed + 9, 2), 0.85);
  g.add(M(new THREE.PlaneGeometry(x1 - x0 + 0.4, front - back), matte('#d8ccb4', 0.95), { rot: [Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, h, (back + front) / 2], cast: false }));
  for (let x = x0 + 0.8; x < x1; x += 1.6) g.add(M(rbox(0.16, 0.2, front - back, 0.01), beam, { at: [x, h - 0.1, (back + front) / 2], cast: false }));
  for (const wdw of holes) {
    const ww = wdw.w, wh = wdw.y1 - wdw.y0, wy = (wdw.y0 + wdw.y1) / 2;
    const fm = paint('#e8dcc2', { roughness: 0.4 });
    g.add(M(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ color: '#0e1630' }), { at: [wdw.x, wy, back - T - 0.02], cast: false }));
    for (const dx of [-ww / 2, ww / 2]) g.add(M(rbox(0.06, wh, 0.08, 0.01), fm, { at: [wdw.x + dx, wy, back - 0.05] }));
    for (const dy of [-wh / 2, wh / 2]) g.add(M(rbox(ww, 0.06, 0.08, 0.01), fm, { at: [wdw.x, wy + dy, back - 0.05] }));
    g.add(M(rbox(ww + 0.2, 0.05, 0.22, 0.01), fm, { at: [wdw.x, wdw.y0, back + 0.05] }));
    // a blanket nailed over the window, sagging between the nails
    const bl = canvasTex(256, 256, (c, w, hh) => { c.fillStyle = wdw.color || '#6a3a3a'; c.fillRect(0, 0, w, hh); c.strokeStyle = 'rgba(240,220,180,0.5)'; c.lineWidth = 10; for (const y of [40, 60, 196, 216]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } });
    const blanket = new THREE.PlaneGeometry(ww + 0.3, wh + 0.2, 12, 6);
    const bp = blanket.attributes.position;
    for (let k = 0; k < bp.count; k++) { const x = bp.getX(k), y = bp.getY(k); bp.setZ(k, 0.04 * Math.sin(x * 6) * (0.5 - y / (wh + 0.2)) + 0.02); }
    blanket.computeVertexNormals();
    g.add(M(blanket, mapped(bl, 0.95, { side: THREE.DoubleSide }), { at: [wdw.x, wy, back + 0.1] }));
  }
  const wallAt = (x, y, o, dz = 0) => { o.position.set(x, y, back + dz); g.add(o); return o; };
  return { g, wall: wallAt };
}
