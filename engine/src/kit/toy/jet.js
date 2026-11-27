// "Glossy toy" look: a water jet (a hose, a fire monitor, a water cannon). Added for 033 (the Suez water cannons);
// any video with a hose can use it.
//
//   const j = waterJet({ from: [x,y,z], to: [x,y,z], arc: 1.2, r: [0.05, 0.22], on: [t0, t1] });  g.add(j.g);  j.update(t)
//
//   from, to   the nozzle and the hit point, or (t) => [x,y,z] for a nozzle that sweeps (the tube is rebuilt each frame)
//   arc        how far the middle of the jet rises above the straight line, m (a ballistic droop is negative)
//   r          [radius at the nozzle, radius at the hit] m
//   on         [t0, t1]: it shoots out at t0 (the water front runs along at `speed` m/s), stops at t1 (the tail runs off)
//   speed      m/s of the water along the jet (also how fast the streaks slide)
//   spray      true: soft mist and droplets where it hits; mist / drops scale them (0 = none)
//   color      the water's colour; it is drawn as a glossy core inside a paler streaky sheath
//   j.hitT     when the water front reaches the hit point (for a sound or a splash)
//
// Pure function of t: update(t) sets the whole picture for that t, so frames can render in any order.
import * as THREE from 'three';
import { canvasTex } from './mat.js';
import { rng } from './parts.js';
import { smoke, sparks } from './fx.js';

let _streak;
function streakTex() {
  return (_streak ||= canvasTex(64, 256, (c, w, h) => {
    c.fillStyle = '#9a9a9a'; c.fillRect(0, 0, w, h);
    const r = rng(17);
    for (let i = 0; i < 90; i++) {
      const x = r() * w, y = r() * h, l = 20 + r() * 90, a = 0.25 + r() * 0.75, wd = 1 + r() * 3;
      for (const oy of [-h, 0, h]) { // drawn three times so it tiles along the jet
        const g = c.createLinearGradient(0, y + oy, 0, y + oy + l);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g; c.fillRect(x, y + oy, wd, l);
      }
    }
  }, { repeat: [2, 1], srgb: false }));
}

const fnOf = (v) => (typeof v === 'function' ? v : () => v);
const clamp01 = (x) => Math.min(1, Math.max(0, x));

export function waterJet({ from, to, arc = 1, r = [0.05, 0.2], on = [0, Infinity], speed = 14, segs = 48, sides = 10, color = '#bfe6f2', spray = true, mist = 1, drops = 1, seed = 1 } = {}) {
  const fromF = fnOf(from), toF = fnOf(to), dynamic = typeof from === 'function' || typeof to === 'function';
  const N = segs + 1, R = sides + 1;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(N * R * 3), nrm = new Float32Array(N * R * 3), uv = new Float32Array(N * R * 2);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const idx = [];
  for (let i = 0; i < segs; i++) for (let k = 0; k < sides; k++) {
    const a = i * R + k, b = a + R;
    idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
  geo.setIndex(idx);
  const P = new THREE.Vector3(), Tn = new THREE.Vector3(), Nn = new THREE.Vector3(), Bn = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  let length = 1;
  // a point on the jet: straight line from A to B with a parabola of height `arc` added on top
  const curve = (u, out) => out.copy(A).lerp(B, u).addScaledVector(UP, 4 * arc * u * (1 - u));
  function layout(t) {
    A.set(...fromF(t)); B.set(...toF(t));
    length = A.distanceTo(B) + Math.abs(arc) * 0.6;
    const Q = new THREE.Vector3(), Q2 = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      const u = i / segs;
      curve(u, P);
      curve(Math.min(1, u + 0.01), Q); curve(Math.max(0, u - 0.01), Q2);
      Tn.copy(Q).sub(Q2).normalize();
      Nn.copy(Math.abs(Tn.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : UP).cross(Tn).normalize();
      Bn.copy(Tn).cross(Nn).normalize();
      const rad = r[0] + (r[1] - r[0]) * Math.pow(u, 0.7);
      for (let k = 0; k < R; k++) {
        const a = (k / sides) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), j = (i * R + k) * 3;
        const nx = Nn.x * c + Bn.x * s, ny = Nn.y * c + Bn.y * s, nz = Nn.z * c + Bn.z * s;
        pos[j] = P.x + nx * rad; pos[j + 1] = P.y + ny * rad; pos[j + 2] = P.z + nz * rad;
        nrm[j] = nx; nrm[j + 1] = ny; nrm[j + 2] = nz;
        uv[(i * R + k) * 2] = k / sides; uv[(i * R + k) * 2 + 1] = (u * length) / 2.2;
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.normal.needsUpdate = true;
    geo.attributes.uv.needsUpdate = true;
    geo.computeBoundingSphere();
  }
  layout(Number.isFinite(on[0]) ? on[0] : 0);
  const hitT = on[0] + length / speed;

  const tex = streakTex().clone();
  tex.needsUpdate = true;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  const core = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color, roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, opacity: 0.82, envMapIntensity: 1.4 }));
  const sheath = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#ffffff', alphaMap: tex, transparent: true, opacity: 0.9, roughness: 0.5, depthWrite: false, emissive: '#cfe6ee', emissiveIntensity: 0.25 }));
  sheath.scale.setScalar(1); // same tube; drawn after the core so the streaks sit over it
  sheath.renderOrder = 3;
  core.castShadow = false; sheath.castShadow = false;
  core.frustumCulled = sheath.frustumCulled = false;
  const g = new THREE.Group();
  g.add(core, sheath);

  // spray where it hits: mist that rolls off, and droplets thrown back
  let mistFx = null, dropFx = null;
  if (spray) {
    const hitAt = (t) => toF(t);
    if (mist > 0) {
      mistFx = smoke({ at: hitAt, rate: 16 * mist, life: 1.3, rise: 0.5, drift: [0, 0], size: [0.25 * mist + r[1], 1.6 * mist + r[1] * 3], color: ['#ffffff', '#dfe6ea'], opacity: 0.42, spread: 0.6, from: hitT, to: on[1], soft: true, seed: seed + 3 });
      g.add(mistFx.g);
    }
    if (drops > 0 && Number.isFinite(on[1])) {
      dropFx = sparks({ gain: 1.4 });
      const back = new THREE.Vector3().copy(A).sub(B).normalize();
      for (let k = 0, tt = hitT; tt < on[1] && k < 400; k++, tt += 0.12) {
        dropFx.burst(tt, toF(tt), { count: Math.round(6 * drops), speed: 4.5, life: 0.7, gravity: 9.8, color: ['#ffffff', '#cfe3f0'], streak: 0.05, width: 0.025 + r[1] * 0.08, dir: [back.x, 0.9, back.z], cone: 0.55, seed: seed * 100 + k });
      }
      g.add(dropFx.g);
    }
  }

  return {
    g, core, sheath, hitT,
    update(t) {
      if (dynamic) layout(t);
      const front = clamp01(((t - on[0]) * speed) / length), tail = clamp01(((t - on[1]) * speed) / length);
      const i0 = Math.floor(tail * segs), i1 = Math.ceil(front * segs);
      const vis = i1 > i0;
      core.visible = sheath.visible = vis;
      if (vis) geo.setDrawRange(i0 * sides * 6, (i1 - i0) * sides * 6);
      tex.offset.set(0.13 * Math.sin(t * 7.3), -(t * speed) / 2.2);
      if (mistFx) mistFx.update(t);
      if (dropFx) dropFx.update(t);
    },
  };
}
